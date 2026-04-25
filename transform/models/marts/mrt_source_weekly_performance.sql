-- mrt_source_weekly_performance
-- What: Aggregates weekly activity by source type and industry.
-- Why: Enables channel-level trend analysis and source mix monitoring.

with all_events as (
  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_blog') }}

  union all

  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_newsapi_query') }}

  union all

  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_apify_instagram_handle') }}

  union all

  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_apify_tiktok_handle') }}

  union all

  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_apify_facebook_handle') }}

  union all

  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_apify_linkedin_handle') }}

  union all

  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_apify_youtube_channel') }}

  union all

  select competitor_name, industry, source_type, ingested_at
  from {{ ref('stg_x_posts_daily') }}
)
select
  date_trunc(date(ingested_at), week(monday)) as week_start,
  industry,
  source_type,
  count(*) as total_events,
  count(distinct competitor_name) as active_competitors
from all_events
group by 1, 2, 3
