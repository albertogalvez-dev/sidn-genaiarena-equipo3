-- mrt_reputation_weekly_overview
-- What: Weekly reputation and sentiment rollup across review platforms.

with review_union as (
  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'google_reviews' as review_source,
    rating,
    sentiment_label,
    sentiment_score
  from {{ ref('stg_google_reviews_events') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'trustpilot' as review_source,
    rating,
    sentiment_label,
    sentiment_score
  from {{ ref('stg_trustpilot_reviews_events') }}

  union all

  select
    date_trunc(date(ingested_at), week(monday)) as week_start,
    competitor_name,
    industry,
    'glassdoor' as review_source,
    rating,
    sentiment_label,
    sentiment_score
  from {{ ref('stg_glassdoor_reviews_events') }}
)
select
  week_start,
  competitor_name,
  industry,
  review_source,
  count(*) as total_reviews,
  avg(rating) as avg_rating,
  countif(sentiment_label = 'positive') as positive_reviews,
  countif(sentiment_label = 'neutral') as neutral_reviews,
  countif(sentiment_label = 'negative') as negative_reviews,
  round(avg(sentiment_score), 3) as net_sentiment_score
from review_union
group by 1, 2, 3, 4
