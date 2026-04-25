-- tool_trustpilot_reviews
-- What: Tool-first view for Trustpilot review events.

select *
from {{ source('raw_competitor_data', 'trustpilot_reviews_events') }}
where lower(cast(collector_tool as string)) = 'trustpilot'
