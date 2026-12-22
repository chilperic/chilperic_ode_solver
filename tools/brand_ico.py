"""Pack site/fokode.ico (16, 32, 48 px) from the PNGs made by tools/brand_raster.js."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "site"
brand = ROOT / "assets" / "brand"
im = [Image.open(brand / n).convert("RGBA") for n in ("_48.png", "fokode-32.png", "fokode-16.png")]
im[0].save(ROOT / "fokode.ico", sizes=[(48, 48), (32, 32), (16, 16)], append_images=im[1:])
(brand / "_48.png").unlink()
print("wrote fokode.ico")
