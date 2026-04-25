-- stg_google_ads_competitor_daily
-- What: Normalizes Google Ads competitor records into typed fields.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='google_ads_competitor_daily'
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
  cast(ad_group_id as string) as ad_group_id,
  cast(ad_id as string) as ad_id,
  cast(keyword as string) as keyword,
  cast(match_type as string) as match_type,
  cast(impressions as int64) as impressions,
  cast(clicks as int64) as clicks,
  cast(ctr as numeric) as ctr,
  cast(avg_cpc_est as numeric) as avg_cpc_est,
  cast(spend_est as numeric) as spend_est,
  cast(device as string) as device,
  cast(geo as string) as geo,
  cast(segment as string) as segment,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'google_ads_competitor_daily') }}
{% else %}
select
  cast(null as date) as date,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('google_ads_competitor_daily' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as campaign_id,
  cast(null as string) as ad_group_id,
  cast(null as string) as ad_id,
  cast(null as string) as keyword,
  cast(null as string) as match_type,
  cast(null as int64) as impressions,
  cast(null as int64) as clicks,
  cast(null as numeric) as ctr,
  cast(null as numeric) as avg_cpc_est,
  cast(null as numeric) as spend_est,
  cast(null as string) as device,
  cast(null as string) as geo,
  cast(null as string) as segment,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
