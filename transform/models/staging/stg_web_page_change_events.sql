-- stg_web_page_change_events
-- What: Normalizes website change detection events.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='web_page_change_events'
  ) %}
{% else %}
  {% set rel = none %}
{% endif %}

{% if rel %}
select
  cast(event_id as string) as event_id,
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(url as string) as url,
  cast(page_type as string) as page_type,
  cast(change_type as string) as change_type,
  cast(old_value as string) as old_value,
  cast(new_value as string) as new_value,
  cast(changed_at as timestamp) as changed_at,
  cast(severity as string) as severity,
  cast(product_area as string) as product_area,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'web_page_change_events') }}
{% else %}
select
  cast(null as string) as event_id,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('web_page_change_events' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as url,
  cast(null as string) as page_type,
  cast(null as string) as change_type,
  cast(null as string) as old_value,
  cast(null as string) as new_value,
  cast(null as timestamp) as changed_at,
  cast(null as string) as severity,
  cast(null as string) as product_area,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
