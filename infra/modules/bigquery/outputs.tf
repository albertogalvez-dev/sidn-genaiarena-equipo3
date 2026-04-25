output "dataset_ids" {
  description = "Created dataset IDs keyed by input key."
  value       = { for k, v in google_bigquery_dataset.this : k => v.dataset_id }
}

output "dataset_self_links" {
  description = "Dataset self links keyed by input key."
  value       = { for k, v in google_bigquery_dataset.this : k => v.self_link }
}
