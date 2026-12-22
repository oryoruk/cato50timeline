#!/usr/bin/env python3
"""Make the web images in media/ from the files named in the CSV.

Usage:
    python3 tools/build_media.py "path/to/milestones.csv" "path/to/media folder"

For each row, the `Media File` column names a file somewhere in the media
folder (subfolders are searched too). Each file becomes media/<name>.jpg, at
most 1200px on its long side, in sRGB:
- photos and TIFFs are converted with macOS `sips` (which handles CMYK);
- for a PDF, its first page becomes the JPG and the PDF itself is copied to
  media/<name>.pdf, so the page can link to it.

Files already made are skipped unless the source is newer. Names that match
no file (or that are notes rather than file names) are listed at the end.
Run tools/build_data.py afterwards so the data points at the new images.
macOS only: it uses `sips` and `qlmanage`.
"""
import csv
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "media")
SRGB = "/System/Library/ColorSync/Profiles/sRGB Profile.icc"
MAX = 1200


def slug(name):
    """The web name for a source file: 'Bob Levy_Heller.jpg' -> 'bob-levy-heller'."""
    base = re.sub(r"\.[A-Za-z0-9]{2,4}$", "", name.strip())
    return re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")


def find_files(folder):
    found = {}
    for root, _, names in os.walk(folder):
        for n in names:
            if n.startswith(".") or n.startswith("Icon"):
                continue
            found.setdefault(n, []).append(os.path.join(root, n))
    return found


def to_jpg(src, dst):
    subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "78",
                    "-Z", str(MAX), "--matchTo", SRGB, src, "--out", dst],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def pdf_cover(src, dst):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["qlmanage", "-t", "-s", str(MAX), "-o", tmp, src],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        png = os.path.join(tmp, os.path.basename(src) + ".png")
        if not os.path.exists(png):
            raise RuntimeError("no preview made for " + src)
        to_jpg(png, dst)


def main(csv_path, folder):
    with open(csv_path, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    if "Media File" not in rows[0]:
        sys.exit("The CSV has no 'Media File' column.")
    files = find_files(folder)
    os.makedirs(OUT, exist_ok=True)
    made, kept, missing = 0, 0, []
    done = set()
    for r in rows:
        name = (r.get("Media File") or "").strip()
        if not name or name in done:
            continue
        done.add(name)
        paths = files.get(name)
        if not paths:
            missing.append((r["Row"], name))
            continue
        if len(paths) > 1:
            print("Note: %s is in more than one place; using %s" % (name, paths[0]))
        src = paths[0]
        jpg = os.path.join(OUT, slug(name) + ".jpg")
        is_pdf = name.lower().endswith(".pdf")
        if os.path.exists(jpg) and os.path.getmtime(jpg) >= os.path.getmtime(src):
            kept += 1
        else:
            (pdf_cover if is_pdf else to_jpg)(src, jpg)
            made += 1
            print("  %-48s %4d KB" % (os.path.basename(jpg), os.path.getsize(jpg) // 1024))
        if is_pdf:
            shutil.copy2(src, os.path.join(OUT, slug(name) + ".pdf"))
    print("Made %d images, %d already up to date, in media/" % (made, kept))
    if missing:
        print("\nNo file found for %d rows:" % len(missing))
        for row, name in missing:
            print("  row %s: %s" % (row, name))


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
