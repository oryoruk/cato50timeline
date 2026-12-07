/* Cato 50th Anniversary Timeline. Reads window.TIMELINE_DATA (data/timeline-data.js). */
(function () {
  'use strict';

  // ---- Settings -----------------------------------------------------------
  // Category 2 values, in lane order, with their colors. A value not listed here
  // still appears, after these, in one of EXTRA_COLORS.
  var CATEGORIES = [
    // Softened so the gold, blue and black of the page lead.
    ['Milestone', '#1f2160'],
    ['Event', '#c08a2b'],
    ['Cato Donor Event', '#b08a6a'],
    ['Milton Friedman Prize', '#b5573b'],
    ['Books', '#7d4a3a'],
    ['Scholar Project', '#3043b4'],
    ['Legal', '#7a5a8c'],
    ['Campaign', '#4b7d55'],
    ['New Name', '#6a55c4'],
    ['New Hire', '#5683b8'],
    ['Death', '#5a544d']
  ];
  var EXTRA_COLORS = ['#3a5199', '#8e6352', '#893f2d', '#2c3b95'];
  var EXCLUDED = { 'Uncategorized': true }; // hidden from the page for now
  var ANNIVERSARY = Date.UTC(2027, 8, 24);  // 50th Anniversary and Benefactor Summit
  // The five ten-year sections from the home-page design. `id` is also the
  // link to that section: /#s1987 opens the page zoomed to 1987 to 1996.
  var SECTIONS = [
    { id: 's1977', a: 1977, b: 1987, to: 'to 1986', title: 'A startup in San Francisco' },
    { id: 's1987', a: 1987, b: 1997, to: 'to 1996', title: 'Ideas cross borders' },
    { id: 's1997', a: 1997, b: 2007, to: 'to 2006', title: 'A prize for liberty' },
    { id: 's2007', a: 2007, b: 2017, to: 'to 2016', title: 'A right affirmed' },
    { id: 's2017', a: 2017, b: 2028, to: 'to today', title: 'The next generation' }
  ];
  var ALL = { id: 'all', a: 1977, b: 2028, to: 'to today', title: '' };
  var PACK_WIDTH = 1200; // px used to decide when markers would overlap
  var ROW_H = 22;

  // ---- Helpers ------------------------------------------------------------
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  }
  function frac(d) {
    var y = d.getUTCFullYear();
    return y + (d.getTime() - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1));
  }
  // Tick length by year: long for decades (1980, 1990...), medium for years
  // ending in 5, short for the rest.
  function tickClass(y) { return y % 10 === 0 ? ' ten' : y % 5 === 0 ? ' five' : ''; }
  function allYearsLabel(d) { return d.id === 'all' ? 'All years' : d.a + ' ' + d.to; }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  var phone = window.matchMedia('(max-width: 759px)');

  // ---- Data ---------------------------------------------------------------
  var cats = CATEGORIES.map(function (c) { return { id: c[0], color: c[1] }; });
  var catById = {};
  cats.forEach(function (c) { catById[c.id] = c; });
  var items = [];
  (window.TIMELINE_DATA || []).forEach(function (r) {
    var start = parseISO(r.start);
    if (!start || EXCLUDED[r.category]) return;
    var end = parseISO(r.end);
    if (end && end <= start) end = null;
    var cat = catById[r.category];
    if (!cat) {
      cat = { id: r.category, color: EXTRA_COLORS[(cats.length - CATEGORIES.length) % EXTRA_COLORS.length] };
      cats.push(cat);
      catById[cat.id] = cat;
    }
    var s = frac(start);
    items.push({
      id: r.id, title: r.title, textDate: r.textDate || '', start: start, end: end,
      cat: cat, text: r.text || [], media: r.media || '', s: s, e: end ? frac(end) : s
    });
  });
  items.sort(function (p, q) { return p.s - q.s || (p.id < q.id ? -1 : 1); });
  cats = cats.filter(function (c) { return items.some(function (it) { return it.cat === c; }); });
  var itemById = {};
  items.forEach(function (it) { itemById[it.id] = it; });

  // ---- State --------------------------------------------------------------
  // Nothing is selected until someone opens an item (or a link names one).
  var state = { off: {}, decade: 'all', sel: null };
  var sectionById = {};
  SECTIONS.forEach(function (s) { sectionById[s.id] = s; });
  function applyHash() {
    var h = location.hash.slice(1);
    if (itemById[h]) { state.sel = h; return true; }
    if (sectionById[h]) { state.decade = h; return true; }
    return false;
  }
  var fromHash = location.hash.slice(1);
  applyHash();

  function decade() { return sectionById[state.decade] || ALL; }
  function inRange() { var d = decade(); return items.filter(function (it) { return it.e >= d.a && it.s < d.b; }); }
  function visible() { return inRange().filter(function (it) { return !state.off[it.cat.id]; }); }
  // First item that starts inside the open section (not one carried in from
  // an earlier decade), or the first visible item if none does.
  function firstInSection() {
    var vis = visible(), a = decade().a;
    return vis.filter(function (it) { return it.s >= a; })[0] || vis[0] || null;
  }
  function current() { return itemById[state.sel] || null; }

  // ---- Filters ------------------------------------------------------------
  function renderChips() {
    var box = $('chips'), counts = {};
    inRange().forEach(function (it) { counts[it.cat.id] = (counts[it.cat.id] || 0) + 1; });
    box.textContent = '';
    cats.forEach(function (c) {
      var b = el('button', 'chip');
      b.type = 'button';
      b.style.setProperty('--c', c.color);
      b.setAttribute('aria-pressed', state.off[c.id] ? 'false' : 'true');
      b.appendChild(el('span', null, c.id));
      b.appendChild(el('span', 'count', String(counts[c.id] || 0)));
      b.addEventListener('click', function () { toggleCat(c.id); });
      box.appendChild(b);
    });
    $('filter-reset').hidden = !hiddenCount();
  }

  function hiddenCount() { return cats.filter(function (c) { return state.off[c.id]; }).length; }
  function toggleCat(id) {
    state.off[id] = !state.off[id];
    render();
  }
  function showAllCats() {
    state.off = {};
    render();
  }

  // Choose a section ('all' for every year) and select its first item.
  function setSection(id) {
    state.decade = sectionById[id] ? id : 'all';
    // With the item panel open, move it to the decade's first item.
    var first = firstInSection();
    if (first && state.decade !== 'all' && isOpen()) state.sel = first.id;
    setHash();
    render();
  }
  // The address names the open item, else the open decade, else nothing.
  function setHash() {
    if (!history.replaceState) return;
    var h = isOpen() && state.sel ? state.sel : state.decade !== 'all' ? state.decade : '';
    history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
  }
  function isOpen() { return $('detail').classList.contains('open'); }

  function renderSections() {
    var box = $('sections');
    box.textContent = '';
    SECTIONS.forEach(function (s) {
      var on = s.id === state.decade;
      var b = el('button', 'sec');
      b.type = 'button';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', s.a + ' ' + s.to + ': ' + s.title);
      var line = el('span', 'sec-line');
      line.setAttribute('aria-hidden', 'true');
      // A tick for every year (see tickClass) and a bar along the line that
      // shows when this section is open.
      line.appendChild(el('span', 'sec-bar'));
      for (var y = s.a; y < s.b; y++) {
        var t = el('span', 'sec-tick' + tickClass(y));
        t.style.left = ((y - s.a) / (s.b - s.a)) * 100 + '%';
        line.appendChild(t);
      }
      b.appendChild(line);
      var yrs = el('span', 'sec-years');
      yrs.appendChild(el('span', 'sec-year', String(s.a)));
      yrs.appendChild(el('span', 'sec-to', s.to));
      b.appendChild(yrs);
      b.appendChild(el('span', 'sec-title', s.title));
      // Clicking the open section again goes back to all years.
      b.addEventListener('click', function () { setSection(on ? 'all' : s.id); });
      // Hovering a decade also marks its stretch of the year axis.
      b.addEventListener('mouseenter', function () { previewSection(s.id); });
      b.addEventListener('mouseleave', function () { previewSection(null); });
      box.appendChild(b);
    });
    $('show-all').hidden = state.decade === 'all';
    box.classList.toggle('has-open', state.decade !== 'all'); // dims the other decades
    // Where the strip scrolls sideways (tablet, phone), bring the open decade into view.
    var open = box.querySelector('[aria-pressed="true"]');
    if (open && box.scrollWidth > box.clientWidth) box.scrollLeft = open.offsetLeft - box.offsetLeft - 16;
  }

  // ---- Desktop timeline ---------------------------------------------------
  // Everything placed along the years is listed in `placed`, so a change of
  // decade can slide the shown range from the old years to the new ones
  // (ease in, ease out) instead of jumping.
  var placed = [], view = null, zoomFrame = 0;
  var ZOOM_MS = 650;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  function put(node, s, e, min) { placed.push({ n: node, s: s, e: e, min: min || 0 }); }
  function place(a, b) {
    var w = b - a;
    placed.forEach(function (p) {
      p.n.style.left = ((p.s - a) / w) * 100 + '%';
      if (p.e != null) p.n.style.width = Math.max(p.min, ((p.e - p.s) / w) * 100) + '%';
    });
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  // Slides from the range on screen to [a, b]; markers that changed row in
  // the packing glide to their new row at the same time.
  function zoomTo(a, b, tops) {
    cancelAnimationFrame(zoomFrame);
    var body = $('tl-body');
    if (!view || (view.a === a && view.b === b) || calm.matches || phone.matches) {
      body.classList.remove('zooming');
      view = { a: a, b: b };
      place(a, b);
      return;
    }
    var from = { a: view.a, b: view.b }, t0 = null;
    var moves = [];
    $('lanes').querySelectorAll('.mk').forEach(function (m) {
      var old = tops[m.dataset.id];
      if (old != null && old !== m.style.top) moves.push({ n: m, y0: parseFloat(old), y1: parseFloat(m.style.top) });
    });
    body.classList.add('zooming');
    function frame(now) {
      if (t0 === null) t0 = now;
      var t = Math.min(1, (now - t0) / ZOOM_MS), k = ease(t);
      view = { a: from.a + (a - from.a) * k, b: from.b + (b - from.b) * k };
      place(view.a, view.b);
      moves.forEach(function (mv) { mv.n.style.top = (mv.y0 + (mv.y1 - mv.y0) * k) + 'px'; });
      if (t < 1) zoomFrame = requestAnimationFrame(frame);
      else { view = { a: a, b: b }; body.classList.remove('zooming'); }
    }
    zoomFrame = requestAnimationFrame(frame);
  }

  function renderTimeline() {
    var d = decade(), a = d.a, b = d.b;
    // Where each marker sat before this redraw, by item id.
    var tops = {};
    $('lanes').querySelectorAll('.mk').forEach(function (m) { tops[m.dataset.id] = m.style.top; });
    placed = [];
    var vis = visible(), cur = current();
    var status = $('status');
    status.textContent = (allYearsLabel(d)) + ' · Showing ' + vis.length + ' of ' + items.length + ' items';
    if (d.id === 'all') status.appendChild(el('span', 'status-hint', ' · Choose a decade to zoom in'));
    $('empty').hidden = vis.length > 0;
    hideTip();

    var allYears = d.id === 'all';
    var years = [];
    for (var y = Math.ceil(a); y < b; y++) years.push(y);
    var annVisible = frac(new Date(ANNIVERSARY)) >= a && frac(new Date(ANNIVERSARY)) < b;
    var annY = frac(new Date(ANNIVERSARY));

    // Axis
    // Gold line with a tick for every year (see tickClass). With all years
    // shown, the decade years are labeled, plus 1977 where the axis starts.
    var axis = $('axis');
    axis.textContent = '';
    axis.appendChild(el('span', 'ax-line'));
    years.forEach(function (y) {
      var t = el('span', 'ax-tick' + tickClass(y));
      put(t, y);
      axis.appendChild(t);
      if (!allYears || y % 10 === 0 || y === a) {
        var l = el('span', 'axis-label' + (y % 10 === 0 ? ' major' : ''), String(y));
        put(l, y);
        axis.appendChild(l);
      }
    });
    // With all years shown, the axis is a shortcut to the decades: hovering
    // marks the decade under the pointer, clicking zooms to it.
    axis.classList.toggle('zoomable', allYears);
    axis.appendChild(el('span', 'zoom-band'));
    if (annVisible) {
      var line = el('span', 'ann-line');
      put(line, annY);
      axis.appendChild(line);
      var flag = el('span', 'ann-flag', '50th anniversary');
      put(flag, annY);
      axis.appendChild(flag);
    }

    // Lanes
    var lanes = $('lanes');
    lanes.textContent = '';
    // One grid layer spanning every lane, so vertical lines never break
    // between rows (rows can differ in height when a label wraps).
    var grid = el('div', 'grid');
    grid.setAttribute('aria-hidden', 'true');
    if (cur && cur.e >= a && cur.s < b) {
      if (cur.end) {
        var band = el('span', 'guide-band');
        put(band, Math.max(cur.s, a), Math.min(cur.e, b));
        grid.appendChild(band);
      }
      if (cur.s >= a) {
        var gl = el('span', 'guide-line');
        put(gl, cur.s);
        grid.appendChild(gl);
      }
    }
    grid.appendChild(el('span', 'zoom-band'));
    years.forEach(function (y) {
      var t = el('span', 'tick' + (y % 10 === 0 ? ' major' : ''));
      put(t, y);
      grid.appendChild(t);
    });
    if (annVisible) {
      var al = el('span', 'ann-line');
      put(al, annY);
      grid.appendChild(al);
    }
    lanes.appendChild(grid);
    cats.forEach(function (c) {
      if (state.off[c.id]) return; // turned off with the category buttons
      var its = vis.filter(function (it) { return it.cat === c; });
      if (!its.length) return; // no items from this category in view
      var row = el('div', 'row');
      var label = el('div', 'lane-label');
      label.style.setProperty('--c', c.color); // drawn as a stripe on the label's left edge
      var name = el('span', 'lane-name');
      name.appendChild(document.createTextNode(c.id));
      label.appendChild(name);
      label.appendChild(el('span', 'lane-count', plural(its.length, 'item')));
      row.appendChild(label);

      var track = el('div', 'track');
      track.setAttribute('role', 'group');
      track.setAttribute('aria-label', c.id);
      // pack markers into rows so they do not overlap
      var ends = [];
      its.forEach(function (it) {
        var x0 = ((Math.max(it.s, a) - a) / (b - a)) * PACK_WIDTH;
        var x1 = ((Math.min(it.e, b) - a) / (b - a)) * PACK_WIDTH;
        var r = -1;
        for (var k = 0; k < ends.length; k++) { if (ends[k] <= x0 - 10) { r = k; break; } }
        if (r === -1) { r = ends.length; ends.push(0); }
        ends[r] = Math.max(x1, x0) + 10;

        var m = el('button', 'mk ' + (it.end ? 'range' : 'point'));
        m.type = 'button';
        if (it.media) m.classList.add('has-media');
        if (cur && it.id === cur.id) { m.classList.add('selected'); m.setAttribute('aria-current', 'true'); }
        m.style.setProperty('--c', c.color);
        m.style.top = (10 + r * ROW_H) + 'px';
        // Ranges are cut to the years in view; while zooming, the parts
        // beyond the edges are clipped (see .zooming in styles.css).
        if (it.end) put(m, Math.max(it.s, a), Math.min(it.e, b), 0.6);
        else put(m, it.s);
        m.setAttribute('aria-label', it.title + ', ' + it.textDate);
        m.dataset.id = it.id;
        m.appendChild(el('span', 'm')).setAttribute('aria-hidden', 'true');
        m.addEventListener('click', function () { select(it.id, m); });
        m.addEventListener('mouseenter', function () { showTip(m, it); });
        m.addEventListener('mouseleave', hideTip);
        m.addEventListener('focus', function () { showTip(m, it); });
        m.addEventListener('blur', hideTip);
        track.appendChild(m);
      });
      track.style.minHeight = (Math.max(1, ends.length) * ROW_H + 20) + 'px';
      row.appendChild(track);
      lanes.appendChild(row);
    });
    zoomTo(a, b, tops);
  }

  function showTip(btn, it) {
    var tip = $('tip'), body = $('tl-body');
    $('tip-date').textContent = it.textDate;
    $('tip-title').textContent = it.title;
    $('tip-meta').textContent = it.cat.id + (it.media ? ' · Has media' : '') + ' · Click to find out more';
    tip.hidden = false;
    var br = btn.getBoundingClientRect(), cr = body.getBoundingClientRect();
    var left = br.left - cr.left;
    if (left + tip.offsetWidth > cr.width) left = Math.max(0, br.right - cr.left - tip.offsetWidth);
    tip.style.left = left + 'px';
    tip.style.top = (br.bottom - cr.top + 8) + 'px';
  }
  function hideTip() { $('tip').hidden = true; }

  // ---- Decade preview -----------------------------------------------------
  // Marks a decade's stretch on the axis and down the chart, and lights its
  // bar in the strip. Only in the all-years view; null clears it.
  var previewing = null;
  function previewSection(id) {
    var s = state.decade === 'all' ? sectionById[id] : null;
    if ((s && s.id) === previewing) return;
    previewing = s ? s.id : null;
    var left = s ? ((s.a - ALL.a) / (ALL.b - ALL.a)) * 100 + '%' : '0';
    var width = s ? ((s.b - s.a) / (ALL.b - ALL.a)) * 100 + '%' : '0';
    document.querySelectorAll('.zoom-band').forEach(function (z) {
      z.classList.toggle('on', !!s);
      if (s) { z.style.left = left; z.style.width = width; }
    });
    $('sections').querySelectorAll('.sec').forEach(function (b, i) {
      b.classList.toggle('preview', !!s && SECTIONS[i].id === s.id);
    });
  }
  function sectionAt(e) {
    var r = $('axis').getBoundingClientRect();
    var y = ALL.a + ((e.clientX - r.left) / r.width) * (ALL.b - ALL.a);
    return SECTIONS.filter(function (s) { return y >= s.a && y < s.b; })[0] || null;
  }
  function showZoomTip(s, e) {
    var tip = $('tip'), body = $('tl-body'), cr = body.getBoundingClientRect();
    $('tip-date').textContent = s.a + ' ' + s.to;
    $('tip-title').textContent = s.title;
    $('tip-meta').textContent = 'Click to zoom in';
    tip.hidden = false;
    var left = Math.min(Math.max(0, e.clientX - cr.left - 24), cr.width - tip.offsetWidth);
    tip.style.left = left + 'px';
    tip.style.top = ($('axis').getBoundingClientRect().bottom - cr.top + 8) + 'px';
  }
  $('axis').addEventListener('mousemove', function (e) {
    if (state.decade !== 'all') return;
    var s = sectionAt(e);
    previewSection(s && s.id);
    if (s) showZoomTip(s, e); else hideTip();
  });
  $('axis').addEventListener('mouseleave', function () { previewSection(null); hideTip(); });
  $('axis').addEventListener('click', function (e) {
    if (state.decade !== 'all') return;
    var s = sectionAt(e);
    if (!s) return;
    previewSection(null);
    hideTip();
    setSection(s.id);
  });

  // ---- Phone list ---------------------------------------------------------
  function renderList() {
    var box = $('mlist'), vis = visible(), cur = current();
    box.textContent = '';
    var groups = [];
    vis.forEach(function (it) {
      // An item carried in from an earlier decade sits under the open one.
      var y = Math.max(it.start.getUTCFullYear(), decade().a);
      var sec = SECTIONS.filter(function (s) { return y >= s.a && y < s.b; })[0] || SECTIONS[0];
      var g = groups[groups.length - 1];
      if (!g || g.sec !== sec) { g = { sec: sec, items: [] }; groups.push(g); }
      g.items.push(it);
    });
    groups.forEach(function (g) {
      var head = el('div', 'm-decade');
      var yrs = el('div', 'm-decade-years');
      yrs.appendChild(el('h3', null, String(g.sec.a)));
      yrs.appendChild(el('span', 'sec-to', g.sec.to));
      head.appendChild(yrs);
      head.appendChild(el('span', 'm-decade-title', g.sec.title));
      head.appendChild(el('span', 'm-decade-count', plural(g.items.length, 'item')));
      box.appendChild(head);
      var ol = el('ol', 'm-items');
      g.items.forEach(function (it) {
        var li = el('li', 'm-item');
        var rail = el('div', 'm-rail');
        rail.setAttribute('aria-hidden', 'true');
        var mark = el('span', 'm ' + (it.end ? 'range' : 'point'));
        mark.style.setProperty('--c', it.cat.color);
        rail.appendChild(mark);
        li.appendChild(rail);
        var b = el('button', 'm-btn');
        b.type = 'button';
        b.dataset.id = it.id;
        if (cur && cur.id === it.id) b.setAttribute('aria-current', 'true');
        b.appendChild(el('span', 'm-date', it.textDate));
        b.appendChild(el('span', 'm-title', it.title));
        b.appendChild(el('span', 'm-cat', it.cat.id + (it.end ? ' · Date range' : '')));
        b.addEventListener('click', function () { select(it.id, b); });
        li.appendChild(b);
        ol.appendChild(li);
      });
      box.appendChild(ol);
    });
  }

  // ---- Detail -------------------------------------------------------------
  var returnFocus = null;
  function renderDetail() {
    var cur = current(), vis = visible();
    var idx = cur ? vis.indexOf(cur) : -1;
    if (!cur) return;
    document.querySelector('.d-eyebrow').style.setProperty('--c', cur.cat.color);
    $('d-cat').textContent = cur.cat.id;
    $('d-title').textContent = cur.title;
    $('d-date').textContent = cur.textDate;
    var text = $('d-text');
    text.textContent = '';
    if (cur.text.length) cur.text.forEach(function (p) { text.appendChild(el('p', null, p)); });
    else text.appendChild(el('p', 'none', 'No description yet.'));
    $('d-media').hidden = !cur.media;
    $('d-media-cap').textContent = cur.media;
    var pos = idx === -1 ? 'Not in the current view' : 'Item ' + (idx + 1) + ' of ' + vis.length + ' in view';
    $('d-pos').textContent = pos;
    $('sheet-pos').textContent = idx === -1 ? '' : (idx + 1) + ' of ' + vis.length;
    $('prev').disabled = idx === 0 || !vis.length;
    $('next').disabled = idx === vis.length - 1 || !vis.length;
  }

  function step(delta) {
    var vis = visible(), cur = current();
    if (!vis.length) return;
    var idx = cur ? vis.indexOf(cur) : -1;
    var i = idx === -1 ? 0 : Math.min(vis.length - 1, Math.max(0, idx + delta));
    select(vis[i].id, isOpen() ? null : document.activeElement);
  }

  // Select an item and show it in the item panel (a side panel on wider
  // screens, a full-screen sheet on phones). `opener` gets focus back on close.
  function select(id, opener) {
    state.sel = id;
    renderTimeline();
    renderList();
    renderDetail();
    if (!isOpen()) openSheet(opener || $('timeline'));
    $('detail').scrollTop = 0;
    setHash();
    // keep keyboard focus on the marker that was chosen
    var again = document.querySelector('.mk[data-id="' + id + '"]');
    if (again && (document.activeElement === document.body || !document.activeElement) && !phone.matches) again.focus({ preventScroll: true });
  }

  function openSheet(opener) {
    returnFocus = opener;
    $('detail').classList.add('open');
    document.body.classList.add('sheet-open');
    $('sheet-close').focus();
  }
  function closeSheet() {
    $('detail').classList.remove('open');
    document.body.classList.remove('sheet-open');
    setHash();
    var back = returnFocus && document.querySelector((phone.matches ? '.m-btn' : '.mk') + '[data-id="' + state.sel + '"]');
    (back || returnFocus || $('timeline')).focus();
    if (back) back.scrollIntoView({ block: 'center' });
  }

  // ---- Wire up ------------------------------------------------------------
  function render() {
    previewing = null;
    renderChips();
    renderSections();
    renderTimeline();
    renderList();
    renderDetail();
  }

  // The page's fixed buttons are handled by one listener on the document,
  // matched by id when clicked. Some security tools and browser extensions
  // rewrite page content after it loads, which drops listeners attached to
  // the buttons themselves; a document listener survives that.
  var actions = {
    'prev': function () { step(-1); },
    'next': function () { step(1); },
    'sheet-close': closeSheet,
    'show-all': function () { setSection('all'); },
    'filter-reset': showAllCats
  };
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('button[id]');
    if (!b || !actions[b.id] || b.disabled) return;
    actions[b.id]();
  });
  // Links from the home page (or a pasted link) can change the hash while the
  // page is open.
  window.addEventListener('hashchange', function () {
    var h = location.hash.slice(1);
    if (h === state.sel || h === state.decade) return;
    if (sectionById[h]) setSection(h);
    else if (itemById[h]) select(h);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($('detail').classList.contains('open')) closeSheet();
      else hideTip();
      return;
    }
    // While an item is showing, the left and right arrow keys step to the
    // previous and next item, like the Previous and Next buttons. Skipped while typing or with a modifier held.
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (!isOpen()) return; // only while an item is showing
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var btn = $(e.key === 'ArrowLeft' ? 'prev' : 'next');
    if (btn.disabled) return;
    e.preventDefault();
    hideTip();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });
  window.addEventListener('scroll', hideTip, { passive: true });

  if (!items.length) {
    $('status').textContent = 'The timeline data could not be loaded.';
    $('detail').hidden = true;
    return;
  }
  render();
  if (fromHash && itemById[fromHash]) openSheet($('timeline'));
})();
