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
  var state = { off: {}, decade: 'all', sel: items.length ? items[0].id : null };
  var sectionById = {};
  SECTIONS.forEach(function (s) { sectionById[s.id] = s; });
  function applyHash() {
    var h = location.hash.slice(1);
    if (itemById[h]) { state.sel = h; return true; }
    if (sectionById[h]) {
      state.decade = h;
      var first = firstInSection();
      if (first) state.sel = first.id;
      return true;
    }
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
      b.appendChild(el('span', 'sw')).setAttribute('aria-hidden', 'true');
      b.appendChild(el('span', null, c.id));
      b.appendChild(el('span', 'count', String(counts[c.id] || 0)));
      b.addEventListener('click', function () { toggleCat(c.id); });
      box.appendChild(b);
    });
    var off = hiddenCount();
    $('filter-open').textContent = off ? 'Filter categories · ' + off + ' hidden' : 'Filter categories';
    $('filter-reset').hidden = !off;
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
    var first = firstInSection();
    if (first && state.decade !== 'all') state.sel = first.id;
    if (history.replaceState) history.replaceState(null, '', state.decade === 'all' ? '#' + state.sel : '#' + state.decade);
    render();
  }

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
      box.appendChild(b);
    });
    $('show-all').hidden = state.decade === 'all';
    // Where the strip scrolls sideways (tablet, phone), bring the open decade into view.
    var open = box.querySelector('[aria-pressed="true"]');
    if (open && box.scrollWidth > box.clientWidth) box.scrollLeft = open.offsetLeft - box.offsetLeft - 16;
  }

  // ---- Desktop timeline ---------------------------------------------------
  function renderTimeline() {
    var d = decade(), a = d.a, b = d.b;
    var pct = function (v) { return ((v - a) / (b - a)) * 100 + '%'; };
    var vis = visible(), cur = current();
    $('status').textContent = (allYearsLabel(d)) + ' · Showing ' + vis.length + ' of ' + items.length + ' items';
    $('empty').hidden = vis.length > 0;
    hideTip();

    var allYears = d.id === 'all';
    var years = [];
    for (var y = Math.ceil(a); y < b; y++) years.push(y);
    var annVisible = frac(new Date(ANNIVERSARY)) >= a && frac(new Date(ANNIVERSARY)) < b;
    var annX = pct(frac(new Date(ANNIVERSARY)));

    // Axis
    // Gold line with a tick for every year (see tickClass). With all years
    // shown, the decade years are labeled, plus 1977 where the axis starts.
    var axis = $('axis');
    axis.textContent = '';
    axis.appendChild(el('span', 'ax-line'));
    years.forEach(function (y) {
      var t = el('span', 'ax-tick' + tickClass(y));
      t.style.left = pct(y);
      axis.appendChild(t);
      if (!allYears || y % 10 === 0 || y === a) {
        var l = el('span', 'axis-label' + (y % 10 === 0 ? ' major' : ''), String(y));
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
      var t = el('span', 'tick' + (y % 10 === 0 ? ' major' : ''));
      t.style.left = pct(y);
      grid.appendChild(t);
    });
    if (annVisible) {
      var al = el('span', 'ann-line');
      al.style.left = annX;
      grid.appendChild(al);
    }
    lanes.appendChild(grid);
    // Column head above the row labels: what they are, and a reset.
    var head = $('lane-head');
    head.textContent = '';
    head.appendChild(el('span', 'section-label', 'Categories'));
    if (hiddenCount()) {
      var reset = el('button', 'link-btn', 'Show all');
      reset.type = 'button';
      reset.addEventListener('click', showAllCats);
      head.appendChild(reset);
    }
    var ranged = inRange();
    cats.forEach(function (c) {
      var inView = ranged.filter(function (it) { return it.cat === c; });
      if (!inView.length) return; // no items from this category in view
      var on = !state.off[c.id];
      var its = on ? inView : [];
      var row = el('div', 'row' + (on ? '' : ' row-off'));
      // The row label is the category's filter: click to hide or show the row.
      var label = el('button', 'lane-label');
      label.type = 'button';
      label.setAttribute('aria-pressed', on ? 'true' : 'false');
      label.setAttribute('aria-label', (on ? 'Hide ' : 'Show ') + c.id + ' (' + plural(inView.length, 'item') + ')');
      label.style.setProperty('--c', c.color);
      var name = el('span', 'lane-name');
      name.appendChild(el('span', 'sw')).setAttribute('aria-hidden', 'true');
      name.appendChild(document.createTextNode(c.id));
      label.appendChild(name);
      var count = el('span', 'lane-count');
      count.appendChild(el('span', null, plural(inView.length, 'item')));
      count.appendChild(el('span', 'lane-action', on ? 'Hide' : 'Show'));
      label.appendChild(count);
      label.addEventListener('click', function () {
        toggleCat(c.id);
        var again = document.querySelector('.lane-label[data-cat="' + c.id + '"]');
        if (again) again.focus();
      });
      label.dataset.cat = c.id;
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
      if (!on) { row.appendChild(track); lanes.appendChild(row); return; }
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
    renderSections();
    renderTimeline();
    renderList();
    renderDetail();
  }

  $('prev').addEventListener('click', function () { step(-1); });
  $('next').addEventListener('click', function () { step(1); });
  $('sheet-close').addEventListener('click', closeSheet);
  $('show-all').addEventListener('click', function () { setSection('all'); });
  // Phone: categories live in a full-screen sheet behind the Filter button.
  function openFilters() {
    $('filter-sheet').hidden = false;
    document.body.classList.add('sheet-open');
    $('filter-done').focus();
  }
  function closeFilters() {
    $('filter-sheet').hidden = true;
    document.body.classList.remove('sheet-open');
    $('filter-open').focus();
  }
  $('filter-open').addEventListener('click', openFilters);
  $('filter-done').addEventListener('click', closeFilters);
  $('filter-reset').addEventListener('click', showAllCats);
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
      if (!$('filter-sheet').hidden) closeFilters();
      else if ($('detail').classList.contains('open')) closeSheet();
      else hideTip();
      return;
    }
    // Left and right arrow keys step to the previous and next item, like the
    // Previous and Next buttons. Skipped while typing or with a modifier held.
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (!$('filter-sheet').hidden) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
    var t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var btn = $(e.key === 'ArrowLeft' ? 'prev' : 'next');
    if (btn.disabled) return;
    e.preventDefault();
    hideTip();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });
  var onPhoneChange = function () {
    if (phone.matches) return;
    if ($('detail').classList.contains('open')) closeSheet();
    if (!$('filter-sheet').hidden) closeFilters();
  };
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
