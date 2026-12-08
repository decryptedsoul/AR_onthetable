from sqlalchemy import String, cast, func, or_, select
from sqlalchemy.orm import Session, joinedload, selectinload

from ..models import Category, Dish, Portion, Restaurant
from ..menu_query import MenuQuery


class CatalogRepository:
    def __init__(self, session: Session):
        self.session = session

    def restaurant(self, restaurant_id: str):
        return self.session.get(Restaurant, restaurant_id)

    def categories(self, restaurant_id: str):
        return self.session.scalars(
            select(Category).where(Category.restaurant_id == restaurant_id, Category.deleted_at.is_(None),
                Category.id.in_(select(Dish.category_id).where(Dish.restaurant_id == restaurant_id, Dish.published.is_(True), Dish.deleted_at.is_(None))))
            .order_by(Category.position, Category.id)
        ).all()

    def dishes(self, restaurant_id: str, query: str, category: str | None, limit: int, offset: int, dish_ids: list[str] | None = None, options: MenuQuery | None = None):
        filters = [Dish.restaurant_id == restaurant_id, Dish.published.is_(True), Dish.deleted_at.is_(None)]
        if category:
            filters.append(Dish.category_id == category)
        if dish_ids is not None:
            filters.append(Dish.id.in_(dish_ids))
        if query:
            value = query.strip().lower()
            filters.append(or_(
                func.lower(Dish.name).contains(value, autoescape=True),
                func.lower(Dish.description).contains(value, autoescape=True),
                func.lower(cast(Dish.ingredients, String)).contains(value, autoescape=True),
            ))
        if options:
            for diet in set(options.dietary):
                if self.session.bind.dialect.name == "postgresql":
                    from sqlalchemy.dialects.postgresql import JSONB
                    filters.append(cast(Dish.dietary_labels, JSONB).contains([diet]))
                else:
                    labels = func.json_each(Dish.dietary_labels).table_valued("key", "value").alias()
                    filters.append(select(1).select_from(labels).where(labels.c.value == diet).exists())
            if options.spice_max is not None:
                filters.append(Dish.spice_level <= options.spice_max)
            if options.prep_max is not None:
                filters.append(Dish.preparation_max <= options.prep_max)
            if options.available_only:
                filters.append(Dish.available.is_(True))
            if options.bestseller_only:
                filters.append(Dish.bestseller.is_(True))
            prices = [Portion.dish_id == Dish.id]
            if options.price_min is not None:
                prices.append(Portion.price_minor >= options.price_min)
            if options.price_max is not None:
                prices.append(Portion.price_minor <= options.price_max)
            if len(prices) > 1:
                filters.append(select(1).where(*prices).exists())
            for allergen in set(options.exclude_allergens):
                state = Dish.allergen_states[allergen].as_string()
                if options.include_unknown_allergens:
                    filters.append(or_(state.is_(None), state == "unknown"))
                else:
                    # The current tri-state contract has no confirmed-absence
                    # state: never turn Unknown into an allergen-free result.
                    filters.append(Dish.id.is_(None))
        total = self.session.scalar(select(func.count()).select_from(Dish).where(*filters))
        statement = select(Dish).where(*filters).options(
            joinedload(Dish.category), selectinload(Dish.portions)
        ).order_by(Dish.position, Dish.id).offset(offset).limit(limit)
        return self.session.scalars(statement).all(), total

    def dish(self, restaurant_id: str, dish_id: str):
        return self.session.scalar(select(Dish).where(
            Dish.id == dish_id, Dish.restaurant_id == restaurant_id, Dish.published.is_(True), Dish.deleted_at.is_(None)
        ).options(joinedload(Dish.category), selectinload(Dish.portions)))
