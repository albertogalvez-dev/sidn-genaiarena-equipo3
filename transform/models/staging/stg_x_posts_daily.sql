-- stg_x_posts_daily
-- What: Normalizes X/Twitter post records.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='x_posts_daily'
  ) %}
{% else %}
  {% set rel = none %}
{% endif %}

{% if rel %}
select
  cast(post_id as string) as post_id,
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(created_at as timestamp) as created_at,
  cast(text as string) as text,
  cast(impressions as int64) as impressions,
  cast(reach as int64) as reach,
  cast(likes as int64) as likes,
  cast(replies as int64) as replies,
  cast(reposts as int64) as reposts,
  cast(quotes as int64) as quotes,
  cast(followers_count as int64) as followers_count,
  cast(geo_hint as string) as geo_hint,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'x_posts_daily') }}
{% else %}
select
  cast(null as string) as post_id,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('x_posts_daily' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as timestamp) as created_at,
  cast(null as string) as text,
  cast(null as int64) as impressions,
  cast(null as int64) as reach,
  cast(null as int64) as likes,
  cast(null as int64) as replies,
  cast(null as int64) as reposts,
  cast(null as int64) as quotes,
  cast(null as int64) as followers_count,
  cast(null as string) as geo_hint,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
