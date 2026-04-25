from ingestion.connectors.base import REQUIRED_RECORD_KEYS
from ingestion.pipeline.synthetic_seed import SyntheticSeedConfig, generate_synthetic_records


def test_generate_synthetic_records_populates_all_expected_sources():
    config = SyntheticSeedConfig(
        competitor_count=2,
        days=2,
        prefer_real_blog_body=False,
        blog_posts_per_week=2,
        news_articles_per_week=1,
        instagram_posts_per_week=1,
        tiktok_posts_per_week=1,
        facebook_posts_per_week=1,
        linkedin_posts_per_week=1,
        youtube_posts_per_week=1,
        semrush_records_per_week=1,
    )

    records_by_source = generate_synthetic_records(config)

    assert set(records_by_source) == {
        "blog",
        "newsapi_query",
        "apify_instagram_handle",
        "apify_tiktok_handle",
        "apify_facebook_handle",
        "apify_linkedin_handle",
        "apify_youtube_channel",
        "semrush_domain",
        "google_ads_competitor_daily",
        "meta_ads_creatives_daily",
        "tiktok_ads_competitor_daily",
        "google_reviews_events",
        "trustpilot_reviews_events",
        "glassdoor_reviews_events",
        "x_posts_daily",
        "web_page_change_events",
        "web_vitals_daily",
        "llm_visibility_events",
    }
    assert all(len(records) == 4 for records in records_by_source.values())
    assert len(records_by_source["semrush_domain"]) == 4


def test_generate_synthetic_records_include_required_keys_and_realistic_blog_payload():
    config = SyntheticSeedConfig(competitor_count=2, days=1, prefer_real_blog_body=False)

    records_by_source = generate_synthetic_records(config)

    for records in records_by_source.values():
        assert records
        for record in records:
            assert REQUIRED_RECORD_KEYS.issubset(record.keys())

    blog_record = records_by_source["blog"][0]
    assert blog_record["source_type"] == "blog"
    assert blog_record["url"].startswith("https://")
    assert len(blog_record["body"]) > 150
    assert all(len(record["body"].split()) > 35 for record in records_by_source["blog"])
    assert blog_record["ingestion_event_id"].startswith("evt_")
    assert blog_record["ingestion_date"]
    assert blog_record["is_synthetic"] is True

    semrush_record = records_by_source["semrush_domain"][0]
    assert semrush_record["source_type"] == "semrush_domain"
    assert semrush_record["organic_traffic"] > 0


def test_generate_synthetic_records_cover_all_spanish_banks_in_every_source():
    records_by_source = generate_synthetic_records(SyntheticSeedConfig(days=2, prefer_real_blog_body=False))
    expected_competitors = {
        "caixabank",
        "banco_santander",
        "bbva",
        "banco_sabadell",
    }

    for source_name, records in records_by_source.items():
        assert records
        competitor_names = {record["competitor_name"] for record in records}
        assert competitor_names == expected_competitors, source_name


def test_blog_bodies_are_unique_per_post():
    config = SyntheticSeedConfig(
        competitor_count=1,
        days=6,
        prefer_real_blog_body=False,
        blog_posts_per_week=3,
        news_articles_per_week=0,
        instagram_posts_per_week=0,
        tiktok_posts_per_week=0,
        facebook_posts_per_week=0,
        linkedin_posts_per_week=0,
        youtube_posts_per_week=0,
        semrush_records_per_week=0,
    )
    records_by_source = generate_synthetic_records(config)
    blog_bodies = [record["body"] for record in records_by_source["blog"]]

    assert len(blog_bodies) == 6
    assert len(set(blog_bodies)) == len(blog_bodies)


def test_daily_panel_is_balanced_and_unique_per_competitor_source_day():
    config = SyntheticSeedConfig(competitor_count=4, days=3, prefer_real_blog_body=False)
    records_by_source = generate_synthetic_records(config)

    expected_competitors = {
        "caixabank",
        "banco_santander",
        "bbva",
        "banco_sabadell",
    }
    expected_dates = {"2026-04-21", "2026-04-22", "2026-04-23"}

    event_ids_by_key: dict[tuple[str, str], set[str]] = {}
    for source_name, records in records_by_source.items():
        assert len(records) == 12, source_name

        row_key_counts: dict[tuple[str, str], int] = {}
        source_dates: set[str] = set()
        source_competitors: set[str] = set()
        for record in records:
            key = (record["competitor_name"], record["ingestion_date"])
            row_key_counts[key] = row_key_counts.get(key, 0) + 1
            source_dates.add(record["ingestion_date"])
            source_competitors.add(record["competitor_name"])

            event_ids_by_key.setdefault(key, set()).add(record["ingestion_event_id"])

        assert all(count == 1 for count in row_key_counts.values()), source_name
        assert source_competitors == expected_competitors, source_name
        assert source_dates == expected_dates, source_name

    assert event_ids_by_key
    assert all(len(event_ids) == 1 for event_ids in event_ids_by_key.values())


def test_expanded_payloads_include_api_like_fields():
    config = SyntheticSeedConfig(
        competitor_count=2,
        days=1,
        prefer_real_blog_body=False,
        blog_posts_per_week=1,
        news_articles_per_week=1,
        instagram_posts_per_week=1,
        tiktok_posts_per_week=1,
        facebook_posts_per_week=1,
        linkedin_posts_per_week=1,
        youtube_posts_per_week=1,
        semrush_records_per_week=1,
    )

    records_by_source = generate_synthetic_records(config)

    blog_record = records_by_source["blog"][0]
    assert {"article_id", "canonical_url", "language", "word_count", "tags_csv"}.issubset(blog_record)

    news_record = records_by_source["newsapi_query"][0]
    assert {"article_id", "source_id", "country", "reach_estimate", "sentiment_score"}.issubset(news_record)

    instagram_record = records_by_source["apify_instagram_handle"][0]
    assert {"post_id", "impressions", "reach", "interactions", "engagement"}.issubset(instagram_record)

    tiktok_record = records_by_source["apify_tiktok_handle"][0]
    assert {"video_id", "author_id", "duration_seconds", "engagement_rate", "create_time"}.issubset(tiktok_record)

    facebook_record = records_by_source["apify_facebook_handle"][0]
    assert {"post_id", "reactions", "impressions", "engagement", "spend"}.issubset(facebook_record)

    linkedin_record = records_by_source["apify_linkedin_handle"][0]
    assert {"post_id", "organization_id", "impressions", "unique_impressions", "engagement"}.issubset(linkedin_record)

    youtube_record = records_by_source["apify_youtube_channel"][0]
    assert {"video_id", "channel_title", "duration_seconds", "watch_time_minutes", "published_at"}.issubset(youtube_record)

    semrush_record = records_by_source["semrush_domain"][0]
    assert {"database", "device", "traffic_cost", "backlinks", "avg_position"}.issubset(semrush_record)

    google_ads_record = records_by_source["google_ads_competitor_daily"][0]
    assert {"campaign_id", "keyword", "impressions", "clicks", "spend_est"}.issubset(google_ads_record)

    meta_ads_record = records_by_source["meta_ads_creatives_daily"][0]
    assert {"creative_type", "impressions_est", "spend_est", "objective"}.issubset(meta_ads_record)

    tiktok_ads_record = records_by_source["tiktok_ads_competitor_daily"][0]
    assert {"video_view_rate", "segment", "cpc_est"}.issubset(tiktok_ads_record)

    google_reviews_record = records_by_source["google_reviews_events"][0]
    assert {"rating", "review_text", "sentiment_label", "response_time_hours"}.issubset(google_reviews_record)

    trustpilot_record = records_by_source["trustpilot_reviews_events"][0]
    assert {"rating", "title", "text", "country"}.issubset(trustpilot_record)

    glassdoor_record = records_by_source["glassdoor_reviews_events"][0]
    assert {"rating", "pros_text", "cons_text", "role_family"}.issubset(glassdoor_record)

    x_record = records_by_source["x_posts_daily"][0]
    assert {"post_id", "impressions", "reach", "reposts", "followers_count"}.issubset(x_record)

    web_change_record = records_by_source["web_page_change_events"][0]
    assert {"event_id", "change_type", "severity", "old_value", "new_value"}.issubset(web_change_record)

    web_vitals_record = records_by_source["web_vitals_daily"][0]
    assert {"lcp", "inp", "cls", "perf_score", "indexed_pages"}.issubset(web_vitals_record)

    llm_visibility_record = records_by_source["llm_visibility_events"][0]
    assert {"llm_name", "query_cluster", "mentioned_flag", "confidence"}.issubset(llm_visibility_record)