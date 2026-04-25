# Agent Service

Lean FastAPI service for strategic Q&A over benchmark data.

## What We Are Accomplishing

This service turns the benchmark datasets into an API that can answer
natural-language business questions with grounded evidence.

In practical terms, the agent does this:

1. Accepts a question from a user/client (`POST /ask`).
2. Retrieves relevant weekly benchmark rows from marts and optional context
	 chunks from the vector table.
3. Sends the question + evidence to a Vertex model with a grounded prompt.
4. Returns a structured response with:
	 - `answer`
	 - `strategy_suggestions`
	 - `evidence`
	 - `metadata`

This keeps the frontend and any external consumers decoupled from raw SQL,
BigQuery schema details, and model prompt internals.

## File Map (What Each File Is For)

- `agent/app/main.py`
	- API entrypoint.
	- Owns `/healthz` and `/ask` endpoint behavior.
	- Reads env vars and orchestrates retrieval + generation.

- `agent/app/models.py`
	- Pydantic request/response schemas.
	- Keeps payload contracts stable for clients.

- `agent/app/services/bq.py`
	- Parameterized BigQuery queries.
	- Reads from marts and vector evidence tables.

- `agent/app/services/retrieval.py`
	- Combines marts and vector rows into one evidence set.
	- Applies evidence limits before generation.

- `agent/app/services/llm.py`
	- Builds grounded prompt.
	- Calls Vertex model and extracts strategy bullet points.

- `agent/Dockerfile`
	- Cloud Run runtime image definition.

- `agent/requirements.txt`
	- Agent runtime dependencies.

## Request Flow

`POST /ask`
	-> `main.py` validates payload and env config
	-> `retrieval.py` gathers evidence (`bq.py` marts + vectors)
	-> `llm.py` generates grounded output via Vertex
	-> API returns normalized response JSON

## Endpoints

- `GET /healthz`
- `POST /ask`

## Required env vars

- `GCP_PROJECT_ID`

Optional env vars:

- `BQ_MARTS_DATASET` (default: `dev_marts`; set to `dev_staging_marts` when using current dbt profile outputs)
- `BQ_VECTOR_TABLE` (default: `dev_vector_embeddings.embeddings`)
- `VERTEX_REGION` (default: `europe-southwest1`)
- `VERTEX_GENERATIVE_MODEL` (default: `gemini-1.5-pro`)
- `AGENT_MAX_EVIDENCE_ROWS` (default: `10`)

## Placeholders To Replace For Real Testing

The code uses safe dev defaults so the API can start without hardcoding project-specific values.
For real runs in GCP, set these explicitly in Cloud Run env vars:

- `GCP_PROJECT_ID`: your real GCP project id
- `BQ_MARTS_DATASET`: real marts dataset id for the target env
	Example: `dev_staging_marts`, `staging_marts`, `prod_marts`
- `BQ_VECTOR_TABLE`: dataset.table for embeddings
	Example: `dev_vector_embeddings.embeddings`
- `VERTEX_REGION`: keep `europe-southwest1` unless org policy requires another region
- `VERTEX_GENERATIVE_MODEL`: approved model in your org (replace default if needed)

No source code edits are needed when moving from dev to staging/prod if env vars are set correctly.

## Run locally

```bash
uvicorn agent.app.main:app --reload --port 8080
```

## Build image

```bash
docker build -f agent/Dockerfile -t sidn-agent:dev .
```
