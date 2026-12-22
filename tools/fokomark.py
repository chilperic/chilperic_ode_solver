"""FokoLab mark: the letter F built from laboratory windows, one window still falling.

Each window is one subject colour (living systems, evolution, dynamics, inference, mathematics,
building a model); the falling window is scientific ML. Writes site/assets/brand/fokolab-mark*.svg.
Run: python3 tools/fokomark.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "site" / "assets" / "brand"
# (column, row, colour, subject) on a 3x3 grid: the F
CELLS = [(0, 0, "#14945a", "living"), (1, 0, "#6d4ee8", "evolution"), (2, 0, "#1f7fd1", "dynamics"),
         (0, 1, "#c2367f", "inference"), (1, 1, "#d98a00", "maths"),
         (0, 2, "#e2482c", "authoring")]
FALL = (2, 2, "#0a8fb3", "ml")   # still falling: displaced and tilted
S, G, R = 28, 6, 7               # cell size, gap, corner radius (viewBox units)


# one white glyph per subject, drawn in the window body (local coordinates, body = 0..28 x 9..28)
GLYPH = {
    "living": "M6 24C9 14 17 11 23 11C23 18 18 24 6 24ZM6 24L17 15M11 20L11 16M14 18L17 18",   # leaf and veins
    "evolution": "M14 26V19M14 19L8 13M14 19L20 13M8 13V11M8 13L5 11M20 13L23 11M20 13V11",  # branching tree
    "dynamics": "M14 18.5m-2 0a2 2 0 1 0 4 0a4.5 4.5 0 1 0 -9 0a7 7 0 1 0 14 0",            # spiral
    "inference": "M4 25C9 25 10 12 14 12C18 12 19 25 24 25M14 12V25",                       # bell curve
    "maths": "M14 11L23 25H5Z M14 18L18.5 25M14 18L9.5 25M9.5 18H18.5",                       # Sierpinski step
    "authoring": "M7 23L18 12L21 15L10 26H7Z M16 14L19 17",                                  # pen
    "ml": "M7 14m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M21 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M14 24m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M9 14L19 12M8 16L13 22M20 14L15 22",  # network
}


def window(x, y, c, k, extra="", glyph=True):
    bar = 8
    g = (f'<path d="{GLYPH[k]}" transform="translate({x} {y})" fill="none" stroke="#fff" stroke-width="1.9" '
         f'stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".95"/>') if glyph else ""
    return (f'<g{extra}><rect x="{x}" y="{y}" width="{S}" height="{S}" rx="{R}" fill="{c}"/>'
            f'<path d="M{x} {y + R}a{R} {R} 0 0 1 {R} -{R}h{S - 2 * R}a{R} {R} 0 0 1 {R} {R}v{bar - R}h-{S}z" fill="#fff" fill-opacity=".3"/>'
            f'<circle cx="{x + 5.5}" cy="{y + 4.2}" r="1.6" fill="#fff"/>{g}</g>')


def mark(bg=None, animate=False, glyph=True):
    pad = 10
    W = 3 * S + 2 * G + 2 * pad
    out = []
    if bg:
        out.append(f'<rect width="{W}" height="{W}" rx="24" fill="{bg}"/>')
    for i, (cx, cy, c, k) in enumerate(CELLS):
        x, y = pad + cx * (S + G), pad + cy * (S + G)
        a = f' class="w" style="--d:{i * 70}ms"' if animate else ""
        out.append(window(x, y, c, k, a, glyph))
    cx, cy, c, k = FALL
    x, y = pad + cx * (S + G) + 3, pad + cy * (S + G) - 9
    a = ' class="w f" style="--d:520ms"' if animate else ""
    out.append(window(x, y, c, k, f'{a} transform="rotate(14 {x + S / 2} {y + S / 2})"', glyph))
    style = ""
    if animate:
        style = ('<style>.w{animation:fk 900ms cubic-bezier(.3,.7,.3,1) both;animation-delay:var(--d)}'
                 '@keyframes fk{0%{transform:translateY(-120px);opacity:0}70%{opacity:1}}'
                 '.f{transform-box:fill-box;transform-origin:center}'
                 '@media (prefers-reduced-motion:reduce){.w{animation:none}}</style>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {W}" role="img" aria-label="FokoLab">'
            f'<title>FokoLab</title>{style}{"".join(out)}</svg>\n')


def lockup(dark=False):
    import re
    m = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', mark()).replace('</svg>\n', '')
    ink = "#ffffff" if dark else "#0b1630"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 114" role="img" aria-label="FokoLab"><title>FokoLab</title>'
            f'<g>{m}</g><text x="128" y="74" font-family="Space Grotesk,Inter,Segoe UI,Arial,sans-serif" font-size="50" font-weight="600" letter-spacing="-1.5" fill="{ink}">Foko<tspan fill-opacity=".55">Lab</tspan></text></svg>\n')


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    files = {"fokolab-mark.svg": mark(), "fokolab-mark-tile.svg": mark(bg="#0b1630"), "fokolab-favicon.svg": mark(bg="#0b1630", glyph=False),
             "fokolab-mark-animated.svg": mark(animate=True), "fokolab-lockup.svg": lockup(), "fokolab-lockup-dark.svg": lockup(dark=True)}
    for n, s in files.items():
        (OUT / n).write_text(s, encoding="utf-8")
    print("wrote", ", ".join(files))
