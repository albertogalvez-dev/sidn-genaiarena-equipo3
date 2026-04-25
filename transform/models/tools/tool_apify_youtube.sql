-- tool_apify_youtube
-- What: Tool-first view for Apify YouTube records.
-- Why: Makes direct tool-level validation easier for demo and QA.

select *
from {{ source('raw_competitor_data', 'apify_youtube_channel') }}
where lower(cast(collector_tool as string)) = 'apify'
