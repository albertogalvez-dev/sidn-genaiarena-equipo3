-- mrt_web_ai_weekly_overview
-- What: Weekly web monitoring + AI visibility signals by competitor.

with web_changes as (
  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    count(*) as total_web_changes,
    countif(severity = 'high') as high_severity_changes
  from {{ ref('stg_web_page_change_events') }}
  group by 1, 2, 3
),
web_perf as (
  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    avg(lcp) as avg_lcp,
    avg(inp) as avg_inp,
    avg(cls) as avg_cls,
    avg(perf_score) as avg_perf_score,
    avg(indexed_pages) as avg_indexed_pages,
    avg(new_indexed_pages) as avg_new_indexed_pages
  from {{ ref('stg_web_vitals_daily') }}
  group by 1, 2, 3
),
llm_vis as (
  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    count(*) as llm_checks,
    countif(mentioned_flag) as llm_mentions,
    round(safe_divide(countif(mentioned_flag), nullif(count(*), 0)) * 100, 2) as llm_visibility_pct,
    avg(rank_in_response) as avg_rank_in_response,
    avg(confidence) as avg_confidence
  from {{ ref('stg_llm_visibility_events') }}
  group by 1, 2, 3
)
select
  coalesce(c.week_start, p.week_start, l.week_start) as week_start,
  coalesce(c.competitor_name, p.competitor_name, l.competitor_name) as competitor_name,
  coalesce(c.industry, p.industry, l.industry) as industry,
  c.total_web_changes,
  c.high_severity_changes,
  p.avg_lcp,
  p.avg_inp,
  p.avg_cls,
  p.avg_perf_score,
  p.avg_indexed_pages,
  p.avg_new_indexed_pages,
  l.llm_checks,
  l.llm_mentions,
  l.llm_visibility_pct,
  l.avg_rank_in_response,
  l.avg_confidence
from web_changes c
full outer join web_perf p
  on c.week_start = p.week_start
 and c.competitor_name = p.competitor_name
 and c.industry = p.industry
full outer join llm_vis l
  on coalesce(c.week_start, p.week_start) = l.week_start
 and coalesce(c.competitor_name, p.competitor_name) = l.competitor_name
 and coalesce(c.industry, p.industry) = l.industry
