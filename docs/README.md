# Project Phases

This folder tracks delivery by phase so teammates can quickly resume work.

## Phase Documents

- [Phase 1 - Terraform Scaffold Complete](./phase-1.md)
- [Phase 2 - Ingestion + Transformations](./phase-2.md)
- [Phase 3 - Agent + Dashboard + Vector](./phase-3.md)
- Phase 4 - Staging/Prod + CD Hardening (optional later; to be created)
- [GCP Pipeline Runbook](./gcp-pipeline-runbook.md)
- [Source/Tool Parity Audit and Isolation Guide](./source-tool-parity-audit.md)
- [dbt Workflow Audit (Raw to Looker)](./dbt-workflow-audit.md)

> Note: Phases 1-3 are the functional core for the hackathon demo.
> Phase 4 is optional and can be added later for production-grade hardening.

## Current Status

- Completed: Phase 1, Phase 2
- In Progress: Phase 3 (agent runtime hardening + manual dashboard implementation)
- Verified: Synthetic raw loads and dbt `staging/tools/marts` run succeeded in dev (`PASS=42`, `ERROR=0`)
- Next: Team dashboard build in Looker Studio using `docs/looker-dashboard-guide.md`; then optional Phase 4 planning
