"""FokoLab script wordmark: Dancing Script Bold outlines (SIL OFL, fontsource 5.3.1) as the base,
grown into the subjects: leaves and a tendril on the F, a nucleus in the first o, a sunflower
(Vogel phyllotaxis, golden angle) in the second o, a root system under the L, and a phase-space
trajectory spiralling out of the b. Glyph outlines: tools/fokolab-script-glyphs.json, made by
tools/fokolab_script_glyphs.js (opentype.js). Run: python3 tools/fokoscript.py
"""
import json, math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "site" / "assets" / "brand"
G = json.loads((ROOT / "tools" / "fokolab-script-glyphs.json").read_text())


def leaf(x, y, L, ang, c, vein="#ffffff"):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    tx, ty = x + L * ux, y + L * uy; w = L * .38
    p1 = (x + L * .3 * ux + w * nx, y + L * .3 * uy + w * ny); p2 = (x + L * .75 * ux + w * .6 * nx, y + L * .75 * uy + w * .6 * ny)
    q1 = (x + L * .3 * ux - w * nx, y + L * .3 * uy - w * ny); q2 = (x + L * .75 * ux - w * .6 * nx, y + L * .75 * uy - w * .6 * ny)
    return (f'<path d="M{x:.1f} {y:.1f}C{p1[0]:.1f} {p1[1]:.1f} {p2[0]:.1f} {p2[1]:.1f} {tx:.1f} {ty:.1f}C{q2[0]:.1f} {q2[1]:.1f} {q1[0]:.1f} {q1[1]:.1f} {x:.1f} {y:.1f}Z" fill="{c}"/>'
            f'<path d="M{x:.1f} {y:.1f}L{x + L * .85 * ux:.1f} {y + L * .85 * uy:.1f}" stroke="{vein}" stroke-opacity=".55" stroke-width=".9" stroke-linecap="round"/>')


def spiral(cx, cy, r0, r1, turns, a0, n=140, cw=1):
    pts = []
    for i in range(n + 1):
        t = i / n; r = r0 + (r1 - r0) * t; a = a0 + cw * t * turns * 2 * math.pi
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)


def phyllotaxis(cx, cy, n, c, col):
    ga = math.pi * (3 - math.sqrt(5))
    return "".join(f'<circle cx="{cx + c * math.sqrt(k) * math.cos(k * ga):.2f}" cy="{cy + c * math.sqrt(k) * math.sin(k * ga):.2f}" r="{.32 + .3 * k / n:.2f}" fill="{col}"/>' for k in range(1, n))


def roots(x, y):
    segs = []
    def grow(x, y, ang, L, depth):
        if depth == 0 or L < 2: return
        a = math.radians(ang); x2, y2 = x + L * math.cos(a), y + L * math.sin(a)
        segs.append(f'M{x:.1f} {y:.1f}Q{(x + x2) / 2 + 1.5:.1f} {(y + y2) / 2:.1f} {x2:.1f} {y2:.1f}')
        grow(x2, y2, ang - 32, L * .72, depth - 1); grow(x2, y2, ang + 30, L * .7, depth - 1)
    grow(x, y, 92, 6, 5)
    return "".join(segs)


def script(dark=False):
    bg_ink = "#ffffff" if dark else "#0b1630"
    glyphs = "".join(f'<path d="{o["d"]}"/>' for o in G["out"])
    out = [
        '<defs><linearGradient id="fkg" x1="0" x2="400" y1="0" y2="0" gradientUnits="userSpaceOnUse">'
        + ('<stop offset="0" stop-color="#5be39a"/><stop offset=".3" stop-color="#55d6f5"/><stop offset=".52" stop-color="#6cc4ff"/>'
           '<stop offset=".74" stop-color="#a98bff"/><stop offset="1" stop-color="#ff7ac0"/>' if dark else
           '<stop offset="0" stop-color="#14945a"/><stop offset=".3" stop-color="#0a8fb3"/><stop offset=".52" stop-color="#1f7fd1"/>'
           '<stop offset=".74" stop-color="#6d4ee8"/><stop offset="1" stop-color="#c2367f"/>') + '</linearGradient>'
        '<linearGradient id="fkt" x1="388" x2="420" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c2367f"/><stop offset="1" stop-color="#d98a00"/></linearGradient></defs>',
        # roots under the L, drawn first so the letter sits on them
        f'<path d="{roots(252, 125)}" fill="none" stroke="#b5531f" stroke-width="1" stroke-linecap="round" stroke-opacity=".85"/>',
        f'<g fill="url(#fkg)">{glyphs}</g>',
        # F: leaves at the tips of its arms, tendril from the top swash
        leaf(87, 35, 15, -30, "#14945a"), leaf(86, 36, 11, 12, "#2fb36f"), leaf(66, 77, 11, -40, "#2fb36f"),
        f'<path d="M20 60C11 63 6 72 11 78C16 84 25 78 21 72C18 68 14 72 16 74" fill="none" stroke="#14945a" stroke-width="2.2" stroke-linecap="round"/>',
        # first o: nucleus and two organelles
        '<ellipse cx="77.6" cy="105" rx="2.6" ry="3.4" transform="rotate(20 77.6 105)" fill="#0f6b40"/><circle cx="76.2" cy="112.5" r=".9" fill="#0f6b40"/><circle cx="79.6" cy="98.5" r=".8" fill="#0f6b40"/>',
        # second o: a sunflower head (Vogel's golden-angle model)
        phyllotaxis(179, 105.5, 26, .82, "#d98a00"),
        # b: a trajectory spirals out of the final stroke into a stable focus
        f'<path d="M388 101C394 92 404 84 410 78{spiral(410, 70, 8, 1.2, 1.6, math.pi / 2, cw=-1)[0:0]}" fill="none"/>',
        f'<path d="M388 100C393 91 401 84 409 80C416 76 419 68 414 64C409 60 403 64 405 69C407 73 412 71 411 68" fill="none" stroke="url(#fkt)" stroke-width="2.4" stroke-linecap="round"/>',
        '<circle cx="410.2" cy="68.6" r="1.8" fill="#d98a00"/>',
    ]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 26 424 124" role="img" aria-label="FokoLab"><title>FokoLab</title>{"".join(out)}</svg>\n')


def lerp_hex(stops, t):
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        if t <= t1:
            u = (t - t0) / (t1 - t0) if t1 > t0 else 0
            a = [int(c0[i:i + 2], 16) for i in (1, 3, 5)]; b = [int(c1[i:i + 2], 16) for i in (1, 3, 5)]
            return "#" + "".join(f"{round(x + (y - x) * u):02x}" for x, y in zip(a, b))
    return stops[-1][1]


STOPS = [(0, "#5be39a"), (.25, "#55d6f5"), (.5, "#6cc4ff"), (.72, "#a98bff"), (.88, "#ff7ac0"), (1, "#ffc24d")]


def emblem(size=120, tile=True):
    """A sunflower head (Vogel 1979: angle k*137.5 deg, radius c*sqrt(k)) whose seeds carry the subject colours,
    with the script F growing out of its centre."""
    c = size / 2; ga = math.pi * (3 - math.sqrt(5)); n = 230; R = c * .86; cc = R / math.sqrt(n)
    dots = []
    for k in range(1, n):
        r = cc * math.sqrt(k); a = k * ga
        x, y = c + r * math.cos(a), c + r * math.sin(a)
        rad = .9 + 2.1 * (k / n)
        if math.hypot(x - c, y - c) < size * .25: continue   # keep the centre clear for the F
        dots.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rad:.2f}" fill="{lerp_hex(STOPS, (a % (2 * math.pi)) / (2 * math.pi))}"/>')
    F = G["out"][0]; bb = F["bb"]; fw, fh = bb["x2"] - bb["x1"], bb["y2"] - bb["y1"]; sc = size * .40 / fh
    tx = c - (bb["x1"] + fw / 2) * sc; ty = c - (bb["y1"] + fh / 2) * sc
    bg = f'<rect width="{size}" height="{size}" rx="{size * .24:.1f}" fill="#0b1630"/>' if tile else f'<circle cx="{c}" cy="{c}" r="{c}" fill="#0b1630"/>'
    leafs = leaf(c + 7.5, c - 17.5, 8, -35, "#5be39a", "#0b1630")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="FokoLab"><title>FokoLab</title>{bg}{"".join(dots)}'
            f'<path transform="translate({tx:.2f} {ty:.2f}) scale({sc:.4f})" d="{F["d"]}" fill="#ffffff"/>{leafs}</svg>\n')


def lockup(dark=False):
    import re
    e = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', emblem()).replace('</svg>\n', '')
    w = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', script(dark)).replace('</svg>\n', '')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 124" role="img" aria-label="FokoLab"><title>FokoLab</title>'
            f'<g transform="translate(0 2)">{e}</g><g transform="translate(132 -26)">{w}</g></svg>\n')


if __name__ == "__main__":
    (OUT / "fokolab-emblem.svg").write_text(emblem(), encoding="utf-8")
    (OUT / "fokolab-emblem-round.svg").write_text(emblem(tile=False), encoding="utf-8")
    (OUT / "fokolab-script-lockup.svg").write_text(lockup(), encoding="utf-8")
    (OUT / "fokolab-script-lockup-dark.svg").write_text(lockup(True), encoding="utf-8")
    (OUT / "fokolab-script.svg").write_text(script(), encoding="utf-8")
    (OUT / "fokolab-script-dark.svg").write_text(script(True), encoding="utf-8")
    print("wrote fokolab-script.svg, fokolab-script-dark.svg")
