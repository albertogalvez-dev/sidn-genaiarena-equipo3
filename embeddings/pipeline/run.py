# =============================================================================
# embeddings/pipeline/run.py
#
# WHAT THIS FILE DOES:
#   The embedding pipeline entry point. On each weekly run it:
#     1. Reads text-bearing rows from the BigQuery marts layer.
#     2. Splits each row's content into overlapping chunks.
#     3. Calls the Vertex AI Embeddings API to produce a dense vector per chunk.
#     4. Writes each (chunk, vector) record into the vector_embeddings BQ table
#        defined in infra/envs/dev/main.tf (google_bigquery_table.vector_embeddings).
#
# WHY THIS PIPELINE EXISTS:
#   The LLM agent (Phase 3 Step 3) needs to answer questions like "what did
#   competitor X post this week?" using semantic search. Storing dense vectors
#   in BigQuery lets the agent query by cosine similarity without a separate
#   vector DB service. Keeping embeddings in BQ also makes them auditable and
#   reproducible.
#
# DATA FLOW:
#   BigQuery marts (mrt_competitor_weekly_benchmark)
#     └─► chunk_text()
#           └─► embed_chunks() [Vertex AI Embeddings API]
#                 └─► write_embeddings() [BigQuery insert]
#
# TABLE READ:
#   project.env_marts.mrt_competitor_weekly_benchmark
#   Columns consumed: competitor_name, industry, source_type, week_start,
#                     total_activity_events (used as a proxy to filter active weeks)
#
#   NOTE: The mart does not yet carry raw text — it carries KPI counts.
#         When connectors are fully implemented (real API calls), staging models
#         should expose a `content` column. This pipeline reads whatever text
#         columns are available and falls back to a generated context string
#         so it is runnable end-to-end even before connectors are real.
#
# TABLE WRITTEN:
#   project.env_vector_embeddings.embeddings
#   Schema defined in: infra/envs/dev/main.tf (google_bigquery_table.vector_embeddings)
#
# CONFIGURATION (environment variables):
#   GCP_PROJECT_ID         GCP project ID              (required)
#   BQ_MARTS_DATASET       Source mart dataset name     default: dev_marts
#   BQ_VECTOR_TABLE        Full target table ID         default: dev_vector_embeddings.embeddings
#   VERTEX_REGION          Vertex AI API region         default: europe-southwest1
#   VECTOR_EMBEDDING_MODEL Embedding model name         default: text-embedding-005
#   VECTOR_CHUNK_SIZE      Characters per chunk         default: 1024
#   VECTOR_CHUNK_OVERLAP   Overlap between chunks       default: 128
#
#   On Cloud Run, credentials come from the attached service account (ADC).
#   For local dev: gcloud auth application-default login
#
# HOW TO RUN:
#   python -m embeddings.pipeline.run
#
# EXIT CODES:
#   0  — all embeddings written successfully
#   N  — N errors occurred (partial writes may have succeeded)
# =============================================================================

from __future__ import annotations

import logging
import os
import sys
import uuid
from datetime import date, datetime, timezone
from typing import Iterator

from google.cloud import bigquery
from vertexai.language_models import TextEmbeddingInput, TextEmbeddingModel

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Source query
# Reads from the weekly benchmark mart. When connectors produce real text,
# add a `content` column to the mart and select it here.
# For now, a descriptive context string is synthesised from the KPI fields
# so the embedding pipeline is runnable and testable end-to-end immediately.
# ---------------------------------------------------------------------------
_MART_QUERY = """
SELECT
  competitor_name,
  industry,
  source_type,
  week_start,
  total_activity_events,
  blog_events,
  news_events,
  instagram_events,
  tiktok_events,
  facebook_events,
  linkedin_events
FROM `{project}.{marts_dataset}.mrt_competitor_weekly_benchmark`
WHERE week_start = DATE_TRUNC(CURRENT_DATE(), WEEK(MONDAY))
"""


# ---------------------------------------------------------------------------
# Chunking helpers
# ---------------------------------------------------------------------------

def chunk_text(text: str, chunk_size: int, overlap: int) -> list[str]:
    """
    Split *text* into overlapping character-level chunks.

    Args:
        text:       The source string to split.
        chunk_size: Maximum number of characters per chunk.
        overlap:    Number of characters shared between consecutive chunks.

    Returns:
        List of non-empty string chunks. Returns an empty list when *text*
        is empty or contains only whitespace.

    Example:
        chunk_text("abcdefgh", chunk_size=4, overlap=1)
        → ["abcd", "defg", "gh"]
    """
    text = text.strip()
    if not text:
        return []
    if chunk_size <= 0:
        raise ValueError(f"chunk_size must be > 0, got {chunk_size}")
    if overlap < 0:
        raise ValueError(f"overlap must be >= 0, got {overlap}")
    if overlap >= chunk_size:
        raise ValueError(f"overlap ({overlap}) must be < chunk_size ({chunk_size})")

    step = chunk_size - overlap
    return [text[i : i + chunk_size] for i in range(0, len(text), step) if text[i : i + chunk_size].strip()]


def _build_context(row: bigquery.Row) -> str:
    """
    Synthesise a human-readable context string from a mart row.

    Used when connectors are stubs and no raw text is available yet.
    The resulting string is short but meaningful enough to produce a
    non-trivial embedding that is queryable by the agent.
    """
    return (
        f"Competitor: {row.competitor_name}. "
        f"Industry: {row.industry}. "
        f"Source: {row.source_type}. "
        f"Week of {row.week_start}. "
        f"Total activity events: {row.total_activity_events}. "
        f"Blog: {row.blog_events}, News: {row.news_events}, "
        f"Instagram: {row.instagram_events}, TikTok: {row.tiktok_events}, "
        f"Facebook: {row.facebook_events}, LinkedIn: {row.linkedin_events}."
    )


# ---------------------------------------------------------------------------
# Embedding helpers
# ---------------------------------------------------------------------------

def embed_chunks(chunks: list[str], model: TextEmbeddingModel) -> list[list[float]]:
    """
    Call the Vertex AI Embeddings API for a batch of text chunks.

    Args:
        chunks: Non-empty list of text strings to embed.
        model:  Initialised TextEmbeddingModel instance.

    Returns:
        List of float vectors, one per input chunk, in the same order.
    """
    inputs = [TextEmbeddingInput(text=c, task_type="RETRIEVAL_DOCUMENT") for c in chunks]
    response = model.get_embeddings(inputs)
    return [e.values for e in response]


# ---------------------------------------------------------------------------
# BigQuery write helper
# ---------------------------------------------------------------------------

def build_rows(
    competitor_name: str,
    industry: str,
    source_type: str,
    week_start: date,
    model_name: str,
    chunks: list[str],
    vectors: list[list[float]],
) -> list[dict]:
    """
    Assemble BigQuery insert rows from chunks and their corresponding vectors.

    Schema matches google_bigquery_table.vector_embeddings in
    infra/envs/dev/main.tf.
    """
    now = datetime.now(timezone.utc).isoformat()
    rows = []
    for chunk, vector in zip(chunks, vectors):
        rows.append(
            {
                "embedding_id": str(uuid.uuid4()),
                "competitor_name": competitor_name,
                "source_type": source_type,
                "week_start": week_start.isoformat(),
                "content_chunk": chunk,
                "embedding": vector,
                "model_name": model_name,
                "ingested_at": now,
            }
        )
    return rows


# ---------------------------------------------------------------------------
# Main pipeline
# ---------------------------------------------------------------------------

def run() -> int:
    """
    Execute the full embedding pipeline for the current ISO week.

    Reads mart rows → chunks text → embeds → writes to BQ vector table.

    Returns:
        int: Number of errors encountered. 0 means fully successful.
    """
    # ------------------------------------------------------------------
    # Config from environment (all values already wired in Terraform
    # locals.tf future_hook_env_vars and ingestion_runtime_env_vars).
    # ------------------------------------------------------------------
    project_id = os.environ.get("GCP_PROJECT_ID")
    if not project_id:
        logger.error("GCP_PROJECT_ID env var is required but not set.")
        return 1

    marts_dataset = os.getenv("BQ_MARTS_DATASET", "dev_marts")
    vector_table = os.getenv("BQ_VECTOR_TABLE", "dev_vector_embeddings.embeddings")
    vertex_region = os.getenv("VERTEX_REGION", "europe-southwest1")
    model_name = os.getenv("VECTOR_EMBEDDING_MODEL", "text-embedding-005")
    chunk_size = int(os.getenv("VECTOR_CHUNK_SIZE", "1024"))
    chunk_overlap = int(os.getenv("VECTOR_CHUNK_OVERLAP", "128"))

    error_count = 0

    # ------------------------------------------------------------------
    # Initialise clients
    # On Cloud Run: credentials come from attached service account (ADC).
    # Locally: run `gcloud auth application-default login` first.
    # ------------------------------------------------------------------
    import vertexai  # noqa: PLC0415  (import inside function to ease mocking)

    vertexai.init(project=project_id, location=vertex_region)
    embedding_model = TextEmbeddingModel.from_pretrained(model_name)
    bq_client = bigquery.Client(project=project_id)

    # ------------------------------------------------------------------
    # Phase 1 — Read mart rows for the current week
    # ------------------------------------------------------------------
    query = _MART_QUERY.format(project=project_id, marts_dataset=marts_dataset)
    logger.info("Querying mart: %s.%s.mrt_competitor_weekly_benchmark", project_id, marts_dataset)

    try:
        rows = list(bq_client.query(query).result())
    except Exception as exc:  # noqa: BLE001
        logger.error("Failed to query mart: %s", exc)
        return 1

    if not rows:
        logger.info("No mart rows found for the current week. Nothing to embed.")
        return 0

    logger.info("Read %d mart rows.", len(rows))

    # ------------------------------------------------------------------
    # Phase 2 — Chunk, embed, and accumulate insert rows
    # ------------------------------------------------------------------
    all_insert_rows: list[dict] = []

    for row in rows:
        content = _build_context(row)
        chunks = chunk_text(content, chunk_size=chunk_size, overlap=chunk_overlap)

        if not chunks:
            logger.warning(
                "No chunks produced for %s / %s — skipping.",
                row.competitor_name,
                row.source_type,
            )
            continue

        try:
            vectors = embed_chunks(chunks, embedding_model)
        except Exception as exc:  # noqa: BLE001
            logger.error(
                "Embedding failed for %s / %s: %s",
                row.competitor_name,
                row.source_type,
                exc,
            )
            error_count += 1
            continue

        all_insert_rows.extend(
            build_rows(
                competitor_name=row.competitor_name,
                industry=row.industry,
                source_type=row.source_type,
                week_start=row.week_start,
                model_name=model_name,
                chunks=chunks,
                vectors=vectors,
            )
        )

    # ------------------------------------------------------------------
    # Phase 3 — Write all rows to BigQuery vector table
    # ------------------------------------------------------------------
    if not all_insert_rows:
        logger.warning("No embedding rows to insert. Check mart data and connector output.")
        return error_count

    full_table_id = f"{project_id}.{vector_table}"
    logger.info("Inserting %d embedding rows into %s", len(all_insert_rows), full_table_id)

    errors = bq_client.insert_rows_json(full_table_id, all_insert_rows)
    if errors:
        logger.error("BigQuery insert errors: %s", errors)
        error_count += len(errors)
    else:
        logger.info("Successfully inserted %d rows.", len(all_insert_rows))

    return error_count


if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s — %(message)s",
    )
    sys.exit(run())
