output "name_prefix" {
  description = "Resolved naming prefix for the environment."
  value       = local.name_prefix
}

output "bucket_name" {
  description = "Landing bucket name."
  value       = module.gcs.bucket_name
}

output "bigquery_dataset_ids" {
  description = "Created BigQuery dataset IDs."
  value       = module.bigquery.dataset_ids
}

output "service_account_emails" {
  description = "Service account emails by responsibility key."
  value       = module.iam.service_account_emails
}

output "secret_ids" {
  description = "Secret Manager secret IDs."
  value       = module.secret_manager.secret_ids
}

output "cloud_run_job_name" {
  description = "Cloud Run ingestion job name."
  value       = google_cloud_run_v2_job.ingestion.name
}

output "cloud_run_job_run_uri" {
  description = "Cloud Run ingestion job run endpoint URI."
  value       = local.ingestion_job_run_uri
}

output "cloud_run_image" {
  description = "Configured Cloud Run container image URI."
  value       = var.cloud_run_image
}

output "agent_cloud_run_service_uri" {
  description = "Strategic agent Cloud Run endpoint URI."
  value       = module.cloud_run_agent.service_uri
}

output "agent_cloud_run_service_name" {
  description = "Strategic agent Cloud Run service name."
  value       = module.cloud_run_agent.service_name
}

output "agent_cloud_run_image" {
  description = "Configured strategic agent container image URI."
  value       = var.agent_cloud_run_image
}

output "raw_dataset_id" {
  description = "Resolved raw dataset ID consumed by ingestion runtime."
  value       = "${var.environment}_${var.bq_dataset_raw}"
}

output "scheduler_job_name" {
  description = "Cloud Scheduler job name."
  value       = module.scheduler.job_name
}

# Phase 3 — vector store outputs
output "vector_embeddings_dataset_id" {
  description = "Vector embeddings BigQuery dataset ID."
  value       = "${var.environment}_${var.bq_dataset_vector_embeddings}"
}

output "vector_embeddings_table_id" {
  description = "Fully qualified vector embeddings table ID (project.dataset.table)."
  value       = "${var.project_id}.${var.environment}_${var.bq_dataset_vector_embeddings}.embeddings"
}
