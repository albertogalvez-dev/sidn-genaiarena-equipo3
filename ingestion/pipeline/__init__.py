# =============================================================================
# ingestion/pipeline/__init__.py
#
# WHAT THIS FILE DOES (once Step 4 is implemented):
#   This is where dlt (data load tool) is wired up to actually move data
#   from the connectors into BigQuery.
#
# THINK OF IT AS:
#   The engine room. The config loader tells it WHAT to fetch, the connectors
#   tell it HOW to fetch it, and this module is responsible for taking that
#   fetched data and reliably loading it into the right BigQuery tables.
#
# WHAT dlt DOES FOR US:
#   - Handles BigQuery authentication and table creation automatically.
#   - Tracks what was already loaded so repeat runs don't duplicate data.
#   - Infers table schemas from the data so we don't write SQL DDL manually.
#   - Writes to the raw layer (dev_raw_competitor_data dataset).
#
# CURRENT STATE:
#   Stub only — dlt pipeline run() call is wired in Phase 2 Step 4.
# =============================================================================
