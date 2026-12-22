"""FokoLab lettering built from science, not from a font.

Each letter is a monoline stroke that is also an object from the work:
  F  a stem whose top curls into a tendril, crossbar is a leaf
  o  a homotopy: a loop deformed continuously from a circle into a leaf
  k  a pitchfork bifurcation: the stem is the parameter axis, the arms are the two stable branches,
     the dashed middle is the unstable branch
  o  a torus with its two generating loops (the fundamental group Z x Z)
  L  plot axes with ticks and a saturating light-response curve A(I) = Amax I/(I+K)
  a  a stoma: guard cells round an open pore
  b  an optimisation basin: level sets, a descent path and the optimum
Run: python3 tools/fokoglyphs.py
"""
import json, math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "site" / "assets" / "brand"
GOLD, GOLD2, LEAF, TEAL, NAVY = "#e3b34f", "#f4d48a", "#3fbf7f", "#4fd1c5", "#0b1630"
SW = 5.4  # stroke width of the letters


def P(pts):
    return "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in pts)


def leaf(px, py, L, ang, fill):
    a = math.radians(ang); ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux; w = L * .36
    p = lambda f, g: (px + L * f * ux + w * g * nx, py + L * f * uy + w * g * ny)
    a1, a2, b1, b2, t = p(.28, 1), p(.78, .55), p(.28, -1), p(.78, -.55), p(1, 0)
    return (f'<path d="M{px:.1f} {py:.1f}C{a1[0]:.1f} {a1[1]:.1f} {a2[0]:.1f} {a2[1]:.1f} {t[0]:.1f} {t[1]:.1f}'
            f'C{b2[0]:.1f} {b2[1]:.1f} {b1[0]:.1f} {b1[1]:.1f} {px:.1f} {py:.1f}Z" fill="{fill}"/>'
            f'<path d="M{px:.1f} {py:.1f}L{p(.85, 0)[0]:.1f} {p(.85, 0)[1]:.1f}" stroke="{NAVY}" stroke-opacity=".4" stroke-width=".8"/>')


def word(ink_foko="url(#gF)", ink_lab="url(#gL)", fine=GOLD2, bg=NAVY):
    s = f'stroke-width="{SW}" stroke-linecap="round" stroke-linejoin="round" fill="none"'
    o = []
    # F
    o.append(f'<path d="M18 100C16.5 78 18.5 52 23 34C26.5 20 41 15 49 22C55 27.5 50 36 43.5 33.5C39.5 32 40.5 26.5 45 27.5" stroke="{ink_foko}" {s}/>')
    # o: a homotopy, a loop deformed continuously from a circle into a leaf
    cx, cy, r = 72, 78, 19
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" stroke="{ink_foko}" {s}/>')
    def loop(sv, n=96):
        pts = []
        rot = math.radians(-50)
        for i in range(n + 1):
            t = 2 * math.pi * i / n
            c = (13 * math.cos(t), 13 * math.sin(t))
            u, v = 12.5 * math.cos(t), 6.8 * math.sin(t) * math.sqrt(max(0.0, 1 - abs(math.cos(t))))
            l = (u * math.cos(rot) - v * math.sin(rot), u * math.sin(rot) + v * math.cos(rot))
            pts.append((cx + (1 - sv) * c[0] + sv * l[0], cy + (1 - sv) * c[1] + sv * l[1]))
        return pts
    for k, sv in enumerate((0, .34, .67)):
        o.append(f'<path d="{P(loop(sv))}Z" stroke="{fine}" stroke-opacity="{.35 + .2 * k:.2f}" stroke-width="1" fill="none"/>')
    o.append(f'<path d="{P(loop(1))}Z" fill="{LEAF}" stroke="{fine}" stroke-width="1"/>')
    rot = math.radians(-50)
    o.append(f'<path d="M{cx - 11 * math.cos(rot):.2f} {cy - 11 * math.sin(rot):.2f}L{cx + 11 * math.cos(rot):.2f} {cy + 11 * math.sin(rot):.2f}" stroke="{bg}" stroke-opacity=".5" stroke-width=".9"/>')
    # k: pitchfork
    o.append(f'<path d="M104 24V100" stroke="{ink_foko}" {s}/>')
    up = [(104 + u, 74 - 5.0 * math.sqrt(u)) for u in [i * .5 for i in range(0, 61)]]
    lo = [(104 + u, 74 + 5.0 * math.sqrt(u)) for u in [i * .5 for i in range(0, 53)]]
    o.append(f'<path d="{P(up)}" stroke="{ink_foko}" {s}/><path d="{P(lo)}" stroke="{ink_foko}" {s}/>')
    o.append(f'<path d="M108 74H131" stroke="{fine}" stroke-width="1.5" stroke-dasharray="2.5 3" stroke-linecap="round"/>')
    o.append(f'<circle cx="104.5" cy="74" r="3.6" fill="{bg}" stroke="{fine}" stroke-width="1.6"/>')
    # o: a torus, its two generating loops (longitude gold, meridian teal)
    cx, cy = 160, 78
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" stroke="{ink_foko}" {s}/>')
    o.append(f'<ellipse cx="{cx}" cy="{cy}" rx="15.2" ry="10" stroke="{fine}" stroke-width="1.3" fill="none"/>')
    o.append(f'<path d="M{cx - 7} {cy - 1.2}Q{cx} {cy + 4.6} {cx + 7} {cy - 1.2}" stroke="{fine}" stroke-width="1.3" stroke-linecap="round" fill="none"/>')
    o.append(f'<path d="M{cx - 4.8} {cy + .9}Q{cx} {cy - 2.4} {cx + 4.8} {cy + .9}" stroke="{fine}" stroke-width="1.3" stroke-linecap="round" fill="none"/>')
    o.append(f'<path d="M{cx - 11.2} {cy}A11.2 6.3 0 0 0 {cx + 11.2} {cy}" stroke="{GOLD}" stroke-width="1.6" fill="none"/>')
    o.append(f'<path d="M{cx - 11.2} {cy}A11.2 6.3 0 0 1 {cx + 11.2} {cy}" stroke="{GOLD}" stroke-opacity=".7" stroke-width="1" stroke-dasharray="1.4 1.8" fill="none"/>')
    o.append(f'<path d="M{cx + 11.2} {cy - 4.4}A2.6 4.4 0 0 1 {cx + 11.2} {cy + 4.4}" stroke="{TEAL}" stroke-width="1.6" fill="none"/>')
    o.append(f'<path d="M{cx + 11.2} {cy - 4.4}A2.6 4.4 0 0 0 {cx + 11.2} {cy + 4.4}" stroke="{TEAL}" stroke-opacity=".7" stroke-width="1" stroke-dasharray="1.4 1.8" fill="none"/>')
    # L: axes and a light-response curve
    o.append(f'<path d="M196 24V100H244" stroke="{ink_lab}" {s}/>')
    o.append(f'<path d="M191.5 30.5L196 23L200.5 30.5M237.5 95.5L245 100L237.5 104.5" stroke="{ink_lab}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
    o.append("".join(f'<path d="M{196 + 9 * i} 100V96" stroke="{bg}" stroke-width="1.2"/>' for i in range(1, 5)))
    o.append("".join(f'<path d="M196 {100 - 15 * i}H200" stroke="{bg}" stroke-width="1.2"/>' for i in range(1, 5)))
    cur = [(200 + x, 96 - 48 * x / (x + 8)) for x in [i * .5 for i in range(0, 73)]]
    o.append(f'<path d="{P(cur)}" stroke="{TEAL}" stroke-width="1.7" stroke-linecap="round" fill="none"/>')
    o.append(f'<path d="M200 51H238" stroke="{TEAL}" stroke-opacity=".55" stroke-width=".9" stroke-dasharray="1.5 2.5"/>')
    # a: stoma bowl + stem
    cx, cy = 268, 79
    o.append(f'<ellipse cx="{cx}" cy="{cy}" rx="15" ry="20" stroke="{ink_lab}" {s}/>')
    o.append(f'<path d="M{cx} {cy - 12}C{cx + 6.5} {cy - 5} {cx + 6.5} {cy + 5} {cx} {cy + 12}C{cx - 6.5} {cy + 5} {cx - 6.5} {cy - 5} {cx} {cy - 12}Z" fill="{bg}" stroke="{fine}" stroke-width="1.5"/>')
    for dy in (-7, 0, 7):
        o.append(f'<circle cx="{cx - 8.6:.1f}" cy="{cy + dy}" r="1.4" fill="{LEAF}"/><circle cx="{cx + 8.6:.1f}" cy="{cy + dy}" r="1.4" fill="{LEAF}"/>')
    o.append(f'<path d="M285 58V93C285 99 289 101 293 98" stroke="{ink_lab}" {s}/>')
    # b: stem + optimisation basin
    cx, cy = 322, 80
    o.append(f'<path d="M304 24V100" stroke="{ink_lab}" {s}/><path d="M304 70C307 62 314 60 {cx} 60C334 60 341 69 341 80C341 92 333 100 {cx} 100C314 100 307 97 304 92" stroke="{ink_lab}" {s}/>')
    for k, (rx, ry) in enumerate(((12.5, 13), (8.5, 8.6), (4.6, 4.5))):
        o.append(f'<ellipse cx="{cx + 1.5}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate(-25 {cx + 1.5} {cy})" stroke="{TEAL}" stroke-opacity="{.45 + .2 * k:.2f}" stroke-width="1" fill="none"/>')
    o.append(f'<path d="M{cx - 9} {cy - 8}L{cx - 4} {cy - 6.5}L{cx - 2} {cy - 2}L{cx + 1.5} {cy}" stroke="{fine}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>')
    o.append(f'<circle cx="{cx - 9}" cy="{cy - 8}" r="1.6" fill="{fine}"/><circle cx="{cx + 1.5}" cy="{cy}" r="2.2" fill="{fine}"/>')
    # top of b curls like the F, a tendril with a bud
    o.append(f'<path d="M304 24C304 16 311 13 315 16C318.5 18.8 316 23 313 21.8" stroke="{ink_lab}" stroke-width="2.6" stroke-linecap="round" fill="none"/>')
    o.append(leaf(20.4, 62, 27, -14, LEAF))
    o.append(leaf(19.5, 82, 15, 200, "#1f8f5c"))
    # a phase line under the word: stable points (filled) under stems, unstable (open) under bowls,
    # with the flow drawn between them
    pts = [(18, 1), (72, 0), (104, 1), (160, 0), (196, 1), (268, 0), (304, 1), (341, 0)]
    o.append(f'<path d="M12 110H347" stroke="{fine}" stroke-opacity=".45" stroke-width=".8"/>')
    for (xa, sa), (xb, sb) in zip(pts, pts[1:]):
        xm = (xa + xb) / 2; d = 1 if sa else -1  # chevron tip points towards the stable point
        o.append(f'<path d="M{xm + 2.2 * d:.1f} 107.6L{xm - 2.2 * d:.1f} 110L{xm + 2.2 * d:.1f} 112.4" stroke="{fine}" stroke-opacity=".75" stroke-width=".9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    for x, st in pts:
        o.append(f'<circle cx="{x}" cy="110" r="2.1" fill="{fine if st else bg}" stroke="{fine}" stroke-width=".9"/>')
    # inline: a fine engraved line down the middle of every main stroke
    out = []
    for e in o:
        out.append(e)
        if f'stroke-width="{SW}"' in e:
            out.append(e.replace(ink_foko, bg).replace(ink_lab, bg).replace(f'stroke-width="{SW}"', 'stroke-width="1.05" stroke-opacity=".55"'))
    o = out
    defs = (f'<linearGradient id="gF" gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="182" y2="0"><stop offset="0" stop-color="{LEAF}"/><stop offset="1" stop-color="{TEAL}"/></linearGradient>'
            f'<linearGradient id="gL" gradientUnits="userSpaceOnUse" x1="190" y1="0" x2="345" y2="0"><stop offset="0" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD2}"/></linearGradient>')
    return defs, "".join(o)


def wordmark(dark=True):
    bg = NAVY if dark else "#ffffff"
    defs, body = word(bg=bg, fine=GOLD2 if dark else "#b8862b")
    if not dark:
        body = body.replace(TEAL, "#0f766e")
        defs = defs.replace(TEAL, "#0f766e").replace(LEAF, "#15803d").replace(GOLD2, "#c9952e").replace(GOLD, "#a8741c")
    back = f'<rect width="356" height="122" fill="{bg}"/>' if dark else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 356 122" role="img" aria-label="FokoLab"><title>FokoLab</title><defs>{defs}</defs>{back}{body}</svg>\n')


def lockup(dark=True):
    import re
    bg = NAVY if dark else "#f6f3ea"
    e = (OUT / "fokolab-golden.svg").read_text()
    e = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', e).replace('</svg>\n', '')
    defs, body = word(bg=bg, fine=GOLD2 if dark else "#a8741c")
    tag = json.loads((ROOT / "tools" / "brand" / "g_tag.json").read_text())
    mute = "#94a3b8" if dark else "#64748b"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 160" role="img" aria-label="FokoLab"><title>FokoLab</title><defs>{defs}</defs>'
            f'<rect width="560" height="160" fill="{bg}"/><g transform="translate(6 12) scale(.567)">{e}</g>'
            f'<g transform="translate(160 6) scale(1.08)">{body}</g>'
            f'<path transform="translate(182 150)" d="{tag["d"]}" fill="{mute}"/></svg>\n')


if __name__ == "__main__":
    (OUT / "fokolab-glyphs-dark.svg").write_text(wordmark(True), encoding="utf-8")
    (OUT / "fokolab-glyphs.svg").write_text(wordmark(False), encoding="utf-8")
    (OUT / "fokolab-glyphs-lockup-dark.svg").write_text(lockup(True), encoding="utf-8")
    print("ok")
