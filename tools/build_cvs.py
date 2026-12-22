"""Build every CV edition from site/cv/sources and refresh the copies, page counts and hashes.

    python3 tools/build_cvs.py                      # needs xelatex and pdfinfo
    python3 tools/build_cvs.py --personal PATH      # also refresh assets/cv in chilperic.github.io

One style (graphbook.sty) and one set of shared facts (cv-common.tex) feed all editions.
"""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "site/cv/sources"
EDITIONS = ["industry_cv", "industry_cv_with_photo", "academic_cv", "academic_cv_with_photo",
            "industry_cv_german", "industry_cv_german_with_photo"]
SUPPORT = ["graphbook.sty", "cv-common.tex", "profile_photo.png"]
UPDATED = "2026-12-22"


def compile_tex(name, out):
    for _ in range(3):  # page totals need repeated runs
        r = subprocess.run(["xelatex", "-interaction=nonstopmode", "-halt-on-error", f"-output-directory={out}", f"{name}.tex"],
                           cwd=SRC, capture_output=True, text=True, errors="replace")
        if r.returncode:
            sys.exit(r.stdout[-2500:])
    log = (out / f"{name}.log").read_text(errors="replace")
    bad = re.findall(r"Overfull.*|Missing character.*|.*undefined references.*", log)
    if bad:
        sys.exit(f"{name}: " + "; ".join(bad[:5]))
    return out / f"{name}.pdf"


def pages(pdf):
    return int(re.search(r"Pages:\s+(\d+)", subprocess.check_output(["pdfinfo", str(pdf)], text=True)).group(1))


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def copy_support(dst):
    for f in SUPPORT:
        shutil.copy(SRC / f, dst)
    shutil.copytree(SRC / "fonts", dst / "fonts", dirs_exist_ok=True)


def main():
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        rec = json.loads((ROOT / "site/cv/downloads.json").read_text())
        rec["updated"], rec["editions"] = UPDATED, []
        rec["shared_sources_sha256"] = {f: sha(SRC / f) for f in SUPPORT}
        flat = ROOT / "site/assets/cv"
        for n in EDITIONS:
            pdf = compile_tex(n, t)
            shutil.copy(pdf, ROOT / "site/cv")
            shutil.copy(pdf, flat)
            shutil.copy(SRC / f"{n}.tex", flat)
            rec["editions"].append(dict(id=n, photo="photo" in n, pages=pages(pdf), pdf_sha256=sha(pdf),
                                        source_sha256=sha(SRC / f"{n}.tex"), href=f"cv/{n}.pdf"))
            print(n, rec["editions"][-1]["pages"], "pages")
        copy_support(flat)
        (ROOT / "site/cv/downloads.json").write_text(json.dumps(rec, indent=2) + "\n")
        for d in ("cv", "assets/cv"):  # docs mirrors site
            shutil.rmtree(ROOT / "docs" / d)
            shutil.copytree(ROOT / "site" / d, ROOT / "docs" / d)
        if "--personal" in sys.argv:
            dst = Path(sys.argv[sys.argv.index("--personal") + 1]) / "assets/cv"
            pdf = compile_tex("professional_cv", t)
            shutil.copy(pdf, dst)
            shutil.copy(SRC / "professional_cv.tex", dst)
            copy_support(dst)
            print("professional_cv", pages(pdf), "pages")


if __name__ == "__main__":
    main()
