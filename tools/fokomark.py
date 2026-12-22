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


def wordmark(ink="#0b1630", dark=False):
    """Drawn lettering (no font needed). The first o is a cell with its nucleus, the second a spiral
    trajectory settling to its focus; the k branches like a lineage tree; the L drops a falling window."""
    sw = 9
    mute = "#94a3b8" if dark else "#64748b"
    st = f'fill="none" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"'
    spiral = "M176.4 58.9 L176.6 58.8 L176.7 58.8 L176.8 58.7 L177.0 58.7 L177.1 58.7 L177.3 58.7 L177.4 58.7 L177.6 58.8 L177.7 58.8 L177.9 58.9 L178.1 59.0 L178.2 59.1 L178.4 59.2 L178.5 59.4 L178.6 59.5 L178.8 59.7 L178.9 59.9 L179.0 60.1 L179.1 60.3 L179.1 60.5 L179.2 60.7 L179.2 61.0 L179.2 61.2 L179.2 61.5 L179.2 61.8 L179.2 62.0 L179.1 62.3 L179.0 62.6 L178.9 62.8 L178.8 63.1 L178.6 63.4 L178.4 63.6 L178.2 63.9 L178.0 64.1 L177.8 64.3 L177.5 64.5 L177.2 64.7 L176.9 64.9 L176.6 65.0 L176.2 65.1 L175.9 65.2 L175.5 65.3 L175.2 65.4 L174.8 65.4 L174.4 65.4 L174.0 65.4 L173.6 65.3 L173.2 65.2 L172.8 65.1 L172.4 64.9 L172.0 64.8 L171.6 64.6 L171.2 64.3 L170.9 64.0 L170.5 63.7 L170.2 63.4 L169.9 63.0 L169.6 62.7 L169.3 62.2 L169.1 61.8 L168.9 61.4 L168.7 60.9 L168.6 60.4 L168.5 59.9 L168.4 59.4 L168.4 58.8 L168.4 58.3 L168.4 57.8 L168.5 57.2 L168.6 56.7 L168.8 56.1 L169.0 55.6 L169.2 55.1 L169.5 54.6 L169.8 54.1 L170.1 53.6 L170.5 53.1 L171.0 52.7 L171.4 52.3 L171.9 51.9 L172.4 51.5 L173.0 51.2 L173.6 50.9 L174.2 50.7 L174.8 50.5 L175.4 50.3 L176.1 50.2 L176.8 50.1 L177.4 50.1 L178.1 50.1 L178.8 50.2 L179.5 50.3 L180.2 50.5 L180.9 50.7 L181.6 51.0 L182.2 51.3 L182.9 51.7 L183.5 52.1 L184.1 52.6 L184.6 53.1 L185.2 53.6 L185.7 54.2 L186.1 54.8 L186.5 55.5 L186.9 56.2 L187.2 56.9 L187.5 57.7 L187.8 58.4 L187.9 59.2 L188.1 60.1 L188.1 60.9 L188.1 61.7 L188.1 62.6 L188.0 63.4 L187.8 64.2 L187.6 65.1 L187.3 65.9 L187.0 66.7 L186.6 67.5 L186.1 68.3"
    return (
        f'<g {st} stroke="{ink}"><path d="M14 80V14H44M14 46H38"/><path d="M110 12V80M110 62L132 40M120 54L136 80"/></g>'
        f'<circle cx="132" cy="40" r="4.5" fill="#6d4ee8"/><circle cx="136" cy="80" r="4.5" fill="#6d4ee8"/>'
        f'<circle cx="74" cy="60" r="19" {st} stroke="#14945a"/><circle cx="74" cy="60" r="6" fill="#14945a"/>'
        f'<circle cx="176" cy="60" r="19" {st} stroke="#1f7fd1"/>'
        f'<path d="{spiral}" fill="none" stroke="#1f7fd1" stroke-width="2.6" stroke-linecap="round"/><circle cx="176" cy="60" r="2.4" fill="#1f7fd1"/>'
        f'<g {st} stroke="{mute}"><path d="M218 12V80H240"/><circle cx="292" cy="60" r="19"/><path d="M311 41V80"/><path d="M332 12V80"/><circle cx="351" cy="60" r="19"/></g>'
        f'<g transform="rotate(16 258 66)"><rect x="250" y="58" width="16" height="16" rx="4.5" fill="#0a8fb3"/>'
        f'<rect x="250" y="58" width="16" height="5" rx="2.5" fill="#fff" fill-opacity=".35"/></g>'
    )


def wordmark_svg(dark=False):
    ink = "#ffffff" if dark else "#0b1630"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 382 96" role="img" aria-label="FokoLab"><title>FokoLab</title>'
            f'{wordmark(ink, dark)}</svg>\n')


def lockup2(dark=False):
    import re
    m = re.sub(r'^<svg[^>]*><title>FokoLab</title>', '', mark()).replace('</svg>\n', '')
    ink = "#ffffff" if dark else "#0b1630"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 530 116" role="img" aria-label="FokoLab"><title>FokoLab</title>'
            f'<g>{m}</g><g transform="translate(132 12)">{wordmark(ink, dark)}</g></svg>\n')


if __name__ == "__main__":
    for n, s_ in {"fokolab-wordmark.svg": wordmark_svg(), "fokolab-wordmark-dark.svg": wordmark_svg(True),
                  "fokolab-lockup.svg": lockup2(), "fokolab-lockup-dark.svg": lockup2(True)}.items():
        (OUT / n).write_text(s_, encoding="utf-8")
    print("wrote wordmark and lockups")
