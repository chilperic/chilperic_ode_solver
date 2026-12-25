## 95.1.0 — 24 December 2026

- **Correction in Dialectic.** With feed exactly 1, the page said that the point in the middle does not hold and that the curves turn for ever. That was wrong: they come to rest there, only slower and slower. The usual test treats the rules as straight lines, and exactly on this border it says nothing. There are now three verdicts (holds, does not hold, cannot tell), and in the middle the bend of the curves decides. The check that the turning lasts now follows the curves ten times longer and compares the size of the swing.
- The same page now says that the names of the opposites never enter the numbers.
- New tests on both sides of the border and exactly on it.

## 95.0.0 — 24 December 2026

- **The landscape is back** as the main map: every place is a lab, as before. New: every road starts at one of six deep questions. A question leads from place to place, one answer after the other, and its trail grows on the land. Each place also shows the questions that led there.
- **Through time** (`time.html`): the same questions as a long timeline with 62 answers in ten ages. New are the golden age of mathematics (Euler, Galois, Riemann, Hilbert, Noether, Grothendieck, Wiles), zero in India, relativity and the atom, DNA, gene scissors, protein folding, the printing press, the internet, the web, social media, deep learning, machines that talk, and the vaccines of 2020.
- Two new questions: “Is mathematics found or invented?” and “Can a machine think?”. Every answer on the land links to its moment in time, and back.
- `tools/bigmap.py` draws the land (`app/map.svg`), `tools/rivermap.py` the timeline (`app/time.svg`).

## 94.0.0 — 24 December 2026

- **A new map.** The start page begins with four old questions: What moves the world? What can I know? What is alive? How shall we live together? Each is the source of a river that runs through time. Along it stand 32 answers, from notches in a bone to a switch built from genes. Each one raises the next question, some were wrong, and every one can be tried. The rivers end in what nobody knows yet.
- A slider and “Let time run” show what was known in which year. The scale is stretched where much happened.
- Every lab has its place on a river. The data are in `app/rivers.js`; `tools/rivermap.py` in the repository chilperic.github.io draws them. The old landscape and its five trails are gone.

## 93.1.0 — 24 December 2026

- Audit. The workshop now reads ordinary English: “if a, b”, “b if a”, “only if”, “if and only if”, “unless”, “it does not rain”, “isn’t”. Before, such sentences were taken as one piece and the answer could mislead. It also says when a word such as “all” or “nobody” is beyond it.
- Wording: one voting sentence claimed more than Arrow’s theorem says; the check under “Where to draw the border” was only true for wide borders; the map shows many ways to model life, not all.
- On phones the menu fits in one line. Flags on the shore no longer cover its label.

## 93.0.0 — 24 December 2026

- **When to stop**: a room about reasoning on reasoning, with two models, `border` and `stopping`. 51 models.

## 92.0.0 — 24 December 2026

- **When opposites meet** (`dialectic`): two opposites that act on each other settle, exclude each other or turn for ever.

## 91.0.0 — 24 December 2026

- Questions has rooms: who contains whom, what can be known, and a workshop for arguments. “But why?” ladders at the round table.

## 90.0.0 — 24 December 2026

- **A round table for big questions**, and the Society lab with vote, opinions, trust, milk; `ageing` in Evolution.

## 89.0.0 — 23 December 2026

- New lab **Limits**: what can be known from inside. It has its own logo and Gödel's island on the map.
- **The creature on a line** meets a visitor from the plane: seen from inside, from inside with a diary, and from above. A diary cannot tell a tall visitor from a slow one.
- **The shadow that remembers**: one number of the Lorenz system and its own past bring back both wings (Takens). Another number, z, never can, because the system looks the same after half a turn.
- **Two stories, one curve**: a logistic and a Gompertz law fitted to the same points, how often the better fit is the wrong law, and where to measure next.
- **A forecast people read**: forecasts that change what they predict, when an honest one exists, and when none can.
- "What no machine can say" moved from Paradise to Limits. The trail "What can we know?" now starts with the new lab. 43 models.
- Calculations in `app/limits.js`, pictures in `app/run-limits.js`, tests in `tests/app-limits.mjs`.

## 88.0.0 — 23 December 2026

- New model in Paradise: **What no machine can say**. An honest machine meets a sentence that speaks about itself; build a better machine, and it has one too. A toy after Smullyan's printing machine, with Gödel's theorem, its date in Königsberg and its limits under "How it works". Rules in `app/deep.js`, tested against rules applied forward.
- Under every answer: **what this model cannot tell you**, one sentence for each of the 39 models.
- On the map: Gödel's island, where a map shows the island with the map on it, and a sixth trail, "What can we know?".

## 87.0.0 — 23 December 2026

- **Watch it move**, a new question for twelve models: water and carbon dioxide in a leaf pore, sugar burned in waves, an enzyme and its channel, T cells dividing, a ball between the two valleys of a chemical switch, and crowds of starts that circulate (Lorenz, Van der Pol, nerve, hunters and prey, epidemic, gene switch). It also works for your own equations. Every dot stands for an amount the model computed. Data in `app/live-model.js`, drawing in `app/live.js`, tests in `tests/app-live.mjs`.
- New model: sugar burning in waves (Sel'kov 1968).
- The map moves: water up the plant, carbon dioxide into the leaves, sugar to fruit and roots, a dividing cell, rivers, rain, seeds, climbers. "Hold still" stops it. Visitors who ask their device for less motion get the still map.
- A fifth trail across the map: "everything that moves".

## 86.0.0 — 23 December 2026

- The start page is one landscape in which every lab is a place. Click, zoom or drag; a card shows what is there and opens its models. Four questions can be followed from place to place. Drawn by `tools/bigmap.py` in chilperic.github.io into `app/map.svg`; behaviour in `app/map.js`.
- New lab **Soil**: rain on sand, loam and clay (Green and Ampt), heat going down, water pulled up through failing pipes (after Sperry and Love), bacteria that live off each other.
- New lab **Paradise**, for pure mathematics: Cantor's set, Cantor's diagonal, and loops round posts named by their word in the fundamental group. Calculations in `app/deep.js`, pictures in `app/run-deep.js`, tests in `tests/app-deep.mjs`.
- Corrected: "A leaf in the sun" now sends out heat from both sides of the leaf; before, only one side was counted. The first value is now the sunlight absorbed.
- Corrected: the test by ranks for two groups uses the continuity correction, as R and SciPy do. Before, its p value was too small for small tables.
- Texts are written for visitors. The checks say in plain words what was checked. The link to the source code is on the About page.
- Drawn results have a description for screen readers.

## 85.0.0 — 23 December 2026

- Fourteen labs, each with its own hand-written logo (`site/assets/brand/labs/`, drawn by `tools/labs.py` in chilperic.github.io). Six by subject: Plants, Metabolism, Cells, Evolution, Motion, Shapes. Six by method: ODE, Agents, Optimization, Chance, Patterns, Learning. Two for your own: Numbers, Model.
- `models.html` is now the entrance "Choose a lab". A model has one subject and can also appear in labs by method. Its page carries the logo of its subject.
- The old addresses of the agent, optimization and random pages lead to these labs.
- No model, solver or test threshold changed.

## 84.0.0 — 23 December 2026

- Every plot now uses the FokoPlot style, theme "lab", from one generated file (`app/fokoplot-style.js`): colours checked for colour-blind readers, grid lines at the ticks, names in ink joined to their line. The squared paper behind plots is gone.
- Downloaded Python scripts accept `--plot` and save the picture in the same style, with FokoPlot if it is installed and with written-out settings otherwise.
- New logo: each letter is one subject, from a molecule to a plant, above a logarithmic scale.
- CVs with more detail: five projects as question, method and outcome.
- No model, solver or test threshold changed.

## 83.0.0 — 23 December 2026

- The laboratories from before December 2026 are no longer published. Every old address forwards to its successor. The old version is on the branch `legacy/82.1.0`.
- Eight new experiments: season, ball of cells, contacts, town, boom and bust, climbers, matrix, fern.
- New page `data.html`: four questions about your own table. New page `book.html`.
- New logo with living cells.
- Tests: the browser tests of the old laboratories went with them; `tests/app-browser.mjs`, `tests/app-more.mjs` and `tests/app-data.mjs` cover the new pages. The numerical tests are unchanged.

## Design refresh — 21 December 2026

Visual redesign only; no model, solver, example or export code changed.

- New home page (`site/index.html`): the laboratories arranged by biological scale around the FokoLab spiral, a laboratory grid, the methods grouped as one modelling loop, and a band for the analysis studio, experiment library and book. Every link of the previous home page is kept, and the Model Atlas is now linked from it.
- New design layer `site/shared/foko-design.css`, loaded last on every page: FokoLab teal, rust, sand, sage and purple with the Plant Logic deep green and gold, shared with chilperic.github.io; Fraunces headings, Inter interface text and Source Serif 4 reading text, self-hosted in `site/assets/fonts/` (SIL OFL). Light mode re-tokens the application; dark mode restyles the shell; high-contrast mode is untouched.
- Header, lab bar, dialogs and footer restyled; header no longer overflows on phones.
- Checks run before and after: `tests/browser_regression.py` 78/79 → 79/79 (the homepage Atlas check now passes), `npm test` passes, and all 76 pages load with the same JavaScript errors as before (two pre-existing, on `evolution.html` and `continuum/approaches.html`).

## 80.4.2 — Restore the complete 80.3 experience

Restores the native organ-growth, transport and evolution animation renderers, controls, parameter panels, examples, plots and data exports from 80.3. The Research Hub and corrected acknowledgements remain. Model equation sections and source downloads are excluded; original scientific calculations run on a separate private server. The newer private C3–C4 research core remains separately preserved and is not silently substituted into these legacy simulations.

# 80.4.1 — 7 October 2026

Regression correction after the platform-wide 80.4.0 redesign.

- Restores the previous 80.3.2 home, laboratory, experiment, contact, acknowledgement, trust and non-plant research-page logic.
- Retains the redesigned Research Hub as the targeted interface improvement.
- Restores a visible plant-growth animation driven only by reduced archived simulation outputs; the public replay does not ship the unpublished scientific engine.
- Restores a visible C3–C4 evolution trajectory replay using archived research figures.
- Keeps plant/evolution public pages minimal and equation-free.
- Keeps protected plant/leaf engine files and parameter presets out of the public tree.
- Preserves the curated collaborator acknowledgements and scientific claim boundaries.

# 80.4.0 — 7 October 2026

Major public-interface redesign focused on research navigation, scientific visualisation and animation visibility.

- Rebuilt the FokoLab home and Research Hub with a shared modern visual system.
- Added sticky research navigation, responsive layout, scroll progress, restrained motion and consistent page hierarchy.
- Made archived scientific simulations and animations prominent rather than burying them behind text-heavy legacy layouts.
- Added auto-playing, pausable result reels using existing research outputs; no unpublished equations are shipped to the browser.
- Rebuilt the public C3–C4 continuum, evolution-journey and evolution-versus-optimisation pages around scientific interpretation and animated result replay.
- Aligned plant, leaf, fatty-acid, T-cell, acknowledgements, trust, laboratory directory, experiment catalogue and contact pages with the same design language.
- Preserved the protected plant research boundary: complete equations, detailed parameterisation, calibration files and private scientific development remain outside the public tree.
- Preserved the approved FokoLab brand assets.
- Added static and Playwright browser smoke tests for the redesigned public experience.

# 80.3.2 — 6 October 2026

Restores the public plant simulation outputs and scientific plots while keeping the unpublished research core protected.

- Restored an interactive public result explorer across Sudan, Niger, Germany, Canada and Brazil scenarios.
- Restored public Pareto, local sensitivity, Sobol, isotope-diagnostic, landscape and ecological-context figures.
- Kept the detailed equations, calibration files, raw parameterization and model-development record out of the public website.
- Retained the corrected distinction between landscape-search traces and biological evolutionary trajectories.
- Retained the curated collaborator acknowledgements with Jérémie Muller-Prokob and Yvonne Danisch as main collaborators.

# 80.3.1 — 6 October 2026

Scientific-hardening and publication-boundary release for the unpublished plant programme.

- Reframed the plant project around mechanistic evolution across the C3–C4 continuum rather than a C2-centred narrative.
- Separated physiological feasibility, landscape optimization and finite-population evolution in the public scientific description.
- Removed the unpublished plant/leaf executable engines, detailed equations and parameter presets from the current public site tree and replaced those routes with non-reconstructive research overviews.
- Removed plant/leaf parameter presets from public example registries and redacted serialized plant configurations from public recovery evidence.
- Curated acknowledgements: Jérémie Muller-Prokob and Yvonne Danisch are identified as main collaborators; the previous long thesis/programme qualification text was removed.
- Clarified the browser computation timeout: a timeout accepts no partial result.
- Public descriptions retain explicit uncertainty/provenance classes and the distinction between water-viscosity effects and other hydraulic resistances.

Note: prior public Git history can still contain earlier versions. This release removes them from the current published tree; repository-history cleanup is a separate operation.

# 80.3.0 — 6 October 2026

Persistent native actions, automatic example preparation with Undo, full-record evolutionary and multi-objective analysis, Contact portrait, discoverable institutional acknowledgements and cross-page visual/accessibility corrections. See site/AUDIT-80.3.md for scope and evidence.

# 79.2.0 — source-preserving integrated update

## Compared with the supplied 79.1 application

Retained all original scientific routes and catalogue records, original model equations, six optimization methods, four sensitivity methods, weighted fitting, broad statistics/ML/AI tools, original agent/genetics models, structured Model Studio imports and independent plot selectors. Added the exact original FADNS and fatty-acid models as Studio starters and direct Lipids experiments. Preserved original research/CV/contact/attribution and connected experimental workflow.

Integrated nine new laboratory entry points, 37 configurations, seasonal finite-resource plant bookkeeping, explicit lifetime/environment duration, weather forcing, seasonal trait selection, colored pathway landmarks and references, stochastic/branching/spatial/fractal demonstrations, distinct run/cancel/replay/comparison state, local saves, shareable input URLs, scientific exports and independently executed native Python references. Retained original general laboratories rather than routing users through compulsory book workflows.

Updated the home page and additive laboratory layouts, mobile disclosures, plotting styles, two-pane selection and WebGL-unavailable behavior. Bundled local SVG mathematics rendering while retaining the exact approved identity assets. Kept V6.17 chapter/section/practice/appendix navigation and search; added worked companions; excluded private author-planning pages from the public PDF and search index.

## Targeted original numerical correction

`src/core/statistics.js`: the prior ROC/PR function treated tied scores sequentially and omitted the first recall interval from average precision. New tests failed on perfect ranking (AP 0.5 rather than 1) and on a tied positive/negative pair (order-dependent AUC). The correction groups equal scores into a single threshold, includes every recall increment and rejects invalid/single-class input. It does not replace the statistics laboratory. The remaining 38 original core files are byte-identical.

## Source limits

This is not the inaccessible newer hosted website and does not claim recovery of its 374 advertised examples. Newly authored teaching reductions do not stand in for missing calibrated research code. The fatty-acid interpretation discrepancy remains explicitly unresolved. The original website has not been deployed over or modified.


### Constrained Python export correction — 6 October 2026

Python exports use parsed expressions with vector-indexed variables in every objective and constraint function. This fixes unbound constraint variables and the collision between a variable named `x` and the parameter vector. Six actual browser-generated scripts were independently executed against analytic constrained optima, and the 85-browser-check regression suite was rerun. See `site/optimization-export-verification.json`. These scripts independently solve the exported configuration with SciPy SLSQP; they do not claim to replay the browser algorithm. Unsupported translation semantics are refused explicitly.
