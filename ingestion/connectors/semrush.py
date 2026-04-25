# =============================================================================
# ingestion/connectors/semrush.py
#
# WHAT THIS FILE DOES:
#   Fetches domain-level SEO analytics for a competitor via the SEMrush API.
#   Planned metrics: organic keyword count, estimated traffic, traffic cost,
#   and paid keyword count.
#
# STUB STATE:
#   Returns one mock record per call.
#   Replace the body of extract() with a real SEMrush API call when ready:
#
#       import requests
#       response = requests.get(
#           "https://api.semrush.com/",
#           params={
#               "type": "domain_organic",
#               "key": os.environ["SEMRUSH_API_KEY"],
#               "domain": source_value,
#               "database": "es",        # Spanish market; change per region
#               "export_columns": "Or,Ot,Oc,Ad",
#           },
#       )
#       # response.text is CSV; parse with csv.DictReader
#
#   SEMrush API docs: https://developer.semrush.com/api/basics/
#
# DEPENDENCIES (uncomment in requirements.txt when implementing):
#   requests>=2.32
#
# SOURCE KEY in competitors.yaml: semrush_domain
# =============================================================================

import logging
from datetime import datetime, timezone

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "semrush_domain"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """
    Fetch domain SEO analytics for a competitor via the SEMrush API.

    Args:
        competitor:   Competitor config object (provides name and industry).
        source_value: Bare domain (e.g. competitor.com) from competitors.yaml.

    Returns:
        list[dict] of raw analytics records. Each record contains the four
        standard dimensions plus SEMrush-specific fields (domain,
        organic_keywords, organic_traffic, organic_cost, adwords_keywords).

    STUB: returns a single mock record. Replace with real SEMrush API call.
    """
    logger.info(
        "[STUB] semrush.extract | competitor=%s | domain=%s",
        competitor.name,
        source_value,
    )

    return [
        {
            "competitor_name": competitor.name,
            "industry": competitor.industry,
            "source_type": SOURCE_TYPE,
            "ingested_at": datetime.now(timezone.utc).isoformat(),
            # --- SEMrush-specific fields ---
            "domain": source_value,
            "organic_keywords": 0,
            "organic_traffic": 0,
            "organic_cost": 0.0,
            "adwords_keywords": 0,
        }
    ]
