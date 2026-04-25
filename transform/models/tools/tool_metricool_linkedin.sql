-- tool_metricool_linkedin
-- What: Tool-first view for Metricool LinkedIn records.
-- Why: Enables browsing data by collector tool with raw-shape columns.

select *
from {{ source('raw_competitor_data', 'apify_linkedin_handle') }}
where lower(cast(collector_tool as string)) = 'metricool'
