/* Cato 50th Anniversary Timeline. Reads window.TIMELINE_DATA (data/timeline-data.js). */
(function () {
  'use strict';

  // ---- Settings -----------------------------------------------------------
  // Category 2 values, in lane order, with their colors. A value not listed here
  // still appears, after these, in one of EXTRA_COLORS.
  var CATEGORIES = [
    ['Milestone', '#0d0e51'],
    ['Event', '#c97703'],
    ['Cato Donor Event', '#b8845c'],
    ['Milton Friedman Prize', '#c64d2d'],
    ['Books', '#7d3625'],
    ['Scholar Project', '#3043b4'],
    ['Legal', '#714781'],
    ['Campaign', '#006600'],
    ['New Name', '#5802f7'],
    ['New Hire', '#407dc1'],
    ['Death', '#433e38']
  ];
  var EXTRA_COLORS = ['#243e89', '#8e6352', '#893f2d', '#2c3b95'];
  var EXCLUDED = { 'Uncategorized': true }; // hidden from the page for now
  var FIRST_YEAR = 1977, END_YEAR = 2028;   // the axis runs to the start of END_YEAR
  var ANNIVERSARY = Date.UTC(2027, 8, 24);  // 50th Anniversary and Benefactor Summit
  var DECADES = [
    { id: 'all', label: 'All years', a: 1977, b: 2028, title: '1977 – 2027' },
    { id: '1970s', label: '1970s', a: 1977, b: 1980, title: '1977 – 1979' },
    { id: '1980s', label: '1980s', a: 1980, b: 1990, title: 'The 1980s' },
    { id: '1990s', label: '1990s', a: 1990, b: 2000, title: 'The 1990s' },
    { id: '2000s', label: '2000s', a: 2000, b: 2010, title: 'The 2000s' },
    { id: '2010s', label: '2010s', a: 2010, b: 2020, title: 'The 2010s' },
    { id: '2020s', label: '2020s', a: 2020, b: 2028, title: '2020 – 2027' }
  ];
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
  var state = { off: {}, decade: 'all', sel: items.length ? items[0].id : null };
  var fromHash = location.hash.slice(1);
  if (itemById[fromHash]) state.sel = fromHash;

  function decade() { return DECADES.filter(function (d) { return d.id === state.decade; })[0]; }
  function inRange() { var d = decade(); return items.filter(function (it) { return it.e >= d.a && it.s < d.b; }); }
  function visible() { return inRange().filter(function (it) { return !state.off[it.cat.id]; }); }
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
      b.appendChild(el('span', 'sw')).setAttribute('aria-hidden', 'true');
      b.appendChild(el('span', null, c.id));
      b.appendChild(el('span', 'count', String(counts[c.id] || 0)));
      b.addEventListener('click', function () {
        state.off[c.id] = !state.off[c.id];
        render();
      });
      box.appendChild(b);
    });
  }

  function renderDecades() {
    var box = $('decades');
    box.textContent = '';
    DECADES.forEach(function (d) {
      var b = el('button', 'seg', d.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', d.id === state.decade ? 'true' : 'false');
      b.addEventListener('click', function () {
        state.decade = d.id;
        render();
      });
      box.appendChild(b);
    });
  }

  // ---- Desktop timeline ---------------------------------------------------
  function renderTimeline() {
    var d = decade(), a = d.a, b = d.b;
    var pct = function (v) { return ((v - a) / (b - a)) * 100 + '%'; };
    var vis = visible(), cur = current();
    $('range-label').textContent = d.title;
    $('status').textContent = 'Showing ' + vis.length + ' of ' + items.length + ' items';
    $('empty').hidden = vis.length > 0;
    hideTip();

    var allYears = d.id === 'all';
    var years = [];
    for (var y = Math.ceil(a); y < b; y++) years.push(y);
    var annVisible = frac(new Date(ANNIVERSARY)) >= a && frac(new Date(ANNIVERSARY)) < b;
    var annX = pct(frac(new Date(ANNIVERSARY)));

    // Axis
    var axis = $('axis');
    axis.textContent = '';
    years.forEach(function (y, i) {
      if (allYears ? y % 5 === 0 : true) {
        var l = el('span', 'axis-label', String(y));
        l.style.left = pct(y);
        axis.appendChild(l);
      }
    });
    if (annVisible) {
      var line = el('span', 'ann-line');
      line.style.left = annX;
      axis.appendChild(line);
      var flag = el('span', 'ann-flag', '50th anniversary');
      flag.style.left = annX;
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
        band.style.left = pct(Math.max(cur.s, a));
        band.style.width = ((Math.min(cur.e, b) - Math.max(cur.s, a)) / (b - a)) * 100 + '%';
        grid.appendChild(band);
      }
      if (cur.s >= a) {
        var gl = el('span', 'guide-line');
        gl.style.left = pct(cur.s);
        grid.appendChild(gl);
      }
    }
    years.forEach(function (y) {
      var t = el('span', 'tick' + (!allYears || y % 5 === 0 ? ' major' : ''));
      t.style.left = pct(y);
      grid.appendChild(t);
    });
    if (annVisible) {
      var al = el('span', 'ann-line');
      al.style.left = annX;
      grid.appendChild(al);
    }
    lanes.appendChild(grid);
    cats.forEach(function (c) {
      if (state.off[c.id]) return;
      var its = vis.filter(function (it) { return it.cat === c; });
      if (!its.length) return; // no items from this category in view
      var row = el('div', 'row');
      var label = el('div', 'lane-label');
      var name = el('span', 'lane-name');
      name.style.setProperty('--c', c.color);
      name.appendChild(el('span', 'sw')).setAttribute('aria-hidden', 'true');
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
        m.style.left = pct(Math.max(it.s, a));
        if (it.end) m.style.width = Math.max(0.6, ((Math.min(it.e, b) - Math.max(it.s, a)) / (b - a)) * 100) + '%';
        m.setAttribute('aria-label', it.title + ', ' + it.textDate);
        m.dataset.id = it.id;
        m.appendChild(el('span', 'm')).setAttribute('aria-hidden', 'true');
        m.addEventListener('click', function () { select(it.id); });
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

  // ---- Phone list ---------------------------------------------------------
  function renderList() {
    var box = $('mlist'), vis = visible(), cur = current();
    box.textContent = '';
    var groups = [];
    vis.forEach(function (it) {
      var dec = Math.floor(it.start.getUTCFullYear() / 10) * 10;
      var g = groups[groups.length - 1];
      if (!g || g.dec !== dec) { g = { dec: dec, items: [] }; groups.push(g); }
      g.items.push(it);
    });
    groups.forEach(function (g) {
      var head = el('div', 'm-decade');
      head.appendChild(el('h3', null, g.dec === 1970 ? '1977 – 1979' : 'The ' + g.dec + 's'));
      head.appendChild(el('span', 'muted small', plural(g.items.length, 'item')));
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
    $('d-swatch').style.setProperty('--c', cur.cat.color);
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
    select(vis[i].id);
  }

  function select(id, opener) {
    state.sel = id;
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    renderTimeline();
    renderList();
    renderDetail();
    if (phone.matches && opener) openSheet(opener);
    if (phone.matches && $('detail').classList.contains('open')) $('detail').scrollTop = 0;
    // keep keyboard focus on the marker that was chosen
    var again = document.querySelector('.mk[data-id="' + id + '"]');
    if (again && document.activeElement === document.body && !phone.matches) again.focus({ preventScroll: true });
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
    var back = returnFocus && document.querySelector('.m-btn[data-id="' + state.sel + '"]');
    (back || returnFocus || $('timeline')).focus();
    if (back) back.scrollIntoView({ block: 'center' });
  }

  // ---- Wire up ------------------------------------------------------------
  function render() {
    renderChips();
    renderDecades();
    renderTimeline();
    renderList();
    renderDetail();
  }

  $('prev').addEventListener('click', function () { step(-1); });
  $('next').addEventListener('click', function () { step(1); });
  $('sheet-close').addEventListener('click', closeSheet);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if ($('detail').classList.contains('open')) closeSheet();
      else hideTip();
      return;
    }
    // Left and right arrow keys step to the previous and next item, like the
    // Previous and Next buttons. Skipped while typing or with a modifier held.
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var btn = $(e.key === 'ArrowLeft' ? 'prev' : 'next');
    if (btn.disabled) return;
    e.preventDefault();
    hideTip();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });
  var onPhoneChange = function () { if (!phone.matches && $('detail').classList.contains('open')) closeSheet(); };
  if (phone.addEventListener) phone.addEventListener('change', onPhoneChange);
  window.addEventListener('scroll', hideTip, { passive: true });

  if (!items.length) {
    $('status').textContent = 'The timeline data could not be loaded.';
    $('detail').hidden = true;
    return;
  }
  render();
  if (fromHash && itemById[fromHash] && phone.matches) openSheet($('timeline'));
})();
