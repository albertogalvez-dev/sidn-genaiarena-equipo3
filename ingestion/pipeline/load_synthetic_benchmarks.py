from __future__ import annotations

import argparse
import csv
import logging
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable

from google.api_core.exceptions import NotFound
from google.cloud import bigquery

logger = logging.getLogger(__name__)

_DEFAULT_DATASET = "dev_synthetic_benchmarks"
_DEFAULT_LOCATION = "europe-southwest1"


def _clean(value: str | None) -> str:
    return (value or "").strip()


def _parse_timestamp_utc(value: str) -> str:
    raw = _clean(value)
    parsed = datetime.strptime(raw, "%Y-%m-%d %H:%M:%S UTC")
    return parsed.replace(tzinfo=timezone.utc).isoformat()


def _parse_month_date(value: str) -> str:
    raw = _clean(value)
    parsed = datetime.strptime(raw, "%m/%Y")
    return parsed.date().isoformat()


def _parse_int(value: str | None) -> int | None:
    raw = _clean(value)
    if not raw:
        return None
    normalized = raw.replace(".", "").replace(",", "")
    if normalized.startswith("+"):
        normalized = normalized[1:]
    if not normalized.lstrip("-").isdigit():
        raise ValueError(f"Invalid integer value: {value!r}")
    return int(normalized)


def _parse_float(value: str | None) -> float | None:
    raw = _clean(value)
    if not raw:
        return None

    normalized = raw.replace(" ", "")
    if "," in normalized and "." in normalized:
        if normalized.rfind(",") > normalized.rfind("."):
            normalized = normalized.replace(".", "").replace(",", ".")
        else:
            normalized = normalized.replace(",", "")
    elif "," in normalized:
        normalized = normalized.replace(".", "").replace(",", ".")

    try:
        return float(normalized)
    except ValueError as exc:
        raise ValueError(f"Invalid float value: {value!r}") from exc


def _iter_csv_rows(csv_path: Path):
    with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        for line_no, row in enumerate(reader, start=2):
            yield line_no, row


def _parse_ia_ranking(row: dict[str, str]) -> dict[str, object]:
    return {
        "competitor_name": _clean(row.get("competitor_name")),
        "generated_at": _parse_timestamp_utc(row.get("generated_at", "")),
        "rrss_score": _parse_float(row.get("rrss")),
        "web_seo_score": _parse_float(row.get("web_seo")),
        "paid_media_score": _parse_float(row.get("paid_media")),
        "news_orm_score": _parse_float(row.get("news_orm")),
    }


def _parse_keywords_monthly(row: dict[str, str]) -> dict[str, object]:
    month_label = _clean(row.get("month"))
    return {
        "month_label": month_label,
        "month_date": _parse_month_date(month_label),
        "keyword": _clean(row.get("keyword")),
        "competitor_name": _clean(row.get("empresa")),
        "search_volume": _parse_int(row.get("vol")),
        "position": _parse_int(row.get("pos")),
    }


def _parse_llm_visibility(row: dict[str, str]) -> dict[str, object]:
    return {
        "competitor_name": _clean(row.get("competitor_name")),
        "generated_at": _parse_timestamp_utc(row.get("generated_at", "")),
        "citation_score": _parse_float(row.get("citancion")),
        "mentions_score": _parse_float(row.get("mentions")),
        "llm": _clean(row.get("llm")),
    }


def _parse_rrss_daily(row: dict[str, str]) -> dict[str, object]:
    return {
        "competitor_name": _clean(row.get("competitor_name")),
        "generated_at": _parse_timestamp_utc(row.get("generated_at", "")),
        "impressions": _parse_int(row.get("impressions")),
        "reach": _parse_int(row.get("reach")),
        "likes": _parse_int(row.get("likes")),
        "comments": _parse_int(row.get("comments")),
        "shares": _parse_int(row.get("shares")),
        "follows": _parse_int(row.get("follows")),
        "region": _clean(row.get("reg")),
        "engagement": _parse_float(row.get("engagement")),
        "platform": _clean(row.get("red_social")),
        "ia_sentiment_score": _parse_float(row.get("ia_sent_score")),
        "ia_sentiment_label": _clean(row.get("ia_sent")),
    }


def _parse_viralidad(row: dict[str, str]) -> dict[str, object]:
    return {
        "competitor_name": _clean(row.get("competitor_name")),
        "generated_at": _parse_timestamp_utc(row.get("generated_at", "")),
        "content": _clean(row.get("content")),
        "virality": _parse_float(row.get("virality")),
        "vvr": _parse_float(row.get("vvr")),
        "platform": _clean(row.get("red_social")),
    }


def _parse_web_performance(row: dict[str, str]) -> dict[str, object]:
    return {
        "competitor_name": _clean(row.get("competitor_name")),
        "generated_at": _parse_timestamp_utc(row.get("generated_at", "")),
        "impressions": _parse_int(row.get("impressions")),
        "clicks": _parse_int(row.get("clicks")),
        "conversions": _parse_int(row.get("conversions")),
        "paid_traffic": _parse_int(row.get("paid_traffic")),
        "organic_traffic": _parse_int(row.get("organic_traffic")),
        "ctr": _parse_float(row.get("ctr")),
        "device": _clean(row.get("device")),
        "region": _clean(row.get("reg")),
    }


RowParser = Callable[[dict[str, str]], dict[str, object]]


TABLE_SPECS: list[dict[str, object]] = [
    {
        "csv_file": "ia_ranking_sectores.csv",
        "table_name": "synthetic_ia_ranking",
        "parser": _parse_ia_ranking,
        "schema": [
            bigquery.SchemaField("competitor_name", "STRING"),
            bigquery.SchemaField("generated_at", "TIMESTAMP"),
            bigquery.SchemaField("rrss_score", "FLOAT64"),
            bigquery.SchemaField("web_seo_score", "FLOAT64"),
            bigquery.SchemaField("paid_media_score", "FLOAT64"),
            bigquery.SchemaField("news_orm_score", "FLOAT64"),
            bigquery.SchemaField("source_file", "STRING"),
            bigquery.SchemaField("loaded_at", "TIMESTAMP"),
        ],
    },
    {
        "csv_file": "keywords.csv",
        "table_name": "synthetic_keywords_monthly",
        "parser": _parse_keywords_monthly,
        "schema": [
            bigquery.SchemaField("month_label", "STRING"),
            bigquery.SchemaField("month_date", "DATE"),
            bigquery.SchemaField("keyword", "STRING"),
            bigquery.SchemaField("competitor_name", "STRING"),
            bigquery.SchemaField("search_volume", "INT64"),
            bigquery.SchemaField("position", "INT64"),
            bigquery.SchemaField("source_file", "STRING"),
            bigquery.SchemaField("loaded_at", "TIMESTAMP"),
        ],
    },
    {
        "csv_file": "llm.csv",
        "table_name": "synthetic_llm_visibility",
        "parser": _parse_llm_visibility,
        "schema": [
            bigquery.SchemaField("competitor_name", "STRING"),
            bigquery.SchemaField("generated_at", "TIMESTAMP"),
            bigquery.SchemaField("citation_score", "FLOAT64"),
            bigquery.SchemaField("mentions_score", "FLOAT64"),
            bigquery.SchemaField("llm", "STRING"),
            bigquery.SchemaField("source_file", "STRING"),
            bigquery.SchemaField("loaded_at", "TIMESTAMP"),
        ],
    },
    {
        "csv_file": "rrss.csv",
        "table_name": "synthetic_rrss_daily",
        "parser": _parse_rrss_daily,
        "schema": [
            bigquery.SchemaField("competitor_name", "STRING"),
            bigquery.SchemaField("generated_at", "TIMESTAMP"),
            bigquery.SchemaField("impressions", "INT64"),
            bigquery.SchemaField("reach", "INT64"),
            bigquery.SchemaField("likes", "INT64"),
            bigquery.SchemaField("comments", "INT64"),
            bigquery.SchemaField("shares", "INT64"),
            bigquery.SchemaField("follows", "INT64"),
            bigquery.SchemaField("region", "STRING"),
            bigquery.SchemaField("engagement", "FLOAT64"),
            bigquery.SchemaField("platform", "STRING"),
            bigquery.SchemaField("ia_sentiment_score", "FLOAT64"),
            bigquery.SchemaField("ia_sentiment_label", "STRING"),
            bigquery.SchemaField("source_file", "STRING"),
            bigquery.SchemaField("loaded_at", "TIMESTAMP"),
        ],
    },
    {
        "csv_file": "viralidad.csv",
        "table_name": "synthetic_viralidad",
        "parser": _parse_viralidad,
        "schema": [
            bigquery.SchemaField("competitor_name", "STRING"),
            bigquery.SchemaField("generated_at", "TIMESTAMP"),
            bigquery.SchemaField("content", "STRING"),
            bigquery.SchemaField("virality", "FLOAT64"),
            bigquery.SchemaField("vvr", "FLOAT64"),
            bigquery.SchemaField("platform", "STRING"),
            bigquery.SchemaField("source_file", "STRING"),
            bigquery.SchemaField("loaded_at", "TIMESTAMP"),
        ],
    },
    {
        "csv_file": "web.csv",
        "table_name": "synthetic_web_performance",
        "parser": _parse_web_performance,
        "schema": [
            bigquery.SchemaField("competitor_name", "STRING"),
            bigquery.SchemaField("generated_at", "TIMESTAMP"),
            bigquery.SchemaField("impressions", "INT64"),
            bigquery.SchemaField("clicks", "INT64"),
            bigquery.SchemaField("conversions", "INT64"),
            bigquery.SchemaField("paid_traffic", "INT64"),
            bigquery.SchemaField("organic_traffic", "INT64"),
            bigquery.SchemaField("ctr", "FLOAT64"),
            bigquery.SchemaField("device", "STRING"),
            bigquery.SchemaField("region", "STRING"),
            bigquery.SchemaField("source_file", "STRING"),
            bigquery.SchemaField("loaded_at", "TIMESTAMP"),
        ],
    },
]


def _build_rows(csv_path: Path, parser: RowParser, loaded_at_iso: str) -> list[dict[str, object]]:
    rows: list[dict[str, object]] = []
    for line_no, raw_row in _iter_csv_rows(csv_path):
        try:
            row = parser(raw_row)
        except Exception as exc:  # noqa: BLE001
            raise ValueError(f"{csv_path.name}:{line_no}: {exc}") from exc
        row["source_file"] = csv_path.name
        row["loaded_at"] = loaded_at_iso
        rows.append(row)
    return rows


def _ensure_dataset(client: bigquery.Client, dataset_name: str, location: str) -> None:
    dataset_id = f"{client.project}.{dataset_name}"
    try:
        dataset = client.get_dataset(dataset_id)
        existing_location = (dataset.location or "").lower()
        expected_location = location.lower()
        if existing_location and existing_location != expected_location:
            raise RuntimeError(
                f"Dataset {dataset_id} exists in {dataset.location}, expected {location}."
            )
        logger.info("Using existing dataset: %s (%s)", dataset_id, dataset.location)
    except NotFound:
        dataset = bigquery.Dataset(dataset_id)
        dataset.location = location
        client.create_dataset(dataset, exists_ok=True)
        logger.info("Created dataset: %s (%s)", dataset_id, location)


def _load_table(
    client: bigquery.Client,
    dataset_name: str,
    table_name: str,
    rows: list[dict[str, object]],
    schema: list[bigquery.SchemaField],
) -> int:
    table_id = f"{client.project}.{dataset_name}.{table_name}"
    job_config = bigquery.LoadJobConfig(
        schema=schema,
        write_disposition=bigquery.WriteDisposition.WRITE_TRUNCATE,
        create_disposition=bigquery.CreateDisposition.CREATE_IF_NEEDED,
    )
    job = client.load_table_from_json(rows, table_id, job_config=job_config)
    job.result()
    table = client.get_table(table_id)
    return int(table.num_rows)


def _parse_args() -> argparse.Namespace:
    ingestion_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Load external synthetic benchmark CSVs into BigQuery."
    )
    parser.add_argument(
        "--project-id",
        default=os.getenv("GCP_PROJECT_ID"),
        help="Target GCP project ID. Falls back to ADC default when omitted.",
    )
    parser.add_argument(
        "--dataset",
        default=os.getenv("BQ_SYNTHETIC_DATASET", _DEFAULT_DATASET),
        help=f"Target BigQuery dataset. Default: {_DEFAULT_DATASET}",
    )
    parser.add_argument(
        "--location",
        default=os.getenv("DESTINATION__BIGQUERY__LOCATION", _DEFAULT_LOCATION),
        help=f"BigQuery dataset location. Default: {_DEFAULT_LOCATION}",
    )
    parser.add_argument(
        "--source-dir",
        default=str(ingestion_root / "synthetic_data"),
        help="Directory containing input CSV files.",
    )
    return parser.parse_args()


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    args = _parse_args()

    source_dir = Path(args.source_dir).resolve()
    if not source_dir.exists():
        raise FileNotFoundError(f"Source directory not found: {source_dir}")

    client = bigquery.Client(project=args.project_id) if args.project_id else bigquery.Client()
    logger.info("BigQuery project: %s", client.project)
    logger.info("Source directory: %s", source_dir)

    _ensure_dataset(client, args.dataset, args.location)
    loaded_at_iso = datetime.now(timezone.utc).isoformat()

    loaded_tables: list[tuple[str, int]] = []
    for spec in TABLE_SPECS:
        csv_file = str(spec["csv_file"])
        table_name = str(spec["table_name"])
        parser = spec["parser"]
        schema = spec["schema"]

        csv_path = source_dir / csv_file
        if not csv_path.exists():
            raise FileNotFoundError(f"CSV file not found: {csv_path}")

        rows = _build_rows(csv_path, parser, loaded_at_iso)
        loaded_count = _load_table(client, args.dataset, table_name, rows, schema)
        loaded_tables.append((table_name, loaded_count))
        logger.info("Loaded %s rows into %s", loaded_count, table_name)

    logger.info("Synthetic benchmark load complete.")
    print("Loaded tables:")
    for table_name, row_count in loaded_tables:
        print(f"- {table_name}: {row_count} rows")


if __name__ == "__main__":
    main()
