# =============================================================================
# tests/embeddings/test_pipeline.py
#
# Unit tests for embeddings/pipeline/run.py.
# All external calls (Vertex AI, BigQuery) are mocked — no GCP credentials
# required. Tests run in CI without any cloud access.
#
# Test classes:
#   TestChunkText        — pure logic tests for the chunking helper
#   TestBuildRows        — verifies BQ row assembly from chunks + vectors
#   TestEmbedChunks      — verifies Vertex AI client is called correctly
#   TestRunPipeline      — integration-style tests for the run() entry point
# =============================================================================

from __future__ import annotations

import importlib
import os
from datetime import date, datetime, timezone
from unittest.mock import MagicMock, call, patch

import pytest

from embeddings.pipeline.run import (
    build_rows,
    chunk_text,
    embed_chunks,
    run,
)


# =============================================================================
# TestChunkText
# =============================================================================

class TestChunkText:
    """Pure logic tests — no mocks needed."""

    def test_basic_chunking(self):
        # "abcdefgh" with size=4, overlap=1 → step=3
        # i=0: "abcd", i=3: "defg", i=6: "gh"
        result = chunk_text("abcdefgh", chunk_size=4, overlap=1)
        assert result == ["abcd", "defg", "gh"]

    def test_text_shorter_than_chunk_size(self):
        result = chunk_text("hello", chunk_size=100, overlap=0)
        assert result == ["hello"]

    def test_exact_chunk_size(self):
        result = chunk_text("abcd", chunk_size=4, overlap=0)
        assert result == ["abcd"]

    def test_empty_string_returns_empty(self):
        assert chunk_text("", chunk_size=10, overlap=0) == []

    def test_whitespace_only_returns_empty(self):
        assert chunk_text("   \n  ", chunk_size=10, overlap=0) == []

    def test_no_overlap(self):
        result = chunk_text("abcdef", chunk_size=2, overlap=0)
        assert result == ["ab", "cd", "ef"]

    def test_invalid_chunk_size_raises(self):
        with pytest.raises(ValueError, match="chunk_size"):
            chunk_text("hello", chunk_size=0, overlap=0)

    def test_negative_overlap_raises(self):
        with pytest.raises(ValueError, match="overlap"):
            chunk_text("hello", chunk_size=5, overlap=-1)

    def test_overlap_gte_chunk_size_raises(self):
        with pytest.raises(ValueError, match="overlap"):
            chunk_text("hello", chunk_size=4, overlap=4)


# =============================================================================
# TestBuildRows
# =============================================================================

class TestBuildRows:
    """Verify BQ row assembly from chunks and vectors."""

    def _make_rows(self, n_chunks=2):
        chunks = [f"chunk_{i}" for i in range(n_chunks)]
        vectors = [[0.1 * i] * 3 for i in range(n_chunks)]
        return build_rows(
            competitor_name="TestCo",
            industry="tech",
            source_type="blog",
            week_start=date(2026, 4, 7),
            model_name="text-embedding-005",
            chunks=chunks,
            vectors=vectors,
        )

    def test_returns_one_row_per_chunk(self):
        rows = self._make_rows(n_chunks=3)
        assert len(rows) == 3

    def test_row_schema_keys(self):
        rows = self._make_rows()
        expected_keys = {
            "embedding_id", "competitor_name", "source_type",
            "week_start", "content_chunk", "embedding", "model_name", "ingested_at",
        }
        assert set(rows[0].keys()) == expected_keys

    def test_embedding_id_is_unique(self):
        rows = self._make_rows(n_chunks=10)
        ids = [r["embedding_id"] for r in rows]
        assert len(set(ids)) == 10

    def test_competitor_name_propagated(self):
        rows = self._make_rows()
        assert all(r["competitor_name"] == "TestCo" for r in rows)

    def test_week_start_is_iso_string(self):
        rows = self._make_rows()
        assert rows[0]["week_start"] == "2026-04-07"

    def test_vectors_preserved(self):
        chunks = ["a", "b"]
        vectors = [[1.0, 2.0], [3.0, 4.0]]
        rows = build_rows(
            competitor_name="X", industry="y", source_type="blog",
            week_start=date(2026, 4, 7), model_name="m",
            chunks=chunks, vectors=vectors,
        )
        assert rows[0]["embedding"] == [1.0, 2.0]
        assert rows[1]["embedding"] == [3.0, 4.0]


# =============================================================================
# TestEmbedChunks
# =============================================================================

class TestEmbedChunks:
    """Verify the Vertex AI embedding call is wired correctly."""

    def test_returns_vector_per_chunk(self):
        mock_model = MagicMock()
        mock_model.get_embeddings.return_value = [
            MagicMock(values=[0.1, 0.2]),
            MagicMock(values=[0.3, 0.4]),
        ]
        result = embed_chunks(["chunk_a", "chunk_b"], mock_model)
        assert result == [[0.1, 0.2], [0.3, 0.4]]

    def test_model_called_once(self):
        mock_model = MagicMock()
        mock_model.get_embeddings.return_value = [MagicMock(values=[0.0])]
        embed_chunks(["only one chunk"], mock_model)
        mock_model.get_embeddings.assert_called_once()


# =============================================================================
# TestRunPipeline
# =============================================================================

class TestRunPipeline:
    """Integration-style tests for the run() entry point."""

    def _make_mock_row(self):
        row = MagicMock()
        row.competitor_name = "AcmeCorp"
        row.industry = "tech"
        row.source_type = "blog"
        row.week_start = date(2026, 4, 7)
        row.total_activity_events = 10
        row.blog_events = 5
        row.news_events = 2
        row.instagram_events = 1
        row.tiktok_events = 1
        row.facebook_events = 1
        row.linkedin_events = 0
        return row

    def test_missing_project_id_returns_1(self, monkeypatch):
        monkeypatch.delenv("GCP_PROJECT_ID", raising=False)
        assert run() == 1

    def test_returns_zero_when_no_mart_rows(self, monkeypatch):
        monkeypatch.setenv("GCP_PROJECT_ID", "test-project")

        mock_bq = MagicMock()
        mock_bq.query.return_value.result.return_value = []

        with patch("embeddings.pipeline.run.TextEmbeddingModel"), \
             patch("embeddings.pipeline.run.bigquery.Client", return_value=mock_bq):
            assert run() == 0

    def test_returns_zero_on_successful_run(self, monkeypatch):
        monkeypatch.setenv("GCP_PROJECT_ID", "test-project")

        mock_bq = MagicMock()
        mock_bq.query.return_value.result.return_value = [self._make_mock_row()]
        mock_bq.insert_rows_json.return_value = []  # no errors

        mock_model_instance = MagicMock()
        mock_model_instance.get_embeddings.return_value = [MagicMock(values=[0.1, 0.2, 0.3])]
        mock_model_class = MagicMock()
        mock_model_class.from_pretrained.return_value = mock_model_instance

        with patch("embeddings.pipeline.run.TextEmbeddingModel", mock_model_class), \
             patch("embeddings.pipeline.run.bigquery.Client", return_value=mock_bq):
            assert run() == 0

    def test_embedding_failure_increments_error_count(self, monkeypatch):
        monkeypatch.setenv("GCP_PROJECT_ID", "test-project")

        mock_bq = MagicMock()
        mock_bq.query.return_value.result.return_value = [self._make_mock_row()]

        mock_model_instance = MagicMock()
        mock_model_instance.get_embeddings.side_effect = RuntimeError("Vertex API down")
        mock_model_class = MagicMock()
        mock_model_class.from_pretrained.return_value = mock_model_instance

        with patch("embeddings.pipeline.run.TextEmbeddingModel", mock_model_class), \
             patch("embeddings.pipeline.run.bigquery.Client", return_value=mock_bq):
            result = run()
        assert result >= 1

    def test_bq_insert_errors_increment_error_count(self, monkeypatch):
        monkeypatch.setenv("GCP_PROJECT_ID", "test-project")

        mock_bq = MagicMock()
        mock_bq.query.return_value.result.return_value = [self._make_mock_row()]
        mock_bq.insert_rows_json.return_value = [{"index": 0, "errors": ["some error"]}]

        mock_model_instance = MagicMock()
        mock_model_instance.get_embeddings.return_value = [MagicMock(values=[0.1])]
        mock_model_class = MagicMock()
        mock_model_class.from_pretrained.return_value = mock_model_instance

        with patch("embeddings.pipeline.run.TextEmbeddingModel", mock_model_class), \
             patch("embeddings.pipeline.run.bigquery.Client", return_value=mock_bq):
            result = run()
        assert result >= 1
