/* FokoPlot in the browser: lines, bands, dots, levels and bars in the style of the Python package FokoPlot (theme "lab").
 * Colours, strokes and type sizes come from app/fokoplot-style.js, which `fokoplot.web.write` generates. */
(function (root) {
  'use strict';
  const S = root.FokoStyle || require('./fokoplot-style.js'), INK = S.series, BLUE = INK[0], RED = INK[1], GREEN = INK[2], GOLD = INK[4], PX = S.px;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (v) => { const a = Math.abs(v); return !Number.isFinite(v) ? '–' : a === 0 ? '0' : a >= 1e5 || a < 1e-3 ? v.toExponential(1) : String(+v.toPrecision(3)); };
  function ticks(a, b, n) { const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), k = [1, 2, 2.5, 5, 10].find((m) => m * p >= s * 0.999) * p, o = []; for (let v = Math.ceil(a / k - 1e-9) * k; v <= b + k * 1e-9; v += k) o.push(Math.abs(v) < k * 1e-9 ? 0 : +v.toPrecision(12)); return o; }
  function tick(v) { const a = Math.abs(v); return a >= 1e5 || (a > 0 && a < 1e-3) ? v.toExponential().replace('e+', 'e') : String(v).replace('-', '−'); }
  const at = (v) => v.toFixed(1), wide = (t) => t.length * 7.3;
  /* Left and bottom spines, ticks outward, horizontal grid at the ticks; the same frame for every plot. */
  function frame(M, W, H, ty, tx, Y, X) {
    const L = PX.tickLength, T = (x, y, t, a) => `<text x="${at(x)}" y="${at(y)}" text-anchor="${a}" font-size="${PX.tick}" fill="${S.ink2}">${esc(tick(t))}</text>`;
    return `<path d="${ty.map((v) => `M${M.l} ${at(Y(v))}H${W - M.r}`).join('')}" stroke="${S.grid}" stroke-width="${PX.grid}"/><path d="M${M.l} ${M.t}V${H - M.b}H${W - M.r}${ty.map((v) => `M${at(M.l - L)} ${at(Y(v))}H${M.l}`).join('')}${tx.map((v) => `M${at(X(v))} ${H - M.b}v${L}`).join('')}" fill="none" stroke="${S.axis}" stroke-width="${PX.axis}"/>`
      + ty.map((v) => T(M.l - L - 4, Y(v) + 4.6, v, 'end')).join('') + tx.map((v) => T(X(v), H - M.b + L + 15, v, 'middle')).join('');
  }
  const titles = (M, W, H, xl, yl) => `<text x="${(M.l + W - M.r) / 2}" y="${H - 7}" text-anchor="middle" font-size="${PX.font}" fill="${S.ink2}">${esc(xl || '')}</text><text transform="translate(16 ${(H - M.b + M.t) / 2}) rotate(-90)" text-anchor="middle" font-size="${PX.font}" fill="${S.ink2}">${esc(yl || '')}</text>`;
  function draw(d, W, H) {
    const small = W < 520, x0 = d.x ? d.x[0] : 0, x1 = d.x ? d.x[d.x.length - 1] : 1, vals = [];
    (d.series || []).forEach((s) => s.y.forEach((v) => Number.isFinite(v) && vals.push(v))); if (d.band) vals.push(...d.band.lo, ...d.band.hi); (d.dots || []).forEach((p) => vals.push(p.y)); (d.levels || []).forEach((l) => vals.push(l.y)); (d.points || []).forEach((p) => vals.push(p[1]));
    let lo = Infinity, hi = -Infinity; vals.forEach((v) => { if (v < lo) lo = v; if (v > hi) hi = v; }); if (d.zero !== false && lo > 0 && lo < 0.5 * hi) lo = 0; if (hi - lo < 1e-9 * Math.max(1, Math.abs(hi))) { const p = Math.abs(hi) * 0.1 || 1; lo -= p; hi += p; } const pad = (hi - lo) * 0.07; hi += pad; if (lo !== 0) lo -= pad; if (d.range) [lo, hi] = d.range;
    // Colours first, then the names: at the end of each line where there is room, in a key above the plot otherwise.
    let c = 0; const lines = (d.series || []).map((s) => ({ s, col: s.color || (s.thin ? BLUE : INK[(s.heavy ? 1 : c++) % INK.length]) })), last = (s) => { let i = s.y.length - 1; while (i > 0 && !Number.isFinite(s.y[i])) i -= 1; return [(s.x || d.x)[i], s.y[i]]; };
    const names = lines.filter((e) => e.s.name && !(lines.length === 1 && String(d.ylabel || '').startsWith(e.s.name))).map((e) => ({ t: e.s.name, col: e.col, thin: e.s.thin, dash: e.s.dash, end: last(e.s) })).concat((d.levels || []).map((l) => ({ t: l.name, col: l.stable ? GREEN : RED, dash: !l.stable, end: [x1, l.y] })));
    const kinds = d.dots && d.dots.length ? [['stable', GREEN, true], ['unstable', RED, false]].filter(([, , st]) => d.dots.some((p) => p.stable === st)).map(([t, col, full]) => ({ t, col, full, dot: true })) : [];
    const room = Math.max(0, ...names.map((n) => wide(n.t)), ...(d.reserve || []).map(wide)), side = room > 0 && !small && room < W * 0.3 && names.length * 18 < H - 80, key = (side ? [] : names).concat(kinds), rows = [];
    let xk = 8; const put = (n) => { const w = wide(n.t) + 44; if (!rows.length || xk + w > W - 4) { rows.push([]); xk = 8; } rows[rows.length - 1].push([n, xk]); xk += w; }; key.forEach(put); const keyRows = side || !d.reserve ? rows.length : Math.max(1, rows.length);
    const M = { l: 62, r: side ? Math.round(room + 34) : small ? 14 : 24, t: 18 + keyRows * 21, b: 52 }, xEnd = W - M.r;
    const X = (v) => M.l + (v - x0) / (x1 - x0) * (xEnd - M.l), Y = (v) => H - M.b - (v - lo) / (hi - lo) * (H - M.t - M.b), path = (xs, ys, step) => { let p = '', on = false; for (let i = 0; i < ys.length; i += 1) { if (!Number.isFinite(ys[i])) { on = false; continue; } const a = at(X(xs[i])), b = at(Y(ys[i])); p += on ? (step ? `H${a}V${b}` : `L${a} ${b}`) : `M${a} ${b}`; on = true; } return p; };
    let g = frame(M, W, H, ticks(lo, hi, 5), ticks(x0, x1, small ? 4 : 6), Y, X);
    if (lo < 0 && hi > 0) g += `<path d="M${M.l} ${at(Y(0))}H${xEnd}" stroke="${S.axis}" stroke-width="${PX.axis}"/>`;
    if (d.band) g += `<path d="${path(d.x, d.band.hi)}${path(d.x.slice().reverse(), d.band.lo.slice().reverse()).replace('M', 'L')}Z" fill="${BLUE}" fill-opacity=".14"/>${d.points && d.points.length ? '' : `<path d="${path(d.x, d.band.hi)}${path(d.x, d.band.lo)}" fill="none" stroke="${BLUE}" stroke-width="${d.dots && d.dots.length ? 1 : PX.line}"/>`}`;
    if (d.mark != null && d.mark >= x0 && d.mark <= x1) { const x = X(d.mark), left = x > M.l + (xEnd - M.l) * 0.7; g += `<path d="M${at(x)} ${M.t}V${H - M.b}" stroke="${S.muted}" stroke-width="${PX.axis}" stroke-dasharray="4 3"/><text x="${at(x + (left ? -6 : 6))}" y="${M.t + 11}" text-anchor="${left ? 'end' : 'start'}" font-size="${PX.tick}" fill="${S.ink2}" stroke="${S.surface}" stroke-width="4" paint-order="stroke">${esc(d.markLabel || 'now')}</text>`; }
    (d.levels || []).forEach((l) => { g += `<path d="M${M.l} ${at(Y(l.y))}H${xEnd}" stroke="${l.stable ? GREEN : RED}" stroke-width="2" ${l.stable ? '' : 'stroke-dasharray="6 4"'}/>`; });
    lines.forEach(({ s, col }) => { g += `<path data-line d="${path(s.x || d.x, s.y, s.step)}" fill="none" stroke="${col}" stroke-width="${s.thin ? 1.1 : s.heavy ? 3 : PX.line}" stroke-opacity="${s.thin ? 0.45 : 1}" stroke-linejoin="round" stroke-linecap="${s.dash ? 'butt' : 'round'}" ${s.dash ? 'stroke-dasharray="7 4"' : ''}/>`; });
    (d.dots || []).forEach((p) => { g += `<circle cx="${at(X(p.x))}" cy="${at(Y(p.y))}" r="3.4" fill="${p.stable ? GREEN : S.surface}" stroke="${p.stable ? GREEN : RED}" stroke-width="1.6"/>`; });
    (d.points || []).forEach((p) => { g += `<circle cx="${at(X(p[0]))}" cy="${at(Y(p[1]))}" r="4.2" fill="${S.ink}" fill-opacity=".72" stroke="${S.surface}" stroke-width="1.2"/>`; });
    if (side) { // names in ink, pushed apart, each tied to its line by a dotted leader in the colour of the line
      const n = names.map((q) => Object.assign({ y: Math.max(M.t + 4, Math.min(H - M.b - 4, Y(q.end[1]))) }, q)).sort((a, b) => a.y - b.y); n.forEach((q) => { q.to = q.y; });
      for (let k = 0; k < 60; k += 1) for (let i = 1; i < n.length; i += 1) { const gap = 18 - (n[i].to - n[i - 1].to); if (gap > 0) { n[i].to += gap / 2; n[i - 1].to -= gap / 2; } } const over = n.length ? n[n.length - 1].to - (H - M.b) : 0; if (over > 0) n.forEach((q) => { q.to -= over; }); const under = n.length ? M.t - n[0].to : 0; if (under > 0) n.forEach((q) => { q.to += under; });
      n.forEach((q) => { g += `<path d="M${at(X(q.end[0]) + 3)} ${at(q.y)}L${xEnd + 20} ${at(q.to)}" stroke="${q.col}" stroke-width="1.5" stroke-dasharray="1.5 3" stroke-linecap="round"/><text x="${xEnd + 25}" y="${at(q.to + 4.8)}" font-size="${PX.font - 0.6}" fill="${S.ink}">${esc(q.t)}</text>`; });
    }
    rows.forEach((r, i) => r.forEach(([q, x]) => { const y = 16 + i * 21; g += (q.dot ? `<circle cx="${x + 14}" cy="${y}" r="4" fill="${q.full ? q.col : S.surface}" stroke="${q.col}" stroke-width="1.8"/>` : `<path d="M${x} ${y}h24" stroke="${q.col}" stroke-width="${q.thin ? 1.2 : 3}" ${q.dash ? 'stroke-dasharray="7 4"' : ''}/>`) + `<text x="${x + (q.dot ? 24 : 30)}" y="${y + 4.8}" font-size="${PX.font - 0.6}" fill="${S.ink}">${esc(q.t)}</text>`; }));
    g += titles(M, W, H, d.xlabel, d.ylabel);
    return { g, X, Y, M, x0, x1, lo, hi };
  }
  function bars(d, W) {
    const rows = d.bars.slice(0, 12), rh = 46, H = rows.length * rh + 56, m = Math.max(...rows.map((r) => r.value), 1e-300), k = (W - 40 - 78) / m; let g = '';
    rows.forEach((r, i) => { const y = 26 + i * rh; g += `<text x="20" y="${y}" font-size="${PX.font}" fill="${S.ink}"><tspan font-weight="700">${esc(r.name)}</tspan><tspan fill="${S.ink2}">  ${esc((r.note || '').split(';')[0].slice(0, Math.max(20, W / 8 - 12)))}</tspan></text><rect x="20" y="${y + 8}" width="${Math.max(1.5, r.value * k)}" height="12" fill="${i ? S.sequential[3] : BLUE}"/><text x="${26 + r.value * k}" y="${y + 19}" font-size="${PX.tick}" fill="${S.ink2}">${fmt(r.value)}</text>`; });
    g += `<path d="M20 28V${H - 32}" stroke="${S.axis}" stroke-width="${PX.axis}"/><text x="20" y="${H - 10}" font-size="${PX.tick}" fill="${S.ink2}">average change of ${esc(d.ylabel)} when the value moves across its range</text>`; return { g, H };
  }
  /* mount(el, data): draws, redraws on resize, shows values under the pointer */
  function mount(el, d) {
    const render = () => {
      const W = Math.max(300, Math.round(el.clientWidth)), H = d.h || (W < 520 ? 310 : 420); let out, height = H;
      if (d.bars) { out = bars(d, W); height = out.H; } else out = draw(d, W, H);
      el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-label="${esc(d.alt || (d.ylabel || '') + ' against ' + (d.xlabel || ''))}">${out.g}<g class="read"></g></svg>`;
      if (d.bars || !d.x) return; const svg = el.firstChild, read = svg.querySelector('.read');
      const move = (e) => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, v = out.x0 + (x - out.M.l) / (W - out.M.l - out.M.r) * (out.x1 - out.x0); if (v < out.x0 || v > out.x1) { read.innerHTML = ''; return; } let i = 0; const n = d.x.length; for (let k = 1; k < n; k += 1) if (Math.abs(d.x[k] - v) < Math.abs(d.x[i] - v)) i = k;
        const rows = (d.series || []).filter((s) => s.name && !s.thin && s.y.length === n).map((s) => [s.name, s.y[i]]).concat(d.band ? [['from', d.band.lo[i]], ['to', d.band.hi[i]]] : []); if (!rows.length) return; const px = out.X(d.x[i]), w = Math.max(...rows.map((r) => (r[0] + fmt(r[1])).length)) * 7.4 + 34, h = rows.length * 19 + 28, bx = px + 12 + w > W ? px - 12 - w : px + 12;
        read.innerHTML = `<path d="M${px} ${out.M.t}V${H - out.M.b}" stroke="${S.muted}"/><rect x="${bx}" y="${out.M.t}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="${S.axis}"/><text x="${bx + 10}" y="${out.M.t + 17}" font-size="13.5" fill="${S.ink2}">at ${fmt(d.x[i])}</text>` + rows.map((r, q) => `<text x="${bx + 10}" y="${out.M.t + 36 + q * 19}" font-size="14" fill="${S.ink}">${esc(r[0])}</text><text x="${bx + w - 10}" y="${out.M.t + 36 + q * 19}" text-anchor="end" font-size="14" font-weight="700" fill="${S.ink}">${fmt(r[1])}</text>`).join(''); };
      svg.addEventListener('pointermove', move); svg.addEventListener('pointerleave', () => { read.innerHTML = ''; });
    };
    render(); if (el._ro) el._ro.disconnect(); let w = el.clientWidth; el._ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) > 4) { w = el.clientWidth; render(); } }); el._ro.observe(el);
  }
  const api = { mount, draw, frame, titles, ticks, fmt, INK, S, esc }; if (typeof module !== 'undefined' && module.exports) module.exports = api; root.FokoPlot = api;
}(typeof self !== 'undefined' ? self : globalThis));
