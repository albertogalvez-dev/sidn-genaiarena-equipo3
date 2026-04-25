# =============================================================================
# ingestion/connectors/instagram.py
#
# WHAT THIS FILE DOES:
#   Fetches recent public Instagram posts for a competitor handle via the
#   Apify Instagram Scraper actor.
#
# STUB STATE:
#   Returns one mock record per call.
#   Replace the body of extract() with a real Apify actor call when ready:
#
#       from apify_client import ApifyClient
#       client = ApifyClient(os.environ["APIFY_API_TOKEN"])
#       run = client.actor("apify/instagram-scraper").call(
#           run_input={"usernames": [source_value], "maxPosts": 50}
#       )
#       records = list(client.dataset(run["defaultDatasetId"]).iterate_items())
#
# DEPENDENCIES (uncomment in requirements.txt when implementing):
#   apify-client>=1.7
#
# SOURCE KEY in competitors.yaml: apify_instagram_handle
# =============================================================================

import logging
from datetime import datetime, timezone

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "apify_instagram_handle"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """
    Fetch recent Instagram posts for a competitor handle via Apify.

    Args:
        competitor:   Competitor config object (provides name and industry).
        source_value: Public Instagram handle (no @) from competitors.yaml.

    Returns:
        list[dict] of raw post records. Each record contains the four standard
        dimensions plus Instagram-specific fields (handle, post_url, caption,
        likes, comments, posted_at).

    STUB: returns a single mock record. Replace with real Apify actor call.
    """
    logger.info(
        "[STUB] instagram.extract | competitor=%s | handle=%s",
        competitor.name,
        source_value,
    )

    return [
        {
            "competitor_name": competitor.name,
            "industry": competitor.industry,
            "source_type": SOURCE_TYPE,
            "ingested_at": datetime.now(timezone.utc).isoformat(),
            # --- Instagram-specific fields ---
            "handle": source_value,
            "post_url": "STUB",
            "caption": "STUB — replace with Apify actor result",
            "likes": 0,
            "comments": 0,
            "posted_at": None,
        }
    ]
