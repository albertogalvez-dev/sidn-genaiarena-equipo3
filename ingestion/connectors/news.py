# =============================================================================
# ingestion/connectors/news.py
#
# WHAT THIS FILE DOES:
#   Fetches recent news articles mentioning a competitor via NewsAPI.org.
#
# STUB STATE:
#   Returns one mock record per call.
#   Replace the body of extract() with a real NewsAPI call when ready:
#
#       from newsapi import NewsApiClient
#       client = NewsApiClient(api_key=os.environ["NEWSAPI_KEY"])
#       response = client.get_everything(
#           q=source_value,
#           language="es",
#           sort_by="publishedAt",
#           page_size=50,
#       )
#       articles = response.get("articles", [])
#
# DEPENDENCIES (uncomment in requirements.txt when implementing):
#   newsapi-python>=0.2.7
#
# SOURCE KEY in competitors.yaml: newsapi_query
# =============================================================================

import logging
from datetime import datetime, timezone

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "newsapi_query"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """
    Fetch recent news articles for a competitor via NewsAPI.

    Args:
        competitor:   Competitor config object (provides name and industry).
        source_value: Search query string from competitors.yaml
                      (e.g. "Competitor A Agency").

    Returns:
        list[dict] of raw article records. Each record contains the four standard
        dimensions plus NewsAPI-specific fields (query, title, url, source_name,
        published_at, description).

    STUB: returns a single mock record. Replace with real NewsAPI call.
    """
    logger.info(
        "[STUB] news.extract | competitor=%s | query=%s",
        competitor.name,
        source_value,
    )

    return [
        {
            "competitor_name": competitor.name,
            "industry": competitor.industry,
            "source_type": SOURCE_TYPE,
            "ingested_at": datetime.now(timezone.utc).isoformat(),
            # --- NewsAPI-specific fields ---
            "query": source_value,
            "title": "STUB — replace with real article title",
            "url": "STUB",
            "source_name": "STUB",
            "published_at": None,
            "description": None,
        }
    ]
