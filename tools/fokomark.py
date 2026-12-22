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
    """FokoLab written with objects from the subjects (drawn, no font needed):
    F a plant stem with a curling tendril and two leaves; o a cell with its nucleus; k a tree data structure;
    o a logarithmic spiral winding into its fixed point; L plot axes holding a sigmoid; a with a DNA double helix
    for its stem; b whose stem is a curly brace."""
    sw = 8
    paper = "#0b1630" if dark else "#ffffff"
    st = f'fill="none" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"'
    return (
        # F: plant
        f'<path d="M19 82C14 62 23 36 19 16" {st} stroke="#0f6b40"/><path d="M19 16C17 6 5 4 4 13C3 21 13 22 13 15C13 11 9 11 9 14" fill="none" stroke="#0f6b40" stroke-width="3.5" stroke-linecap="round"/>'
        f'<path d="M20 17C29 3 46 3 55 10C45 20 30 22 20 17Z" fill="#14945a"/><path d="M22 16C32 11 43 10 52 10" stroke="{paper}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-opacity=".8"/>'
        f'<path d="M20 45C28 35 40 35 46 39C39 48 28 50 20 45Z" fill="#2fb36f"/><path d="M22 44C29 41 37 39 44 39" stroke="{paper}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-opacity=".8"/>'
        # o: cell
        f'<circle cx="80" cy="60" r="19" fill="#14945a" fill-opacity=".12" stroke="#14945a" stroke-width="{sw}"/>'
        f'<circle cx="83" cy="57" r="6.5" fill="#0f6b40"/><circle cx="72" cy="66" r="2.2" fill="#14945a"/><circle cx="86" cy="69" r="1.6" fill="#14945a"/>'
        # k: tree data structure
        f'<path d="M114 12V80M114 60L138 42M114 60L140 80" {st} stroke="{ink}"/>'
        f'<circle cx="114" cy="60" r="5.5" fill="{paper}" stroke="#3f55e0" stroke-width="3.5"/><circle cx="138" cy="42" r="5.5" fill="{paper}" stroke="#3f55e0" stroke-width="3.5"/><circle cx="140" cy="80" r="5.5" fill="{paper}" stroke="#3f55e0" stroke-width="3.5"/>'
        # o: spiral into a fixed point
        f'<path d="M176.0 39.5 L177.1 39.6 L178.2 39.8 L179.3 40.0 L180.4 40.3 L181.4 40.7 L182.5 41.1 L183.5 41.6 L184.4 42.1 L185.3 42.7 L186.2 43.3 L187.1 44.0 L187.9 44.7 L188.7 45.4 L189.4 46.2 L190.1 47.0 L190.7 47.9 L191.3 48.7 L191.8 49.6 L192.2 50.6 L192.7 51.5 L193.0 52.5 L193.3 53.5 L193.6 54.4 L193.8 55.4 L193.9 56.4 L194.0 57.4 L194.0 58.4 L194.0 59.4 L193.9 60.4 L193.7 61.4 L193.6 62.4 L193.3 63.3 L193.0 64.2 L192.7 65.1 L192.3 66.0 L191.8 66.9 L191.4 67.7 L190.8 68.5 L190.3 69.2 L189.7 69.9 L189.0 70.6 L188.4 71.3 L187.7 71.9 L186.9 72.4 L186.2 72.9 L185.4 73.4 L184.6 73.8 L183.8 74.2 L183.0 74.5 L182.1 74.8 L181.3 75.0 L180.4 75.2 L179.6 75.3 L178.7 75.4 L177.8 75.4 L177.0 75.4 L176.1 75.4 L175.3 75.3 L174.5 75.1 L173.6 74.9 L172.8 74.7 L172.1 74.4 L171.3 74.1 L170.6 73.7 L169.9 73.3 L169.2 72.9 L168.5 72.4 L167.9 71.9 L167.3 71.4 L166.8 70.8 L166.3 70.2 L165.8 69.6 L165.3 69.0 L164.9 68.3 L164.6 67.6 L164.2 67.0 L164.0 66.3 L163.7 65.5 L163.5 64.8 L163.4 64.1 L163.2 63.4 L163.2 62.7 L163.1 61.9 L163.1 61.2 L163.2 60.5 L163.2 59.8 L163.4 59.1 L163.5 58.4 L163.7 57.8 L163.9 57.1 L164.2 56.5 L164.5 55.9 L164.8 55.3 L165.2 54.7 L165.6 54.2 L166.0 53.6 L166.4 53.2 L166.9 52.7 L167.4 52.3 L167.9 51.9 L168.4 51.5 L168.9 51.2 L169.5 50.9 L170.0 50.6 L170.6 50.4 L171.2 50.2 L171.8 50.0 L172.3 49.9 L172.9 49.8 L173.5 49.7 L174.1 49.7 L174.7 49.7 L175.3 49.7 L175.8 49.8 L176.4 49.9 L176.9 50.0 L177.5 50.1 L178.0 50.3 L178.5 50.5 L179.0 50.8 L179.5 51.0 L179.9 51.3 L180.3 51.6 L180.8 52.0 L181.1 52.3 L181.5 52.7 L181.8 53.1 L182.1 53.5 L182.4 53.9 L182.7 54.3 L182.9 54.7 L183.1 55.2 L183.3 55.6 L183.5 56.1 L183.6 56.5 L183.7 57.0 L183.8 57.4 L183.8 57.9 L183.8 58.3 L183.8 58.8 L183.8 59.2 L183.7 59.6 L183.6 60.1 L183.5 60.5 L183.4 60.9 L183.3 61.3 L183.1 61.6 L182.9 62.0 L182.7 62.3 L182.5 62.7 L182.2 63.0 L182.0 63.3 L181.7 63.6 L181.4 63.8 L181.1 64.1 L180.8 64.3 L180.5 64.5 L180.2 64.6 L179.9 64.8 L179.6 64.9 L179.3 65.0 L178.9 65.1 L178.6 65.2 L178.3 65.3 L178.0 65.3 L177.6 65.3 L177.3 65.3 L177.0 65.3 L176.7 65.2 L176.4 65.2 L176.1 65.1 L175.8 65.0 L175.6 64.9 L175.3 64.8 L175.1 64.7 L174.8 64.5 L174.6 64.4 L174.4 64.2 L174.2 64.0 L174.0 63.8 L173.9 63.6 L173.7 63.4 L173.6 63.2 L173.5 63.0 L173.4 62.8 L173.3 62.6 L173.2 62.4 L173.2 62.2 L173.1 62.0 L173.1 61.8 L173.1 61.6 L173.1 61.4 L173.1 61.2 L173.1 61.0 L173.2 60.8 L173.2 60.6 L173.3 60.5 L173.3 60.3 L173.4 60.1 L173.5 60.0" fill="none" stroke="#1f7fd1" stroke-width="7" stroke-linecap="round"/><circle cx="176" cy="60" r="3" fill="#1f7fd1"/>'
        # L: axes with a sigmoid
        f'<path d="M218 13V80H252" {st} stroke="{ink}"/><path d="M213 20L218 12L223 20M245 75L253 80L245 85" fill="none" stroke="{ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
        f'<path d="M225.0 71.7 L225.6 71.6 L226.1 71.5 L226.7 71.4 L227.2 71.2 L227.8 71.0 L228.3 70.8 L228.8 70.4 L229.4 70.0 L229.9 69.5 L230.5 68.8 L231.1 68.0 L231.6 67.0 L232.2 65.8 L232.7 64.3 L233.2 62.6 L233.8 60.7 L234.3 58.5 L234.9 56.1 L235.4 53.6 L236.0 51.0 L236.6 48.4 L237.1 45.9 L237.7 43.5 L238.2 41.3 L238.8 39.4 L239.3 37.7 L239.8 36.2 L240.4 35.0 L240.9 34.0 L241.5 33.2 L242.1 32.5 L242.6 32.0 L243.2 31.6 L243.7 31.2 L244.2 31.0 L244.8 30.8 L245.3 30.6 L245.9 30.5 L246.4 30.4 L247.0 30.3" fill="none" stroke="#d98a00" stroke-width="3.5" stroke-linecap="round"/>'
        # a: bowl with a DNA stem
        f'<circle cx="286" cy="60" r="18" {st} stroke="{ink}"/>'
        f'<path d="M311.0 41.0 L311.8 41.6 L312.6 42.3 L313.3 43.0 L314.0 43.6 L314.7 44.2 L315.2 44.9 L315.8 45.5 L316.2 46.2 L316.5 46.9 L316.8 47.5 L316.9 48.1 L317.0 48.8 L316.9 49.5 L316.8 50.1 L316.5 50.8 L316.2 51.4 L315.8 52.0 L315.2 52.7 L314.7 53.4 L314.0 54.0 L313.3 54.6 L312.6 55.3 L311.8 56.0 L311.0 56.6 L310.2 57.2 L309.4 57.9 L308.7 58.5 L308.0 59.2 L307.3 59.9 L306.8 60.5 L306.2 61.2 L305.8 61.8 L305.5 62.5 L305.2 63.1 L305.1 63.8 L305.0 64.4 L305.1 65.0 L305.2 65.7 L305.5 66.3 L305.8 67.0 L306.2 67.7 L306.8 68.3 L307.3 69.0 L308.0 69.6 L308.7 70.2 L309.4 70.9 L310.2 71.5 L311.0 72.2 L311.8 72.8 L312.6 73.5 L313.3 74.2 L314.0 74.8 L314.7 75.4 L315.2 76.1 L315.8 76.8 L316.2 77.4 L316.5 78.0 L316.8 78.7 L316.9 79.3 L317.0 80.0" fill="none" stroke="#c2367f" stroke-width="4" stroke-linecap="round"/><path d="M311.0 41.0 L310.2 41.6 L309.4 42.3 L308.7 43.0 L308.0 43.6 L307.3 44.2 L306.8 44.9 L306.2 45.5 L305.8 46.2 L305.5 46.9 L305.2 47.5 L305.1 48.1 L305.0 48.8 L305.1 49.5 L305.2 50.1 L305.5 50.8 L305.8 51.4 L306.2 52.0 L306.8 52.7 L307.3 53.4 L308.0 54.0 L308.7 54.6 L309.4 55.3 L310.2 56.0 L311.0 56.6 L311.8 57.2 L312.6 57.9 L313.3 58.5 L314.0 59.2 L314.7 59.9 L315.2 60.5 L315.8 61.2 L316.2 61.8 L316.5 62.5 L316.8 63.1 L316.9 63.8 L317.0 64.4 L316.9 65.0 L316.8 65.7 L316.5 66.3 L316.2 67.0 L315.8 67.7 L315.2 68.3 L314.7 69.0 L314.0 69.6 L313.3 70.2 L312.6 70.9 L311.8 71.5 L311.0 72.2 L310.2 72.8 L309.4 73.5 L308.7 74.2 L308.0 74.8 L307.3 75.4 L306.8 76.1 L306.2 76.8 L305.8 77.4 L305.5 78.0 L305.2 78.7 L305.1 79.3 L305.0 80.0" fill="none" stroke="#e2482c" stroke-width="4" stroke-linecap="round"/>'
        f'<path d="M315.2 44.9H306.8M315.2 52.7H306.8M306.8 60.5H315.2M306.8 68.3H315.2M315.2 76.1H306.8" stroke="#c2367f" stroke-width="1.8" stroke-opacity=".7"/>'
        # b: curly-brace stem and bowl
        f'<path d="M342 12C334 12 335 20 335 28V38C335 43 332 45 328 46C332 47 335 49 335 54V80" {st} stroke="#0a8fb3"/>'
        f'<circle cx="354" cy="61" r="18" {st} stroke="{ink}"/>'
    )


def wordmark_svg(dark=False):
    ink = "#ffffff" if dark else "#0b1630"
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 382 92" role="img" aria-label="FokoLab"><title>FokoLab</title>'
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
