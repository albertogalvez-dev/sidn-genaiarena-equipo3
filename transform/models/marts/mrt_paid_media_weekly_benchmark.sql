-- mrt_paid_media_weekly_benchmark
-- What: Weekly paid media benchmark by platform and competitor.

with paid_union as (
  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'google_ads' as platform,
    impressions,
    clicks,
    spend_est,
    avg_cpc_est as cpc,
    null as video_view_rate
  from {{ ref('stg_google_ads_competitor_daily') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'meta_ads' as platform,
    impressions_est as impressions,
    clicks_est as clicks,
    spend_est,
    cpc_est as cpc,
    null as video_view_rate
  from {{ ref('stg_meta_ads_creatives_daily') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'tiktok_ads' as platform,
    impressions_est as impressions,
    clicks,
    spend_est,
    cpc_est as cpc,
    video_view_rate
  from {{ ref('stg_tiktok_ads_competitor_daily') }}
)
select
  week_start,
  competitor_name,
  industry,
  platform,
  sum(impressions) as total_impressions,
  sum(clicks) as total_clicks,
  round(safe_divide(sum(clicks), nullif(sum(impressions), 0)) * 100, 2) as ctr_pct,
  sum(spend_est) as total_spend_est,
  round(safe_divide(sum(spend_est), nullif(sum(clicks), 0)), 2) as avg_cpc_est,
  round(avg(video_view_rate), 2) as avg_video_view_rate
from paid_union
group by 1, 2, 3, 4
