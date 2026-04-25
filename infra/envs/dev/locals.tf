locals {
  name_prefix           = "${var.prefix}-${var.environment}"
  ingestion_job_name    = "${var.prefix}-${var.environment}-${var.cloud_run_name}"
  ingestion_job_run_uri = "https://run.googleapis.com/v2/projects/${var.project_id}/locations/${var.region}/jobs/${local.ingestion_job_name}:run"

  common_labels = merge(
    {
      environment = var.environment
      team        = var.team
      managed_by  = "terraform"
      project     = var.prefix
    },
    var.labels,
  )

  # Keep Madrid as baseline. Move to europe-west1 only if required features are
  # unavailable in europe-southwest1 for downstream BigQuery/Vertex use cases.
  bq_datasets = {
    "${var.environment}_${var.bq_dataset_raw}" = {
      description = "Raw landing data for competitor/source ingestion."
      labels      = { layer = "raw" }
    }
    "${var.environment}_${var.bq_dataset_staging}" = {
      description = "Staging and intermediate transformation layer."
      labels      = { layer = "staging" }
    }
    "${var.environment}_${var.bq_dataset_marts}" = {
      description = "Business-facing marts for weekly benchmarking/reporting."
      labels      = { layer = "marts" }
    }
    "${var.environment}_${var.bq_dataset_vector_embeddings}" = {
      description = "Vector embedding storage for future semantic search/agent use."
      labels      = { layer = "vector" }
    }
  }

  bucket_name = coalesce(
    var.bucket_name,
    substr(
      lower(replace("${local.name_prefix}-${var.project_id}-landing", "_", "-")),
      0,
      63,
    )
  )

  normalized_external_source_configs = {
    for source_id, cfg in var.external_source_configs :
    source_id => {
      kind    = try(cfg.kind, "api")
      enabled = try(cfg.enabled, true)
      owner   = try(cfg.owner, "data-team")
      notes   = try(cfg.notes, "")
    }
  }

  # These env vars are placeholders only. They make future app code aware of
  # vector/vertex/report settings without creating additional GCP resources now.
  # Runtime-critical ingestion env vars are split out below so app code always
  # receives project and raw dataset values even if tfvars omit them.
  ingestion_runtime_env_vars = {
    GCP_PROJECT_ID                      = var.project_id
    BQ_RAW_DATASET                      = "${var.environment}_${var.bq_dataset_raw}"
    DLT_PIPELINE_NAME                   = "${local.name_prefix}-competitor-ingestion"
    DESTINATION__BIGQUERY__LOCATION     = var.bq_location
    DLT_LOAD_MODE                       = "staged"
    DLT_STAGING_BUCKET_URL              = "gs://${local.bucket_name}"
    DESTINATION__FILESYSTEM__BUCKET_URL = "gs://${local.bucket_name}"
  }

  # Agent runtime defaults.
  # Replace values in terraform.tfvars (agent_* variables) once real credentials
  # and approved image/model values are available.
  agent_runtime_env_vars = {
    GCP_PROJECT_ID          = var.project_id
    BQ_MARTS_DATASET        = "${var.environment}_${var.bq_dataset_marts}"
    BQ_VECTOR_TABLE         = "${var.environment}_${var.bq_dataset_vector_embeddings}.embeddings"
    VERTEX_REGION           = var.vertex_region
    VERTEX_GENERATIVE_MODEL = var.agent_vertex_generative_model
    AGENT_MAX_EVIDENCE_ROWS = tostring(var.agent_max_evidence_rows)
  }

  # Optional future hooks (vector/vertex/report placeholders).
  future_hook_env_vars = {
    VERTEX_REGION                  = var.vertex_region
    ENABLE_VERTEX_PLACEHOLDERS     = tostring(var.enable_vertex_placeholders)
    ENABLE_VECTOR_PLACEHOLDERS     = tostring(var.enable_vector_placeholders)
    VECTOR_STORE_BACKEND           = var.vector_store_backend
    VECTOR_EMBEDDING_MODEL         = var.vector_embedding_model
    VECTOR_CHUNK_SIZE              = tostring(var.vector_chunk_size)
    VECTOR_CHUNK_OVERLAP           = tostring(var.vector_chunk_overlap)
    REPORT_COMPARISON_WINDOW_WEEKS = tostring(var.report_comparison_window_weeks)
    EXTERNAL_SOURCE_CONFIGS_JSON   = jsonencode(local.normalized_external_source_configs)
    # Phase 3 Step 2: tells the embedding pipeline where to write vectors.
    # Format: dataset_id.table_id (project is provided separately via GCP_PROJECT_ID).
    BQ_VECTOR_TABLE = "${var.environment}_${var.bq_dataset_vector_embeddings}.embeddings"
  }

  secret_accessors = {
    for secret in var.secret_names :
    secret => [
      "serviceAccount:${module.iam.service_account_emails["ingestion"]}",
      "serviceAccount:${module.iam.service_account_emails["agent"]}",
    ]
  }
}
