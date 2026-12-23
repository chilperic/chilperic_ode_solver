"""T(): text as SVG path data from the cached outlines in tools/brand/letter-outlines.json (no font needed).

Used by tools/logo_family.py in chilperic.github.io for taglines and the social card.
"""
import json
import re
from pathlib import Path

GLYPHS = json.loads((Path(__file__).resolve().parent / "brand" / "letter-outlines.json").read_text(encoding="utf-8"))


def T(font, text, size, x=0, y=0):
    key = f"{font}|{text}|{size}"
    if key not in GLYPHS:
        raise KeyError(f"no cached outline for {key}; add it to letter-outlines.json")
    out, k = [], 0
    for t in re.findall(r"[MLQCZ]|-?[0-9.]+", GLYPHS[key]["d"]):
        if t in "MLQCZ":
            k = 0
            out.append(t)
        else:
            out.append(f"{float(t) + (x if k % 2 == 0 else y):.2f}")
            k += 1
    return {"d": " ".join(out), "adv": GLYPHS[key]["adv"]}
