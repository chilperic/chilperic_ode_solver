/* Fokosome Atlas page architecture (Dec 2026). Runs after the integration shell, which still
   provides search, the lab switcher and the profile dialogs; this file replaces how pages
   are framed: a left spine, a plate at the top of every page, and a studio for every lab.
   No scientific code, input or output is changed; lab controls are moved, not rebuilt. */
(function (root) {
  'use strict';
  const d = root.document;
  if (!d || d.documentElement.classList.contains('atlas')) return;
  const me = [...d.scripts].find((s) => /shared\/atlas\.js/.test(s.src));
  if (!me) return;
  const base = new URL('../', me.src);
  const href = (p) => new URL(p, base).href;
  const path = decodeURIComponent(location.pathname).slice(base.pathname.length) || 'index.html';
  const el = (t, c, x) => { const n = d.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };

  const NAV = [
    ['model', 'Model', '#1c6672', [
      ['Living systems', [['Plants', 'plants/index.html'], ['Leaf physiology', 'leaf/index.html'], ['T cells', 'tcells/index.html'], ['Fatty acids & lipids', 'lipids/index.html'], ['Agents', 'agent.html'], ['All living systems', 'living.html']]],
      ['Evolution', [['C3–C4 continuum', 'continuum/advanced.html'], ['Fitness landscapes', 'evolution.html'], ['Population genetics', 'population-genetics.html'], ['Evolution & search', 'continuum/approaches.html'], ['Evolution overview', 'evolution-hub.html']]],
      ['Dynamics', [['ODEs', 'ode.html'], ['Randomness', 'random.html'], ['Reaction networks', 'stochastic.html'], ['Equilibria', 'steady.html'], ['Bifurcations', 'bifurcation.html']]],
      ['Build', [['Model Studio', 'studio.html'], ['Workbench', 'workbench.html'], ['Model Atlas', 'examples.html'], ['All laboratories', 'labs.html']]],
    ]],
    ['analyze', 'Analyze', '#6a5a9a', [
      ['', [['Data & statistics', 'analysis-studio.html'], ['Evolution & optimization', 'decision-studio.html'], ['Statistical workbench', 'statistics.html'], ['Curve fitting', 'fitting.html'], ['Sensitivity', 'sensitivity.html'], ['Optimization', 'optimization.html'], ['Saved runs', 'saved-experiments.html']]],
    ]],
    ['learn', 'Learn', '#c98e26', [
      ['', [['Worked lessons', 'learn.html'], ['Scientific Mastery', 'book.html'], ['Guided project', 'workspace.html?new=1'], ['Programme', 'programme.html'], ['Handbook', 'docs.html']]],
    ]],
    ['about', 'About', '#a85c35', [
      ['', [['Profile & CVs', 'cv.html'], ['Research projects', 'research.html'], ['Plant Logic & Trait Design', 'plant-logic.html'], ['Acknowledgements', 'contributors.html'], ['Contact', 'contact.html'], ['Methods & evidence', 'trust.html'], ['Platform & source', 'integration-notes.html']]],
    ]],
  ];
  const inNav = (a) => NAV.find((x) => x[3].some((g) => g[1].some((l) => l[1].split('?')[0] === a)));
  const area = path === 'index.html' ? 'home' : (inNav(path) || [d.body.dataset.fokoArea || 'model'])[0];
  d.body.dataset.atlasArea = area;
  /* one colour per subject: [accent on paper, glow on night] */
  const SUBJECT = [
    [/^(plants|leaf)\//, 'plant', '#14945a', '#5be39a'], [/^tcells\//, 'immune', '#e2482c', '#ff8a6b'],
    [/^lipids\//, 'metabolism', '#d98a00', '#ffc24d'], [/^agent/, 'agents', '#c2367f', '#ff7ac0'],
    [/^(living|labs)/, 'living', '#0b9488', '#4fe0cf'], [/^(continuum|evolution|population-genetics)/, 'evolution', '#6d4ee8', '#a98bff'],
    [/^ode/, 'dynamics', '#1f7fd1', '#6cc4ff'], [/^(random|stochastic)/, 'chance', '#3f55e0', '#8fa0ff'],
    [/^(steady|bifurcation)/, 'equilibria', '#d1294f', '#ff7491'], [/^(reaction|network|crn)/, 'networks', '#0a8fb3', '#55d6f5'],
    [/^(analysis-studio|statistics|fitting|sensitivity|optimization)/, 'inference', '#7a49e0', '#b796ff'],
    [/^decision/, 'decision', '#b5531f', '#ff9a5c'],
    [/^(learn|lesson|book|programme|docs|mastery|guided|handbook)/, 'learning', '#c98500', '#ffcc4d'],
    [/^(research|plant-logic)/, 'research', '#14945a', '#5be39a'],
  ];
  const subj = SUBJECT.find(([re]) => re.test(path));
  if (subj) { d.body.dataset.subject = subj[1]; d.body.style.setProperty('--at-accent', subj[2]); d.body.style.setProperty('--at-glow', subj[3]); }

  /* motif: each page draws from its own subject (shared/flow.js) */
  const MOTIF = {
    'ode.html': ['lorenz', 'teal'], 'stochastic.html': ['brownian', 'violet'], 'steady.html': ['bistable', 'teal'], 'bifurcation.html': ['bistable', 'rust'],
    'random.html': ['galton', 'violet'], 'randomness.html': ['galton', 'gold'], 'agent.html': ['cells', 'green'], 'population-genetics.html': ['galton', 'green'],
    'evolution.html': ['phylogeny', 'violet'], 'adaptation.html': ['phyllotaxis', 'green'], 'branching.html': ['plant', 'green'], 'diffusion.html': ['turing', 'teal'],
    'fractals.html': ['fern', 'green'], 'beauty.html': ['fern', 'gold'], 'leaf-physiology.html': ['venation', 'green'], 'leaf/index.html': ['venation', 'green'],
    'plants/index.html': ['plant', 'green'], 'plant-growth.html': ['plant', 'green'], 'tcells/index.html': ['cells', 'violet'], 'tcell.html': ['cells', 'violet'],
    'lipids/index.html': ['chains', 'rust'], 'lipids.html': ['chains', 'rust'], 'networks.html': ['network', 'teal'], 'linear-algebra.html': ['eigen', 'teal'],
    'symbolic.html': ['eigen', 'gold'], 'ml.html': ['network', 'violet'], 'sciml.html': ['network', 'gold'], 'ai-modeling.html': ['network', 'mixed'],
    'statistics.html': ['galton', 'teal'], 'analysis-studio.html': ['galton', 'mixed'], 'fitting.html': ['galton', 'rust'], 'sensitivity.html': ['network', 'rust'],
    'optimization.html': ['thomas', 'gold'], 'decision-studio.html': ['phylogeny', 'gold'], 'studio.html': ['pp', 'teal'], 'workbench.html': ['rossler', 'teal'],
    'model.html': ['thomas', 'teal'], 'advanced-methods.html': ['chains', 'gold'], 'continuum/advanced.html': ['phylogeny', 'green'], 'continuum/approaches.html': ['phylogeny', 'gold'],
    'continuum/index.html': ['venation', 'gold'], 'workspace.html': ['rossler', 'gold'],
    'learn.html': ['fern', 'green'], 'book.html': ['phyllotaxis', 'gold'], 'book-observations.html': ['galton', 'teal'], 'programme.html': ['plant', 'green'],
    'docs.html': ['network', 'teal'], 'tutorial.html': ['chains', 'teal'], 'practice.html': ['eigen', 'gold'], 'trust.html': ['galton', 'rust'], 'publication.html': ['venation', 'gold'],
    'identity.html': ['phyllotaxis', 'mixed'], 'integration-notes.html': ['network', 'mixed'], 'examples.html': ['phylogeny', 'teal'], 'experiments.html': ['cells', 'teal'],
    'library.html': ['chains', 'rust'], 'saved-experiments.html': ['brownian', 'teal'], 'verify.html': ['eigen', 'teal'], 'contact.html': ['network', 'green'],
    'contributors.html': ['phylogeny', 'green'], 'cv.html': ['fern', 'teal'], 'research.html': ['venation', 'green'], 'analysis.html': ['galton', 'violet'],
    'labs.html': ['network', 'teal'], 'living.html': ['cells', 'green'], 'recovery.html': ['brownian', 'gold'], 'research/index.html': ['venation', 'teal'],
    'research/photosynthesis.html': ['venation', 'green'], 'research/fatty-acid-metabolism.html': ['chains', 'rust'], 'research/tcell-proliferation.html': ['cells', 'violet'],
    'research/software.html': ['network', 'teal'], 'evolution-hub.html': ['phylogeny', 'violet'],
  };
  const motif = (host) => {
    if (host.querySelector('canvas.flow')) return;
    const [sys, pal] = MOTIF[path] || ['network', 'teal'];
    const cv = el('canvas', 'flow'); cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.dataset, { system: sys, palette: 'n' + pal, alpha: '.55', x: '.62', scale: '1' });
    host.prepend(cv);
  };

  /* ── spine ── */
  /* ── top bar: no list navigation; every destination opens as a wall of live windows (shared/mosaic.js) ── */
  function spine() {
    const s = el('nav', 'at-spine at-top'); s.setAttribute('aria-label', 'Fokosome');
    const brand = el('a', 'at-brand'); brand.href = href('index.html');
    const img = el('img'); img.src = href('assets/brand/fokosome-word.svg?v=81.0.0'); img.alt = 'Fokosome'; brand.append(img);
    const open = (k) => () => { if (root.FokoMosaic) root.FokoMosaic.open(k); };
    const labs = el('button', 'at-labs'); labs.type = 'button'; labs.setAttribute('aria-haspopup', 'dialog');
    const ic = el('span', 'at-labs-ic'); for (let i = 0; i < 9; i++) ic.append(el('i')); labs.append(ic, el('span', '', 'Laboratories')); labs.onclick = open('all');
    const quick = el('div', 'at-quick');
    [['living', 'Living systems', '#5be39a'], ['evolution', 'Evolution', '#a98bff'], ['dynamics', 'Dynamics', '#6cc4ff'], ['inference', 'Inference', '#ff7ac0'], ['learn', 'Learn', '#ffcc4d'], ['about', 'About', '#ff9a5c']]
      .forEach(([k, t, c]) => { const b = el('button', 'at-q', t); b.type = 'button'; b.style.setProperty('--g', c); b.onclick = open(k); quick.append(b); });
    const here = el('span', 'at-here'); const tool = (root.FokoIntegration && root.FokoIntegration.tools || []).find((t) => t[1] === path);
    const title = tool ? tool[0] : (d.querySelector('h1') || {}).textContent || '';
    if (path !== 'index.html' && title) { here.append(el('small', '', 'You are in'), el('b', '', title.trim().slice(0, 42))); here.onclick = open(d.body.dataset.subject && ({ plant: 'living', immune: 'living', metabolism: 'living', agents: 'living', living: 'living', evolution: 'evolution', dynamics: 'dynamics', chance: 'dynamics', equilibria: 'dynamics', networks: 'maths', inference: 'inference', decision: 'inference', learning: 'learn', research: 'about' })[d.body.dataset.subject] || 'all'); here.tabIndex = 0; here.setAttribute('role', 'button'); }
    const find = el('button', 'at-find'); find.type = 'button'; find.append(el('span', '', 'Find'), el('kbd', '', 'Ctrl K')); find.onclick = open('all');
    const saved = el('a', 'at-saved', 'Saved runs'); saved.href = href('saved-experiments.html');
    const prof = el('button', 'at-prof'); prof.type = 'button'; prof.title = 'Dr. Foko · profile & CVs'; const ph = el('img'); ph.src = href('assets/profile-chilperic.webp'); ph.alt = 'Dr. Foko: profile and CVs';
    prof.append(ph); prof.onclick = () => d.querySelector('.foko-profile-trigger')?.click();
    s.append(brand, labs, quick, here, el('span', 'at-flex'), find, saved, prof);
    d.body.prepend(s);
    if (!d.querySelector('link[href*="shared/mosaic.css"]')) { const l = el('link'); l.rel = 'stylesheet'; l.href = href('shared/mosaic.css?v=6'); d.head.append(l); }
    if (!d.querySelector('script[src*="shared/mosaic.js"]')) { const sc = el('script'); sc.src = href('shared/mosaic.js?v=6'); d.head.append(sc); }
  }


  const visible = (n) => n && n.offsetParent !== null;
  const plateNo = () => ({ home: 'Fokosome', model: 'Model', analyze: 'Analyze', learn: 'Learn', about: 'About' })[area];

  /* ── plate for runtime pages: move the existing title, kicker and lead into a new plate ── */
  function pagePlate(tool) {
    const main = d.querySelector('main') || d.body;
    if (tool && /^(symbolic|sciml)$/.test(d.body.dataset.lab || '')) {
      /* a laboratory with its own layout: title and lead come from the registry, on every screen size */
      const plate = el('section', 'at-plate');
      plate.append(el('p', 'at-plate-no', plateNo()), el('h1', '', tool[0]), el('p', 'at-plate-lead', tool[2]));
      main.querySelectorAll('h1').forEach((n) => { const h = el('h2', n.className, n.textContent); if (n.id) h.id = n.id; n.replaceWith(h); });
      main.before(plate); motif(plate); return;
    }
    const h1 = [...main.querySelectorAll('h1')].find((n) => visible(n) && !n.closest('[data-atlas-keep]')); if (!h1) return;
    const old = h1.parentElement;
    const plate = el('section', 'at-plate');
    const prev = h1.previousElementSibling, next = h1.nextElementSibling;
    const kick = prev && /^(P|SPAN|DIV|SMALL)$/.test(prev.tagName) && prev.textContent.trim().length < 90 && !prev.querySelector('input,button,select,img') ? prev : null;
    if (kick) { kick.classList.add('at-plate-no'); plate.append(kick); } else plate.append(el('p', 'at-plate-no', plateNo()));
    plate.append(h1);
    if (next && next.tagName === 'P' && next.textContent.trim().length < 420 && !next.querySelector('input,button,select')) { next.classList.add('at-plate-lead'); plate.append(next); }
    main.before(plate);
    if (old && old !== main && !old.id && !old.textContent.trim() && !old.querySelector('img,svg,canvas,input,button,select,a')) old.hidden = true;
    motif(plate);
  }

  /* ── studio for laboratories ── */
  function studio(tool) {
    const plate = el('section', 'at-plate');
    const grp = tool ? ({ 'Stochastic dynamics': 'Dynamics', 'Teaching reductions': 'Teaching model' }[tool[3]] || tool[3]) : 'Laboratory';
    plate.append(el('p', 'at-plate-no', grp + ' · laboratory'));
    let h1 = d.querySelector('.u-heading h1') || [...d.querySelectorAll('main h1,#fl-main h1')].find(visible);
    if (!h1) h1 = el('h1', '', tool ? tool[0] : d.title.split('·')[0].trim());
    plate.append(h1);
    if (tool) plate.append(el('p', 'at-plate-lead', tool[2]));
    const bar = el('div', 'at-studio-bar');
    const params = el('button', 'at-btn', 'Parameters'); params.type = 'button';
    const runB = el('button', 'at-btn primary', 'Run'); runB.type = 'button';
    runB.onclick = () => { const r = d.querySelector('.fl-primary-run') || d.querySelector('.fl-command .primary'); if (r) r.click(); };
    const status = el('span', 'at-status', 'Ready'); status.setAttribute('aria-hidden', 'true');
    bar.append(runB, params, status); plate.append(bar);
    const links = d.querySelector('.u-crosslinks'); if (links) { links.classList.add('at-links'); bar.after(links); }
    const uh = d.querySelector('.u-heading'); if (uh) uh.remove();
    const ctx = d.querySelector('.foko-context');
    (d.querySelector('main') || d.body).before(plate);
    if (ctx && plate.parentElement !== ctx.parentElement) ctx.after(plate);
    motif(plate);

    const controls = ['#foko-model-inputs', '.experiment-dock', '.u-parameters', '.work-panel.controls', '.as-inspector'].map((s) => d.querySelector(s)).find(Boolean);
    if (controls) {
      const drawer = el('aside', 'at-drawer'); drawer.id = 'atlasDrawer'; drawer.setAttribute('aria-label', 'Parameters');
      const head = el('div', 'at-drawer-head'); const t = el('div'); t.append(el('b', '', 'Parameters'), el('small', '', 'Changes apply on the next Run'));
      const close = el('button', 'at-btn', 'Hide'); close.type = 'button'; head.append(t, close);
      const body = el('div', 'at-drawer-body'); const cmd = d.querySelector('.u-commandbar'); if (cmd) body.append(cmd); body.append(controls); drawer.append(head, body); d.body.append(drawer);
      const set = (open) => { drawer.hidden = !open; d.body.classList.toggle('at-drawer-open', open); params.setAttribute('aria-expanded', String(open)); params.textContent = open ? 'Hide parameters' : 'Parameters'; setTimeout(() => root.dispatchEvent(new Event('resize')), 280); };
      set(root.innerWidth >= 1280);
      params.onclick = () => set(drawer.hidden); close.onclick = () => set(false);
      d.addEventListener('click', (e) => { const b = e.target.closest('.fl-command button'); if (b && /^Inputs$/.test(b.textContent.trim())) { e.preventDefault(); e.stopImmediatePropagation(); set(true); } }, true);
    } else params.hidden = true;
    const mirror = () => { const s = d.querySelector('.fl-command-status'); if (s) { status.textContent = d.body.classList.contains('foko-service-offline') ? 'Simulation service offline' : s.textContent.trim() || 'Ready'; return true; } return false; };
    if (!mirror()) { let n = 0; const iv = setInterval(() => { if (mirror() || ++n > 40) { clearInterval(iv); const s = d.querySelector('.fl-command-status'); if (s) new MutationObserver(mirror).observe(s, { childList: true, characterData: true, subtree: true }); } }, 150); }
    else new MutationObserver(mirror).observe(d.querySelector('.fl-command-status'), { childList: true, characterData: true, subtree: true });
  }

  /* ── instrument sheets: every legacy rounded card becomes one square, ruled instrument panel;
        a title already shown on the plate is not repeated in the body ── */
  function sheets() {
    const scope = d.querySelector('main') || d.body;
    const plateTitle = (d.querySelector('.at-plate h1') || {}).textContent;
    const norm = (t) => (t || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const pass = () => {
      scope.querySelectorAll('*').forEach((n) => {
        if (n.classList.contains('at-sheet') || n.closest('.at-plate,.at-drawer,nav.fl-command,.at-spine,[data-atlas-keep]')) return;
        if (/^(BUTTON|INPUT|SELECT|TEXTAREA|CANVAS|SVG|IMG|TD|TH|LI|PRE|CODE|LABEL|SUMMARY)$/i.test(n.tagName)) return;
        const cs = getComputedStyle(n);
        if (n.offsetWidth > 180 && n.offsetHeight > 60 && parseFloat(cs.borderTopLeftRadius) >= 8 && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') n.classList.add('at-sheet');
      });
      if (plateTitle) scope.querySelectorAll('h1').forEach((h) => {
        if (h.closest('.at-plate') || norm(h.textContent) !== norm(plateTitle)) return;
        const box = h.closest('.page-heading,.u-heading,header') || h; box.classList.add('at-dup'); box.hidden = true;
      });
    };
    pass(); let t = 0; [400, 1200, 2600, 5000].forEach((ms) => setTimeout(pass, ms)); root.addEventListener('load', () => setTimeout(pass, 50));
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(pass, 120); }).observe(scope, { childList: true, subtree: true });
  }

  function boot() {
    d.documentElement.classList.add('atlas');
    spine();
    const I = root.FokoIntegration;
    const tool = I && I.tools.find((t) => t[1] === path);
    const isLab = tool && d.querySelector('.fl-command,#workbench,.lab-desk,.u-lab-layout');
    if (d.body.dataset.atlasStatic) { d.body.dataset.atlasKind = 'static'; const p = d.querySelector('.at-plate'); if (p) motif(p); }
    else if (path === 'index.html' || path === 'plant-logic.html') d.body.dataset.atlasKind = 'home';
    else if (isLab) { d.body.dataset.atlasKind = 'lab'; studio(tool); }
    else { d.body.dataset.atlasKind = 'page'; pagePlate(tool); }
    sheets();
    /* home: the wall of windows is the navigation; any [data-mosaic] link opens the overlay */
    const whenMosaic = (fn) => { if (root.FokoMosaic) return fn(); let n = 0; const iv = setInterval(() => { if (root.FokoMosaic || ++n > 80) { clearInterval(iv); if (root.FokoMosaic) fn(); } }, 60); };
    const slot = d.getElementById('atlasMosaic');
    if (slot) whenMosaic(() => { const wrap = el('div', 'hm-mosaic'); slot.replaceWith(wrap); root.FokoMosaic.mount(wrap); });
    d.addEventListener('click', (e) => { const a = e.target.closest('[data-mosaic]'); if (a && root.FokoMosaic) { e.preventDefault(); root.FokoMosaic.open(a.dataset.mosaic); } });
    if (!d.querySelector('script[src*="shared/flow.js"]')) { const s = el('script'); s.src = href('shared/flow.js?v=5'); d.head.append(s); }
  }
  const ready = () => (d.querySelector('.foko-header') || !d.querySelector('script[src*="integration/shell.js"]'));
  if (ready()) boot(); else { let done = false; const go = () => { if (!done) { done = true; boot(); } }; root.addEventListener('foko:integrated-ready', go, { once: true }); setTimeout(go, 1500); }
})(window);
/* earlier laboratories point to the new Fokosome */
(function () { const s = document.querySelector('script[src*="shared/atlas.js"]'); if (!s || /earlier-notice/.test(document.body && document.body.className)) return; const up = s.getAttribute('src').replace(/shared\/atlas\.js.*$/, ''); const add = () => { const d = document.createElement('div'); d.setAttribute('role', 'note'); d.style.cssText = 'background:#ffef9f;color:#192c3a;font:15px/1.4 Inter,system-ui,sans-serif;padding:8px 16px;text-align:center;position:relative;z-index:5'; d.innerHTML = 'This is an earlier laboratory. <a style="color:#234b7a;text-decoration:underline" href="' + up + '../index.html">Go to the new Fokosome</a>'; const nav = document.querySelector('.at-spine'); if (nav) nav.after(d); else document.body.prepend(d); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(add, 0)); else setTimeout(add, 0); }());
