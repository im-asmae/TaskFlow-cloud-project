import os

# Les tests utilisent une base SQLite en mémoire, jamais la base réelle.
os.environ["DATABASE_URL"] = "sqlite://"
os.environ["JWT_SECRET"] = "test-only-secret-" + "x" * 32

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.session import Base, get_db
from app.main import app


def register(client, email):
    response = client.post("/api/auth/register",
                           json={"full_name": "Test User", "email": email, "password": "password-123"})
    assert response.status_code == 201, response.text
    return response.json()


@pytest.fixture
def client():
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)

    def override():
        with factory() as session:
            yield session

    app.dependency_overrides[get_db] = override
    client = TestClient(app)
    register(client, "a@example.com")
    yield client
    app.dependency_overrides.clear()
    engine.dispose()
