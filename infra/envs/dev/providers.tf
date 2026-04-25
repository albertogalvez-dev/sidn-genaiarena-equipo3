# =============================================================================
# providers.tf — Terraform core config, provider pinning, and backend strategy
#
# QUICK ORIENTATION FOR TEAMMATES:
#   1. This file declares the Terraform and provider versions for the dev env.
#   2. Local state is active by default (no backend block = local).
#   3. When ready to migrate to GCS remote state, follow the steps in the
#      "MIGRATING TO GCS BACKEND" comment block below.
# =============================================================================

terraform {
  # ---------------------------------------------------------------------------
  # Terraform CLI version constraint.
  # Pinned to ~> 1.14, meaning >=1.14.0, <2.0.0.
  # Current verified version: 1.14.8 (checked 2026-04-02).
  # To upgrade: update this constraint, run `terraform init -upgrade`.
  # ---------------------------------------------------------------------------
  required_version = "~> 1.14"

  required_providers {
    google = {
      source = "hashicorp/google"
      # -----------------------------------------------------------------------
      # Pinned to ~> 7.26, meaning >=7.26.0, <8.0.0.
      # Current verified version: 7.26.0 (checked 2026-04-02).
      # To upgrade to the next minor/patch: run `terraform init -upgrade`.
      # To upgrade to v8 when it releases: update this constraint intentionally
      # and review the upgrade guide at:
      #   https://registry.terraform.io/providers/hashicorp/google/latest/docs/guides/version_X_upgrade
      # -----------------------------------------------------------------------
      version = "~> 7.26"
    }
    google-beta = {
      source = "hashicorp/google-beta"
      # Keep in sync with the google provider version above.
      # google-beta is required for some Vertex AI and preview GCP features.
      version = "~> 7.26"
    }
  }

  # ---------------------------------------------------------------------------
  # BACKEND — LOCAL STATE (active)
  # No backend block = Terraform uses local state by default.
  # State file will be written to: infra/envs/dev/terraform.tfstate
  # DO NOT commit terraform.tfstate or terraform.tfstate.backup to git.
  # Make sure .gitignore at repo root covers *.tfstate and *.tfstate.backup.
  # ---------------------------------------------------------------------------

  # ---------------------------------------------------------------------------
  # MIGRATING TO GCS BACKEND (do this once a real GCP project & bucket exist)
  #
  # Step 1 — Create the GCS bucket for state (do this manually or via a
  #           bootstrap script BEFORE running terraform init here):
  #             gcloud storage buckets create gs://YOUR-TFSTATE-BUCKET \
  #               --project=YOUR-PROJECT-ID \
  #               --location=europe-southwest1 \
  #               --uniform-bucket-level-access
  #
  # Step 2 — Uncomment the backend block below and fill in your values:
  #
  # backend "gcs" {
  #   bucket = "YOUR-TFSTATE-BUCKET"   # e.g. "sidn-tfstate-dev"
  #   prefix = "terraform/dev"         # keeps envs isolated within one bucket
  # }
  #
  # Step 3 — Run: terraform init
  #   Terraform will detect the backend change and ask if you want to copy
  #   existing local state to GCS. Answer "yes".
  #
  # Step 4 — Verify: terraform state list should show the same resources.
  #
  # Step 5 — Delete the local terraform.tfstate file once migration is confirmed.
  #
  # NOTE: backend blocks do NOT support interpolation (no var.* references).
  #       Values must be literals or passed via -backend-config flags:
  #         terraform init -backend-config="bucket=sidn-tfstate-dev"
  # ---------------------------------------------------------------------------
}

# =============================================================================
# Google provider
# project and region are driven by variables declared in variables.tf.
# Both values must be supplied (no provider-level defaults are hardcoded here).
# =============================================================================

provider "google" {
  project = var.project_id
  region  = var.region
}

# google-beta mirrors the google provider config.
# Use this provider alias in resource blocks that require beta API features
# by adding: provider = google-beta
provider "google-beta" {
  project = var.project_id
  region  = var.region
}
