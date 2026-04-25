-- stg_llm_visibility_events
-- What: Normalizes AI/LLM visibility tracking events.

{% if execute %}
  {% set rel = adapter.get_relation(
      database=env_var('GCP_PROJECT_ID', target.project),
      schema=env_var('BQ_RAW_DATASET', 'dev_raw_competitor_data'),
      identifier='llm_visibility_events'
  ) %}
{% else %}
  {% set rel = none %}
{% endif %}

{% if rel %}
select
  cast(event_id as string) as event_id,
  cast(date as date) as date,
  cast(competitor_name as string) as competitor_name,
  cast(industry as string) as industry,
  cast(source_type as string) as source_type,
  cast(ingested_at as timestamp) as ingested_at,
  cast(llm_name as string) as llm_name,
  cast(query_cluster as string) as query_cluster,
  cast(mentioned_flag as bool) as mentioned_flag,
  cast(rank_in_response as int64) as rank_in_response,
  cast(citation_source as string) as citation_source,
  cast(sentiment_label as string) as sentiment_label,
  cast(confidence as numeric) as confidence,
  date(cast(ingested_at as timestamp)) as ingested_date
from {{ source('raw_competitor_data', 'llm_visibility_events') }}
{% else %}
select
  cast(null as string) as event_id,
  cast(null as date) as date,
  cast(null as string) as competitor_name,
  cast(null as string) as industry,
  cast('llm_visibility_events' as string) as source_type,
  cast(null as timestamp) as ingested_at,
  cast(null as string) as llm_name,
  cast(null as string) as query_cluster,
  cast(null as bool) as mentioned_flag,
  cast(null as int64) as rank_in_response,
  cast(null as string) as citation_source,
  cast(null as string) as sentiment_label,
  cast(null as numeric) as confidence,
  cast(null as date) as ingested_date
from (select 1) as _
where false
{% endif %}
