-- dim_datetime
-- What: Hourly date-time dimension anchored to synthetic ingestion timestamps.
-- Why: Provides a conformed calendar/time table for slicing all weekly ingestions.

with all_ingestions as (
  select ingested_at from {{ ref('stg_blog') }}
  union all select ingested_at from {{ ref('stg_newsapi_query') }}
  union all select ingested_at from {{ ref('stg_apify_instagram_handle') }}
  union all select ingested_at from {{ ref('stg_apify_tiktok_handle') }}
  union all select ingested_at from {{ ref('stg_apify_facebook_handle') }}
  union all select ingested_at from {{ ref('stg_apify_linkedin_handle') }}
  union all select ingested_at from {{ ref('stg_apify_youtube_channel') }}
  union all select ingested_at from {{ ref('stg_semrush_domain') }}
  union all select ingested_at from {{ ref('stg_google_ads_competitor_daily') }}
  union all select ingested_at from {{ ref('stg_meta_ads_creatives_daily') }}
  union all select ingested_at from {{ ref('stg_tiktok_ads_competitor_daily') }}
  union all select ingested_at from {{ ref('stg_google_reviews_events') }}
  union all select ingested_at from {{ ref('stg_trustpilot_reviews_events') }}
  union all select ingested_at from {{ ref('stg_glassdoor_reviews_events') }}
  union all select ingested_at from {{ ref('stg_x_posts_daily') }}
  union all select ingested_at from {{ ref('stg_web_page_change_events') }}
  union all select ingested_at from {{ ref('stg_web_vitals_daily') }}
  union all select ingested_at from {{ ref('stg_llm_visibility_events') }}
),
bounds as (
  select
    timestamp_trunc(min(ingested_at), day) as min_ts,
    greatest(
      timestamp_trunc(max(ingested_at), day),
      timestamp_trunc(min(ingested_at), day) + interval 364 day
    ) as max_ts
  from all_ingestions
),
spine as (
  select ts as datetime_utc
  from bounds,
    unnest(generate_timestamp_array(min_ts, max_ts, interval 1 hour)) as ts
)
select
  datetime_utc,
  date(datetime_utc) as calendar_date,
  extract(year from datetime_utc) as calendar_year,
  extract(quarter from datetime_utc) as calendar_quarter,
  extract(month from datetime_utc) as calendar_month,
  format_date('%B', date(datetime_utc)) as month_name,
  extract(week(monday) from datetime_utc) as iso_week,
  date_trunc(date(datetime_utc), week(monday)) as week_start,
  extract(dayofweek from datetime_utc) as day_of_week_num,
  format_date('%A', date(datetime_utc)) as day_name,
  extract(hour from datetime_utc) as hour_utc,
  format_timestamp('%Y-%m-%d %H:00:00 UTC', datetime_utc) as datetime_label_utc
from spine
