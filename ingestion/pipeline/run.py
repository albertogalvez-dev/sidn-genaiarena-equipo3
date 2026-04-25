# =============================================================================
# ingestion/pipeline/run.py
#
# WHAT THIS FILE DOES:
#   The main pipeline entry point. On each run it:
#     1. Loads and validates competitors.yaml via config/loader.py.
#     2. For every competitor, iterates its active sources (those with a value).
#     3. Dispatches each source to the registered connector in CONNECTOR_REGISTRY.
#     4. Batches extracted records by source type.
#     5. Loads each batch into BigQuery (raw layer) via dlt — one table per source type.
#
# TABLE LAYOUT IN BIGQUERY (raw dataset):
#   raw.blog                    ← one row per article across all competitors
#   raw.newsapi_query           ← one row per news article across all competitors
#   raw.apify_instagram_handle  ← one row per post across all competitors
#   ... etc.
#
#   Every table always has: competitor_name, industry, source_type, ingested_at
#   These are the standard dimensions used by dbt staging models downstream.
#
# CONFIGURATION (environment variables):
#   DLT_PIPELINE_NAME   dlt internal state name      default: competitor_ingestion
#   BQ_RAW_DATASET      BigQuery raw dataset name     default: raw_competitor_data
#   GCP_PROJECT_ID      GCP project for BigQuery      default: (dlt reads ADC project)
#   DLT_LOAD_MODE       staged|direct load mode       default: staged
#   DLT_STAGING_BUCKET_URL
#                      GCS URL for staged loads       default: (optional)
#                      Example: gs://my-landing-bucket
#
#   If DLT_LOAD_MODE=staged and a staging bucket URL is provided, dlt uses
#   bucket-first loading (filesystem staging -> BigQuery) to reduce direct
#   BigQuery ingest pressure and keep landing artifacts available.
#
#   On Cloud Run, ADC (Application Default Credentials) is used automatically via
#   the attached service account. No credential files needed in production.
#
#   For local dev, run: gcloud auth application-default login
#
# HOW TO RUN:
#   python -m ingestion.pipeline.run
#
# EXIT CODES:
#   0  — all connectors and loads succeeded
#   N  — N errors occurred (at least one connector or load step failed)
#        Partial loads may still have been written to BQ for successful sources.
# =============================================================================

from __future__ import annotations

import logging
import os
import sys
from collections import defaultdict

import dlt

from ingestion.config.loader import active_sources, load_competitors
from ingestion.connectors import CONNECTOR_REGISTRY

logger = logging.getLogger(__name__)


def _is_staged_mode_enabled() -> bool:
    """Return True when bucket-first staged loading is requested."""
    return os.getenv("DLT_LOAD_MODE", "staged").strip().lower() in {
        "staged",
        "bucket",
        "filesystem",
    }


def run() -> int:
    """
    Execute the full competitor ingestion pipeline.

    Extracts data from all active connectors for all competitors in
    competitors.yaml, then loads each source type's records into the
    BigQuery raw dataset via dlt with write_disposition="append".

    Returns:
        int: Total number of errors encountered (connector failures + load
             failures). 0 means a fully successful run. The caller should
             pass this to sys.exit() so Cloud Run and CI see a non-zero
             exit code on failure.
    """
    error_count = 0

    pipeline_name = os.getenv("DLT_PIPELINE_NAME", "competitor_ingestion")
    dataset_name = os.getenv("BQ_RAW_DATASET", "raw_competitor_data")

    # -------------------------------------------------------------------------
    # Phase 1 — Extract
    # Iterate every competitor × every active source. Call the connector and
    # accumulate records keyed by source_type so we make exactly one BQ table
    # write per source type, not one per competitor.
    # -------------------------------------------------------------------------
    competitors = load_competitors()
    logger.info("Loaded %d competitor(s) from config.", len(competitors))

    records_by_source: dict[str, list[dict]] = defaultdict(list)

    for competitor in competitors:
        sources = active_sources(competitor)
        for source_type, source_value in sources.items():
            connector_fn = CONNECTOR_REGISTRY.get(source_type)

            if connector_fn is None:
                logger.warning(
                    "No connector registered for source_type=%r "
                    "(competitor=%s). Skipping.",
                    source_type,
                    competitor.name,
                )
                continue

            try:
                records = connector_fn(competitor, source_value)
                records_by_source[source_type].extend(records)
                logger.info(
                    "Extracted %d record(s) | competitor=%s | source=%s",
                    len(records),
                    competitor.name,
                    source_type,
                )
            except Exception as exc:
                error_count += 1
                logger.error(
                    "Connector error | competitor=%s | source=%s | error=%s",
                    competitor.name,
                    source_type,
                    exc,
                    exc_info=True,
                )

    if not records_by_source:
        logger.warning("No records extracted from any connector. Nothing to load.")
        return error_count

    # -------------------------------------------------------------------------
    # Phase 2 — Load
    # One dlt pipeline.run() call per source type. Each call writes to a
    # separate BQ table named after the source type (e.g. raw.blog).
    # write_disposition="append" preserves weekly history.
    # -------------------------------------------------------------------------
    pipeline_kwargs = {
        "pipeline_name": pipeline_name,
        "destination": "bigquery",
        "dataset_name": dataset_name,
    }

    if _is_staged_mode_enabled():
        staging_bucket_url = (
            os.getenv("DLT_STAGING_BUCKET_URL")
            or os.getenv("DESTINATION__FILESYSTEM__BUCKET_URL")
        )
        if staging_bucket_url:
            # dlt reads staging destination config from env. Keep our app-level
            # variable and the dlt-native variable in sync.
            os.environ.setdefault(
                "DESTINATION__FILESYSTEM__BUCKET_URL", staging_bucket_url
            )
            pipeline_kwargs["staging"] = "filesystem"
            logger.info("dlt load mode: staged (bucket-first) | bucket=%s", staging_bucket_url)
        else:
            logger.warning(
                "DLT_LOAD_MODE=staged but no staging bucket configured. "
                "Falling back to direct BigQuery load."
            )
    else:
        logger.info("dlt load mode: direct BigQuery")

    pipeline = dlt.pipeline(**pipeline_kwargs)

    for source_type, records in records_by_source.items():
        try:
            if not records:
                logger.debug("No records for table=%s — skipping load.", source_type)
                continue
            load_info = pipeline.run(
                records,
                table_name=source_type,
                write_disposition="append",
            )
            logger.info(
                "Loaded %d record(s) | table=%s | load_id=%s",
                len(records),
                source_type,
                getattr(load_info, "load_id", "n/a"),
            )
        except Exception as exc:
            error_count += 1
            logger.error(
                "Load error | table=%s | error=%s",
                source_type,
                exc,
                exc_info=True,
            )

    # -------------------------------------------------------------------------
    # Phase 3 — Summary
    # -------------------------------------------------------------------------
    total_records = sum(len(r) for r in records_by_source.values())
    logger.info(
        "Pipeline complete | competitors=%d | source_types=%d | "
        "total_records=%d | errors=%d",
        len(competitors),
        len(records_by_source),
        total_records,
        error_count,
    )

    return error_count


if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s — %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S",
    )
    sys.exit(run())
