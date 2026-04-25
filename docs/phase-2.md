# Phase 2 - Ingestion + Transformations (Progress Tracker)

## Purpose

Phase 2 implements the ingestion runtime, Docker packaging, Terraform runtime wiring, and dbt-core transformation layer for weekly competitor benchmarking.

## Current State

- Phase 1 infrastructure scaffold remains complete and validated.
- Ingestion app exists in `ingestion/` and is config-driven.
- Competitor/source entrypoint is `ingestion/competitors.yaml`.
- Source connector stubs are implemented and registry-driven.
- dlt pipeline orchestration exists in `ingestion/pipeline/run.py`.
- Docker image definition exists in `ingestion/Dockerfile`.
- Dev Terraform wiring for real image + env/secrets is implemented.
- dbt-core project scaffold exists in `transform/` with staging and marts models.
- Test status (ingestion): passing locally.
- Synthetic end-to-end validation completed in dev (raw load + dbt `staging/tools/marts`).

## Completed Steps

1. Ingestion scaffold and dynamic config loading.
2. Config/schema tests.
3. Source connector stubs and registry.
4. dlt pipeline skeleton with source-batched loads.
5. Docker build artifacts for Cloud Run runtime.
6. Terraform Cloud Run runtime wiring for image/env/secrets.
7. dbt-core scaffold with staging + marts and model docs/tests.

## Remaining Step

~~8. CI expansion to run Python tests alongside Terraform checks.~~

All Phase 2 steps complete.

## Key File Map

- Ingestion config entrypoint: `ingestion/competitors.yaml`
- Config validation/loading: `ingestion/config/schema.py`, `ingestion/config/loader.py`
- Connectors: `ingestion/connectors/*.py`
- Pipeline runner: `ingestion/pipeline/run.py`
- Docker runtime: `ingestion/Dockerfile`
- dbt-core project: `transform/dbt_project.yml`
- dbt staging models: `transform/models/staging/`
- dbt marts models: `transform/models/marts/`

## Placeholder Inputs Still Needed

| What to fill | Where | Fill when |
|---|---|---|
| Real `project_id` | `infra/envs/dev/terraform.tfvars` | Cloud access ready |
| Real ingestion image tag | `infra/envs/dev/terraform.tfvars` (`cloud_run_image`) | After image push |
| Real secret values | Secret Manager versions | Source credentials available |
| Final schedule cadence | `infra/envs/dev/terraform.tfvars` (`scheduler_*`) | Business confirms |

## Phase 2 Checklist

- [x] `ingestion/competitors.yaml` created and used as config source of truth.
- [x] Pipeline loops competitors/sources dynamically (no hardcoding).
- [x] Missing source keys are skipped safely.
- [x] Raw records include `competitor_name` and `industry`.
- [x] Docker image builds locally.
- [x] Terraform wiring supports real image URI and runtime secrets.
- [x] dbt-core project scaffold created with staging and marts models.
- [x] CI runs Python tests in GitHub Actions (`python-tests` job in `terraform.yml`).

## Blockers to Track

- No blocker for synthetic dev cycle.
- External API credentials are still required for non-synthetic connector execution.

## Definition of Ready for Phase 3

- Weekly end-to-end run succeeds in dev (ingestion + transforms).
- Marts are stable and dashboard-consumable.
- Historical weekly comparison data is generated consistently.
