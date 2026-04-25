# =============================================================================
# ingestion/connectors/__init__.py
#
# WHAT THIS FILE DOES:
#   Acts as the central directory of all available source connectors.
#   The pipeline looks up CONNECTOR_REGISTRY to find which connector to use
#   for a given source type. Keys must EXACTLY match the source keys used in
#   competitors.yaml.
#
# HOW TO ADD A NEW CONNECTOR:
#   1. Create ingestion/connectors/<source_type>.py with an extract() function.
#      The function must match the ConnectorFn signature in base.py.
#   2. Import the module below and add an entry to CONNECTOR_REGISTRY.
#   No other files need to change.
# =============================================================================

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
from ingestion.connectors.base import ConnectorFn

CONNECTOR_REGISTRY: dict[str, ConnectorFn] = {
    "blog":                   blog.extract,
    "apify_instagram_handle": instagram.extract,
    "apify_tiktok_handle":    tiktok.extract,
    "apify_facebook_handle":  facebook.extract,
    "apify_linkedin_handle":  linkedin.extract,
    "apify_youtube_channel":  youtube.extract,
    "newsapi_query":          news.extract,
    "semrush_domain":         semrush.extract,
}

# Future source keys can be enabled when their connectors are implemented and
# production credentials are available:
# - metricool_workspace
# - brand24_keyword
# - youtube_native_channel
# - facebook_native_page
# - instagram_native_handle
# - linkedin_native_company
# - tiktok_native_handle
# - x_native_handle
# - google_ads_account
# - meta_ads_account
# - tiktok_ads_account
# - google_reviews_place_id
# - trustpilot_domain
# - glassdoor_company_id
# - x_handle
# - web_monitor_domain
# - llm_visibility_brand
