# Source/Tool Parity Audit and Isolation Guide

## Purpose

This document does three things:

1. Compares current synthetic outputs with real-world tool/API output contracts.
2. Shows exactly how to isolate data in BigQuery by source and by tool.
3. Maps those isolated datasets to downstream dbt models and Looker data sources.

## Scope Covered

### Active synthetic tools in this repo

- Trafilatura (blog extraction)
- Brand24-like (news enrichment shape)
- Metricool-like (Instagram/Facebook/LinkedIn post analytics shape)
- Apify (TikTok/YouTube scraping shape)
- SEMrush (domain KPI shape)
- Paid media simulators (Google Ads / Meta Ads / TikTok Ads)
- Reviews simulators (Google Reviews / Trustpilot / Glassdoor)
- Web and AI visibility simulators (X posts / Web changes / Web vitals / LLM visibility)

### Future API connectors scaffolded (not active yet)

- Facebook native API
- Instagram native API
- LinkedIn native API
- TikTok native API
- YouTube native API
- X native API

## Parity Comparison: Real-world vs Synthetic

## 1) Metricool-like

Real-world reference used:

- Metricool live swagger: `https://app.metricool.com/api/swagger.json`
- Endpoints: `/stats/instagram/posts`, `/stats/facebook/posts`, `/stats/linkedin/posts`, `/v2/analytics/posts/*`

Representative real fields from swagger:

- InstagramPost: `postId`, `publishedAt`, `url`, `content`, `likes`, `comments`, `shares`, `interactions`, `engagement`, `reach`, `impressions`, `views`, `hashtags`, `clicks`
- FacebookPost: `postId`, `created`, `link`, `text`, `shares`, `comments`, `reactions`, `impressions`, `clicks`, `engagement`, `videoViews`, `spend`
- LinkedinPost: `postId`, `created`, `url`, `description`, `title`, `likes`, `comments`, `shares`, `impressions`, `uniqueImpressions`, `engagement`, `videoViews`

Our synthetic columns (raw):

- Instagram table [dev raw instagram](../transform/models/staging/stg_apify_instagram_handle.sql): `handle`, `post_url`, `caption`, `likes`, `comments`, `posted_at`, plus standard metadata
- Facebook table [dev raw facebook](../transform/models/staging/stg_apify_facebook_handle.sql): `page`, `post_url`, `message`, `likes`, `shares`, `posted_at`, plus standard metadata
- LinkedIn table [dev raw linkedin](../transform/models/staging/stg_apify_linkedin_handle.sql): `company_slug`, `post_url`, `text`, `likes`, `comments`, `posted_at`, plus standard metadata

Parity status:

- Core benchmarking parity: good (URL/text/timestamp/engagement counts)
- Full API parity: partial (missing many reach/impressions/engagement-rate/reaction-breakdown fields)

## 2) Apify-like

Real-world contract basis in repo:

- [ingestion/connectors/instagram.py](../ingestion/connectors/instagram.py)
- [ingestion/connectors/facebook.py](../ingestion/connectors/facebook.py)
- [ingestion/connectors/linkedin.py](../ingestion/connectors/linkedin.py)
- [ingestion/connectors/tiktok.py](../ingestion/connectors/tiktok.py)
- [ingestion/connectors/youtube.py](../ingestion/connectors/youtube.py)

Expected operational shape from connector contracts:

- Instagram: `handle`, `post_url`, `caption`, `likes`, `comments`, `posted_at`
- Facebook: `page`, `post_url`, `message`, `likes`, `shares`, `posted_at`
- LinkedIn: `company_slug`, `post_url`, `text`, `likes`, `comments`, `posted_at`
- TikTok: `handle`, `video_url`, `description`, `likes`, `shares`, `views`, `posted_at`
- YouTube: `channel_id`, `video_url`, `title`, `description`, `views`, `likes`, `comments`, `posted_at`

Parity status:

- Current synthetic parity with this contract: strong
- Notes: this is connector-contract parity (not full actor raw dump parity)

## 3) SEMrush-like

Real-world contract basis in repo:

- [ingestion/connectors/semrush.py](../ingestion/connectors/semrush.py)

Expected shape:

- `domain`, `organic_keywords`, `organic_traffic`, `organic_cost`, `adwords_keywords`

Parity status:

- Current synthetic parity: strong for defined contract
- Missing full SEMrush report breadth by design (focused KPI slice)

## 4) Brand24-like and News

Real-world contract basis in repo:

- [ingestion/connectors/brand24.py](../ingestion/connectors/brand24.py) (future stub)
- [ingestion/connectors/news.py](../ingestion/connectors/news.py) (active news-shaped contract)

Expected news shape:

- `query`, `title`, `url`, `source_name`, `published_at`, `description`

Parity status:

- Current synthetic parity to active news contract: strong
- Brand24 native payload parity: future (connector currently placeholder)

## 5) Blog (Trafilatura)

Real-world contract basis in repo:

- [ingestion/connectors/blog.py](../ingestion/connectors/blog.py)

Expected shape:

- `url`, `title`, `body`, `published_at`, `author`

Parity status:

- Strong contract parity
- Uniqueness fix applied: synthetic blog `body` values are unique per post (no repeated body text)

## Future Native API Parity Status

Scaffolded-only connectors (not yet loaded):

- [ingestion/connectors/facebook_native.py](../ingestion/connectors/facebook_native.py)
- [ingestion/connectors/instagram_native.py](../ingestion/connectors/instagram_native.py)
- [ingestion/connectors/linkedin_native.py](../ingestion/connectors/linkedin_native.py)
- [ingestion/connectors/tiktok_native.py](../ingestion/connectors/tiktok_native.py)
- [ingestion/connectors/youtube_native.py](../ingestion/connectors/youtube_native.py)

Status:

- No real-vs-synthetic parity possible yet for native APIs because these connectors are placeholders and are not in active registry.

## BigQuery Isolation Playbook

## A) Isolate by source tables (raw)

```sql
select 'blog' as source_type, count(*) as rows from `sidn-test-ahmed.dev_raw_competitor_data.blog`
union all
select 'newsapi_query', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.newsapi_query`
union all
select 'apify_instagram_handle', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.apify_instagram_handle`
union all
select 'apify_tiktok_handle', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.apify_tiktok_handle`
union all
select 'apify_facebook_handle', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.apify_facebook_handle`
union all
select 'apify_linkedin_handle', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.apify_linkedin_handle`
union all
select 'apify_youtube_channel', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.apify_youtube_channel`
union all
select 'semrush_domain', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.semrush_domain`
union all
select 'google_ads_competitor_daily', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.google_ads_competitor_daily`
union all
select 'meta_ads_creatives_daily', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.meta_ads_creatives_daily`
union all
select 'tiktok_ads_competitor_daily', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.tiktok_ads_competitor_daily`
union all
select 'google_reviews_events', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.google_reviews_events`
union all
select 'trustpilot_reviews_events', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.trustpilot_reviews_events`
union all
select 'glassdoor_reviews_events', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.glassdoor_reviews_events`
union all
select 'x_posts_daily', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.x_posts_daily`
union all
select 'web_page_change_events', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.web_page_change_events`
union all
select 'web_vitals_daily', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.web_vitals_daily`
union all
select 'llm_visibility_events', count(*) from `sidn-test-ahmed.dev_raw_competitor_data.llm_visibility_events`
order by 1;
```

## B) Isolate by tool-first views

```sql
select table_name
from `sidn-test-ahmed.dev_staging_tools.INFORMATION_SCHEMA.TABLES`
order by table_name;
```

```sql
select 'tool_metricool_instagram' as view_name, count(*) as rows from `sidn-test-ahmed.dev_staging_tools.tool_metricool_instagram`
union all
select 'tool_metricool_facebook', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_metricool_facebook`
union all
select 'tool_metricool_linkedin', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_metricool_linkedin`
union all
select 'tool_apify_tiktok', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_apify_tiktok`
union all
select 'tool_apify_youtube', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_apify_youtube`
union all
select 'tool_semrush_domain', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_semrush_domain`
union all
select 'tool_brand24_newsapi', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_brand24_newsapi`
union all
select 'tool_trafilatura_blog', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_trafilatura_blog`
union all
select 'tool_google_ads_competitor', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_google_ads_competitor`
union all
select 'tool_meta_ads_creatives', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_meta_ads_creatives`
union all
select 'tool_tiktok_ads_competitor', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_tiktok_ads_competitor`
union all
select 'tool_google_reviews', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_google_reviews`
union all
select 'tool_trustpilot_reviews', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_trustpilot_reviews`
union all
select 'tool_glassdoor_reviews', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_glassdoor_reviews`
union all
select 'tool_x_posts', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_x_posts`
union all
select 'tool_web_page_changes', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_web_page_changes`
union all
select 'tool_web_vitals', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_web_vitals`
union all
select 'tool_llm_visibility', count(*) from `sidn-test-ahmed.dev_staging_tools.tool_llm_visibility`
order by 1;
```

## C) Isolate downstream transformed lineage

New mart model:

- [transform/models/marts/mrt_source_tool_weekly_volume.sql](../transform/models/marts/mrt_source_tool_weekly_volume.sql)

Query example:

```sql
select
  week_start,
  collector_tool,
  source_type,
  competitor_name,
  total_rows,
  latest_ingested_at
from `sidn-test-ahmed.dev_staging_marts.mrt_source_tool_weekly_volume`
order by week_start desc, collector_tool, source_type, competitor_name;
```

## Downstream dbt Transformation Map

1. Raw ingestion tables in `dev_raw_competitor_data`
2. Staging normalization models in `dev_staging_staging` (`stg_*`)
3. Tool-first views in `dev_staging_tools` (`tool_*`)
4. Reporting marts in `dev_staging_marts` (`mrt_*`)

Key model files:

- [transform/models/staging](../transform/models/staging)
- [transform/models/tools](../transform/models/tools)
- [transform/models/marts](../transform/models/marts)

## How to Call These in Looker

Recommended BigQuery data sources in Looker Studio:

1. `sidn-test-ahmed.dev_staging_marts.mrt_competitor_weekly_benchmark`
2. `sidn-test-ahmed.dev_staging_marts.mrt_source_weekly_performance`
3. `sidn-test-ahmed.dev_staging_marts.mrt_source_tool_weekly_volume`
4. `sidn-test-ahmed.dev_staging_marts.mrt_paid_media_weekly_benchmark`
5. `sidn-test-ahmed.dev_staging_marts.mrt_reputation_weekly_overview`
6. `sidn-test-ahmed.dev_staging_marts.mrt_web_ai_weekly_overview`
7. `sidn-test-ahmed.dev_staging_tools.tool_metricool_*` (tool QA drill-down)
8. `sidn-test-ahmed.dev_staging_tools.tool_apify_*` (tool QA drill-down)

Suggested report wiring:

1. Executive pages use `mrt_competitor_weekly_benchmark` and `mrt_source_weekly_performance`.
2. QA/lineage page uses `mrt_source_tool_weekly_volume` and tool views.
3. Filters: `week_start`, `competitor_name`, `industry`, `collector_tool`, `source_type`.

## Practical Next Step

To raise parity from contract-level to full API-level, expand synthetic fields for:

- Metricool: impressions/reach/engagement/reaction breakdown
- Facebook/Instagram/LinkedIn native APIs: IDs, account/page metadata, detailed engagement metrics
- TikTok/YouTube native APIs: richer video and audience metrics
