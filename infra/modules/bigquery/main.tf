resource "google_bigquery_dataset" "this" {
  for_each = var.datasets

  project    = var.project_id
  dataset_id = each.key
  location   = var.location

  description                     = try(each.value.description, null)
  default_table_expiration_ms     = try(each.value.default_table_expiration_ms, null)
  default_partition_expiration_ms = try(each.value.default_partition_expiration_ms, null)

  delete_contents_on_destroy = var.delete_contents_on_destroy
  labels                     = merge(var.labels, try(each.value.labels, {}))
}
