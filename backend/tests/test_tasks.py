import pytest


def make(client, **values):
    response = client.post("/api/tasks", json={"title": "Task", **values})
    assert response.status_code == 201, response.text
    return response.json()


def test_health(client):
    assert client.get("/health").json() == {"status": "ok", "database": "ok"}


def test_create_with_defaults_and_read(client):
    task = make(client, title="  Write report  ")
    assert task["title"] == "Write report"
    assert (task["status"], task["priority"]) == ("pending", "medium")
    assert client.get(f"/api/tasks/{task['id']}").json()["title"] == "Write report"


@pytest.mark.parametrize("payload", [
    {}, {"title": "   "}, {"title": "x" * 151}, {"title": "a", "status": "done"},
    {"title": "a", "priority": "urgent"}, {"title": "a", "due_date": "tomorrow"},
    {"title": "a", "unknown": 1},
])
def test_create_rejects_invalid_data(client, payload):
    assert client.post("/api/tasks", json=payload).status_code == 422


def test_partial_update(client):
    task = make(client, description="keep me", due_date="2026-12-20")
    updated = client.patch(f"/api/tasks/{task['id']}", json={"status": "completed"}).json()
    assert updated["status"] == "completed"
    assert updated["description"] == "keep me"
    assert updated["updated_at"] >= task["updated_at"]
    cleared = client.patch(f"/api/tasks/{task['id']}", json={"due_date": None}).json()
    assert cleared["due_date"] is None


@pytest.mark.parametrize("payload", [{"title": None}, {"status": None}, {"priority": None}, {"title": ""}])
def test_update_rejects_invalid_data(client, payload):
    task = make(client)
    assert client.patch(f"/api/tasks/{task['id']}", json=payload).status_code == 422


def test_delete_and_not_found(client):
    task = make(client)
    url = f"/api/tasks/{task['id']}"
    assert client.delete(url).status_code == 204
    assert client.get(url).status_code == 404
    assert client.patch(url, json={"title": "x"}).status_code == 404
    assert client.delete(url).status_code == 404


def test_search_filters_and_sort(client):
    make(client, title="Alpha", priority="high", due_date="2026-12-30")
    make(client, title="Beta", description="contains ALPHA too", status="completed")
    make(client, title="Gamma 100%", due_date="2026-12-10")

    def titles(query):
        return [t["title"] for t in client.get(f"/api/tasks?{query}").json()]

    assert set(titles("search=alpha")) == {"Alpha", "Beta"}
    assert titles("search=%25") == ["Gamma 100%"]
    assert titles("status=completed") == ["Beta"]
    assert titles("priority=high") == ["Alpha"]
    assert titles("sort_by=due_date&order=asc") == ["Gamma 100%", "Alpha", "Beta"]
    assert titles("sort_by=due_date&order=desc") == ["Alpha", "Gamma 100%", "Beta"]
    assert titles("sort_by=created_at&order=asc") == ["Alpha", "Beta", "Gamma 100%"]
    assert len(titles("limit=2")) == 2
    assert client.get("/api/tasks?sort_by=title").status_code == 422


def test_stats(client):
    assert client.get("/api/tasks/stats").json() == {
        "total": 0, "pending": 0, "in_progress": 0, "completed": 0, "progress": 0.0}
    for status in ("pending", "in_progress", "completed", "completed"):
        make(client, status=status)
    assert client.get("/api/tasks/stats").json() == {
        "total": 4, "pending": 1, "in_progress": 1, "completed": 2, "progress": 50.0}
