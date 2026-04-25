from __future__ import annotations

# LLM helper tests for no-evidence guardrail and suggestion extraction.

from agent.app.services import llm


def test_generate_answer_without_evidence_returns_guardrail_message():
    answer, suggestions = llm.generate_answer(
        project_id="p",
        region="europe-southwest1",
        model_name="gemini-1.5-pro",
        question="What changed?",
        evidence=[],
    )

    assert "could not find enough evidence" in answer.lower()
    assert len(suggestions) >= 1


def test_generate_answer_with_evidence_uses_vertex_call(monkeypatch):
    monkeypatch.setattr(
        "agent.app.services.llm._call_vertex_model",
        lambda **kwargs: "Answer line\n- Suggestion A\n- Suggestion B",
    )

    answer, suggestions = llm.generate_answer(
        project_id="p",
        region="europe-southwest1",
        model_name="gemini-1.5-pro",
        question="What changed?",
        evidence=[{"source": "marts", "competitor_name": "Acme"}],
    )

    assert "Answer line" in answer
    assert suggestions == ["Suggestion A", "Suggestion B"]
