locals {
  sa_account_ids = {
    for k, _ in var.service_accounts :
    k => substr(replace(lower("${var.prefix}-${k}"), "/[^a-z0-9-]/", "-"), 0, 30)
  }

  project_role_members = {
    for item in flatten([
      for sa_key, roles in var.project_role_bindings : [
        for role in roles : {
          key    = "${sa_key}|${role}"
          sa_key = sa_key
          role   = role
        }
      ]
    ]) : item.key => item
  }
}

resource "google_service_account" "this" {
  for_each = var.service_accounts

  project      = var.project_id
  account_id   = local.sa_account_ids[each.key]
  display_name = each.value.display_name
  description  = try(each.value.description, null)
}

resource "google_project_iam_member" "sa_roles" {
  for_each = local.project_role_members

  project = var.project_id
  role    = each.value.role
  member  = "serviceAccount:${google_service_account.this[each.value.sa_key].email}"
}
