variable "project_id" {
  description = "GCP project ID for the Cloud Run service."
  type        = string
}

variable "name" {
  description = "Cloud Run service name."
  type        = string
}

variable "location" {
  description = "Cloud Run region (for example: europe-southwest1)."
  type        = string
}

variable "image" {
  description = "Container image URI for the service."
  type        = string
}

variable "labels" {
  description = "Labels applied to the service."
  type        = map(string)
  default     = {}
}

variable "service_account_email" {
  description = "Service account email for the running container."
  type        = string
  default     = null
}

variable "env_vars" {
  description = "Plaintext environment variables passed to the container."
  type        = map(string)
  default     = {}
}

variable "secret_env" {
  description = "Secret-based environment variables keyed by env var name."
  type = map(object({
    secret  = string
    version = optional(string, "latest")
  }))
  default = {}
}

variable "ingress" {
  description = "Ingress setting for Cloud Run v2 service."
  type        = string
  default     = "INGRESS_TRAFFIC_ALL"
}

variable "min_instance_count" {
  description = "Minimum instance count for Cloud Run service."
  type        = number
  default     = 0
}

variable "max_instance_count" {
  description = "Maximum instance count for Cloud Run service."
  type        = number
  default     = 1
}

variable "allow_unauthenticated" {
  description = "When true, grants allUsers the Cloud Run invoker role."
  type        = bool
  default     = true
}
