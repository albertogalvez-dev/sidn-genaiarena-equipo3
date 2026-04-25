-- stg_apify_facebook_handle
-- What: Standardizes Facebook records from raw connector output.
-- Why: Makes channel-specific fields consistent for marts aggregation.

{% if execute %}
  {% set raw_facebook_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='apify_facebook_handle'
  ) %}
{% else %}
  {% set raw_facebook_relation = none %}
{% endif %}

{% if raw_facebook_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(page as string) as page,
  cast(post_url as string) as post_url,
  cast(message as string) as message,
  cast(likes as int64) as likes,
  cast(shares as int64) as shares,
  cast(posted_at as timestamp) as posted_at,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'apify_facebook_handle') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('apify_facebook_handle' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as page,
  cast(null as string) as post_url,
  cast(null as string) as message,
  cast(null as int64) as likes,
  cast(null as int64) as shares,
  cast(null as timestamp) as posted_at,
  cast(null as date) as ingested_date
where false
{% endif %}
