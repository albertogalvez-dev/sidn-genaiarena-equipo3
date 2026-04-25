import logging
from datetime import datetime, timezone

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "apify_youtube_channel"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """Fetch recent YouTube videos for a channel via Apify (stub)."""
    logger.info(
        "[STUB] youtube.extract | competitor=%s | channel=%s",
        competitor.name,
        source_value,
    )

    return [
        {
            "competitor_name": competitor.name,
            "industry": competitor.industry,
            "source_type": SOURCE_TYPE,
            "ingested_at": datetime.now(timezone.utc).isoformat(),
            "channel_id": source_value,
            "video_url": "STUB",
            "title": "STUB - reemplazar por respuesta real de Apify",
            "description": "STUB - reemplazar por descripcion real",
            "views": 0,
            "likes": 0,
            "comments": 0,
            "posted_at": None,
        }
    ]
