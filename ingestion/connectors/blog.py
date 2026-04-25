# =============================================================================
# ingestion/connectors/blog.py
#
# WHAT THIS FILE DOES:
#   Fetches recent blog entries from RSS/Atom feeds and extracts article text.
#
# APPROACH:
#   1) Discover candidate feed URLs from the configured blog page URL.
#   2) Parse the first feed that yields entries (feedparser).
#   3) For each entry link, extract readable article text (trafilatura).
#
# SOURCE KEY in competitors.yaml: blog
# =============================================================================

import logging
import os
import re
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.parse import urljoin, urlparse

import feedparser
import requests
import trafilatura

from ingestion.config.schema import Competitor

logger = logging.getLogger(__name__)

SOURCE_TYPE = "blog"
_DEFAULT_MAX_ARTICLES = 20
_RSS_HINT_RE = re.compile(
    r'<link[^>]+type=["\']application/(?:rss\+xml|atom\+xml)["\'][^>]*href=["\']([^"\']+)["\']',
    re.IGNORECASE,
)
_BLOGISH_PATH_TOKENS = ("/blog", "/actualidad", "/noticias")
_NON_ARTICLE_TOKENS = ("/tag/", "/category/", "/categoria/", "/page/")
_NON_ARTICLE_EXACT_PATHS = {"/blog", "/actualidad", "/noticias"}
_FEED_SUFFIXES = ("/feed", "/rss", "/rss.xml", "/feed.xml", "/atom.xml")


def _normalize_blog_url(source_url: str) -> str:
    raw = (source_url or "").strip()
    parsed = urlparse(raw)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return raw

    path = (parsed.path or "").rstrip("/")
    lowered_path = path.lower()

    normalized_path = path
    for suffix in _FEED_SUFFIXES:
        if lowered_path.endswith(suffix):
            normalized_path = path[: len(path) - len(suffix)].rstrip("/")
            break

    if normalized_path:
        return f"{parsed.scheme}://{parsed.netloc}{normalized_path}"
    return f"{parsed.scheme}://{parsed.netloc}"


def _candidate_feed_urls(blog_url: str) -> list[str]:
    base = blog_url.rstrip("/")
    candidates = [
        blog_url,
        f"{base}/feed",
        f"{base}/rss",
        f"{base}/rss.xml",
        f"{base}/feed.xml",
    ]

    seen: set[str] = set()
    deduped: list[str] = []
    for url in candidates:
        if url and url not in seen:
            seen.add(url)
            deduped.append(url)
    return deduped


def _discover_feed_urls(blog_url: str, timeout_seconds: int) -> list[str]:
    discovered: list[str] = []
    try:
        response = requests.get(blog_url, timeout=timeout_seconds)
        if response.ok and response.text:
            for href in _RSS_HINT_RE.findall(response.text):
                discovered.append(urljoin(blog_url, href))
    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed HTML feed discovery for %s: %s", blog_url, exc)

    for url in _candidate_feed_urls(blog_url):
        if url not in discovered:
            discovered.append(url)

    return discovered


def _same_host(candidate_host: str, base_host: str) -> bool:
    candidate = candidate_host.lower().removeprefix("www.")
    base = base_host.lower().removeprefix("www.")
    return candidate == base


def _is_blogish_article_url(url: str, base_host: str) -> bool:
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"}:
        return False
    if not _same_host(parsed.netloc, base_host):
        return False

    path = (parsed.path or "").lower()
    normalized_path = path.rstrip("/") or "/"
    if normalized_path in _NON_ARTICLE_EXACT_PATHS:
        return False
    if not any(token in path for token in _BLOGISH_PATH_TOKENS):
        return False
    if any(token in path for token in _NON_ARTICLE_TOKENS):
        return False
    return True


def _discover_article_urls_via_sitemap(blog_url: str, max_urls: int) -> list[str]:
    parsed = urlparse(blog_url)
    base = f"{parsed.scheme}://{parsed.netloc}" if parsed.scheme and parsed.netloc else blog_url
    host = urlparse(base).netloc
    if not host:
        return []

    try:
        from trafilatura.sitemaps import sitemap_search
    except Exception as exc:  # noqa: BLE001
        logger.warning("Sitemap discovery unavailable: %s", exc)
        return []

    sitemap_candidates = [
        blog_url,
        f"{base}/sitemap.xml",
        f"{base}/sitemap_index.xml",
    ]

    seen: set[str] = set()
    article_urls: list[str] = []
    for sitemap_url in sitemap_candidates:
        try:
            urls = sitemap_search(sitemap_url) or []
        except Exception as exc:  # noqa: BLE001
            logger.debug("sitemap_search failed | url=%s | error=%s", sitemap_url, exc)
            continue

        for url in urls:
            if url in seen:
                continue
            seen.add(url)
            if _is_blogish_article_url(url, host):
                article_urls.append(url)
                if len(article_urls) >= max_urls:
                    return article_urls

    return article_urls


def _discover_article_urls_via_links(blog_url: str, timeout_seconds: int, max_urls: int) -> list[str]:
    parsed = urlparse(blog_url)
    host = parsed.netloc
    if not host:
        return []

    try:
        html = requests.get(blog_url, timeout=timeout_seconds)
    except Exception as exc:  # noqa: BLE001
        logger.debug("link discovery request failed | url=%s | error=%s", blog_url, exc)
        return []

    if not html.ok or not html.text:
        return []

    hrefs = re.findall(r'href=["\']([^"\']+)["\']', html.text, flags=re.IGNORECASE)
    seen: set[str] = set()
    article_urls: list[str] = []
    for href in hrefs:
        absolute = urljoin(blog_url, href)
        if absolute in seen:
            continue
        seen.add(absolute)
        if _is_blogish_article_url(absolute, host):
            article_urls.append(absolute)
            if len(article_urls) >= max_urls:
                break
    return article_urls


def _parse_published_at(entry: object) -> str | None:
    published = getattr(entry, "published", None) or getattr(entry, "updated", None)
    if not published:
        return None
    try:
        parsed = parsedate_to_datetime(published)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc).isoformat()
    except Exception:  # noqa: BLE001
        return None


def _extract_body_from_url(url: str) -> str | None:
    downloaded = trafilatura.fetch_url(url)
    if not downloaded:
        return None
    return trafilatura.extract(downloaded, include_comments=False, include_tables=False)


def extract(competitor: Competitor, source_value: str) -> list[dict]:
    """
    Fetch and extract articles from a competitor's blog URL.

    Args:
        competitor:   Competitor config object (provides name and industry).
        source_value: Root blog URL from competitors.yaml (e.g. https://example.com/blog).

    Returns:
        list[dict] of raw article records. Each record contains the four standard
        dimensions (competitor_name, industry, source_type, ingested_at) plus
        blog-specific fields (url, title, body, published_at, author).

    Uses RSS/Atom feeds when available and extracts article text with trafilatura.
    Returns an empty list if no feed entries are available.
    """
    max_articles = int(os.getenv("BLOG_MAX_ARTICLES", str(_DEFAULT_MAX_ARTICLES)))
    timeout_seconds = int(os.getenv("BLOG_FETCH_TIMEOUT_SECONDS", "15"))

    normalized_source = _normalize_blog_url(source_value)
    logger.info(
        "blog.extract | competitor=%s | source_url=%s | normalized_url=%s | max_articles=%d",
        competitor.name,
        source_value,
        normalized_source,
        max_articles,
    )

    feed_urls: list[str] = []
    for discovery_seed in (source_value, normalized_source):
        if not discovery_seed:
            continue
        for feed_url in _discover_feed_urls(discovery_seed, timeout_seconds=timeout_seconds):
            if feed_url not in feed_urls:
                feed_urls.append(feed_url)

    logger.info(
        "blog.extract feed candidates | competitor=%s | count=%d",
        competitor.name,
        len(feed_urls),
    )

    parsed_feed = None
    feed_url_used = None

    for feed_url in feed_urls:
        parsed = feedparser.parse(feed_url)
        if parsed.entries:
            parsed_feed = parsed
            feed_url_used = feed_url
            break

    records: list[dict] = []
    now_iso = datetime.now(timezone.utc).isoformat()
    if parsed_feed:
        logger.info(
            "blog.extract discovery method | competitor=%s | method=feed | url=%s",
            competitor.name,
            feed_url_used,
        )
        for entry in parsed_feed.entries[:max_articles]:
            article_url = getattr(entry, "link", None)
            if not article_url:
                continue

            body = _extract_body_from_url(article_url) or getattr(entry, "summary", None) or ""
            title = getattr(entry, "title", None)
            author = getattr(entry, "author", None)

            records.append(
                {
                    "competitor_name": competitor.name,
                    "industry": competitor.industry,
                    "source_type": SOURCE_TYPE,
                    "ingested_at": now_iso,
                    "url": article_url,
                    "title": title,
                    "body": body,
                    "published_at": _parse_published_at(entry),
                    "author": author,
                }
            )
    else:
        article_urls = _discover_article_urls_via_sitemap(normalized_source, max_urls=max_articles)
        discovery_method = "sitemap"
        if not article_urls:
            article_urls = _discover_article_urls_via_links(
                normalized_source,
                timeout_seconds=timeout_seconds,
                max_urls=max_articles,
            )
            discovery_method = "links"

        if not article_urls:
            logger.warning(
                "No blog URLs found for %s using feed/sitemap/link discovery",
                normalized_source,
            )
            return []

        logger.info(
            "blog.extract discovery fallback | competitor=%s | method=%s | urls=%d",
            competitor.name,
            discovery_method,
            len(article_urls),
        )

        for article_url in article_urls:
            body = _extract_body_from_url(article_url) or ""
            if len(body.strip()) < 100:
                continue
            records.append(
                {
                    "competitor_name": competitor.name,
                    "industry": competitor.industry,
                    "source_type": SOURCE_TYPE,
                    "ingested_at": now_iso,
                    "url": article_url,
                    "title": None,
                    "body": body,
                    "published_at": None,
                    "author": None,
                }
            )

    logger.info(
        "blog.extract complete | competitor=%s | records=%d | feed=%s",
        competitor.name,
        len(records),
        feed_url_used,
    )
    return records
