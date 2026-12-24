# FokoLab

Draw what you think will happen. Then let a mathematical model of a living system answer.
**https://chilperic.github.io/chilperic_ode_solver/** · made by Chilperic Armel Foko Kuate · MIT licence

| Page | What it is for |
| --- | --- |
| `index.html` | Eight questions. You draw the curve first; the model draws its own; one paragraph says why. |
| `models.html` | Eighteen labs, each with its own logo; behind them 51 models, each opened by one question. |
| `questions.html` | Seven big questions and nine sciences at one round table, with models to try. |
| `sciences.html` | Which science contains which, and one bridge between every two of the nine. |
| `shore.html` | Known, not yet known, never knowable, nobody can tell: twelve questions to sort. |
| `think.html` | A workshop for logic: write down what you accept, see what follows, find the contradiction. |
| `stop.html` | Reasoning about reasoning: the border of a system, the levels above it, and when to stop. |
| `run.html` | Runs any model: what happens, where it settles, what if, chance, what matters most, comparison with data. `?own=1` runs your own equations. |
| `data.html` | Your own table, four questions: are the groups different, do two things go together, which curve fits, can I predict it? |
| `book.html` | The free book, by part and chapter. |
| `about.html` | How far to trust it, thanks, citation, the logo. |

Everything runs in the browser. No data leave the computer.

## Change something

```bash
node tools/build_app.mjs            # writes the eleven pages and app/guesses.json (add --tiles to redraw the thumbnails)
python3 -m http.server 8941         # then open http://localhost:8941/
npm test                            # numerics, model cards, leaf model, experiments, statistics, guesses
NODE_PATH=$(npm root -g) node tests/app-browser.mjs   # every model, page, link and old address in a real browser
```

- Equations, units and sources of each model: `site/src/models/model-cards.js` (the only place for them)
- The small experiments (season, ball of cells, contacts, town, boom and bust, climbers, matrix, fern): `app/more.js`, drawn by `app/run-more.js`
- The Society lab and ageing: `app/society.js`, drawn by `app/run-society.js`, tested by `tests/app-society.mjs`
- The big questions and what each science says: `app/round-table.js`; the drawings: `tools/table.py` in the repository chilperic.github.io
- The other rooms of “Questions”: `app/sciences.js`, `app/shore.js`, `app/think.js`; the logic is `app/logic.js` with the examples in `app/arguments.js`, tested by `tests/app-logic.mjs`
- What visitors read about each model: `app/catalog.js`
- "Your numbers": `app/data-ops.js`; `tests/app-data.mjs` compares it with SciPy
- "Watch it move": what moves in which model is `app/live-model.js` (every dot stands for an amount the model computed), drawn by `app/live.js`, tested by `tests/app-live.mjs`
- The eight guesses: `tools/guesses.mjs`; every curve is computed there, and `tests/app-guesses.mjs` checks it against theory
- Numerical methods: `site/src/core/`; the questions of the run page: `app/ops.js`; the drawing sheet: `app/guess.js`
- C3-C4 leaf: `site/src/core/leaf-c3c4.js`, with an independent Python version in `site/downloads/leaf_c3c4.py`
- CVs: `site/cv/sources`, built by `tools/build_cvs.py`
- Plots: the style (colours, strokes, type sizes) is `app/fokoplot-style.js`, written by the Python package FokoPlot 0.7.0:
  `python3 -c "from fokoplot import web; web.write('app/fokoplot-style.js')"`. `app/plot.js` draws with it, and downloaded Python scripts use it with `--plot`.
- Labs: names, one-line texts and which model belongs where are in `app/catalog.js` (`LABS`, `WAYS`). Their logos are drawn by `tools/labs.py` in the repository chilperic.github.io.
- Logo: written by `tools/logo.py` in the repository chilperic.github.io, then `tools/brand_raster.js` and `tools/brand_ico.py`

Passing tests show that the arithmetic is right. They do not show that a model is right about nature.

## The laboratories from before December 2026

They were taken off the site in version 83. Every old address leads to the page that answers the same question now (`tools/forward.mjs`).
The complete old version, with its pages, tests and records, is on the branch [`legacy/82.1.0`](https://github.com/chilperic/chilperic_ode_solver/tree/legacy/82.1.0).
Not rebuilt: symbolic mathematics, equation discovery from data, survival curves, and saved workspaces.
