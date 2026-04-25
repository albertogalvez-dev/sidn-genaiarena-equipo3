# =============================================================================
# embeddings/Dockerfile
#
# Purpose:
#   Container image for running the embedding pipeline on Cloud Run.
#   Reads BigQuery mart rows, calls the Vertex AI Embeddings API, and writes
#   dense vectors back into the vector_embeddings BQ table.
#
# Build from repo root (not from inside embeddings/):
#   docker build -f embeddings/Dockerfile -t sidn-embeddings:dev .
#
# Run locally (requires Application Default Credentials):
#   gcloud auth application-default login
#   docker run --rm \
#     -e GCP_PROJECT_ID=your-project \
#     -e VERTEX_REGION=europe-southwest1 \
#     -v ~/.config/gcloud:/home/appuser/.config/gcloud:ro \
#     sidn-embeddings:dev
#
# Environment variables (all others have safe defaults — see run.py):
#   GCP_PROJECT_ID     required
#   VERTEX_REGION      default: europe-southwest1
#   VECTOR_EMBEDDING_MODEL  default: text-embedding-005
# =============================================================================

FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Keep system dependencies minimal.
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first for better Docker layer caching.
COPY embeddings/requirements.txt /app/embeddings/requirements.txt
RUN pip install --upgrade pip && pip install -r /app/embeddings/requirements.txt

# Copy embedding package code only — no ingestion or transform code needed.
COPY embeddings /app/embeddings

# Run as non-root user for Cloud Run security best practice.
RUN useradd --create-home --shell /usr/sbin/nologin appuser && chown -R appuser:appuser /app
USER appuser

CMD ["python", "-m", "embeddings.pipeline.run"]
