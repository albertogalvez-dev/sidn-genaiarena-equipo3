# ---------------------------------------------------------------------------
# Core project inputs
# ---------------------------------------------------------------------------

variable "project_id" {
  description = "GCP project ID. Must be supplied at apply time; no default."
  type        = string
}

variable "region" {
  description = "Default GCP region for regional resources. Fallback to europe-west1 only if a required managed capability is unavailable in Madrid."
  type        = string
  default     = "europe-southwest1"
}

variable "environment" {
  description = "Deployment environment label (dev | staging | prod)."
  type        = string

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be one of: dev, staging, prod."
  }
}

variable "prefix" {
  description = "Short name prefix used to namespace all resource names (e.g. 'sidn')."
  type        = string
  default     = "sidn"
}

# ---------------------------------------------------------------------------
# Labels
# ---------------------------------------------------------------------------

variable "labels" {
  description = "Additional GCP resource labels to merge with the default set. Values must be lowercase letters, numbers, or hyphens."
  type        = map(string)
  default     = {}
}

variable "team" {
  description = "Team label value applied to all resources."
  type        = string
  default     = "equipo3"
}

# ---------------------------------------------------------------------------
# BigQuery dataset names
# ---------------------------------------------------------------------------

variable "bq_dataset_raw" {
  description = "BigQuery dataset ID for raw competitor data ingested from external sources."
  type        = string
  default     = "raw_competitor_data"
}

variable "bq_dataset_staging" {
  description = "BigQuery dataset ID for intermediate/staging transformations."
  type        = string
  default     = "staging"
}

variable "bq_dataset_marts" {
  description = "BigQuery dataset ID for final data mart tables exposed to dashboards and agents."
  type        = string
  default     = "marts"
}

variable "bq_dataset_vector_embeddings" {
  description = "BigQuery dataset ID for storing vector embeddings (future Vertex AI / vector-search workloads)."
  type        = string
  default     = "vector_embeddings"
}

variable "bq_location" {
  description = "Location for BigQuery datasets. Defaults to europe-southwest1. Set to europe-west1 if a required BigQuery or Vertex feature is unavailable in Madrid."
  type        = string
  default     = "europe-southwest1"
}

# ---------------------------------------------------------------------------
# Secret Manager placeholders
# ---------------------------------------------------------------------------

variable "secret_names" {
  description = "List of Secret Manager secret IDs to provision as placeholders. Actual secret values are set out-of-band."
  type        = list(string)
  default     = []
}

# ---------------------------------------------------------------------------
# Future Vertex AI / vector search placeholders
# ---------------------------------------------------------------------------

variable "vertex_region" {
  description = "Region for Vertex AI resources. May need to differ from var.region if Madrid does not support all required Vertex features."
  type        = string
  default     = "europe-southwest1"
}

# ---------------------------------------------------------------------------
# Cloud Run / Scheduler placeholders
# ---------------------------------------------------------------------------

variable "cloud_run_image" {
  description = "Container image URI for Cloud Run stub service. Use a public placeholder image until application containers are built."
  type        = string
  default     = "europe-docker.pkg.dev/cloudrun/container/hello"
}

variable "scheduler_cron" {
  description = "Cron schedule expression for the Cloud Scheduler stub job (UTC)."
  type        = string
  default     = "0 3 * * 1" # Every Monday at 03:00 UTC
}

variable "scheduler_timezone" {
  description = "Timezone for the Cloud Scheduler job."
  type        = string
  default     = "Europe/Madrid"
}
