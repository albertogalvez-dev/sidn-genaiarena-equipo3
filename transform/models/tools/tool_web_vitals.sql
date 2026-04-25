-- tool_web_vitals
-- What: Tool-first view for web vitals records.

select *
from {{ source('raw_competitor_data', 'web_vitals_daily') }}
where lower(cast(collector_tool as string)) = 'web_vitals'
