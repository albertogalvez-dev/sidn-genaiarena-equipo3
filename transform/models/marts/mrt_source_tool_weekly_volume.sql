-- mrt_source_tool_weekly_volume
-- What: Weekly row volumes by source and collector tool.
-- Why: Provides a single downstream table to isolate ingestion coverage in BI.

with raw_events as (
  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'blog' as source_type,
    'trafilatura' as collector_tool,
    'web' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'blog') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'newsapi_query' as source_type,
    'brand24' as collector_tool,
    'news' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'newsapi_query') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'apify_instagram_handle' as source_type,
    'metricool' as collector_tool,
    'instagram' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'apify_instagram_handle') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'apify_facebook_handle' as source_type,
    'metricool' as collector_tool,
    'facebook' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'apify_facebook_handle') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'apify_linkedin_handle' as source_type,
    'metricool' as collector_tool,
    'linkedin' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'apify_linkedin_handle') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'apify_tiktok_handle' as source_type,
    'apify' as collector_tool,
    'tiktok' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'apify_tiktok_handle') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'apify_youtube_channel' as source_type,
    'apify' as collector_tool,
    'youtube' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'apify_youtube_channel') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'semrush_domain' as source_type,
    'semrush' as collector_tool,
    'web' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'semrush_domain') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'google_ads_competitor_daily' as source_type,
    'google_ads' as collector_tool,
    'google_ads' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'google_ads_competitor_daily') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'meta_ads_creatives_daily' as source_type,
    'meta_ads' as collector_tool,
    'meta_ads' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'meta_ads_creatives_daily') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'tiktok_ads_competitor_daily' as source_type,
    'tiktok_ads' as collector_tool,
    'tiktok_ads' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'tiktok_ads_competitor_daily') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'google_reviews_events' as source_type,
    'google_reviews' as collector_tool,
    'reviews' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'google_reviews_events') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'trustpilot_reviews_events' as source_type,
    'trustpilot' as collector_tool,
    'reviews' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'trustpilot_reviews_events') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'glassdoor_reviews_events' as source_type,
    'glassdoor' as collector_tool,
    'reviews' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'glassdoor_reviews_events') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'x_posts_daily' as source_type,
    'x' as collector_tool,
    'x' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'x_posts_daily') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'web_page_change_events' as source_type,
    'web_monitor' as collector_tool,
    'web' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'web_page_change_events') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'web_vitals_daily' as source_type,
    'web_vitals' as collector_tool,
    'web' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'web_vitals_daily') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'llm_visibility_events' as source_type,
    'llm_visibility' as collector_tool,
    'llm' as source_platform,
    cast(ingested_at as timestamp) as ingested_at
  from {{ source('raw_competitor_data', 'llm_visibility_events') }}
)
select
  week_start,
  competitor_name,
  industry,
  source_type,
  collector_tool,
  source_platform,
  count(*) as total_rows,
  max(ingested_at) as latest_ingested_at
from raw_events
group by 1, 2, 3, 4, 5, 6
