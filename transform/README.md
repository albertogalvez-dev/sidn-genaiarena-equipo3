# dbt-core Transform Layer

This folder contains the dbt-core project that transforms raw ingestion tables
into analytics-ready staging and marts models.

## Why this exists

The ingestion layer writes source-shaped raw tables (blog, newsapi, social, etc.)
that are intentionally close to each source API/scraper payload.

dbt-core provides a consistent semantic layer so downstream users do not need to
handle per-source quirks in dashboards or agent queries.

## Project layout

- `dbt_project.yml`: dbt project config and model defaults.
- `profiles.yml.example`: template for local BigQuery profile configuration.
- `packages.yml`: dbt package dependencies.
- `models/staging/`: source-aligned cleaning and type standardization models.
- `models/tools/`: tool-first parity and drill-down views.
- `models/marts/`: business-facing weekly benchmark aggregations.

## Local usage (dbt-core)

Use these commands from the repository root for reproducible runs.

1. Install dbt dependencies:

```bash
.venv/Scripts/python.exe -m pip install -r transform/requirements.txt
```

2. Create local dbt profile file from template:

```bash
cp transform/profiles.yml.example transform/profiles.yml
```

3. Update `project` (and auth method if needed) in `transform/profiles.yml`.

4. Install dbt packages:

```bash
cd transform
../.venv/Scripts/dbt deps --profiles-dir .
```

5. Validate graph and configuration:

```bash
../.venv/Scripts/dbt debug --profiles-dir .
../.venv/Scripts/dbt parse --profiles-dir .
```

6. Build everything (run models + tests):

```bash
../.venv/Scripts/dbt build --profiles-dir .
```

Current day-to-day command (used in this project for the analytics path):

```bash
../.venv/Scripts/dbt run --select staging tools marts --profiles-dir .
../.venv/Scripts/dbt test --select staging marts --profiles-dir .
```

7. Common targeted commands:

```bash
# Only staging layer
../.venv/Scripts/dbt run --select staging --profiles-dir .

# Only marts layer
../.venv/Scripts/dbt run --select marts --profiles-dir .

# Run tests only
../.venv/Scripts/dbt test --profiles-dir .
```

8. Optional cleanup:

```bash
../.venv/Scripts/dbt clean --profiles-dir .
```

## Automation on GCP

Yes, transformations can be automated on GCP.

- Recommended baseline for this project:
   1. Build a small `dbt-core` container (transform runner).
   2. Execute `dbt build` in Cloud Run.
   3. Trigger it with Cloud Scheduler after ingestion completes.

- BigQuery Scheduled Queries can automate plain SQL, but they do not replace
   dbt features such as model dependency graph, tests, and package macros.

- When to add an orchestrator:
   Add one only if you need complex multi-step dependencies, richer retries,
   backfills, and cross-service branching. For now, Scheduler + Cloud Run is
   typically sufficient.

## Scaling guidance

- New source type:
  1. Add connector and raw table in ingestion.
  2. Add source table entry to `models/staging/sources.yml`.
  3. Add one new `stg_<source>.sql` model.
- New KPI:
  1. Add logic in `models/marts/`.
  2. Add tests/docs in marts schema YAML.
- New environment:
  1. Add new dbt target in profile outputs.
  2. Keep model SQL unchanged when dataset naming convention is preserved.
