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
  // Only these Category 2 values appear on the page. The stakeholders chose
  // milestones only; add a name back here to show it again.
  var SHOWN = { 'Milestone': true };
  var ANNIVERSARY = Date.UTC(2027, 8, 24);  // 50th Anniversary and Benefactor Summit
  // The five ten-year sections. `title` and `text` are the decade copy from
  // the communications team; `sub`, shown under the title in the strip, is
  // the first sentence of the first paragraph. The full text shows under the
  // chart while the decade is open. `id` is also the link to that section:
  // /#s1987 opens the page zoomed to 1987 to 1996.
  var SECTIONS = [
    { id: 's1977', a: 1977, b: 1987, to: 'to 1986', title: "A bold bet",
      sub: "In 1977, history seemed to be running the other way.",
      text: [
        "In 1977, history seemed to be running the other way. Communists controlled a third of the globe, textbooks expected the Soviet economy to pass America's, and the country was coming out of Vietnam and Watergate and heading into stagflation. The top tax rate was 70 percent, and Washington decided who could fly, who could haul freight and which railroads could compete. Ed Crane had spent 1976 in Washington and noticed how much influence a few small think tanks had. Charles Koch agreed to fund one for liberty. Cato opened in San Francisco as a three-person outfit, named for Cato's Letters, the 18th-century essays on freedom.",
        "The bet was that argument, patiently made, could move a country. Cato offered ideas Washington thought too radical to touch, such as letting workers choose private alternatives to Social Security. Its first decade was about becoming a real institution: a publishing program, a journal, a seminar for young people and a home near Capitol Hill, with Bill Niskanen as chairman. Around it, the world began to move. Airlines, trucking and railroads were deregulated, and by 1986 the top tax rate was 28 percent. The case was not yet won. It was being heard."
      ] },
    { id: 's1987', a: 1987, b: 1997, to: 'to 1996', title: "Ideas that travel",
      sub: "By its tenth birthday, Cato had proved it could survive.",
      text: [
        "By its tenth birthday, Cato had proved it could survive. In its second decade it set out to prove ideas could cross borders. Cato was among the first organizations to hold major conferences in China and the then Soviet Union, exposing those nations to the principles behind an open and civil society. In 1989 the Berlin Wall came down, and communism collapsed across Eastern Europe and the Soviet Union. The arguments Cato had been making in rooms most people avoided were suddenly the ones being tested in the real world.",
        "At home, Cato grew from a scrappy start-up into an institution with centers, a permanent address on Massachusetts Avenue and, as the internet arrived, a website. When Republicans won Congress in 1994, Cato was ready with a blueprint for smaller government that went further than the new majority was contemplating. It drew on Chile's pension reform to make the case for Social Security choice. And it helped create a way to measure what the argument was really about: how free a country is."
      ] },
    { id: 's1997', a: 1997, b: 2007, to: 'to 2006', title: "A leading voice",
      sub: "By the late 1990s, Washington had started to listen.",
      text: [
        "By the late 1990s, Washington had started to listen. Cato was no longer asking for a hearing. It was being asked for its view. Trade was opening, and school choice and Social Security reform, once fringe ideas, were now on the national agenda. Donors began to build the Institute for the long term, with its first endowed chair, new centers and Cato University. Cato also found a new way to press its case. It began filing briefs at the Supreme Court and has been in court ever since.",
        "Cato also showed what independence looks like. It opposed the first Gulf War, and as the case for invading Iraq took shape, Cato scholars were among its earliest critics, warning of an endless nation-building mission years before it became conventional wisdom. In its 25th year Cato awarded the first Milton Friedman Prize for Advancing Liberty, a way to honor people who risked much for freedom. The Supreme Court cleared the way for school vouchers, health savings accounts became law, and Cato reached a wider audience with a daily podcast."
      ] },
    { id: 's2007', a: 2007, b: 2017, to: 'to 2016', title: "A new generation",
      sub: "The decade began with a crisis and a challenge.",
      text: [
        "The decade began with a crisis and a challenge. When the financial system shook in 2008, some declared it the end of libertarianism. Cato scholars answered with evidence: bailouts and stimulus were the wrong cure. More than 300 economists signed a full-page newspaper ad opposing the stimulus bill. In 2008 the Supreme Court also affirmed an individual right to bear arms in Heller, in a case Cato's Robert Levy helped bring. Cato showed it could convene experts and shape the debate in a crisis.",
        "Inside Cato, a generation changed hands. Levy took over as chairman after Niskanen's 23 years. Ed Crane retired after 35 years, and in 2015 Peter Goettler became CEO. Cato invested in its future with a $50 million campaign to expand its headquarters. It also reached new audiences online with Libertarianism.org and HumanProgress.org. After the surveillance revelations, it hosted its first conference on the subject. In 2015 the Supreme Court affirmed the freedom to marry after Cato filed in support."
      ] },
    { id: 's2017', a: 2017, b: 2028, to: 'to today', title: "Built to last",
      sub: "Politics grew more polarized, and Cato's answer was to remain principled.",
      text: [
        "Politics grew more polarized, and Cato's answer was to remain principled. It took no government funding and chose to elevate the debate rather than pick sides. It pushed on issues that crossed party lines, such as qualified immunity. In 2020 it declined a federal pandemic loan when taking it would have been easy. In 2023 its board adopted a Statement of Principles, in October of that year, to anchor the Institute for decades.",
        "The old arguments began to show up in law. In 2022 the Supreme Court limited the EPA's power. In 2024 it ended Chevron deference. In 2026 it struck down the emergency tariffs, as Cato's brief had urged, and Congress banned a central bank digital currency. Cato had grown to meet the moment. Endowed chairs, new programs for teachers and students, and a Congressional Fellowship that has brought more than 225 staffers since 2021 into the conversation deepened its reach. Cato also lost two of its builders, Ed Crane and David Boaz. As it nears 50, their work, and the case for liberty, carries on."
      ] }
  ];
  var ALL = { id: 'all', a: 1977, b: 2028, to: 'to today', title: '' };
  var PACK_WIDTH = 1200; // px used to decide when markers would overlap
  var ROW_H = 30;      // height of one row of markers
  var TRACK_MIN = 200; // the chart is at least this tall; rows are centered in it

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
    if (!start || EXCLUDED[r.category] || !SHOWN[r.category]) return;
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
      if (s.sub) b.appendChild(el('span', 'sec-sub', s.sub));
      // Clicking the open section again goes back to all years.
      b.addEventListener('click', function () { setSection(on ? 'all' : s.id); });
      // Hovering a decade also marks its stretch of the year axis.
      b.addEventListener('mouseenter', function () { previewSection(s.id); });
      b.addEventListener('mouseleave', function () { previewSection(null); });
      box.appendChild(b);
    });
    $('show-all').hidden = state.decade === 'all';
    // The open decade's full text, under the chart (above the list on phones).
    var d = sectionById[state.decade], intro = $('dec-intro');
    intro.hidden = !(d && d.text);
    if (d && d.text) {
      $('dec-intro-years').textContent = d.a + ' ' + d.to;
      $('dec-intro-title').textContent = d.title;
      var txt = $('dec-intro-text');
      txt.textContent = '';
      d.text.forEach(function (p) { txt.appendChild(el('p', null, p)); });
    }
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
      // One row per category, with no label: only milestones are shown now.
      var row = el('div', 'row');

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
        m.dataset.r = r; // row; placed once the number of rows is known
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
      var rows = Math.max(1, ends.length);
      var h = Math.max(TRACK_MIN, rows * ROW_H + 40);
      var top = (h - rows * ROW_H) / 2 + (ROW_H - 18) / 2; // 18px: marker height
      track.querySelectorAll('.mk').forEach(function (m) { m.style.top = (top + m.dataset.r * ROW_H) + 'px'; });
      track.style.minHeight = h + 'px';
      row.appendChild(track);
      lanes.appendChild(row);
    });
    zoomTo(a, b, tops);
  }

  function showTip(btn, it) {
    var tip = $('tip'), body = $('tl-body');
    $('tip-date').textContent = it.textDate;
    $('tip-title').textContent = it.title;
    $('tip-meta').textContent = (it.media ? 'Has media · ' : '') + 'Click to find out more';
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
      if (g.sec.sub) head.appendChild(el('span', 'm-decade-sub', g.sec.sub));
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
        if (it.end) b.appendChild(el('span', 'm-cat', 'Date range'));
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
    'show-all': function () { setSection('all'); }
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
