# Ingestion Connectors

This folder contains source adapters used by the ingestion pipeline.

## Connector contract

Each connector module exposes:

- `SOURCE_TYPE` matching a key in `competitors.yaml`
- `extract(competitor, source_value) -> list[dict]`

Each returned record must include:

- `competitor_name`
- `industry`
- `source_type`
- `ingested_at`

## Current connectors

- `blog.py`
- `news.py`
- `instagram.py`
- `tiktok.py`
- `facebook.py`
- `linkedin.py`
- `semrush.py`

## How to scale

- Add connector module.
- Register it in `__init__.py`.
- Add/enable source field in `config/schema.py`.
- Add source and staging model in dbt.
