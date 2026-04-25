# =============================================================================
# ingestion/config/schema.py
#
# WHAT THIS FILE DOES:
#   Defines the expected shape of competitors.yaml using data models (Pydantic).
#   Think of it as a set of rules: if a competitor entry in the YAML is missing
#   a required field or has an invalid value, this file catches it immediately
#   with a clear error message before the pipeline does any real work.
#
# WHY IT EXISTS:
#   Without it, a typo or missing field in competitors.yaml could cause a
#   silent failure deep inside the pipeline. This makes problems visible early.
#
# HOW TO USE:
#   You do not call this file directly. It is used by config/loader.py.
#   If you add a new source type (e.g. youtube_channel_id), add an Optional
#   field to CompetitorSources below. That is all.
# =============================================================================

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, field_validator


class CompetitorSources(BaseModel):
    """
    Optional per-source configuration for a competitor.

    All fields are optional. The pipeline skips any source whose key is absent
    or None — never raising an error for a missing optional source.

    To add a new source type:
      1. Add the field here (Optional[str] = None).
      2. Implement the connector in ingestion/connectors/<source>.py.
      3. Register it in ingestion/connectors/__init__.py.
    """

    # --- Active source types ---
    blog: Optional[str] = None
    semrush_domain: Optional[str] = None
    apify_instagram_handle: Optional[str] = None
    apify_tiktok_handle: Optional[str] = None
    apify_facebook_handle: Optional[str] = None
    apify_linkedin_handle: Optional[str] = None
    apify_youtube_channel: Optional[str] = None
    newsapi_query: Optional[str] = None

    # --- Future source types (uncomment + add connector to activate) ---
    metricool_workspace: Optional[str] = None
    brand24_keyword: Optional[str] = None
    youtube_native_channel: Optional[str] = None
    facebook_native_page: Optional[str] = None
    instagram_native_handle: Optional[str] = None
    linkedin_native_company: Optional[str] = None
    tiktok_native_handle: Optional[str] = None
    x_native_handle: Optional[str] = None
    google_ads_account: Optional[str] = None
    meta_ads_account: Optional[str] = None
    tiktok_ads_account: Optional[str] = None
    google_reviews_place_id: Optional[str] = None
    trustpilot_domain: Optional[str] = None
    glassdoor_company_id: Optional[str] = None
    x_handle: Optional[str] = None
    web_monitor_domain: Optional[str] = None
    llm_visibility_brand: Optional[str] = None
    # youtube_channel_id: Optional[str] = None
    # google_trends_query: Optional[str] = None
    # reddit_subreddit: Optional[str] = None
    # twitter_handle: Optional[str] = None
    # glassdoor_company_id: Optional[str] = None
    # similarweb_domain: Optional[str] = None

    model_config = {"extra": "allow"}  # forward-compatible: unknown keys are kept, not rejected


class Competitor(BaseModel):
    """
    Single competitor entry as validated from competitors.yaml.

    `name` and `industry` are required and propagated to every raw record
    so they are queryable dimensions in dbt and Looker Studio without
    additional transformation work.
    """

    name: str
    industry: str
    sources: CompetitorSources = CompetitorSources()

    @field_validator("name")
    @classmethod
    def name_must_be_non_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("competitor name must not be empty")
        return v.strip().lower().replace(" ", "_")

    @field_validator("industry")
    @classmethod
    def industry_must_be_non_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("industry must not be empty")
        return v.strip().lower().replace(" ", "_")


class CompetitorConfig(BaseModel):
    """Root model for the competitors.yaml document."""

    competitors: list[Competitor]

    @field_validator("competitors")
    @classmethod
    def at_least_one_competitor(cls, v: list[Competitor]) -> list[Competitor]:
        if not v:
            raise ValueError("competitors.yaml must define at least one competitor")
        return v
