-- tool_metricool_facebook
-- What: Tool-first view for Metricool Facebook records.
-- Why: Enables browsing data by collector tool with raw-shape columns.

select *
from {{ source('raw_competitor_data', 'apify_facebook_handle') }}
where lower(cast(collector_tool as string)) = 'metricool'
