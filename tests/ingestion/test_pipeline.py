# =============================================================================
# tests/ingestion/test_pipeline.py
#
# WHAT THIS FILE TESTS:
#   The dispatch and error-handling logic in ingestion/pipeline/run.py.
#
# STRATEGY:
#   - dlt.pipeline and pipeline.run() are fully mocked — no BQ calls are made.
#   - load_competitors() is mocked to return controlled Competitor objects.
#   - CONNECTOR_REGISTRY is mocked to control which connectors are available
#     and whether they succeed or raise.
#   - Tests verify behaviour at the boundary: what gets called, with what
#     arguments, and what run() returns.
# =============================================================================

from unittest.mock import MagicMock, call

import pytest

from ingestion.config.schema import Competitor, CompetitorSources


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

_STUB_RECORD = {
    "competitor_name": "test_co",
    "industry": "tech",
    "source_type": "blog",
    "ingested_at": "2026-01-01T00:00:00+00:00",
}

_STUB_NEWS_RECORD = {
    "competitor_name": "test_co",
    "industry": "tech",
    "source_type": "newsapi_query",
    "ingested_at": "2026-01-01T00:00:00+00:00",
}


def _make_competitor(
    name: str = "test_co",
    industry: str = "tech",
    **source_kwargs,
) -> Competitor:
    return Competitor(
        name=name,
        industry=industry,
        sources=CompetitorSources(**source_kwargs),
    )


def _mock_pipeline(mocker) -> MagicMock:
    """Return a mock dlt pipeline whose .run() succeeds by default."""
    mock_pipeline = MagicMock()
    mock_pipeline.run.return_value = MagicMock(load_id="test-load-id")
    mocker.patch("ingestion.pipeline.run.dlt.pipeline", return_value=mock_pipeline)
    return mock_pipeline


# ---------------------------------------------------------------------------
# Dispatch: correct connectors are called with correct arguments
# ---------------------------------------------------------------------------


class TestPipelineDispatch:
    def test_dispatches_active_source_to_registered_connector(self, mocker):
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_connector = MagicMock(return_value=[_STUB_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )

        result = run_pipeline()

        assert result == 0
        mock_connector.assert_called_once_with(competitor, "https://example.com/blog")

    def test_groups_same_source_type_into_one_dlt_call(self, mocker):
        """Two competitors both have 'blog' → dlt.pipeline.run() called once for 'blog'."""
        comp_a = _make_competitor(name="comp_a", blog="https://a.com/blog")
        comp_b = _make_competitor(name="comp_b", blog="https://b.com/blog")
        mock_connector = MagicMock(return_value=[_STUB_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[comp_a, comp_b]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )

        run_pipeline()

        # Connector called once per competitor
        assert mock_connector.call_count == 2
        # But dlt loaded only once (all blog records batched into one call)
        assert mock_pipeline.run.call_count == 1

    def test_multiple_source_types_each_get_own_dlt_call(self, mocker):
        competitor = _make_competitor(
            blog="https://example.com/blog",
            newsapi_query="Example Co",
        )
        mock_blog = MagicMock(return_value=[_STUB_RECORD])
        mock_news = MagicMock(return_value=[_STUB_NEWS_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY",
            {"blog": mock_blog, "newsapi_query": mock_news},
        )

        run_pipeline()

        # One dlt.pipeline.run() call per source type
        assert mock_pipeline.run.call_count == 2
        called_table_names = {
            c.kwargs["table_name"] for c in mock_pipeline.run.call_args_list
        }
        assert called_table_names == {"blog", "newsapi_query"}

    def test_unregistered_source_type_is_skipped_silently(self, mocker):
        """Source key exists in YAML but has no connector → skipped, no error."""
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        # Empty registry — "blog" is not registered
        mocker.patch("ingestion.pipeline.run.CONNECTOR_REGISTRY", {})

        result = run_pipeline()

        assert result == 0
        mock_pipeline.run.assert_not_called()


# ---------------------------------------------------------------------------
# Error handling: failures are caught and counted, run continues
# ---------------------------------------------------------------------------


class TestPipelineErrorHandling:
    def test_connector_exception_is_caught_and_counted(self, mocker):
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_connector = MagicMock(side_effect=RuntimeError("network timeout"))
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )

        result = run_pipeline()

        # One error counted, but pipeline didn't crash
        assert result == 1
        # Nothing to load if extract failed
        mock_pipeline.run.assert_not_called()

    def test_dlt_load_exception_is_caught_and_counted(self, mocker):
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_connector = MagicMock(return_value=[_STUB_RECORD])
        mock_pipeline = _mock_pipeline(mocker)
        mock_pipeline.run.side_effect = Exception("BigQuery auth error")

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )

        result = run_pipeline()

        assert result == 1

    def test_one_connector_failure_does_not_stop_other_connectors(self, mocker):
        """blog raises, newsapi succeeds → error_count=1, news records still loaded."""
        competitor = _make_competitor(
            blog="https://example.com/blog",
            newsapi_query="Example Co",
        )
        mock_blog = MagicMock(side_effect=RuntimeError("blog scraper down"))
        mock_news = MagicMock(return_value=[_STUB_NEWS_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY",
            {"blog": mock_blog, "newsapi_query": mock_news},
        )

        result = run_pipeline()

        # Blog failure counted, but news connector still ran
        assert result == 1
        mock_news.assert_called_once()
        # dlt was still called for the news records
        mock_pipeline.run.assert_called_once()
        assert mock_pipeline.run.call_args.kwargs["table_name"] == "newsapi_query"

    def test_one_load_failure_does_not_stop_other_loads(self, mocker):
        """blog load raises, newsapi load succeeds → error_count=1."""
        competitor = _make_competitor(
            blog="https://example.com/blog",
            newsapi_query="Example Co",
        )
        mock_blog_connector = MagicMock(return_value=[_STUB_RECORD])
        mock_news_connector = MagicMock(return_value=[_STUB_NEWS_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        # First pipeline.run() call raises, second succeeds
        mock_pipeline.run.side_effect = [
            Exception("blog table write failed"),
            MagicMock(load_id="lid2"),
        ]

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY",
            {"blog": mock_blog_connector, "newsapi_query": mock_news_connector},
        )

        result = run_pipeline()

        assert result == 1
        assert mock_pipeline.run.call_count == 2


# ---------------------------------------------------------------------------
# Return code
# ---------------------------------------------------------------------------


class TestPipelineReturnCode:
    def test_returns_zero_on_full_success(self, mocker):
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_connector = MagicMock(return_value=[_STUB_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )

        assert run_pipeline() == 0

    def test_returns_zero_when_no_records_extracted(self, mocker):
        """All connectors run fine but return empty lists → nothing loaded, still 0."""
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_connector = MagicMock(return_value=[])
        mock_pipeline = _mock_pipeline(mocker)

        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )

        result = run_pipeline()

        assert result == 0
        # No records means no load calls
        mock_pipeline.run.assert_not_called()


# ---------------------------------------------------------------------------
# Runtime config: staged vs direct dlt initialization
# ---------------------------------------------------------------------------


class TestPipelineRuntimeConfig:
    def test_uses_staged_mode_when_bucket_url_is_present(self, mocker):
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_connector = MagicMock(return_value=[_STUB_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        pipeline_factory = mocker.patch(
            "ingestion.pipeline.run.dlt.pipeline", return_value=mock_pipeline
        )
        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )
        mocker.patch.dict(
            "os.environ",
            {
                "DLT_LOAD_MODE": "staged",
                "DLT_STAGING_BUCKET_URL": "gs://example-landing",
            },
            clear=False,
        )

        result = run_pipeline()

        assert result == 0
        assert pipeline_factory.call_args.kwargs["staging"] == "filesystem"

    def test_skips_staging_when_direct_mode_is_explicit(self, mocker):
        competitor = _make_competitor(blog="https://example.com/blog")
        mock_connector = MagicMock(return_value=[_STUB_RECORD])
        mock_pipeline = _mock_pipeline(mocker)

        pipeline_factory = mocker.patch(
            "ingestion.pipeline.run.dlt.pipeline", return_value=mock_pipeline
        )
        mocker.patch(
            "ingestion.pipeline.run.load_competitors", return_value=[competitor]
        )
        mocker.patch(
            "ingestion.pipeline.run.CONNECTOR_REGISTRY", {"blog": mock_connector}
        )
        mocker.patch.dict(
            "os.environ",
            {
                "DLT_LOAD_MODE": "direct",
                "DLT_STAGING_BUCKET_URL": "gs://example-landing",
            },
            clear=False,
        )

        result = run_pipeline()

        assert result == 0
        assert "staging" not in pipeline_factory.call_args.kwargs


# ---------------------------------------------------------------------------
# Import alias (keeps test readable and import path in one place)
# ---------------------------------------------------------------------------

from ingestion.pipeline.run import run as run_pipeline  # noqa: E402
