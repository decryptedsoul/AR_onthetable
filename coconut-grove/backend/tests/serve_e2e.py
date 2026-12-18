"""Isolated browser-test API; never use the developer or deployed database."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from alembic import command
from alembic.config import Config
from sqlalchemy.orm import Session
import uvicorn


def main():
    with TemporaryDirectory(prefix="grove-browser-") as directory:
        os.environ["DATABASE_URL"] = f"sqlite:///{Path(directory).as_posix()}/menu.db"
        os.environ.pop("VERCEL", None)
        os.environ.pop("RENDER", None)
        from app.config import BACKEND_DIR, Settings
        from app.database import build_engine
        from app.import_menu import import_published_menu
        from app.main import create_app

        command.upgrade(Config(str(BACKEND_DIR / "alembic.ini")), "head")
        engine = build_engine(os.environ["DATABASE_URL"])
        try:
            with Session(engine) as session:
                import_published_menu(session)
        finally:
            engine.dispose()
        uvicorn.run(create_app(Settings.from_env()), host="127.0.0.1", port=8011)


if __name__ == "__main__":
    main()
