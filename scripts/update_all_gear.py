"""Rebuild public/data/all-gear.json from OSRS Wiki's official DPS calculator equipment database.

Usage:
  python scripts/update_all_gear.py
"""

from __future__ import annotations

import json
from pathlib import Path
import requests

SRC_URL = "https://raw.githubusercontent.com/weirdgloop/osrs-dps-calc/main/cdn/json/equipment.json"
SLOT_MAP = {
    "head": "head", "cape": "cape", "neck": "neck", "ammo": "ammo",
    "weapon": "weapon", "body": "body", "shield": "offhand",
    "legs": "legs", "hands": "hands", "feet": "boots", "ring": "ring",
}


def main() -> None:
    raw = requests.get(SRC_URL, timeout=25).json()
    out: dict[str, dict] = {}
    seen: set[tuple[str, str]] = set()

    for it in raw:
        slot = SLOT_MAP.get(it.get("slot"))
        if not slot:
            continue
        name = (it.get("name") or "").strip()
        ver = (it.get("version") or "").strip()
        if not name:
            continue
        disp = f"{name} ({ver})" if ver and ver.lower() not in name.lower() else name
        dk = (slot, disp.lower())
        if dk in seen:
            continue
        seen.add(dk)

        off = it.get("offensive") or {}
        bon = it.get("bonuses") or {}
        stab, slash, crush = int(off.get("stab") or 0), int(off.get("slash") or 0), int(off.get("crush") or 0)
        atk = max(stab, slash, crush)
        rng_atk = int(off.get("ranged") or 0)
        mag_atk = int(off.get("magic") or 0)
        stren = int(bon.get("str") or 0)
        rng_str = int(bon.get("ranged_str") or 0)
        mag_dmg = round(float(bon.get("magic_str") or 0) / 10.0, 1)
        pray = int(bon.get("prayer") or 0)
        img = (it.get("image") or "").strip().replace(" ", "_")
        iid = int(it.get("id") or 0)

        entry: dict = {"slot": slot, "name": disp, "icon": img}
        for k, v in (("atk", atk), ("str", stren), ("rngAtk", rng_atk), ("rngStr", rng_str), ("magAtk", mag_atk), ("magDmg", mag_dmg), ("pray", pray)):
            if v:
                entry[k] = v

        if slot == "weapon":
            cat = (it.get("category") or "").lower()
            if rng_atk > max(atk, mag_atk) or any(w in cat for w in ("bow", "crossbow", "thrown", "chinchompa", "blowpipe", "dart", "knife")):
                style = "ranged"
            elif mag_atk > max(atk, rng_atk) or any(w in cat for w in ("staff", "wand", "powered", "trident", "sceptre")):
                style = "magic"
            elif stab >= slash and stab >= crush:
                style = "stab"
            elif crush > slash:
                style = "crush"
            else:
                style = "slash"
            entry["style"] = style
            entry["speed"] = int(it.get("speed") or 4) or 4
            if it.get("isTwoHanded"):
                entry["twoHand"] = True
            lname = name.lower()
            if "osmumten" in lname and "fang" in lname:
                entry["doubleRoll"] = True
            elif "twisted bow" in lname:
                entry["tbowScale"] = True
            elif "tumeken" in lname and "shadow" in lname:
                entry["shadowTriple"] = True
            elif "faerdhinen" in lname:
                entry["crystalSet"] = True

        out[f"i_{iid}"] = entry

    dst = Path(__file__).resolve().parent.parent / "public" / "data" / "all-gear.json"
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    print(f"Updated {dst}: {len(out)} items ({dst.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
