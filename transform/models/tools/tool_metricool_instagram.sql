-- tool_metricool_instagram
-- What: Tool-first view for Metricool Instagram records.
-- Why: Enables browsing data by collector tool with raw-shape columns.

select *
from {{ source('raw_competitor_data', 'apify_instagram_handle') }}
where lower(cast(collector_tool as string)) = 'metricool'
