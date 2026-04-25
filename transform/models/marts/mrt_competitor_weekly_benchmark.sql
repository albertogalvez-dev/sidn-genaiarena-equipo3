-- mrt_competitor_weekly_benchmark
-- What: Produces one row per competitor per week with comparable KPIs.
-- Why: This is the primary mart for weekly benchmark reporting in BI tools.

with all_events as (
  -- Union normalized per-source event streams into one comparable set.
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
),
semrush_weekly as (
  -- SEMrush contributes KPI metrics rather than event-style records.
  select
    competitor_name,
    industry,
    date_trunc(ingested_date, week(monday)) as week_start,
    avg(organic_traffic) as avg_organic_traffic,
    avg(organic_keywords) as avg_organic_keywords,
    avg(adwords_keywords) as avg_adwords_keywords,
    avg(organic_cost) as avg_organic_cost
  from {{ ref('stg_semrush_domain') }}
  group by 1, 2, 3
),
activity_weekly as (
  select
    competitor_name,
    industry,
    date_trunc(date(ingested_at), week(monday)) as week_start,
    count(*) as total_activity_events,
    countif(source_type = 'blog') as blog_events,
    countif(source_type = 'newsapi_query') as news_events,
    countif(source_type = 'apify_instagram_handle') as instagram_events,
    countif(source_type = 'apify_tiktok_handle') as tiktok_events,
    countif(source_type = 'apify_facebook_handle') as facebook_events,
    countif(source_type = 'apify_linkedin_handle') as linkedin_events,
    countif(source_type = 'apify_youtube_channel') as youtube_events,
    countif(source_type = 'x_posts_daily') as x_events
  from all_events
  group by 1, 2, 3
)
select
  a.week_start,
  a.competitor_name,
  a.industry,
  a.total_activity_events,
  a.blog_events,
  a.news_events,
  a.instagram_events,
  a.tiktok_events,
  a.facebook_events,
  a.linkedin_events,
  a.youtube_events,
  a.x_events,
  s.avg_organic_traffic,
  s.avg_organic_keywords,
  s.avg_adwords_keywords,
  s.avg_organic_cost
from activity_weekly a
left join semrush_weekly s
  on a.week_start = s.week_start
 and a.competitor_name = s.competitor_name
 and a.industry = s.industry
