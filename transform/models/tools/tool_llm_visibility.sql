-- tool_llm_visibility
-- What: Tool-first view for AI/LLM visibility records.

select *
from {{ source('raw_competitor_data', 'llm_visibility_events') }}
where lower(cast(collector_tool as string)) = 'llm_visibility'
