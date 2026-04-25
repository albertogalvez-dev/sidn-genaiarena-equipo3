-- tool_trafilatura_blog
-- What: Tool-first view for Trafilatura blog extraction records.
-- Why: Exposes tool identity separately from source_type naming.

select *
from {{ source('raw_competitor_data', 'blog') }}
where lower(cast(collector_tool as string)) = 'trafilatura'
