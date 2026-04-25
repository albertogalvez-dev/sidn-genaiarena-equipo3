# =============================================================================
# ingestion/connectors/base.py
#
# WHAT THIS FILE DOES:
#   Defines the shared contract (interface) that every connector module must
#   follow so the pipeline can call any connector interchangeably.
#
# CONTRACT:
#   Each connector module must expose a top-level extract() function:
#
#       def extract(competitor: Competitor, source_value: str) -> list[dict]:
#           ...
#
#   Every dict in the returned list MUST include these four keys:
#       competitor_name  str   normalized competitor name (from competitor.name)
#       industry         str   normalized industry label (from competitor.industry)
#       source_type      str   the connector's SOURCE_TYPE constant (e.g. "blog")
#       ingested_at      str   ISO-8601 UTC timestamp of when data was fetched
#
#   Source-specific keys (e.g. url, caption, title) are allowed in addition.
#
# TYPE ALIAS:
#   ConnectorFn is used in __init__.py for the CONNECTOR_REGISTRY annotation.
# =============================================================================

from typing import Callable

from ingestion.config.schema import Competitor

# Type alias for a connector extract function.
ConnectorFn = Callable[[Competitor, str], list[dict]]

# Keys that every record returned by any connector must include.
# Used by tests and (later) by the pipeline to validate records before loading.
REQUIRED_RECORD_KEYS: frozenset[str] = frozenset(
    {"competitor_name", "industry", "source_type", "ingested_at"}
)
