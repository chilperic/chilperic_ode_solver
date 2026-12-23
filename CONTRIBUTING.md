# How this repository is organised

| Location | What it holds |
| --- | --- |
| `*.html` in the root | The published pages. Written by `tools/build_app.mjs`; do not edit them by hand. |
| `app/` | Look, drawing, questions and texts of these pages. |
| `site/src/` | Numerical methods and model cards, without any page code. |
| `site/`, `docs/` | CVs, the book, pictures, and forwarding pages for old addresses (`tools/forward.mjs`). |
| `tests/` | `npm test` for the numbers, `tests/app-browser.mjs` for the pages. |
| `evidence/` | Reference results that the tests compare with. |

Published addresses stay valid: if a page goes, add its new target to `tools/forward.mjs`. Raw data are never changed.
