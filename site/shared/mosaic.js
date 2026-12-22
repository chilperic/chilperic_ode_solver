/* FokoMosaic: the seed map, Codyledon's navigation.
   Ten subjects along a stem; the chosen one opens as one live picture and a short list; typing searches all.
   Usage: FokoMosaic.mount(container, {filter}) inline, FokoMosaic.open(filter) for the overlay. */
(function (root) {
  'use strict';
  const d = document;
  const base = (() => { const s = d.querySelector('script[src*="shared/mosaic.js"]'); return s ? new URL('../', s.src) : new URL('./', location.href); })();
  const href = (p) => new URL(p, base).href;
  const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* subjects: label, colour on paper, glow on night, motif palette */
  const SUBJECTS = {
    living: ['Living systems', '#14945a', '#5be39a', 'ngreen'],
    water: ['Plant water & energy', '#1f8a8a', '#6fe0d6', 'nteal'],
    metabolism: ['Metabolism & enzymes', '#c27a00', '#ffc24d', 'ngold'],
    control: ['Control', '#c2367f', '#ff7ac0', 'nrust'],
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
  const PAGES = [
    ['Worked lessons', 'learn.html', 'Thirteen lessons with exercises', 'learn', 'phyllotaxis'], ['Scientific Mastery', 'mastery.html', 'The full career programme', 'learn', 'fern'],
    ['Handbook', 'book.html', 'The scientific reference', 'learn', 'venation'], ['Model Atlas', 'examples.html', '554 documented examples', 'learn', 'network'],
    ['Ask a model', 'ask.html', 'One model, many questions: simulate, steady states, sensitivity, Python', 'authoring', 'phyllotaxis'],
    ['Leaf energy balance', 'ask.html#model=leaf-energy&q=simulate', 'Radiation, convection, long-wave and transpiration set leaf temperature', 'water', 'venation'],
    ['Stomata after a dry-air step', 'ask.html#model=stomata-vpd&q=simulate', 'Medlyn optimum with a lagging response: the water cost of slowness', 'water', 'venation'],
    ['Enzyme with product inhibition', 'ask.html#model=mm-product&q=sensitivity', 'Michaelis–Menten kinetics slowed by its own product', 'metabolism', 'chains'],
    ['Bistable autocatalysis', 'ask.html#model=schlogl&q=steady', 'Two stable states and the threshold between them', 'metabolism', 'bistable'],
    ['Substrate channelling', 'ask.html#model=channel&q=simulate', 'Direct hand-over between two enzymes against loss to the bulk', 'metabolism', 'chains'],
    ['Integral feedback', 'ask.html#model=integral-feedback&q=simulate', 'Why homeostasis returns exactly to its set point', 'control', 'hardex'],
    ['Research', 'research.html', 'Projects and preprints', 'about', 'plant'], ['Plant Logic & Trait Design', 'plant-logic.html', 'Research project pointer', 'about', 'phyllotaxis'],
    ['Methods & limitations', 'trust.html', 'What each claim rests on', 'about', 'galton'], ['Dr. Foko', 'cv.html', 'Profile and CVs', 'about', 'eigen'],
    ['Acknowledgements', 'contributors.html', 'People and sources', 'about', 'cells'], ['Contact', 'contact.html', 'Get in touch', 'about', 'brownian'],
  ];

  function entries() {
    const I = root.FokoIntegration, here = location.pathname.replace(/^.*?\/site\//, '');
    const tools = (I && I.tools || []).map(([t, p, desc, g]) => ({ t, p, desc, s: GROUP[g] || 'teaching', m: MOTIF[p] || 'pp' }));
    const pages = PAGES.map(([t, p, desc, s, m]) => ({ t, p, desc, s, m }));
  const ORDER = ['living', 'water', 'metabolism', 'evolution', 'dynamics', 'control', 'authoring', 'inference', 'ml', 'maths', 'learn', 'about', 'teaching'];
    const all = [...tools, ...pages].map((e, i) => ({ e, i })).sort((a, b) => ORDER.indexOf(a.e.s) - ORDER.indexOf(b.e.s) || a.i - b.i).map((x) => x.e);
    all.forEach((e) => { e.here = e.p === here; });
    return all;
  }
  const el = (tag, cls, text) => { const n = d.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  const HERO = { water: 'venation', metabolism: 'chains', control: 'hardex', living: 'phyllotaxis', evolution: 'phylogeny', dynamics: 'lorenz', authoring: 'fern', inference: 'galton', ml: 'network', maths: 'eigen', learn: 'venation', about: 'turing', teaching: 'brownian' };
  /* one line per subject, shown beside it in the map */
  const ABOUT = {
    living: 'Plants, leaves, cells and metabolism as working models.',
    water: 'Leaf temperature, stomata and the water a leaf spends for its carbon.',
    metabolism: 'Enzyme kinetics, switches and channelling, with their steady states.',
    control: 'Feedback, set points and the control a cell or a plant can afford.',
    evolution: 'Populations, selection and the paths evolution can take.',
    dynamics: 'Equations in time: noise, steady states, bifurcations.',
    authoring: 'Write your own model, run it and export it.',
    inference: 'Fit models to data and see what the data can tell.',
    ml: 'Learning from data, side by side with mechanisms.',
    maths: 'Linear algebra, networks, symbols and patterns.',
    learn: 'Lessons, the handbook and 554 worked examples.',
    about: 'The research, the methods behind each claim, the people.',
    teaching: 'Small reductions of big models, made for teaching.',
  };
  const ORDER = ['living', 'water', 'metabolism', 'evolution', 'dynamics', 'control', 'authoring', 'inference', 'ml', 'maths', 'learn', 'about', 'teaching'];
  const startFlows = (scope) => { const go = () => scope.querySelectorAll('canvas.flow').forEach((c) => root.FokoFlow && root.FokoFlow.start(c)); if (root.FokoFlow) go(); else { if (!d.querySelector('script[src*="shared/flow.js"]')) { const s = el('script'); s.src = href('shared/flow.js?v=4'); d.head.append(s); } let n = 0; const iv = setInterval(() => { if (root.FokoFlow || ++n > 60) { clearInterval(iv); if (root.FokoFlow) go(); } }, 100); } };

  /* The seed map: subjects grow along a stem on the left (ten choices, nothing else);
     the chosen subject opens on the right as one picture and a short, readable list.
     Typing searches everything and lists the matches instead. */
  function build(opts = {}) {
    const all = entries();
    const by = {}; ORDER.forEach((k) => { by[k] = all.filter((e) => e.s === k); });
    let key = opts.filter && opts.filter !== 'all' ? opts.filter : (all.find((e) => e.here) || {}).s || 'living';
    const box = el('div', 'sg mz'); box.setAttribute('data-atlas-keep', '');
    const head = el('div', 'sg-head');
    const search = el('input', 'sg-search'); search.type = 'search'; search.placeholder = 'Search all ' + all.length + ' laboratories and pages…'; search.setAttribute('aria-label', 'Search laboratories and pages');
    head.append(search);
    const body = el('div', 'sg-body');
    const stem = el('ol', 'sg-stem'); stem.setAttribute('aria-label', 'Subjects');
    ORDER.forEach((k) => {
      const S = SUBJECTS[k]; const li = el('li'); const b = el('button', 'sg-node'); b.type = 'button'; b.dataset.k = k;
      b.style.setProperty('--c', S[1]); b.style.setProperty('--g', S[2]);
      b.append(el('i', 'sg-dot'), el('span', 'sg-name', S[0]), el('small', 'sg-n', String(by[k].length)));
      b.onclick = () => { search.value = ''; select(k, true); };
      li.append(b); stem.append(li);
    });
    stem.addEventListener('keydown', (ev) => {
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return; ev.preventDefault();
      const i = ORDER.indexOf(key) + (ev.key === 'ArrowDown' ? 1 : -1); const k = ORDER[(i + ORDER.length) % ORDER.length];
      select(k, true); stem.querySelector(`[data-k="${k}"]`).focus();
    });
    const panel = el('div', 'sg-panel'); panel.setAttribute('aria-live', 'polite');
    body.append(stem, panel); box.append(head, body);

    function row(e, tagged) {
      const S = SUBJECTS[e.s]; const a = el('a', 'sg-row'); a.href = href(e.p); a.style.setProperty('--c', S[1]); a.style.setProperty('--g', S[2]);
      if (e.here) a.setAttribute('aria-current', 'page');
      const txt = el('span', 'sg-txt'); if (tagged) txt.append(el('small', 'sg-tag', S[0])); txt.append(el('b', '', e.t), el('span', 'sg-desc', e.desc || ''));
      a.append(el('i', 'sg-bud'), txt, el('span', 'sg-go', e.here ? 'here' : '→'));
      return a;
    }
    function paint(fill) { panel.classList.remove('sg-in'); panel.replaceChildren(...fill); void panel.offsetWidth; panel.classList.add('sg-in'); startFlows(panel); }
    function select(k, user) {
      key = k; stem.querySelectorAll('.sg-node').forEach((b) => b.setAttribute('aria-current', String(b.dataset.k === k)));
      const S = SUBJECTS[k], list = by[k];
      box.style.setProperty('--c', S[1]); box.style.setProperty('--g', S[2]);
      const hero = el('div', 'sg-hero'); const cv = el('canvas', 'flow'); Object.assign(cv.dataset, { system: HERO[k] || (list[0] || {}).m || 'pp', palette: S[3], alpha: '.85', calm: '.sg-hero' }); cv.setAttribute('aria-hidden', 'true');
      const ht = el('div', 'sg-htxt'); ht.append(el('small', 'sg-kicker', list.length + (list.length === 1 ? ' place' : ' places')), el('h3', '', S[0]), el('p', '', ABOUT[k] || ''));
      hero.append(cv, ht);
      const ul = el('div', 'sg-list'); list.forEach((e) => ul.append(row(e)));
      paint([hero, ul]);
    }
    function find(q) {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hits = all.filter((e) => { const t = (e.t + ' ' + e.desc + ' ' + SUBJECTS[e.s][0]).toLowerCase(); return words.every((w) => t.includes(w)); });
      stem.querySelectorAll('.sg-node').forEach((b) => b.setAttribute('aria-current', 'false'));
      const h = el('div', 'sg-found'); h.append(el('small', 'sg-kicker', hits.length ? hits.length + ' found' : 'Nothing found'), el('h3', '', '“' + q + '”'));
      const ul = el('div', 'sg-list'); hits.slice(0, 24).forEach((e) => ul.append(row(e, true)));
      paint([h, ul]);
    }
    let st; search.oninput = () => { clearTimeout(st); st = setTimeout(() => { const q = search.value.trim(); if (q) find(q); else select(key); }, 140); };
    search.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { const a = panel.querySelector('.sg-row'); if (a) a.click(); } });
    box.drop = () => select(key);
    box.select = (k) => { search.value = ''; select(k && k !== 'all' ? k : key); };
    box.search = search;
    return box;
  }

  function mount(container, opts) { const m = build(opts); container.append(m); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); m.drop(); } }, { rootMargin: '0px 0px -10% 0px' }); io.observe(m); return m; }

  let overlay;
  function open(filter) {
    if (!overlay) {
      overlay = el('div', 'mz-overlay'); overlay.setAttribute('role', 'dialog'); overlay.setAttribute('aria-modal', 'true'); overlay.setAttribute('aria-label', 'All laboratories and pages');
      const top = el('div', 'mz-otop'); const h = el('b', '', 'Where to?'); const x = el('button', 'mz-close', 'Close'); x.type = 'button'; x.onclick = close;
      top.append(h, el('span', 'mz-hint', 'Esc to close · ↑ ↓ to move between subjects · type to search'), x);
      overlay.append(top); overlay.mz = build({ filter }); overlay.append(overlay.mz); d.body.append(overlay);
      overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    }
    overlay.hidden = false; d.documentElement.classList.add('mz-locked');
    requestAnimationFrame(() => { overlay.classList.add('mz-open'); overlay.mz.select(filter); overlay.mz.search.focus({ preventScroll: true }); });
  }
  function close() { if (!overlay) return; overlay.classList.remove('mz-open'); d.documentElement.classList.remove('mz-locked'); setTimeout(() => { overlay.hidden = true; }, 260); }
  d.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); open(); } }, true);

  root.FokoMosaic = { open, close, mount, SUBJECTS };
})(window);
