# Synthetic Data Module

This folder contains synthetic-data design assets for demo and testing workflows.

## Current runtime path

The active generator is `ingestion/pipeline/synthetic_seed.py` to preserve
backward compatibility with existing scripts and CI expectations.

## Folder layout

- `generators/` source-specific generator modules (future extraction from monolithic seed file)
- `profiles/` competitor behavior profiles and platform coverage definitions
- `templates/` Spanish language content templates (blog/social/mentions)
- `schemas/` source contracts for synthetic payload validation

## Notes

- Keep generated bulk data out of git.
- Keep seed and profile versions stable for reproducible demos.
- Prefer ASCII-only templates unless accents are explicitly required by stakeholders.
