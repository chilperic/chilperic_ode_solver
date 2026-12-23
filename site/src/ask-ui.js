/* Ask a model: page logic. All science lives in src/core/ask.js and the model cards. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const SUBJECT = { research: ['From my own research', '#14945a'], water: ['Plant water & energy', '#1f8a8a'], metabolism: ['Metabolism & enzymes', '#c27a00'], control: ['Control', '#c2367f'], dynamics: ['Dynamics', '#1f7fd1'] };
  const ORDER = ['research', 'water', 'metabolism', 'control', 'dynamics'];
  const STATUS = { constant: 'physical constant', measured: 'measured', fitted: 'fitted to data', borrowed: 'from the literature', thesis: 'reported in my thesis', assumed: 'assumed (illustrative)' };
  let card, question = 'simulate', overrides = {}, last = null;

  function ready(fn) { const need = ['math', 'FokoODECore', 'FokoSteadyCore', 'FokoSensitivityCore', 'FokoStudioCompute', 'FokoModelCards', 'FokoAsk']; let n = 0; const go = () => { if (need.every((k) => window[k])) fn(); else if (++n < 200) setTimeout(go, 50); else $('askStatus').textContent = 'A computing module did not load: ' + need.filter((k) => !window[k]).join(', '); }; go(); }
  function fmt(v) { if (!Number.isFinite(v)) return String(v); const a = Math.abs(v); return a !== 0 && (a < 1e-3 || a >= 1e5) ? v.toExponential(3) : Number(v.toPrecision(4)).toString(); }
  function readHash() { const h = new URLSearchParams(location.hash.slice(1)); return { id: h.get('model'), q: h.get('q') }; }
  function writeHash() { history.replaceState(null, '', '#model=' + card.id + '&q=' + question); }

  function list() {
    const box = $('askModels'); box.replaceChildren();
    ORDER.forEach((s) => {
      const cards = FokoModelCards.CARDS.filter((c) => c.subject === s); if (!cards.length) return;
      const g = el('div', 'ask-group'); g.style.setProperty('--c', SUBJECT[s][1]); g.append(el('p', 'ask-gname', SUBJECT[s][0]));
      cards.forEach((c) => { const b = el('button', 'ask-model', c.title); b.type = 'button'; b.dataset.id = c.id; b.onclick = () => choose(c.id); g.append(b); });
      box.append(g);
    });
  }
  function choose(id) {
    card = FokoModelCards.byId(id) || FokoModelCards.CARDS[0]; overrides = {}; last = null;
    document.querySelectorAll('.ask-model').forEach((b) => b.setAttribute('aria-current', String(b.dataset.id === card.id)));
    const S = SUBJECT[card.subject]; document.querySelector('.ask-card').style.setProperty('--c', S[1]);
    $('askSubject').textContent = S[0]; $('askTitle').textContent = card.title; $('askQuestion').textContent = card.question;
    const eq = $('askEqs'); eq.replaceChildren();
    card.states.forEach((s, i) => { const r = el('div', 'ask-eq'); r.append(el('span', 'ask-lhs', 'd' + s.id + '/dt'), el('span', 'ask-eqs-sign', '='), el('code', '', card.eqs[i])); r.title = s.name + ' [' + s.unit + '], starts at ' + s.y0; eq.append(r); });
    const legend = el('p', 'ask-states'); legend.textContent = card.states.map((s) => s.id + ': ' + s.name + ' [' + s.unit + '], starts at ' + s.y0).join(' · ') + ' · time in ' + card.timeUnit; eq.append(legend);
    const t = el('table', 'ask-ptable'); t.innerHTML = '<thead><tr><th>Name</th><th>Value</th><th>Unit</th><th>Source</th><th>Meaning</th></tr></thead>'; const tb = el('tbody');
    Object.entries(card.params).forEach(([k, d]) => {
      const tr = el('tr'); const inp = el('input'); inp.type = 'number'; inp.value = d.value; inp.step = 'any'; inp.setAttribute('aria-label', k);
      const fixed = d.min === d.max; if (fixed) inp.disabled = true;
      inp.onchange = () => { const v = Number(inp.value); if (Number.isFinite(v)) { overrides[k] = v; inp.classList.toggle('ask-changed', v !== d.value); } };
      const td = el('td'); td.append(inp); if (!fixed) td.append(el('small', 'ask-range', fmt(d.min) + ' – ' + fmt(d.max)));
      const st = el('span', 'ask-status ask-' + d.status, STATUS[d.status] || d.status);
      const c3 = el('td'); c3.append(st);
      tr.append(el('td', 'ask-pname', k), td, el('td', 'ask-unit', d.unit), c3, el('td', 'ask-note', d.note)); tb.append(tr);
    });
    t.append(tb); $('askParams').replaceChildren(t);
    $('askSources').textContent = card.sources + ' Checks this model should pass: ' + card.checks.join(' ');
    if (card.project) { const l = el('a', '', 'Project page'); l.href = card.project; const m = el('a', '', 'Full laboratory'); m.href = card.lab; $('askSources').append(' ', l, ' · ', m); }
    document.querySelector('.ask-questions [data-q=steady]').hidden = !!card.steadyOff;
    document.querySelector('.ask-questions [data-q=sensitivity]').hidden = !!card.sensitivityOff;
    setQuestion((card.steadyOff && question === 'steady') || (card.sensitivityOff && question === 'sensitivity') ? 'simulate' : question, true);
  }
  function setQuestion(q, quiet) {
    question = q; document.querySelectorAll('.ask-questions [role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.q === q)));
    const o = $('askOpts'); o.replaceChildren();
    if (q === 'sensitivity') {
      const s = el('select'); s.id = 'askOut'; card.states.forEach((st) => { const op = el('option', '', st.name + ' (' + st.id + ')'); op.value = st.id; if (st.id === card.outputs[0]) op.selected = true; s.append(op); });
      const m = el('select'); m.id = 'askSum'; [['final', 'at the end of the run'], ['mean', 'averaged over the run']].forEach(([v, l]) => { const op = el('option', '', l); op.value = v; m.append(op); });
      const l1 = el('label', '', 'Output '); l1.append(s); const l2 = el('label', '', ' measured '); l2.append(m); o.append(l1, l2);
      o.append(el('small', 'ask-hint', 'Morris screening over each parameter’s range in the table (fixed values are left out).'));
    } else if (q === 'steady') o.append(el('small', 'ask-hint', 'Newton’s method from many starting points, then the eigenvalues of the Jacobian at each steady state.'));
    else { const s = el('select'); s.id = 'askMethod'; [['auto', 'Auto (stiff when needed)'], ['rosenbrock', 'Rosenbrock (stiff)'], ['rk45', 'RK45']].forEach(([v, l]) => { const op = el('option', '', l); op.value = v; if (v === (card.method || 'auto')) op.selected = true; s.append(op); }); const l = el('label', '', 'Solver '); l.append(s); o.append(l); }
    writeHash(); if (!quiet) run(); else run();
  }

  function plot(traces, layout) {
    const base = { margin: { l: 60, r: 18, t: 10, b: 48 }, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: 'rgba(0,0,0,0)', font: { family: 'Inter, system-ui, sans-serif', size: 13, color: '#1d2b36' }, legend: { orientation: 'h', y: -0.2 }, xaxis: { gridcolor: '#e3e8ee', zeroline: false }, yaxis: { gridcolor: '#e3e8ee', zeroline: false } };
    if (window.Plotly) Plotly.react('askPlot', traces, Object.assign(base, layout), { displaylogo: false, responsive: true });
  }
  const PAL = ['#1f7fd1', '#d98a00', '#c2367f', '#14945a', '#6d4ee8'];
  function show(r) {
    last = r; const checks = $('askChecks'); checks.replaceChildren(); $('askTable').replaceChildren();
    const addCheck = (pass, text) => { const li = el('li', pass ? 'ok' : 'bad', text); checks.append(li); };
    if (r.kind === 'simulate') {
      const res = r.result; const d = res.diagnostics;
      plot(card.states.map((s, j) => ({ x: res.T, y: res.Y[j], name: s.id + ' [' + s.unit + ']', line: { color: PAL[j % PAL.length], width: 2.2 } })), { xaxis: { title: 'time [' + card.timeUnit + ']', gridcolor: '#e3e8ee' }, yaxis: { gridcolor: '#e3e8ee', type: card.id === 'robertson' ? 'log' : 'linear' } });
      r.checks.forEach((c) => addCheck(c.pass, c.name + ': ' + c.text));
      addCheck(true, 'Solver: ' + d.method + (d.switchedAt ? ' (switched from RK45 at t = ' + fmt(d.switchedAt.t) + ' when the model turned stiff)' : '') + ', ' + d.accepted + ' steps, ' + d.rejected + ' rejected, rtol ' + d.rtol + '.');
      if (d.warning) addCheck(false, d.warning);
    } else if (r.kind === 'steady') {
      const n = card.states.length;
      const t = el('table', 'ask-ptable'); t.innerHTML = '<thead><tr>' + card.states.map((s) => '<th>' + s.id + ' [' + s.unit + ']</th>').join('') + '<th>Stability</th><th>Largest real part of an eigenvalue</th><th>Residual</th></tr></thead>';
      const tb = el('tbody'); r.solutions.forEach((s) => { const tr = el('tr'); s.x.forEach((v) => tr.append(el('td', '', fmt(v)))); tr.append(el('td', 'ask-' + (s.stability.label === 'stable' ? 'stable' : 'unstable'), s.stability.label), el('td', '', fmt(s.stability.maxRealPart)), el('td', '', fmt(s.residualNorm))); tb.append(tr); }); t.append(tb); $('askTable').append(t);
      if (n === 1 && r.solutions.length) {
        const f = FokoAsk.rhsOf(card); const p = FokoAsk.values(card, overrides); const xs = r.solutions.map((s) => s.x[0]); const lo = Math.min(...xs, card.states[0].y0), hi = Math.max(...xs, card.states[0].y0); const pad = Math.max(0.3 * (hi - lo), 0.5);
        const X = Array.from({ length: 300 }, (_, i) => lo - pad + (hi - lo + 2 * pad) * i / 299); const Y = X.map((x) => { try { return f(r.tEval, [x], p)[0]; } catch (e) { return null; } });
        plot([{ x: X, y: Y, name: 'd' + card.states[0].id + '/dt', line: { color: '#1d2b36', width: 2 } }, { x: xs, y: xs.map(() => 0), mode: 'markers', name: 'steady states', marker: { size: 12, color: r.solutions.map((s) => s.stability.label === 'stable' ? '#14945a' : '#fff'), line: { color: '#14945a', width: 2.5 } } }], { xaxis: { title: card.states[0].id + ' [' + card.states[0].unit + ']', gridcolor: '#e3e8ee' }, yaxis: { title: 'rate of change', gridcolor: '#e3e8ee', zeroline: true, zerolinecolor: '#9aa7b4' } });
      } else plot([], { xaxis: { visible: false }, yaxis: { visible: false }, annotations: [{ text: 'Steady states are listed below; the phase line is drawn for one-state models.', showarrow: false, font: { color: '#64748b' } }] });
      addCheck(r.solutions.length > 0, r.solutions.length + ' distinct steady state(s) from ' + r.starts + ' starts (' + r.converged + ' converged).');
      if (r.solutions.some((s) => !s.nonNegative)) addCheck(false, 'Some steady states have negative values and are outside the physical range.');
      addCheck(true, r.note);
    } else {
      const rows = r.morris.rows;
      plot([{ type: 'bar', orientation: 'h', y: rows.map((x) => x.name).reverse(), x: rows.map((x) => x.muStar).reverse(), name: 'μ* (overall influence)', marker: { color: '#1f7fd1' }, error_x: { type: 'data', symmetric: false, array: rows.map((x) => 1.96 * x.muStarSe).reverse(), arrayminus: rows.map((x) => Math.min(x.muStar, 1.96 * x.muStarSe)).reverse(), color: '#64748b' } }, { type: 'bar', orientation: 'h', y: rows.map((x) => x.name).reverse(), x: rows.map((x) => x.sigma).reverse(), name: 'σ (nonlinearity or interaction)', marker: { color: '#d98a00' } }], { barmode: 'group', xaxis: { title: 'elementary effect on ' + r.output + ' (' + (r.summary === 'mean' ? 'mean over the run' : 'end of the run') + ') per unit of range', gridcolor: '#e3e8ee' } });
      addCheck(true, r.morris.evaluations + ' model runs, ' + r.morris.trajectories + ' Morris trajectories, seed ' + r.record.settings.seed + '. Error bars: ±1.96 standard errors of μ*, cut at zero. Wide bars mean more trajectories are needed before the ranking is trusted.');
      addCheck(true, 'Screening ranks parameters within the declared ranges; it does not split variance. Change a range and the ranking can change.');
    }
    $('askRecord').textContent = JSON.stringify(r.record, null, 1);
  }
  function run() {
    if (!card) return; $('askStatus').textContent = 'Computing…'; $('askRun').disabled = true;
    setTimeout(() => {
      try {
        const opts = { params: overrides };
        let r;
        if (question === 'simulate') r = FokoAsk.simulate(card, Object.assign(opts, { method: ($('askMethod') || {}).value }));
        else if (question === 'steady') r = FokoAsk.steady(card, opts);
        else r = FokoAsk.sensitivity(card, Object.assign(opts, { output: $('askOut').value, summary: $('askSum').value }));
        show(r); $('askStatus').textContent = '';
      } catch (e) { $('askStatus').textContent = 'Could not answer: ' + e.message; }
      $('askRun').disabled = false;
    }, 30);
  }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

  ready(() => {
    fetch('VERSION.json').then((r) => r.json()).then((v) => { window.FOKOSOME_VERSION = v.version; }).catch(() => {});
    list();
    document.querySelectorAll('.ask-questions [role=tab]').forEach((b) => { b.onclick = () => setQuestion(b.dataset.q); });
    $('askRun').onclick = run;
    $('askPy').onclick = () => last && download('fokosome-' + card.id + '-' + question + '.py', FokoAsk.pythonScript(card, last.record), 'text/x-python');
    $('askJson').onclick = () => last && download('fokosome-' + card.id + '-' + question + '.json', JSON.stringify(last.record, null, 1), 'application/json');
    const h = readHash(); if (h.q && ['simulate', 'steady', 'sensitivity'].includes(h.q)) question = h.q;
    choose(h.id || 'leaf-energy');
  });
}());
