"""FokoLab mark: a stoma drawn as the level sets of a potential.

V(x, y) = (x^2 + (y/b)^2 - 1)^2 + c*y^2 has two minima at (+-1, 0); the level sets below the
saddle value c*b^2 close around each minimum as two kidney shapes, the guard cells, and the local
maximum at the origin is the pore. A trajectory of the gradient flow dx/dt = -grad V descends into
one guard cell. Contours by marching squares (numpy only). Text: STIX Two Text italic (Foko) and
JetBrains Mono (Lab, tagline), both SIL OFL, converted to paths in tools/brand/*.json.
Run: python3 tools/fokostoma.py
"""
import json, math
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "site" / "assets" / "brand"
B, C = 1.45, 0.14


def V(x, y):
    return (x * x + (y / B) ** 2 - 1) ** 2 + C * y * y


def gradV(x, y):
    q = x * x + (y / B) ** 2 - 1
    return 4 * q * x, 4 * q * y / B ** 2 + 2 * C * y


def contours(level, lim=2.3, n=420):
    xs = np.linspace(-lim, lim, n); ys = np.linspace(-lim, lim, n); X, Y = np.meshgrid(xs, ys); Z = V(X, Y) - level
    segs = []
    for j in range(n - 1):
        for i in range(n - 1):
            z = [Z[j, i], Z[j, i + 1], Z[j + 1, i + 1], Z[j + 1, i]]
            p = [(xs[i], ys[j]), (xs[i + 1], ys[j]), (xs[i + 1], ys[j + 1]), (xs[i], ys[j + 1])]
            pts = []
            for k in range(4):
                a, b = z[k], z[(k + 1) % 4]
                if (a < 0) != (b < 0):
                    t = a / (a - b); pa, pb = p[k], p[(k + 1) % 4]
                    pts.append((pa[0] + t * (pb[0] - pa[0]), pa[1] + t * (pb[1] - pa[1])))
            if len(pts) == 2: segs.append(tuple(pts))
            elif len(pts) == 4: segs += [(pts[0], pts[1]), (pts[2], pts[3])]
    # join segments into polylines
    key = lambda q: (round(q[0], 6), round(q[1], 6))
    adj = {}
    for s in segs:
        for e in (0, 1): adj.setdefault(key(s[e]), []).append(s)
    used, lines = set(), []
    for s in segs:
        if id(s) in used: continue
        used.add(id(s)); line = [s[0], s[1]]
        for end in (1, 0):
            while True:
                tip = line[-1] if end else line[0]
                nxt = next((t for t in adj.get(key(tip), []) if id(t) not in used), None)
                if not nxt: break
                used.add(id(nxt)); other = nxt[1] if key(nxt[0]) == key(tip) else nxt[0]
                line.append(other) if end else line.insert(0, other)
        lines.append(line)
    return lines


def flow(x, y, h=.004, steps=4000):
    pts = [(x, y)]
    for _ in range(steps):
        gx, gy = gradV(x, y); x, y = x - h * gx, y - h * gy; pts.append((x, y))
        if gx * gx + gy * gy < 1e-6: break
    return pts


def mix(c0, c1, t):
    a = [int(c0[i:i + 2], 16) for i in (1, 3, 5)]; b = [int(c1[i:i + 2], 16) for i in (1, 3, 5)]
    return "#" + "".join(f"{round(x + (y - x) * t):02x}" for x, y in zip(a, b))


def mark(size=120, tile=True, dark_bg="#0b1630"):
    c, s = size / 2, size / 4.1
    P = lambda q: (c + s * q[0], c - s * q[1])
    path = lambda L: "M" + "L".join(f"{P(q)[0]:.2f} {P(q)[1]:.2f}" for q in L[::2] + [L[-1]])
    out = [f'<rect width="{size}" height="{size}" rx="{size * .24:.1f}" fill="{dark_bg}"/>' if tile else ""]
    levels = [0.012, 0.03, 0.055, 0.09, 0.13, 0.18, 0.225, 0.265]
    for k, lv in enumerate(levels):
        t = k / (len(levels) - 1)
        for L in contours(lv):
            left = sum(q[0] for q in L) < 0
            col = mix("#7cf2b0", "#14945a", t) if left else mix("#8fd8ff", "#6d4ee8", t)
            out.append(f'<path d="{path(L)}" fill="none" stroke="{col}" stroke-width="{1.5 - .6 * t:.2f}" stroke-linejoin="round"/>')
    pore = min(contours(0.8), key=lambda L: max(abs(q[0]) for q in L))   # the pore: the level set round the local maximum
    for L in [pore]:
        out.append(f'<path d="{path(L)}Z" fill="#ffffff" fill-opacity=".1" stroke="#ffffff" stroke-width="1.4"/>')
    tr = flow(0.25, 1.38)
    out.append(f'<path d="{path(tr)}" fill="none" stroke="#ffc24d" stroke-width="1.5" stroke-dasharray="2.2 2.2" stroke-linecap="round"/>')
    out.append(f'<circle cx="{P(tr[0])[0]:.2f}" cy="{P(tr[0])[1]:.2f}" r="2.2" fill="#ffc24d"/>')
    out.append(f'<circle cx="{P(tr[-1])[0]:.2f}" cy="{P(tr[-1])[1]:.2f}" r="3" fill="#ffc24d" stroke="{dark_bg}" stroke-width="1.2"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="FokoLab"><title>FokoLab</title>{"".join(out)}</svg>\n'


def wordmark(dark=False):
    T = {n: json.loads((ROOT / "tools" / "brand" / f"{n}.json").read_text()) for n in ("foko", "lab", "tag")}
    ink = "#ffffff" if dark else "#0b1630"; sub = "#8fd8ff" if dark else "#1f7fd1"; mute = "#94a3b8" if dark else "#64748b"
    return (f'<path transform="translate(4 74)" d="{T["foko"]["d"]}" fill="{ink}"/>'
            f'<path transform="translate(214 92)" d="{T["lab"]["d"]}" fill="{sub}"/>'
            f'<path transform="translate(8 116)" d="{T["tag"]["d"]}" fill="{mute}"/>')


def lockup(dark=False):
    import re
    m = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', mark()).replace('</svg>\n', '')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 124" role="img" aria-label="FokoLab"><title>FokoLab</title>'
            f'<g transform="translate(0 2)">{m}</g><g transform="translate(140 -4)">{wordmark(dark)}</g></svg>\n')


def curly_lockup(dark=False):
    """The stoma mark with the living-script lettering (tools/fokoscript.py)."""
    import re, importlib.util
    spec = importlib.util.spec_from_file_location("fokoscript", ROOT / "tools" / "fokoscript.py"); fs = importlib.util.module_from_spec(spec); spec.loader.exec_module(fs)
    m = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', mark()).replace('</svg>\n', '')
    w = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', fs.script(dark)).replace('</svg>\n', '')
    mute = "#94a3b8" if dark else "#64748b"
    T = json.loads((ROOT / "tools" / "brand" / "tag.json").read_text())
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 572 136" role="img" aria-label="FokoLab"><title>FokoLab</title>'
            f'<g transform="translate(0 8)">{m}</g><g transform="translate(136 -30)">{w}</g>'
            f'<path transform="translate(150 132) scale(.78)" d="{T["d"]}" fill="{mute}"/></svg>\n')


if __name__ == "__main__":
    (OUT / "fokolab-stoma-curly.svg").write_text(curly_lockup(), encoding="utf-8")
    (OUT / "fokolab-stoma-curly-dark.svg").write_text(curly_lockup(True), encoding="utf-8")
    files = {"fokolab-stoma-mark.svg": mark(), "fokolab-stoma-lockup.svg": lockup(), "fokolab-stoma-lockup-dark.svg": lockup(True)}
    for n, s_ in files.items(): (OUT / n).write_text(s_, encoding="utf-8")
    print("wrote", ", ".join(files))
