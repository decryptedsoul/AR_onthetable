import unittest
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import Staff, require_staff
from app.content import ALLERGENS
from app.models import CatalogAudit, Dish
from tests import test_api

PREFIX = "/api/v1/staff/restaurants/coconut-grove"
PUBLIC = "/api/v1/restaurants/coconut-grove"


class StaffCatalogTests(unittest.TestCase):
    def setUp(self):
        self.fixture = test_api.CatalogTests()
        self.fixture.setUp()
        self.identity = Staff(str(uuid4()), "coconut-grove", "admin", "fixture_editor")
        self.fixture.app.dependency_overrides[require_staff] = lambda: self.identity
        self.client = self.fixture.client

    def tearDown(self):
        self.fixture.tearDown()

    def draft(self, category):
        return {"name": "Staff test dish", "category_id": category, "description": "Approved example",
                "image_url": "/assets/salad.webp", "photo_alt": "Example salad", "ingredients": ["Carrot"],
                "available": True, "allergen_states": {key: "unknown" for key in ALLERGENS},
                "preparation_min": 10, "preparation_max": 20, "spice_level": 0,
                "preparation_scope": "Kitchen only", "preparation_updated_at": "2026-12-07T12:00:00Z",
                "portions": [{"label": "Single", "quantity": "One serving", "price_minor": 50000}]}

    def test_draft_publish_availability_unpublish_archive_and_audit(self):
        category = self.client.post(PREFIX + "/categories", json={"name": "New category"}).json()["id"]
        draft = self.draft(category)
        response = self.client.post(PREFIX + "/dishes", json=draft)
        self.assertEqual(response.status_code, 201, response.text)
        dish_id = response.json()["id"]
        path = PREFIX + "/dishes/" + dish_id
        self.assertEqual(self.client.get(PUBLIC + "/dishes/" + dish_id).status_code, 404)
        self.assertEqual(self.client.delete(PREFIX + "/categories/" + category).status_code, 409)
        self.assertEqual(self.client.post(path + "/publish").status_code, 200)
        self.assertEqual(self.client.get(PUBLIC + "/dishes/" + dish_id).status_code, 200)
        self.assertEqual(self.client.put(path, json=draft).status_code, 409)
        self.assertEqual(self.client.patch(path + "/availability", json={"available": False}).status_code, 200)
        self.assertFalse(self.client.get(PUBLIC + "/dishes/" + dish_id).json()["available"])
        self.assertEqual(self.client.post(path + "/unpublish").status_code, 200)
        self.assertEqual(self.client.put(path, json={**draft, "name": "Updated draft"}).status_code, 200)
        self.assertEqual(self.client.delete(path).status_code, 200)
        self.assertEqual(self.client.delete(PREFIX + "/categories/" + category).status_code, 200)
        with Session(self.fixture.app.state.engine) as session:
            stored = session.get(Dish, dish_id)
            self.assertIsNotNone(stored.deleted_at)
            self.assertFalse(stored.published)
            logs = session.scalars(select(CatalogAudit).where(CatalogAudit.target_id == dish_id)).all()
            self.assertEqual(len(logs), 6)
            self.assertTrue(all(log.actor_id == self.identity.user_id for log in logs))

    def test_publication_gate_unknown_category_and_input_validation(self):
        draft = self.draft("coconut-grove-mains")
        draft["allergen_states"] = {}
        dish_id = self.client.post(PREFIX + "/dishes", json=draft).json()["id"]
        response = self.client.post(PREFIX + "/dishes/" + dish_id + "/publish")
        self.assertEqual(response.status_code, 422)
        self.assertIn("Every configured allergen", response.text)
        self.assertEqual(self.client.get(PUBLIC + "/dishes/" + dish_id).status_code, 404)
        self.assertEqual(self.client.post(PREFIX + "/dishes", json=self.draft("foreign-category")).status_code, 422)
        self.assertEqual(self.client.post(PREFIX + "/dishes", json={**draft, "image_url": "javascript:alert(1)"}).status_code, 422)
        self.assertEqual(self.client.patch(PREFIX + "/dishes/" + dish_id + "/availability", json={"available": "false"}).status_code, 422)

    def test_settings_require_admin_and_untrusted_clients_cannot_write(self):
        body = {"name": "New name", "logo_url": "/assets/palm.svg", "hours": "Daily 12:00–22:00", "currency": "PKR"}
        self.assertEqual(self.client.put(PREFIX + "/settings", json=body).status_code, 200)
        self.assertEqual(self.client.get(PUBLIC + "/menu").json()["restaurant"]["name"], "New name")
        self.identity = Staff(self.identity.user_id, "coconut-grove", "editor", "fixture_editor")
        self.assertEqual(self.client.put(PREFIX + "/settings", json=body).status_code, 403)
        self.fixture.app.dependency_overrides.clear()
        self.assertEqual(self.client.post(PREFIX + "/categories", json={"name": "Forbidden"}).status_code, 401)
