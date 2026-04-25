-- tool_google_reviews
-- What: Tool-first view for Google Reviews events.

select *
from {{ source('raw_competitor_data', 'google_reviews_events') }}
where lower(cast(collector_tool as string)) = 'google_reviews'
