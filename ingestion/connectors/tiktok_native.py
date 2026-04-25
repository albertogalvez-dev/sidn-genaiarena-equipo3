import logging

from ingestion.config.schema import Competitor
from ingestion.connectors.future_stub import make_future_stub_record

logger = logging.getLogger(__name__)

SOURCE_TYPE = "tiktok_native_handle"


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    logger.info("[FUTURE] tiktok_native.extract | competitor=%s | handle=%s", competitor.name, source_value)
    return [make_future_stub_record(competitor, SOURCE_TYPE, source_value, "handle")]
