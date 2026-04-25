# =============================================================================
# tests/embeddings/conftest.py
#
# WHAT THIS FILE DOES:
#   Pre-populates sys.modules with MagicMock stubs for vertexai and its
#   submodules BEFORE any test module in this directory is imported.
#
# WHY IT IS NEEDED:
#   google-cloud-aiplatform triggers a KeyboardInterrupt on Windows during
#   its __init__.py import chain (hundreds of protobuf-generated files call
#   importlib.metadata.packages_distributions() which hits OS-level file
#   scanning). This is the same known issue seen with dbt-bigquery in this
#   environment. The library imports correctly on Linux (where CI runs).
#
#   By pre-populating sys.modules before embeddings.pipeline.run is imported,
#   the top-level `from vertexai.language_models import ...` in run.py
#   resolves to MagicMock attributes instead of triggering the real import.
#   Individual tests then patch those module-level names as needed.
#
# IN CI (ubuntu-latest):
#   sys.modules will not have "vertexai" pre-populated, so the real library
#   is imported and tested against the actual Vertex AI SDK.
# =============================================================================

import sys
from unittest.mock import MagicMock

# Only stub if not already loaded (allows CI to use the real package).
_mocks = {
    "vertexai": MagicMock(),
    "vertexai.language_models": MagicMock(),
}
for mod_name, mock in _mocks.items():
    sys.modules.setdefault(mod_name, mock)
