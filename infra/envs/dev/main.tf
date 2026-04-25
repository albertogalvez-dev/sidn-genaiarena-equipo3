# Dev environment composition for the SIDN benchmark pipeline.
# Review order when you resume work later:
# 1) variables and defaults: ./variables.tf
# 2) derived naming/labels/hooks: ./locals.tf
# 3) concrete overrides: ./terraform.tfvars.example
# 4) module internals: ../../modules/<module_name>/*.tf

# GCS landing storage for ingestion artifacts.
# Check/change inputs in ./variables.tf (bucket_* variables) and
# ./terraform.tfvars.example (bucket_* values).
# Module implementation lives in ../../modules/gcs/.
module "gcs" {
  source = "../../modules/gcs"

  project_id         = var.project_id
  name               = local.bucket_name
  location           = var.bucket_location
  storage_class      = var.bucket_storage_class
  force_destroy      = var.bucket_force_destroy
  versioning_enabled = var.bucket_versioning_enabled
  labels             = local.common_labels
}

# BigQuery datasets for raw/staging/marts/vector layers.
# Review dataset IDs in ./variables.tf (bq_dataset_*) and derived names in
# ./locals.tf (local.bq_datasets). Module internals: ../../modules/bigquery/.
module "bigquery" {
  source = "../../modules/bigquery"

  project_id                 = var.project_id
  location                   = var.bq_location
  datasets                   = local.bq_datasets
  delete_contents_on_destroy = var.bq_delete_contents_on_destroy
  labels                     = local.common_labels
}

# Service accounts and least-privilege IAM role bindings.
# Update responsibilities in ./variables.tf (service_accounts,
# project_role_bindings) and sample values in ./terraform.tfvars.example.
# Module internals: ../../modules/iam/.
module "iam" {
  source = "../../modules/iam"

  project_id            = var.project_id
  prefix                = local.name_prefix
  service_accounts      = var.service_accounts
  project_role_bindings = var.project_role_bindings
  labels                = local.common_labels
}

# Secret Manager placeholders for external API credentials.
# Define secret IDs in ./terraform.tfvars.example (secret_names).
# Access rules are built in ./locals.tf (local.secret_accessors).
# Module internals: ../../modules/secret_manager/.
module "secret_manager" {
  source = "../../modules/secret_manager"

  project_id       = var.project_id
  labels           = local.common_labels
  secret_names     = var.secret_names
  secret_accessors = local.secret_accessors
}

# Cloud Run ingestion job runtime.
# This is a one-shot batch execution target (not an HTTP service).
resource "google_cloud_run_v2_job" "ingestion" {
  name     = local.ingestion_job_name
  project  = var.project_id
  location = var.region
  labels   = local.common_labels

  template {
    template {
      service_account = module.iam.service_account_emails["ingestion"]

      containers {
        image = var.cloud_run_image

        dynamic "env" {
          for_each = merge(
            local.ingestion_runtime_env_vars,
            var.cloud_run_env_vars,
            local.future_hook_env_vars,
          )
          content {
            name  = env.key
            value = env.value
          }
        }

        dynamic "env" {
          for_each = var.cloud_run_secret_env
          content {
            name = env.key
            value_source {
              secret_key_ref {
                secret  = env.value.secret
                version = env.value.version
              }
            }
          }
        }
      }

      max_retries = 0
      timeout     = "3600s"
    }
  }
}

# Cloud Run strategic agent runtime.
# Replace var.agent_cloud_run_image in terraform.tfvars once the real agent
# image is pushed to Artifact Registry (credentials required).
# Module internals: ../../modules/cloud_run/.
module "cloud_run_agent" {
  source = "../../modules/cloud_run"

  project_id            = var.project_id
  name                  = "${local.name_prefix}-${var.agent_cloud_run_name}"
  location              = var.region
  image                 = var.agent_cloud_run_image
  labels                = local.common_labels
  service_account_email = module.iam.service_account_emails["agent"]
  allow_unauthenticated = var.agent_cloud_run_allow_unauthenticated
  env_vars = merge(
    local.agent_runtime_env_vars,
    var.agent_cloud_run_env_vars,
  )
  secret_env         = var.agent_cloud_run_secret_env
  min_instance_count = 0
  max_instance_count = 1
}

# Weekly scheduler trigger for report generation/comparison runs.
# Tune cadence in ./terraform.tfvars.example (scheduler_*) and keep
# Cloud Run job target wiring here to local.ingestion_job_run_uri.
# Module internals: ../../modules/scheduler/.
module "scheduler" {
  source = "../../modules/scheduler"

  project_id                  = var.project_id
  name                        = "${local.name_prefix}-${var.scheduler_job_name}"
  region                      = var.scheduler_region
  schedule                    = var.scheduler_cron
  time_zone                   = var.scheduler_timezone
  uri                         = local.ingestion_job_run_uri
  http_method                 = var.scheduler_http_method
  body                        = var.scheduler_payload
  oauth_service_account_email = module.iam.service_account_emails["scheduler"]
}

# =============================================================================
# PHASE 3 — VERTEX AI + VECTOR STORE
# =============================================================================

# -----------------------------------------------------------------------------
# Vertex AI API enablement (Phase 3 — Step 1)
#
# WHAT: Explicitly enables the Vertex AI API (aiplatform.googleapis.com) on
#       the project so embedding generation and agent calls can succeed.
#
# WHY:  Without this resource, `terraform apply` only provisions infra but
#       does not enable the API. The embedding pipeline (Step 2) and agent
#       service (Step 3) will both fail at runtime if the API is off.
#
# NOTE: disable_on_destroy = false keeps the API enabled even if this
#       resource is destroyed — avoids accidentally breaking other services
#       that may also depend on Vertex AI in the same project.
# -----------------------------------------------------------------------------
resource "google_project_service" "aiplatform" {
  project = var.project_id
  service = "aiplatform.googleapis.com"

  disable_on_destroy = false
}

# -----------------------------------------------------------------------------
# Vector embeddings table (Phase 3 — Step 1)
#
# WHAT: Creates the BigQuery table where the embedding pipeline (Step 2)
#       writes dense vectors produced by the Vertex AI Embeddings API.
#       The table lives in the pre-existing dev_vector_embeddings dataset.
#
# WHY:  Defining the schema in Terraform makes it version-controlled and
#       reproducible across dev/staging/prod. The pipeline does NOT need to
#       auto-create or migrate the table at runtime.
#
# SCHEMA OVERVIEW:
#   embedding_id    — unique ID per embedding record (UUID)
#   competitor_name — which competitor the source content belongs to
#   source_type     — connector type (blog, apify_instagram_handle, etc.)
#   week_start      — ISO week Monday date; partition key for time filtering
#   content_chunk   — the text chunk that was embedded
#   embedding       — FLOAT64 REPEATED — the dense vector array
#   model_name      — embedding model used (e.g. text-embedding-005)
#   ingested_at     — UTC write timestamp
#
# PARTITIONING: DAY on week_start — keeps scan costs low for weekly queries.
# CLUSTERING:   competitor_name, source_type — speeds up agent lookups.
# -----------------------------------------------------------------------------
resource "google_bigquery_table" "vector_embeddings" {
  project    = var.project_id
  dataset_id = "${var.environment}_${var.bq_dataset_vector_embeddings}"
  table_id   = "embeddings"

  # Allow drops in dev without requiring force-delete of the dataset.
  deletion_protection = false

  labels = merge(local.common_labels, { layer = "vector" })

  time_partitioning {
    type  = "DAY"
    field = "week_start"
  }

  clustering = ["competitor_name", "source_type"]

  schema = jsonencode([
    {
      name        = "embedding_id"
      type        = "STRING"
      mode        = "REQUIRED"
      description = "Unique identifier for this embedding record (UUID)."
    },
    {
      name        = "competitor_name"
      type        = "STRING"
      mode        = "REQUIRED"
      description = "Competitor the source content belongs to."
    },
    {
      name        = "source_type"
      type        = "STRING"
      mode        = "REQUIRED"
      description = "Source connector type (e.g. blog, apify_instagram_handle)."
    },
    {
      name        = "week_start"
      type        = "DATE"
      mode        = "REQUIRED"
      description = "ISO week start date (Monday). Partition key for time-scoped queries."
    },
    {
      name        = "content_chunk"
      type        = "STRING"
      mode        = "REQUIRED"
      description = "The text chunk that was embedded. Stored for retrieval context."
    },
    {
      name        = "embedding"
      type        = "FLOAT64"
      mode        = "REPEATED"
      description = "Dense vector produced by the embedding model. Dimensionality depends on model."
    },
    {
      name        = "model_name"
      type        = "STRING"
      mode        = "REQUIRED"
      description = "Embedding model used to produce this vector (e.g. text-embedding-005)."
    },
    {
      name        = "ingested_at"
      type        = "TIMESTAMP"
      mode        = "REQUIRED"
      description = "UTC timestamp when this record was written by the embedding pipeline."
    }
  ])

  # Ensure the parent dataset exists before the table is created.
  depends_on = [module.bigquery]
}
