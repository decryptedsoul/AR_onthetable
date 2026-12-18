"""Run against a dedicated test database, never the production DATABASE_URL."""
import json
import os
from uuid import uuid4
import unittest
from unittest.mock import patch

from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import func, select, text
from sqlalchemy.engine import make_url
from sqlalchemy.orm import Session
from sqlalchemy.exc import DBAPIError

from app.config import BACKEND_DIR, Settings
from app.database import build_engine
from app.import_menu import import_published_menu, SOURCE_FILE
from app.seed_demo import seed_demo_catalog
from app.main import create_app
from app.models import CatalogEditor, Dish, Portion, Restaurant


@unittest.skipUnless(os.getenv("TEST_POSTGRES_URL"), "Set TEST_POSTGRES_URL to a dedicated PostgreSQL test database")
class PostgresTests(unittest.TestCase):
    def test_migrations_import_idempotence_long_ids_and_public_api(self):
        url = make_url(os.environ["TEST_POSTGRES_URL"])
        self.assertIn(url.get_backend_name(), ("postgres", "postgresql"))
        schema = "grove_test_" + uuid4().hex
        admin = build_engine(url.render_as_string(hide_password=False))
        # Schema name is generated here, never supplied by external input.
        with admin.begin() as connection:
            connection.execute(text(f'CREATE SCHEMA "{schema}"'))
        isolated_url = url.update_query_dict({"options": f"-csearch_path={schema}"}).render_as_string(hide_password=False)
        engine = build_engine(isolated_url)
        try:
            with patch.dict(os.environ, {"DATABASE_URL": isolated_url}):
                config = Config(str(BACKEND_DIR / "alembic.ini"))
                command.upgrade(config, "head")
                command.check(config)
            with Session(engine) as session:
                import_published_menu(session)
                count = session.scalar(select(func.count()).select_from(Dish))
                import_published_menu(session)
                self.assertEqual(session.scalar(select(func.count()).select_from(Dish)), count)
                longest = max(json.loads(SOURCE_FILE.read_text(encoding="utf-8"))["items"], key=lambda item: len(item["id"]))["id"]
                self.assertGreater(len(longest), 100)
                self.assertIsNotNone(session.get(Dish, longest))
                self.assertIsNotNone(session.get(Portion, longest + "-listed"))
                seed_demo_catalog(session)
                # Owner provisioning is distinct from the non-owner runtime path.
                session.add(CatalogEditor(role_name=schema, restaurant_id="coconut-grove"))
                session.add(Restaurant(id="policy-other", name="Other tenant", location="Test", instagram_url="", currency="PKR"))
                session.get(Dish, longest).published = False
                session.commit()
            with engine.begin() as connection:
                connection.execute(text(f'CREATE ROLE "{schema}" NOLOGIN NOSUPERUSER NOBYPASSRLS'))
                connection.execute(text(f'GRANT USAGE ON SCHEMA "{schema}" TO "{schema}"'))
                connection.execute(text(f'GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA "{schema}" TO "{schema}"'))
            try:
                with engine.begin() as connection:
                    connection.execute(text(f'SET LOCAL ROLE "{schema}"'))
                    # Explicitly provisioned editor can read its own draft.
                    self.assertEqual(connection.scalar(text("SELECT count(*) FROM dishes WHERE id=:id"), {"id": longest}), 1)
                    # Runtime principals cannot grant themselves access.
                    with self.assertRaises(DBAPIError) as denied:
                        with connection.begin_nested():
                            connection.execute(text("INSERT INTO catalog_editors VALUES (:role, 'policy-other')"), {"role": schema})
                    self.assertEqual(denied.exception.orig.sqlstate, "42501")
                with engine.begin() as connection:
                    connection.execute(text("DELETE FROM catalog_editors WHERE role_name=:role"), {"role": schema})
                with engine.begin() as connection:
                    connection.execute(text(f'SET LOCAL ROLE "{schema}"'))
                    self.assertEqual(connection.scalar(text("SELECT count(*) FROM dishes WHERE id=:id"), {"id": longest}), 0)
                    self.assertEqual(connection.execute(text("UPDATE dishes SET available=false")).rowcount, 0)
                with engine.begin() as connection:
                    # SET LOCAL must not leak through pooled connections.
                    self.assertNotEqual(connection.scalar(text("SELECT current_user")), schema)
                    connection.execute(text("UPDATE dishes SET published=true WHERE id=:id"), {"id": longest})
            finally:
                with engine.begin() as connection:
                    connection.execute(text(f'DROP OWNED BY "{schema}"'))
                    connection.execute(text(f'DROP ROLE "{schema}"'))
            with TestClient(create_app(Settings(database_url=isolated_url))) as client:
                self.assertEqual(client.get("/api/ready").status_code, 200)
                menu = client.get("/api/v1/restaurants/coconut-grove/menu").json()
                self.assertEqual(menu["total"], 166)
                self.assertEqual(client.get("/api/v1/restaurants/coconut-grove/dishes/burger").status_code, 404)
                filtered = client.get("/api/v1/restaurants/grove-demo/menu", params={"dietary": "vegan", "spice_max": 1, "price_max": 50000})
                self.assertEqual(filtered.status_code, 200)
                self.assertGreater(filtered.json()["total"], 0)
                self.assertTrue(all("vegan" in dish["dietary_labels"] for dish in filtered.json()["dishes"]))
                self.assertEqual(client.get("/api/v1/restaurants/grove-demo/menu", params={"exclude_allergens": "milk"}).json()["total"], 0)
            # Exercise reverse migrations against an empty catalog without data loss.
            with engine.begin() as connection:
                connection.execute(text("DELETE FROM portions"))
                connection.execute(text("DELETE FROM dishes"))
            with patch.dict(os.environ, {"DATABASE_URL": isolated_url}):
                command.downgrade(config, "base")
                command.upgrade(config, "head")
                command.check(config)
        finally:
            engine.dispose()
            with admin.begin() as connection:
                connection.execute(text(f'DROP SCHEMA "{schema}" CASCADE'))
            admin.dispose()
