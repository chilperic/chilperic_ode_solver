"""Refresh the ?v=<hash> cache key of one or more site assets in every HTML page.

The key is the first 12 hex digits of the SHA-256 of the asset, as the release tools write it.
    python3 tools/rehash_asset.py site/shared/platform.js [more assets ...]
"""
import hashlib
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / "site"
for asset in sys.argv[1:]:
    a = Path(asset).resolve()
    new = hashlib.sha256(a.read_bytes()).hexdigest()[:12]
    name = re.escape(a.name)
    n = 0
    for html in SITE.rglob("*.html"):
        s = html.read_text(encoding="utf-8")
        t = re.sub(rf'({name}\?v=)[0-9a-f]{{12}}', rf'\g<1>{new}', s)
        if t != s:
            html.write_text(t, encoding="utf-8"); n += 1
    print(f"{a.name}: v={new} in {n} pages")
