-- tool_x_posts
-- What: Tool-first view for X/Twitter post records.

select *
from {{ source('raw_competitor_data', 'x_posts_daily') }}
where lower(cast(collector_tool as string)) = 'x'
