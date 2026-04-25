# Ingestion Config

This folder enforces configuration correctness before any extraction runs.

## Files

- `schema.py`: Pydantic models for `competitors.yaml`.
- `loader.py`: reads YAML and returns validated competitor objects.

## Why this matters

Config validation catches missing required fields early (for example missing
industry) and keeps pipeline logic dynamic instead of hardcoded.

## How to extend

- New source key:
  1. Add `Optional[str]` field in `CompetitorSources`.
  2. Implement and register the matching connector.
