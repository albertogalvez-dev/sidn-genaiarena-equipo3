output "service_account_emails" {
  description = "Service account emails keyed by logical name."
  value       = { for k, v in google_service_account.this : k => v.email }
}

output "service_account_names" {
  description = "Service account resource names keyed by logical name."
  value       = { for k, v in google_service_account.this : k => v.name }
}
