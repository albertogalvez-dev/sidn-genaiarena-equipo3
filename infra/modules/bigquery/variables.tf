variable "project_id" {
  description = "GCP project ID for BigQuery datasets."
  type        = string
}

variable "location" {
  description = "BigQuery location (for example: europe-southwest1 or europe-west1)."
  type        = string
}

variable "labels" {
  description = "Base labels applied to all datasets."
  type        = map(string)
  default     = {}
}

variable "delete_contents_on_destroy" {
  description = "When true, allows Terraform to delete non-empty datasets."
  type        = bool
  default     = false
}

variable "datasets" {
  description = "Map of datasets to create, keyed by dataset_id."
  type = map(object({
    description                     = optional(string, "")
    default_table_expiration_ms     = optional(number)
    default_partition_expiration_ms = optional(number)
    labels                          = optional(map(string), {})
  }))
}
