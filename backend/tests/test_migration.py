"""La migration conserve les anciennes tâches et les attribue au compte administrateur."""
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, text

from app.core.config import get_settings

INI = str(Path(__file__).resolve().parents[1] / "alembic.ini")


def test_old_tasks_are_preserved(tmp_path, monkeypatch):
    url = f"sqlite:///{tmp_path / 'old.db'}"
    monkeypatch.setenv("DATABASE_URL", url)
    monkeypatch.setenv("ADMIN_EMAIL", "")
    monkeypatch.setenv("ADMIN_PASSWORD", "")
    get_settings.cache_clear()
    config, engine = Config(INI), create_engine(url)
    command.upgrade(config, "0001")
    with engine.begin() as db:
        db.execute(text("INSERT INTO tasks (title, status, priority, created_at, updated_at) "
                        "VALUES ('old', 'pending', 'low', '2026-01-01', '2026-01-01')"))
    with pytest.raises(RuntimeError, match="ADMIN_EMAIL"):
        command.upgrade(config, "head")

    monkeypatch.setenv("ADMIN_EMAIL", "admin@example.com")
    monkeypatch.setenv("ADMIN_PASSWORD", "password-123")
    get_settings.cache_clear()
    command.upgrade(config, "head")
    query = text("SELECT t.title, u.email FROM tasks t JOIN users u ON u.id = t.owner_id")
    with engine.connect() as db:
        assert db.execute(query).all() == [("old", "admin@example.com")]
    command.downgrade(config, "0001")
    with engine.connect() as db:
        assert db.scalar(text("SELECT COUNT(*) FROM tasks")) == 1
    get_settings.cache_clear()
