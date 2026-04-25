-- tool_brand24_newsapi
-- What: Tool-first view for Brand24-like news enrichment records.
-- Why: Exposes tool identity separately from source_type naming.

select *
from {{ source('raw_competitor_data', 'newsapi_query') }}
where lower(cast(collector_tool as string)) = 'brand24'
