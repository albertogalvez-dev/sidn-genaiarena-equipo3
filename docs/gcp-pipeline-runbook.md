# GCP Pipeline Runbook (Credentials -> Deploy -> Validate)

## Goal

Run the built pipeline end-to-end in GCP with real credentials:

1. Provision infra with Terraform
2. Build/push runtime images
3. Deploy ingestion + agent services
4. Execute ingestion/transforms/embeddings
5. Validate outputs for dashboard + chatbot

This runbook is for the current dev environment (`infra/envs/dev`).

Status update (2026-04-16): end-to-end synthetic ingestion + dbt transformations were validated in dev.
The latest dbt run for `staging tools marts` finished with `PASS=42`, `ERROR=0`.

For synthetic demo execution (no external API credentials), use
`docs/synthetic-pipeline-runbook.md`.

## Prerequisites

- Access to target GCP project (Editor/Owner or equivalent granular roles)
- `gcloud` CLI installed and authenticated
- Terraform 1.14.x installed
- Docker installed and running
- Repo cloned locally and `.venv` available

## Placeholder Values You Must Replace

- `YOUR_PROJECT_ID`
- Secret values for `newsapi-key`, `apify-api-token`, `semrush-api-key`
- Image tags if you do not want `latest`

## 1) Authenticate and set project (first thing)

```bash
gcloud auth login
gcloud auth application-default login
gcloud config set project YOUR_PROJECT_ID
gcloud config get-value project
```

Why both auth commands:

- `gcloud auth login` -> CLI user session
- `gcloud auth application-default login` -> ADC used by local Python/Terraform clients

## 2) Enable required GCP APIs

```bash
gcloud services enable \
  run.googleapis.com \
  cloudscheduler.googleapis.com \
  secretmanager.googleapis.com \
  bigquery.googleapis.com \
  storage.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  artifactregistry.googleapis.com \
  aiplatform.googleapis.com \
  --project=YOUR_PROJECT_ID
```

## 3) Ensure Artifact Registry repository exists

This project expects image URIs under `sidn-containers` in `europe-southwest1`.

```bash
gcloud artifacts repositories create sidn-containers \
  --repository-format=docker \
  --location=europe-southwest1 \
  --description="SIDN runtime images" \
  --project=YOUR_PROJECT_ID || true
```

Configure Docker auth for Artifact Registry:

```bash
gcloud auth configure-docker europe-southwest1-docker.pkg.dev --quiet
```

## 4) Prepare Terraform variables

```bash
cd infra/envs/dev
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars` and set at least:

- `project_id = "YOUR_PROJECT_ID"`
- `cloud_run_image = "europe-southwest1-docker.pkg.dev/YOUR_PROJECT_ID/sidn-containers/sidn-ingestion:latest"`
- `agent_cloud_run_image = "europe-southwest1-docker.pkg.dev/YOUR_PROJECT_ID/sidn-containers/sidn-agent:latest"`

Optional but recommended:

- `agent_vertex_generative_model` (org-approved model)
- `agent_max_evidence_rows`

Ingestion runtime defaults now include bucket-first loading via dlt staging:

- `DLT_LOAD_MODE=staged`
- `DLT_STAGING_BUCKET_URL=gs://<landing-bucket>`

To force old direct-to-BigQuery behavior temporarily, set this override in
`cloud_run_env_vars` inside `terraform.tfvars`:

```hcl
cloud_run_env_vars = {
  DLT_LOAD_MODE = "direct"
}
```

## 5) Terraform apply (initial infra)

```bash
terraform init
terraform plan -var-file=terraform.tfvars
terraform apply -var-file=terraform.tfvars
```

## 6) Build and push images

Return to repo root:

```bash
cd ../../..
```

Set reusable image base:

```bash
export PROJECT_ID=YOUR_PROJECT_ID
export IMAGE_BASE=europe-southwest1-docker.pkg.dev/${PROJECT_ID}/sidn-containers
```

Build and push ingestion image:

```bash
docker build -f ingestion/Dockerfile -t ${IMAGE_BASE}/sidn-ingestion:latest .
docker push ${IMAGE_BASE}/sidn-ingestion:latest
```

Build and push agent image:

```bash
docker build -f agent/Dockerfile -t ${IMAGE_BASE}/sidn-agent:latest .
docker push ${IMAGE_BASE}/sidn-agent:latest
```

Build and push embeddings image (optional now, useful for manual/next-step runtime):

```bash
docker build -f embeddings/Dockerfile -t ${IMAGE_BASE}/sidn-embeddings:latest .
docker push ${IMAGE_BASE}/sidn-embeddings:latest
```

## 7) Re-apply Terraform to lock deployed image URIs

```bash
cd infra/envs/dev
terraform apply -var-file=terraform.tfvars
```

## 8) Populate required secrets

```bash
echo -n "YOUR_NEWSAPI_KEY" | gcloud secrets versions add newsapi-key --data-file=- --project=YOUR_PROJECT_ID
echo -n "YOUR_APIFY_TOKEN" | gcloud secrets versions add apify-api-token --data-file=- --project=YOUR_PROJECT_ID
echo -n "YOUR_SEMRUSH_KEY" | gcloud secrets versions add semrush-api-key --data-file=- --project=YOUR_PROJECT_ID
```

## 9) Execute and validate ingestion

Get ingestion job name from Terraform output:

```bash
INGEST_JOB=$(terraform output -raw cloud_run_job_name)
echo "$INGEST_JOB"
```

Execute ingestion job:

```bash
gcloud run jobs execute "$INGEST_JOB" \
  --region=europe-southwest1 \
  --project=YOUR_PROJECT_ID \
  --wait
```

Validate raw tables in BigQuery (`dev_raw_competitor_data`) were updated.

Optional bucket-first validation:

- Confirm new staged files exist in the landing bucket after each ingestion run.

## 10) Execute transforms (dbt)

From repo root:

```bash
cd transform
cp profiles.yml.example profiles.yml
```

Edit `profiles.yml` project field to `YOUR_PROJECT_ID`, then run:

```bash
../.venv/Scripts/dbt deps --profiles-dir .
../.venv/Scripts/dbt build --profiles-dir .
```

Validate marts datasets (`dev_staging_marts`) contain fresh rows.

## 11) Execute embeddings pipeline

Until embeddings are wired as a dedicated Cloud Run runtime, run from local env:

```bash
cd ..
export GCP_PROJECT_ID=YOUR_PROJECT_ID
export BQ_MARTS_DATASET=dev_staging_marts
export BQ_VECTOR_TABLE=dev_vector_embeddings.embeddings
export VERTEX_REGION=europe-southwest1
export VECTOR_EMBEDDING_MODEL=text-embedding-005
python -m embeddings.pipeline.run
```

Validate vector table:

- `YOUR_PROJECT_ID.dev_vector_embeddings.embeddings`

## 12) Smoke test agent endpoint

Get URI:

```bash
cd infra/envs/dev
AGENT_URI=$(terraform output -raw agent_cloud_run_service_uri)
echo "$AGENT_URI"
```

Invoke API:

```bash
curl -X POST "$AGENT_URI/ask" \
  -H "Authorization: Bearer $(gcloud auth print-identity-token)" \
  -H "Content-Type: application/json" \
  -d '{"question":"Which competitor had the highest activity this week?","max_evidence_rows":10}'
```

Expected:

- JSON response with `answer`, `strategy_suggestions`, `evidence`, `metadata`

## 13) Dashboard execution (manual)

Use:

- `docs/looker-dashboard-guide.md`

Connect Looker Studio to:

- `YOUR_PROJECT_ID.dev_staging_marts.mrt_competitor_weekly_benchmark`
- `YOUR_PROJECT_ID.dev_staging_marts.mrt_source_weekly_performance`

## Quick Troubleshooting

- 401/403 on Cloud Run invoke:
  - Ensure token header is included
  - Ensure caller has Cloud Run invoke permissions
- Empty marts:
  - Ingestion likely did not run or did not load expected records
- Empty embeddings:
  - Confirm marts have rows and embedding env vars are set
- Agent returns low-confidence/insufficient evidence:
  - Check marts freshness and vector table population first
