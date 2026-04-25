# =============================================================================
# ingestion/config/loader.py
#
# WHAT THIS FILE DOES:
#   Reads competitors.yaml from disk, validates it against the schema rules
#   defined in schema.py, and returns a clean Python list of competitors
#   that the pipeline can loop over.
#
# THINK OF IT AS:
#   The "front door" of the pipeline. Every run starts here. If the config
#   is broken, the pipeline stops with a clear message. If it is fine,
#   the pipeline gets a ready-to-use list of competitors and their sources.
#
# HOW TO USE:
#   from ingestion.config.loader import load_competitors, active_sources
#
#   competitors = load_competitors()          # loads ingestion/competitors.yaml
#   for competitor in competitors:
#       for source_type, value in active_sources(competitor).items():
#           # source_type = "blog", "apify_instagram_handle", etc.
#           # value       = the URL, handle, or query string
#           pass
#
# TO LOAD A DIFFERENT CONFIG FILE (e.g. in tests):
#   load_competitors(config_path=Path("path/to/test_competitors.yaml"))
# =============================================================================

from __future__ import annotations

from pathlib import Path

import yaml

from ingestion.config.schema import Competitor, CompetitorConfig

# Default config path relative to repo root.
_DEFAULT_CONFIG_PATH = Path(__file__).parents[2] / "ingestion" / "competitors.yaml"


def load_competitors(config_path: Path | None = None) -> list[Competitor]:
    """
    Load and validate competitors.yaml.

    Args:
        config_path: Explicit path to competitors.yaml. Defaults to
                     ingestion/competitors.yaml relative to repo root.

    Returns:
        Validated list of Competitor objects ready for pipeline iteration.

    Raises:
        FileNotFoundError: If the config file does not exist at the expected path.
        ValueError: If the YAML structure fails Pydantic validation (missing
                    required fields, empty competitor list, etc.).
    """
    path = config_path or _DEFAULT_CONFIG_PATH

    if not path.exists():
        raise FileNotFoundError(
            f"competitors.yaml not found at {path}. "
            "Create it from the template in ingestion/competitors.yaml."
        )

    with path.open("r", encoding="utf-8") as fh:
        raw = yaml.safe_load(fh)

    if not raw:
        raise ValueError(f"competitors.yaml at {path} is empty or invalid YAML.")

    config = CompetitorConfig.model_validate(raw)
    return config.competitors


def active_sources(competitor: Competitor) -> dict[str, str]:
    """
    Return only the sources that are configured (non-None) for a competitor.

    Use this in pipeline iteration to skip missing source keys without
    conditional logic scattered across connectors.

    Example:
        for source_type, source_value in active_sources(competitor).items():
            connector = get_connector(source_type)
            connector.extract(competitor, source_value)
    """
    return {
        key: value
        for key, value in competitor.sources.model_dump().items()
        if value is not None
    }
