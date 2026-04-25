-- stg_newsapi_query
-- What: Cleans raw NewsAPI records to a stable analytics shape.
-- Why: News article payloads vary by source and need normalized typing.

{% if execute %}
  {% set raw_news_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='newsapi_query'
  ) %}
{% else %}
  {% set raw_news_relation = none %}
{% endif %}

{% if raw_news_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(query as string) as query,
  cast(title as string) as title,
  cast(url as string) as url,
  cast(source_name as string) as source_name,
  cast(published_at as timestamp) as published_at,
  cast(description as string) as description,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'newsapi_query') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('newsapi_query' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as query,
  cast(null as string) as title,
  cast(null as string) as url,
  cast(null as string) as source_name,
  cast(null as timestamp) as published_at,
  cast(null as string) as description,
  cast(null as date) as ingested_date
where false
{% endif %}
