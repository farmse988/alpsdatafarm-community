
_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def neutralize_spreadsheet_formulas(rows: list[dict]) -> list[dict]:
    """
    Return a deep-ish copy of rows with string cells guarded against
    spreadsheet formula injection. JSON export must not use this.
    """
    out = []
    for row in rows:
        safe = {}
        for key, value in row.items():
            if isinstance(value, str) and value.startswith(_FORMULA_PREFIXES):
                safe[key] = "'" + value
            else:
                safe[key] = value
        out.append(safe)
    return out