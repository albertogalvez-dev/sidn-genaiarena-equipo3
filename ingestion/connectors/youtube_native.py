import logging

from ingestion.config.schema import Competitor
from ingestion.connectors.future_stub import make_future_stub_record

logger = logging.getLogger(__name__)

SOURCE_TYPE = "youtube_native_channel"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    logger.info("[FUTURE] youtube_native.extract | competitor=%s | channel=%s", competitor.name, source_value)
    return [make_future_stub_record(competitor, SOURCE_TYPE, source_value, "channel_id")]
