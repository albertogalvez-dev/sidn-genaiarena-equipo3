# =============================================================================
# ingestion/Dockerfile
#
# Purpose:
#   Container image for running the ingestion pipeline on Cloud Run.
#
# Build from repo root:
#   docker build -f ingestion/Dockerfile -t sidn-ingestion:dev .
#
# Run locally (example):
#   docker run --rm \
#     -e GCP_PROJECT_ID=your-project \
#     -e BQ_RAW_DATASET=dev_raw_competitor_data \
#     sidn-ingestion:dev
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
COPY ingestion/requirements.txt /app/ingestion/requirements.txt
RUN pip install --upgrade pip && pip install -r /app/ingestion/requirements.txt

# Copy ingestion package code.
COPY ingestion /app/ingestion

# Run as non-root user.
RUN useradd --create-home --shell /usr/sbin/nologin appuser && chown -R appuser:appuser /app
USER appuser

# Runs the ingestion pipeline entry point.
CMD ["python", "-m", "ingestion.pipeline.run"]
