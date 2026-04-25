-- stg_apify_youtube_channel
-- What: Standardizes YouTube records from raw connector output.
-- Why: Preserves source-specific metrics while aligning shared dimensions.

{% if execute %}
  {% set raw_youtube_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='apify_youtube_channel'
  ) %}
{% else %}
  {% set raw_youtube_relation = none %}
{% endif %}

{% if raw_youtube_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(channel_id as string) as channel_id,
  cast(video_url as string) as video_url,
  cast(title as string) as title,
  cast(description as string) as description,
  cast(views as int64) as views,
  cast(likes as int64) as likes,
  cast(comments as int64) as comments,
  cast(posted_at as timestamp) as posted_at,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'apify_youtube_channel') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('apify_youtube_channel' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as channel_id,
  cast(null as string) as video_url,
  cast(null as string) as title,
  cast(null as string) as description,
  cast(null as int64) as views,
  cast(null as int64) as likes,
  cast(null as int64) as comments,
  cast(null as timestamp) as posted_at,
  cast(null as date) as ingested_date
where false
{% endif %}
