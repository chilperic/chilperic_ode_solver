/* The page for a visitor's own numbers: one table, four questions. Nothing leaves the browser. */
(function () {
  'use strict';
  const FokoStyle = (typeof self !== 'undefined' ? self : globalThis).FokoStyle || require('./fokoplot-style.js');
  const D = window.FokoData, P = window.FokoPlot, $ = (id) => document.getElementById(id), el = (t, c, s) => { const n = document.createElement(t); if (c) n.className = c; if (s != null) n.textContent = s; return n; };
  const HELP = { groups: 'One column for each group. Or two columns: the group’s name and the number.', together: 'Two columns of numbers. The first goes along the bottom.', curve: 'Two columns of numbers. The first goes along the bottom.', predict: 'The last column is the one to predict. A column of names keeps its rows together.' };
  const u = new URLSearchParams(location.search); let q = HELP[u.get('q')] ? u.get('q') : 'groups', own = '', last = null, timer = 0; const box = $('table'); let mine = false;
  function dots(d) { // one column of dots per group, mean and 95 % range beside it
    const render = () => { const W = Math.max(300, $('plot').clientWidth), H = W < 520 ? 330 : 420, M = { l: 62, r: 14, t: 18, b: 44 }, all = d.rows.flatMap((r) => r.v.concat(r.lo, r.hi)); let lo = Math.min(...all), hi = Math.max(...all); if (lo > 0 && lo < 0.5 * hi) lo = 0; const pad = 0.06 * (hi - lo || 1); hi += pad; if (lo !== 0) lo -= pad; const Y = (v) => H - M.b - (v - lo) / (hi - lo) * (H - M.t - M.b), w = (W - M.l - M.r) / d.rows.length; let g = '';
      g = P.frame(M, W, H, P.ticks(lo, hi, 5), [], Y);
      d.rows.forEach((r, i) => { const x = M.l + (i + 0.5) * w, c = P.INK[i % P.INK.length], seen = {}, max = Math.max(8, Math.floor((w - 24) / 11)), chars = Math.max(4, Math.floor(w / 8)); r.v.forEach((v) => { const k = Math.round(Y(v) / 8), n = seen[k] = (seen[k] || 0) + 1, side = (n % 2 ? -1 : 1) * Math.floor(n / 2); g += `<circle cx="${x + Math.max(-max / 2, Math.min(max / 2, side)) * 10 - 9}" cy="${Y(v)}" r="4.4" fill="${c}" fill-opacity=".55"/>`; }); g += `<path d="M${x + 14} ${Y(r.lo)}V${Y(r.hi)}M${x + 9} ${Y(r.lo)}h10M${x + 9} ${Y(r.hi)}h10" stroke="${FokoStyle.ink}" stroke-width="2"/><circle cx="${x + 14}" cy="${Y(r.m)}" r="5.5" fill="${FokoStyle.ink}"/><text x="${x}" y="${H - 16}" text-anchor="middle" font-size="${FokoStyle.px.font}" fill="${FokoStyle.ink}">${P.esc(r.name.length > chars ? r.name.slice(0, chars - 1) + '…' : r.name)}</text>`; });
      $('plot').innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Every number as a dot, by group, with mean and 95 percent range">${g}${P.titles(M, W, H, '', d.what)}</svg>`; };
    render(); const e = $('plot'); if (e._ro) e._ro.disconnect(); let w0 = e.clientWidth; e._ro = new ResizeObserver(() => { if (Math.abs(e.clientWidth - w0) > 4) { w0 = e.clientWidth; render(); } }); e._ro.observe(e);
  }
  function draw(d) {
    if (d.kind === 'groups') { dots(d); return; }
    if (d.kind === 'predict') { if (d.two) { const jit = (i) => ((i * 0.618) % 1 - 0.5) * 0.5; P.mount($('plot'), { x: [-0.5, 1.5], series: [{ name: '', y: [0.5, 0.5], color: FokoStyle.muted, dash: true }], points: d.actual.map((v, i) => [v + jit(i), d.pred[i]]), xlabel: `really: ${d.two[0]} (0) or ${d.two[1]} (1)`, ylabel: `predicted chance of ${d.two[1]}`, range: [0, 1.02] }); return; }
      const a = d.actual.concat(d.pred), lo = Math.min(...a), hi = Math.max(...a); P.mount($('plot'), { x: [lo, hi], series: [{ name: '', y: [lo, hi], color: FokoStyle.muted, dash: true }], points: d.actual.map((v, i) => [v, d.pred[i]]), xlabel: `measured ${d.target}`, ylabel: `predicted ${d.target}`, zero: false }); return; }
    const s = d; P.mount($('plot'), { x: s.x, series: s.series.map((k) => Object.assign({ color: k.dash ? FokoStyle.series[4] : FokoStyle.series[0] }, k)), band: s.band, points: s.points, xlabel: s.xl, ylabel: s.yl });
  }
  function go() {
    const a = $('answer'), list = $('checked'); a.classList.remove('bad'); $('take').hidden = true; if (!box.value.trim()) { $('plot').innerHTML = ''; a.textContent = 'Paste your numbers, or open a file.'; list.hidden = true; $('notes').textContent = ''; return; }
    try { const r = last = D.run(q, box.value, { paired: $('paired').checked && q === 'groups' }); $('take').hidden = false; draw(r); a.textContent = r.answer; const ok = r.checks.every((c) => c.pass), s = el('summary', ok ? '' : 'no'), l = el('ul'); s.append(el('span', 'tick', ok ? '✓ ' : '! '), ok ? 'Checked' : 'Look at the checks'); r.checks.forEach((c) => l.append(el('li', c.pass ? '' : 'no', c.text))); list.replaceChildren(s, l); list.hidden = false; $('notes').textContent = r.notes.join(' '); } catch (e) { last = null; $('plot').innerHTML = ''; a.textContent = e.message; a.classList.add('bad'); list.hidden = true; $('notes').textContent = ''; }
    $('made').hidden = mine;
  }
  function pick(k) { q = k; document.querySelectorAll('#asks button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.q === k))); $('help').textContent = HELP[k]; $('pair-row').hidden = k !== 'groups'; if (!mine) box.value = D.EX[k]; history.replaceState(null, '', '?q=' + k); go(); }
  document.querySelectorAll('#asks button').forEach((b) => { b.onclick = () => pick(b.dataset.q); });
  box.oninput = () => { mine = true; clearTimeout(timer); timer = setTimeout(go, 350); }; $('paired').onchange = go;
  $('example').onclick = () => { mine = false; box.value = D.EX[q]; go(); }; $('clear').onclick = () => { mine = true; box.value = ''; box.focus(); go(); };
  $('file').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 2e6) { $('answer').textContent = 'This file is larger than 2 MB. Please choose a smaller one.'; $('answer').classList.add('bad'); return; } mine = true; box.value = (await f.text()).trim(); go(); e.target.value = ''; };
  $('pic').onclick = () => { const s = $('plot').querySelector('svg'); if (!s) return; const k = s.cloneNode(true); k.setAttribute('font-family', 'Nunito, Segoe UI, sans-serif'); const a = el('a'); a.href = URL.createObjectURL(new Blob([k.outerHTML], { type: 'image/svg+xml' })); a.download = `fokolab-${q}.svg`; a.click(); };
  $('words').onclick = async () => { if (!last) return; try { await navigator.clipboard.writeText([last.answer, ...last.checks.map((c) => '- ' + c.text), ...last.notes].join('\n')); $('words').textContent = 'Copied'; } catch (_e) { $('words').textContent = 'Copying is blocked here'; } setTimeout(() => { $('words').textContent = 'Copy the answer'; }, 2000); };
  pick(q);
}());
