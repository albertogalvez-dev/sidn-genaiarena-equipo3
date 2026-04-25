-- tool_apify_tiktok
-- What: Tool-first view for Apify TikTok records.
-- Why: Makes direct tool-level validation easier for demo and QA.

select *
from {{ source('raw_competitor_data', 'apify_tiktok_handle') }}
where lower(cast(collector_tool as string)) = 'apify'
