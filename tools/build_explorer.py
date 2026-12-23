#!/usr/bin/env python3
"""Make review/explore.html: the timeline CSV as a searchable table.

Usage:
    python3 tools/build_explorer.py "path/to/milestones.csv"

Every row and column of the CSV, with row numbers, a picture thumbnail
(from media/), clickable links, a search box and filters. The page lives in
review/, which is kept out of git, so it is for local review only.
Open it through the preview server: http://localhost:8427/review/explore.html
"""
import csv
import html
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "review", "explore.html")


def slug(name):
    base = re.sub(r"\.[A-Za-z0-9]{2,4}$", "", name.strip())
    return re.sub(r"[^a-z0-9]+", "-", base.lower()).strip("-")


def main(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    cols = list(rows[0].keys())
    data = []
    for r in rows:
        r = {k: (v or "").strip() for k, v in r.items()}
        m = r.get("Media File", "")
        img = "media/%s.jpg" % slug(m) if m and os.path.exists(os.path.join(ROOT, "media", slug(m) + ".jpg")) else ""
        r["_img"] = img
        data.append(r)
    page = TEMPLATE.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
    page = page.replace("__COLS__", json.dumps(cols)).replace("__SRC__", html.escape(os.path.basename(path)))
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(page)
    print("Wrote review/explore.html (%d rows)" % len(data))


TEMPLATE = r"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Timeline data: explore the CSV</title>
<base href="../">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300..600&display=swap" rel="stylesheet">
<style>
body{font:14px/1.5 Inter,system-ui,sans-serif;color:#33373d;margin:24px}
h1{font-weight:300;font-size:30px;color:#17181a;margin:0 0 4px}
.sub{color:#5c6066;margin:0 0 16px}
.bar{left:0;display:flex;flex-wrap:wrap;gap:10px;align-items:center;position:sticky;top:0;background:#fff;padding:10px 0;z-index:2;border-bottom:1px solid #d6d6d1}
.bar input[type=search]{font:inherit;padding:6px 10px;border:1px solid #d6d6d1;border-radius:4px;width:260px}
.bar select{font:inherit;padding:5px 8px;border:1px solid #d6d6d1;border-radius:4px}
.bar label{font-size:13px;color:#5c6066;display:flex;gap:4px;align-items:center}
.count{margin-left:auto;color:#5c6066;font-size:13px}
table{border-collapse:collapse;width:100%;min-width:1500px;table-layout:fixed;margin-top:8px}
th,td{border-bottom:1px solid #e4e4df;padding:8px;vertical-align:top;text-align:left;overflow-wrap:anywhere}
th{position:sticky;top:53px;background:#eef1f9;color:#0c1430;font-weight:600;font-size:11px;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;z-index:1}
th:hover{color:#3043b4}
td.n{font-weight:600;color:#0c1430;font-size:15px;width:44px}
.ty{font-size:12px;color:#5c6066}.th{font-size:12px;color:#8a6a1f;font-weight:500}
td.title{font-weight:500;color:#17181a}
td.text p{margin:0 0 6px}
td.small{font-size:12px;color:#5c6066}
img.thumb{display:block;max-width:100%;max-height:110px;background:#eef1f9}
.miss{color:#a33;font-size:12px}
a{color:#3043b4}
mark{background:#fbe9a8}
tr:target td{outline:2px solid #3043b4;outline-offset:-2px}
.cols{position:relative}.cols>div{display:none;position:absolute;top:30px;left:0;background:#fff;border:1px solid #d6d6d1;padding:8px 12px;border-radius:4px;box-shadow:0 4px 14px rgba(0,0,0,.08);z-index:3;white-space:nowrap}
.cols.open>div{display:block}.cols label{display:flex;gap:6px;padding:2px 0;color:#33373d}
button{font:inherit;font-size:13px;padding:5px 10px;border:1px solid #d6d6d1;background:#fff;border-radius:4px;cursor:pointer}
</style></head><body>
<h1>Timeline data</h1>
<p class="sub">Every row and column of <b>__SRC__</b>. Click a column heading to sort. Link to a row with #r23.</p>
<div class="bar">
  <input type="search" id="q" placeholder="Search all columns…" autofocus>
  <select id="type"><option value="">All entry types</option></select>
  <select id="thread"><option value="">All threads</option></select>
  <select id="media"><option value="">Any media</option><option value="has">Has a picture</option><option value="none">No picture</option><option value="missing">File named but not found</option></select>
  <label><input type="checkbox" id="links"> Has a link</label>
  <div class="cols" id="cols"><button type="button" id="colsBtn">Columns ▾</button><div id="colsBox"></div></div>
  <span class="count" id="count"></span>
</div>
<table><thead><tr id="head"></tr></thead><tbody id="body"></tbody></table>
<script>
var DATA = __DATA__, COLS = __COLS__;
var HIDE_DEFAULT = {'Original row(s)':1, 'Change made':1};
var shown = {}; COLS.forEach(function (c) { shown[c] = !HIDE_DEFAULT[c]; });
var sortCol = 'Row', sortDir = 1;
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function rich(s) { return esc(s).replace(/&lt;(\/?)i&gt;/g, '<$1i>'); }
function hi(htmlStr, q) {
  if (!q) return htmlStr;
  var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
  return htmlStr.replace(/(^|>)([^<]+)/g, function (m, a, t) { return a + t.replace(re, '<mark>$1</mark>'); });
}
function opts(sel, key) {
  var seen = {}; DATA.forEach(function (r) { if (r[key]) seen[r[key]] = (seen[r[key]] || 0) + 1; });
  Object.keys(seen).sort().forEach(function (v) { var o = document.createElement('option'); o.value = v; o.textContent = v + ' (' + seen[v] + ')'; sel.appendChild(o); });
}
opts(document.getElementById('type'), 'Entry type');
opts(document.getElementById('thread'), 'Thread');
var box = document.getElementById('colsBox');
COLS.forEach(function (c) {
  var l = document.createElement('label'), cb = document.createElement('input');
  cb.type = 'checkbox'; cb.checked = shown[c];
  cb.onchange = function () { shown[c] = cb.checked; render(); };
  l.appendChild(cb); l.appendChild(document.createTextNode(c)); box.appendChild(l);
});
document.getElementById('colsBtn').onclick = function () { document.getElementById('cols').classList.toggle('open'); };
function cell(r, c, q) {
  var v = r[c] || '';
  if (c === 'Row') return '<td class="n">' + esc(v) + '</td>';
  if (c === 'Entry type') return '<td class="ty">' + esc(v) + '</td>';
  if (c === 'Thread') return '<td class="th">' + esc(v) + '</td>';
  if (c === 'Title') return '<td class="title">' + hi(rich(v), q) + '</td>';
  if (c === 'Text') return '<td class="text">' + v.split(/\n+/).filter(Boolean).map(function (p) { return '<p>' + hi(rich(p), q) + '</p>'; }).join('') + '</td>';
  if (c === 'Media File') {
    if (!v) return '<td class="small"></td>';
    return '<td class="small">' + (r._img ? '<a href="' + r._img + '" target="_blank" rel="noopener"><img class="thumb" loading="lazy" src="' + r._img + '" alt=""></a>' : '<div class="miss">not found</div>') + hi(esc(v), q) + '</td>';
  }
  if (c === 'Links') return '<td class="small">' + v.split(/;\s*/).filter(Boolean).map(function (u) {
    return /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(u) ? '<a href="' + esc(/^http/i.test(u) ? u : 'https://' + u) + '" target="_blank" rel="noopener">' + hi(esc(u), q) + '</a>' : hi(esc(u), q);
  }).join('<br>') + '</td>';
  return '<td class="small">' + hi(rich(v), q) + '</td>';
}
var WIDTH = {'Row':'48px','Entry type':'90px','Thread':'100px','Date':'100px','Start Date':'92px','End Date':'92px','Title':'260px','Text':'440px','Media File':'130px','Links':'150px','Link Text':'110px'};
function render() {
  var q = document.getElementById('q').value.trim(), ql = q.toLowerCase();
  var ty = document.getElementById('type').value, th = document.getElementById('thread').value;
  var md = document.getElementById('media').value, lk = document.getElementById('links').checked;
  var cols = COLS.filter(function (c) { return shown[c]; });
  document.getElementById('head').innerHTML = cols.map(function (c) {
    return '<th style="width:' + (WIDTH[c] || 'auto') + '" data-c="' + esc(c) + '">' + esc(c) + (c === sortCol ? (sortDir > 0 ? ' ▲' : ' ▼') : '') + '</th>';
  }).join('');
  var rows = DATA.filter(function (r) {
    if (ty && r['Entry type'] !== ty) return false;
    if (th && r['Thread'] !== th) return false;
    if (md === 'has' && !r._img) return false;
    if (md === 'none' && r._img) return false;
    if (md === 'missing' && !(r['Media File'] && !r._img)) return false;
    if (lk && !/(https?:\/\/|\.[a-z]{2,}\/)/i.test(r['Links'] || '')) return false;
    if (ql && !COLS.some(function (c) { return (r[c] || '').toLowerCase().indexOf(ql) !== -1; })) return false;
    return true;
  });
  rows.sort(function (a, b) {
    var x = a[sortCol] || '', y = b[sortCol] || '';
    if (sortCol === 'Row') { x = +x; y = +y; }
    return (x < y ? -1 : x > y ? 1 : 0) * sortDir;
  });
  document.getElementById('body').innerHTML = rows.map(function (r) {
    return '<tr id="r' + esc(r.Row) + '">' + cols.map(function (c) { return cell(r, c, q); }).join('') + '</tr>';
  }).join('');
  document.getElementById('count').textContent = rows.length + ' of ' + DATA.length + ' rows';
  document.querySelectorAll('th').forEach(function (h) {
    h.onclick = function () { var c = h.dataset.c; sortDir = c === sortCol ? -sortDir : 1; sortCol = c; render(); };
  });
}
['q','type','thread','media','links'].forEach(function (id) { var e = document.getElementById(id); e.oninput = e.onchange = render; });
render();
if (location.hash) { var t = document.querySelector(location.hash); if (t) t.scrollIntoView({block:'center'}); }
</script>
</body></html>
"""

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
