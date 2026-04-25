variable "project_id" {
  description = "GCP project ID where the scheduler job is created."
  type        = string
}

variable "name" {
  description = "Cloud Scheduler job name."
  type        = string
}

variable "region" {
  description = "Cloud Scheduler region (for example: europe-southwest1)."
  type        = string
}

variable "schedule" {
  description = "Cron expression (UTC unless a timezone is set)."
  type        = string
}

variable "time_zone" {
  description = "IANA timezone used by Cloud Scheduler."
  type        = string
}

variable "uri" {
  description = "HTTP target URI to invoke."
  type        = string
}

variable "oidc_service_account_email" {
  description = "Service account email used by Scheduler OIDC token."
  type        = string
  default     = null
}

variable "oidc_audience" {
  description = "Optional OIDC audience. Defaults to URI when null."
  type        = string
  default     = null
}

variable "oauth_service_account_email" {
  description = "Service account email used by Scheduler OAuth token (for Google APIs)."
  type        = string
  default     = null
}

variable "oauth_token_scope" {
  description = "OAuth token scope used when oauth_service_account_email is set."
  type        = string
  default     = "https://www.googleapis.com/auth/cloud-platform"
}

variable "http_method" {
  description = "HTTP method used for the target request."
  type        = string
  default     = "POST"
}

variable "headers" {
  description = "HTTP headers for scheduler request."
  type        = map(string)
  default = {
    Content-Type = "application/json"
  }
}

variable "body" {
  description = "Optional request payload sent to the target."
  type        = string
  default     = null
}

variable "attempt_deadline" {
  description = "Maximum duration for a request attempt."
  type        = string
  default     = "320s"
}

variable "paused" {
  description = "Whether the scheduler job is paused."
  type        = bool
  default     = false
}
