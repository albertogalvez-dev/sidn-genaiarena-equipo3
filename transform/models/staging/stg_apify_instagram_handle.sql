-- stg_apify_instagram_handle
-- What: Standardizes Instagram records from raw connector output.
-- Why: Social channels should share comparable dimension fields downstream.

{% if execute %}
  {% set raw_instagram_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='apify_instagram_handle'
  ) %}
{% else %}
  {% set raw_instagram_relation = none %}
{% endif %}

{% if raw_instagram_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(handle as string) as handle,
  cast(post_url as string) as post_url,
  cast(caption as string) as caption,
  cast(likes as int64) as likes,
  cast(comments as int64) as comments,
  cast(posted_at as timestamp) as posted_at,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'apify_instagram_handle') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('apify_instagram_handle' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as handle,
  cast(null as string) as post_url,
  cast(null as string) as caption,
  cast(null as int64) as likes,
  cast(null as int64) as comments,
  cast(null as timestamp) as posted_at,
  cast(null as date) as ingested_date
where false
{% endif %}
