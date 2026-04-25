# Phase 1 - Terraform Scaffold Complete

## Goal

Build a minimal but expandable Infrastructure-as-Code baseline for GCP with one working `dev` environment that can later scale to `staging` and `prod` without rework.

## What Was Delivered

### 1) Repository and Terraform structure

- `infra/modules/` created with reusable modules:
  - `gcs`
  - `bigquery`
  - `iam`
  - `secret_manager`
  - `cloud_run`
  - `scheduler`
- `infra/envs/dev/` created as the first concrete environment composition.
- `infra/README.md` added for infra-level orientation.

### 2) Global conventions and standards

- Naming and label conventions established via locals and variables.
- Baseline region/location set to `europe-southwest1` (Madrid).
- Explicit fallback guidance to `europe-west1` documented when a required managed feature is unavailable.
- Canonical BigQuery layer model established:
  - raw competitor data
  - staging
  - marts
  - vector embeddings

### 3) Provider and state strategy

- Terraform and Google provider versions pinned to latest stable at implementation time.
- Local state retained by default for early development.
- GCS backend migration path documented in comments and project docs.

### 4) Core reusable modules implemented

- `gcs`: bucket scaffold with configurable lifecycle flags and labels.
- `bigquery`: dataset creation from map input.
- `iam`: service account and least-privilege role binding scaffold.
- `secret_manager`: secret placeholders and optional accessor bindings.
- `cloud_run`: runtime stub with env and secret-env hooks.
- `scheduler`: weekly trigger stub with OIDC-authenticated HTTP target.

### 5) Dev environment composition completed

- All modules wired together in `infra/envs/dev/main.tf`.
- Placeholder-driven values centralized in `terraform.tfvars.example`.
- Future hooks added without overbuilding:
  - Vertex placeholders
  - vector placeholders
  - source config placeholders
- In-file navigation comments added to make handoff easier for teammates.

### 6) CI scaffolding added

- `.github/workflows/terraform.yml` added.
- CI checks scaffolded for:
  - `terraform fmt`
  - `terraform init -backend=false`
  - `terraform validate`
  - dry-run `terraform plan` placeholder behavior
- Future extension paths noted for `tflint`, `tfsec/checkov`, and CD.

### 7) Project documentation and hygiene

- Root `README.md` consolidated as primary architecture and onboarding doc.
- `.gitignore` added to protect state files, credentials, and generated artifacts.
- `docs/` retained for phase-by-phase tracking.

## Verification Performed

- `terraform fmt -recursive` executed.
- `terraform init -backend=false` executed in `infra/envs/dev`.
- `terraform validate` passed in `infra/envs/dev`.
- Placeholders reviewed to confirm no live credentials are committed.

## Key Decisions Captured

- Start with `dev` only, keep structure ready for `staging` and `prod`.
- Keep local state for now, migrate to GCS backend later.
- Prioritize reusable modules and least-privilege IAM from day one.
- Add future-facing AI/vector hooks now, but defer implementation details to later phases.

## Definition of Done for Phase 1

- [x] Terraform scaffold exists and validates locally.
- [x] Dev environment composes all required modules.
- [x] Team has onboarding and migration documentation.
- [x] CI baseline exists for fmt/validate/plan checks.

## Ready-to-Start Checklist for Phase 2

1. Build Python ingestion container (dlt-based).
2. Push image to Artifact Registry.
3. Update `cloud_run_image` in `infra/envs/dev/terraform.tfvars`.
4. Implement dbt-core project and transformation jobs into staging/marts.
5. Add weekly comparison model logic (current week vs prior weeks).
6. Add app tests (`pytest`) and data tests (`dbt test`) into CI.
