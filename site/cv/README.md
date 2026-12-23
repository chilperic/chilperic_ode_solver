# CV editions — Dr. Chilperic Armel Foko Kuate

**CV content, design and README updated: 23 December 2026.**

| Edition | Without photo | With photo | Length |
| --- | --- | --- | --- |
| Standard, English | [PDF](industry_cv.pdf) | [PDF](industry_cv_with_photo.pdf) | 3 pages |
| Academic, English | [PDF](academic_cv.pdf) | [PDF](academic_cv_with_photo.pdf) | 4 pages |
| Lebenslauf, German | [PDF](industry_cv_german.pdf) | [PDF](industry_cv_german_with_photo.pdf) | 3 pages |

These PDFs are ready to read or send; no document-building software is required. Each photo/no-photo pair has the same substantive content. Every edition describes five projects as question, method and outcome. The academic edition adds the scale drawing, manuscripts in preparation, FokoPlot, earlier studies and mentoring. All editions carry one title: computational scientist. Each project has a small ink icon that shows its idea (a plant between two soil layers, the cell wreath of a C₄ leaf, a growing fatty-acid chain, a ball between two valleys, a dye shared out at each cell division, a guess against a model curve). The same icons mark the jobs and papers that belong to the project. Contact details, methods, degrees, awards and links have small line icons. All are drawn by `tools/cv_icons.py` in the chilperic.github.io repository.

The supplied portrait is included without retouching or cropping. Education is reverse chronological; Baccalauréat 2009 is included in the academic and German editions. The visible update date is in the footer. Ongoing training is not described as a completed qualification.

## Editable sources

Everything is in [sources/](sources/): one `.tex` file per edition, `notebookcv.sty` (the notebook style: dates left of the red margin line, squared paper only behind the header), `cv-english.tex` and `cv-german.tex` (all text, written once per language) and the fonts (SIL Open Font License, licence files included).

```bash
cd sources
xelatex industry_cv_with_photo.tex   # run three times so the page totals settle
```

`python3 tools/build_cvs.py` from the repository root rebuilds every edition, the copies in `assets/cv` and `docs`, and the hashes below; `--personal PATH` also refreshes the old public address `assets/cv/professional_cv.pdf` in the personal site, which now holds the standard CV with photo.

## Verification

[downloads.json](downloads.json) records all six filenames, PDF and source SHA-256 hashes, portrait provenance and page counts. The build stops on compilation errors, text overflow, missing characters or undefined references; pages were also inspected by eye. These document checks do not independently verify every biographical claim.

The CV page is https://chilperic.github.io/cv.html. Updating a CV or a README is not, by itself, evidence that the complete scientific application was deployed.
