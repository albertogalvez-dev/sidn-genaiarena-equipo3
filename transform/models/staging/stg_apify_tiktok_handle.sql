-- stg_apify_tiktok_handle
-- What: Standardizes TikTok records from raw connector output.
-- Why: Preserves source-specific metrics while aligning shared dimensions.

{% if execute %}
  {% set raw_tiktok_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='apify_tiktok_handle'
  ) %}
{% else %}
  {% set raw_tiktok_relation = none %}
{% endif %}

{% if raw_tiktok_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(handle as string) as handle,
  cast(video_url as string) as video_url,
  cast(description as string) as description,
  cast(likes as int64) as likes,
  cast(shares as int64) as shares,
  cast(views as int64) as views,
  cast(posted_at as timestamp) as posted_at,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'apify_tiktok_handle') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('apify_tiktok_handle' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as handle,
  cast(null as string) as video_url,
  cast(null as string) as description,
  cast(null as int64) as likes,
  cast(null as int64) as shares,
  cast(null as int64) as views,
  cast(null as timestamp) as posted_at,
  cast(null as date) as ingested_date
where false
{% endif %}
