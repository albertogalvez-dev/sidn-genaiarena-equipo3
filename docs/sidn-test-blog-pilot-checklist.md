# SIDN Blog Pilot Checklist (Project: sidn-test-ahmed)

## Purpose

Run a controlled, blog-only pipeline test in GCP and verify:
- Data lands in GCS staging bucket via dlt staged mode
- Data lands in BigQuery raw table
- dbt models can build on top of the raw data

This checklist is designed for guided execution with confirmation before each step.

## Scope of This Pilot

In scope:
- Competitor A blog source: https://www.sidn.es/blog
- Ingestion pipeline on Cloud Run Job
- GCS staging artifacts produced by dlt
- BigQuery raw + dbt staging/marts validation

Out of scope for this first run:
- NewsAPI, SEMrush, Instagram, TikTok, Facebook, LinkedIn connectors
- Agent functional validation
- Embeddings generation

## Step-by-Step Plan (Confirm Before Each Step)

### Step 1 - Validate active GCP context

What to do:
- Verify active project, active account, and ADC access.

Commands:
- gcloud config get-value project
- gcloud auth list
- gcloud auth application-default print-access-token > /dev/null && echo ADC_OK

Success criteria:
- Project is sidn-test-ahmed
- Intended account is ACTIVE
- ADC_OK is printed

No repo changes in this step.

### Step 2 - Prepare Terraform variables for the test project

What to do:
- Create infra/envs/dev/terraform.tfvars from the example.
- Set project and image URIs to sidn-test-ahmed.

Required values:
- project_id = "sidn-test-ahmed"
- cloud_run_image = "europe-southwest1-docker.pkg.dev/sidn-test-ahmed/sidn-containers/sidn-ingestion:latest"
- agent_cloud_run_image = "europe-southwest1-docker.pkg.dev/sidn-test-ahmed/sidn-containers/sidn-agent:latest"

Success criteria:
- terraform.tfvars exists and the three values above are present.

Rollback notes:
- To revert: copy terraform.tfvars.example over terraform.tfvars again, or update values back to the target project used by the team environment.

### Step 3 - Run blog-only mode for clean pilot signal

What to do:
- In ingestion/competitors.yaml, keep blog active for competitor_a.
- Temporarily comment out these competitor_a source keys if currently enabled:
  - semrush_domain
  - apify_instagram_handle
  - newsapi_query

Why:
- Avoid unrelated failures/noise from non-blog connectors during first validation.

Success criteria:
- Only blog connector executes for competitor_a in this run.

Rollback notes:
- Re-enable the three source keys by uncommenting and restoring real values.
- Ensure matching secrets are populated before re-enabling API-based connectors.

### Step 4 - Terraform init and plan

What to do:
- Run terraform init and terraform plan from infra/envs/dev.

Commands:
- terraform -chdir=infra/envs/dev init
- terraform -chdir=infra/envs/dev plan -var-file=terraform.tfvars

Success criteria:
- Plan completes without permission/provider errors.
- Expected resources include bucket, datasets, IAM, secrets, Cloud Run Job, scheduler.

No rollback needed if only planning.

### Step 5 - Terraform apply (provision infra)

What to do:
- Apply the dev stack to sidn-test-ahmed.

Command:
- terraform -chdir=infra/envs/dev apply -var-file=terraform.tfvars

Success criteria:
- Apply completes successfully.

Rollback notes:
- To fully tear down test infra: terraform -chdir=infra/envs/dev destroy -var-file=terraform.tfvars
- Keep in mind deletion constraints:
  - bucket_force_destroy=false may block destroy if bucket has objects
  - bq_delete_contents_on_destroy=false may block destroy if datasets contain tables

### Step 6 - Build and push ingestion image

What to do:
- Ensure Artifact Registry repository exists.
- Authenticate Docker for Artifact Registry.
- Build and push ingestion image from ingestion/Dockerfile.

Commands:
- gcloud artifacts repositories create sidn-containers --repository-format=docker --location=europe-southwest1 --description="SIDN runtime images" --project=sidn-test-ahmed
- gcloud auth configure-docker europe-southwest1-docker.pkg.dev --quiet
- docker build -f ingestion/Dockerfile -t europe-southwest1-docker.pkg.dev/sidn-test-ahmed/sidn-containers/sidn-ingestion:latest .
- docker push europe-southwest1-docker.pkg.dev/sidn-test-ahmed/sidn-containers/sidn-ingestion:latest

If create returns ALREADY_EXISTS:
- Continue. This is expected on reruns.

Success criteria:
- Image is available in Artifact Registry with expected tag.

Rollback notes:
- Safe to overwrite latest tag with a newer build.
- Optional cleanup: delete old image tags from Artifact Registry.

### Step 7 - Ensure Cloud Run Job points to the real ingestion image

What to do:
- Re-apply Terraform so job container image is synced from terraform.tfvars.

Command:
- terraform -chdir=infra/envs/dev apply -var-file=terraform.tfvars

Success criteria:
- Cloud Run Job revision uses sidn-ingestion image from sidn-test-ahmed.

Known troubleshooting from this pilot run:
- If apply shows tainted Cloud Run resources and fails with "cannot destroy ... deletion_protection=false", clear taint before re-applying:
  - terraform -chdir=infra/envs/dev untaint google_cloud_run_v2_job.ingestion
  - terraform -chdir=infra/envs/dev untaint module.cloud_run_agent.google_cloud_run_v2_service.this
- If scheduler creation fails with "Location 'europe-southwest1' is not a valid location", deploy scheduler in europe-west1 (service availability fallback) and re-apply.

Implemented fix in this pilot:
- Added scheduler_region variable in dev Terraform and set it to europe-west1 in terraform.tfvars.
- Scheduler now deploys in europe-west1 while Cloud Run job stays in europe-southwest1.

Rollback notes:
- Re-apply with previous image URI in terraform.tfvars to roll back.

Run status notes (2026-04-13):
- Step 6 succeeded after repository verification and image push.
- Ingestion image digest: sha256:10d5cdd246c4b932339a4422e98bb14854593d2560a0a9a49264cc100e7b478f
- Step 7 recovered and completed:
  - Cloud Run taint issue resolved via untaint
  - Scheduler created successfully in europe-west1
- Step 8 execution now succeeds (container exit 0) after:
  - setting DESTINATION__BIGQUERY__LOCATION=europe-southwest1 in Cloud Run job env
  - pushing refreshed ingestion image
  - adding placeholder secret versions required by job startup checks

Run status update (2026-04-13, later run):
- Updated ingestion image pushed with deterministic blog discovery fixes.
  - New image digest: sha256:b583249d96091c7aa29db360ce265ca20f33a6cf0563ec9ecd2af82f70c9e782
- Cloud Run execution completed successfully:
  - sidn-dev-pipeline-runner-cv2q8
- Competitor source stabilized to blog landing URL (https://www.sidn.es/blog) instead of feed endpoint.
- Criterion A evidence (BigQuery raw):
  - Dataset/table: dev_raw_competitor_data.blog
  - rows_last_24h = 20
  - recent competitor rows: competitor_a = 20
- Criterion B evidence (GCS staged artifacts):
  - gs://sidn-dev-sidn-test-ahmed-landing/dev_raw_competitor_data/blog/1776043006.224624.ae1ca85ee3.parquet
  - gs://sidn-dev-sidn-test-ahmed-landing/dev_raw_competitor_data/_dlt_pipeline_state/1776043006.224624.f4a516c560.parquet

Decision gate:
- Criterion A met (non-zero rows in BigQuery raw).
- Criterion B met (staged artifacts present in landing bucket).
- Step 10 dbt run is now unblocked.

### Step 8 - Execute ingestion job manually

What to do:
- Run the ingestion Cloud Run Job and wait for completion.

Command pattern:
- gcloud run jobs execute JOB_NAME --region=europe-southwest1 --project=sidn-test-ahmed --wait

Success criteria:
- Job exits successfully.
- Logs show blog connector extraction and load steps.

Rollback notes:
- No rollback required; this step is execution-only.

### Step 9 - Validate bucket-first landing and BigQuery raw

What to do:
- Verify staged files exist in GCS bucket.
- Verify rows exist in dev_raw_competitor_data.blog.

Success criteria:
- New objects present in landing bucket under dlt pipeline prefixes.
- BigQuery blog table has new rows for competitor_a.

Rollback notes:
- To clean test files only: remove relevant object prefixes from bucket.
- To clean table only: truncate or delete rows using BigQuery SQL.

### Step 10 - Run dbt and validate marts

What to do:

Typical order:

Success criteria:

Rollback notes:

## Temporary Changes Tracker (What to Undo After Pilot)
- Preconditions: valid secrets and source values available.

- Undo when returning to team project: switch project_id and image URIs to team environment values.

3) Test resources in sidn-test-ahmed
- Temporary: infra created for pilot validation.
- Undo if not needed: run terraform destroy with the same tfvars and clear non-empty bucket/datasets if blocked.

## Execution Discipline

- Do not run the next step until current step is confirmed successful.
- Capture command outputs or screenshots for failed steps.
- If a step fails, fix in place and re-run only that step before proceeding.
