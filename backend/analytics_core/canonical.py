"""Canonical serialization for analytical export rows (version c1).

Rules (what the SHA-256 digest of a snapshot depends on):

  values   None -> null; bool and int unchanged; float -> 15 significant
           digits, non-finite -> null, negative zero -> "0"; Decimal ->
           fixed-point string, non-finite -> null; datetime -> ISO 8601
           without microseconds, timezone-aware values converted to UTC
           and made naive first; date -> ISO 8601; bytes -> UTF-8 text;
           dict/list recursively; str -> Unicode NFC; anything else ->
           str().
  rows     keys united across all rows (missing -> null); rows sorted by
           _ROW_SORT_KEYS compared as strings, ties broken by the full
           serialised row, so the order never depends on database order.
  output   compact UTF-8 JSON with sorted keys, no NaN.
"""

from __future__ import annotations

import hashlib
import json
import math
import unicodedata
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Any

CANONICALIZATION_VERSION = "c1"

# Primary row order; ties are broken by the complete serialised row.
_ROW_SORT_KEYS = ("sample_id", "lab_id", "analysis_type", "site", "depth")


def _normalize_value(value: Any) -> Any:
    if value is None:
        return None
    if isinstance(value, bool):
        return value
    if isinstance(value, int):
        return value
    if isinstance(value, datetime):
        if value.tzinfo is not None:
            value = value.astimezone(timezone.utc).replace(tzinfo=None)
        return value.replace(microsecond=0).isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        if not value.is_finite():
            return None
        return format(value, "f")
    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value):
            return None
        if value == 0:
            return "0"  # avoids "-0" for negative zero
        return format(value, ".15g")
    if isinstance(value, bytes):
        return unicodedata.normalize("NFC", value.decode("utf-8", errors="replace"))
    if isinstance(value, dict):
        return {
            unicodedata.normalize("NFC", str(k)): _normalize_value(v)
            for k, v in sorted(value.items(), key=lambda x: str(x[0]))
        }
    if isinstance(value, (list, tuple)):
        return [_normalize_value(v) for v in value]
    if isinstance(value, str):
        return unicodedata.normalize("NFC", value)
    return unicodedata.normalize("NFC", str(value))


def _row_sort_key(row: dict) -> tuple:
    primary = tuple(
        "" if row.get(k) is None else str(row.get(k)) for k in _ROW_SORT_KEYS
    )
    # tie-breaker: the whole (already normalised) row
    tail = json.dumps(
        row, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    )
    return (*primary, tail)


def canonical_rows(rows: list[dict]) -> list[dict]:
    """Normalize values, union keys, sort rows."""
    if not rows:
        return []

    all_keys = sorted({unicodedata.normalize("NFC", str(k)) for row in rows for k in row})

    normalized: list[dict] = []
    for row in rows:
        lookup = {unicodedata.normalize("NFC", str(k)): v for k, v in row.items()}
        normalized.append({key: _normalize_value(lookup.get(key)) for key in all_keys})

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