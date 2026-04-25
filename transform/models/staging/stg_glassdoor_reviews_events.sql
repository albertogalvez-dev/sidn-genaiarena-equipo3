-- stg_glassdoor_reviews_events
-- What: Normalizes Glassdoor review events.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='glassdoor_reviews_events'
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
  cast(pros_text as string) as pros_text,
  cast(cons_text as string) as cons_text,
  cast(sentiment_label as string) as sentiment_label,
  cast(sentiment_score as numeric) as sentiment_score,
  cast(topic_tags as string) as topic_tags,
  cast(role_family as string) as role_family,
  cast(geo as string) as geo,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'glassdoor_reviews_events') }}
{% else %}
select
  cast(null as string) as review_id,
  cast(null as date) as review_date,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('glassdoor_reviews_events' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as int64) as rating,
  cast(null as string) as pros_text,
  cast(null as string) as cons_text,
  cast(null as string) as sentiment_label,
  cast(null as numeric) as sentiment_score,
  cast(null as string) as topic_tags,
  cast(null as string) as role_family,
  cast(null as string) as geo,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
