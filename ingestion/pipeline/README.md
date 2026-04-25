# Ingestion Pipeline

This folder contains runtime orchestration logic for extraction and loading.

## Files

- `run.py`: main pipeline execution flow.

## Current flow

1. Load validated competitors from config.
2. Resolve active sources per competitor.
3. Dispatch to connector registry.
4. Batch records by source type.
5. Load each source batch to BigQuery raw via dlt.

## Why this design

- Avoids hardcoding competitor/source logic.
- Isolates source failures without failing whole run.
- Preserves weekly history with append semantics.

## How to scale

- Keep `run.py` orchestration generic.
- Push source-specific logic into connectors.
- Add retry and dead-letter handling if APIs become unstable.
