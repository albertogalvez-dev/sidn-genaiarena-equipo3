variable "project_id" {
  description = "GCP project ID where the bucket will be created."
  type        = string
}

variable "name" {
  description = "Globally unique bucket name."
  type        = string
}

variable "location" {
  description = "Bucket location/region (for example: europe-southwest1)."
  type        = string
}

variable "labels" {
  description = "Resource labels applied to the bucket."
  type        = map(string)
  default     = {}
}

variable "storage_class" {
  description = "GCS storage class."
  type        = string
  default     = "STANDARD"
}

variable "uniform_bucket_level_access" {
  description = "Enables uniform bucket-level access."
  type        = bool
  default     = true
}

variable "force_destroy" {
  description = "When true, allows Terraform to delete the bucket even if it contains objects."
  type        = bool
  default     = false
}

variable "versioning_enabled" {
  description = "Enables object versioning."
  type        = bool
  default     = false
}
