-- tool_semrush_domain
-- What: Tool-first view for SEMrush domain KPI records.
-- Why: Mirrors direct tool-level outputs before cross-source marts.

select *
from {{ source('raw_competitor_data', 'semrush_domain') }}
where lower(cast(collector_tool as string)) = 'semrush'
