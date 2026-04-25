output "secret_ids" {
  description = "Created secret IDs keyed by secret name."
  value       = { for k, v in google_secret_manager_secret.this : k => v.secret_id }
}

output "secret_names" {
  description = "Created secret resource names keyed by secret name."
  value       = { for k, v in google_secret_manager_secret.this : k => v.name }
}
