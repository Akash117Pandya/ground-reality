from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_system_status():
    response = client.get("/api/v1/system/status")
    assert response.status_code == 200


def test_constituencies():
    response = client.get("/api/v1/geography/constituencies")
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_research_coverage():
    response = client.get("/api/v1/research/coverage")
    assert response.status_code == 200
    assert "national" in response.json()


def test_research_issues():
    response = client.get("/api/v1/research/issues")
    assert response.status_code == 200
    assert isinstance(response.json(), list)