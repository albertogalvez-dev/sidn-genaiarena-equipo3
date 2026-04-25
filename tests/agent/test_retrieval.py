from __future__ import annotations

# Retrieval behavior tests for merge order and evidence limiting.

from agent.app.services import retrieval


def test_retrieve_evidence_merges_sources(monkeypatch):
    monkeypatch.setattr(
        "agent.app.services.bq.fetch_mart_evidence",
        lambda **kwargs: [{"competitor_name": "A"}, {"competitor_name": "B"}],
    )
    monkeypatch.setattr(
        "agent.app.services.bq.fetch_vector_evidence",
        lambda **kwargs: [{"content_chunk": "x"}],
    )

    evidence = retrieval.retrieve_evidence(
        project_id="p",
        marts_dataset="m",
        vector_table="v.t",
        competitor_name=None,
        week_start=None,
        limit=10,
    )

    assert len(evidence) == 3
    assert evidence[0]["source"] == "marts"
    assert evidence[-1]["source"] == "vector"


def test_retrieve_evidence_respects_limit(monkeypatch):
    monkeypatch.setattr(
        "agent.app.services.bq.fetch_mart_evidence",
        lambda **kwargs: [{"id": i} for i in range(20)],
    )
    monkeypatch.setattr(
        "agent.app.services.bq.fetch_vector_evidence",
        lambda **kwargs: [{"id": i} for i in range(20)],
    )

    evidence = retrieval.retrieve_evidence(
        project_id="p",
        marts_dataset="m",
        vector_table="v.t",
        competitor_name=None,
        week_start=None,
        limit=5,
    )

    assert len(evidence) == 5
