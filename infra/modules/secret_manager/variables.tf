variable "project_id" {
  description = "GCP project ID where secrets are created."
  type        = string
}

variable "labels" {
  description = "Labels applied to every secret."
  type        = map(string)
  default     = {}
}

variable "secret_names" {
  description = "Secret IDs to create as placeholders."
  type        = list(string)
  default     = []
}

variable "secret_accessors" {
  description = "Optional accessor members per secret (for example serviceAccount:sa@project.iam.gserviceaccount.com)."
  type        = map(list(string))
  default     = {}
}
