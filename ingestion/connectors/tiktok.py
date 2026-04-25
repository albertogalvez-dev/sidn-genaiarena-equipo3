# =============================================================================
# ingestion/connectors/tiktok.py
#
# WHAT THIS FILE DOES:
#   Fetches recent public TikTok videos for a competitor handle via the
#   Apify TikTok Scraper actor.
#
# STUB STATE:
#   Returns one mock record per call.
#   Replace the body of extract() with a real Apify actor call when ready:
#
#       from apify_client import ApifyClient
#       client = ApifyClient(os.environ["APIFY_API_TOKEN"])
#       run = client.actor("clockworks/free-tiktok-scraper").call(
#           run_input={"profiles": [source_value], "resultsPerPage": 50}
#       )
#       records = list(client.dataset(run["defaultDatasetId"]).iterate_items())
#
# DEPENDENCIES (uncomment in requirements.txt when implementing):
#   apify-client>=1.7
#
# SOURCE KEY in competitors.yaml: apify_tiktok_handle
# =============================================================================

import logging
from datetime import datetime, timezone

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "apify_tiktok_handle"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """
    Fetch recent TikTok videos for a competitor handle via Apify.

    Args:
        competitor:   Competitor config object (provides name and industry).
        source_value: Public TikTok handle (no @) from competitors.yaml.

    Returns:
        list[dict] of raw video records. Each record contains the four standard
        dimensions plus TikTok-specific fields (handle, video_url, description,
        likes, shares, views, posted_at).

    STUB: returns a single mock record. Replace with real Apify actor call.
    """
    logger.info(
        "[STUB] tiktok.extract | competitor=%s | handle=%s",
        competitor.name,
        source_value,
    )

    return [
        {
            "competitor_name": competitor.name,
            "industry": competitor.industry,
            "source_type": SOURCE_TYPE,
            "ingested_at": datetime.now(timezone.utc).isoformat(),
            # --- TikTok-specific fields ---
            "handle": source_value,
            "video_url": "STUB",
            "description": "STUB — replace with Apify actor result",
            "likes": 0,
            "shares": 0,
            "views": 0,
            "posted_at": None,
        }
    ]
