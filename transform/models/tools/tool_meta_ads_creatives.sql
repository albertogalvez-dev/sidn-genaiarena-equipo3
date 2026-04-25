-- tool_meta_ads_creatives
-- What: Tool-first view for Meta ads records.

select *
from {{ source('raw_competitor_data', 'meta_ads_creatives_daily') }}
where lower(cast(collector_tool as string)) = 'meta_ads'
