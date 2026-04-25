locals {
  # ---------------------------------------------------------------------------
  # Canonical resource name prefix
  # Pattern: <prefix>-<environment>  e.g. "sidn-dev"
  # All module resources should use this as their name root.
  # ---------------------------------------------------------------------------
  name_prefix = "${var.prefix}-${var.environment}"

  # ---------------------------------------------------------------------------
  # Common labels applied to every resource.
  # Caller-supplied labels in var.labels override these if keys collide.
  # ---------------------------------------------------------------------------
  common_labels = merge(
    {
      environment = var.environment
      team        = var.team
      managed_by  = "terraform"
      project     = var.prefix
    },
    var.labels,
  )

  # ---------------------------------------------------------------------------
  # BigQuery location
  # Defaults to var.bq_location (europe-southwest1 / Madrid).
  # Note: if a required BigQuery Feature or downstream Vertex AI capability is
  # unavailable in Madrid, change var.bq_location to "europe-west1".
  # This decision affects dataset placement permanently; plan before apply.
  # ---------------------------------------------------------------------------
  bq_location = var.bq_location

  # ---------------------------------------------------------------------------
  # Canonical BigQuery dataset IDs
  # Prefixed with environment so dev/staging/prod can coexist in one project
  # during early development. Remove prefix once projects are fully separated.
  # ---------------------------------------------------------------------------
  bq_datasets = {
    raw     = "${var.environment}_${var.bq_dataset_raw}"
    staging = "${var.environment}_${var.bq_dataset_staging}"
    marts   = "${var.environment}_${var.bq_dataset_marts}"
    vector  = "${var.environment}_${var.bq_dataset_vector_embeddings}"
  }
}
