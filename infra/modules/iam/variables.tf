variable "project_id" {
  description = "GCP project ID where service accounts and IAM bindings are managed."
  type        = string
}

variable "prefix" {
  description = "Name prefix used to derive service account IDs."
  type        = string
}

variable "labels" {
  description = "Labels to apply to service accounts."
  type        = map(string)
  default     = {}
}

variable "service_accounts" {
  description = "Service account definitions keyed by logical name."
  type = map(object({
    display_name = string
    description  = optional(string, "")
  }))
}

variable "project_role_bindings" {
  description = "Project IAM roles keyed by service account key."
  type        = map(list(string))
  default     = {}
}
