# =============================================================================
# ingestion/connectors/linkedin.py
#
# WHAT THIS FILE DOES:
#   Fetches recent LinkedIn company posts for a competitor via the
#   Apify LinkedIn Company Posts Scraper actor.
#
# STUB STATE:
#   Returns one mock record per call.
#   Replace the body of extract() with a real Apify actor call when ready:
#
#       from apify_client import ApifyClient
#       client = ApifyClient(os.environ["APIFY_API_TOKEN"])
#       run = client.actor("apimaestro/linkedin-post-search").call(
#           run_input={
#               "companyUrls": [
#                   f"https://www.linkedin.com/company/{source_value}"
#               ]
#           }
#       )
#       records = list(client.dataset(run["defaultDatasetId"]).iterate_items())
#
# DEPENDENCIES (uncomment in requirements.txt when implementing):
#   apify-client>=1.7
#
# SOURCE KEY in competitors.yaml: apify_linkedin_handle
# =============================================================================

import logging
from datetime import datetime, timezone

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "apify_linkedin_handle"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """
    Fetch recent LinkedIn posts for a competitor company page via Apify.

    Args:
        competitor:   Competitor config object (provides name and industry).
        source_value: LinkedIn company page slug (last segment of /company/<slug>)
                      from competitors.yaml.

    Returns:
        list[dict] of raw post records. Each record contains the four standard
        dimensions plus LinkedIn-specific fields (company_slug, post_url, text,
        likes, comments, posted_at).

    STUB: returns a single mock record. Replace with real Apify actor call.
    """
    logger.info(
        "[STUB] linkedin.extract | competitor=%s | slug=%s",
        competitor.name,
        source_value,
    )

    return [
        {
            "competitor_name": competitor.name,
            "industry": competitor.industry,
            "source_type": SOURCE_TYPE,
            "ingested_at": datetime.now(timezone.utc).isoformat(),
            # --- LinkedIn-specific fields ---
            "company_slug": source_value,
            "post_url": "STUB",
            "text": "STUB — replace with Apify actor result",
            "likes": 0,
            "comments": 0,
            "posted_at": None,
        }
    ]
