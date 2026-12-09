# table8_serialisations.py
# Reproduces Table 8: the same export in four serialisations gives four
# different file hashes but one canonical digest (canonicalisation c1).
# The API returns compact JSON, so "As received" and "Compact" coincide.
# Run from the repository root after 05_model.R has written
# analysis/results/export_raw.json.

import hashlib
import importlib.util
import json
import random
import sys
import time

# ── tiny spinner ────────────────────────────────────────────────────────────
SPINNER = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"
COLORS = {
    "reset": "\033[0m",
    "dim": "\033[2m",
    "cyan": "\033[36m",
    "green": "\033[32m",
    "yellow": "\033[33m",
    "bold": "\033[1m",
}

def spin(msg: str, duration: float = 0.6):
    """Kurze Braille-Spinner-Animation."""
    end = time.time() + duration
    i = 0
    while time.time() < end:
        sys.stdout.write(f"\r{COLORS['cyan']}{SPINNER[i % len(SPINNER)]}{COLORS['reset']} {msg}")
        sys.stdout.flush()
        time.sleep(0.08)
        i += 1
    sys.stdout.write("\r" + " " * (len(msg) + 4) + "\r")
    sys.stdout.flush()

# ── load canonical ──────────────────────────────────────────────────────────
spec = importlib.util.spec_from_file_location(
    "canonical", "backend/analytics_core/canonical.py")  # adjust path
canonical = importlib.util.module_from_spec(spec)
spec.loader.exec_module(canonical)
sha256_hex = canonical.sha256_hex

# ── main ────────────────────────────────────────────────────────────────────
print(f"\n{COLORS['bold']}{COLORS['cyan']}▶ Table 8 – Serialisations{COLORS['reset']}\n")

spin("loading export_raw.json …")
raw = open("analysis/results/export_raw.json", "rb").read()
data = json.loads(raw)["data"]
reference = sha256_hex(data)

print(f"{COLORS['dim']}canonical digest (as received):{COLORS['reset']} "
      f"{COLORS['green']}{reference}{COLORS['reset']}\n")

def dump(obj, **kw):
    return json.dumps(obj, ensure_ascii=False, **kw).encode("utf-8")

variants = {"As received": raw}
variants["Compact"] = dump(json.loads(raw), separators=(",", ":"))
variants["Pretty-printed"] = dump(json.loads(raw), indent=2)

rev = json.loads(raw)
rev["data"] = [dict(reversed(list(r.items()))) for r in rev["data"]]
variants["Keys reversed"] = dump(rev)

shuf = json.loads(raw)
random.Random(1).shuffle(shuf["data"])
variants["Rows shuffled"] = dump(shuf)

print(f"{'Variant':<16} {'File hash':<12} {'Canonical'}")
print(f"{COLORS['dim']}{'─'*16} {'─'*12} {'─'*12}{COLORS['reset']}")

for name, b in variants.items():
    spin(f"hashing {name} …", duration=0.35)
    file_hash = hashlib.sha256(b).hexdigest()
    canon = sha256_hex(json.loads(b)["data"])
    assert canon == reference, f"canonical digest differs for {name}"

    # farbige Ausgabe: file-hash gelb, canonical grün
    print(f"{name:<16} "
          f"{COLORS['yellow']}{file_hash[:8]}…{COLORS['reset']}  "
          f"{COLORS['green']}{canon[:8]}…{COLORS['reset']}")

print(f"\n{COLORS['green']}✓ all variants share the same canonical digest{COLORS['reset']}\n")