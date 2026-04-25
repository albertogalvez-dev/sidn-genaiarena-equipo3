# infra/

This directory owns all Terraform for the SIDN GenAI Arena project.

- `modules/` — reusable, variable-driven GCP resource modules (gcs, bigquery, iam, secret_manager, cloud_run, scheduler). Each module is independent and has no knowledge of a specific environment.
- `envs/` — environment compositions that wire modules together with concrete inputs. Start with `dev`; `staging` and `prod` can be added later by mirroring the `dev` layout without touching module code.

App code lives outside this directory. Infra changes and app changes are decoupled by design.

See the root [README.md](../README.md) for full architecture, bootstrap order, required APIs, and state migration notes.
