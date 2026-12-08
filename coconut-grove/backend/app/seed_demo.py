"""Twelve fictional acceptance fixtures in a separate, explicitly named restaurant."""
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from .content import ALLERGENS, publish_dish
from .models import Category, Dish, Portion, Restaurant

DEMO_RESTAURANT = "grove-demo"
FIXTURES = (
    ("Lentil soup", "Starters", "Lentils", "platter", 0, ["vegan"]),
    ("Tomato bruschetta", "Starters", "Tomato", "platter", 1, ["vegetarian"]),
    ("Chicken rice bowl", "Mains", "Chicken", "platter", 2, []),
    ("Roasted vegetable plate", "Mains", "Carrot", "platter", 0, ["vegan"]),
    ("Beef burger", "Burgers", "Beef", "burger", 2, []),
    ("Bean burger", "Burgers", "Beans", "burger", 1, ["vegetarian"]),
    ("Tomato pasta", "Pasta", "Wheat pasta", "pasta", 1, ["vegan"]),
    ("Cream pasta", "Pasta", "Cream", "pasta", 0, ["vegetarian"]),
    ("Garden salad", "Greens", "Lettuce", "salad", 0, ["vegan"]),
    ("Citrus salad", "Greens", "Orange", "salad", 0, ["vegan"]),
    ("Lemon drink", "Drinks", "Lemon", "salad", 0, ["vegan"]),
    ("Fruit dessert", "Desserts", "Banana", "salad", 0, ["vegan"]),
)


def seed_demo_catalog(session: Session):
    if session.get(Restaurant, DEMO_RESTAURANT) is None:
        session.add(Restaurant(id=DEMO_RESTAURANT, name="DEMO — Fictional acceptance menu", location="Not a real restaurant",
                               instagram_url="", currency="PKR"))
        session.flush()
    for position, category in enumerate(dict.fromkeys(item[1] for item in FIXTURES)):
        category_id = f"demo-{category.lower()}"
        if session.get(Category, category_id) is None:
            session.add(Category(id=category_id, restaurant_id=DEMO_RESTAURANT, name=category, position=position))
    session.flush()
    for position, (name, category, ingredient, photo, spice, diets) in enumerate(FIXTURES):
        dish_id = f"demo-{position + 1:02}"
        if session.get(Dish, dish_id) is not None:
            continue
        dish = Dish(id=dish_id, restaurant_id=DEMO_RESTAURANT, category_id=f"demo-{category.lower()}",
                    name=f"DEMO — {name}", description="Fictional test fixture, not restaurant recipe or pricing.",
                    image_url=f"/assets/{photo}.webp", photo_alt=f"Illustrative sample photo for {name}",
                    ingredients=[ingredient, "Water"], example_allergens="Fictional fixture; ask staff at real restaurants",
                    allergen_states={key: "unknown" for key in ALLERGENS}, cross_contact_note="Fixture data, not dietary advice",
                    dietary_labels=diets, preparation_min=10, preparation_max=20, preparation_scope="Fixture kitchen estimate excluding queue",
                    preparation_updated_at=datetime.now(timezone.utc).isoformat(), content_approved_by="fictional-fixture-only",
                    spice_level=spice, is_sample=True, available=True, published=False, position=position,
                    bestseller=False, chef_special=False, nutrition=None,
                    portions=[Portion(id=f"{dish_id}-regular", label="Demo serving", quantity="One fictional serving", price_minor=50000, position=0)])
        publish_dish(dish)
        session.add(dish)
    session.commit()


if __name__ == "__main__":
    from .config import Settings
    from .database import build_engine
    engine = build_engine(Settings.from_env().database_url)
    try:
        with Session(engine) as session:
            seed_demo_catalog(session)
        print("12 fictional fixtures seeded in grove-demo; restaurant catalog unchanged.")
    finally:
        engine.dispose()
