from __future__ import annotations

# Contract tests for FastAPI endpoints. All service calls are mocked.

from fastapi.testclient import TestClient

from agent.backend import app


client = TestClient(app)


def test_healthz():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_ask_success(monkeypatch):
    monkeypatch.setenv("GCP_PROJECT_ID", "test-project")

    def _fake_invoke(**kwargs):
        return [{"source": "marts", "competitor_name": "Acme"}]


    monkeypatch.setattr("agent.backend.invoke", _fake_invoke)

    response = client.post(
        "/invoke",
        json={"question": "What happened this week?", "max_evidence_rows": 5},
    )

    assert response.status_code == 200
    body = response.json()


# def test_ask_requires_project_id(monkeypatch):
#     monkeypatch.delenv("GCP_PROJECT_ID", raising=False)
#     response = client.post("/ask", json={"question": "Question"})
#     assert response.status_code == 500
