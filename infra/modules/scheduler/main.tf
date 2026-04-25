resource "google_cloud_scheduler_job" "this" {
  project          = var.project_id
  name             = var.name
  region           = var.region
  schedule         = var.schedule
  time_zone        = var.time_zone
  attempt_deadline = var.attempt_deadline
  paused           = var.paused

  http_target {
    uri         = var.uri
    http_method = var.http_method
    headers     = var.headers
    body        = var.body == null ? null : base64encode(var.body)

    dynamic "oidc_token" {
      for_each = var.oauth_service_account_email == null && var.oidc_service_account_email != null ? [1] : []
      content {
        service_account_email = var.oidc_service_account_email
        audience              = coalesce(var.oidc_audience, var.uri)
      }
    }

    dynamic "oauth_token" {
      for_each = var.oauth_service_account_email != null ? [1] : []
      content {
        service_account_email = var.oauth_service_account_email
        scope                 = var.oauth_token_scope
      }
    }
  }
}
