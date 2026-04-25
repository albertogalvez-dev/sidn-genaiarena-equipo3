# =============================================================================
# tests/ingestion/test_config_loader.py
#
# WHAT THIS FILE DOES:
#   Tests the config loading and validation layer (config/loader.py and
#   config/schema.py) before any connector or pipeline code is written.
#
# WHY THESE TESTS MATTER:
#   The entire pipeline is driven by competitors.yaml. If the loader silently
#   accepts a broken config, every downstream step produces wrong or missing
#   data. These tests lock in the contract early.
#
# HOW TO RUN:
#   From the repo root:
#     pip install -r ingestion/requirements.txt
#     pytest tests/ingestion/test_config_loader.py -v
# =============================================================================

from pathlib import Path

import pytest

from ingestion.config.loader import active_sources, load_competitors

FIXTURES = Path(__file__).parent / "fixtures"


# -----------------------------------------------------------------------------
# Happy path
# -----------------------------------------------------------------------------


def test_valid_config_loads_two_competitors():
    """A well-formed YAML returns the correct number of competitors."""
    competitors = load_competitors(FIXTURES / "valid_competitors.yaml")
    assert len(competitors) == 2


def test_valid_config_competitor_names_are_normalised():
    """
    Competitor names are lowercased and spaces replaced with underscores
    so they are safe to use as BigQuery column values.
    """
    competitors = load_competitors(FIXTURES / "valid_competitors.yaml")
    names = [c.name for c in competitors]
    assert "test_competitor_a" in names
    assert "test_competitor_b" in names


def test_valid_config_industry_is_present_on_all_competitors():
    """
    industry must be set on every competitor — it propagates to every
    raw BigQuery record as a queryable dimension.
    """
    competitors = load_competitors(FIXTURES / "valid_competitors.yaml")
    for competitor in competitors:
        assert competitor.industry, f"{competitor.name} is missing industry"


def test_valid_config_sources_are_parsed():
    """Source keys on competitor_a are accessible as typed attributes."""
    competitors = load_competitors(FIXTURES / "valid_competitors.yaml")
    comp_a = next(c for c in competitors if c.name == "test_competitor_a")
    assert comp_a.sources.blog == "https://www.test-a.com/blog"
    assert comp_a.sources.newsapi_query == "Test Competitor A"
    assert comp_a.sources.apify_instagram_handle == "test_a_ig"


# -----------------------------------------------------------------------------
# Required field enforcement
# -----------------------------------------------------------------------------


def test_missing_industry_raises_validation_error():
    """
    A competitor entry without industry must fail immediately with a clear
    error — not silently load and produce records without the industry column.
    """
    with pytest.raises(Exception) as exc_info:
        load_competitors(FIXTURES / "missing_industry.yaml")
    assert "industry" in str(exc_info.value).lower()


def test_empty_competitors_list_raises_validation_error():
    """
    An empty competitors list must raise a validation error.
    A pipeline run against zero competitors is always a misconfiguration.
    """
    with pytest.raises(Exception) as exc_info:
        load_competitors(FIXTURES / "empty_competitors.yaml")
    assert "competitor" in str(exc_info.value).lower()


def test_missing_config_file_raises_file_not_found():
    """If the YAML file does not exist, the error should be immediate and clear."""
    with pytest.raises(FileNotFoundError):
        load_competitors(FIXTURES / "nonexistent_competitors.yaml")


# -----------------------------------------------------------------------------
# Graceful source handling
# -----------------------------------------------------------------------------


def test_active_sources_returns_only_non_none_keys():
    """
    active_sources() must only return source keys that have a value.
    This is the mechanism that lets the pipeline skip missing sources
    without any if/else logic in connector code.
    """
    competitors = load_competitors(FIXTURES / "valid_competitors.yaml")
    # competitor_b only has blog configured
    comp_b = next(c for c in competitors if c.name == "test_competitor_b")
    sources = active_sources(comp_b)
    assert "blog" in sources
    assert "apify_instagram_handle" not in sources
    assert "newsapi_query" not in sources


def test_active_sources_returns_all_configured_keys_for_competitor_a():
    """competitor_a has three sources — all three must appear in active_sources()."""
    competitors = load_competitors(FIXTURES / "valid_competitors.yaml")
    comp_a = next(c for c in competitors if c.name == "test_competitor_a")
    sources = active_sources(comp_a)
    assert set(sources.keys()) == {"blog", "newsapi_query", "apify_instagram_handle"}


# -----------------------------------------------------------------------------
# Forward compatibility — unknown future source keys
# -----------------------------------------------------------------------------


def test_unknown_source_keys_do_not_crash_loader():
    """
    If competitors.yaml contains a source key not yet in CompetitorSources
    (e.g. youtube_channel_id), the loader must not raise an error.
    This ensures adding future connector keys is never a breaking change.
    """
    competitors = load_competitors(FIXTURES / "extra_source_keys.yaml")
    assert len(competitors) == 1
    assert competitors[0].name == "test_competitor_future"


def test_unknown_source_keys_appear_in_active_sources():
    """
    Unknown future source keys should also surface in active_sources()
    so a future connector can pick them up without schema changes.
    """
    competitors = load_competitors(FIXTURES / "extra_source_keys.yaml")
    sources = active_sources(competitors[0])
    assert "youtube_channel_id" in sources
    assert "google_trends_query" in sources
