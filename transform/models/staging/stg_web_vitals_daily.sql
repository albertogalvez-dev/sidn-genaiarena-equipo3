-- stg_web_vitals_daily
-- What: Normalizes web vitals and indexation signals.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='web_vitals_daily'
  ) %}
{% else %}
  {% set rel = none %}
{% endif %}

{% if rel %}
select
  cast(date as date) as date,
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(url_group as string) as url_group,
  cast(lcp as numeric) as lcp,
  cast(inp as numeric) as inp,
  cast(cls as numeric) as cls,
  cast(ttfb as numeric) as ttfb,
  cast(perf_score as int64) as perf_score,
  cast(indexed_pages as int64) as indexed_pages,
  cast(new_indexed_pages as int64) as new_indexed_pages,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'web_vitals_daily') }}
{% else %}
select
  cast(null as date) as date,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('web_vitals_daily' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as url_group,
  cast(null as numeric) as lcp,
  cast(null as numeric) as inp,
  cast(null as numeric) as cls,
  cast(null as numeric) as ttfb,
  cast(null as int64) as perf_score,
  cast(null as int64) as indexed_pages,
  cast(null as int64) as new_indexed_pages,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
