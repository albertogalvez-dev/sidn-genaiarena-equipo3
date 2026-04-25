# dbt Workflow Audit (Raw -> Staging -> Tools -> Marts -> Looker)

## Goal

Provide an implementation-level audit of the current dbt flow to ensure synthetic records can be swapped with real API records without breaking dashboard delivery.

## Pipeline Layers

1. Raw (`dev_raw_competitor_data`)
- Ingestion lands one table per source type.
- Source declarations are defined in `transform/models/staging/sources.yml`.

2. Staging (`dev_staging_staging`)
- One `stg_*` model per raw source applies typing and a normalized core contract.
- Current staging models:
  - `stg_blog`
  - `stg_newsapi_query`
  - `stg_apify_instagram_handle`
  - `stg_apify_tiktok_handle`
  - `stg_apify_facebook_handle`
  - `stg_apify_linkedin_handle`
  - `stg_apify_youtube_channel`
  - `stg_semrush_domain`
  - `stg_google_ads_competitor_daily`
  - `stg_meta_ads_creatives_daily`
  - `stg_tiktok_ads_competitor_daily`
  - `stg_google_reviews_events`
  - `stg_trustpilot_reviews_events`
  - `stg_glassdoor_reviews_events`
  - `stg_x_posts_daily`
  - `stg_web_page_change_events`
  - `stg_web_vitals_daily`
  - `stg_llm_visibility_events`

3. Tools (`dev_staging_tools`)
- `tool_*` models expose tool-first views for parity QA and drill-down.
- These are useful for validating raw payload realism before aggregations.

4. Marts (`dev_staging_marts`)
- `mrt_competitor_weekly_benchmark`: executive weekly KPI table.
- `mrt_source_weekly_performance`: source-level weekly performance table.
- `mrt_source_tool_weekly_volume`: tool + source weekly lineage and volume table.
- `mrt_paid_media_weekly_benchmark`: paid media performance overview.
- `mrt_reputation_weekly_overview`: reviews and reputation trend overview.
- `mrt_web_ai_weekly_overview`: web health and LLM visibility overview.

## Synthetic Payload Expansion Audit

Synthetic generator now emits richer, API-like fields while preserving existing core fields consumed by staging and marts.

Expanded payload source: `ingestion/pipeline/synthetic_seed.py`

Coverage added:

1. Blog / Trafilatura-like
- IDs, canonical URLs, language, word count, reading time, tags, extraction timestamps, sentiment.

2. News / Brand24-like
- Article IDs, author/source metadata, language/country/domain, image/content fields, reach and sentiment signals.

3. Instagram / Metricool-like
- Post/account IDs, media type, impressions/reach/saves/shares/interactions, engagement rate, clicks, video views, hashtags.

4. TikTok / Apify-like
- Video/author IDs, duration, play/digg/comment/share counters, collect count, music ID, engagement rate, hashtags.

5. Facebook / Metricool-like
- Post/page IDs, reactions/comments/impressions/reach/clicks, engagement, video views, spend.

6. LinkedIn / Metricool-like
- Post/organization IDs, title/description, shares/impressions/unique impressions, engagement, clicks, video views.

7. YouTube / Apify-like
- Video/channel IDs and title, duration, watch time, subscribers gained, published timestamp, favorites.

8. SEMrush-like
- Market database/device, traffic cost, backlinks, referring domains, avg position, branded vs non-branded split, SERP features count.

Regression tests for these expanded fields are in:
- `tests/ingestion/test_synthetic_seed.py`

## Looker Data Source Policy

Looker Studio can query any accessible table/view (raw, staging, tools, marts).

Recommended policy for this project:

1. Primary dashboard pages should use marts only.
2. QA/debug pages can use tools views.
3. Raw tables should generally be avoided for stakeholder pages because schemas are less stable and harder to govern.

## Swap-to-Real Readiness

This setup is designed so that replacing synthetic with real connector/API loads should not require dashboard model rewrites, provided source_type contracts remain stable.

## Verification Notes

Verification is complete for the current synthetic dev workflow.

- Synthetic load recovery completed and all expected raw source tables were present with non-zero rows.
- `dbt run --select staging tools marts --profiles-dir .` completed successfully.
- Latest run summary: `PASS=42`, `WARN=0`, `ERROR=0`, `SKIP=0`.

Recommended recurring validation command set:

```bash
cd transform
dbt run --select staging tools marts --profiles-dir .
dbt test --select staging marts --profiles-dir .
```
