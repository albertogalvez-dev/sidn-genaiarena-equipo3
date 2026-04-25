-- tool_web_page_changes
-- What: Tool-first view for web page change events.

select *
from {{ source('raw_competitor_data', 'web_page_change_events') }}
where lower(cast(collector_tool as string)) = 'web_monitor'
