"""Canonical serialization for analytical export rows (version c1)."""

from __future__ import annotations

import hashlib
import json
import math
from datetime import date, datetime
from decimal import Decimal
from typing import Any

CANONICALIZATION_VERSION = "c1"

# Stable row order (must match typical export identity)
_ROW_SORT_KEYS = ("sample_id", "lab_id", "analysis_type", "site", "depth")


def _normalize_value(value: Any) -> Any:
    if value is None:
        return None
    if isinstance(value, bool):
        return value
    if isinstance(value, int) and not isinstance(value, bool):
        return value
    if isinstance(value, datetime):
        # always UTC-naive ISO; if aware, convert to UTC first in callers
        return value.replace(microsecond=0).isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return format(value, "f")
    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value):
            return None
        return format(value, ".15g")
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    if isinstance(value, dict):
        return {
            str(k): _normalize_value(v)
            for k, v in sorted(value.items(), key=lambda x: str(x[0]))
        }
    if isinstance(value, (list, tuple)):
        return [_normalize_value(v) for v in value]
    # str, and anything else stringified stably
    if isinstance(value, str):
        return value
    return str(value)


def _row_sort_key(row: dict) -> tuple:
    parts = []
    for k in _ROW_SORT_KEYS:
        v = row.get(k)
        parts.append((k, "" if v is None else str(v)))
    return tuple(parts)


def canonical_rows(rows: list[dict]) -> list[dict]:
    """Normalize values, union keys, sort keys per row, sort rows."""
    if not rows:
        return []

    all_keys = sorted({str(k) for row in rows for k in row.keys()})

    normalized: list[dict] = []
    for row in rows:
        item = {key: _normalize_value(row.get(key)) for key in all_keys}
        normalized.append(item)

    normalized.sort(key=_row_sort_key)
    return normalized


def canonical_bytes(rows: list[dict]) -> bytes:
    data = canonical_rows(rows)
    text = json.dumps(
        data,
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
        allow_nan=False,  # fail loud if NaN slipped through
    )
    return text.encode("utf-8")


def sha256_hex(rows: list[dict]) -> str:
    return hashlib.sha256(canonical_bytes(rows)).hexdigest()