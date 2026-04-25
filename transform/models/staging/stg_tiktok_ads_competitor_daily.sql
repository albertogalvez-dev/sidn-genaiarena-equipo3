-- stg_tiktok_ads_competitor_daily
-- What: Normalizes TikTok Ads competitor records.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='tiktok_ads_competitor_daily'
  ) %}
{% else %}
  {% set rel = none %}
{% endif %}

{% if rel %}
select
  cast(date as date) as date,
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(campaign_id as string) as campaign_id,
  cast(ad_id as string) as ad_id,
  cast(impressions_est as int64) as impressions_est,
  cast(views as int64) as views,
  cast(video_view_rate as numeric) as video_view_rate,
  cast(clicks as int64) as clicks,
  cast(spend_est as numeric) as spend_est,
  cast(cpc_est as numeric) as cpc_est,
  cast(creative_theme as string) as creative_theme,
  cast(segment as string) as segment,
  cast(geo as string) as geo,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'tiktok_ads_competitor_daily') }}
{% else %}
select
  cast(null as date) as date,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('tiktok_ads_competitor_daily' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as campaign_id,
  cast(null as string) as ad_id,
  cast(null as int64) as impressions_est,
  cast(null as int64) as views,
  cast(null as numeric) as video_view_rate,
  cast(null as int64) as clicks,
  cast(null as numeric) as spend_est,
  cast(null as numeric) as cpc_est,
  cast(null as string) as creative_theme,
  cast(null as string) as segment,
  cast(null as string) as geo,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
