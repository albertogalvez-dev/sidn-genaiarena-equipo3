-- stg_semrush_domain
-- What: Normalizes SEMrush KPI records into typed staging fields.
-- Why: SEMrush is KPI-shaped, so typing is required for robust marts math.

{% if execute %}
  {% set raw_semrush_relation = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='semrush_domain'
  ) %}
{% else %}
  {% set raw_semrush_relation = none %}
{% endif %}

{% if raw_semrush_relation %}
select
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(domain as string) as domain,
  cast(organic_keywords as int64) as organic_keywords,
  cast(organic_traffic as int64) as organic_traffic,
  cast(organic_cost as numeric) as organic_cost,
  cast(adwords_keywords as int64) as adwords_keywords,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'semrush_domain') }}
{% else %}
select
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('semrush_domain' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as domain,
  cast(null as int64) as organic_keywords,
  cast(null as int64) as organic_traffic,
  cast(null as numeric) as organic_cost,
  cast(null as int64) as adwords_keywords,
  cast(null as date) as ingested_date
where false
{% endif %}
