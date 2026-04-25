# Ingestion App

This package performs source ingestion and raw loading into BigQuery.

## Entry points

- Competitor/source configuration: `ingestion/competitors.yaml`
- Pipeline runner: `python -m ingestion.pipeline.run`
- Synthetic seed runner: `python -m ingestion.pipeline.synthetic_seed`
- Connector registry: `ingestion/connectors/__init__.py`

## Folder responsibilities

- `config/`: YAML schema validation and loading utilities.
- `connectors/`: one adapter per source type.
- `pipeline/`: orchestration and dlt BigQuery loading.

## How to scale

- Add competitor/source values: update `competitors.yaml` only.
- Add new source type:
  1. Add field to `config/schema.py`.
  2. Add connector module in `connectors/`.
  3. Register it in `connectors/__init__.py`.
  4. Add staging source/model in `transform/models/staging/`.

## Synthetic data seeding

Use the synthetic seed runner when external APIs or scraping permissions are not available
but downstream BigQuery, dbt, dashboard, or Vertex AI work still needs realistic raw data.

Typical usage from the repository root:

```bash
set GCP_PROJECT_ID=sidn-test-ahmed
set BQ_RAW_DATASET=dev_raw_competitor_data
set DLT_LOAD_MODE=staged
set DLT_STAGING_BUCKET_URL=gs://sidn-dev-sidn-test-ahmed-landing
set DESTINATION__BIGQUERY__LOCATION=europe-southwest1
.venv/Scripts/python.exe -m ingestion.pipeline.synthetic_seed
```

Useful environment variables:

- `SYNTHETIC_COMPETITOR_COUNT` default `3`
- `SYNTHETIC_WEEKS` default `8`
- `SYNTHETIC_WRITE_DISPOSITION` default `append`
- `SYNTHETIC_BLOG_POSTS_PER_WEEK` default `3`
- `SYNTHETIC_NEWS_POSTS_PER_WEEK` default `2`
- `SYNTHETIC_INSTAGRAM_POSTS_PER_WEEK` default `3`
- `SYNTHETIC_TIKTOK_POSTS_PER_WEEK` default `2`
- `SYNTHETIC_FACEBOOK_POSTS_PER_WEEK` default `2`
- `SYNTHETIC_LINKEDIN_POSTS_PER_WEEK` default `2`
- `SYNTHETIC_SEMRUSH_RECORDS_PER_WEEK` default `1`
