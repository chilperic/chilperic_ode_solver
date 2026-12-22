"""Generate FokoLab reading pages in the Atlas architecture (Dec 2026).

The old page bodies are replaced, not restyled: each page is written from the
content below into one template (plate, text column, margin rail, colophon).
The <head> of the existing file is kept so the shared shell, search and
analytics-free scripts keep working. Run:  python3 tools/atlas_pages.py
"""
from __future__ import annotations
import html, re
from pathlib import Path

SITE = Path(__file__).resolve().parents[1] / "site"
e = html.escape


def initials(name: str) -> str:
    parts = [p for p in re.split(r"[\s.-]+", name) if p and p[0].isupper()]
    return (parts[0][0] + parts[-1][0]) if len(parts) > 1 else name[:2].upper()


def people(rows):
    out = ['<div class="at-people">']
    for name, role, text in rows:
        out.append(f'<article class="at-person"><span class="at-initials" aria-hidden="true">{e(initials(name))}</span>'
                   f'<span class="at-role">{e(role)}</span><h3>{e(name)}</h3><p>{text}</p></article>')
    out.append("</div>")
    return "".join(out)


def plates(rows):
    return '<div class="at-plates">' + "".join(f"<article><h3>{e(t)}</h3><p>{x}</p></article>" for t, x in rows) + "</div>"


def page(path: str, *, title: str, kicker: str, lead: str, sections, meta=(), actions=(), more=()):
    f = SITE / path
    src = f.read_text(encoding="utf-8")
    head = src[: src.index("<body")]
    body_tag = re.search(r"<body[^>]*>", src).group(0)
    body_tag = body_tag.replace("<body", '<body data-atlas-static="true"', 1) if "data-atlas-static" not in body_tag else body_tag
    depth = "../" * path.count("/")
    rail = "".join(f'<li><a href="#{sid}">{e(h)}</a></li>' for sid, h, _ in sections)
    more_links = "".join(f'<a href="{depth}{p}">{e(t)}</a>' for t, p in more)
    secs = []
    for i, (sid, h, body) in enumerate(sections, 1):
        secs.append(f'<section class="at-sec" id="{sid}"><p class="at-sec-no">{i:02d}</p><h2>{e(h)}</h2>{body}</section>')
    meta_html = ("<ul class=\"at-plate-meta\">" + "".join(f"<li><b>{e(k)}</b> {e(v)}</li>" for k, v in meta) + "</ul>") if meta else ""
    act_html = ("<div class=\"at-plate-actions\">" + "".join(
        f'<a class="at-btn{" primary" if i == 0 else ""}" href="{depth}{p}">{e(t)}</a>' for i, (t, p) in enumerate(actions)) + "</div>") if actions else ""
    doc = (f'{head}{body_tag}<nav aria-label="Skip navigation" class="fl-skip-nav"><a class="fl-skip" href="#main-content">Skip to content</a></nav>'
           f'<section class="at-plate"><p class="at-plate-no">{e(kicker)}</p><h1>{e(title)}</h1><p class="at-plate-lead">{lead}</p>{meta_html}{act_html}</section>'
           f'<main id="main-content" class="at-read"><article>{"".join(secs)}</article>'
           f'<aside class="at-rail" aria-label="On this page"><h2>On this page</h2><ol>{rail}</ol>'
           f'{"<div class=\"at-rail-more\">" + more_links + "</div>" if more_links else ""}</aside></main>'
           f'<footer class="fl-site-footer at-colophon"><a href="{depth}index.html">Home</a><a href="{depth}contact.html">Contact</a>'
           f'<a href="{depth}contributors.html">Acknowledgements</a><a href="{depth}trust.html">Methods &amp; limitations</a>'
           f'<span>FokoLab · research and teaching software by Chilperic Armel Foko Kuate</span></footer>'
           "</body></html>\n")
    f.write_text(doc, encoding="utf-8")
    print("wrote", path)


def contributors():
    page("contributors.html",
         title="Acknowledgements", kicker="About · people",
         lead="Credits are kept close to the work they supported. Collaboration, supervision, publication authorship and FokoLab software implementation are distinct contributions.",
         meta=[("Projects", "plant adaptation · fatty-acid metabolism · T-cell proliferation"), ("Record", "machine-readable in contributors.json")],
         sections=[
             ("plants", "Plant physiology, C3–C4 adaptation and evolution", people([
                 ("Jérémie Muller-Prokob", "Main collaborator", "Scientific and technical collaboration on the plant project."),
                 ("Yvonne Danisch", "Main collaborator", "Substantial bachelor-thesis contribution to implementation, model execution, validation and analysis."),
                 ("Antonio Rigueiro", "Research collaborator", "Paper-level contributor."),
                 ("Jonas Brass", "Research collaborator", "Hydraulic-model discussions, including the role of water temperature in conductance."),
                 ("Martin J. Lercher", "Principal investigator", "Supervision and research environment."),
             ]) + '<p class="at-note">The project is collaborative. Specific paper authorship and software ownership are stated with the corresponding output.</p>'),
             ("lipids", "Fatty-acid kinetics and metabolism", people([
                 ("Oliver Ebenhöh", "Doctoral supervisor", "Supervision and research collaboration."),
                 ("Adélaïde Raguin", "Co-supervisor", "Scientific collaboration; coauthor of the 2023 kinetic-data review."),
                 ("Barbara M. Bakker", "Collaborator", "Scientific collaboration; coauthor of the 2023 kinetic-data review."),
             ]) + '<div class="at-links"><a href="https://doi.org/10.1042/BSR20222496">Bioscience Reports (2023)</a><a href="https://doi.org/10.1016/j.ymben.2022.09.002">Metabolic Engineering (2022)</a></div>'),
             ("tcells", "T-cell proliferation modelling", people([
                 ("Wilfred Ndifon", "Supervisor", "Research supervision and scientific guidance."),
                 ("Gisèle Mophou", "Supervisor", "Research supervision and scientific guidance."),
                 ("Maseim Bassis Kenmoe", "Guidance", "Research assistance and guidance acknowledged in the MSc work."),
                 ("Kristan Schneider", "Advice", "Scientific discussion and advice."),
                 ("Martin Eichner", "Advice", "Scientific advice."),
             ]) + '<div class="at-links"><a href="research/tcell-proliferation.html">Research record and thesis context</a></div>'),
             ("institutions", "Institutions and research support", plates([
                 ("HHU Düsseldorf · CCB", "Research environment and supervision in computational biology."),
                 ("CEPLAS", "Plant-science research environment."),
                 ("MSCA · PoLiMeR", "Doctoral training and research network."),
                 ("AIMS", "Mathematical training and research environment."),
             ])),
         ],
         more=[("Structured contributor record", "contributors.json"), ("Profile and CVs", "cv.html"), ("Research projects", "research.html")])



SPECIMENS = [
    ("plant", "green", "Whole plants", "Carbon, water and nitrogen over a season", "plants/index.html"),
    ("venation", "green", "Leaves", "Gas exchange, electron transport, leaf heat", "leaf/index.html"),
    ("cells", "violet", "Cell lineages", "Activation, division and death of T cells", "tcells/index.html"),
    ("chains", "rust", "Fatty acids", "Chain elongation and product distributions", "lipids/index.html"),
    ("phylogeny", "violet", "Evolution", "C3 to C4 paths, fitness landscapes, drift", "evolution-hub.html"),
    ("lorenz", "teal", "Dynamics", "Trajectories, equilibria, bifurcations", "ode.html"),
    ("galton", "gold", "Chance", "Random processes and their distributions", "random.html"),
    ("turing", "teal", "Patterns", "Diffusion, fronts and spatial structure", "diffusion.html"),
]
QUESTIONS = [
    ("Which leaf traits pay off in a hot, dry season?", "Leaf physiology", "leaf/index.html"),
    ("When does a mutation fix in a small population?", "Population genetics", "population-genetics.html"),
    ("Is this steady state stable, and where does it switch?", "Bifurcations", "bifurcation.html"),
    ("Can my data tell these parameters apart?", "Sensitivity", "sensitivity.html"),
    ("Which candidates are not dominated by any other?", "Evolution & optimization", "decision-studio.html"),
    ("I have my own equations.", "Model Studio", "studio.html"),
]


def home():
    f = SITE / "index.html"
    src = f.read_text(encoding="utf-8")
    head = src[: src.index("<body")]
    body_tag = re.search(r"<body[^>]*>", src).group(0)
    if "data-atlas-static" not in body_tag:
        body_tag = body_tag.replace("<body", '<body data-atlas-static="true"', 1)
    tiles = "".join(
        f'<a class="hm-spec" href="{p}"><canvas class="flow" aria-hidden="true" data-system="{s}" data-palette="{pal}" data-alpha=".8" data-x=".5" data-y=".5" data-scale="1.05"></canvas>'
        f'<span class="hm-tag"><small>Specimen {i:02d}</small><b>{e(t)}</b><span>{e(x)}</span></span></a>'
        for i, (s, pal, t, x, p) in enumerate(SPECIMENS, 1))
    qs = "".join(f'<li><a href="{p}"><span class="hm-q">{e(q)}</span><span class="hm-lab">{e(l)} →</span></a></li>' for q, l, p in QUESTIONS)
    doc = (f'{head}{body_tag}<nav aria-label="Skip navigation" class="fl-skip-nav"><a class="fl-skip" href="#main-content">Skip to content</a></nav>'
           '<main id="main-content" class="hm">'
           '<section class="hm-open"><canvas class="flow" aria-hidden="true" data-system="network" data-palette="mixed" data-alpha=".55" data-x=".72" data-scale="1.1"></canvas>'
           '<p class="at-plate-no">FokoLab · an open modelling laboratory</p>'
           '<h1>Build a model of a living system.<em> Then put it to the test.</em></h1>'
           '<p class="hm-lead">Molecules, cells, leaves, whole plants and evolving populations, each as a working laboratory in your browser. Change an assumption, run the simulation, and see what the evidence can and cannot tell you.</p>'
           '<div class="at-plate-actions"><a class="at-btn primary" href="labs.html">Open a laboratory</a><a class="at-btn" href="studio.html">Build your own model</a><a class="at-btn" href="examples.html">Model Atlas</a></div>'
           '<ul class="at-plate-meta"><li><b>40</b> laboratories</li><li><b>554</b> documented examples</li><li><b>0</b> installs: everything computes in this tab</li></ul></section>'
           '<section class="hm-cabinet" aria-labelledby="cab"><header><p class="at-sec-no">The cabinet</p><h2 id="cab">Eight specimens, each one computed live</h2>'
           '<p>Every tile below is a small simulation running now, drawn from the subject of the laboratory it opens.</p></header>'
           f'<div class="hm-grid">{tiles}</div></section>'
           '<section class="hm-ask" aria-labelledby="ask"><header><p class="at-sec-no">Start from a question</p><h2 id="ask">What do you want to find out?</h2></header>'
           f'<ol>{qs}</ol></section>'
           '<section class="hm-research"><canvas class="flow" aria-hidden="true" data-system="venation" data-palette="gold" data-alpha=".55" data-x=".8" data-scale="1"></canvas>'
           '<div><p class="at-sec-no">Current research</p><h2>Plant Logic &amp; Trait Design</h2>'
           '<p>Which traits should a crop plant carry under climate stress? Mechanistic models from one leaf to a whole season, asked one question at a time.</p>'
           '<div class="at-plate-actions"><a class="at-btn primary" href="plant-logic.html">Read the project</a><a class="at-btn" href="research.html">All research</a></div></div></section>'
           '</main>'
           '<footer class="fl-site-footer at-colophon"><a href="index.html">Home</a><a href="contact.html">Contact</a><a href="contributors.html">Acknowledgements</a>'
           '<a href="trust.html">Methods &amp; limitations</a><span>FokoLab · research and teaching software by Chilperic Armel Foko Kuate</span></footer>'
           "</body></html>\n")
    f.write_text(doc, encoding="utf-8")
    print("wrote index.html")


if __name__ == "__main__":
    contributors()
    home()
