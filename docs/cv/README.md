# CV editions — Dr. Chilperic Armel Foko Kuate

**CV content, design and README updated: 22 December 2026.**

| Edition | Without photo | With photo | Length |
| --- | --- | --- | --- |
| Industry CV, English | [PDF](industry_cv.pdf) | [PDF](industry_cv_with_photo.pdf) | 2 pages |
| Academic CV, English | [PDF](academic_cv.pdf) | [PDF](academic_cv_with_photo.pdf) | 3 pages |
| Industry Lebenslauf, German | [PDF](industry_cv_german.pdf) | [PDF](industry_cv_german_with_photo.pdf) | 2 pages |

These PDFs are ready to read or send; no document-building software is required. Each photo/no-photo pair has the same substantive content. The industry edition foregrounds modelling, scientific software and data analysis; the academic edition includes a fuller research and publication record.

The supplied portrait is included without retouching or cropping. Education is reverse chronological; Baccalauréat 2009 is included. The visible update date is in the footer. Ongoing training is not described as a completed qualification.

## Editable sources

Everything is in [sources/](sources/): one `.tex` file per edition, `graphbook.sty` (the graph-paper style, with Caveat handwriting headings and Nunito text), `cv-common.tex` (facts shared by the English editions, so a date or publication is changed once) and the fonts (SIL Open Font License, licence files included). The German edition keeps its own text.

```bash
cd sources
xelatex industry_cv_with_photo.tex   # run three times so the page totals settle
```

`python3 tools/build_cvs.py` from the repository root rebuilds every edition, the copies in `assets/cv` and `docs`, and the hashes below; `--personal PATH` also refreshes `professional_cv` in the personal site.

## Verification

[downloads.json](downloads.json) records all six filenames, PDF and source SHA-256 hashes, portrait provenance and page counts. The build stops on compilation errors, text overflow, missing characters or undefined references; pages were also inspected by eye. These document checks do not independently verify every biographical claim.

The website catalog is [../cv.html](../cv.html). Updating a CV or a README is not, by itself, evidence that the complete scientific application was deployed.
