# Phase 3 - Agent + Dashboard + Vector

## Goal

Phase 3 adds the intelligence layer on top of the weekly benchmark pipeline built in Phase 2.
It introduces three capabilities:

1. **Embedding pipeline** — converts mart data into dense vectors stored in BigQuery for semantic retrieval.
2. **LLM agent service** — a Cloud Run API that answers natural-language questions over the benchmark data.
3. **Looker Studio dashboard** — weekly visual report connected directly to the BigQuery marts (manual setup, no code).

For the full technology rationale see the root `README.md` — this document focuses on what was built,
where the files are, and how to use them.

---

## What Was Delivered So Far

- Step 1 complete: Vertex AI API enabled in Terraform; vector embeddings table defined with schema, partitioning, and clustering.
- Step 2 complete: Embedding pipeline Python package, Dockerfile, tests (22 tests passing).
- Step 3 complete: Lean FastAPI agent service created with mocked tests.
- Step 4 complete: Agent Cloud Run runtime and IAM wired in Terraform with deploy placeholders.
- Step 5 complete: Looker Studio dashboard implementation guide and KPI catalog documented for team execution.

## Verification Performed

- `python -m pytest tests/agent/` passed.
- Full suite `python -m pytest tests/` passed.
- Workflow YAML validated after CI path/dependency updates.

---

## Completed Steps

1. **Terraform: Vertex AI API + BQ embeddings table**
   - `google_project_service.aiplatform` enables `aiplatform.googleapis.com` on apply.
   - `google_bigquery_table.vector_embeddings` creates the `embeddings` table in `dev_vector_embeddings`.
   - `BQ_VECTOR_TABLE` env var wired into Cloud Run via `locals.tf`.
   - `enable_vertex_placeholders` flipped to `true`.

2. **Embedding pipeline** (`embeddings/`)
   - Reads weekly mart rows, chunks text, calls Vertex AI Embeddings API, writes vectors to BQ.
   - 22 unit tests, all passing locally and in CI.
   - Dockerfile validated (build from repo root).

3. **LLM agent service** (`agent/`)
   - FastAPI service exposes `GET /healthz` and `POST /ask`.
   - `POST /ask` flow: retrieve evidence from marts + vector table, call Vertex model, return grounded answer.
   - Mocked tests added for API, retrieval merge, and LLM response handling.

4. **Terraform: agent runtime wiring** (`infra/envs/dev/`)
   - Added dedicated Cloud Run module instance for the strategic agent API service.
   - Wired agent service account with Vertex AI + BigQuery runtime permissions.
   - Added explicit deploy placeholders for image URI, model name, and runtime env overrides.
   - Added outputs for agent Cloud Run URI/name/image to simplify post-apply checks.

   5. **Looker Studio dashboard guide** (`docs/looker-dashboard-guide.md`)
      - Added manual setup playbook for dashboard creation in Looker Studio.
      - Added KPI catalog with source/aggregation/validation notes.
      - Added QA checklist and PM-agent handover prompt for coordinated team execution.

---

## Remaining Steps

- Team executes manual Looker Studio build using the documented guide.

---

## Key File Map

### Terraform (infra/envs/dev/)

| File | What was added in Phase 3 |
|---|---|
| `main.tf` | Vertex API enablement, vector embeddings table, and dedicated agent Cloud Run module |
| `locals.tf` | `BQ_VECTOR_TABLE` + agent runtime env var defaults |
| `variables.tf` | Vertex placeholders + agent runtime/image/model variables |
| `outputs.tf` | vector outputs plus agent Cloud Run URI/name/image outputs |
| `terraform.tfvars.example` | deploy placeholders for ingestion and agent images/env/model |

### Embedding pipeline (embeddings/)

| File | Purpose |
|---|---|
| `embeddings/pipeline/run.py` | Entry point. Read → chunk → embed → write to BQ. |
| `embeddings/requirements.txt` | `google-cloud-aiplatform>=1.90.0` + `google-cloud-bigquery>=3.30.0` |
| `embeddings/Dockerfile` | Cloud Run image. Build: `docker build -f embeddings/Dockerfile -t sidn-embeddings:dev .` |
| `embeddings/.dockerignore` | Excludes all non-embedding workload folders from build context |

### Tests (tests/embeddings/)

| File | Purpose |
|---|---|
| `tests/embeddings/conftest.py` | Pre-mocks `vertexai` in `sys.modules` so tests run on Windows and CI without real SDK import |
| `tests/embeddings/test_pipeline.py` | 22 tests: chunking logic, BQ row assembly, Vertex API call shape, full run() scenarios |

### Agent service (agent/)

| File | Purpose |
|---|---|
| `agent/app/main.py` | FastAPI entrypoint and endpoint handlers (`/healthz`, `/ask`). |
| `agent/app/models.py` | Request/response Pydantic models for API contract stability. |
| `agent/app/services/bq.py` | Parameterized BigQuery retrieval for marts + vector evidence. |
| `agent/app/services/retrieval.py` | Merges marts and vector rows into one evidence payload. |
| `agent/app/services/llm.py` | Builds grounded prompt and calls Vertex generative model. |
| `agent/requirements.txt` | FastAPI + Uvicorn + BigQuery + Vertex dependencies. |
| `agent/Dockerfile` | Cloud Run image for the agent API runtime. |

### Agent tests (tests/agent/)

| File | Purpose |
|---|---|
| `tests/agent/test_api.py` | Endpoint contract tests for `/healthz` and `/ask`. |
| `tests/agent/test_retrieval.py` | Retrieval merge and limit behavior tests. |
| `tests/agent/test_llm.py` | Guardrail and suggestion extraction tests for LLM layer. |

### Dashboard guide (docs/)

| File | Purpose |
|---|---|
| `docs/looker-dashboard-guide.md` | Manual dashboard setup playbook, KPI catalog, QA checklist, and PM handover prompt. |

---

## How to Run Locally

### Embedding pipeline (requires GCP credentials)

```bash
# Authenticate
gcloud auth application-default login

# Set required env vars
export GCP_PROJECT_ID=your-project-id
export VERTEX_REGION=europe-southwest1

# Run (from repo root)
python -m embeddings.pipeline.run
```

### Build the Docker image (from repo root)

```bash
docker build -f embeddings/Dockerfile -t sidn-embeddings:dev .
```

### Run tests (no credentials needed — all mocked)

```bash
# From repo root
python -m pytest tests/embeddings/ -v
```

---

## Placeholder Inputs Still Needed

| What to fill | Where | Fill when |
|---|---|---|
| Real `project_id` | `infra/envs/dev/terraform.tfvars` | GCP credentials available |
| Ingestion image URI | `infra/envs/dev/terraform.tfvars` (`cloud_run_image`) | After image push |
| Agent image URI | `infra/envs/dev/terraform.tfvars` (`agent_cloud_run_image`) | After image push |
| Org-approved model name | `infra/envs/dev/terraform.tfvars` (`agent_vertex_generative_model`) | Before live agent testing |

---

## Phase 3 Checklist

- [x] Vertex AI API enabled via Terraform (`google_project_service.aiplatform`).
- [x] Vector embeddings table created with schema, DAY partitioning, and BQ clustering.
- [x] `BQ_VECTOR_TABLE` env var wired into Cloud Run runtime.
- [x] Embedding pipeline reads mart, chunks, embeds, writes to BQ.
- [x] 22 embedding pipeline tests passing (local + CI).
- [x] Embedding pipeline Dockerfile validated.
- [x] LLM agent FastAPI service implemented.
- [x] Agent Dockerfile created.
- [x] Terraform wires agent Cloud Run service + Vertex AI IAM.
- [x] Looker Studio dashboard setup guide written.

---

## Definition of Ready for Phase 4

- Weekly end-to-end dev cycle succeeds: ingestion → dbt transforms → embeddings.
- Agent service answers queries against real mart + vector data.
- Looker Studio dashboard renders weekly benchmark correctly.
- All tests passing in CI.
