-- tool_glassdoor_reviews
-- What: Tool-first view for Glassdoor review events.

select *
from {{ source('raw_competitor_data', 'glassdoor_reviews_events') }}
where lower(cast(collector_tool as string)) = 'glassdoor'
