from datetime import datetime, timezone

from ingestion.config.schema import Competitor


def make_future_stub_record(
    competitor: Competitor,
    source_type: str,
    source_value: str,
    descriptor_key: str,
) -> dict:
    return {
        "competitor_name": competitor.name,
        "industry": competitor.industry,
        "source_type": source_type,
        "ingested_at": datetime.now(timezone.utc).isoformat(),
        descriptor_key: source_value,
        "note": "future_connector_placeholder",
    }
