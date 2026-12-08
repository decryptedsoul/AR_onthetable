from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.orm import Session

from ..repositories.catalog import CatalogRepository
from ..schemas import ARRead, DishRead, MenuRead, ReviewsRead
from ..services.catalog import CatalogService
from ..menu_query import MenuQuery

router = APIRouter(prefix="/api/v1/restaurants/{restaurant_id}", tags=["Menu"])


def get_session(request: Request):
    # A fresh session per request; never share mutable sessions between guests.
    with Session(request.app.state.engine) as session:
        yield session


def get_catalog(session: Annotated[Session, Depends(get_session)]):
    return CatalogService(CatalogRepository(session))


Catalog = Annotated[CatalogService, Depends(get_catalog)]


@router.get("/menu", response_model=MenuRead)
def menu(
    restaurant_id: str, catalog: Catalog,
    filters: Annotated[MenuQuery, Query()],
):
    return catalog.menu(restaurant_id, filters.q, filters.category, filters.limit, filters.offset, filters.dish_ids, filters)


@router.get("/dishes/{dish_id}", response_model=DishRead)
def dish(restaurant_id: str, dish_id: str, catalog: Catalog):
    return catalog.dish(restaurant_id, dish_id)


@router.get("/dishes/{dish_id}/reviews", response_model=ReviewsRead)
def reviews(restaurant_id: str, dish_id: str, catalog: Catalog):
    catalog.dish(restaurant_id, dish_id)
    return ReviewsRead()


@router.get("/dishes/{dish_id}/ar", response_model=ARRead)
def ar(restaurant_id: str, dish_id: str, catalog: Catalog):
    catalog.dish(restaurant_id, dish_id)
    return ARRead()
