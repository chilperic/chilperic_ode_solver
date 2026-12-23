# Fokosome

Draw what you think will happen. Then let a mathematical model of a living system answer.
**https://chilperic.github.io/chilperic_ode_solver/** · made by Chilperic Armel Foko Kuate · formerly FokoLab · MIT licence

| Page | What it is for |
| --- | --- |
| `index.html` | Eight questions. You draw the curve first; the model draws its own; one paragraph says why. |
| `models.html` | All 22 models, each opened by one question. |
| `run.html` | Runs any model: what happens, where it settles, what if, chance, what matters most, comparison with data. `?own=1` runs your own equations. |
| `about.html` | How far to trust it, thanks, citation, earlier laboratories. |

Everything runs in the browser. No data leave the computer.

## Change something

```bash
node tools/build_app.mjs            # writes the four pages and app/guesses.json (add --tiles to redraw the thumbnails)
python3 -m http.server 8941         # then open http://localhost:8941/
npm test                            # numerics, model cards, leaf model, questions, guesses
python3 tests/browser_regression.py # the earlier laboratories in a real browser
```

- Equations, units and sources of each model: `site/src/models/model-cards.js` (the only place for them)
- What visitors read about each model: `app/catalog.js`
- The eight guesses: `tools/guesses.mjs`; every curve is computed there, and `tests/app-guesses.mjs` checks it against theory
- Numerical methods: `site/src/core/`; the questions of the run page: `app/ops.js`; the drawing sheet: `app/guess.js`
- C3-C4 leaf: `site/src/core/leaf-c3c4.js`, with an independent Python version in `site/downloads/leaf_c3c4.py`
- CVs: `site/cv/sources`, built by `tools/build_cvs.py`

Passing tests show that the arithmetic is right. They do not show that a model is right about nature.

The laboratories from before December 2026 stay in `site/`. They are kept as they were and are no longer developed. Their notes follow.

---

### 80.7 — region and audit repairs

Conditional legends, activity-aware intermediate diagnostics, explicit threshold sensitivity, previous-run warnings, and current-layout regression gates. The 80.3 native plant and leaf renderers remain preserved. [Audit and scientific limits](site/AUDIT-80.7.md). Nitrogen-budget parameterization remains queued; current continuum fractions explicitly denote catalytic capacity.

FokoLab 80.5.0 adds explicit evolutionary objectives, exploratory C2 intermediate mechanisms, and time-aligned replicate averages while preserving the restored 80.3 interface. Scientific assumptions and run limitations appear beside the results.

## FokoLab

**Scientific modelling, analysis and visualisation**  
Developed by **Dr. Chilperic Armel Foko Kuate**. Release **80.3.1**. Last updated **6 October 2026**.

[Open FokoLab](https://chilperic.github.io/chilperic_ode_solver/) · [Analysis studio](site/analysis-studio.html) · [Laboratories](site/labs.html) · [CV editions](site/cv.html) · [Scientific contributions](site/contributors.html)

FokoLab connects mechanistic modelling, numerical methods, statistical investigation and explanatory visualisation in a browser. The original numerical and biological laboratories are retained; the analysis studio is an addition, not a replacement.

### Run locally

From the repository root:

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory site
```

Open **http://127.0.0.1:8765/** in a browser. The analysis studio is at `/analysis-studio.html`. On Windows, replace `python3` with `py`. Keep the terminal open; Ctrl+C stops the server. Change `8765` to an unused port when necessary.

Python 3 is needed only for this local server. Running the browser application does not require installing NumPy, SciPy or Node. Those are needed for the corresponding exported Python scripts or developer tests. Use HTTP rather than opening individual HTML pages with `file://`, because the application uses modules and workers.

### Modelling and analysis

The retained workspaces include dynamical systems, stochastic processes, steady states, optimisation, sensitivity, fitting, symbolic methods and scientific computing. Plant physiology and C3–C4 adaptation remain publicly accessible as protected research overviews; the unpublished plant/leaf executable research implementations are not distributed in the current public tree. Fatty-acid metabolism and T-cell population tools remain accessible through their public laboratory routes.

The analysis studio contains **17 workflows and 30 plot views**, organised by the scientific question and compatible sampling design. It includes descriptive summaries, one- and two-group inference, matched pairs, unequal-variance multiple-group comparisons, rank comparisons, resampling, association, regression diagnostics, categorical outcomes, survival, time-series diagnostics, independent-run summaries and prospective design calculations.

Figures share the computed result but have independent view selectors. Recorded-observation, resampling and residual-geometry playback change the presentation, not the calculation. Supported exports include CSV, analysis JSON, SVG, PNG, self-contained interactive figure HTML and independent Python reproduction.

### CV downloads

CV content was updated **4 October 2026**. Each edition has a separate photo and no-photo PDF.

| Edition | Without photo | With photo |
| --- | --- | --- |
| Industry CV — English, 2 pages | [PDF](site/cv/industry_cv.pdf) | [PDF](site/cv/industry_cv_with_photo.pdf) |
| Academic CV — English, 3 pages | [PDF](site/cv/academic_cv.pdf) | [PDF](site/cv/academic_cv_with_photo.pdf) |
| Industry Lebenslauf — German, 2 pages | [PDF](site/cv/industry_cv_german.pdf) | [PDF](site/cv/industry_cv_german_with_photo.pdf) |

The supplied portrait is not retouched or cropped. Education is newest first, both master's degrees use **MSc**, and **Baccalauréat 2009** is included. See the [CV README](site/cv/README.md), [editable sources](site/cv/sources/) and [verified download manifest](site/cv/downloads.json).

### Scientific boundaries

Record model assumptions, units, parameters, initial conditions, simulation interval, sampling design and independent observational unit. Saved timepoints, cells within one culture and technical replicates are not automatically independent experiments. A parameter-response sweep is not physical time. Synthetic examples are not biological measurements or calibration evidence.

Missing or infeasible states remain distinguishable from evaluated states. A changed-conductance comparison is a separate calculation, not a replacement for a rejected leaf sample. Numerical non-convergence does not establish physical nonexistence. The leaf diagnostic separates a converged thermal candidate that violates hydraulic supply from a solver failure.

HC3 covariance is not cluster-robust inference. Moving-block bootstrap requires an explicitly stochastic, plausibly stationary series. A non-significant p-value is not proof of equivalence. Review each workflow's assumptions and missing-data policy before inference. General mixed-effects models, Cox regression and a cinematic redesign of every biological scene are not claimed as additions in this release.

### Verification and preservation

[Deployment source manifest](site/deployment-source-manifest.json) records the authored-source hashes, baseline and preserved CVs. [Release acceptance report](site/deployment-verification.json) records the numerical, Python-export, real module-worker, mobile-emulation, selected-route and download checks. These checks are not biological validation, full WCAG conformance or testing on every physical device.

The dated [pre-publication report](site/analysis-studio-verification.json) remains a historical record with its original scope; it must not be presented as a fresh hosted-website test. A source commit, a passed acceptance job and a completed Pages deployment are separate states. Use the workflow results and actual served version to establish publication.

The approved baseline is preserved on [legacy/80.1.0-user-approved](https://github.com/chilperic/chilperic_ode_solver/tree/legacy/80.1.0-user-approved), commit `39810f18526ea7eed1b02c3a30fffaddad490b57`.

Developer checks are listed in `package.json` and `tests/`. The former `deployment/802/` commands are not available in this checkout. Existing checks and reports target specific historical releases; their presence does not establish that the current checkout passes them. See [CONTRIBUTING.md](CONTRIBUTING.md) for the current layout and publication-tree reconciliation requirements.

### Repository layout

`site/` is the authored public application used by the local server and root landing-page redirect. `docs/` is a separately reachable publication tree that currently differs from `site/`; do not overwrite or remove it as a duplicate. `tools/` contains release and recovery utilities, while `tests/` contains regression checks. `site/cv/` contains six PDFs, editable LaTeX and the download manifest. Do not publish private author/recovery archives as website content.

### Attribution and citation

[Contributor records](site/contributors.json) distinguish research collaboration, supervision, institutions, publication authorship, cited model lineage and browser implementation. The plant work identifies Jérémie Muller-Prokob and Yvonne Danisch as main collaborators, with Antonio Rigueiro and Jonas Brass as research collaborators and Martin J. Lercher providing PI supervision and the research environment. Doctoral work acknowledges Oliver Ebenhöh, Adélaïde Raguin and Barbara M. Bakker. T-cell records preserve the thesis-based acknowledgments, including Wilfred Ndifon and Gisèle Mophou. No credit implies endorsement of every browser result.

Use [CITATION.cff](site/CITATION.cff), the relevant model references and the actual software version when citing work. Software licence: [MIT](site/LICENSE). Preserve third-party notices; do not infer permission to reuse personal CV or portrait material from a software licence.

For a reproducible issue, provide the laboratory URL, browser, model, configuration, expected and actual outcome, and diagnostic or console output. Remove private data before opening a public issue.


### 80.3: shared workflow and evolutionary analysis

Selecting an example prepares native inputs without a separate Load click. The primary Run stays visible in a bottom command bar, with Cancel when the native solver supports interruption and an Inputs shortcut. Plot choices and playback do not rerun the scientific model. Undo example restores the previous draft on the connected dropdowns.

`site/decision-studio.html` analyses explicit 2–6-objective records, including all-objective nondomination, ranks and crowding, linked 2D/3D/parallel views, feasibility, descriptive correlation, exact two-objective hypervolume with a fixed reference, evaluation histories and recorded evolutionary events. Import a completed native multi-objective optimization or evolutionary result; the original record remains in provenance. Failed candidates are excluded from dominance calculations, not replaced by zeros. A finite nondominated set is not a certified global front. Biological generations are not optimizer iterations.

Contact uses the existing unmodified portrait. Acknowledgements are linked in the shared navigation and footer, distinguishing collaborators, supervisors, institutions, historical research funding and cited model literature. Marie Skłodowska-Curie / PoLiMeR 812616 and AIMS support are credited without implying endorsement of all browser software. All six CV editions are preserved.

For executed acceptance and remaining limitations see `site/audit-80.3.json` and `site/AUDIT-80.3.md`. Automated checks are not biological calibration, physical-device certification or full WCAG conformance. The approved `legacy/80.1.0-user-approved` branch is unchanged.


#### Constrained Python export correction — 6 October 2026

Python exports use parsed expressions with vector-indexed variables in every objective and constraint function. This fixes unbound constraint variables and the collision between a variable named `x` and the parameter vector. Six actual browser-generated scripts were independently executed against analytic constrained optima, and the 85-browser-check regression suite was rerun. See `site/optimization-export-verification.json`. These scripts independently solve the exported configuration with SciPy SLSQP; they do not claim to replay the browser algorithm. Unsupported translation semantics are refused explicitly.


#### 80.6.0 — assimilation and simultaneous evolution playback

Whole-cycle mean net assimilation is the default evolution objective, with explicit units, averaging duration and reference scale. Illuminated-hours and weighted rate objectives are separate choices. Individual replicate residents now animate beside the descriptive mean, with conditional feasibility hatching and local objective-direction arrows. Finite-population playback retains real individuals and independent populations alongside the mean. Enzyme-specific nitrogen allocation and classification-threshold calibration are queued next. Scientific implementation remains private.

### Maintaining this repository

See [CONTRIBUTING.md](CONTRIBUTING.md) for the directory map, output conventions, provenance and cleanup boundaries.
