# =============================================================================
# ingestion/connectors/facebook.py
#
# WHAT THIS FILE DOES:
#   Fetches recent public Facebook posts for a competitor page via the
#   Apify Facebook Pages Scraper actor.
#
# STUB STATE:
#   Returns one mock record per call.
#   Replace the body of extract() with a real Apify actor call when ready:
#
#       from apify_client import ApifyClient
#       client = ApifyClient(os.environ["APIFY_API_TOKEN"])
#       run = client.actor("apify/facebook-pages-scraper").call(
#           run_input={
#               "startUrls": [{"url": f"https://www.facebook.com/{source_value}"}],
#               "maxPosts": 50,
#           }
#       )
#       records = list(client.dataset(run["defaultDatasetId"]).iterate_items())
#
# DEPENDENCIES (uncomment in requirements.txt when implementing):
#   apify-client>=1.7
#
# SOURCE KEY in competitors.yaml: apify_facebook_handle
# =============================================================================

import logging
from datetime import datetime, timezone

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "apify_facebook_handle"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """
    Fetch recent Facebook posts for a competitor page via Apify.

    Args:
        competitor:   Competitor config object (provides name and industry).
        source_value: Public Facebook page name or ID from competitors.yaml.

    Returns:
        list[dict] of raw post records. Each record contains the four standard
        dimensions plus Facebook-specific fields (page, post_url, message,
        likes, shares, posted_at).

    STUB: returns a single mock record. Replace with real Apify actor call.
    """
    logger.info(
        "[STUB] facebook.extract | competitor=%s | page=%s",
        competitor.name,
        source_value,
    )

    return [
        {
            "competitor_name": competitor.name,
            "industry": competitor.industry,
            "source_type": SOURCE_TYPE,
            "ingested_at": datetime.now(timezone.utc).isoformat(),
            # --- Facebook-specific fields ---
            "page": source_value,
            "post_url": "STUB",
            "message": "STUB — replace with Apify actor result",
            "likes": 0,
            "shares": 0,
            "posted_at": None,
        }
    ]
