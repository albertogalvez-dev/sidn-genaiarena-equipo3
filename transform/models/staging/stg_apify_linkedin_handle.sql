-- stg_apify_linkedin_handle
-- What: Standardizes LinkedIn records from raw connector output.
-- Why: Keeps professional network metrics queryable with shared dimensions.

{% if execute %}
  {% set raw_linkedin_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='apify_linkedin_handle'
  ) %}
{% else %}
  {% set raw_linkedin_relation = none %}
{% endif %}

{% if raw_linkedin_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(company_slug as string) as company_slug,
  cast(post_url as string) as post_url,
  cast(text as string) as text,
  cast(likes as int64) as likes,
  cast(comments as int64) as comments,
  cast(posted_at as timestamp) as posted_at,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'apify_linkedin_handle') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('apify_linkedin_handle' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as company_slug,
  cast(null as string) as post_url,
  cast(null as string) as text,
  cast(null as int64) as likes,
  cast(null as int64) as comments,
  cast(null as timestamp) as posted_at,
  cast(null as date) as ingested_date
where false
{% endif %}
