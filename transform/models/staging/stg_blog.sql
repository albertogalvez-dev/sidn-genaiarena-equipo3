-- stg_blog
-- What: Normalizes raw blog records into a consistent staging contract.
-- Why: Blog data is article-shaped and should be queryable with common fields.

{% if execute %}
  {% set raw_blog_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='blog'
  ) %}
{% else %}
  {% set raw_blog_relation = none %}
{% endif %}

{% if raw_blog_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(url as string) as url,
  cast(title as string) as title,
  cast(body as string) as body,
  cast(published_at as timestamp) as published_at,
  cast(author as string) as author,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'blog') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('blog' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as url,
  cast(null as string) as title,
  cast(null as string) as body,
  cast(null as timestamp) as published_at,
  cast(null as string) as author,
  cast(null as date) as ingested_date
where false
{% endif %}
