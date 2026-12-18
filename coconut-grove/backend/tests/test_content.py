from copy import deepcopy
from types import SimpleNamespace
import unittest

from pydantic import ValidationError

from app.content import ALLERGENS, DishContent, publication_errors, publish_dish


class ContentTests(unittest.TestCase):
    def approved(self):
        return SimpleNamespace(
            name="Approved fixture", description="Explicitly fictional test content", image_url="/assets/platter.webp",
            photo_alt="Fixture serving", ingredients=["Fixture ingredient"], available=True,
            bestseller=False, chef_special=False, nutrition=None,
            allergen_states={key: "unknown" for key in ALLERGENS}, cross_contact_note="Ask staff",
            dietary_labels=[], preparation_min=10, preparation_max=20,
            preparation_scope="Kitchen preparation excluding queue", preparation_updated_at="2026-12-07T10:00:00Z",
            content_approved_by="fixture-approver", spice_level=0, published=False,
            portions=[SimpleNamespace(price_minor=10000, quantity="One serving")],
        )

    def test_explicit_unknown_is_complete_but_not_an_absence_claim(self):
        dish = self.approved()
        self.assertEqual(publication_errors(dish), [])
        publish_dish(dish)
        self.assertTrue(dish.published)
        self.assertEqual(set(dish.allergen_states.values()), {"unknown"})

    def test_incomplete_or_invalid_allergens_cannot_publish(self):
        for states in ({}, {"milk": "contains"}, {key: "safe" for key in ALLERGENS}):
            dish = self.approved()
            dish.allergen_states = states
            with self.subTest(states=states), self.assertRaises(ValueError):
                publish_dish(dish)
            self.assertFalse(dish.published)

    def test_mandatory_content_ranges_and_approval_block_publication(self):
        for field, value in (("available", None), ("photo_alt", ""), ("ingredients", []), ("spice_level", None),
                             ("preparation_min", 30), ("content_approved_by", None),
                             ("preparation_updated_at", "not-a-date"), ("preparation_scope", None)):
            dish = self.approved()
            setattr(dish, field, value)
            with self.subTest(field=field), self.assertRaises(ValueError):
                publish_dish(dish)
            self.assertFalse(dish.published)
        dish = self.approved()
        dish.portions = deepcopy(dish.portions)
        dish.portions[0].price_minor = None
        with self.assertRaises(ValueError):
            publish_dish(dish)

    def test_unconfigured_claims_and_duplicate_diets_rejected(self):
        for data in ({"allergen_states": {"unconfigured": "unknown"}},
                     {"dietary_labels": ["vegan", "vegan"]}, {"dietary_labels": ["inferred_safe"]}):
            with self.subTest(data=data), self.assertRaises(ValidationError):
                DishContent(**data)

    def test_nutrition_requires_serving_and_nonnegative_supplied_values(self):
        valid = {"serving": "One fixture serving", "calories": 100, "protein_g": 5, "carbs_g": 10, "fat_g": 2}
        self.assertEqual(DishContent(nutrition=valid).nutrition.calories, 100)
        self.assertIsNone(DishContent().nutrition)
        for data in ({**valid, "serving": ""}, {**valid, "fat_g": -1}, {**valid, "calories": float("inf")}):
            with self.subTest(data=data), self.assertRaises(ValidationError):
                DishContent(nutrition=data)
