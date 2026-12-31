/* Cato 50th Anniversary Timeline. Reads window.TIMELINE_DATA (data/timeline-data.js). */
(function () {
  'use strict';

  // ---- Settings -----------------------------------------------------------
  // Category 2 values, in lane order, with their colors. A value not listed here
  // still appears, after these, in one of EXTRA_COLORS.
  var CATEGORIES = [
    ['Milestone', '#0c1430'], // navy, from the Cato 50 style guide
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
  var SHOWN = { 'Milestone': true, 'In Memoriam': true };
  // In Memoriam rows share the milestones' row on the chart but get their own
  // marker (a thin silver upright) and a tribute-style panel.
  var MEMORIAM = 'In Memoriam';
  // Dropdown items whose title still has a placeholder stay off the page
  // until they are filled in.
  var SUB_HIDE = /TKTK/;
  var ANNIVERSARY = Date.UTC(2027, 8, 24);  // 50th Anniversary and Benefactor Summit
  // The five ten-year sections. `title` and `text` are the decade copy from
  // "timeline narrative msb 122126.pdf" (2026-12-21 revision);
  // text between *asterisks* is set in italics (see richEl). `sub`, shown
  // under the title in the strip (and in the phone list), is the decade's
  // short card text (2026-12-23). The full text shows under the chart while the decade is open. `id` is also the link to that section:
  // /#s1987 opens the page zoomed to 1987 to 1996.
  var SECTIONS = [
    { id: 's1977', a: 1977, b: 1987, to: 'to 1986', title: "Reasonable radicals",
      sub: "Cato was founded in 1977 to help build a movement dedicated to the principles of individual liberty and limited government.",
      text: [
        "It wasn’t an easy time to start a libertarian think tank. Communists controlled a third of the globe, textbooks predicted the Soviet economy would pass America’s, and the New Deal order had just delivered Vietnam, Watergate, and stagflation. The top tax rate was 70 percent, and Washington decided who could fly, who could haul freight, and which railroads could compete. Ed Crane had spent time in Washington and noticed how much influence a few small think tanks had. Charles Koch agreed to fund one for liberty. Cato opened in San Francisco as a three-person outfit, named for *Cato’s Letters*, the 18th-century essays on freedom.",
        "Cato’s ideas were radical by the standards of 1970s policy (though not by the standards of the Declaration of Independence), so its scholars presented them in a mainstream way: serious policy studies, a journal, seminars, and eventually a home on Capitol Hill, with Bill Niskanen as Chair. During this time, the direction of policy began to change. Airlines, trucking, and railroads were deregulated, and by 1986 Congress had voted to cut the top tax rate to 28 percent."
      ] },
    { id: 's1987', a: 1987, b: 1997, to: 'to 1996', title: "Ideas that travel",
      sub: "Cato took the ideas of Locke, Smith, and Hayek around the world while growing its presence in national policy debates.",
      text: [
        "Cato’s mission was to advance free, open, and civil societies in the United States and throughout the world. So it took the ideas of Locke, Smith, and Hayek abroad, becoming the first organization to hold major conferences on freedom in communist China and the Soviet Union. Cato’s books reached behind the Iron Curtain too—some smuggled in by brave dissidents. In 1989 the Berlin Wall came down, and communism collapsed across Eastern Europe and the Soviet Union. The 20th century’s most consequential challenge to classical liberalism had failed.",
        "At home, Cato grew from a scrappy start-up into an institution with a permanent address on Massachusetts Avenue, a growing number of scholars and policy centers, and a presence in the national policy debate. Cato helped popularize the idea of Social Security privatization, bringing José Piñera to Washington to explain Chile’s private-account reform—an idea George W. Bush would later campaign on. Cato’s book *Patient Power* offered a market alternative to the Clinton plan, and copies turned up at rallies against it."
      ] },
    { id: 's1997', a: 1997, b: 2007, to: 'to 2006', title: "A leading voice",
      sub: "Cato proved its independence, earned credibility, and helped move liberty from the margins to the mainstream.",
      text: [
        "Ideas that Cato had championed since its early years were moving from the margins toward the mainstream. Trade was opening, and health savings accounts became law. Cato’s Center for Constitutional Studies began filing briefs at the Supreme Court—the Court cleared the way for school vouchers in *Zelman v. Simmons-Harris*, where Cato’s brief defended parents’ freedom to choose. *Empirical SCOTUS* would later rank Cato among the two most successful amicus filers in the country.",
        "Cato had already shown its independence by opposing the first Gulf War. As the case for invading Iraq took shape, Cato scholars were among its earliest critics, warning of an endless nation-building mission years before that critique became conventional wisdom. In its 25th year Cato awarded the first Milton Friedman Prize for Advancing Liberty, which has since gone to economists, reformers, and dissidents from Peru to Poland to Hong Kong."
      ] },
    { id: 's2007', a: 2007, b: 2017, to: 'to 2016', title: "A new generation",
      sub: "Freedom was gaining ground on issues Cato champions: gun rights, marriage equality, and legal marijuana advanced.",
      text: [
        "In 2008 the Supreme Court affirmed an individual’s right to bear arms in *Heller*, a case Cato’s Robert A. Levy organized and financed. That fall, the financial crisis hit, and politicians turned to bailouts and printing money. Cato was a prominent voice against the return of big government, organizing a full-page newspaper ad, signed by more than 300 economists, opposing the stimulus bill. Cato scholars had argued against the drug war and in favor of marriage equality for decades—in 2012 Colorado and Washington became the first states to legalize recreational marijuana, and in 2015 the Supreme Court affirmed the freedom to marry after Cato filed in support.",
        "Cato’s leadership changed, but its principles did not. Levy succeeded Bill Niskanen, who had served as Chair for 23 years. Ed Crane retired after 35 years, and in 2015 Peter Goettler became CEO. A $50 million campaign expanded Cato’s staff and headquarters, and new projects like Libertarianism.org and HumanProgress.org carried the case for liberty to broader audiences."
      ] },
    { id: 's2017', a: 2017, b: 2028, to: 'to today', title: "Built to last",
      sub: "Fifty years on, Cato has never traded principle for influence. The world is freer, and the Institute’s mission endures.",
      text: [
        "Over the past 50 years, people around the world have gained more personal and economic freedom, and the results can be measured. In 1981, more than 4 in 10 people on earth lived in extreme poverty. Today fewer than 1 in 10 do, and the average person lives about a decade longer. Even as new threats arise, the long project of limiting government power has kept moving forward. In 2022 the Supreme Court limited the EPA’s power. In 2024 it ended *Chevron* deference. In 2026 it struck down emergency tariffs, and Congress banned a central bank digital currency. Cato scholars played leading roles in recent tax and permitting reforms, and the fight to end qualified immunity.",
        "As politics grew more polarized, Cato’s answer was to remain principled—consistently opposing bad policies from either major party and working with both on areas of common ground, from criminal justice reform and immigration to health care. Cato has remained relentlessly independent and never accepted government funding (including declining a pandemic loan in 2020)—it relies instead on thousands of individual supporters who share its mission. In 2023 Cato’s Board adopted a Statement of Principles to anchor the Institute in that mission for the next five decades. Cato also lost two of its builders, Ed Crane and David Boaz. As Cato nears 50, their work, and the case for liberty, carry on."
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
  // Like el(), but text between *asterisks* becomes <em> (built as nodes, no HTML).
  function richEl(tag, cls, text) {
    var n = el(tag, cls);
    String(text).split('*').forEach(function (part, i) {
      if (!part) return;
      n.appendChild(i % 2 ? el('em', null, part) : document.createTextNode(part));
    });
    return n;
  }
  // Fills an existing node the same way, replacing what it held.
  function setRich(n, text) {
    var t = richEl('span', null, text);
    n.textContent = '';
    while (t.firstChild) n.appendChild(t.firstChild);
  }
  function plain(text) { return String(text).replace(/\*/g, ''); }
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
  // The person's name for a tribute heading: "Ed Crane passes away." -> "Ed Crane".
  function memName(t) { return t.replace(/\*/g, '').replace(/\s+passe[sd] away\.?\s*$/i, '').trim(); }
  // Text set wholly in italics (as the In Memoriam rows are) reads as roman.
  function unwrapItalic(t) { var m = /^\*([^*]*)\*$/.exec(t.trim()); return m ? m[1].trim() : t; }
  var cats = CATEGORIES.map(function (c) { return { id: c[0], color: c[1] }; });
  var catById = {};
  cats.forEach(function (c) { catById[c.id] = c; });
  var items = [];
  (window.TIMELINE_DATA || []).forEach(function (r) {
    var start = parseISO(r.start);
    if (!start || EXCLUDED[r.category] || !SHOWN[r.category]) return;
    var end = parseISO(r.end);
    if (end && end <= start) end = null;
    var mem = r.category === MEMORIAM;
    var cat = catById[mem ? 'Milestone' : r.category];
    if (!cat) {
      cat = { id: r.category, color: EXTRA_COLORS[(cats.length - CATEGORIES.length) % EXTRA_COLORS.length] };
      cats.push(cat);
      catById[cat.id] = cat;
    }
    var s = frac(start);
    items.push({
      id: r.id, title: r.title, textDate: r.textDate || '', start: start, end: end,
      cat: cat, text: r.text || [], media: r.media || '', pdf: r.pdf || '', size: r.size || [], links: r.links || [], s: s, e: end ? frac(end) : s,
      thread: r.entryType === 'Milestone with dropdown' ? r.thread || '' : '',
      memoriam: mem, name: mem ? memName(r.title) : ''
    });
  });
  // Series: a "Milestone with dropdown" and the "Dropdown item" rows that share
  // its Thread. The items are listed in the parent's panel and, while that
  // panel is open, drawn as faint dots under the chart.
  var subById = {}, byThread = {};
  (window.TIMELINE_DATA || []).forEach(function (r) {
    if (r.entryType !== 'Dropdown item' || !r.thread || SUB_HIDE.test(r.title)) return;
    var start = parseISO(r.start);
    if (!start) return;
    var sub = { id: r.id, title: r.title, textDate: r.textDate || '', start: start,
      text: r.text || [], thread: r.thread, s: frac(start),
      media: r.media || '', pdf: r.pdf || '', size: r.size || [], links: r.links || [] };
    (byThread[r.thread] = byThread[r.thread] || []).push(sub);
  });
  items.sort(function (p, q) { return p.s - q.s || (p.id < q.id ? -1 : 1); });
  cats = cats.filter(function (c) { return items.some(function (it) { return it.cat === c; }); });
  var itemById = {};
  items.forEach(function (it) {
    itemById[it.id] = it;
    var list = it.thread && byThread[it.thread];
    if (!list) return;
    it.series = list.sort(function (p, q) { return p.s - q.s; });
    it.series.forEach(function (sub) { sub.parent = it; subById[sub.id] = sub; });
  });

  // ---- State --------------------------------------------------------------
  // Nothing is selected until someone opens an item (or a link names one).
  var state = { off: {}, decade: 'all', sel: null, sub: null };
  var sectionById = {};
  SECTIONS.forEach(function (s) { sectionById[s.id] = s; });
  function applyHash() {
    var h = location.hash.slice(1);
    if (itemById[h]) { state.sel = h; return true; }
    if (subById[h]) { state.sel = subById[h].parent.id; state.sub = h; return true; }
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
  // Changing decade swaps the decade text under the chart, and the page can
  // get shorter. The browser would then pull the page up; instead the lost
  // height is kept as space at the end of the page and given back only as
  // the reader scrolls up past it. Call before the change; call what it
  // returns after.
  var hold = null;
  function holdPage() {
    var main = document.querySelector('main'), y0 = window.scrollY;
    return function () {
      releaseHold();
      // Only the space needed to keep the screen where it was. The page's
      // own height, not scrollHeight: that is never less than the window,
      // so on a tall window it hides how much is missing.
      var short = y0 + window.innerHeight - document.documentElement.getBoundingClientRect().height;
      if (y0 > 0 && short > 0) { // at the very top nothing can move
        var nat = main.offsetHeight;
        hold = { main: main, nat: nat, h: nat + short, y: y0 };
        main.style.minHeight = hold.h + 'px';
      }
      if (window.scrollY !== y0) window.scrollTo(window.scrollX, y0);
    };
  }
  function releaseHold() {
    if (!hold) return;
    hold.main.style.minHeight = '';
    hold = null;
  }
  window.addEventListener('scroll', function () {
    if (!hold) return;
    // Scrolled up by d: the page's end is d further below the screen, so
    // d of the kept space can go without anything moving.
    var h = Math.max(hold.nat, hold.h - Math.max(0, hold.y - window.scrollY));
    if (h <= hold.nat || window.scrollY <= 0) releaseHold(); // at the top nothing can move
    else { hold.h = h; hold.y = Math.min(hold.y, window.scrollY); hold.main.style.minHeight = h + 'px'; }
  }, { passive: true });
  window.addEventListener('resize', releaseHold);

  function setSection(id) {
    var keep = holdPage();
    state.decade = sectionById[id] ? id : 'all';
    // With the item panel open, move it to the decade's first item.
    var first = firstInSection();
    if (first && state.decade !== 'all' && isOpen()) { state.sel = first.id; state.sub = null; }
    setHash();
    render();
    keep();
  }
  // The address names the open item, else the open decade, else nothing.
  function setHash() {
    if (!history.replaceState) return;
    var h = isOpen() && state.sel ? state.sub || state.sel : state.decade !== 'all' ? state.decade : '';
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
      b.setAttribute('aria-label', s.a + ' ' + s.to + ': ' + s.title + (on ? '. Press to show all years' : ''));
      // The decade's photo, the same one the landing page timeline uses.
      var ph = el('span', 'sec-photo');
      var img = el('img');
      img.src = 'assets/decades/' + s.a + '.jpg';
      img.alt = '';
      img.loading = 'lazy';
      ph.appendChild(img);
      b.appendChild(ph);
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
      yrs.appendChild(el('span', 'sec-year foil', String(s.a)));
      yrs.appendChild(el('span', 'sec-to', s.to));
      b.appendChild(yrs);
      // The open decade shows how to get back out, above the end of its bar;
      // hovering it adds a hint.
      if (on) {
        var reset = el('span', 'sec-reset', 'All years');
        reset.setAttribute('aria-hidden', 'true');
        reset.appendChild(el('span', 'sec-hint', 'Click to show all years'));
        line.appendChild(reset);
      }
      b.appendChild(el('span', 'sec-title', s.title));
      if (s.sub) b.appendChild(richEl('span', 'sec-sub', s.sub));
      // Clicking the open section again goes back to all years.
      b.addEventListener('click', function () { setSection(on ? 'all' : s.id); });
      // Hovering a decade also marks its stretch of the year axis.
      b.addEventListener('mouseenter', function () { previewSection(s.id); });
      b.addEventListener('mouseleave', function () { previewSection(null); });
      box.appendChild(b);
    });
    // The open decade's full text, under the chart (above the list on phones).
    var d = sectionById[state.decade], intro = $('dec-intro');
    intro.hidden = !(d && d.text);
    if (d && d.text) {
      $('dec-intro-years').textContent = d.a + ' ' + d.to;
      $('dec-intro-title').textContent = d.title;
      var txt = $('dec-intro-text');
      txt.textContent = '';
      d.text.forEach(function (p) { txt.appendChild(richEl('p', null, p)); });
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
  function put(node, s, e, min) { var p = { n: node, s: s, e: e, min: min || 0 }; placed.push(p); return p; }
  // Click areas: each dot's is up to HIT px wide, but never wider than the
  // room to its neighbors in the same row, so no two overlap (see spaceHits).
  var HIT = 28;
  function place(a, b) {
    var w = b - a, tr = $('lanes').querySelector('.track'), W = tr ? tr.clientWidth : 0;
    placed.forEach(function (p) {
      p.n.style.left = ((p.s - a) / w) * 100 + '%';
      if (p.e != null) p.n.style.width = Math.max(p.min, ((p.e - p.s) / w) * 100) + '%';
      if (p.room != null) p.n.style.setProperty('--hit', Math.min(HIT, 2 * (p.room / w) * W) + 'px');
    });
  }
  // `rows` holds, for each row, its placed dots and bars in date order. Each
  // dot gets `room`: half the gap to a neighboring dot, or all the gap to
  // the near end of a neighboring bar (bars keep their own length).
  function spaceHits(rows) {
    rows.forEach(function (list) {
      list.forEach(function (p, i) {
        if (p.e != null) return;
        var room = Infinity, l = list[i - 1], r = list[i + 1];
        if (l) room = Math.min(room, l.e != null ? p.s - l.e : (p.s - l.s) / 2);
        if (r) room = Math.min(room, r.e != null ? r.s - p.s : (r.s - p.s) / 2);
        p.room = Math.max(0, room);
      });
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
    $('lanes').querySelectorAll('.mk[data-id]').forEach(function (m) {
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
    $('lanes').querySelectorAll('.mk[data-id]').forEach(function (m) { tops[m.dataset.id] = m.style.top; });
    placed = [];
    var vis = visible(), cur = current();
    var status = $('status');
    status.textContent = (allYearsLabel(d)) + ' · Showing ' + vis.length + ' of ' + items.length + ' items';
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
      var ends = [], hitRows = [];
      its.forEach(function (it) {
        var x0 = ((Math.max(it.s, a) - a) / (b - a)) * PACK_WIDTH;
        var x1 = ((Math.min(it.e, b) - a) / (b - a)) * PACK_WIDTH;
        var r = -1;
        for (var k = 0; k < ends.length; k++) { if (ends[k] <= x0 - 10) { r = k; break; } }
        if (r === -1) { r = ends.length; ends.push(0); }
        ends[r] = Math.max(x1, x0) + 10;

        var m = el('button', 'mk ' + (it.end ? 'range' : 'point'));
        m.type = 'button';
        if (it.series) m.classList.add('has-series');
        if (it.memoriam) m.classList.add('memoriam');
        if (cur && it.id === cur.id) { m.classList.add('selected'); m.setAttribute('aria-current', 'true'); }
        m.style.setProperty('--c', c.color);
        m.dataset.r = r; // row; placed once the number of rows is known
        // Ranges are cut to the years in view; while zooming, the parts
        // beyond the edges are clipped (see .zooming in styles.css).
        var p = it.end ? put(m, Math.max(it.s, a), Math.min(it.e, b), 0.6) : put(m, it.s);
        (hitRows[r] = hitRows[r] || []).push(p);
        m.setAttribute('aria-label', (it.memoriam ? MEMORIAM + ': ' + it.name : plain(it.title)) + ', ' + it.textDate);
        m.dataset.id = it.id;
        m.appendChild(el('span', 'm')).setAttribute('aria-hidden', 'true');
        m.addEventListener('click', function () { select(it.id, m); });
        m.addEventListener('mouseenter', function () { showTip(m, it); previewSeries(it, m); });
        m.addEventListener('mouseleave', function () { hideTip(); clearPreview(); });
        m.addEventListener('focus', function () { showTip(m, it); previewSeries(it, m); });
        m.addEventListener('blur', function () { hideTip(); clearPreview(); });
        track.appendChild(m);
      });
      spaceHits(hitRows);
      var rows = Math.max(1, ends.length);
      var h = Math.max(TRACK_MIN, rows * ROW_H + 40);
      var top = (h - rows * ROW_H) / 2 + (ROW_H - 18) / 2; // 18px: marker height
      track.querySelectorAll('.mk').forEach(function (m) { m.style.top = (top + m.dataset.r * ROW_H) + 'px'; });
      h = drawSeries(track, cur, a, b, top, rows, h);
      track.style.minHeight = h + 'px';
      row.appendChild(track);
      lanes.appendChild(row);
    });
    zoomTo(a, b, tops);
  }

  // While a series parent's panel is open, its items are drawn as faint
  // dots in rows above the milestones, joined to the parent by a thin line.
  // Returns the track height (unchanged: the rows above have room).
  var GHOST_H = 20;
  // With `preview` (hovering a parent), the same dots are drawn for a look
  // only: they can't be clicked, sit at the years on screen without joining
  // the zoom, and leave the chart's height alone.
  function drawSeries(track, cur, a, b, top, rows, h, preview) {
    if (!preview) track._lay = { top: top, rows: rows };
    if (!cur || !cur.series || phone.matches || (!preview && !isOpen())) return h;
    // Zoomed to a decade, items outside it can't sit on the axis: the row
    // still shows, and its line runs to the edge, ending in a count of them.
    var subs = cur.series.filter(function (sub) { return sub.s >= a && sub.s < b; });
    // Counted outside the view: the series' items and, when it is off
    // screen too, the parent milestone itself, in date order.
    var outside = [cur].concat(cur.series).sort(function (x, y) { return x.s - y.s; });
    var earlierAll = outside.filter(function (x) { return x.s < a; });
    var laterAll = outside.filter(function (x) { return x.s >= b; });
    var before = earlierAll.length, after = laterAll.length;
    if (!subs.length && (cur.s < a || cur.s >= b)) return h;
    // Row 0 of the dots sits just above the first row of milestones; any
    // further rows stack upward from there.
    var gTop = Math.max(top - 26, 4), ends = [], hitRows = [];
    function at(node, s0, s1) {
      if (!preview) { put(node, s0, s1); return; }
      node.style.left = ((s0 - a) / (b - a)) * 100 + '%';
      if (s1 != null) node.style.width = ((s1 - s0) / (b - a)) * 100 + '%';
    }
    subs.forEach(function (sub) {
      var x = ((sub.s - a) / (b - a)) * PACK_WIDTH, r = -1;
      for (var k = 0; k < ends.length; k++) { if (ends[k] <= x - 10) { r = k; break; } }
      if (r === -1) { r = ends.length; ends.push(0); }
      ends[r] = x + 10;
      if (preview) {
        var pg = el('span', 'mk point ghost preview');
        pg.setAttribute('aria-hidden', 'true');
        pg.style.top = Math.max(0, gTop - r * GHOST_H) + 'px';
        pg.appendChild(el('span', 'm'));
        at(pg, sub.s);
        track.appendChild(pg);
        return;
      }
      var g = el('button', 'mk point ghost');
      g.type = 'button';
      g.dataset.sub = sub.id;
      if (state.sub === sub.id) g.classList.add('open');
      g.style.top = Math.max(0, gTop - r * GHOST_H) + 'px';
      g.setAttribute('aria-label', plain(sub.title) + ', ' + sub.textDate + ' (' + sub.thread + ')');
      g.appendChild(el('span', 'm')).setAttribute('aria-hidden', 'true');
      (hitRows[r] = hitRows[r] || []).push(put(g, sub.s));
      g.addEventListener('click', function () { openSub(sub.id, true); });
      g.addEventListener('mouseenter', function () { showTip(g, sub, sub.thread + ' · Click to read'); markSub(sub.id, true); });
      g.addEventListener('mouseleave', function () { hideTip(); markSub(sub.id, false); });
      g.addEventListener('focus', function () { showTip(g, sub, sub.thread + ' · Click to read'); });
      g.addEventListener('blur', hideTip);
      track.appendChild(g);
    });
    spaceHits(hitRows);
    // The thin line: from the parent's date (or the edge of the view) along
    // the first row of dots, with a drop from the parent's marker.
    var lineY = gTop + 9, x0 = cur.s, x1 = cur.s;
    if (subs.length) { x0 = Math.min(x0, subs[0].s); x1 = Math.max(x1, subs[subs.length - 1].s); }
    if (before) x0 = a;
    if (after) x1 = b;
    x0 = Math.max(a, x0); x1 = Math.min(b, x1);
    var line = el('span', 'series-line' + (preview ? ' preview' : ''));
    line.style.top = lineY + 'px';
    at(line, x0, x1);
    track.insertBefore(line, track.firstChild);
    // Labels set above the line clear every row of dots.
    var aboveY = Math.max(0, gTop - Math.max(0, ends.length - 1) * GHOST_H - 12);
    // The counts of items outside the view. With the series open they are
    // buttons: zoom to the decade of the nearest such item and open it.
    function moreTag(cls, text, target) {
      if (preview) {
        var t = el('span', cls + ' preview', text);
        t.setAttribute('aria-hidden', 'true');
        return t;
      }
      var btn = el('button', cls + ' go', text);
      btn.type = 'button';
      btn.setAttribute('aria-label', text.replace(/[←→]/g, '').trim() + ' in ' + cur.thread + '. Go to ' + plain(target.title) + ', ' + target.textDate);
      btn.addEventListener('click', function () { goToSub(cur, target); });
      return btn;
    }
    if (after) {
      var more = moreTag('series-more end', after + ' later →', laterAll[0]);
      more.style.top = aboveY + 'px'; // just above the line's end
      at(more, b);
      track.appendChild(more);
    }
    // The thread's name labels the row: just left of where the line starts,
    // or, with no room there (at the edge of the view), just above it.
    var lab = el('span', 'series-label' + (preview ? ' preview' : ''), cur.thread);
    lab.setAttribute('aria-hidden', 'true');
    // Items before the view: the line starts at the left edge, where the
    // name sits too, so the count joins the name.
    if (before) {
      lab.appendChild(moreTag('series-more inline', '← ' + before + ' earlier', earlierAll[before - 1]));
      if (!preview) lab.removeAttribute('aria-hidden'); // it holds a button
    }
    at(lab, x0);
    track.appendChild(lab);
    function fitLabel() {
      var before = ((x0 - a) / (b - a)) * track.clientWidth >= lab.offsetWidth + 12;
      lab.classList.toggle('before', before);
      lab.style.top = (before ? lineY : aboveY) + 'px';
    }
    // Measuring needs the track on the page; a fresh one is added after this.
    if (track.isConnected) fitLabel(); else requestAnimationFrame(fitLabel);
    var pm = track.querySelector('.mk[data-id="' + cur.id + '"]');
    if (pm && cur.s >= a) {
      var drop = el('span', 'series-drop' + (preview ? ' preview' : '')), py = parseFloat(pm.style.top) + 9;
      drop.style.top = lineY + 'px';
      drop.style.height = (py - lineY) + 'px';
      at(drop, cur.s);
      track.insertBefore(drop, track.firstChild);
    }
    return h;
  }

  // Hovering (or tabbing to) a series parent previews its dots. Another
  // open series' dots step aside meanwhile; the open parent needs no preview.
  function previewSeries(it, m) {
    clearPreview();
    var track = m.parentNode, cur = current();
    if (!it.series || !view || !track._lay || $('tl-body').classList.contains('zooming')) return;
    if (isOpen() && cur === it) return;
    track.classList.add('previewing');
    drawSeries(track, it, view.a, view.b, track._lay.top, track._lay.rows, 0, true);
  }
  function clearPreview() {
    $('lanes').querySelectorAll('.preview').forEach(function (n) { n.remove(); });
    $('lanes').querySelectorAll('.previewing').forEach(function (t) { t.classList.remove('previewing'); });
  }

  function showTip(btn, it, meta) {
    var tip = $('tip'), body = $('tl-body');
    $('tip-date').textContent = it.textDate;
    setRich($('tip-title'), it.memoriam ? it.name : it.title);
    $('tip-meta').textContent = meta || ((it.memoriam ? MEMORIAM + ' · ' : '') +
      (it.series ? it.thread + ' · ' + plural(it.series.length, 'more item') + ' · ' : '') + 'Click to find out more');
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
      yrs.appendChild(el('h3', 'foil', String(g.sec.a)));
      yrs.appendChild(el('span', 'sec-to', g.sec.to));
      head.appendChild(yrs);
      head.appendChild(el('span', 'm-decade-title', g.sec.title));
      if (g.sec.sub) head.appendChild(richEl('span', 'm-decade-sub', g.sec.sub));
      head.appendChild(el('span', 'm-decade-count', plural(g.items.length, 'item')));
      box.appendChild(head);
      var ol = el('ol', 'm-items');
      g.items.forEach(function (it) {
        var li = el('li', 'm-item');
        var rail = el('div', 'm-rail');
        rail.setAttribute('aria-hidden', 'true');
        var mark = el('span', 'm ' + (it.end ? 'range' : 'point') + (it.memoriam ? ' memoriam' : ''));
        mark.style.setProperty('--c', it.cat.color);
        rail.appendChild(mark);
        li.appendChild(rail);
        var b = el('button', 'm-btn');
        b.type = 'button';
        b.dataset.id = it.id;
        if (cur && cur.id === it.id) b.setAttribute('aria-current', 'true');
        b.appendChild(el('span', 'm-date', it.textDate));
        b.appendChild(richEl('span', 'm-title', it.memoriam ? it.name : it.title));
        if (it.end) b.appendChild(el('span', 'm-cat', 'Date range'));
        if (it.memoriam) b.appendChild(el('span', 'm-cat m-memoriam', MEMORIAM));
        if (it.series) b.appendChild(el('span', 'm-cat m-series', it.thread + ' · ' + plural(it.series.length, 'more item')));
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
    // Previous and Next run through every milestone, across decades (see step).
    var cur = current(), vis = items;
    var idx = cur ? vis.indexOf(cur) : -1;
    if (!cur) return;
    var mem = cur.memoriam;
    $('detail').classList.toggle('memoriam', mem);
    $('d-eyebrow').hidden = !mem;
    setRich($('d-title'), mem ? cur.name : cur.title);
    $('d-date').textContent = cur.textDate;
    var text = $('d-text');
    text.textContent = '';
    text.hidden = !cur.text.length;
    if (cur.text.length) cur.text.forEach(function (p) { text.appendChild(richEl('p', null, mem ? unwrapItalic(p) : p)); });
    fillMedia($('d-media'), cur);
    fillLinks($('d-links'), cur);
    renderSeries(cur);
    var pos = idx === -1 || mem ? '' : 'Item ' + (idx + 1) + ' of ' + vis.length;
    $('d-pos').textContent = pos;
    $('sheet-pos').textContent = idx === -1 || mem ? '' : (idx + 1) + ' of ' + vis.length;
    $('prev').disabled = idx === 0 || !vis.length;
    $('next').disabled = idx === vis.length - 1 || !vis.length;
  }

  // An item's picture. For a PDF the picture is its first page, and both the
  // picture and a line under it open the PDF in a new tab.
  function fillMedia(fig, it) {
    fig.textContent = '';
    fig.hidden = !it.media;
    if (!it.media) return;
    var img = el('img');
    img.src = it.media;
    img.alt = '';
    img.decoding = 'async';
    if (it.size.length === 2) { img.width = it.size[0]; img.height = it.size[1]; }
    if (!it.pdf) { fig.appendChild(img); return; }
    var a = el('a', 'media-pdf');
    a.href = it.pdf;
    a.target = '_blank';
    a.rel = 'noopener';
    a.tabIndex = -1;
    a.setAttribute('aria-hidden', 'true');
    a.appendChild(img);
    fig.appendChild(a);
    var cap = el('figcaption');
    var link = el('a', 'pdf-link', 'Open the PDF');
    link.href = it.pdf;
    link.target = '_blank';
    link.rel = 'noopener';
    link.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
    link.appendChild(el('span', null, ' \u2197')).setAttribute('aria-hidden', 'true');
    cap.appendChild(link);
    fig.appendChild(cap);
  }

  // An item's web links, each opening in a new tab. A link's text comes from
  // the CSV's Link Text column, else "Read more on wsj.com"; then " ↗".
  function fillLinks(box, it) {
    box.textContent = '';
    box.hidden = !it.links.length;
    it.links.forEach(function (link) {
      var url = link.url;
      // the site's own name: timesmachine.nytimes.com -> nytimes.com
      var host = url.replace(/^https?:\/\//i, '').split('/')[0].split('.').slice(-2).join('.');
      var a = el('a', 'ext-link', link.text || 'Read more on ' + host);
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.appendChild(el('span', 'sr-only', ' (opens in a new tab)'));
      a.appendChild(el('span', null, ' \u2197')).setAttribute('aria-hidden', 'true');
      box.appendChild(a);
    });
  }

  // The parent's series, as a list of collapsed rows; opening one shows its
  // text. One row is open at a time, and its id goes in the address.
  function renderSeries(cur) {
    var box = $('d-series'), list = $('d-series-list');
    box.hidden = !cur.series;
    list.textContent = '';
    if (!cur.series) return;
    $('d-series-name').textContent = cur.thread;
    $('d-series-count').textContent = plural(cur.series.length, 'more item') + ' in this series';
    cur.series.forEach(function (sub) {
      var li = el('li', 's-item');
      li.dataset.sub = sub.id;
      var b = el('button', 's-head');
      b.type = 'button';
      b.id = 'sh-' + sub.id;
      b.setAttribute('aria-controls', 'sb-' + sub.id);
      b.appendChild(el('span', 's-date', sub.textDate));
      b.appendChild(richEl('span', 's-title', sub.title));
      b.appendChild(el('span', 's-chev')).setAttribute('aria-hidden', 'true');
      b.addEventListener('click', function () { openSub(state.sub === sub.id ? null : sub.id, false); });
      b.addEventListener('mouseenter', function () { markSub(sub.id, true); });
      b.addEventListener('mouseleave', function () { markSub(sub.id, false); });
      li.appendChild(b);
      var body = el('div', 's-body');
      body.id = 'sb-' + sub.id;
      if (sub.media) {
        var fig = el('figure', 'media');
        fillMedia(fig, sub);
        fig.querySelector('img').loading = 'lazy';
        body.appendChild(fig);
      }
      if (sub.text.length) sub.text.forEach(function (p) { body.appendChild(richEl('p', null, p)); });
      if (sub.links.length) { var lk = el('div', 'd-links'); fillLinks(lk, sub); body.appendChild(lk); }
      li.appendChild(body);
      list.appendChild(li);
    });
    syncSub();
  }
  // Shows the open row and its dot without redrawing either.
  function syncSub() {
    $('d-series-list').querySelectorAll('.s-item').forEach(function (li) {
      var on = li.dataset.sub === state.sub;
      li.classList.toggle('open', on);
      li.querySelector('.s-head').setAttribute('aria-expanded', on ? 'true' : 'false');
      li.querySelector('.s-body').hidden = !on;
    });
    $('lanes').querySelectorAll('.ghost').forEach(function (g) { g.classList.toggle('open', g.dataset.sub === state.sub); });
  }
  // Open one series row (null closes them). From a dot, also bring the row
  // into view in the panel and move focus to it.
  function openSub(id, fromDot) {
    state.sub = id;
    syncSub();
    setHash();
    if (id && fromDot) {
      var head = $('sh-' + id);
      head.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
      head.focus({ preventScroll: true });
    }
  }
  // Hovering a row lights its dot, and the other way round.
  function markSub(id, on) {
    var g = $('lanes').querySelector('.ghost[data-sub="' + id + '"]');
    if (g) g.classList.toggle('hl', on);
    var li = $('d-series-list').querySelector('.s-item[data-sub="' + id + '"]');
    if (li) li.classList.toggle('hl', on);
  }

  // Steps through every milestone in date order. With a decade open, stepping
  // past its first or last item opens the neighboring decade (with the same
  // sliding zoom as choosing it).
  // From a series count ("5 later →"): zoom to the decade of `sub` and open
  // it in its parent's panel, keeping the page where it is.
  function goToSub(parent, sub) {
    var sec = sectionOf(sub), keep = holdPage();
    if (sec && sec.id !== state.decade) { state.decade = sec.id; renderSections(); }
    select(parent.id, null, sub === parent ? null : sub.id);
    keep();
  }
  function sectionOf(it) {
    var y = it.start.getUTCFullYear();
    return SECTIONS.filter(function (s) { return y >= s.a && y < s.b; })[0] || null;
  }
  function step(delta) {
    var cur = current();
    if (!items.length) return;
    var idx = cur ? items.indexOf(cur) : -1;
    var i = idx === -1 ? 0 : Math.min(items.length - 1, Math.max(0, idx + delta));
    var next = items[i], keep = holdPage();
    if (state.decade !== 'all') {
      var d = decade(), sec = sectionOf(next);
      if (sec && !(next.s >= d.a && next.s < d.b) && sec.id !== state.decade) {
        state.decade = sec.id;
        renderSections();
      }
    }
    select(next.id, isOpen() ? null : document.activeElement);
    keep();
  }

  // Select an item and show it in the item panel (a side panel on wider
  // screens, a full-screen sheet on phones). `opener` gets focus back on close.
  function select(id, opener, subId) {
    state.sel = id;
    state.sub = subId || null;
    if (!isOpen()) openSheet(opener || $('timeline'));
    renderTimeline();
    renderList();
    renderDetail();
    $('detail').scrollTop = 0;
    if (state.sub) $('sh-' + state.sub).scrollIntoView({ block: 'center' });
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
    state.sub = null;
    renderTimeline(); // takes away the series dots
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
    'sheet-close': closeSheet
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
    if (h === state.sel || h === state.decade || (h && h === state.sub)) return;
    if (sectionById[h]) setSection(h);
    else if (itemById[h]) select(h);
    else if (subById[h]) select(subById[h].parent.id, null, h);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      // Esc closes the panel first; pressed again, it zooms back out.
      if ($('detail').classList.contains('open')) closeSheet();
      else if (state.decade !== 'all') setSection('all');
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

  // Phones: swiping the open item sideways goes to the previous or next one,
  // like the buttons. The item follows the finger a little; a short swipe,
  // or one past the first or last item, springs back.
  (function () {
    var box = $('detail'), inner = box.querySelector('.detail-inner'), t = null;
    function slide(x, o, ms) {
      inner.style.transition = ms ? 'transform ' + ms + 'ms var(--ease), opacity ' + ms + 'ms var(--ease)' : 'none';
      inner.style.transform = x ? 'translateX(' + x + 'px)' : '';
      inner.style.opacity = o == null ? '' : o;
    }
    box.addEventListener('touchstart', function (e) {
      t = phone.matches && e.touches.length === 1 && isOpen()
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, side: null, t0: Date.now() } : null;
    }, { passive: true });
    box.addEventListener('touchmove', function (e) {
      if (!t) return;
      var dx = e.touches[0].clientX - t.x, dy = e.touches[0].clientY - t.y;
      // Decide once, after 10px, whether this is a sideways swipe or a scroll.
      if (t.side === null) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        t.side = Math.abs(dx) > Math.abs(dy);
      }
      if (!t.side) return;
      t.dx = dx;
      var stuck = $(dx < 0 ? 'next' : 'prev').disabled;
      slide(dx * (stuck ? 0.15 : 0.5), stuck ? null : 1 - Math.min(0.5, Math.abs(dx) / 600), 0);
    }, { passive: true });
    function end() {
      if (!t || !t.side) { t = null; return; }
      var dx = t.dx, quick = Math.abs(dx) > 30 && Date.now() - t.t0 < 300, dir = dx < 0 ? 1 : -1;
      t = null;
      if ((Math.abs(dx) > 70 || quick) && !$(dir > 0 ? 'next' : 'prev').disabled) {
        step(dir);
        if (calm.matches) { slide(0, null, 0); return; }
        // The new item comes in from the side it lies on.
        slide(dir * 48, 0, 0);
        inner.getBoundingClientRect();
        slide(0, null, 220);
      } else {
        slide(0, null, calm.matches ? 0 : 200);
      }
    }
    box.addEventListener('touchend', end);
    box.addEventListener('touchcancel', end);
  })();
  // Click areas are sized in pixels: redo them when the chart changes width
  // (the window, or the side panel opening beside it).
  if (window.ResizeObserver) new ResizeObserver(function () { if (view) place(view.a, view.b); }).observe($('lanes'));

  if (!items.length) {
    $('status').textContent = 'The timeline data could not be loaded.';
    $('status').classList.remove('sr-only');
    $('detail').hidden = true;
    return;
  }
  // A link to an item opens its panel; a link to a series item opens its
  // parent with that row open.
  if (fromHash && (itemById[fromHash] || subById[fromHash])) openSheet($('timeline'));
  render();
  if (state.sub && isOpen()) $('sh-' + state.sub).scrollIntoView({ block: 'center' });
})();
