#!/usr/bin/env python3
"""Turn the timeline CSV into data/timeline-data.js for the web page.

Usage:
    python3 tools/build_data.py "path/to/milestones.csv"

Columns used, by name (the copy-edited data of 2026-12-22):
    Row, Entry type, Thread, Date, Start Date, End Date, Title, Text
and, if present, Media File, Links and Link Text. Other columns (Original row(s),
Change made) are ignored.

- `Row` becomes the item's id and link: row 23 is /#r23.
- `Date` is the date shown on the page; Start and End Date (YYYY-MM-DD)
  place the item on the timeline. Rows without a usable Start Date are
  left out and listed.
- `Entry type` becomes the item's category. "Milestone with dropdown" counts
  as a Milestone (its `thread` names the dropdown); "Dropdown item" and
  "In Memoriam" are kept in the data but the page does not show them yet
  (see SHOWN in app.js).
- `Media File` names an image or PDF; tools/build_media.py turns it into
  media/<name>.jpg (and copies a PDF to media/<name>.pdf). Only images that
  exist in media/ are used, so run build_media.py first.
- `Links` may hold web addresses (several separated by "; " or spaces).
  Only cells that are addresses become links; page titles without an
  address are skipped and listed. `Link Text` is the wording of each link,
  in the same order ("; " between them); a blank one reads "Read more on
  <site>".
- Italics are written <i>...</i> in the CSV and become *...* here, which the
  page sets in italics.
"""
import csv
import json
import os
import re
import sys

ISO = re.compile(r"^\d{4}-\d{2}-\d{2}$")
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "timeline-data.js")
MEDIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "media")
NEEDED = ["Row", "Entry type", "Thread", "Date", "Start Date", "End Date", "Title", "Text"]


def italics(s):
    if "*" in s:
        sys.exit("A cell already contains '*', which the page uses for italics: %r" % s[:80])
    s = re.sub(r"<i>(.*?)</i>", r"*\1*", s.strip())
    if re.search(r"</?i>", s):
        sys.exit("Unbalanced <i> tag in: %r" % s[:80])
    return s


def slug(name):
    """Same as in build_media.py: 'Bob Levy_Heller.jpg' -> 'bob-levy-heller'."""
    base = re.sub(r"\.[A-Za-z0-9]{2,4}$", "", name.strip())
    return re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")


def jpeg_size(path):
    """Width and height from a JPEG's header."""
    with open(path, "rb") as f:
        data = f.read()
    i = 2
    while i < len(data):
        marker, length = data[i + 1], int.from_bytes(data[i + 2:i + 4], "big")
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            return int.from_bytes(data[i + 7:i + 9], "big"), int.from_bytes(data[i + 5:i + 7], "big")
        i += 2 + length
    return 0, 0


def media_for(name):
    """The image and (for a PDF) the PDF that build_media.py made, or blanks."""
    if not name:
        return "", ""
    s = slug(name)
    img = "media/%s.jpg" % s if os.path.exists(os.path.join(MEDIA, s + ".jpg")) else ""
    pdf = "media/%s.pdf" % s if img and os.path.exists(os.path.join(MEDIA, s + ".pdf")) else ""
    return img, pdf


URL = re.compile(r"^(https?://)?([a-z0-9-]+\.)+[a-z]{2,}(/\S*)?$", re.I)


def links_for(cell):
    """The web addresses in a Links cell; anything else is left out."""
    out = []
    for part in re.split(r"[;\s]+", cell.strip()):
        if part and URL.match(part):
            out.append(part if part.lower().startswith("http") else "https://" + part)
    return out


def main(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    missing = [c for c in NEEDED if c not in rows[0]]
    if missing:
        sys.exit("The CSV is missing these columns: %s" % ", ".join(missing))

    items, skipped, nomedia, nolink = [], [], [], []
    for r in rows:
        r = {k: (v or "").strip() for k, v in r.items()}
        if not r["Title"]:
            continue
        start, end = r["Start Date"], r["End Date"]
        if not ISO.match(start):
            skipped.append((r["Row"], r["Title"], r["Date"]))
            continue
        if not ISO.match(end) or end <= start:
            end = ""
        kind = r["Entry type"]
        img, pdf = media_for(r.get("Media File", ""))
        urls = links_for(r.get("Links", ""))
        texts = [t.strip() for t in r.get("Link Text", "").split(";")]
        links = [{"url": u, "text": texts[k] if k < len(texts) else ""} for k, u in enumerate(urls)]
        if r.get("Links") and not links:
            nolink.append((r["Row"], r["Links"]))
        size = jpeg_size(os.path.join(MEDIA, "..", img)) if img else (0, 0)
        if r.get("Media File") and not img:
            nomedia.append((r["Row"], r["Media File"]))
        items.append({
            "id": "r" + r["Row"],
            "title": italics(r["Title"]),
            "textDate": re.sub(r"</?i>", "", r["Date"]),
            "start": start,
            "end": end,
            "category": "Milestone" if kind == "Milestone with dropdown" else kind,
            "entryType": kind,
            "thread": r["Thread"],
            "text": [italics(p) for p in r["Text"].splitlines() if p.strip()],
            "media": img,
            "pdf": pdf,
            "size": list(size) if img else [],
            "links": links,
        })

    items.sort(key=lambda i: (i["start"], int(i["id"][1:])))
    payload = json.dumps(items, ensure_ascii=False, indent=1).replace("</", "<\\/")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("// Generated by tools/build_data.py from %s. Do not edit by hand.\n" % os.path.basename(path))
        f.write("window.TIMELINE_DATA = %s;\n" % payload)

    counts = {}
    for i in items:
        counts[i["entryType"]] = counts.get(i["entryType"], 0) + 1
    print("Wrote %d items to data/timeline-data.js" % len(items))
    for name, count in sorted(counts.items(), key=lambda kv: -kv[1]):
        print("  %-24s %d" % (name, count))
    print("  with an image            %d" % sum(1 for i in items if i["media"]))
    if nomedia:
        print("\nNo image in media/ for %d rows (see build_media.py):" % len(nomedia))
        for n, name in nomedia:
            print("  row %s: %s" % (n, name[:70]))
    print("  with a link              %d" % sum(1 for i in items if i["links"]))
    if nolink:
        print("\nLinks cells with no web address, left out (%d):" % len(nolink))
        for n, text in nolink:
            print("  row %s: %s" % (n, text[:70]))
    if skipped:
        print("\nLeft out %d rows with no usable Start Date:" % len(skipped))
        for n, title, date in skipped:
            print("  row %s: %s (Date: %s)" % (n, title[:70], date or "blank"))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
