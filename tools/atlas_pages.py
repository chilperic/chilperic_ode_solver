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



def ladder(rows):
    """A stepped figure: each rung is a separate claim that needs its own evidence."""
    out = ['<ol class="at-ladder">']
    for i, (t, x) in enumerate(rows, 1):
        out.append(f'<li style="--i:{i}"><b>{e(t)}</b><span>{x}</span></li>')
    return "".join(out) + "</ol>"


def ledger(rows):
    """Label/description rows, for scope statements."""
    return '<dl class="at-ledger">' + "".join(f"<dt>{e(t)}</dt><dd>{x}</dd>" for t, x in rows) + "</dl>"


def trust():
    page("trust.html", title="Scientific scope and numerical evidence", kicker="About · methods & evidence",
         lead="A rendered plot is not a validation certificate. Model assumptions, numerical execution, observation semantics and empirical adequacy are separate claims.",
         actions=[("Current execution record", "release-evidence.json"), ("Preservation evidence", "preservation.json"), ("Publication boundary", "publication.html")],
         sections=[
             ("claims", "Four claims, four kinds of evidence", ladder([
                 ("Model assumptions", "What the equations say about the system, and what they leave out."),
                 ("Numerical execution", "Whether the computer solves those equations correctly: analytic limits, conserved quantities, reference runs."),
                 ("Observation semantics", "What a measured quantity means in the model: units, noise, what the instrument actually sees."),
                 ("Empirical adequacy", "Whether the model agrees with independent data it was not fitted to."),
             ]) + "<p>Each rung needs its own evidence. A passing test on one rung says nothing about the rungs above it.</p>"),
             ("original", "Original numerical tools are retained",
              '<p>Use the method-specific diagnostics in the <a href="optimization.html">optimization</a>, <a href="sensitivity.html">sensitivity</a>, <a href="fitting.html">fitting</a>, <a href="statistics.html">statistics</a> and other original laboratories. Their original source implementations have not been replaced with smaller demonstrations.</p>'),
             ("biology", "What each biological experiment is, and is not", ledger([
                 ("Plant resources", "Finite carbon, water and nitrogen ledgers; explicit precipitation, irrigation, tissue turnover, mineralization, leaching, single-season senescence and seed-bank carry-over. Net carbon production is a leaf-carbon-dependent phenomenological response. Root hydraulics, stomatal optimization, leaf area dynamics and calibrated yield prediction are not implemented."),
                 ("Leaf physiology", "A fixed-kinetics C3 Rubisco/light limitation calculation, and a separate dynamic heat-balance experiment with prescribed transpiration. These are not a coupled C3/C4/CAM research physiology model."),
                 ("Adaptation", "A newly authored finite-season fitness proxy and weak-mutation Moran substitutions. The season samples a stated window of the environmental cycle. C3/intermediate/C4 shading is an illustrative trait legend, not an inferred boundary or evidence of an evolutionary pathway."),
                 ("T cells", "A finite-generation ODE teaching model. Original agent and connected-research workflows remain available. Neither is a replacement for full Smith–Martin, Cyton or patient-data inference."),
             ])),
             ("lipids", "Fatty-acid interpretation remains qualified",
              "<p>The original 18-state FADNS and four-pool fatty-acid equations are unchanged. Total FAS occupancy and numerical reference comparisons can test those equations’ implementation. They do not validate a calibrated mechanism or establish bistability.</p>"
              "<p>The relationship between the source research bistability claim and a browser uniqueness argument is not resolved here. The original full equations, parameter assumptions, admissible domain and independent analysis would have to be compared. No equation or tolerance was changed merely to obtain an expected number of steady states.</p>"),
             ("tests", "How to read the tests",
              "<p>Analytic limits, conserved quantities, independently executed Python calculations and known-answer core probes are stronger than import-only checks. Nevertheless, their scope is bounded. Historical test totals are retained only as historical documents in the author package and do not certify this release.</p>"),
         ],
         more=[("Publication boundary", "publication.html"), ("Downloads & verification", "recovery.html"), ("Check this installation", "verify.html")])


def publication():
    page("publication.html", title="Publication and research boundaries", kicker="About · publication notes",
         lead="The public website includes a derivative of <i>Scientific Mastery V6.17 Design Revision</i>. The scientific chapters, section links, worked practice destinations and appendices keep the same physical page numbers.",
         actions=[("Open the book", "book.html"), ("Publication record (JSON)", "materials/publication-status.json")],
         sections=[
             ("distributed", "What is distributed", "<p>Author-planning pages 6–9 are omitted from the public companion. Scientific pages retain their original numbering.</p>"),
             ("sources", "Three distinct model sources", ledger([
                 ("New teaching reductions", "Seasonal plant resources, two-trait evolutionary fitness, the leaf thermal experiment, generation-resolved cell examples and the mathematical demonstrations. Equations, illustrative parameter choices and limits are available in each laboratory."),
                 ("Retained public research reductions", "The 18-state FADNS and four-state fatty-acid models, plus original research-inspired agent and connected-workflow examples. Their presence does not make them complete calibrated research implementations."),
                 ("Unpublished plant research", "Interactive simulations and selected results are available online. Full source and calibration datasets are not included in public downloads."),
             ])),
             ("attribution", "Code and source attribution",
              "<p>Existing source acknowledgements, creator pages and collaborator attribution are retained. References to notebooks in the book describe the book’s source ecosystem; they do not assert that those notebook files are bundled in this website.</p>"
              "<p>The exact source/public PDF hashes are recorded in the publication record. A hash verifies file identity, not scientific validity or distribution rights.</p>"),
         ],
         more=[("Methods & evidence", "trust.html"), ("Acknowledgements", "contributors.html")])


def integration_notes():
    page("integration-notes.html", title="Your scientific workspace", kicker="About · platform & source",
         lead="Build a model, compare experiments and carry the results into analysis.",
         actions=[("Open the laboratories", "labs.html"), ("Your experiments", "saved-experiments.html")],
         sections=[
             ("workflow", "Four habits the platform is built around", ladder([
                 ("Choose a question", "Explore 28 workspaces and 374 runnable examples. Living systems, stochastic processes and evolution share navigation and experiment records, while each model retains its own equations, units and assumptions."),
                 ("Keep a reproducible record", "Save model conditions, random seeds, outputs and observations together. Browser storage belongs to this device; exported records let you preserve or share an experiment."),
                 ("Interpret with the model in view", "Equations and parameter descriptions stay beside each laboratory. Illustrative scenarios are distinct from observations. Descriptive curve fitting does not establish biological validity or mechanistic calibration."),
                 ("Run it locally", "Download and extract the public website source, then run <code>python3 -m http.server 8000</code> inside its FokoLab directory and open http://localhost:8000. The package contains the browser models and Python exports; the full book is not included."),
             ])),
             ("links", "Where to go next", '<div class="at-links"><a href="trust.html">Methods and model scope</a><a href="recovery.html#exports">Download scope and public source</a><a href="book.html">Book &amp; chapter companions</a><a href="verify.html">Check this installation</a></div>'),
         ],
         more=[("Methods & evidence", "trust.html"), ("Downloads & verification", "recovery.html")])


def recovery():
    page("recovery.html", title="Downloads & verification", kicker="About · platform & source",
         lead="What you can run here, what you can download, and what stays private. Software checks show that the code does what it says; they do not validate the biology.",
         actions=[("Check this installation", "verify.html"), ("Public recovery test record", "recovery-tests.json")],
         sections=[
             ("online", "Run online", "<p>Plant and leaf simulations run online. Their unpublished research source is not part of any public download. Cell, lipid, random-process and general evolution teaching labs remain available where their public source is meant to be shared.</p>"
              '<div class="at-links"><a href="plants/index.html">Plant growth</a><a href="leaf/index.html">Leaf physiology</a><a href="tcells/index.html">Cell lineages</a><a href="lipids/index.html">Lipid reactions</a><a href="random.html">Random processes</a><a href="continuum/advanced.html">Evolution journey</a><a href="continuum/approaches.html">Evolution &amp; search</a></div>'),
             ("boundary", "Research boundary", '<p>Detailed equations, parameter sets, calibration material and executable workflows for the unpublished C3–C4 project are kept outside this public release; access on request. The plant pages give simulations, model limitations and attribution.</p><div class="at-links"><a href="plant-logic.html">Plant Logic &amp; Trait Design</a><a href="experiments.html">Experiment catalogue</a><a href="book.html">Book companion</a></div>'),
             ("exports", "Export options", '<p>Use the figure and result export controls in each laboratory. Full plant research code and calibration packages are not available for download.</p><div class="at-links"><a href="integration-notes.html">Public software and local setup</a></div>'),
         ],
         more=[("Methods & evidence", "trust.html"), ("Publication boundary", "publication.html")])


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
        f'<a class="hm-spec" href="{p}"><canvas class="flow" aria-hidden="true" data-system="{s}" data-palette="n{pal}" data-alpha=".9" data-x=".5" data-y=".5" data-scale="1.05"></canvas>'
        f'<span class="hm-tag"><small>Specimen {i:02d}</small><b>{e(t)}</b><span>{e(x)}</span></span></a>'
        for i, (s, pal, t, x, p) in enumerate(SPECIMENS, 1))
    qs = "".join(f'<li><a href="{p}"><span class="hm-q">{e(q)}</span><span class="hm-lab">{e(l)} →</span></a></li>' for q, l, p in QUESTIONS)
    doc = (f'{head}{body_tag}<nav aria-label="Skip navigation" class="fl-skip-nav"><a class="fl-skip" href="#main-content">Skip to content</a></nav>'
           '<main id="main-content" class="hm">'
           '<section class="hm-open"><canvas class="flow" aria-hidden="true" data-system="network" data-palette="nmixed" data-alpha=".7" data-x=".72" data-scale="1.1"></canvas>'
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
           '<section class="hm-research"><canvas class="flow" aria-hidden="true" data-system="venation" data-palette="ngold" data-alpha=".7" data-x=".8" data-scale="1"></canvas>'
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
    trust()
    publication()
    integration_notes()
    recovery()
