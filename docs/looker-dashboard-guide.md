# Looker Studio Dashboard Guide

## Goal

Provide a reproducible, handoff-ready playbook for teammates to build the weekly competitor benchmark dashboard in Looker Studio using the existing BigQuery marts.

This guide is intentionally operational. It focuses on what to click/configure, what KPIs to include, and how to validate that charts are correct.

## Scope

- In scope:
  - BigQuery connection setup in Looker Studio
  - Dashboard page structure
  - KPI definitions and chart mapping
  - QA checklist and signoff criteria
  - PM-agent handover prompt
- Out of scope:
  - Terraform (Looker Studio dashboard artifacts are not Terraform-managed)
  - Frontend implementation
  - New data-model development (unless a KPI gap is discovered)

## Should Looker Use Only Transformed Data?

Looker Studio can technically connect to any BigQuery table/view you expose, including raw ingestion tables.

Recommended for this project:

1. Use marts (`${ENV}_marts`) for stakeholder-facing pages.
2. Use tool views (`${ENV}_tools`) only for QA and drill-down validation.
3. Avoid raw tables for primary pages because schemas are less stable and business logic is not finalized there.

## Data Sources

Readiness status (2026-04-16): synthetic raw loads and dbt marts were validated in dev, so these sources are ready to connect.

Primary source tables (already in project):

- `${PROJECT_ID}.${ENV}_marts.mrt_competitor_weekly_benchmark`
- `${PROJECT_ID}.${ENV}_marts.mrt_source_weekly_performance`
- `${PROJECT_ID}.${ENV}_marts.mrt_source_tool_weekly_volume`
- `${PROJECT_ID}.${ENV}_marts.mrt_paid_media_weekly_benchmark`
- `${PROJECT_ID}.${ENV}_marts.mrt_reputation_weekly_overview`
- `${PROJECT_ID}.${ENV}_marts.mrt_web_ai_weekly_overview`

Tool-first views (already in project):

- `${PROJECT_ID}.${ENV}_tools.tool_metricool_instagram`
- `${PROJECT_ID}.${ENV}_tools.tool_metricool_facebook`
- `${PROJECT_ID}.${ENV}_tools.tool_metricool_linkedin`
- `${PROJECT_ID}.${ENV}_tools.tool_apify_tiktok`
- `${PROJECT_ID}.${ENV}_tools.tool_apify_youtube`
- `${PROJECT_ID}.${ENV}_tools.tool_semrush_domain`
- `${PROJECT_ID}.${ENV}_tools.tool_brand24_newsapi`
- `${PROJECT_ID}.${ENV}_tools.tool_trafilatura_blog`
- `${PROJECT_ID}.${ENV}_tools.tool_google_ads_competitor`
- `${PROJECT_ID}.${ENV}_tools.tool_meta_ads_creatives`
- `${PROJECT_ID}.${ENV}_tools.tool_tiktok_ads_competitor`
- `${PROJECT_ID}.${ENV}_tools.tool_google_reviews`
- `${PROJECT_ID}.${ENV}_tools.tool_trustpilot_reviews`
- `${PROJECT_ID}.${ENV}_tools.tool_glassdoor_reviews`
- `${PROJECT_ID}.${ENV}_tools.tool_x_posts`
- `${PROJECT_ID}.${ENV}_tools.tool_web_page_changes`
- `${PROJECT_ID}.${ENV}_tools.tool_web_vitals`
- `${PROJECT_ID}.${ENV}_tools.tool_llm_visibility`

Placeholders to replace before setup:

- `${PROJECT_ID}` -> your real GCP project id
- `${ENV}` -> `dev` / `staging` / `prod`

## Manual Setup Steps (Looker Studio)

1. Open Looker Studio and click **Create** -> **Report**.
2. In **Add data to report**, choose the **BigQuery** connector.
3. Select project `${PROJECT_ID}`.
4. Add marts tables listed above as data sources.
5. Add tool-first views listed above as additional data sources (recommended for QA and tool drill-down pages).
6. Click **Add** for each selected table/view and then **Add to report**.
7. In each data source, set access mode deliberately:
   - **Owner's credentials**: easiest for shared team consumption.
   - **Viewer's credentials**: only if every viewer has direct BigQuery access.
8. Confirm date fields are typed as Date (`week_start`) and numeric fields are typed as Number.
9. Add report-level filters:
   - Date range control based on `week_start`.
   - Drop-down filter for `competitor_name`.
   - Drop-down filter for `industry`.
   - Drop-down filter for `source_type` where applicable.
10. Build pages using the chart blueprint below.
11. Run QA checklist before sharing.

### Quick GCP-to-Looker Verification Path

Use this when you want to verify data before or during dashboard edits:

1. In BigQuery Console, preview `mrt_competitor_weekly_benchmark` and one `tool_*` view.
2. Run a row-count SQL check in BigQuery for both marts and tool views.
3. In Looker Studio, use a temporary table chart per data source to confirm non-zero records.
4. Apply Date range and Competitor filters; verify all charts react consistently.

## Dashboard Page Blueprint

### Page 1: Weekly Overview

Purpose: executive snapshot for the current reporting week.

Charts:

- Scorecard: `total_activity_events` (sum)
- Scorecard: `avg_organic_traffic` (avg)
- Scorecard: `avg_organic_keywords` (avg)
- Time series: `total_activity_events` by `week_start`, breakdown by `competitor_name`
- Bar chart: `total_activity_events` by `competitor_name`

### Page 2: Competitor Deep Dive

Purpose: compare one competitor against peers with filters.

Charts:

- Table: competitor weekly metrics (`total_activity_events`, SEO metrics)
- Stacked bar: source contribution by competitor (`blog/news/instagram/tiktok/facebook/linkedin`)
- WoW delta table (calculated fields; see KPI catalog)

### Page 3: Source Performance

Purpose: identify which channels drive volume by industry and week.

Charts:

- Heatmap/table: `source_type` x `week_start` with `total_events`
- Bar chart: `avg_events_per_competitor` by `source_type`
- Filter controls: `industry`, `week_start`

### Page 4: SEO / KPI Trends

Purpose: track SEMrush-style trend movement.

Charts:

- Time series: `avg_organic_traffic` by competitor
- Time series: `avg_organic_keywords` by competitor
- Time series: `avg_adwords_keywords` by competitor
- Time series: `avg_organic_cost` by competitor

### Page 5: Tool Coverage QA (recommended)

Purpose: prove synthetic data matches expected tool-level structure before stakeholder review.

Charts:

- Table: rows by tool view (`tool_*`) with record counts
- Time series: tool activity by week where applicable
- Breakdown table: competitor coverage by tool
- Table: `mrt_source_tool_weekly_volume` with (`week_start`, `collector_tool`, `source_type`, `competitor_name`, `total_rows`)

## KPI Catalog (Initial)

| KPI | Source | Calculation | Grain | Validation |
|---|---|---|---|---|
| Total Activity Events | `mrt_competitor_weekly_benchmark` | `SUM(total_activity_events)` | competitor/week | Sum of source event columns equals total |
| Blog Events | `mrt_competitor_weekly_benchmark` | `SUM(blog_events)` | competitor/week | Non-negative integer |
| News Events | `mrt_competitor_weekly_benchmark` | `SUM(news_events)` | competitor/week | Non-negative integer |
| Instagram Events | `mrt_competitor_weekly_benchmark` | `SUM(instagram_events)` | competitor/week | Non-negative integer |
| TikTok Events | `mrt_competitor_weekly_benchmark` | `SUM(tiktok_events)` | competitor/week | Non-negative integer |
| Facebook Events | `mrt_competitor_weekly_benchmark` | `SUM(facebook_events)` | competitor/week | Non-negative integer |
| LinkedIn Events | `mrt_competitor_weekly_benchmark` | `SUM(linkedin_events)` | competitor/week | Non-negative integer |
| Avg Organic Traffic | `mrt_competitor_weekly_benchmark` | `AVG(avg_organic_traffic)` | competitor/week | Numeric, trend plausible over time |
| Avg Organic Keywords | `mrt_competitor_weekly_benchmark` | `AVG(avg_organic_keywords)` | competitor/week | Numeric, trend plausible over time |
| Avg Adwords Keywords | `mrt_competitor_weekly_benchmark` | `AVG(avg_adwords_keywords)` | competitor/week | Numeric, trend plausible over time |
| Avg Organic Cost | `mrt_competitor_weekly_benchmark` | `AVG(avg_organic_cost)` | competitor/week | Numeric, trend plausible over time |

## Calculated Fields (Looker Studio)

### Week-over-week delta (generic)

For each KPI X:

- `X_wow_delta = X - LAG(X)`
- `X_wow_pct = SAFE_DIVIDE(X - LAG(X), LAG(X))`

If LAG is unavailable for a chart type, use blended data on `week_start` with `week_start - 7 days` join equivalent.

## QA Checklist

Before sharing dashboard links, verify all items:

1. Filters work across all charts (date, competitor, industry).
2. KPI totals match direct BigQuery query results for sampled weeks.
3. No chart shows null errors or type mismatch.
4. WoW deltas are zero/blank for first available week (expected behavior).
5. Page load time is acceptable (<5s for default filter state).
6. Access control is set to team-only viewers/editors as intended.
7. Data freshness card shows latest `week_start` currently loaded.
8. Tool-first views (`${ENV}_tools`) show non-zero row counts for expected tools.

## Known Placeholders And What To Replace

Replace these when moving from dry setup to real reporting:

- `${PROJECT_ID}` -> real project id
- `${ENV}` -> target environment (`dev`, `staging`, `prod`)
- Team ownership fields in PM checklist (assignee names)
- Reporting refresh cadence if business changes from weekly baseline

No SQL/model code changes are required if marts already contain required fields.
If a KPI is missing, log it as a data gap and route it to dbt backlog.

## Next Steps After Initial Looker Build

1. Create one canonical report in `dev` wired to marts + tool views.
2. Lock metric naming and chart defaults with team sign-off.
3. Duplicate report for staging/prod only after data contracts are stable.
4. Add a recurring QA check (weekly) that validates BigQuery row counts before dashboard review.

## PM-Agent Handover Prompt (Copy/Paste)

You are the dashboard project manager for SIDN GenAI Arena.
Goal: execute Looker Studio dashboard rollout using docs/looker-dashboard-guide.md.

Deliverables:
1. Implementation plan with owners and target dates.
2. KPI implementation matrix (kpi, source field, formula, chart, validation).
3. Page-by-page build tracker (Overview, Competitor Deep Dive, Source Performance, SEO Trends).
4. QA execution report with pass/fail per checklist item.
5. Risks/blockers and mitigation actions.

Constraints:
- Keep setup reproducible for new teammates.
- Use marts fields only unless a KPI gap is explicitly logged.
- Mark every assumption as confirmed or pending.

Output format:
- Action plan table
- KPI matrix table
- QA checklist status
- Open questions
- Go-live recommendation (Ready / Not Ready)

## Definition of Done For Dashboard Workstream

- All required pages built and reviewed.
- KPI values validated against BigQuery samples.
- QA checklist completed with evidence.
- Dashboard link shared with team and ownership assigned.
