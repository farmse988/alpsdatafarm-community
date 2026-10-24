import json

from analytics_core.canonical import (
    CANONICALIZATION_VERSION,
    canonical_bytes,
    canonical_rows,
    sha256_hex,
)


def _fixture():
    return [
        {"sample_id": 2, "final_data": 10.5, "site": "B"},
        {"sample_id": 1, "final_data": 3.0, "site": "A", "comment": None},
    ]


def test_version_constant():
    assert CANONICALIZATION_VERSION == "c1"


def test_hash_stable_across_calls():
    rows = _fixture()
    assert sha256_hex(rows) == sha256_hex(rows)


def test_hash_independent_of_dict_key_order():
    a = [{"b": 1, "a": 2, "sample_id": 1}]
    b = [{"sample_id": 1, "a": 2, "b": 1}]
    assert sha256_hex(a) == sha256_hex(b)


def test_hash_independent_of_row_order():
    a = _fixture()
    b = list(reversed(_fixture()))
    assert sha256_hex(a) == sha256_hex(b)


def test_value_change_changes_hash():
    a = _fixture()
    b = _fixture()
    b[0] = {**b[0], "final_data": 99.0}
    assert sha256_hex(a) != sha256_hex(b)


def test_canonical_bytes_is_utf8_json_array():
    raw = canonical_bytes(_fixture())
    data = json.loads(raw.decode("utf-8"))
    assert isinstance(data, list)
    assert data[0]["sample_id"] == 1  # sorted by sample_id


def test_missing_keys_become_null():
    rows = canonical_rows(
        [
            {"sample_id": 1, "x": 1},
            {"sample_id": 2, "y": 2},
        ]
    )
    assert rows[0]["y"] is None
    assert rows[1]["x"] is None