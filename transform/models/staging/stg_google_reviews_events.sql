-- stg_google_reviews_events
-- What: Normalizes Google Reviews events.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='google_reviews_events'
  ) %}
{% else %}
  {% set rel = none %}
{% endif %}

{% if rel %}
select
  cast(review_id as string) as review_id,
  cast(review_date as date) as review_date,
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(rating as int64) as rating,
  cast(review_text as string) as review_text,
  cast(sentiment_label as string) as sentiment_label,
  cast(sentiment_score as numeric) as sentiment_score,
  cast(topic_tags as string) as topic_tags,
  cast(location as string) as location,
  cast(replied_flag as bool) as replied_flag,
  cast(response_time_hours as int64) as response_time_hours,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'google_reviews_events') }}
{% else %}
select
  cast(null as string) as review_id,
  cast(null as date) as review_date,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('google_reviews_events' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as int64) as rating,
  cast(null as string) as review_text,
  cast(null as string) as sentiment_label,
  cast(null as numeric) as sentiment_score,
  cast(null as string) as topic_tags,
  cast(null as string) as location,
  cast(null as bool) as replied_flag,
  cast(null as int64) as response_time_hours,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
