import unittest

from sqlalchemy.orm import Session

from app.models import Dish, Portion
from tests import test_api

PREFIX = "/api/v1/restaurants/coconut-grove/menu"


class MenuFilterTests(unittest.TestCase):
    def setUp(self):
        self.fixture = test_api.CatalogTests()
        self.fixture.setUp()
        self.client = self.fixture.client
        with Session(self.fixture.app.state.engine) as session:
            salad = session.get(Dish, "salad")
            salad.dietary_labels = ["vegan", "gluten_free"]
            salad.available = False
            salad.bestseller = True
            salad.allergen_states = {"milk": "unknown"}
            burger = session.get(Dish, "burger")
            burger.dietary_labels = ["halal"]
            burger.available = True
            burger.allergen_states = {"milk": "contains"}
            session.commit()

    def tearDown(self):
        self.fixture.tearDown()

    def test_dietary_combination_pagination_and_saved_intersection(self):
        response = self.client.get(PREFIX, params=[("dietary", "vegan"), ("dietary", "gluten_free"), ("limit", "1")])
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual([dish["id"] for dish in response.json()["dishes"]], ["salad"])
        self.assertEqual(self.client.get(PREFIX, params=[("dietary", "vegan"), ("dietary", "halal")]).json()["total"], 0)
        self.assertEqual(self.client.get(PREFIX, params=[("dietary", "vegan"), ("dish_ids", "burger")]).json()["total"], 0)
        self.assertEqual(self.client.get(PREFIX, params={"dietary": "vegan", "offset": 1}).json()["total"], 1)
        self.assertEqual(self.client.get(PREFIX, params={"dietary": "vegan", "offset": 1}).json()["dishes"], [])

    def test_price_limits_match_the_same_portion_not_disjoint_variants(self):
        with Session(self.fixture.app.state.engine) as session:
            prices = session.query(Portion).filter(Portion.dish_id == "platter").all()
            for portion in prices:
                portion.price_minor = 10000
            session.add(Portion(id="platter-filter-trial", dish_id="platter", label="Large", quantity="Large fixture", price_minor=90000, position=2))
            session.commit()
        response = self.client.get(PREFIX, params={"dish_ids": "platter", "price_min": 20000, "price_max": 80000})
        self.assertEqual(response.json()["total"], 0)
        self.assertEqual(self.client.get(PREFIX, params={"dish_ids": "platter", "price_min": 90000, "price_max": 90000}).json()["total"], 1)

    def test_unknown_facts_are_not_numeric_matches_or_safe_allergen_claims(self):
        with Session(self.fixture.app.state.engine) as session:
            burger = session.get(Dish, "burger")
            burger.spice_level = None
            burger.preparation_min = None
            burger.preparation_max = None
            session.commit()
        self.assertEqual(self.client.get(PREFIX, params={"dish_ids": "burger", "spice_max": 5}).json()["total"], 0)
        self.assertEqual(self.client.get(PREFIX, params={"dish_ids": "burger", "prep_max": 1440}).json()["total"], 0)
        self.assertEqual(self.client.get(PREFIX, params={"exclude_allergens": "milk"}).json()["total"], 0)
        response = self.client.get(PREFIX, params={"exclude_allergens": "milk", "include_unknown_allergens": "true"}).json()
        self.assertNotIn("burger", [dish["id"] for dish in response["dishes"]])
        self.assertTrue(all(dish["allergen_states"]["milk"] == "unknown" for dish in response["dishes"]))

    def test_availability_bestseller_and_validation(self):
        self.assertEqual(self.client.get(PREFIX, params={"available_only": "true"}).json()["total"], 1)
        self.assertEqual(self.client.get(PREFIX, params={"bestseller_only": "true"}).json()["dishes"][0]["id"], "salad")
        self.assertEqual(self.client.get(PREFIX, params={"bestseller_only": "true", "available_only": "true"}).json()["total"], 0)
        for params in ({"dietary": "invented"}, {"exclude_allergens": "invented"}, {"price_min": 20, "price_max": 10}, {"spice_max": 6}, {"prep_max": -1}):
            with self.subTest(params=params):
                self.assertEqual(self.client.get(PREFIX, params=params).status_code, 422)
