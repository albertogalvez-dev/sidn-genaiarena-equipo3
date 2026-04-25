# =============================================================================
# tests/ingestion/test_connectors.py
#
# WHAT THIS FILE TESTS:
#   All source connector extract() functions (Step 3 stubs).
#
# FOR EVERY CONNECTOR, VERIFIES:
#   1. extract() returns a non-empty list (at least one record).
#   2. Every record contains the four required standard keys defined in base.py.
#   3. competitor_name, industry, and source_type match expected values.
#   4. Source-specific fields (url, handle, query, domain, etc.) are present.
#
# Also verifies that CONNECTOR_REGISTRY is populated and all its values are
# callable — catching any import or registration mistake immediately.
#
# No network calls are made. All tests use mock Competitor objects.
# =============================================================================

import pytest

from ingestion.config.schema import Competitor, CompetitorSources
from ingestion.connectors import CONNECTOR_REGISTRY
from ingestion.connectors import (
    blog,
    facebook,
    instagram,
    linkedin,
    news,
    semrush,
    tiktok,
    youtube,
)
from ingestion.connectors.base import REQUIRED_RECORD_KEYS


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def _make_competitor(name: str = "test_co", industry: str = "tech") -> Competitor:
    """Build a minimal Competitor with no sources for use in connector tests."""
    return Competitor(name=name, industry=industry, sources=CompetitorSources())


def _assert_valid_records(
    records: list[dict],
    expected_source_type: str,
    competitor: Competitor,
) -> None:
    """Assert the standard contract for any connector's output."""
    assert len(records) > 0, "extract() must return at least one record"
    for record in records:
        missing = REQUIRED_RECORD_KEYS - record.keys()
        assert not missing, f"Record is missing required keys: {missing}"
        assert record["competitor_name"] == competitor.name
        assert record["industry"] == competitor.industry
        assert record["source_type"] == expected_source_type


# ---------------------------------------------------------------------------
# Blog connector
# ---------------------------------------------------------------------------


class TestBlogConnector:
    def test_returns_records(self, mocker):
        competitor = _make_competitor()

        mock_entry = mocker.MagicMock()
        mock_entry.link = "https://example.com/article-1"
        mock_entry.title = "Article title"
        mock_entry.summary = "Fallback summary"
        mock_entry.author = "Author Name"
        mock_entry.published = "Mon, 08 Apr 2026 09:00:00 GMT"

        mocker.patch(
            "ingestion.connectors.blog._discover_feed_urls",
            return_value=["https://example.com/feed"],
        )
        mocker.patch(
            "ingestion.connectors.blog.feedparser.parse",
            return_value=mocker.MagicMock(entries=[mock_entry]),
        )
        mocker.patch(
            "ingestion.connectors.blog._extract_body_from_url",
            return_value="Extracted article body",
        )

        records = blog.extract(competitor, "https://example.com/blog")
        _assert_valid_records(records, blog.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert blog.SOURCE_TYPE == "blog"

    def test_url_present_in_record(self, mocker):
        competitor = _make_competitor()

        mock_entry = mocker.MagicMock()
        mock_entry.link = "https://example.com/article-1"
        mock_entry.title = "Article title"
        mock_entry.summary = "Fallback summary"
        mock_entry.author = "Author Name"
        mock_entry.published = "Mon, 08 Apr 2026 09:00:00 GMT"

        mocker.patch(
            "ingestion.connectors.blog._discover_feed_urls",
            return_value=["https://example.com/feed"],
        )
        mocker.patch(
            "ingestion.connectors.blog.feedparser.parse",
            return_value=mocker.MagicMock(entries=[mock_entry]),
        )
        mocker.patch(
            "ingestion.connectors.blog._extract_body_from_url",
            return_value="Extracted article body",
        )

        records = blog.extract(competitor, "https://example.com/blog")
        assert records[0]["url"] == "https://example.com/article-1"

    def test_fallback_to_sitemap_urls(self, mocker):
        competitor = _make_competitor()

        mocker.patch(
            "ingestion.connectors.blog._discover_feed_urls",
            return_value=["https://example.com/feed"],
        )
        mocker.patch(
            "ingestion.connectors.blog.feedparser.parse",
            return_value=mocker.MagicMock(entries=[]),
        )
        mocker.patch(
            "ingestion.connectors.blog._discover_article_urls_via_sitemap",
            return_value=["https://example.com/blog/post-1"],
        )
        mocker.patch(
            "ingestion.connectors.blog._extract_body_from_url",
            return_value="x" * 200,
        )

        records = blog.extract(competitor, "https://example.com/blog")
        _assert_valid_records(records, blog.SOURCE_TYPE, competitor)
        assert records[0]["url"] == "https://example.com/blog/post-1"

    def test_feed_like_source_url_is_normalized_for_fallback(self, mocker):
        competitor = _make_competitor()

        mock_sitemap = mocker.patch(
            "ingestion.connectors.blog._discover_article_urls_via_sitemap",
            return_value=["https://example.com/blog/post-1"],
        )

        mocker.patch(
            "ingestion.connectors.blog._discover_feed_urls",
            return_value=[],
        )
        mocker.patch(
            "ingestion.connectors.blog._extract_body_from_url",
            return_value="x" * 200,
        )

        records = blog.extract(competitor, "https://example.com/blog/feed")
        _assert_valid_records(records, blog.SOURCE_TYPE, competitor)
        mock_sitemap.assert_called_once_with("https://example.com/blog", max_urls=20)

    def test_blog_listing_page_is_not_treated_as_article(self):
        assert not blog._is_blogish_article_url(
            "https://example.com/blog",
            "example.com",
        )
        assert blog._is_blogish_article_url(
            "https://example.com/blog/post-1",
            "example.com",
        )


# ---------------------------------------------------------------------------
# Instagram connector
# ---------------------------------------------------------------------------


class TestInstagramConnector:
    def test_returns_records(self):
        competitor = _make_competitor()
        records = instagram.extract(competitor, "test_handle")
        _assert_valid_records(records, instagram.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert instagram.SOURCE_TYPE == "apify_instagram_handle"

    def test_handle_present_in_record(self):
        competitor = _make_competitor()
        records = instagram.extract(competitor, "test_handle")
        assert records[0]["handle"] == "test_handle"


# ---------------------------------------------------------------------------
# TikTok connector
# ---------------------------------------------------------------------------


class TestTikTokConnector:
    def test_returns_records(self):
        competitor = _make_competitor()
        records = tiktok.extract(competitor, "test_tt_handle")
        _assert_valid_records(records, tiktok.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert tiktok.SOURCE_TYPE == "apify_tiktok_handle"

    def test_handle_present_in_record(self):
        competitor = _make_competitor()
        records = tiktok.extract(competitor, "test_tt_handle")
        assert records[0]["handle"] == "test_tt_handle"


# ---------------------------------------------------------------------------
# Facebook connector
# ---------------------------------------------------------------------------


class TestFacebookConnector:
    def test_returns_records(self):
        competitor = _make_competitor()
        records = facebook.extract(competitor, "TestPage")
        _assert_valid_records(records, facebook.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert facebook.SOURCE_TYPE == "apify_facebook_handle"

    def test_page_present_in_record(self):
        competitor = _make_competitor()
        records = facebook.extract(competitor, "TestPage")
        assert records[0]["page"] == "TestPage"


# ---------------------------------------------------------------------------
# LinkedIn connector
# ---------------------------------------------------------------------------


class TestLinkedInConnector:
    def test_returns_records(self):
        competitor = _make_competitor()
        records = linkedin.extract(competitor, "test-company")
        _assert_valid_records(records, linkedin.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert linkedin.SOURCE_TYPE == "apify_linkedin_handle"

    def test_slug_present_in_record(self):
        competitor = _make_competitor()
        records = linkedin.extract(competitor, "test-company")
        assert records[0]["company_slug"] == "test-company"


# ---------------------------------------------------------------------------
# News connector
# ---------------------------------------------------------------------------


class TestNewsConnector:
    def test_returns_records(self):
        competitor = _make_competitor()
        records = news.extract(competitor, "Test Company Search Query")
        _assert_valid_records(records, news.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert news.SOURCE_TYPE == "newsapi_query"

    def test_query_present_in_record(self):
        competitor = _make_competitor()
        records = news.extract(competitor, "Test Company Search Query")
        assert records[0]["query"] == "Test Company Search Query"


# ---------------------------------------------------------------------------
# SEMrush connector
# ---------------------------------------------------------------------------


class TestSemrushConnector:
    def test_returns_records(self):
        competitor = _make_competitor()
        records = semrush.extract(competitor, "example.com")
        _assert_valid_records(records, semrush.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert semrush.SOURCE_TYPE == "semrush_domain"

    def test_domain_present_in_record(self):
        competitor = _make_competitor()
        records = semrush.extract(competitor, "example.com")
        assert records[0]["domain"] == "example.com"


class TestYoutubeConnector:
    def test_returns_records(self):
        competitor = _make_competitor()
        records = youtube.extract(competitor, "UC_demo_channel")
        _assert_valid_records(records, youtube.SOURCE_TYPE, competitor)

    def test_source_type_constant(self):
        assert youtube.SOURCE_TYPE == "apify_youtube_channel"

    def test_channel_present_in_record(self):
        competitor = _make_competitor()
        records = youtube.extract(competitor, "UC_demo_channel")
        assert records[0]["channel_id"] == "UC_demo_channel"


# ---------------------------------------------------------------------------
# CONNECTOR_REGISTRY completeness
# ---------------------------------------------------------------------------


class TestConnectorRegistry:
    EXPECTED_KEYS = {
        "blog",
        "apify_instagram_handle",
        "apify_tiktok_handle",
        "apify_facebook_handle",
        "apify_linkedin_handle",
        "apify_youtube_channel",
        "newsapi_query",
        "semrush_domain",
    }

    def test_registry_is_not_empty(self):
        assert len(CONNECTOR_REGISTRY) > 0

    def test_all_expected_keys_present(self):
        missing = self.EXPECTED_KEYS - CONNECTOR_REGISTRY.keys()
        assert not missing, f"CONNECTOR_REGISTRY is missing keys: {missing}"

    def test_all_values_are_callable(self):
        for key, fn in CONNECTOR_REGISTRY.items():
            assert callable(fn), f"CONNECTOR_REGISTRY['{key}'] is not callable"
