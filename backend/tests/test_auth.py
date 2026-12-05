from datetime import datetime, timedelta, timezone

import jwt
import pytest
from fastapi.testclient import TestClient

from app.api.deps import COOKIE_NAME
from app.core.config import get_settings
from app.main import app
from tests.conftest import register

LOGIN = {"email": "a@example.com", "password": "password-123"}


def test_cookie_is_httponly_and_password_not_returned(client):
    response = client.post("/api/auth/login", json=LOGIN)
    cookie = response.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie
    assert not any("password" in key for key in response.json())


@pytest.mark.parametrize("payload", [
    {**LOGIN, "password": "wrong-password"}, {**LOGIN, "email": "nobody@example.com"}])
def test_invalid_login(client, payload):
    assert client.post("/api/auth/login", json=payload).status_code == 401


def test_register_validation(client):
    base = {"full_name": "Someone", "email": "A@Example.com", "password": "password-123"}
    assert client.post("/api/auth/register", json=base).status_code == 409
    assert client.post("/api/auth/register", json={**base, "email": "bad"}).status_code == 422
    assert client.post("/api/auth/register", json={**base, "email": "b@example.com", "password": "short"}).status_code == 422


@pytest.mark.parametrize("method,url", [
    ("get", "/api/tasks"), ("post", "/api/tasks"), ("get", "/api/tasks/stats"), ("get", "/api/tasks/1"),
    ("patch", "/api/tasks/1"), ("delete", "/api/tasks/1"), ("get", "/api/auth/me")])
def test_private_routes_require_login(client, method, url):
    client.cookies.clear()
    kwargs = {"json": {"title": "x"}} if method in ("post", "patch") else {}
    assert getattr(client, method)(url, **kwargs).status_code == 401


def test_users_are_isolated(client):
    task = client.post("/api/tasks", json={"title": "Secret of A", "status": "completed"}).json()
    other = TestClient(app)
    register(other, "b@example.com")
    url = f"/api/tasks/{task['id']}"
    assert other.get("/api/tasks").json() == []
    assert other.get("/api/tasks?search=secret").json() == []
    assert other.get("/api/tasks/stats").json()["total"] == 0
    assert other.get(url).status_code == 404
    assert other.patch(url, json={"title": "hacked"}).status_code == 404
    assert other.delete(url).status_code == 404
    assert other.post("/api/tasks", json={"title": "x", "owner_id": 1}).status_code == 422
    assert client.get(url).json()["title"] == "Secret of A"
    assert client.get("/api/tasks/stats").json()["total"] == 1


def test_logout_revokes_token(client):
    token = client.cookies[COOKIE_NAME]
    assert client.post("/api/auth/logout").status_code == 204
    client.cookies.set(COOKIE_NAME, token)
    assert client.get("/api/auth/me").status_code == 401


@pytest.mark.parametrize("kind", ["expired", "forged", "garbage"])
def test_bad_tokens(client, kind):
    now = datetime.now(timezone.utc)
    claims = {"sub": "1", "ver": 0, "exp": now + timedelta(hours=1)}
    if kind == "expired":
        token = jwt.encode({**claims, "exp": now - timedelta(seconds=1)}, get_settings().jwt_secret, "HS256")
    elif kind == "forged":
        token = jwt.encode(claims, "another-secret-" + "y" * 32, "HS256")
    else:
        token = "not-a-token"
    client.cookies.clear()
    client.cookies.set(COOKIE_NAME, token)
    assert client.get("/api/auth/me").status_code == 401


def test_profile_and_password(client):
    assert client.patch("/api/auth/me", json={"full_name": "New Name", "email": "a@example.com"}).status_code == 200
    change = {"full_name": "New Name", "email": "new@example.com"}
    assert client.patch("/api/auth/me", json=change).status_code == 400
    assert client.patch("/api/auth/me", json={**change, "current_password": "password-123"}).status_code == 200
    assert client.put("/api/auth/password", json={"current_password": "bad", "new_password": "password-456"}).status_code == 400
    assert client.put("/api/auth/password", json={"current_password": "password-123", "new_password": "password-456"}).status_code == 204
    assert client.get("/api/auth/me").status_code == 200
    assert client.post("/api/auth/login", json={"email": "new@example.com", "password": "password-456"}).status_code == 200


def test_foreign_origin_is_rejected(client):
    response = client.post("/api/tasks", json={"title": "x"}, headers={"Origin": "http://evil.example"})
    assert response.status_code == 403
