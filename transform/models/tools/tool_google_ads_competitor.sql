-- tool_google_ads_competitor
-- What: Tool-first view for Google Ads competitor records.

select *
from {{ source('raw_competitor_data', 'google_ads_competitor_daily') }}
where lower(cast(collector_tool as string)) = 'google_ads'
