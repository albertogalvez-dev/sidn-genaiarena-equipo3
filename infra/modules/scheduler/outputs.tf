output "job_name" {
  description = "Cloud Scheduler job name."
  value       = google_cloud_scheduler_job.this.name
}

output "job_state" {
  description = "Cloud Scheduler job state."
  value       = google_cloud_scheduler_job.this.state
}
