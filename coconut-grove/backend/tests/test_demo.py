import unittest

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.content import ALLERGENS, publication_errors
from app.models import Dish
from app.seed_demo import DEMO_RESTAURANT, seed_demo_catalog
from tests import test_api


class DemoTests(unittest.TestCase):
    def test_twelve_isolated_complete_idempotent_fixtures(self):
        fixture = test_api.CatalogTests()
        fixture.setUp()
        try:
            with Session(fixture.app.state.engine) as session:
                seed_demo_catalog(session)
                seed_demo_catalog(session)
                dishes = session.scalars(select(Dish).where(Dish.restaurant_id == DEMO_RESTAURANT)).all()
                self.assertEqual(len(dishes), 12)
                for dish in dishes:
                    self.assertTrue(dish.is_sample)
                    self.assertTrue(dish.name.startswith("DEMO"))
                    self.assertEqual(set(dish.allergen_states), set(ALLERGENS))
                    # Explicitly load relationships before the publication check.
                    session.refresh(dish, ["portions"])
                    self.assertEqual(publication_errors(dish), [])
            self.assertEqual(fixture.client.get("/api/v1/restaurants/coconut-grove/menu").json()["total"], 6)
            response = fixture.client.get(f"/api/v1/restaurants/{DEMO_RESTAURANT}/menu")
            self.assertEqual(response.json()["total"], 12)
            self.assertEqual(len(response.json()["categories"]), 7)
        finally:
            fixture.tearDown()
