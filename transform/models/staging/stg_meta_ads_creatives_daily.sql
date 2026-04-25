-- stg_meta_ads_creatives_daily
-- What: Normalizes Meta ads creative records.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='meta_ads_creatives_daily'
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
  cast(ad_id as string) as ad_id,
  cast(page_id as string) as page_id,
  cast(platform as string) as platform,
  cast(creative_type as string) as creative_type,
  cast(creative_text as string) as creative_text,
  cast(creative_sentiment as string) as creative_sentiment,
  cast(impressions_est as int64) as impressions_est,
  cast(clicks_est as int64) as clicks_est,
  cast(spend_est as numeric) as spend_est,
  cast(cpm_est as numeric) as cpm_est,
  cast(cpc_est as numeric) as cpc_est,
  cast(audience_hint as string) as audience_hint,
  cast(geo as string) as geo,
  cast(objective as string) as objective,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'meta_ads_creatives_daily') }}
{% else %}
select
  cast(null as date) as date,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('meta_ads_creatives_daily' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as ad_id,
  cast(null as string) as page_id,
  cast(null as string) as platform,
  cast(null as string) as creative_type,
  cast(null as string) as creative_text,
  cast(null as string) as creative_sentiment,
  cast(null as int64) as impressions_est,
  cast(null as int64) as clicks_est,
  cast(null as numeric) as spend_est,
  cast(null as numeric) as cpm_est,
  cast(null as numeric) as cpc_est,
  cast(null as string) as audience_hint,
  cast(null as string) as geo,
  cast(null as string) as objective,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
