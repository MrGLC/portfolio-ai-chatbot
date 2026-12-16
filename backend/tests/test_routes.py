import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="module")
def client():
    # `with` runs the startup hook (init_redis); it must not need a live Redis
    with TestClient(app) as c:
        yield c


def test_root(client):
    r = client.get("/")
    assert r.status_code == 200
    assert "message" in r.json()


def test_home(client):
    r = client.get("/api/home")
    assert r.status_code == 200
    assert {"title", "subtitle", "description"} <= r.json().keys()


def test_about(client):
    r = client.get("/api/about")
    assert r.status_code == 200
    data = r.json()
    assert {"bio", "skills", "experience"} <= data.keys()
    assert isinstance(data["skills"], list)


def test_projects(client):
    r = client.get("/api/projects")
    assert r.status_code == 200
    projects = r.json()
    assert isinstance(projects, list) and projects
    for p in projects:
        assert {"id", "title", "technologies"} <= p.keys()
        assert isinstance(p["technologies"], list)


def test_chatbot_demo_echoes_message(client):
    r = client.post("/api/chatbot/demo", json={"message": "hola smoke"})
    assert r.status_code == 200
    assert "hola smoke" in r.json()["response"]


def test_chatbot_demo_rejects_missing_message(client):
    assert client.post("/api/chatbot/demo", json={}).status_code == 422
