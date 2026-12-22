/* FokoMosaic: navigation as a wall of live windows.
   Every laboratory and page is a small window running its own simulation. Windows fall into place,
   subjects are filtered by letting the other windows fall away, and the rest slide to their new places.
   Usage: FokoMosaic.mount(container, {filter}) for an inline wall, FokoMosaic.open(filter) for the overlay. */
(function (root) {
  'use strict';
  const d = document;
  const base = (() => { const s = d.querySelector('script[src*="shared/mosaic.js"]'); return s ? new URL('../', s.src) : new URL('./', location.href); })();
  const href = (p) => new URL(p, base).href;
  const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* subjects: label, colour on paper, glow on night, motif palette */
  const SUBJECTS = {
    living: ['Living systems', '#14945a', '#5be39a', 'ngreen'],
    evolution: ['Evolution', '#6d4ee8', '#a98bff', 'nviolet'],
    dynamics: ['Dynamics', '#1f7fd1', '#6cc4ff', 'nteal'],
    inference: ['Inference', '#c2367f', '#ff7ac0', 'nrust'],
    ml: ['Scientific ML', '#0a8fb3', '#55d6f5', 'nteal'],
    maths: ['Mathematics', '#d98a00', '#ffc24d', 'ngold'],
    authoring: ['Build a model', '#e2482c', '#ff8a6b', 'nrust'],
    teaching: ['Teaching models', '#64748b', '#cbd5e1', 'nmixed'],
    learn: ['Learn', '#c98500', '#ffcc4d', 'ngold'],
    about: ['Research & about', '#b5531f', '#ff9a5c', 'nrust'],
  };
  const GROUP = { 'Living systems': 'living', 'Evolution': 'evolution', 'Stochastic dynamics': 'dynamics', 'Inference': 'inference', 'Scientific ML': 'ml', 'Mathematics': 'maths', 'Model authoring': 'authoring', 'Teaching reductions': 'teaching' };
  const MOTIF = {
    'plants/index.html': 'plant', 'leaf/index.html': 'venation', 'tcells/index.html': 'cells', 'lipids/index.html': 'chains', 'agent.html': 'cells',
    'continuum/advanced.html': 'phylogeny', 'continuum/approaches.html': 'thomas', 'continuum/index.html': 'phyllotaxis', 'evolution.html': 'rossler', 'population-genetics.html': 'galton',
    'ode.html': 'lorenz', 'stochastic.html': 'brownian', 'steady.html': 'bistable', 'bifurcation.html': 'hardex', 'random.html': 'galton',
    'analysis-studio.html': 'network', 'decision-studio.html': 'phylogeny', 'sensitivity.html': 'network', 'optimization.html': 'thomas', 'fitting.html': 'galton', 'statistics.html': 'galton', 'advanced-methods.html': 'brownian',
    'ai-modeling.html': 'network', 'sciml.html': 'eigen', 'ml.html': 'network', 'linear-algebra.html': 'eigen', 'networks.html': 'network', 'symbolic.html': 'eigen',
    'diffusion.html': 'turing', 'fractals.html': 'fern', 'beauty.html': 'fern', 'studio.html': 'phyllotaxis', 'workbench.html': 'lorenz',
    'plant-growth.html': 'plant', 'leaf-physiology.html': 'venation', 'adaptation.html': 'phyllotaxis', 'lipids.html': 'chains', 'tcell.html': 'cells', 'randomness.html': 'brownian', 'branching.html': 'plant',
  };
  /* flagship windows are larger */
  const BIG = new Set(['plants/index.html', 'leaf/index.html', 'continuum/advanced.html', 'ode.html', 'analysis-studio.html', 'studio.html']);
  const WIDE = new Set(['tcells/index.html', 'lipids/index.html', 'decision-studio.html', 'fractals.html']);
  const PAGES = [
    ['Worked lessons', 'learn.html', 'Thirteen lessons with exercises', 'learn', 'phyllotaxis'], ['Scientific Mastery', 'mastery.html', 'The full career programme', 'learn', 'fern'],
    ['Handbook', 'book.html', 'The scientific reference', 'learn', 'venation'], ['Model Atlas', 'examples.html', '554 documented examples', 'learn', 'network'],
    ['Research', 'research.html', 'Projects and preprints', 'about', 'plant'], ['Plant Logic & Trait Design', 'plant-logic.html', 'Research project pointer', 'about', 'phyllotaxis'],
    ['Methods & limitations', 'trust.html', 'What each claim rests on', 'about', 'galton'], ['Dr. Foko', 'cv.html', 'Profile and CVs', 'about', 'eigen'],
    ['Acknowledgements', 'contributors.html', 'People and sources', 'about', 'cells'], ['Contact', 'contact.html', 'Get in touch', 'about', 'brownian'],
  ];

  function entries() {
    const I = root.FokoIntegration, here = location.pathname.replace(/^.*?\/site\//, '');
    const tools = (I && I.tools || []).map(([t, p, desc, g]) => ({ t, p, desc, s: GROUP[g] || 'teaching', m: MOTIF[p] || 'pp' }));
    const pages = PAGES.map(([t, p, desc, s, m]) => ({ t, p, desc, s, m }));
    const ORDER = ['living', 'evolution', 'dynamics', 'authoring', 'inference', 'ml', 'maths', 'learn', 'about', 'teaching'];
    const all = [...tools, ...pages].map((e, i) => ({ e, i })).sort((a, b) => ORDER.indexOf(a.e.s) - ORDER.indexOf(b.e.s) || a.i - b.i).map((x) => x.e);
    all.forEach((e) => { e.here = e.p === here; });
    return all;
  }
  const el = (tag, cls, text) => { const n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function tile(e, i) {
    const S = SUBJECTS[e.s];
    const a = el('a', 'mz-win' + (BIG.has(e.p) ? ' mz-big' : WIDE.has(e.p) ? ' mz-wide' : ''));
    a.href = href(e.p); a.dataset.subject = e.s; a.style.setProperty('--c', S[1]); a.style.setProperty('--g', S[2]);
    a.style.setProperty('--i', i); a.style.setProperty('--r', ((i * 37) % 13 - 6) + 'deg');
    if (e.here) a.setAttribute('aria-current', 'page');
    const bar = el('span', 'mz-bar'); bar.append(el('i'), el('i'), el('i'), el('code', '', e.p.replace(/\/index\.html$/, '/').replace(/\.html$/, '')));
    const view = el('span', 'mz-view'); const cv = el('canvas', 'flow');
    Object.assign(cv.dataset, { system: e.m, palette: S[3], alpha: '.9', calm: '.mz-win' }); cv.setAttribute('aria-hidden', 'true'); view.append(cv);
    const cap = el('span', 'mz-cap'); const tag = el('small', 'mz-tag', S[0]); cap.append(tag, el('b', '', e.t), el('span', 'mz-desc', e.desc || ''));
    const go = el('span', 'mz-go', e.here ? 'You are here' : 'Open'); cap.append(go);
    a.append(bar, view, cap);
    a.addEventListener('pointermove', (ev) => { return; const r = a.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5; a.style.setProperty('--tx', (x * 8).toFixed(2) + 'deg'); a.style.setProperty('--ty', (-y * 8).toFixed(2) + 'deg'); });
    a.addEventListener('pointerleave', () => { a.style.setProperty('--tx', '0deg'); a.style.setProperty('--ty', '0deg'); });
    return a;
  }
  const startFlows = (scope) => { const go = () => scope.querySelectorAll('canvas.flow').forEach((c) => root.FokoFlow && root.FokoFlow.start(c)); if (root.FokoFlow) go(); else { if (!d.querySelector('script[src*="shared/flow.js"]')) { const s = el('script'); s.src = href('shared/flow.js?v=4'); d.head.append(s); } let n = 0; const iv = setInterval(() => { if (root.FokoFlow || ++n > 60) { clearInterval(iv); if (root.FokoFlow) go(); } }, 100); } };

  /* filtering: windows that leave fall away, the rest slide (FLIP) to their new place */
  function filterWall(wall, key, q) {
    const wins = [...wall.querySelectorAll('.mz-win')];
    const first = new Map(wins.map((w) => [w, w.getBoundingClientRect()]));
    const match = (w) => (key === 'all' || w.dataset.subject === key) && (!q || w.textContent.toLowerCase().includes(q));
    const leaving = wins.filter((w) => !w.hidden && !match(w)), coming = wins.filter((w) => w.hidden && match(w));
    leaving.forEach((w) => { w.classList.add('mz-fall-out'); });
    const settle = () => {
      leaving.forEach((w) => { w.hidden = true; w.classList.remove('mz-fall-out'); });
      coming.forEach((w, k) => { w.hidden = false; w.style.setProperty('--i', k); w.classList.remove('mz-in'); void w.offsetWidth; w.classList.add('mz-in'); });
      wins.filter((w) => !w.hidden && !coming.includes(w)).forEach((w) => {
        const a = first.get(w), b = w.getBoundingClientRect(); const dx = a.left - b.left, dy = a.top - b.top;
        if (!dx && !dy) return; w.style.transition = 'none'; w.style.translate = `${dx}px ${dy}px`; void w.offsetWidth;
        w.style.transition = ''; w.style.translate = '0 0';
      });
      root.dispatchEvent(new Event('resize'));
      const n = wins.filter((w) => !w.hidden).length; const c = wall.parentElement.querySelector('.mz-count'); if (c) c.textContent = n + (n === 1 ? ' window' : ' windows');
    };
    if (reduce || !leaving.length) settle(); else setTimeout(settle, 160);
  }

  function build(opts = {}) {
    const box = el('div', 'mz');
    const head = el('div', 'mz-head');
    const chips = el('div', 'mz-chips'); chips.setAttribute('role', 'toolbar'); chips.setAttribute('aria-label', 'Filter by subject');
    const keys = ['all', 'living', 'evolution', 'dynamics', 'inference', 'ml', 'maths', 'authoring', 'teaching', 'learn', 'about'];
    let key = opts.filter || 'all', q = '';
    const search = el('input', 'mz-search'); search.type = 'search'; search.placeholder = 'Find a laboratory…'; search.setAttribute('aria-label', 'Find a laboratory');
    keys.forEach((k) => {
      const b = el('button', 'mz-chip', k === 'all' ? 'Everything' : SUBJECTS[k][0]); b.type = 'button'; b.dataset.k = k;
      if (k !== 'all') { b.style.setProperty('--c', SUBJECTS[k][1]); b.style.setProperty('--g', SUBJECTS[k][2]); }
      b.setAttribute('aria-pressed', String(k === key));
      b.onclick = () => { key = k; chips.querySelectorAll('.mz-chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); filterWall(wall, key, q); };
      chips.append(b);
    });
    head.append(search, chips, el('span', 'mz-count'));
    const wall = el('div', 'mz-wall');
    entries().forEach((e, i) => wall.append(tile(e, i)));
    let st; search.oninput = () => { clearTimeout(st); st = setTimeout(() => { q = search.value.trim().toLowerCase(); filterWall(wall, key, q); }, 160); };
    box.append(head, wall);
    box.drop = () => {
      [...wall.children].forEach((w) => { w.hidden = !((key === 'all' || w.dataset.subject === key)); });
      let k = 0; [...wall.children].forEach((w) => { if (!w.hidden) { w.style.setProperty('--i', k++); w.classList.remove('mz-in'); void w.offsetWidth; w.classList.add('mz-in'); } });
      const c = box.querySelector('.mz-count'); if (c) c.textContent = k + ' windows';
      startFlows(wall);
    };
    box.search = search;
    return box;
  }

  function mount(container, opts) { const m = build(opts); container.append(m); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); m.drop(); } }, { rootMargin: '0px 0px -10% 0px' }); io.observe(m); return m; }

  let overlay;
  function open(filter) {
    if (!overlay) {
      overlay = el('div', 'mz-overlay'); overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true'); overlay.setAttribute('aria-label', 'All laboratories and pages');
      const top = el('div', 'mz-otop'); const h = el('b', '', 'Where to?'); const x = el('button', 'mz-close', 'Close'); x.type = 'button'; x.onclick = close;
      top.append(h, el('span', 'mz-hint', 'Esc to close · type to search'), x);
      overlay.append(top); overlay.mz = build({ filter }); overlay.append(overlay.mz); d.body.append(overlay);
      overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    }
    if (filter) { const b = overlay.querySelector(`.mz-chip[data-k="${filter}"]`); overlay.querySelectorAll('.mz-chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }
    overlay.hidden = false; d.documentElement.classList.add('mz-locked');
    requestAnimationFrame(() => { overlay.classList.add('mz-open'); if (filter && filter !== 'all') { const wall = overlay.querySelector('.mz-wall'); [...wall.children].forEach((w) => { w.hidden = w.dataset.subject !== filter; }); } overlay.mz.drop(); if (filter && filter !== 'all') { const wall = overlay.querySelector('.mz-wall'); let k = 0; [...wall.children].forEach((w) => { w.hidden = w.dataset.subject !== filter; if (!w.hidden) { w.style.setProperty('--i', k++); w.classList.remove('mz-in'); void w.offsetWidth; w.classList.add('mz-in'); } }); } overlay.mz.search.focus({ preventScroll: true }); });
  }
  function close() { if (!overlay) return; overlay.classList.remove('mz-open'); d.documentElement.classList.remove('mz-locked'); setTimeout(() => { overlay.hidden = true; }, 260); }
  d.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); open(); } }, true);

  root.FokoMosaic = { open, close, mount, SUBJECTS };
})(window);
