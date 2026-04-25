output "bucket_name" {
  description = "Created bucket name."
  value       = google_storage_bucket.this.name
}

output "bucket_url" {
  description = "Bucket URL in gs:// format."
  value       = "gs://${google_storage_bucket.this.name}"
}

output "bucket_self_link" {
  description = "Bucket self link."
  value       = google_storage_bucket.this.self_link
}
