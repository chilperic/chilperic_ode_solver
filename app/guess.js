/* Draw your guess, then see the model's curve. Used on the start page and, for "what if I change this?", on the run page.
 * FokoGuess.mount(el, q, on): q = { x, y, ref, refName, name, xl, yl, min, max, mark, markLabel }; on.change(share drawn), returns { reveal, clear }. */
(function (root) {
  'use strict';
  const FokoStyle = (typeof self !== 'undefined' ? self : globalThis).FokoStyle || require('./fokoplot-style.js');
  const N = 80, RED = FokoStyle.series[1], BLUE = FokoStyle.series[0], GREEN = FokoStyle.series[2], still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mount(el, q, on) {
    const P = root.FokoPlot, g = new Array(N).fill(null), xs = q.x, lo = q.min, hi = q.max, x0 = xs[0], x1 = xs[xs.length - 1]; let shown = false, out, svg, prev = null, cur = 0, W, H;
    const truth = (v) => { let i = 1; while (i < xs.length - 1 && xs[i] < v) i += 1; return q.y[i - 1] + (q.y[i] - q.y[i - 1]) * (v - xs[i - 1]) / (xs[i] - xs[i - 1]); }, xi = (i) => x0 + (x1 - x0) * i / (N - 1);
    const line = () => { let d = '', open = false; g.forEach((v, i) => { if (v == null) { open = false; return; } d += `${open ? 'L' : 'M'}${out.X(xi(i)).toFixed(1)} ${out.Y(v).toFixed(1)}`; open = true; }); return d; };
    const share = () => g.filter((v) => v != null).length / N;
    const error = () => { let s = 0, n = 0; g.forEach((v, i) => { if (v != null) { s += Math.abs(v - truth(xi(i))); n += 1; } }); return n ? s / n / (hi - lo) : null; };
    function render(animate) {
      W = Math.max(300, Math.round(el.clientWidth)); H = W < 520 ? 330 : Math.min(470, Math.round(W * 0.56));
      const series = []; if (q.ref) series.push({ name: q.refName, color: q.refColor || BLUE, y: q.ref }); if (shown) series.push({ name: q.name || 'the model', color: GREEN, y: q.y, heavy: true });
      out = P.draw({ x: xs, series, xlabel: q.xl, ylabel: q.yl, mark: q.mark, markLabel: q.markLabel, range: [lo, hi], reserve: [q.name || 'the model', q.refName || ''] }, W, H);
      el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${shown ? 'role="img"' : 'role="application" tabindex="0"'} aria-label="${shown ? 'Your guess and the curve of the model' : 'Drawing sheet: ' + P.esc(q.yl) + ' against ' + P.esc(q.xl) + '. Draw with the pointer, or use the arrow keys: up and down set the height, right moves on.'}">${out.g}<path class="mine" fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${shown ? 'stroke-dasharray="1 7"' : ''}/><circle class="pen" r="6" fill="${RED}" visibility="hidden"/>${shown ? '' : `<text class="hint" x="${out.M.l + (W - out.M.l - out.M.r) / 2}" y="${out.M.t + (H - out.M.t - out.M.b) * (q.ref ? 0.12 : 0.45)}" text-anchor="middle" font-size="${W < 520 ? 21 : 25}" style="font-family:var(--hand);font-weight:700" fill="${RED}">draw your line here, from left to right</text>`}</svg>`;
      svg = el.firstChild; svg.style.touchAction = shown ? 'auto' : 'none'; svg.style.cursor = shown ? '' : 'crosshair'; update();
      if (shown && animate && !still()) { const p = [...svg.querySelectorAll('path')].filter((n) => n.hasAttribute('data-line')).pop(); if (p) { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1.4s ease-in-out'; p.style.strokeDashoffset = 0; } }
      if (!shown) listen();
    }
    function update() { svg.querySelector('.mine').setAttribute('d', line()); const h = svg.querySelector('.hint'); if (h && share() > 0) h.remove(); }
    const put = (i, v) => { g[Math.max(0, Math.min(N - 1, i))] = Math.max(lo, Math.min(hi, v)); };
    function at(e) { const b = svg.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * W, py = (e.clientY - b.top) / b.height * H, i = Math.round((px - out.M.l) / (W - out.M.l - out.M.r) * (N - 1)), v = lo + (H - out.M.b - py) / (H - out.M.t - out.M.b) * (hi - lo); return [Math.max(0, Math.min(N - 1, i)), v]; }
    function to(p) { if (!prev) put(p[0], p[1]); else { const [a, u] = prev, [b, v] = p, n = Math.abs(b - a); for (let k = 0; k <= n; k += 1) put(a + Math.sign(b - a) * k, n ? u + (v - u) * k / n : v); } prev = p; cur = p[0]; update(); on.change(share()); }
    function listen() {
      svg.onpointerdown = (e) => { svg.setPointerCapture(e.pointerId); prev = null; to(at(e)); e.preventDefault(); }; svg.onpointermove = (e) => { if (prev && e.buttons) (e.getCoalescedEvents ? e.getCoalescedEvents().concat(e) : [e]).forEach((x) => to(at(x))); }; svg.onpointerup = svg.onpointercancel = () => { prev = null; };
      svg.onkeydown = (e) => { const s = (hi - lo) / 25; if (!/^Arrow/.test(e.key)) return; e.preventDefault(); let v = g[cur] != null ? g[cur] : (lo + hi) / 2, i = cur; if (e.key === 'ArrowUp') v += s; else if (e.key === 'ArrowDown') v -= s; else if (e.key === 'ArrowRight') i = Math.min(N - 1, cur + 4); else i = Math.max(0, cur - 4); prev = g[cur] != null ? [cur, g[cur]] : null; to([i, v]); prev = null; const pen = svg.querySelector('.pen'); pen.setAttribute('visibility', 'visible'); pen.setAttribute('cx', out.X(xi(cur))); pen.setAttribute('cy', out.Y(g[cur])); };
    }
    render(); if (el._ro) el._ro.disconnect(); let w = el.clientWidth; el._ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) > 4) { w = el.clientWidth; render(); } }); el._ro.observe(el);
    return { reveal() { shown = true; render(true); return { error: error(), share: share() }; }, clear() { g.fill(null); cur = 0; shown = false; render(); on.change(0); } };
  }
  const verdict = (r) => (r.share < 0.05 ? '' : r.error < 0.05 ? 'You drew almost the same line.' : r.error < 0.12 ? 'You had the right idea.' : r.error < 0.22 ? 'Partly right. Look where the lines part.' : 'The model disagrees with you.');
  root.FokoGuess = { mount, verdict };
}(typeof self !== 'undefined' ? self : globalThis));
