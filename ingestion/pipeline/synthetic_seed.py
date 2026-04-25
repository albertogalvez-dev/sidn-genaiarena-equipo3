from __future__ import annotations

import logging
import math
import os
import random
import sys
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any
from urllib.parse import urlparse

import dlt

try:
    from ingestion.connectors import blog as blog_connector
except Exception:  # noqa: BLE001
    blog_connector = None

logger = logging.getLogger(__name__)

_DEFAULT_PANEL_END_UTC = datetime(2026, 4, 23, 9, 30, 0, tzinfo=timezone.utc)


def _env_int(name: str, default: int, minimum: int = 0) -> int:
    raw_value = os.getenv(name, str(default)).strip()
    try:
        parsed = int(raw_value)
    except ValueError:
        logger.warning("Invalid integer for %s=%r. Falling back to %d.", name, raw_value, default)
        parsed = default
    return max(minimum, parsed)


def _env_bool(name: str, default: bool) -> bool:
    raw_value = os.getenv(name)
    if raw_value is None:
        return default
    return raw_value.strip().lower() in {"1", "true", "yes", "y", "on"}


@dataclass(frozen=True)
class SyntheticCompetitor:
    name: str
    industry: str
    domain: str
    blog_base_url: str
    news_query: str
    instagram_handle: str
    tiktok_handle: str
    facebook_page: str
    linkedin_slug: str
    youtube_channel: str
    has_instagram: bool = True
    has_tiktok: bool = True
    has_facebook: bool = True
    has_linkedin: bool = True
    has_youtube: bool = True


@dataclass(frozen=True)
class SyntheticSeedConfig:
    competitor_count: int = 4
    days: int = 52
    # Backward-compatible alias accepted by existing tests/scripts.
    weeks: int | None = None
    seed: int = 42
    blog_posts_per_week: int = 3
    news_articles_per_week: int = 2
    instagram_posts_per_week: int = 3
    tiktok_posts_per_week: int = 2
    facebook_posts_per_week: int = 2
    linkedin_posts_per_week: int = 2
    youtube_posts_per_week: int = 1
    semrush_records_per_week: int = 1
    google_ads_records_per_week: int = 3
    meta_ads_records_per_week: int = 3
    tiktok_ads_records_per_week: int = 2
    google_reviews_per_week: int = 3
    trustpilot_reviews_per_week: int = 2
    glassdoor_reviews_per_week: int = 2
    x_posts_per_week: int = 2
    web_page_changes_per_week: int = 1
    web_vitals_records_per_week: int = 2
    llm_visibility_checks_per_week: int = 2
    write_disposition: str = "replace"
    pipeline_name: str = "synthetic_competitor_ingestion"
    dataset_name: str = "dev_raw_competitor_data"
    optional_null_rate: float = 0.0
    competitive_intensity: float = 1.35
    panel_end_date: str = "2026-04-23"
    prefer_real_blog_body: bool = False
    blog_fetch_timeout_seconds: int = 10
    blog_max_real_articles: int = 24

    @property
    def panel_days(self) -> int:
        if self.weeks is not None and self.weeks > 0:
            return self.weeks
        return max(1, self.days)

    @property
    def panel_end_timestamp(self) -> datetime:
        try:
            panel_day = datetime.strptime(self.panel_end_date, "%Y-%m-%d")
            return panel_day.replace(hour=9, minute=30, second=0, microsecond=0, tzinfo=timezone.utc)
        except ValueError:
            logger.warning(
                "Invalid panel_end_date=%r. Falling back to %s.",
                self.panel_end_date,
                _DEFAULT_PANEL_END_UTC.date().isoformat(),
            )
            return _DEFAULT_PANEL_END_UTC

    @classmethod
    def from_env(cls) -> "SyntheticSeedConfig":
        configured_days = _env_int(
            "SYNTHETIC_DAYS",
            _env_int("SYNTHETIC_WEEKS", 52, minimum=1),
            minimum=1,
        )
        return cls(
            # Keep all four configured banks for env-driven seed runs.
            competitor_count=_env_int(
                "SYNTHETIC_COMPETITOR_COUNT",
                len(_COMPETITOR_CATALOG),
                minimum=len(_COMPETITOR_CATALOG),
            ),
            days=configured_days,
            weeks=None,
            seed=_env_int("SYNTHETIC_SEED", 42, minimum=0),
            # Ensure each source table receives rows on every synthetic run.
            blog_posts_per_week=_env_int("SYNTHETIC_BLOG_POSTS_PER_WEEK", 3, minimum=1),
            news_articles_per_week=_env_int("SYNTHETIC_NEWS_POSTS_PER_WEEK", 2, minimum=1),
            instagram_posts_per_week=_env_int("SYNTHETIC_INSTAGRAM_POSTS_PER_WEEK", 3, minimum=1),
            tiktok_posts_per_week=_env_int("SYNTHETIC_TIKTOK_POSTS_PER_WEEK", 2, minimum=1),
            facebook_posts_per_week=_env_int("SYNTHETIC_FACEBOOK_POSTS_PER_WEEK", 2, minimum=1),
            linkedin_posts_per_week=_env_int("SYNTHETIC_LINKEDIN_POSTS_PER_WEEK", 2, minimum=1),
            youtube_posts_per_week=_env_int("SYNTHETIC_YOUTUBE_POSTS_PER_WEEK", 1, minimum=1),
            semrush_records_per_week=_env_int("SYNTHETIC_SEMRUSH_RECORDS_PER_WEEK", 1, minimum=1),
            google_ads_records_per_week=_env_int("SYNTHETIC_GOOGLE_ADS_RECORDS_PER_WEEK", 3, minimum=1),
            meta_ads_records_per_week=_env_int("SYNTHETIC_META_ADS_RECORDS_PER_WEEK", 3, minimum=1),
            tiktok_ads_records_per_week=_env_int("SYNTHETIC_TIKTOK_ADS_RECORDS_PER_WEEK", 2, minimum=1),
            google_reviews_per_week=_env_int("SYNTHETIC_GOOGLE_REVIEWS_PER_WEEK", 3, minimum=1),
            trustpilot_reviews_per_week=_env_int("SYNTHETIC_TRUSTPILOT_REVIEWS_PER_WEEK", 2, minimum=1),
            glassdoor_reviews_per_week=_env_int("SYNTHETIC_GLASSDOOR_REVIEWS_PER_WEEK", 2, minimum=1),
            x_posts_per_week=_env_int("SYNTHETIC_X_POSTS_PER_WEEK", 2, minimum=1),
            web_page_changes_per_week=_env_int("SYNTHETIC_WEB_PAGE_CHANGES_PER_WEEK", 1, minimum=1),
            web_vitals_records_per_week=_env_int("SYNTHETIC_WEB_VITALS_RECORDS_PER_WEEK", 2, minimum=1),
            llm_visibility_checks_per_week=_env_int("SYNTHETIC_LLM_VISIBILITY_CHECKS_PER_WEEK", 2, minimum=1),
            write_disposition=os.getenv("SYNTHETIC_WRITE_DISPOSITION", "replace").strip().lower(),
            pipeline_name=os.getenv("DLT_PIPELINE_NAME", "synthetic_competitor_ingestion"),
            dataset_name=os.getenv("BQ_RAW_DATASET", "dev_raw_competitor_data"),
            optional_null_rate=0.0,
            competitive_intensity=float(os.getenv("SYNTHETIC_COMPETITIVE_INTENSITY", "1.35")),
            panel_end_date=os.getenv("SYNTHETIC_PANEL_END_DATE", _DEFAULT_PANEL_END_UTC.date().isoformat()),
            prefer_real_blog_body=_env_bool("SYNTHETIC_REAL_BLOG_BODY", True),
            blog_fetch_timeout_seconds=_env_int("SYNTHETIC_BLOG_FETCH_TIMEOUT_SECONDS", 10, minimum=1),
            blog_max_real_articles=_env_int("SYNTHETIC_BLOG_MAX_REAL_ARTICLES", 24, minimum=1),
        )


_COMPETITOR_CATALOG: tuple[SyntheticCompetitor, ...] = (
    SyntheticCompetitor(
        name="caixabank",
        industry="banking",
        domain="caixabank.es",
        blog_base_url="https://www.caixabank.com/es/actualidad.html",
        news_query="CaixaBank",
        instagram_handle="caixabank",
        tiktok_handle="caixabank_es",
        facebook_page="CaixaBank",
        linkedin_slug="caixabank",
        youtube_channel="UC_caixabank_es",
    ),
    SyntheticCompetitor(
        name="banco_santander",
        industry="banking",
        domain="bancosantander.es",
        blog_base_url="https://www.bancosantander.es/blog",
        news_query="Banco Santander",
        instagram_handle="santander_es",
        tiktok_handle="santander_es",
        facebook_page="BancoSantander",
        linkedin_slug="banco-santander",
        youtube_channel="UC_santander_es",
    ),
    SyntheticCompetitor(
        name="bbva",
        industry="banking",
        domain="bbva.es",
        blog_base_url="https://www.bbva.es/finanzas-vistazo.html",
        news_query="BBVA",
        instagram_handle="bbva",
        tiktok_handle="bbva_es",
        facebook_page="BBVA",
        linkedin_slug="bbva",
        youtube_channel="UC_bbva_es",
    ),
    SyntheticCompetitor(
        name="banco_sabadell",
        industry="banking",
        domain="bancsabadell.com",
        blog_base_url="https://www.bancsabadell.com/bsnacional/es/particulares/massabadell/",
        news_query="Banco Sabadell",
        instagram_handle="bancsabadell",
        tiktok_handle="bancsabadell_es",
        facebook_page="BancoSabadell",
        linkedin_slug="banco-sabadell",
        youtube_channel="UC_sabadell_es",
    ),
)

_TOPICS = (
    "hipotecas",
    "ahorro",
    "digitalizacion bancaria",
    "tarjetas",
    "pymes",
    "seguridad digital",
    "inversion responsable",
    "atencion al cliente",
    "educacion financiera",
    "sostenibilidad",
)
_AUDIENCES = (
    "clientes particulares",
    "autonomos",
    "familias",
    "pymes",
    "equipos financieros",
)
_OBJECTIVES = (
    "mejorar la confianza",
    "aumentar la adopcion digital",
    "impulsar el ahorro",
    "mejorar el servicio",
    "acelerar la captacion",
)
_BLOG_FORMATS = (
    "guia practica",
    "analisis de tendencias",
    "caso de estudio",
    "resumen ejecutivo",
    "checklist operativo",
)
_BLOG_ACTIONS = (
    "activar alertas personalizadas",
    "revisar conversiones por canal",
    "segmentar campanas por perfil",
    "reforzar contenidos de confianza",
    "priorizar mensajes de educacion financiera",
)
_BLOG_CHANNELS = (
    "web",
    "instagram",
    "linkedin",
    "youtube",
    "email",
)

_MEDIA_TYPES = ("IMAGE", "VIDEO", "CAROUSEL")
_SENTIMENTS = ("positive", "neutral", "negative")
_REGIONS_ES = ("Madrid", "Cataluna", "Andalucia", "Valencia", "Galicia")
_PAID_SEGMENTS = ("hipotecas", "cuentas", "tarjetas", "inversion", "pymes")
_CHANGE_TYPES = ("price_change", "condition_update", "cta_update", "content_update")
_LLM_NAMES = ("chatgpt", "perplexity", "gemini", "copilot")
_GLASSDOOR_PROS = (
    "Buen ambiente y aprendizaje continuo.",
    "Liderazgo cercano y oportunidades de crecimiento.",
    "Flexibilidad horaria y proyectos con impacto.",
)
_GLASSDOOR_CONS = (
    "Carga de trabajo alta en cierres mensuales.",
    "Procesos internos mejorables entre equipos.",
    "Ritmo exigente en periodos de campana.",
)
_COMPETITOR_OSCILLATION_AMPLITUDE = (0.70, 1.00, 1.35, 1.80)
_COMPETITOR_OSCILLATION_PERIOD = (8.5, 11.5, 15.5, 20.5)
_COMPETITOR_OSCILLATION_PHASE = (0.0, 1.6, 3.2, 4.8)
_COMPETITOR_TREND_SLOPE = (1.00, -0.85, 0.55, -1.25)


def _variant_index(day_index: int, competitor_index: int, salt: int = 0) -> int:
    return day_index + competitor_index * 17 + salt


def _competitor_wave(day_index: int, competitor_index: int, salt: int = 0) -> float:
    idx = competitor_index % len(_COMPETITOR_OSCILLATION_AMPLITUDE)
    amplitude = _COMPETITOR_OSCILLATION_AMPLITUDE[idx]
    period = _COMPETITOR_OSCILLATION_PERIOD[idx] + (salt % 4) * 0.7
    phase = _COMPETITOR_OSCILLATION_PHASE[idx] + salt * 0.13
    angle = 2.0 * math.pi * ((day_index + phase) / max(2.5, period))
    return amplitude * math.sin(angle)


def _wave_int(
    base: int,
    span: float,
    day_index: int,
    competitor_index: int,
    *,
    salt: int = 0,
    minimum: int = 0,
) -> int:
    value = base + span * _competitor_wave(day_index, competitor_index, salt=salt)
    return max(minimum, int(round(value)))


def _wave_float(
    base: float,
    span: float,
    day_index: int,
    competitor_index: int,
    *,
    salt: int = 0,
    minimum: float = 0.0,
    maximum: float | None = None,
) -> float:
    value = base + span * _competitor_wave(day_index, competitor_index, salt=salt)
    if maximum is not None:
        value = min(maximum, value)
    return max(minimum, value)


def _time_trend(
    day_index: int,
    panel_days: int,
    competitor_index: int,
    magnitude: float,
    *,
    salt: int = 0,
) -> float:
    idx = competitor_index % len(_COMPETITOR_TREND_SLOPE)
    centered = day_index - ((panel_days - 1) / 2.0)
    slope = _COMPETITOR_TREND_SLOPE[idx] * (1.0 + (salt % 4) * 0.08)
    normalized = centered / max(1.0, panel_days / 2.0)
    return magnitude * slope * normalized


def _time_trend_int(
    day_index: int,
    panel_days: int,
    competitor_index: int,
    magnitude: int,
    *,
    salt: int = 0,
) -> int:
    return int(round(_time_trend(day_index, panel_days, competitor_index, float(magnitude), salt=salt)))


def _stable_id(prefix: str, competitor: SyntheticCompetitor, week_start: datetime, item_index: int) -> str:
    return f"{prefix}_{competitor.name}_{week_start:%Y%m%d}_{item_index + 1:02d}"


def _percent(part: float, total: float) -> float:
    if total <= 0:
        return 0.0
    return round((part / total) * 100.0, 2)


def _sentiment_label(rng: random.Random) -> str:
    return _SENTIMENTS[int(rng.random() * len(_SENTIMENTS)) % len(_SENTIMENTS)]


def _is_staged_mode_enabled() -> bool:
    return os.getenv("DLT_LOAD_MODE", "staged").strip().lower() in {
        "staged",
        "bucket",
        "filesystem",
    }


def _pick_competitors(config: SyntheticSeedConfig) -> list[SyntheticCompetitor]:
    count = max(1, min(config.competitor_count, len(_COMPETITOR_CATALOG)))
    return list(_COMPETITOR_CATALOG[:count])


def _day_start_utc(config: SyntheticSeedConfig, days_ago: int) -> datetime:
    panel_end = config.panel_end_timestamp
    day = panel_end - timedelta(days=days_ago)
    return day.replace(hour=0, minute=0, second=0, microsecond=0)


def _daily_ingestion_timestamp(config: SyntheticSeedConfig, days_ago: int) -> datetime:
    panel_end = config.panel_end_timestamp
    day = panel_end - timedelta(days=days_ago)
    return day.replace(hour=9, minute=30, second=0, microsecond=0)


def _iso(moment: datetime) -> str:
    return moment.astimezone(timezone.utc).isoformat()


def _optional_text(rng: random.Random, value: str, null_rate: float) -> str | None:
    if rng.random() < null_rate:
        return None
    return value


def _weekly_volume(
    base: int,
    weeks_ago: int,
    competitor_index: int,
    rng: random.Random,
    intensity: float,
) -> int:
    if base <= 0:
        return 0
    seasonality = 1.0 + 0.18 * math.sin((weeks_ago % 12) * (2.0 * math.pi / 12.0))
    rivalry = 1.0 + (competitor_index * 0.07 * intensity)
    shock = 1.0 + (0.30 * intensity if (weeks_ago + competitor_index) % 9 == 0 else 0.0)
    jitter = rng.uniform(0.82, 1.28)
    return max(1, int(round(base * seasonality * rivalry * shock * jitter)))


def _ingestion_event_id(competitor: SyntheticCompetitor, ingested_at: datetime) -> str:
    return f"evt_{competitor.name}_{ingested_at:%Y%m%d}"


def _build_blog_url(base_url: str, week_start: datetime, item_index: int, topic: str) -> str:
    slug = f"{week_start:%Y%m%d}-{item_index + 1}-{topic.replace(' ', '-') }"
    separator = "&" if "?" in base_url else "?"
    return f"{base_url}{separator}article={slug}"


def _title_from_url(url: str) -> str:
    parsed = urlparse(url)
    leaf = parsed.path.rstrip("/").split("/")[-1]
    cleaned = leaf.replace("-", " ").replace("_", " ").strip()
    if not cleaned:
        return "Articulo de blog"
    return cleaned[:1].upper() + cleaned[1:]


def _load_real_blog_articles(
    competitor: SyntheticCompetitor,
    timeout_seconds: int,
    max_articles: int,
) -> list[dict[str, str]]:
    if blog_connector is None:
        return []

    try:
        urls = blog_connector._discover_article_urls_via_sitemap(competitor.blog_base_url, max_urls=max_articles)
        if not urls:
            urls = blog_connector._discover_article_urls_via_links(
                competitor.blog_base_url,
                timeout_seconds=timeout_seconds,
                max_urls=max_articles,
            )
    except Exception as exc:  # noqa: BLE001
        logger.warning("Real blog discovery failed | competitor=%s | error=%s", competitor.name, exc)
        return []

    articles: list[dict[str, str]] = []
    for url in urls:
        try:
            body = blog_connector._extract_body_from_url(url) or ""
        except Exception as exc:  # noqa: BLE001
            logger.debug("Real blog extraction failed | competitor=%s | url=%s | error=%s", competitor.name, url, exc)
            continue

        cleaned = " ".join(body.split())
        if len(cleaned.split()) < 60:
            continue
        articles.append(
            {
                "url": url,
                "title": _title_from_url(url),
                "body": cleaned,
            }
        )

    return articles


def _body_text(
    topic: str,
    audience: str,
    objective: str,
    competitor_name: str,
    day_index: int,
    item_index: int,
) -> str:
    article_code = f"D{day_index + 1:03d}-P{item_index + 1:02d}"
    format_type = _BLOG_FORMATS[(day_index + item_index) % len(_BLOG_FORMATS)]
    action = _BLOG_ACTIONS[(day_index + item_index) % len(_BLOG_ACTIONS)]
    channel = _BLOG_CHANNELS[(day_index + item_index) % len(_BLOG_CHANNELS)]
    trust_delta = 5 + ((day_index + item_index) % 9)
    conversion_delta = 2 + ((day_index + competitor_name.count("_")) % 6)
    return "\n\n".join(
        [
            (
                f"Contexto del mercado ({article_code}): {competitor_name.replace('_', ' ').title()} "
                f"presenta una {format_type} sobre {topic} para {audience}."
            ),
            (
                f"Hallazgos clave: el articulo describe escenarios reales, preguntas frecuentes y una lectura "
                f"comparativa frente a otras entidades para {objective}."
            ),
            (
                f"Plan de accion: se recomienda {action} y coordinar mensajes en {channel} para elevar "
                f"la confianza en {trust_delta}% y mejorar la conversion en {conversion_delta}% durante el dia {day_index + 1}."
            ),
            "Notas editoriales: contenido sintetico para pruebas E2E en ingestion, dbt, dashboards y retrieval del agente.",
        ]
    )


def _base_record(
    competitor: SyntheticCompetitor,
    source_type: str,
    ingested_at: datetime,
    collector_tool: str,
    source_platform: str,
    collection_method: str,
) -> dict:
    ingested_iso = _iso(ingested_at)
    return {
        "competitor_name": competitor.name,
        "industry": competitor.industry,
        "source_type": source_type,
        "ingested_at": ingested_iso,
        "ingestion_date": ingested_at.date().isoformat(),
        "ingestion_event_id": _ingestion_event_id(competitor, ingested_at),
        "collector_tool": collector_tool,
        "source_platform": source_platform,
        "collection_method": collection_method,
        "is_synthetic": True,
        "synthetic_batch_id": f"seed-{ingested_at:%Y%m%d}",
    }


def generate_synthetic_records(config: SyntheticSeedConfig) -> dict[str, list[dict]]:
    rng = random.Random(config.seed)
    competitors = _pick_competitors(config)
    records_by_source: dict[str, list[dict]] = defaultdict(list)
    null_rate = max(0.0, min(config.optional_null_rate, 1.0))
    real_blog_cache: dict[str, list[dict[str, str]]] = {}

    for days_ago in reversed(range(config.panel_days)):
        day_start = _day_start_utc(config, days_ago)
        ingested_at = _daily_ingestion_timestamp(config, days_ago)
        day_index = config.panel_days - days_ago - 1
        for competitor_index, competitor in enumerate(competitors):
            # Keep legacy variable names for existing payload formulas.
            week_start = day_start
            weeks_ago = days_ago
            audience = _AUDIENCES[(competitor_index + day_index) % len(_AUDIENCES)]
            objective = _OBJECTIVES[(competitor_index + day_index) % len(_OBJECTIVES)]

            # One ingestion row per competitor + source + day across all tables.
            blog_count = 1
            news_count = 1
            instagram_count = 1
            tiktok_count = 1
            facebook_count = 1
            linkedin_count = 1
            youtube_count = 1
            semrush_count = 1
            google_ads_count = 1
            meta_ads_count = 1
            tiktok_ads_count = 1
            google_reviews_count = 1
            trustpilot_reviews_count = 1
            glassdoor_reviews_count = 1
            x_posts_count = 1
            web_change_count = 1
            web_vitals_count = 1
            llm_visibility_count = 1

            for item_index in range(blog_count):
                blog_variant = _variant_index(day_index, competitor_index, salt=1)
                topic = _TOPICS[(competitor_index + weeks_ago + item_index) % len(_TOPICS)]
                published_at = week_start + timedelta(days=item_index, hours=10 + competitor_index)
                post_id = _stable_id("blog", competitor, week_start, item_index)
                fallback_body = _body_text(
                    topic,
                    audience,
                    objective,
                    competitor.name,
                    day_index,
                    item_index,
                )
                real_article = None
                if config.prefer_real_blog_body:
                    if competitor.name not in real_blog_cache:
                        real_blog_cache[competitor.name] = _load_real_blog_articles(
                            competitor,
                            timeout_seconds=config.blog_fetch_timeout_seconds,
                            max_articles=config.blog_max_real_articles,
                        )
                    pool = real_blog_cache[competitor.name]
                    if pool:
                        real_article = pool[(day_index + item_index) % len(pool)]

                body_text = real_article["body"] if real_article else fallback_body
                body_word_count = len(body_text.split())
                title = (
                    real_article["title"]
                    if real_article and real_article.get("title")
                    else f"{competitor.name.replace('_', ' ').title()} explica {topic}"
                )
                article_url = (
                    real_article["url"]
                    if real_article and real_article.get("url")
                    else _build_blog_url(competitor.blog_base_url, week_start, item_index, topic)
                )
                records_by_source["blog"].append(
                    {
                        **_base_record(
                            competitor,
                            "blog",
                            ingested_at,
                            collector_tool="trafilatura",
                            source_platform="web",
                            collection_method="crawl",
                        ),
                        "article_id": post_id,
                        "url": article_url,
                        "canonical_url": article_url,
                        "site_domain": competitor.domain,
                        "language": "es",
                        "title": title,
                        "body": body_text,
                        "word_count": body_word_count,
                        "reading_time_minutes": max(1, int(round(body_word_count / 220))),
                        "category": topic,
                        "tags_csv": f"{topic},{objective.replace(' ', '_')},banca",
                        "published_at": _iso(published_at),
                        "extracted_at": _iso(published_at + timedelta(minutes=20)),
                        "author": _optional_text(rng, f"Equipo Editorial {competitor_index + 1}", null_rate),
                        "author_id": f"author_{competitor.name}_{(blog_variant % 4) + 1}",
                        "sentiment_label": _sentiment_label(rng),
                        "sentiment_score": round(rng.uniform(-0.2, 0.8), 3),
                    }
                )

            for item_index in range(news_count):
                news_variant = _variant_index(day_index, competitor_index, salt=2)
                topic = _TOPICS[(competitor_index + weeks_ago + news_variant + 2) % len(_TOPICS)]
                published_at = week_start + timedelta(hours=8 + (news_variant % 4))
                article_id = _stable_id("news", competitor, week_start, item_index)
                records_by_source["newsapi_query"].append(
                    {
                        **_base_record(
                            competitor,
                            "newsapi_query",
                            ingested_at,
                            collector_tool="brand24",
                            source_platform="news",
                            collection_method="api",
                        ),
                        "article_id": article_id,
                        "news_id": f"nid_{article_id}",
                        "query": competitor.news_query,
                        "title": f"{competitor.news_query} impulsa su estrategia de {topic}",
                        "url": f"https://news.example/{competitor.domain}/{week_start:%Y%m%d}/{item_index + 1}",
                        "image_url": f"https://cdn.news.example/images/{article_id}.jpg",
                        "author": _optional_text(rng, f"Redaccion Economia {(news_variant % 5) + 1}", config.optional_null_rate),
                        "language": "es",
                        "country": "es",
                        "domain": "news.example",
                        "source_id": "news_example_es",
                        "source_name": "Noticias Financieras ES",
                        "published_at": _iso(published_at),
                        "content": _optional_text(
                            rng,
                            f"Resumen ampliado de {competitor.news_query} sobre {topic} con impacto en {objective}.",
                            null_rate,
                        ),
                        "description": _optional_text(
                            rng,
                            f"Cobertura sintetica sobre {competitor.news_query} enfocada en {objective} y {topic}.",
                            null_rate,
                        ),
                        "mentions_count": _wave_int(
                            2 + competitor_index + (news_variant % 2),
                            2.2,
                            day_index,
                            competitor_index,
                            salt=2,
                            minimum=1,
                        ),
                        "reach_estimate": _wave_int(
                            35500
                            + competitor_index * 4300
                            + _time_trend_int(day_index, config.panel_days, competitor_index, 4200, salt=72)
                            + (news_variant % 7) * 260,
                            5200.0,
                            day_index,
                            competitor_index,
                            salt=2,
                            minimum=12000,
                        ),
                        "sentiment_label": _sentiment_label(rng),
                        "sentiment_score": round(rng.uniform(-0.4, 0.9), 3),
                    }
                )

            for item_index in range(instagram_count):
                ig_variant = _variant_index(day_index, competitor_index, salt=3)
                posted_at = week_start + timedelta(hours=11 + (ig_variant % 7))
                topic = _TOPICS[(competitor_index + weeks_ago + ig_variant + 3) % len(_TOPICS)]
                post_id = _stable_id("ig", competitor, week_start, item_index)
                likes = _wave_int(
                    124
                    + competitor_index * 26
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 30, salt=73)
                    + (ig_variant % 9),
                    26.0,
                    day_index,
                    competitor_index,
                    salt=3,
                    minimum=35,
                )
                comments = _wave_int(
                    11 + competitor_index * 2 + (ig_variant % 4),
                    6.0,
                    day_index,
                    competitor_index,
                    salt=4,
                    minimum=2,
                )
                shares = _wave_int(
                    7 + competitor_index * 2 + (ig_variant % 3),
                    5.5,
                    day_index,
                    competitor_index,
                    salt=5,
                    minimum=1,
                )
                saves = _wave_int(
                    18 + competitor_index * 3 + (ig_variant % 5),
                    8.0,
                    day_index,
                    competitor_index,
                    salt=6,
                    minimum=3,
                )
                impressions = _wave_int(
                    1950
                    + competitor_index * 250
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 420, salt=74)
                    + (ig_variant % 17) * 30,
                    540.0,
                    day_index,
                    competitor_index,
                    salt=7,
                    minimum=500,
                )
                reach = int(impressions * 0.74)
                interactions = likes + comments + shares + saves
                records_by_source["apify_instagram_handle"].append(
                    {
                        **_base_record(
                            competitor,
                            "apify_instagram_handle",
                            ingested_at,
                            collector_tool="metricool",
                            source_platform="instagram",
                            collection_method="api",
                        ),
                        "post_id": post_id,
                        "account_id": f"1784{competitor_index + 1000}",
                        "handle": competitor.instagram_handle,
                        "post_url": f"https://instagram.example/{competitor.instagram_handle}/p/{week_start:%Y%m%d}{item_index + 1}",
                        "media_type": _MEDIA_TYPES[(ig_variant + 1) % len(_MEDIA_TYPES)],
                        "media_product_type": "FEED",
                        "caption": _optional_text(
                            rng,
                            f"Publicacion en Instagram sobre {topic} para {audience}.",
                            null_rate,
                        ),
                        "likes": likes,
                        "comments": comments,
                        "shares": shares,
                        "saves": saves,
                        "interactions": interactions,
                        "reach": reach,
                        "impressions": impressions,
                        "engagement": round(_percent(interactions, max(1, reach)), 2),
                        "clicks": _wave_int(
                            24 + competitor_index * 4 + (ig_variant % 5),
                            8.0,
                            day_index,
                            competitor_index,
                            salt=8,
                            minimum=3,
                        ),
                        "video_views": int(
                            impressions
                            * _wave_float(
                                0.28 + (ig_variant % 3) * 0.03,
                                0.10,
                                day_index,
                                competitor_index,
                                salt=9,
                                minimum=0.10,
                                maximum=0.75,
                            )
                        ),
                        "hashtags_csv": f"#{topic.replace(' ', '')},#finanzas,#banca",
                        "published_at": _iso(posted_at),
                        "posted_at": _iso(posted_at),
                    }
                )

            for item_index in range(tiktok_count):
                tt_variant = _variant_index(day_index, competitor_index, salt=4)
                posted_at = week_start + timedelta(hours=13 + (tt_variant % 8))
                topic = _TOPICS[(competitor_index + weeks_ago + tt_variant + 4) % len(_TOPICS)]
                video_id = _stable_id("tt", competitor, week_start, item_index)
                views = _wave_int(
                    1650
                    + competitor_index * 220
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 460, salt=75)
                    + (tt_variant % 14) * 44,
                    760.0,
                    day_index,
                    competitor_index,
                    salt=10,
                    minimum=500,
                )
                likes = _wave_int(
                    170 + competitor_index * 28 + (tt_variant % 9),
                    30.0,
                    day_index,
                    competitor_index,
                    salt=11,
                    minimum=20,
                )
                shares = _wave_int(
                    15 + competitor_index * 3 + (tt_variant % 4),
                    8.0,
                    day_index,
                    competitor_index,
                    salt=12,
                    minimum=1,
                )
                comments = _wave_int(
                    18 + competitor_index * 2 + (tt_variant % 4),
                    7.0,
                    day_index,
                    competitor_index,
                    salt=13,
                    minimum=1,
                )
                records_by_source["apify_tiktok_handle"].append(
                    {
                        **_base_record(
                            competitor,
                            "apify_tiktok_handle",
                            ingested_at,
                            collector_tool="apify",
                            source_platform="tiktok",
                            collection_method="scrape",
                        ),
                        "video_id": video_id,
                        "author_id": f"tt_{competitor.tiktok_handle}",
                        "handle": competitor.tiktok_handle,
                        "video_url": f"https://tiktok.example/@{competitor.tiktok_handle}/video/{week_start:%Y%m%d}{item_index + 1}",
                        "description": _optional_text(
                            rng,
                            f"Video breve sobre {topic} orientado a {objective}.",
                            null_rate,
                        ),
                        "likes": likes,
                        "shares": shares,
                        "views": views,
                        "comments": comments,
                        "collect_count": _wave_int(
                            9 + competitor_index * 2 + (tt_variant % 3),
                            4.0,
                            day_index,
                            competitor_index,
                            salt=14,
                            minimum=1,
                        ),
                        "duration_seconds": 18 + (tt_variant % 4) * 7,
                        "music_id": f"music_{(tt_variant % 9) + 1}",
                        "hashtags_csv": f"#{topic.replace(' ', '')},#finanzaspersonales,#tiktokfinance",
                        "engagement_rate": round(_percent(likes + shares + comments, max(1, views)), 2),
                        "play_count": views,
                        "digg_count": likes,
                        "comment_count": comments,
                        "share_count": shares,
                        "create_time": _iso(posted_at),
                        "posted_at": _iso(posted_at),
                    }
                )

            for item_index in range(facebook_count):
                fb_variant = _variant_index(day_index, competitor_index, salt=5)
                posted_at = week_start + timedelta(hours=9 + (fb_variant % 8))
                topic = _TOPICS[(competitor_index + weeks_ago + fb_variant + 5) % len(_TOPICS)]
                post_id = _stable_id("fb", competitor, week_start, item_index)
                likes = _wave_int(
                    82 + competitor_index * 17 + (fb_variant % 10),
                    28.0,
                    day_index,
                    competitor_index,
                    salt=15,
                    minimum=18,
                )
                shares = _wave_int(
                    11 + competitor_index * 3 + (fb_variant % 3),
                    8.0,
                    day_index,
                    competitor_index,
                    salt=16,
                    minimum=1,
                )
                comments = _wave_int(
                    9 + competitor_index * 2 + (fb_variant % 3),
                    7.0,
                    day_index,
                    competitor_index,
                    salt=17,
                    minimum=1,
                )
                impressions = _wave_int(
                    2300
                    + competitor_index * 230
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 500, salt=76)
                    + (fb_variant % 11) * 52,
                    900.0,
                    day_index,
                    competitor_index,
                    salt=18,
                    minimum=700,
                )
                reach = int(impressions * 0.71)
                reactions = likes + int(comments * 0.8)
                records_by_source["apify_facebook_handle"].append(
                    {
                        **_base_record(
                            competitor,
                            "apify_facebook_handle",
                            ingested_at,
                            collector_tool="metricool",
                            source_platform="facebook",
                            collection_method="api",
                        ),
                        "post_id": post_id,
                        "page_id": f"page_{competitor.facebook_page.lower()}",
                        "page": competitor.facebook_page,
                        "post_url": f"https://facebook.example/{competitor.facebook_page}/posts/{week_start:%Y%m%d}{item_index + 1}",
                        "message": _optional_text(
                            rng,
                            f"Actualizacion en Facebook sobre {topic} para {audience}.",
                            null_rate,
                        ),
                        "likes": likes,
                        "shares": shares,
                        "comments": comments,
                        "reactions": reactions,
                        "impressions": impressions,
                        "reach": reach,
                        "clicks": _wave_int(
                            34 + competitor_index * 5 + (fb_variant % 5),
                            11.0,
                            day_index,
                            competitor_index,
                            salt=19,
                            minimum=3,
                        ),
                        "engagement": round(_percent(reactions + comments + shares, max(1, reach)), 2),
                        "video_views": int(
                            impressions
                            * _wave_float(
                                0.20 + (fb_variant % 2) * 0.04,
                                0.18,
                                day_index,
                                competitor_index,
                                salt=20,
                                minimum=0.08,
                                maximum=0.80,
                            )
                        ),
                        "spend": round(
                            _wave_float(
                                26 + competitor_index * 5.2 + (fb_variant % 4),
                                11.0,
                                day_index,
                                competitor_index,
                                salt=21,
                                minimum=4.0,
                            ),
                            2,
                        ),
                        "created": _iso(posted_at),
                        "posted_at": _iso(posted_at),
                    }
                )

            for item_index in range(linkedin_count):
                li_variant = _variant_index(day_index, competitor_index, salt=6)
                posted_at = week_start + timedelta(hours=10 + (li_variant % 9))
                topic = _TOPICS[(competitor_index + weeks_ago + li_variant + 6) % len(_TOPICS)]
                post_id = _stable_id("li", competitor, week_start, item_index)
                likes = _wave_int(
                    58 + competitor_index * 11 + (li_variant % 6),
                    17.0,
                    day_index,
                    competitor_index,
                    salt=22,
                    minimum=10,
                )
                comments = _wave_int(
                    6 + competitor_index * 2 + (li_variant % 3),
                    4.0,
                    day_index,
                    competitor_index,
                    salt=23,
                    minimum=1,
                )
                shares = _wave_int(
                    7 + competitor_index * 2 + (li_variant % 2),
                    4.0,
                    day_index,
                    competitor_index,
                    salt=24,
                    minimum=1,
                )
                impressions = _wave_int(
                    1660
                    + competitor_index * 180
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 410, salt=77)
                    + (li_variant % 8) * 45,
                    440.0,
                    day_index,
                    competitor_index,
                    salt=25,
                    minimum=450,
                )
                unique_impressions = int(impressions * 0.84)
                records_by_source["apify_linkedin_handle"].append(
                    {
                        **_base_record(
                            competitor,
                            "apify_linkedin_handle",
                            ingested_at,
                            collector_tool="metricool",
                            source_platform="linkedin",
                            collection_method="api",
                        ),
                        "post_id": post_id,
                        "organization_id": f"org_{competitor.linkedin_slug.replace('-', '_')}",
                        "company_slug": competitor.linkedin_slug,
                        "post_url": f"https://linkedin.example/company/{competitor.linkedin_slug}/posts/{week_start:%Y%m%d}{item_index + 1}",
                        "title": f"{competitor.name.replace('_', ' ').title()} - {topic}",
                        "description": _optional_text(
                            rng,
                            f"Analisis profesional sobre {topic} para {audience}.",
                            null_rate,
                        ),
                        "text": _optional_text(
                            rng,
                            f"Publicacion en LinkedIn sobre {topic}, con foco en {objective}.",
                            null_rate,
                        ),
                        "likes": likes,
                        "comments": comments,
                        "shares": shares,
                        "impressions": impressions,
                        "unique_impressions": unique_impressions,
                        "engagement": round(_percent(likes + comments + shares, max(1, impressions)), 2),
                        "video_views": int(
                            impressions
                            * _wave_float(
                                0.10 + (li_variant % 2) * 0.03,
                                0.08,
                                day_index,
                                competitor_index,
                                salt=26,
                                minimum=0.02,
                                maximum=0.55,
                            )
                        ),
                        "clicks": _wave_int(
                            18 + competitor_index * 3 + (li_variant % 3),
                            6.0,
                            day_index,
                            competitor_index,
                            salt=27,
                            minimum=2,
                        ),
                        "created": _iso(posted_at),
                        "posted_at": _iso(posted_at),
                    }
                )

            for item_index in range(youtube_count):
                yt_variant = _variant_index(day_index, competitor_index, salt=7)
                posted_at = week_start + timedelta(hours=12 + (yt_variant % 10))
                topic = _TOPICS[(competitor_index + weeks_ago + yt_variant + 7) % len(_TOPICS)]
                video_id = _stable_id("yt", competitor, week_start, item_index)
                views = _wave_int(
                    2200
                    + competitor_index * 280
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 520, salt=78)
                    + (yt_variant % 10) * 75,
                    980.0,
                    day_index,
                    competitor_index,
                    salt=28,
                    minimum=700,
                )
                likes = _wave_int(
                    145 + competitor_index * 20 + (yt_variant % 6),
                    24.0,
                    day_index,
                    competitor_index,
                    salt=29,
                    minimum=20,
                )
                comments = _wave_int(
                    11 + competitor_index * 2 + (yt_variant % 2),
                    5.5,
                    day_index,
                    competitor_index,
                    salt=30,
                    minimum=1,
                )
                records_by_source["apify_youtube_channel"].append(
                    {
                        **_base_record(
                            competitor,
                            "apify_youtube_channel",
                            ingested_at,
                            collector_tool="apify",
                            source_platform="youtube",
                            collection_method="scrape",
                        ),
                        "channel_id": competitor.youtube_channel,
                        "channel_title": competitor.name.replace("_", " ").title(),
                        "video_id": video_id,
                        "video_url": f"https://youtube.example/watch?v={video_id}",
                        "title": f"Consejos sobre {topic} para clientes de {competitor.name.replace('_', ' ').title()}",
                        "description": _optional_text(
                            rng,
                            f"Video sintetico sobre {topic} con enfoque en {objective}.",
                            null_rate,
                        ),
                        "views": views,
                        "likes": likes,
                        "comments": comments,
                        "favorites": int(likes * 0.14),
                        "duration_seconds": 180 + (yt_variant % 5) * 32,
                        "watch_time_minutes": int(views * 1.9),
                        "subscribers_gained": _wave_int(
                            2 + competitor_index + (yt_variant % 2),
                            3.8,
                            day_index,
                            competitor_index,
                            salt=31,
                            minimum=1,
                        ),
                        "published_at": _iso(posted_at),
                        "posted_at": _iso(posted_at),
                    }
                )

            for item_index in range(semrush_count):
                sem_variant = _variant_index(day_index, competitor_index, salt=8)
                organic_traffic = _wave_int(
                    17200
                    + competitor_index * 2050
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 6200, salt=79),
                    2650.0,
                    day_index,
                    competitor_index,
                    salt=32,
                    minimum=5000,
                )
                organic_keywords = _wave_int(
                    1120
                    + competitor_index * 165
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 420, salt=80),
                    220.0,
                    day_index,
                    competitor_index,
                    salt=33,
                    minimum=220,
                )
                adwords_keywords = _wave_int(
                    162
                    + competitor_index * 20
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 60, salt=81),
                    38.0,
                    day_index,
                    competitor_index,
                    salt=34,
                    minimum=40,
                )
                records_by_source["semrush_domain"].append(
                    {
                        **_base_record(
                            competitor,
                            "semrush_domain",
                            ingested_at,
                            collector_tool="semrush",
                            source_platform="web",
                            collection_method="api",
                        ),
                        "domain": competitor.domain,
                        "database": "es",
                        "device": "desktop" if sem_variant % 2 == 0 else "mobile",
                        "organic_keywords": organic_keywords,
                        "organic_traffic": organic_traffic,
                        "organic_cost": round(
                            _wave_float(
                                3900
                                + competitor_index * 510
                                + _time_trend(day_index, config.panel_days, competitor_index, 1100.0, salt=82),
                                760.0,
                                day_index,
                                competitor_index,
                                salt=35,
                                minimum=1200.0,
                            ),
                            2,
                        ),
                        "adwords_keywords": adwords_keywords,
                        "traffic_cost": round(
                            (organic_traffic / 1000.0)
                            * _wave_float(
                                17.6,
                                2.4,
                                day_index,
                                competitor_index,
                                salt=36,
                                minimum=11.0,
                            ),
                            2,
                        ),
                        "backlinks": _wave_int(
                            54500
                            + competitor_index * 8900
                            + _time_trend_int(day_index, config.panel_days, competitor_index, 4600, salt=83),
                            4200.0,
                            day_index,
                            competitor_index,
                            salt=37,
                            minimum=12000,
                        ),
                        "referring_domains": _wave_int(
                            1640
                            + competitor_index * 200
                            + _time_trend_int(day_index, config.panel_days, competitor_index, 170, salt=84),
                            120.0,
                            day_index,
                            competitor_index,
                            salt=38,
                            minimum=350,
                        ),
                        "avg_position": round(
                            _wave_float(
                                6.1
                                + competitor_index * 0.7
                                + _time_trend(day_index, config.panel_days, competitor_index, 0.26, salt=85),
                                0.95,
                                day_index,
                                competitor_index,
                                salt=39,
                                minimum=1.2,
                            ),
                            2,
                        ),
                        "branded_traffic_pct": round(
                            _wave_float(
                                42 + competitor_index * 2.1,
                                5.4,
                                day_index,
                                competitor_index,
                                salt=40,
                                minimum=20.0,
                                maximum=80.0,
                            ),
                            2,
                        ),
                        "non_branded_traffic_pct": round(
                            _wave_float(
                                58 - competitor_index * 2.1,
                                5.4,
                                day_index,
                                competitor_index,
                                salt=41,
                                minimum=20.0,
                                maximum=80.0,
                            ),
                            2,
                        ),
                        "serp_features_count": _wave_int(
                            92
                            + competitor_index * 11
                            + _time_trend_int(day_index, config.panel_days, competitor_index, 36, salt=86),
                            19.0,
                            day_index,
                            competitor_index,
                            salt=42,
                            minimum=10,
                        ),
                    }
                )

            for item_index in range(google_ads_count):
                gads_variant = _variant_index(day_index, competitor_index, salt=11)
                event_at = week_start + timedelta(hours=11 + (gads_variant % 5))
                ad_id = _stable_id("gads", competitor, week_start, item_index)
                impressions = _wave_int(
                    5600
                    + competitor_index * 780
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 2300, salt=87)
                    + (gads_variant % 17) * 42,
                    1180.0,
                    day_index,
                    competitor_index,
                    salt=43,
                    minimum=1200,
                )
                ctr_ratio = _wave_float(
                    0.018 + competitor_index * 0.0015,
                    0.005,
                    day_index,
                    competitor_index,
                    salt=44,
                    minimum=0.009,
                    maximum=0.052,
                )
                clicks = int(impressions * ctr_ratio)
                spend = round(
                    clicks
                    * _wave_float(
                        1.65 + competitor_index * 0.12,
                        0.26,
                        day_index,
                        competitor_index,
                        salt=45,
                        minimum=0.8,
                    ),
                    2,
                )
                records_by_source["google_ads_competitor_daily"].append(
                    {
                        **_base_record(
                            competitor,
                            "google_ads_competitor_daily",
                            ingested_at,
                            collector_tool="google_ads",
                            source_platform="google_ads",
                            collection_method="api",
                        ),
                        "date": event_at.date().isoformat(),
                        "campaign_id": f"camp_{competitor.name}_{(gads_variant % 4) + 1}",
                        "ad_group_id": f"ag_{competitor.name}_{(gads_variant % 6) + 1}",
                        "ad_id": ad_id,
                        "keyword": f"{_PAID_SEGMENTS[(gads_variant + competitor_index) % len(_PAID_SEGMENTS)]} banco",
                        "match_type": ["broad", "phrase", "exact"][gads_variant % 3],
                        "impressions": impressions,
                        "clicks": clicks,
                        "ctr": round(_percent(clicks, impressions), 2),
                        "avg_cpc_est": round(spend / max(1, clicks), 2),
                        "spend_est": spend,
                        "ad_position_est": round(
                            _wave_float(
                                1.35 + competitor_index * 0.16,
                                0.52,
                                day_index,
                                competitor_index,
                                salt=46,
                                minimum=1.0,
                            ),
                            2,
                        ),
                        "device": ["mobile", "desktop"][gads_variant % 2],
                        "geo": _REGIONS_ES[gads_variant % len(_REGIONS_ES)],
                        "ad_copy_text": f"Oferta {_PAID_SEGMENTS[gads_variant % len(_PAID_SEGMENTS)]}: condiciones especiales esta semana.",
                        "ad_copy_sentiment": "promotional",
                        "landing_page": f"https://{competitor.domain}/landing/{_PAID_SEGMENTS[gads_variant % len(_PAID_SEGMENTS)]}",
                        "segment": _PAID_SEGMENTS[(gads_variant + 2) % len(_PAID_SEGMENTS)],
                    }
                )

            for item_index in range(meta_ads_count):
                meta_variant = _variant_index(day_index, competitor_index, salt=13)
                event_at = week_start + timedelta(hours=13 + (meta_variant % 4))
                ad_id = _stable_id("metaads", competitor, week_start, item_index)
                impressions = _wave_int(
                    5000
                    + competitor_index * 680
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 2050, salt=88)
                    + (meta_variant % 13) * 50,
                    1040.0,
                    day_index,
                    competitor_index,
                    salt=47,
                    minimum=900,
                )
                meta_ctr_ratio = _wave_float(
                    0.015 + competitor_index * 0.0013,
                    0.004,
                    day_index,
                    competitor_index,
                    salt=48,
                    minimum=0.007,
                    maximum=0.040,
                )
                clicks = int(impressions * meta_ctr_ratio)
                spend = round(
                    clicks
                    * _wave_float(
                        1.26 + competitor_index * 0.10,
                        0.24,
                        day_index,
                        competitor_index,
                        salt=49,
                        minimum=0.6,
                    ),
                    2,
                )
                records_by_source["meta_ads_creatives_daily"].append(
                    {
                        **_base_record(
                            competitor,
                            "meta_ads_creatives_daily",
                            ingested_at,
                            collector_tool="meta_ads",
                            source_platform="meta_ads",
                            collection_method="api",
                        ),
                        "date": event_at.date().isoformat(),
                        "ad_id": ad_id,
                        "page_id": f"page_{competitor.facebook_page.lower()}",
                        "platform": ["facebook", "instagram"][meta_variant % 2],
                        "creative_type": ["video", "image", "carousel"][meta_variant % 3],
                        "creative_text": f"{competitor.name.replace('_', ' ').title()}: descubre ventajas en {_PAID_SEGMENTS[meta_variant % len(_PAID_SEGMENTS)]}.",
                        "creative_sentiment": ["emotional", "promotional"][meta_variant % 2],
                        "impressions_est": impressions,
                        "clicks_est": clicks,
                        "spend_est": spend,
                        "cpm_est": round((spend / max(1, impressions)) * 1000, 2),
                        "cpc_est": round(spend / max(1, clicks), 2),
                        "audience_hint": ["familias", "jovenes", "pymes"][meta_variant % 3],
                        "geo": _REGIONS_ES[(meta_variant + 1) % len(_REGIONS_ES)],
                        "objective": ["traffic", "leads", "awareness"][meta_variant % 3],
                        "start_date": event_at.date().isoformat(),
                        "end_date": (event_at + timedelta(days=7)).date().isoformat(),
                    }
                )

            for item_index in range(tiktok_ads_count):
                ttads_variant = _variant_index(day_index, competitor_index, salt=17)
                event_at = week_start + timedelta(hours=15 + (ttads_variant % 4))
                ad_id = _stable_id("ttads", competitor, week_start, item_index)
                impressions = _wave_int(
                    4700
                    + competitor_index * 640
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 1880, salt=89)
                    + (ttads_variant % 11) * 48,
                    920.0,
                    day_index,
                    competitor_index,
                    salt=50,
                    minimum=800,
                )
                views = int(
                    impressions
                    * _wave_float(
                        0.40,
                        0.11,
                        day_index,
                        competitor_index,
                        salt=51,
                        minimum=0.15,
                        maximum=0.92,
                    )
                )
                clicks = int(
                    impressions
                    * _wave_float(
                        0.012 + competitor_index * 0.0011,
                        0.003,
                        day_index,
                        competitor_index,
                        salt=52,
                        minimum=0.005,
                        maximum=0.032,
                    )
                )
                spend = round(
                    clicks
                    * _wave_float(
                        1.15 + competitor_index * 0.08,
                        0.22,
                        day_index,
                        competitor_index,
                        salt=53,
                        minimum=0.55,
                    ),
                    2,
                )
                records_by_source["tiktok_ads_competitor_daily"].append(
                    {
                        **_base_record(
                            competitor,
                            "tiktok_ads_competitor_daily",
                            ingested_at,
                            collector_tool="tiktok_ads",
                            source_platform="tiktok_ads",
                            collection_method="api",
                        ),
                        "date": event_at.date().isoformat(),
                        "campaign_id": f"ttcamp_{competitor.name}_{(ttads_variant % 4) + 1}",
                        "ad_id": ad_id,
                        "impressions_est": impressions,
                        "views": views,
                        "video_view_rate": round(_percent(views, impressions), 2),
                        "clicks": clicks,
                        "spend_est": spend,
                        "cpc_est": round(spend / max(1, clicks), 2),
                        "creative_theme": ["oferta", "educativo", "testimonio"][ttads_variant % 3],
                        "segment": _PAID_SEGMENTS[(ttads_variant + 1) % len(_PAID_SEGMENTS)],
                        "geo": _REGIONS_ES[(ttads_variant + 2) % len(_REGIONS_ES)],
                    }
                )

            for item_index in range(google_reviews_count):
                grev_variant = _variant_index(day_index, competitor_index, salt=19)
                event_at = week_start + timedelta(hours=10 + (grev_variant % 8))
                rating = int(
                    round(
                        _wave_float(
                            3.4 + competitor_index * 0.08,
                            1.15,
                            day_index,
                            competitor_index,
                            salt=54,
                            minimum=1.0,
                            maximum=5.0,
                        )
                    )
                )
                records_by_source["google_reviews_events"].append(
                    {
                        **_base_record(
                            competitor,
                            "google_reviews_events",
                            ingested_at,
                            collector_tool="google_reviews",
                            source_platform="reviews",
                            collection_method="api",
                        ),
                        "review_id": _stable_id("grev", competitor, week_start, item_index),
                        "review_date": event_at.date().isoformat(),
                        "rating": rating,
                        "review_text": f"Resena sobre servicio de {competitor.name.replace('_', ' ')} en {_REGIONS_ES[grev_variant % len(_REGIONS_ES)]}.",
                        "sentiment_label": "positive" if rating >= 4 else ("neutral" if rating == 3 else "negative"),
                        "sentiment_score": round((rating - 3) / 2, 3),
                        "topic_tags": [
                            "atencion_cliente,app_movil,tiempos_respuesta",
                            "comisiones,claridad,documentacion",
                            "oficina_digital,usabilidad,notificaciones",
                        ][grev_variant % 3],
                        "location": _REGIONS_ES[(grev_variant + 3) % len(_REGIONS_ES)],
                        "replied_flag": grev_variant % 2 == 0,
                        "response_time_hours": _wave_int(
                            10 + (grev_variant % 3),
                            9.0,
                            day_index,
                            competitor_index,
                            salt=55,
                            minimum=2,
                        ),
                    }
                )

            for item_index in range(trustpilot_reviews_count):
                trev_variant = _variant_index(day_index, competitor_index, salt=23)
                event_at = week_start + timedelta(hours=11 + (trev_variant % 7))
                rating = int(
                    round(
                        _wave_float(
                            3.3 + competitor_index * 0.10,
                            1.05,
                            day_index,
                            competitor_index,
                            salt=56,
                            minimum=1.0,
                            maximum=5.0,
                        )
                    )
                )
                records_by_source["trustpilot_reviews_events"].append(
                    {
                        **_base_record(
                            competitor,
                            "trustpilot_reviews_events",
                            ingested_at,
                            collector_tool="trustpilot",
                            source_platform="reviews",
                            collection_method="api",
                        ),
                        "review_id": _stable_id("trev", competitor, week_start, item_index),
                        "review_date": event_at.date().isoformat(),
                        "rating": rating,
                        "title": f"Experiencia con {competitor.name.replace('_', ' ').title()}",
                        "text": f"Opinion de cliente sobre productos de {_PAID_SEGMENTS[trev_variant % len(_PAID_SEGMENTS)]}.",
                        "sentiment_label": "positive" if rating >= 4 else ("neutral" if rating == 3 else "negative"),
                        "sentiment_score": round((rating - 3) / 2, 3),
                        "topic_tags": [
                            "comisiones,transparencia,soporte",
                            "onboarding,servicio,trato",
                            "digital,experiencia,rapidez",
                        ][trev_variant % 3],
                        "country": "ES",
                    }
                )

            for item_index in range(glassdoor_reviews_count):
                gd_variant = _variant_index(day_index, competitor_index, salt=29)
                event_at = week_start + timedelta(hours=12 + (gd_variant % 6))
                rating = int(
                    round(
                        _wave_float(
                            3.2 + competitor_index * 0.08,
                            1.0,
                            day_index,
                            competitor_index,
                            salt=57,
                            minimum=1.0,
                            maximum=5.0,
                        )
                    )
                )
                records_by_source["glassdoor_reviews_events"].append(
                    {
                        **_base_record(
                            competitor,
                            "glassdoor_reviews_events",
                            ingested_at,
                            collector_tool="glassdoor",
                            source_platform="reviews",
                            collection_method="api",
                        ),
                        "review_id": _stable_id("gdrev", competitor, week_start, item_index),
                        "review_date": event_at.date().isoformat(),
                        "rating": rating,
                        "pros_text": _GLASSDOOR_PROS[gd_variant % len(_GLASSDOOR_PROS)],
                        "cons_text": _GLASSDOOR_CONS[gd_variant % len(_GLASSDOOR_CONS)],
                        "sentiment_label": "positive" if rating >= 4 else ("neutral" if rating == 3 else "negative"),
                        "sentiment_score": round((rating - 3) / 2, 3),
                        "topic_tags": "cultura,compensacion,carrera",
                        "role_family": ["tech", "operations", "sales"][gd_variant % 3],
                        "geo": _REGIONS_ES[(gd_variant + 4) % len(_REGIONS_ES)],
                    }
                )

            for item_index in range(x_posts_count):
                x_variant = _variant_index(day_index, competitor_index, salt=31)
                event_at = week_start + timedelta(hours=16 + (x_variant % 6))
                impressions = _wave_int(
                    1650
                    + competitor_index * 250
                    + _time_trend_int(day_index, config.panel_days, competitor_index, 840, salt=90)
                    + (x_variant % 9) * 45,
                    760.0,
                    day_index,
                    competitor_index,
                    salt=58,
                    minimum=450,
                )
                reach = int(impressions * 0.78)
                reposts = _wave_int(
                    8 + competitor_index * 2 + (x_variant % 3),
                    8.0,
                    day_index,
                    competitor_index,
                    salt=59,
                    minimum=1,
                )
                replies = _wave_int(
                    7 + competitor_index * 2 + (x_variant % 3),
                    7.0,
                    day_index,
                    competitor_index,
                    salt=60,
                    minimum=1,
                )
                likes = _wave_int(
                    56 + competitor_index * 10 + (x_variant % 4),
                    20.0,
                    day_index,
                    competitor_index,
                    salt=61,
                    minimum=9,
                )
                records_by_source["x_posts_daily"].append(
                    {
                        **_base_record(
                            competitor,
                            "x_posts_daily",
                            ingested_at,
                            collector_tool="x",
                            source_platform="x",
                            collection_method="api",
                        ),
                        "post_id": _stable_id("x", competitor, week_start, item_index),
                        "created_at": _iso(event_at),
                        "text": f"Actualizacion de {competitor.name.replace('_', ' ')} sobre {_TOPICS[x_variant % len(_TOPICS)]}.",
                        "impressions": impressions,
                        "reach": reach,
                        "likes": likes,
                        "replies": replies,
                        "reposts": reposts,
                        "quotes": 3 + (x_variant % 9),
                        "followers_count": 85000
                        + competitor_index * 12000
                        + _time_trend_int(day_index, config.panel_days, competitor_index, 2600, salt=91),
                        "geo_hint": _REGIONS_ES[x_variant % len(_REGIONS_ES)],
                    }
                )

            for item_index in range(web_change_count):
                wchg_variant = _variant_index(day_index, competitor_index, salt=37)
                event_at = week_start + timedelta(hours=7 + (wchg_variant % 6))
                change_type = _CHANGE_TYPES[(wchg_variant + weeks_ago) % len(_CHANGE_TYPES)]
                old_value = "2.95% TIN" if change_type == "price_change" else "Condiciones estandar"
                new_value = "2.75% TIN" if change_type == "price_change" else "Condiciones mejoradas"
                records_by_source["web_page_change_events"].append(
                    {
                        **_base_record(
                            competitor,
                            "web_page_change_events",
                            ingested_at,
                            collector_tool="web_monitor",
                            source_platform="web",
                            collection_method="crawl",
                        ),
                        "event_id": _stable_id("wchg", competitor, week_start, item_index),
                        "url": f"https://{competitor.domain}/productos/{_PAID_SEGMENTS[wchg_variant % len(_PAID_SEGMENTS)]}",
                        "page_type": ["pricing", "product", "landing"][wchg_variant % 3],
                        "change_type": change_type,
                        "old_value": old_value,
                        "new_value": new_value,
                        "changed_at": _iso(event_at),
                        "severity": ["high", "medium", "low"][wchg_variant % 3],
                        "product_area": _PAID_SEGMENTS[(wchg_variant + 1) % len(_PAID_SEGMENTS)],
                    }
                )

            for item_index in range(web_vitals_count):
                wv_variant = _variant_index(day_index, competitor_index, salt=41)
                event_at = week_start + timedelta(hours=6 + (wv_variant % 5))
                records_by_source["web_vitals_daily"].append(
                    {
                        **_base_record(
                            competitor,
                            "web_vitals_daily",
                            ingested_at,
                            collector_tool="web_vitals",
                            source_platform="web",
                            collection_method="api",
                        ),
                        "date": event_at.date().isoformat(),
                        "url_group": ["home", "product", "pricing"][wv_variant % 3],
                        "lcp": round(
                            _wave_float(
                                1.74 + competitor_index * 0.17,
                                0.26,
                                day_index,
                                competitor_index,
                                salt=62,
                                minimum=1.0,
                            ),
                            2,
                        ),
                        "inp": round(
                            _wave_float(
                                124 + competitor_index * 10,
                                24.0,
                                day_index,
                                competitor_index,
                                salt=63,
                                minimum=75.0,
                            ),
                            1,
                        ),
                        "cls": round(
                            _wave_float(
                                0.05 + competitor_index * 0.008,
                                0.020,
                                day_index,
                                competitor_index,
                                salt=64,
                                minimum=0.015,
                                maximum=0.25,
                            ),
                            3,
                        ),
                        "ttfb": round(
                            _wave_float(
                                0.45 + competitor_index * 0.05,
                                0.11,
                                day_index,
                                competitor_index,
                                salt=65,
                                minimum=0.2,
                            ),
                            2,
                        ),
                        "perf_score": _wave_int(
                            80 + competitor_index * 2,
                            7.5,
                            day_index,
                            competitor_index,
                            salt=66,
                            minimum=42,
                        ),
                        "indexed_pages": _wave_int(
                            4050
                            + competitor_index * 410
                            + _time_trend_int(day_index, config.panel_days, competitor_index, 360, salt=92),
                            190.0,
                            day_index,
                            competitor_index,
                            salt=67,
                            minimum=800,
                        ),
                        "new_indexed_pages": _wave_int(
                            13 + competitor_index * 2,
                            4.2,
                            day_index,
                            competitor_index,
                            salt=68,
                            minimum=2,
                        ),
                    }
                )

            for item_index in range(llm_visibility_count):
                llm_variant = _variant_index(day_index, competitor_index, salt=43)
                event_at = week_start + timedelta(hours=18 + (llm_variant % 4))
                mention_signal = _wave_float(
                    0.62 - competitor_index * 0.04,
                    0.22,
                    day_index,
                    competitor_index,
                    salt=69,
                    minimum=0.0,
                    maximum=1.0,
                )
                mentioned_flag = mention_signal > 0.38
                rank = (
                    _wave_int(
                        3 + (competitor_index % 2),
                        2.0,
                        day_index,
                        competitor_index,
                        salt=70,
                        minimum=1,
                    )
                    if mentioned_flag
                    else None
                )
                records_by_source["llm_visibility_events"].append(
                    {
                        **_base_record(
                            competitor,
                            "llm_visibility_events",
                            ingested_at,
                            collector_tool="llm_visibility",
                            source_platform="llm",
                            collection_method="api",
                        ),
                        "event_id": _stable_id("llm", competitor, week_start, item_index),
                        "date": event_at.date().isoformat(),
                        "llm_name": _LLM_NAMES[(llm_variant + competitor_index) % len(_LLM_NAMES)],
                        "query_cluster": _PAID_SEGMENTS[(llm_variant + 2) % len(_PAID_SEGMENTS)],
                        "mentioned_flag": mentioned_flag,
                        "rank_in_response": rank,
                        "citation_source": ["blog", "news", "official_site"][llm_variant % 3],
                        "sentiment_label": _sentiment_label(rng),
                        "confidence": round(
                            _wave_float(
                                0.58 + competitor_index * 0.04,
                                0.12,
                                day_index,
                                competitor_index,
                                salt=71,
                                minimum=0.2,
                                maximum=0.98,
                            ),
                            2,
                        ),
                    }
                )

    return dict(records_by_source)


def _build_pipeline(config: SyntheticSeedConfig) -> dlt.Pipeline:
    pipeline_kwargs = {
        "pipeline_name": config.pipeline_name,
        "destination": "bigquery",
        "dataset_name": config.dataset_name,
    }

    # Ensure BigQuery location is always europe-southwest1 (Madrid) unless
    # explicitly overridden — dlt defaults to US if this env var is absent.
    os.environ.setdefault("DESTINATION__BIGQUERY__LOCATION", "europe-southwest1")

    # Keep dlt write target aligned with GCP_PROJECT_ID for local ADC runs.
    # Without this override, dlt may write to the ADC default project instead.
    gcp_project_id = os.getenv("GCP_PROJECT_ID", "").strip()
    if gcp_project_id:
        os.environ.setdefault(
            "DESTINATION__BIGQUERY__CREDENTIALS__PROJECT_ID", gcp_project_id
        )

    if _is_staged_mode_enabled():
        staging_bucket_url = (
            os.getenv("DLT_STAGING_BUCKET_URL")
            or os.getenv("DESTINATION__FILESYSTEM__BUCKET_URL")
        )
        if staging_bucket_url:
            os.environ.setdefault("DESTINATION__FILESYSTEM__BUCKET_URL", staging_bucket_url)
            pipeline_kwargs["staging"] = "filesystem"
            logger.info("Synthetic seed load mode: staged | bucket=%s", staging_bucket_url)
        else:
            logger.warning(
                "DLT_LOAD_MODE=staged but no staging bucket configured. Falling back to direct BigQuery load."
            )
    else:
        logger.info("Synthetic seed load mode: direct BigQuery")

    return dlt.pipeline(**pipeline_kwargs)


def run() -> int:
    config = SyntheticSeedConfig.from_env()
    records_by_source = generate_synthetic_records(config)
    pipeline = _build_pipeline(config)

    logger.info(
        "Synthetic seed start | competitors=%d | days=%d | panel_end=%s | write_disposition=%s | dataset=%s",
        config.competitor_count,
        config.panel_days,
        config.panel_end_timestamp.date().isoformat(),
        config.write_disposition,
        config.dataset_name,
    )

    for source_type, records in records_by_source.items():
        load_info = pipeline.run(
            records,
            table_name=source_type,
            write_disposition=config.write_disposition,
        )
        logger.info(
            "Synthetic seed loaded | table=%s | records=%d | load_id=%s",
            source_type,
            len(records),
            getattr(load_info, "load_id", "n/a"),
        )

    total_records = sum(len(records) for records in records_by_source.values())
    logger.info(
        "Synthetic seed complete | source_types=%d | total_records=%d",
        len(records_by_source),
        total_records,
    )
    return 0


if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s - %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S",
    )
    sys.exit(run())