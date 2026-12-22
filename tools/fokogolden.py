"""FokoLab emblem, golden edition.

A dial (the ring of the trait-design figures) holds a golden-ratio construction: nested golden
rectangles and the quarter-arc golden spiral, drawn as a growing stem with leaves sized by the
squares they sit in (phyllotaxis follows the golden angle). The spiral ends in a cell. Behind it,
the faint level sets of a two-basin landscape and a gold path between the basins, as in the
season-objective figure. Lettering: STIX Two Text (SIL OFL) as paths. Run: python3 tools/fokogolden.py
"""
import json, math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "site" / "assets" / "brand"
PHI = (1 + 5 ** .5) / 2
GOLD, GOLD2, NAVY, LEAF, LEAF2, TEAL = "#e3b34f", "#f4d48a", "#0b1630", "#3fbf7f", "#1f8f5c", "#4fd1c5"


def construction(x, y, w, h, n=9):
    squares, arcs, cur = [], [], None
    for k in range(n):
        d = k % 4
        if d == 0:   s = (x, y, h, h); a = ((x, y + h), (x + h, y), h); x, w = x + h, w - h
        elif d == 1: s = (x, y, w, w); a = ((x, y), (x + w, y + w), w); y, h = y + w, h - w
        elif d == 2: s = (x + w - h, y, h, h); a = ((x + w, y), (x + w - h, y + h), h); w = w - h
        else:        s = (x, y + h - w, w, w); a = ((x + w, y + h), (x, y + h - w), w); h = h - w
        squares.append(s); arcs.append(a)
    return squares, arcs, (x + w / 2, y + h / 2)


def leaf(px, py, L, ang, c1, c2, vein=NAVY):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux; w = L * .36
    tx, ty = px + L * ux, py + L * uy
    p = lambda f, g: (px + L * f * ux + w * g * nx, py + L * f * uy + w * g * ny)
    a1, a2, b1, b2 = p(.28, 1), p(.78, .55), p(.28, -1), p(.78, -.55)
    return (f'<path d="M{px:.1f} {py:.1f}C{a1[0]:.1f} {a1[1]:.1f} {a2[0]:.1f} {a2[1]:.1f} {tx:.1f} {ty:.1f}'
            f'C{b2[0]:.1f} {b2[1]:.1f} {b1[0]:.1f} {b1[1]:.1f} {px:.1f} {py:.1f}Z" fill="{c1}"/>'
            f'<path d="M{px:.1f} {py:.1f}L{px + .88 * L * ux:.1f} {py + .88 * L * uy:.1f}" stroke="{vein}" stroke-opacity=".45" stroke-width="{max(.4, L / 26):.2f}" stroke-linecap="round"/>')


def basins(cx, cy, scale):
    """Level sets of two Gaussian wells, as closed polylines (polar search)."""
    wells = [(-0.55, 0.25, .9, .55), (0.6, -0.3, 1.0, .45)]
    f = lambda x, y: -sum(a * math.exp(-((x - mx) ** 2 + (y - my) ** 2) / (2 * s * s)) for mx, my, a, s in wells)
    out = []
    for mx, my, a, s in wells:
        for lv in (-.15, -.3, -.45, -.6, -.75):
            if lv < -a * .95: continue
            pts = []
            for k in range(73):
                th = k / 72 * 2 * math.pi; lo, hi = 0, 1.6
                for _ in range(30):
                    mid = (lo + hi) / 2
                    if f(mx + mid * math.cos(th), my + mid * math.sin(th)) < lv: lo = mid
                    else: hi = mid
                pts.append((cx + scale * (mx + lo * math.cos(th)), cy + scale * (my + lo * math.sin(th))))
            out.append("M" + "L".join(f"{p[0]:.1f} {p[1]:.1f}" for p in pts) + "Z")
    return out


def emblem(size=240, tile=True):
    """Thin gold construction on a night dial; the golden spiral is a trajectory that winds into a
    stable focus (a cell), and its outer end grows into a sprout."""
    c = size / 2; o = []
    T = json.loads((ROOT / "tools" / "brand" / "g_phi.json").read_text()); T1 = json.loads((ROOT / "tools" / "brand" / "g_one.json").read_text())
    o.append(f'<defs><radialGradient id="fgbg" cx=".5" cy=".45" r=".72"><stop offset="0" stop-color="#132552"/><stop offset="1" stop-color="{NAVY}"/></radialGradient>'
             f'<linearGradient id="fgld" gradientUnits="userSpaceOnUse" x1="{c - size * .3:.1f}" y1="{c + size * .2:.1f}" x2="{c + size * .25:.1f}" y2="{c - size * .15:.1f}"><stop offset="0" stop-color="{LEAF}"/><stop offset=".45" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD2}"/></linearGradient></defs>')
    o.append(f'<rect width="{size}" height="{size}" rx="{size * .23:.1f}" fill="url(#fgbg)"/>' if tile else f'<circle cx="{c}" cy="{c}" r="{c}" fill="url(#fgbg)"/>')
    R1, R2 = c * .90, c * .82
    o.append(f'<circle cx="{c}" cy="{c}" r="{R1:.1f}" fill="none" stroke="{GOLD}" stroke-width="1" stroke-opacity=".85"/>'
             f'<circle cx="{c}" cy="{c}" r="{R2:.1f}" fill="none" stroke="{GOLD}" stroke-width=".5" stroke-opacity=".55" stroke-dasharray=".6 2.2"/>')
    for k in range(60):
        a = k / 60 * 2 * math.pi; L = 5 if k % 5 == 0 else 2.2
        o.append(f'<path d="M{c + R1 * math.cos(a):.1f} {c + R1 * math.sin(a):.1f}L{c + (R1 - L) * math.cos(a):.1f} {c + (R1 - L) * math.sin(a):.1f}" stroke="{GOLD}" stroke-width="{.9 if k % 5 == 0 else .45}" stroke-opacity=".8"/>')
    W = size * .60; H = W / PHI; x0, y0 = c - W / 2, c - H / 2 + 2
    squares, arcs, pole = construction(x0, y0, W, H, 10)
    # level sets around the focus (the spiral converges here)
    for k, r in enumerate((5, 9, 14, 20)):
        o.append(f'<ellipse cx="{pole[0]:.2f}" cy="{pole[1]:.2f}" rx="{r * 1.25:.1f}" ry="{r:.1f}" transform="rotate(-28 {pole[0]:.2f} {pole[1]:.2f})" fill="none" stroke="{TEAL}" stroke-opacity="{.38 - k * .07:.2f}" stroke-width=".6"/>')
    for (sx, sy, sw, sh) in squares[:7]:
        o.append(f'<rect x="{sx:.2f}" y="{sy:.2f}" width="{sw:.2f}" height="{sh:.2f}" fill="none" stroke="{GOLD}" stroke-opacity=".42" stroke-width=".5"/>')
    # quarter-circle guides of the two biggest squares, like a compass construction
    for (sx, sy, sw, sh) in squares[:2]:
        pass
    o.append(f'<path d="M{x0 - 10:.1f} {pole[1]:.2f}H{x0 + W + 10:.1f}M{pole[0]:.2f} {y0 - 10:.1f}V{y0 + H + 10:.1f}" stroke="{GOLD}" stroke-opacity=".3" stroke-width=".45" stroke-dasharray="1.2 2.4"/>')
    # construction labels: phi across the width, 1 down the side
    g = f'stroke="{GOLD2}" stroke-opacity=".6" stroke-width=".5"'
    o.append(f'<path transform="translate({c - 4:.1f} {y0 - 4:.1f}) scale(.9)" d="{T["d"]}" fill="{GOLD2}" fill-opacity=".85"/>')
    o.append(f'<path d="M{x0:.1f} {y0 - 2.5:.1f}V{y0 - 6:.1f}M{x0 + W:.1f} {y0 - 2.5:.1f}V{y0 - 6:.1f}M{x0:.1f} {y0 - 4.2:.1f}H{c - 7:.1f}M{c + 8:.1f} {y0 - 4.2:.1f}H{x0 + W:.1f}" {g}/>')
    o.append(f'<path transform="translate({x0 + W + 4.5:.1f} {y0 + H / 2 + 4:.1f}) scale(.9)" d="{T1["d"]}" fill="{GOLD2}" fill-opacity=".85"/>')
    o.append(f'<path d="M{x0 + W + 2.5:.1f} {y0:.1f}H{x0 + W + 6:.1f}M{x0 + W + 2.5:.1f} {y0 + H:.1f}H{x0 + W + 6:.1f}M{x0 + W + 4.2:.1f} {y0:.1f}V{y0 + H / 2 - 7:.1f}M{x0 + W + 4.2:.1f} {y0 + H / 2 + 7:.1f}V{y0 + H:.1f}" {g}/>')
    # the spiral: one path, thick outside, thin inside (drawn as segments)
    r0 = arcs[0][2]
    for (ax, ay), (bx, by), r in arcs:
        sw = max(.7, 3.2 * (r / r0) ** .55)
        o.append(f'<path d="M{ax:.2f} {ay:.2f}A{r:.2f} {r:.2f} 0 0 1 {bx:.2f} {by:.2f}" fill="none" stroke="url(#fgld)" stroke-width="{sw:.2f}" stroke-linecap="round"/>')
    # sprout at the outer end (x0, y0+H): stem continues downward-left then curls, with leaves
    sx, sy = x0, y0 + H
    stem = f"M{sx:.1f} {sy:.1f}C{sx - 2:.1f} {sy + 10:.1f} {sx + 6:.1f} {sy + 20:.1f} {sx + 16:.1f} {sy + 22:.1f}"
    o.append(f'<path d="{stem}" fill="none" stroke="{LEAF}" stroke-width="2.6" stroke-linecap="round"/>')
    o.append(f'<path d="M{sx + 16:.1f} {sy + 22:.1f}c4 .6 7-1.5 6.5-4.5c-.4-2.4-3.4-2.6-4.2-.7" fill="none" stroke="{LEAF}" stroke-width="1.2" stroke-linecap="round"/>')
    o.append(leaf(sx - .6, sy + 6, 17, 200, LEAF, LEAF2))
    o.append(leaf(sx + 3, sy + 14, 13, 150, LEAF2, LEAF2))
    # leaves along the outer arc, pointing outward and forward
    (ax, ay), (bx, by), r = arcs[0]; ctr = (ax + r, ay)
    for f, Lf in ((.22, .23), (.55, .2)):
        am = math.pi + f * (math.pi / 2); mx, my = ctr[0] + r * math.cos(am), ctr[1] + r * math.sin(am)
        o.append(leaf(mx, my, r * Lf, math.degrees(am) + 38, LEAF, LEAF2))
    (ax, ay), (bx, by), r = arcs[1]; ctr = (ax, ay + r)
    am = -math.pi / 2 + .45 * (math.pi / 2); mx, my = ctr[0] + r * math.cos(am), ctr[1] + r * math.sin(am)
    o.append(leaf(mx, my, r * .3, math.degrees(am) + 38, LEAF2, LEAF2))
    # golden-angle seeds packed in the largest square: a quiet sunflower head
    (qx, qy, qw, qh) = squares[0]; ga = math.pi * (3 - 5 ** .5); hc = (qx + qw * .56, qy + qh * .6)
    for k in range(1, 70):
        rr = 2.05 * k ** .5; a = k * ga; px, py = hc[0] + rr * math.cos(a), hc[1] + rr * math.sin(a)
        o.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{.45 + .5 * k / 70:.2f}" fill="{GOLD}" fill-opacity="{.25 + .45 * k / 70:.2f}"/>')
    # the focus: a cell with its nucleus
    o.append(f'<circle cx="{pole[0]:.2f}" cy="{pole[1]:.2f}" r="3.4" fill="{NAVY}" stroke="{GOLD2}" stroke-width="1"/><circle cx="{pole[0] + .5:.2f}" cy="{pole[1] - .4:.2f}" r="1.25" fill="{GOLD2}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="FokoLab"><title>FokoLab</title>{"".join(o)}</svg>\n'


def lockup(dark=False):
    import re
    T = {n: json.loads((ROOT / "tools" / "brand" / f"{n}.json").read_text()) for n in ("g_foko", "g_lab", "g_tag")}
    e = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', emblem()).replace('</svg>\n', '')
    ink = "#ffffff" if dark else NAVY; gold = GOLD2 if dark else "#b8862b"; mute = "#94a3b8" if dark else "#64748b"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 160" role="img" aria-label="FokoLab"><title>FokoLab</title>'
            f'<g transform="translate(0 0) scale(.6667)">{e}</g>'
            f'<path transform="translate(182 92)" d="{T["g_foko"]["d"]}" fill="{ink}"/><path transform="translate({182 + T["g_foko"]["adv"] + 2:.1f} 92)" d="{T["g_lab"]["d"]}" fill="{gold}"/>'
            f'<path d="M184 108H{182 + T["g_foko"]["adv"] + T["g_lab"]["adv"]:.0f}" stroke="{gold}" stroke-width=".8" stroke-opacity=".7"/>'
            f'<path transform="translate(184 128)" d="{T["g_tag"]["d"]}" fill="{mute}"/></svg>\n')


if __name__ == "__main__":
    files = {"fokolab-golden.svg": emblem(), "fokolab-golden-round.svg": emblem(tile=False), "fokolab-golden-lockup.svg": lockup(), "fokolab-golden-lockup-dark.svg": lockup(True)}
    for n, s_ in files.items(): (OUT / n).write_text(s_, encoding="utf-8")
    print("wrote", ", ".join(files))
