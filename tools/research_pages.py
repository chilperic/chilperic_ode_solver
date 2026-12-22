"""Rebuild the four research project pages in the three-acts night design (22 Dec 2026).

Keeps every page's own text, tables, links and source figures; drops the old shells, cards and
graphical abstracts. The abstract at the top of each page is the three-acts abstract written by
chilperic.github.io tools/acts.py --codyledon (assets/research/*/*-scientific-abstract.svg).

    python3 tools/research_pages.py
"""
from __future__ import annotations

import re
from pathlib import Path

from bs4 import BeautifulSoup

SITE = Path(__file__).resolve().parent.parent / "site"
V = "4"
PAGES = {
    "research/tcell-proliferation.html": dict(c="tc", scale="Cells · MSc research, AIMS Ghana", abstract="tcell/tcell-scientific-abstract.svg",
                                              q="How fast do T cells divide, and when do they die?"),
    "research/fatty-acid-metabolism.html": dict(c="fa", scale="Molecules · PhD research, HHU Düsseldorf", abstract="fatty-acid/fatty-acid-scientific-abstract.svg",
                                                q="How does the liver switch fatty-acid synthesis on and off?"),
    "research/photosynthesis.html": dict(c="leaf", scale="Leaves · postdoctoral research, CEPLAS", abstract="photosynthesis/photosynthesis-scientific-abstract.svg",
                                         q="How do heat, water and biochemistry together limit a leaf, and which C₃–C₄ route does evolution take?"),
    "research/software.html": dict(c="cd", scale="Software", abstract="software/software-scientific-abstract.svg",
                                   q="Can your own model go from equations to evidence in the browser?"),
}
OLD_ABSTRACT = re.compile(r"(scientific-abstract|research-cover|evolution-landscape-scheme|editorial-cover|preview)\.(svg|webp|png)")


def clean(node):
    """Strip presentation classes, inline styles and old ids from a content fragment."""
    for el in node.find_all(True):
        for a in ("class", "style", "data-v76-appbar"):
            el.attrs.pop(a, None)
        if el.name == "img":
            el["loading"] = "lazy"
            el["decoding"] = "async"
    return node


def text_fix(html):
    return html.replace("FokoLab", "Codyledon")


def build(rel, cfg):
    src = SITE / rel
    soup = BeautifulSoup(src.read_text(), "html.parser")
    main = soup.find(id="main-content") or soup.find("main")
    h1 = main.find("h1")
    title = h1.get_text(" ", strip=True)
    hero = h1.find_parent(["section", "header"])
    leads = []
    if hero:
        for p in hero.find_all("p"):
            cls = " ".join(p.get("class", []))
            if "eyebrow" in cls:
                continue
            tx = p.get_text(" ", strip=True)
            if tx and len(tx) > 20:
                leads.append(str(clean(p)))
        links = [a for a in hero.find_all("a") if a.get("href") and not OLD_ABSTRACT.search(a.get("href", ""))]
    else:
        links = []
    sections = []
    for ch in main.find_all(recursive=False):
        if ch is hero or ch.name in ("nav", "div") or "project-bottom-nav" in (ch.get("class") or []):
            continue
        if ch.name == "figure" and ch.find("img", src=OLD_ABSTRACT):
            continue
        for fig in ch.find_all("figure"):          # old abstracts and schemes inside sections
            img = fig.find("img")
            if img and OLD_ABSTRACT.search(img.get("src", "")):
                fig.decompose()
        h2 = ch.find("h2")
        if ch.name == "details":
            sm = ch.find("summary")
            body = "".join(str(clean(x)) for x in ch.contents if x is not sm)
            sections.append((sm.get_text(" ", strip=True) if sm else "More", body, True))
            continue
        if not h2:
            continue
        head = h2.get_text(" ", strip=True)
        h2.decompose()
        body = "".join(str(x) for x in clean(ch).contents).strip()
        if body:
            sections.append((head, body, False))
    actions = "".join(f'<a class="ra-link" href="{a["href"]}">{a.get_text(" ", strip=True)} →</a>' for a in links[:4])
    blocks = []
    for head, body, fold in sections:
        if fold:
            blocks.append(f'<details class="rp-block"><summary>{head}</summary><div class="rp-body">{body}</div></details>')
        else:
            blocks.append(f'<section class="rp-block"><h2>{head}</h2><div class="rp-body">{body}</div></section>')
    toc = "".join(f'<a href="#s{i}">{h}</a>' for i, (h, _, f) in enumerate(sections) if not f)
    blocks = [b.replace('<section class="rp-block">', f'<section class="rp-block" id="s{i}">', 1) for i, b in enumerate(blocks)]
    desc = soup.find("meta", attrs={"name": "description"})
    page = f"""<!DOCTYPE html>
<html lang="en" data-appearance="dark">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta name="description" content="{desc['content'] if desc else title}"/>
<title>{text_fix(title)} · Research · Codyledon</title>
<link rel="icon" href="../assets/brand/codyledon-icon.svg" type="image/svg+xml"/>
<script src="../src/integration/registry.js"></script><script src="../src/integration/transfer.js"></script><script defer="" src="../src/integration/shell.js"></script><link rel="stylesheet" href="../shared/platform.css?v=6054fa956e0d"/><script src="../shared/platform.js?v=1918f619f267"></script><link rel="stylesheet" href="../shared/foko-design.css?v=2026.12.22c"/><link rel="stylesheet" href="../shared/atlas.css?v=8"/><script defer src="../shared/atlas.js?v=11"></script>
<link rel="stylesheet" href="../styles/research-acts.css?v={V}"/>
</head>
<body data-foko-integrated="true" data-lab="research" data-page-key="research" data-subject="research">
<nav aria-label="Skip navigation" class="fl-skip-nav"><a class="fl-skip" href="#main-content">Skip to content</a></nav>
<div id="main-content" class="ra rp ra-{cfg['c']}" role="main" data-atlas-keep>
<header class="ra-hero rp-hero">
  <p class="ra-kicker"><a href="../research.html">Research</a> · <span class="ra-scale-in">{cfg['scale']}</span></p>
  <h1>{text_fix(title)}</h1>
  <p class="ra-q">{cfg['q']}</p>
  {''.join(text_fix(x) for x in leads[:2])}
  <div class="ra-actions">{text_fix(actions)}</div>
</header>
<figure class="rp-abstract"><a href="../assets/research/{cfg['abstract']}?v={V}"><img src="../assets/research/{cfg['abstract']}?v={V}" alt="Graphical abstract of {text_fix(title)}, in three acts" width="1600" height="900"/></a>
<figcaption>Graphical abstract, three acts. Schematic: no data shown. Open it full size.</figcaption></figure>
<nav class="rp-toc" aria-label="On this page">{toc}</nav>
{''.join(text_fix(b) for b in blocks)}
<nav class="rp-next" aria-label="Other projects"><a href="../research.html">← All research</a>{''.join(f'<a href="../{r}">{text_fix(BeautifulSoup((SITE / r).read_text(), "html.parser").find("h1").get_text(" ", strip=True)) if r != rel else ""}</a>' for r in PAGES if r != rel)}</nav>
</div>
<footer class="fl-site-footer"><a href="../index.html">Home</a><a href="../research.html">Research</a><a href="../contributors.html">Acknowledgements</a><a href="../trust.html">Methods &amp; limitations</a><a href="../contact.html">Contact</a></footer>
</body>
</html>
"""
    return page


def main():
    out = {rel: build(rel, cfg) for rel, cfg in PAGES.items()}   # read all first: titles are cross-linked
    for rel, page in out.items():
        (SITE / rel).write_text(page)
        print("wrote", rel)


if __name__ == "__main__":
    main()
