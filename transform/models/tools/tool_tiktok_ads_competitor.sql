-- tool_tiktok_ads_competitor
-- What: Tool-first view for TikTok Ads records.

select *
from {{ source('raw_competitor_data', 'tiktok_ads_competitor_daily') }}
where lower(cast(collector_tool as string)) = 'tiktok_ads'
