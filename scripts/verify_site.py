"""Pre-deploy integrity verifier for nextosrsupgrade.com (public/ static assets).

Usage:
  python scripts/verify_site.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "public"
REQUIRED = [
    "index.html",
    "ads.txt",
    "privacy.html",
    "robots.txt",
    "sitemap.xml",
    "js/app.js",
    "js/data.js",
    "js/dps.js",
    "js/osrs3d.js",
    "data/all-gear.json",
]


def main() -> int:
    errors: list[str] = []
    for rel in REQUIRED:
        p = ROOT / rel
        if not p.exists() or p.stat().st_size == 0:
            errors.append(f"Missing or empty: {rel}")

    idx = (ROOT / "index.html").read_text(encoding="utf-8") if (ROOT / "index.html").exists() else ""
    for needle in ("ca-pub-1421922359984193", "Not affiliated with Jagex", "/privacy.html", "importmap"):
        if needle not in idx:
            errors.append(f"index.html missing required marker: {needle}")

    ads = (ROOT / "ads.txt").read_text(encoding="utf-8") if (ROOT / "ads.txt").exists() else ""
    if "pub-1421922359984193" not in ads:
        errors.append("ads.txt missing Publisher ID")

    gear_p = ROOT / "data" / "all-gear.json"
    if gear_p.exists():
        try:
            g = json.loads(gear_p.read_text(encoding="utf-8"))
            if len(g) < 4000:
                errors.append(f"all-gear.json unexpectedly small: {len(g)} items")
            else:
                print(f"[OK] all-gear.json: {len(g)} equippable OSRS items")
        except Exception as e:
            errors.append(f"all-gear.json invalid JSON: {e}")

    if errors:
        for err in errors:
            print(f"[FAIL] {err}")
        return 1
    print("[PASS] nextosrsupgrade.com passed all pre-deploy checks.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
