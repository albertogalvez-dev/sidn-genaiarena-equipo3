variable "project_id" {
  description = "GCP project ID for the dev environment."
  type        = string
}

variable "region" {
  description = "Default region for regional resources."
  type        = string
  default     = "europe-southwest1"
}

variable "environment" {
  description = "Environment name."
  type        = string
  default     = "dev"
}

variable "prefix" {
  description = "Short project prefix used in names and labels."
  type        = string
  default     = "sidn"
}

variable "team" {
  description = "Team label value."
  type        = string
  default     = "equipo3"
}

variable "labels" {
  description = "Additional labels merged with defaults."
  type        = map(string)
  default     = {}
}

variable "bucket_name" {
  description = "Optional full bucket name override. Leave null to auto-generate from prefix/environment/project."
  type        = string
  default     = null
}

variable "bucket_location" {
  description = "GCS bucket location."
  type        = string
  default     = "europe-southwest1"
}

variable "bucket_storage_class" {
  description = "GCS storage class for landing/raw files."
  type        = string
  default     = "STANDARD"
}

variable "bucket_force_destroy" {
  description = "Allow deleting non-empty bucket in dev."
  type        = bool
  default     = false
}

variable "bucket_versioning_enabled" {
  description = "Enable object versioning on the landing bucket."
  type        = bool
  default     = false
}

variable "bq_location" {
  description = "BigQuery location. Keep europe-southwest1 unless a required capability is unavailable there."
  type        = string
  default     = "europe-southwest1"
}

variable "bq_delete_contents_on_destroy" {
  description = "Allow deleting non-empty datasets in dev."
  type        = bool
  default     = false
}

variable "bq_dataset_raw" {
  description = "Raw competitor dataset ID suffix."
  type        = string
  default     = "raw_competitor_data"
}

variable "bq_dataset_staging" {
  description = "Staging dataset ID suffix."
  type        = string
  default     = "staging"
}

variable "bq_dataset_marts" {
  description = "Marts dataset ID suffix."
  type        = string
  default     = "marts"
}

variable "bq_dataset_vector_embeddings" {
  description = "Vector embedding dataset ID suffix."
  type        = string
  default     = "vector_embeddings"
}

variable "service_accounts" {
  description = "Service accounts to create for separated responsibilities."
  type = map(object({
    display_name = string
    description  = optional(string, "")
  }))
  default = {
    ingestion = {
      display_name = "Ingestion runtime SA"
      description  = "Runs ingestion workloads (API/scraping to GCS/BQ)."
    }
    transform = {
      display_name = "Transform runtime SA"
      description  = "Runs dbt-core and transformation jobs."
    }
    agent = {
      display_name = "Insights agent SA"
      description  = "Runs LLM/chatbot services over curated data."
    }
    scheduler = {
      display_name = "Scheduler invoker SA"
      description  = "Used by Cloud Scheduler to execute Cloud Run Jobs via OAuth."
    }
  }
}

variable "project_role_bindings" {
  description = "Least-privilege project roles per service account key."
  type        = map(list(string))
  default = {
    ingestion = [
      "roles/storage.objectAdmin",
      "roles/bigquery.dataEditor",
      "roles/bigquery.jobUser"
    ]
    transform = [
      "roles/bigquery.dataEditor",
      "roles/bigquery.jobUser"
    ]
    agent = [
      "roles/bigquery.dataViewer",
      "roles/bigquery.jobUser",
      "roles/aiplatform.user"
    ]
    scheduler = [
      "roles/run.invoker",
      "roles/run.developer"
    ]
  }
}

variable "secret_names" {
  description = "Secret placeholder IDs for external sources and APIs."
  type        = list(string)
  default     = []
}

variable "cloud_run_name" {
  description = "Cloud Run job name suffix for ingestion runtime."
  type        = string
  default     = "pipeline-runner"
}

variable "cloud_run_image" {
  description = "Container image URI for Cloud Run ingestion job."
  type        = string
  default     = "europe-docker.pkg.dev/cloudrun/container/hello"
}

variable "cloud_run_allow_unauthenticated" {
  description = "Legacy service flag kept for compatibility; unused by ingestion job."
  type        = bool
  default     = false
}

variable "cloud_run_env_vars" {
  description = "Plain env vars injected into Cloud Run."
  type        = map(string)
  default     = {}
}

variable "cloud_run_secret_env" {
  description = "Secret env vars injected into Cloud Run."
  type = map(object({
    secret  = string
    version = optional(string, "latest")
  }))
  default = {}
}

variable "agent_cloud_run_name" {
  description = "Cloud Run service name suffix for the strategic agent API."
  type        = string
  default     = "strategic-agent"
}

variable "agent_cloud_run_image" {
  description = "Container image URI for the strategic agent Cloud Run service. Replace with Artifact Registry image once credentials are available."
  type        = string
  default     = "europe-docker.pkg.dev/cloudrun/container/hello"
}

variable "agent_cloud_run_allow_unauthenticated" {
  description = "Whether the strategic agent service allows unauthenticated HTTP access."
  type        = bool
  default     = false
}

variable "agent_cloud_run_env_vars" {
  description = "Plain env vars injected into the strategic agent Cloud Run service."
  type        = map(string)
  default     = {}
}

variable "agent_cloud_run_secret_env" {
  description = "Secret env vars injected into the strategic agent Cloud Run service."
  type = map(object({
    secret  = string
    version = optional(string, "latest")
  }))
  default = {}
}

variable "agent_vertex_generative_model" {
  description = "Default Vertex generative model consumed by agent runtime. Override in tfvars when your org mandates another model."
  type        = string
  default     = "gemini-1.5-pro"
}

variable "agent_max_evidence_rows" {
  description = "Default evidence row cap used by the agent API when request payload does not provide a limit."
  type        = number
  default     = 10
}

variable "scheduler_job_name" {
  description = "Cloud Scheduler job name."
  type        = string
  default     = "weekly-market-benchmark"
}

variable "scheduler_region" {
  description = "Cloud Scheduler region. Use europe-west1 fallback when service is unavailable in europe-southwest1."
  type        = string
  default     = "europe-west1"
}

variable "scheduler_cron" {
  description = "Weekly cron schedule (UTC)."
  type        = string
  default     = "0 3 * * 1"
}

variable "scheduler_timezone" {
  description = "Timezone used by Cloud Scheduler."
  type        = string
  default     = "Europe/Madrid"
}

variable "scheduler_http_method" {
  description = "HTTP method used by scheduler when calling Cloud Run."
  type        = string
  default     = "POST"
}

variable "scheduler_payload" {
  description = "Optional JSON payload sent by scheduler."
  type        = string
  default     = null
}

variable "vertex_region" {
  description = "Future Vertex AI region placeholder."
  type        = string
  default     = "europe-southwest1"
}

variable "enable_vertex_placeholders" {
  description = "Enables Vertex-aware runtime env vars on the Cloud Run service. Set true now that the Vertex AI API is managed in main.tf (Phase 3 Step 1)."
  type        = bool
  default     = true
}

variable "enable_vector_placeholders" {
  description = "Feature flag for vector-search runtime placeholders only (no vector resources created)."
  type        = bool
  default     = true
}

variable "vector_store_backend" {
  description = "Logical vector storage backend hint for the runtime (for example: bigquery, alloydb, external)."
  type        = string
  default     = "bigquery"
}

variable "vector_embedding_model" {
  description = "Placeholder embedding model identifier consumed by future ingestion/agent code."
  type        = string
  default     = "text-embedding-005"
}

variable "vector_chunk_size" {
  description = "Placeholder chunk size for future embedding pipelines."
  type        = number
  default     = 1024
}

variable "vector_chunk_overlap" {
  description = "Placeholder chunk overlap for future embedding pipelines."
  type        = number
  default     = 128
}

variable "report_comparison_window_weeks" {
  description = "How many prior weekly windows future report logic should compare against."
  type        = number
  default     = 1
}

variable "external_source_configs" {
  description = "Generic external source placeholders keyed by source id (api, scraping, social, kpi feeds)."
  type = map(object({
    kind    = optional(string, "api")
    enabled = optional(bool, true)
    owner   = optional(string, "data-team")
    notes   = optional(string, "")
  }))
  default = {}
}
