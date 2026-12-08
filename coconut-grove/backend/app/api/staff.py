from typing import Annotated
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session, joinedload, selectinload

from ..auth import Staff, require_staff
from ..content import publish_dish
from ..models import CatalogAudit, Category, Dish, Portion, Restaurant
from ..schemas import RestaurantRead
from ..services.catalog import serialize_dish
from ..staff_schemas import AvailabilityWrite, CategoryWrite, DishWrite, SettingsWrite

router = APIRouter(prefix="/api/v1/staff/restaurants/{restaurant_id}", tags=["Staff"])
Identity = Annotated[Staff, Depends(require_staff)]


def get_staff_session(request: Request, staff: Identity):
    with Session(request.app.state.engine, expire_on_commit=False) as session:
        if session.bind.dialect.name == "postgresql":
            # Role is read from provisioned membership, never from request input.
            role = session.bind.dialect.identifier_preparer.quote(staff.database_role)
            session.execute(text(f"SET LOCAL ROLE {role}"))
        yield session


Database = Annotated[Session, Depends(get_staff_session)]


def record(session: Session, staff: Staff, action: str, target: str):
    session.add(CatalogAudit(id=str(uuid4()), restaurant_id=staff.restaurant_id, actor_id=staff.user_id,
                            action=action, target_id=target, occurred_at=datetime.now(timezone.utc).isoformat()))


def find_dish(session: Session, staff: Staff, dish_id: str):
    dish = session.scalar(select(Dish).where(Dish.id == dish_id, Dish.restaurant_id == staff.restaurant_id,
        Dish.deleted_at.is_(None)).options(joinedload(Dish.category), selectinload(Dish.portions)))
    if dish is None:
        raise HTTPException(404, "Dish not found")
    return dish


@router.get("/session")
def staff_session(staff: Identity):
    return {"user_id": staff.user_id, "restaurant_id": staff.restaurant_id, "role": staff.role}


@router.get("/catalog")
def catalog(staff: Identity, session: Database):
    restaurant = session.get(Restaurant, staff.restaurant_id)
    if restaurant is None:
        raise HTTPException(404, "Restaurant not found")
    categories = session.scalars(select(Category).where(Category.restaurant_id == staff.restaurant_id, Category.deleted_at.is_(None)).order_by(Category.position)).all()
    dishes = session.scalars(select(Dish).where(Dish.restaurant_id == staff.restaurant_id, Dish.deleted_at.is_(None)).options(joinedload(Dish.category), selectinload(Dish.portions)).order_by(Dish.position)).all()
    return {"restaurant": RestaurantRead.model_validate(restaurant),
            "categories": [{"id": c.id, "name": c.name, "position": c.position} for c in categories],
            "dishes": [{**serialize_dish(d).model_dump(), "category_id": d.category_id, "published": d.published, "position": d.position} for d in dishes]}


@router.put("/settings", response_model=RestaurantRead)
def settings(body: SettingsWrite, staff: Identity, session: Database):
    if staff.role != "admin":
        raise HTTPException(403, "Restaurant settings require an administrator")
    restaurant = session.get(Restaurant, staff.restaurant_id)
    if restaurant is None:
        raise HTTPException(404, "Restaurant not found")
    for key, value in body.model_dump().items():
        setattr(restaurant, key, value)
    record(session, staff, "settings.updated", restaurant.id)
    session.commit()
    return restaurant


@router.post("/categories", status_code=201)
def create_category(body: CategoryWrite, staff: Identity, session: Database):
    existing = session.scalar(select(Category).where(Category.restaurant_id == staff.restaurant_id, Category.name == body.name))
    if existing:
        raise HTTPException(409, "Category name already exists, including archived categories")
    category = Category(id=str(uuid4()), restaurant_id=staff.restaurant_id, **body.model_dump())
    session.add(category)
    record(session, staff, "category.created", category.id)
    session.commit()
    return {"id": category.id, "name": category.name, "position": category.position}


@router.put("/categories/{category_id}")
def update_category(category_id: str, body: CategoryWrite, staff: Identity, session: Database):
    category = session.get(Category, category_id)
    if category is None or category.restaurant_id != staff.restaurant_id or category.deleted_at:
        raise HTTPException(404, "Category not found")
    conflict = session.scalar(select(Category.id).where(Category.restaurant_id == staff.restaurant_id, Category.name == body.name, Category.id != category_id))
    if conflict:
        raise HTTPException(409, "Category name already exists")
    category.name, category.position = body.name, body.position
    record(session, staff, "category.updated", category.id)
    session.commit()
    return {"id": category.id, "name": category.name, "position": category.position}


@router.delete("/categories/{category_id}")
def delete_category(category_id: str, staff: Identity, session: Database):
    category = session.get(Category, category_id)
    if category is None or category.restaurant_id != staff.restaurant_id or category.deleted_at:
        raise HTTPException(404, "Category not found")
    count = session.scalar(select(func.count()).select_from(Dish).where(Dish.category_id == category_id, Dish.deleted_at.is_(None)))
    if count:
        raise HTTPException(409, "Move or archive dishes before archiving this category")
    category.deleted_at = datetime.now(timezone.utc).isoformat()
    record(session, staff, "category.archived", category.id)
    session.commit()
    return {"status": "archived"}


def apply_draft(dish: Dish, body: DishWrite, staff: Staff, session: Session):
    category = session.get(Category, body.category_id)
    if category is None or category.restaurant_id != staff.restaurant_id or category.deleted_at:
        raise HTTPException(422, "Choose an active category in this restaurant")
    if body.preparation_min is not None and body.preparation_max is not None and body.preparation_min > body.preparation_max:
        raise HTTPException(422, "Preparation range is reversed")
    data = body.model_dump(exclude={"portions", "content_approved_by"})
    if body.preparation_updated_at:
        data["preparation_updated_at"] = body.preparation_updated_at.isoformat()
    for key, value in data.items():
        setattr(dish, key, value)
    dish.content_approved_by = None
    dish.category = category
    dish.portions = [Portion(id=str(uuid4()), label=p.label, quantity=p.quantity, price_minor=p.price_minor, position=i) for i, p in enumerate(body.portions)]


@router.post("/dishes", status_code=201)
def create_dish(body: DishWrite, staff: Identity, session: Database):
    dish = Dish(id=str(uuid4()), restaurant_id=staff.restaurant_id, published=False, is_sample=False, example_allergens="Unconfirmed")
    apply_draft(dish, body, staff, session)
    session.add(dish)
    record(session, staff, "dish.created", dish.id)
    session.commit()
    return {"id": dish.id, "published": False}


@router.put("/dishes/{dish_id}")
def update_dish(dish_id: str, body: DishWrite, staff: Identity, session: Database):
    dish = find_dish(session, staff, dish_id)
    if dish.published:
        raise HTTPException(409, "Unpublish this dish before editing its draft")
    apply_draft(dish, body, staff, session)
    record(session, staff, "dish.updated", dish.id)
    session.commit()
    return {"id": dish.id, "published": False}


@router.post("/dishes/{dish_id}/publish")
def publish(dish_id: str, staff: Identity, session: Database):
    dish = find_dish(session, staff, dish_id)
    dish.content_approved_by = staff.user_id
    try:
        publish_dish(dish)
    except ValueError as error:
        raise HTTPException(422, str(error)) from None
    record(session, staff, "dish.published", dish.id)
    session.commit()
    return {"id": dish.id, "published": True}


@router.post("/dishes/{dish_id}/unpublish")
def unpublish(dish_id: str, staff: Identity, session: Database):
    dish = find_dish(session, staff, dish_id)
    dish.published = False
    record(session, staff, "dish.unpublished", dish.id)
    session.commit()
    return {"id": dish.id, "published": False}


@router.patch("/dishes/{dish_id}/availability")
def availability(dish_id: str, body: AvailabilityWrite, staff: Identity, session: Database):
    dish = find_dish(session, staff, dish_id)
    dish.available = body.available
    record(session, staff, "dish.availability", dish.id)
    session.commit()
    return {"id": dish.id, "available": dish.available}


@router.delete("/dishes/{dish_id}")
def delete_dish(dish_id: str, staff: Identity, session: Database):
    dish = find_dish(session, staff, dish_id)
    dish.published = False
    dish.deleted_at = datetime.now(timezone.utc).isoformat()
    record(session, staff, "dish.archived", dish.id)
    session.commit()
    return {"status": "archived"}
