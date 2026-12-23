/* The questions a model can be asked. DOM-free; runs in app/worker.js and in Node tests.
 * Equations live in site/src/models/model-cards.js; integration, Newton and Morris live in site/src/core.
 * Every operation returns { x, series, answer, checks, ... }: numbers to draw, one plain sentence, and what was checked.
 */
(function (root) {
  'use strict';
  const A = () => root.FokoAsk;
  const fmt = (v) => { if (!Number.isFinite(v)) return '–'; const a = Math.abs(v); if (a === 0) return '0'; if (a >= 1e5 || a < 1e-3) return v.toExponential(1).replace('e+', '×10^').replace('e-', '×10^-').replace(/\^(-?\d+)/, (_, d) => d.replace(/./g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻')); return String(+v.toPrecision(a >= 1000 ? 4 : 3)); };
  /* a rest such as 1e-17 beside values near 100 is nothing a visitor should read as a number */
  const nil = (v, big) => (Math.abs(v) < 1e-4 * Math.abs(big) ? 0 : v);
  const withUnit = (v, u) => fmt(v) + (u && !['–', 'a.u.', 'count'].includes(u) ? ' ' + u : '');
  const name = (card, id) => { const s = card.states.find((q) => q.id === id); return s ? s.name || s.id : id; };
  const many = (N) => (/s$/.test(N) && !/ss$/.test(N)) || /^(Prey|Infected|Recovered|Susceptible)$/.test(N) || /cells, generation/.test(N), verb = (N, one, more) => (many(N) ? more : one);
  const low = (N) => (/^[A-Z][a-z]/.test(N) ? N.charAt(0).toLowerCase() + N.slice(1) : N);
  const range = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

  /* What a trajectory does in its second half: settles, keeps cycling, or is still moving. */
  function describe(T, y) {
    const n = y.length, lo = Math.min(...y), hi = Math.max(...y), span = hi - lo || 1e-300, tail = y.slice(Math.floor(n * 0.9)), half = y.slice(Math.floor(n / 2));
    const tr = Math.max(...tail) - Math.min(...tail);
    if (hi - lo <= 1e-9 * Math.max(1, Math.abs(hi))) return { kind: 'constant', end: y[n - 1] };
    const peaks = []; for (let i = Math.floor(n / 2) + 1; i < n - 1; i += 1) if (y[i] > y[i - 1] && y[i] >= y[i + 1]) peaks.push([T[i], y[i]]);
    const hr = Math.max(...half) - Math.min(...half);
    if (peaks.length >= 2 && hr > 0.02 * span) {
      const gaps = peaks.slice(1).map((p, i) => p[0] - peaks[i][0]), mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      const a0 = peaks[0][1], a1 = peaks[peaks.length - 1][1], low = Math.min(...half), sd = Math.sqrt(gaps.reduce((s, g) => s + (g - mean) ** 2, 0) / gaps.length);
      const regular = sd < 0.08 * mean && Math.abs(a1 - a0) < 0.08 * hr;
      if (regular && peaks.length >= 2) return { kind: 'cycles', period: mean, low, high: Math.max(...half) };
      if (a1 - low < 0.7 * (a0 - low) || tr < 0.02 * span) return { kind: 'damped', end: y[n - 1] };
      return { kind: 'irregular', low, high: Math.max(...half) };
    }
    return tr < 0.01 * span ? { kind: 'settles', end: y[n - 1] } : { kind: 'moving', end: y[n - 1], up: tail[tail.length - 1] > tail[0] };
  }
  const cards = { validate(card) { if (!card || !card.eqs || !card.eqs.length) throw new Error('The model has no equations.'); } };

  function time(card, o) {
    const sim = A().simulate(card, { params: o.params, y0: o.y0, t1: o.t1, points: 500 }), out = o.outputs || card.outputs, r = sim.result;
    const j = card.states.findIndex((s) => s.id === out[0]), d = describe(r.T, r.Y[j]), u = card.states[j].unit, t = card.timeUnit, N = name(card, out[0]);
    const T1 = `${fmt(r.T[r.T.length - 1])} ${t === '–' ? 'time units' : t === 'a.u.' ? 'time units' : t}`, peak = Math.max(...r.Y[j]), at = r.T[r.Y[j].indexOf(peak)];
    const tail = { constant: `${N} ${verb(N, 'stays', 'stay')} at ${withUnit(d.end, u)}.`, settles: peak > 0 && nil(d.end, peak) === 0 ? `${N} ${verb(N, 'falls', 'fall')} to almost zero.` : `${N} ${verb(N, 'settles', 'settle')} at ${withUnit(d.end, u)}.`, damped: `${N} ${verb(N, 'swings', 'swing')} less and less and ${verb(N, 'ends', 'end')} near ${withUnit(d.end, u)}.`,
      cycles: `${N} ${verb(N, 'keeps', 'keep')} cycling between ${withUnit(d.low, u)} and ${withUnit(d.high, u)}, once every ${fmt(d.period)} ${/^(–|a\.u\.)$/.test(t) ? 'time units' : t}.`,
      irregular: `${N} ${verb(N, 'keeps', 'keep')} moving between ${withUnit(d.low, u)} and ${withUnit(d.high, u)} without a fixed rhythm.`, moving: `${N} ${verb(N, 'is', 'are')} still ${d.up ? 'rising' : 'falling'} after ${T1}; by then ${verb(N, 'it has', 'they have')} reached ${withUnit(d.end, u)}.` }[d.kind];
    const start = r.Y[j][0], end = r.Y[j][r.Y[j].length - 1]; let first = '';
    if (['settles', 'moving'].includes(d.kind) && peak > 1.1 * Math.max(start, end) + 1e-12) first = `The highest value on the way is ${withUnit(peak, u)} (time ${fmt(at)}). `;
    return { x: r.T, series: out.map((id) => ({ id, name: name(card, id), y: r.Y[card.states.findIndex((s) => s.id === id)] })), xlabel: 'time' + (/^(–|a\.u\.)$/.test(t) ? '' : ' [' + t + ']'), unit: u,
      all: { T: r.T, Y: r.Y, ids: card.states.map((s) => s.id) }, answer: (first ? tail.replace(/\.$/, '. ') + first.trim() : tail), what: d.kind, checks: sim.checks.map((c) => ({ pass: c.pass, text: c.name === 'Non-negative states' ? (c.pass ? 'No amount falls below zero' : 'Some amounts fall below zero: ' + c.text) : c.name + ': ' + c.text })).concat([{ pass: true, text: `Calculated in ${sim.record.settings.steps.toLocaleString('en')} small steps; the error allowed in each is one part in ${Math.round(1 / sim.record.settings.rtol).toLocaleString('en')}` }]), record: sim.record };
  }

  /* rounding residue such as 1e-17 is shown as zero */
  function tidy(sols, card) { const big = Math.max(1e-9, ...card.states.map((s) => Math.abs(s.y0)), ...sols.flatMap((s) => s.x.map(Math.abs))); return sols.map((s) => Object.assign({}, s, { x: s.x.map((v) => (Math.abs(v) < 1e-8 * big ? 0 : v)) })); }

  function settle(card, o) {
    const st = A().steady(card, { params: o.params }), sols = tidy(st.solutions.filter((s) => s.nonNegative || card.signed), card), out = (o.outputs || card.outputs)[0], j = card.states.findIndex((s) => s.id === out), u = card.states[j].unit;
    // runs from different starting points show which steady state each start reaches
    const y0 = card.states.map((s) => (o.y0 && o.y0[s.id] != null ? o.y0[s.id] : s.y0)), series = []; let x = null;
    const top = Math.max(...sols.map((s) => Math.abs(s.x[j])), Math.abs(y0[j]), 1e-9);
    const starts = card.signed ? [-1.5, -0.8, -0.2, 0.4, 1, 1.6].map((f) => f * top) : [0.02, 0.3, 0.6, 0.9, 1.25, 1.6].map((f) => f * top);
    starts.forEach((v, i) => { try { const r = A().simulate(card, { params: o.params, y0: Object.fromEntries(card.states.map((s, k) => [s.id, k === j ? v : y0[k]])), t1: o.t1, points: 250, rtol: 1e-6, atol: 1e-9 }).result; if (r.Y[j].every(Number.isFinite)) { x = r.T; series.push({ name: i ? '' : 'runs from different starts', y: r.Y[j], thin: true }); } } catch (_e) { /* a start outside the model's reach is left out */ } });
    const lab = (s) => s.stability.label, stable = sols.filter((s) => lab(s) === 'stable'), un = sols.filter((s) => lab(s) === 'unstable');
    const levels = sols.map((s) => ({ y: s.x[j], stable: lab(s) === 'stable', name: `${lab(s).startsWith('marginal') ? 'borderline' : lab(s)} ${fmt(s.x[j])}` })), N = name(card, out), say = (l) => { const v = l.map((s) => fmt(s.x[j])); return withUnit(0, u).replace(/^0/, (v.length > 1 ? v.slice(0, -1).join(', ') + ' and ' : '') + v[v.length - 1]); };
    let answer = !sols.length ? 'No steady state was found. The model may cycle or grow without end.' : stable.length > 1 ? `There are ${['', '', 'two', 'three', 'four'][stable.length] || stable.length} places to settle: ${low(N)} ${verb(N, 'ends', 'end')} at ${say(stable)}, depending on the start.${un.length ? ` The tipping point lies at ${say(un)}.` : ''}`
      : stable.length === 1 ? `There is one stable resting point: ${low(N)} = ${say(stable)}.${un.length ? ` ${un.length === 1 ? 'Another' : 'Others'} at ${say(un)} ${un.length === 1 ? 'is' : 'are'} unstable.` : ''}` : un.length ? `${un.length === 1 ? 'The resting point' : 'All resting points'} (${say(un)}) ${un.length === 1 ? 'is' : 'are'} unstable: the smallest push drives the model away.` : `A resting point lies at ${say(sols)}, but the linear test cannot tell whether it holds.`;
    return { x, series, levels, xlabel: 'time' + (/^(–|a\.u\.)$/.test(card.timeUnit) ? '' : ' [' + card.timeUnit + ']'), unit: u, ylabel: N, answer, table: sols.map((s) => ({ x: Object.fromEntries(card.states.map((q, k) => [q.id, s.x[k]])), stability: lab(s) })),
      checks: [{ pass: sols.every((s) => s.residualNorm < 1e-6), text: `${sols.every((s) => s.residualNorm < 1e-6) ? 'At each listed point nothing changes any more' : 'At a listed point something still changes'}` }, { pass: true, text: `Searched from ${st.starts} starting points, ${st.converged} converged. The search cannot prove that no other point exists.` }], record: st.record };
  }

  /* One value is changed step by step. Grey band: range visited in the second half of a long run. Dots: steady states. */
  function scan(card, o) {
    const key = o.key || Object.keys(card.params).find((k) => card.params[k].max > card.params[k].min), P = Object.assign({}, card.params[key], o.span ? { min: o.span[0], max: o.span[1] } : {}), out = (o.outputs || card.outputs)[0], j = card.states.findIndex((s) => s.id === out);
    if (!card.params[key]) throw new Error('Choose a value to change.');
    const n = card.states.length > 8 ? 9 : 33, xs = range(P.min, P.max, n), lo = [], hi = [], dots = []; let carry = null, worst = 0, count = 0;
    const small = card.states.length <= 6 && !card.steadyOff;
    xs.forEach((v) => {
      const params = Object.assign({}, o.params, { [key]: v }), y0 = card.states.map((s, k) => (carry && o.follow ? carry[k] : (o.y0 && o.y0[s.id] != null ? o.y0[s.id] : s.y0)));
      const r = A().simulate(card, { params, y0: Object.fromEntries(card.states.map((s, k) => [s.id, y0[k]])), t1: (o.t1 || card.t1) * (card.steadyOff ? 1 : 2), points: 240, rtol: 1e-6, atol: 1e-9 }).result, half = r.Y[j].slice(card.steadyOff ? -1 : 120); carry = r.Y.map((q) => q[q.length - 1]);
      lo.push(Math.min(...half)); hi.push(Math.max(...half));
      if (small) { const st = A().steady(card, { params, starts: 10 }); st.solutions.filter((s) => s.nonNegative || card.signed).forEach((s) => { dots.push({ x: v, y: s.x[j], stable: s.stability.label === 'stable' }); worst = Math.max(worst, s.residualNorm); }); count += 1; }
    });
    const cyc = hi.map((h, i) => h - lo[i] > 0.02 * (Math.max(...hi) - Math.min(...lo) || 1)), two = xs.filter((v) => dots.filter((d) => d.x === v && d.stable).length > 1), N = name(card, out), u = card.states[j].unit, end = hi.map((h, i) => (h + lo[i]) / 2);
    const a = end[0], b = end[n - 1], d = end.map((v, i) => (i ? v - end[i - 1] : 0)), up = d.every((v) => v >= -1e-6 * Math.abs(b || 1)), down = d.every((v) => v <= 1e-6 * Math.abs(a || 1)), best = end.indexOf(Math.max(...end)), pu = P.unit === '–' ? '' : ' ' + P.unit;
    let answer; const pn = o.label || P.note || key;
    if (two.length) answer = `Between ${fmt(two[0])} and ${fmt(two[two.length - 1])}${pu} the model has two stable states. Inside that range the history decides, not only the value.`;
    else if (Math.max(...hi) - Math.min(...lo) < 1e-3 * Math.max(1e-9, Math.abs(b))) answer = `Changing ${key} hardly moves ${low(N)}.`;
    else if (up && !down) answer = `The higher ${key}, the higher ${low(N)}: from ${withUnit(nil(a, b), u)} to ${withUnit(b, u)} over this range.`; else if (down) answer = `The higher ${key}, the lower ${low(N)}: from ${withUnit(a, u)} to ${withUnit(nil(b, a), u)} over this range.`;
    else if (best > 0 && best < n - 1 && !cyc.some(Boolean)) answer = `${N} ${verb(N, 'is', 'are')} highest near ${key} = ${fmt(xs[best])}${pu}.`; else answer = `${N} ${verb(N, 'does', 'do')} not simply follow ${key}; the picture shows how it bends.`;
    if (cyc.some(Boolean) && !card.steadyOff && !two.length) { const c = xs.filter((_, i) => cyc[i]); answer += ` It has not come to rest in the long run for ${key} between ${fmt(c[0])} and ${fmt(c[c.length - 1])}.`; }
    return { x: xs, band: { lo, hi, name: card.steadyOff ? 'value at the end' : 'range in the long run' }, dots, series: [], mark: A().values(card, o.params)[key], xlabel: `${key}${P.unit === '–' ? '' : ' [' + P.unit + ']'}`, note: pn, unit: u, ylabel: N, answer,
      checks: [{ pass: true, text: `${n} values, each run for ${fmt((o.t1 || card.t1) * (card.steadyOff ? 1 : 2))} ${/^(–|a\.u\.)$/.test(card.timeUnit) ? 'time units' : card.timeUnit}` }].concat(count ? [{ pass: worst < 1e-6, text: `At ${count} values the resting point was checked: nothing changes there any more` }] : []) };
  }

  function matters(card, o) {
    const out = (o.outputs || card.outputs)[0], s = A().sensitivity(card, { params: o.params, output: out, trajectories: 20 }), rows = s.morris.rows, N = name(card, out), u = card.states.find((q) => q.id === out).unit;
    const total = rows.reduce((a, r) => a + r.muStar, 0) || 1;
    return { bars: rows.map((r) => ({ name: r.name, note: card.params[r.name].note, value: r.muStar, spread: r.sigma })), unit: u, ylabel: N,
      answer: rows[0].muStar <= 0 ? `No value changes ${low(N)} within its range.` : `${rows[0].name}${card.params[rows[0].name].note ? ' (' + card.params[rows[0].name].note.split(';')[0] + ')' : ''} matters most for ${low(N)} at the end of the run${rows[1] && rows[1].muStar > 0.5 * rows[0].muStar ? `, followed by ${rows[1].name}` : ''}.${rows.filter((r) => r.muStar < 0.03 * total).length ? ' Hardly any effect: ' + rows.filter((r) => r.muStar < 0.03 * total).map((r) => r.name).join(', ') + '.' : ''}`,
      checks: [{ pass: true, text: `${s.morris.evaluations} runs with the values spread over their ranges (Morris screening)` }, { pass: true, text: 'A long bar means a large average effect. It depends on the chosen ranges and is not proof of cause in nature.' }], record: s.record };
  }

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /* Exact stochastic simulation (Gillespie) from the reactions on the card. */
  function chance(card, o) {
    const m = root.math, params = A().values(card, o.params), fs = card.reactions.map((r) => m.compile(r.rate)), T1 = Number(o.t1 || card.t1), x = range(0, T1, 200), runs = o.runs || 40, R = rng(o.seed || 5), out = (o.outputs || card.outputs)[0], j = card.states.findIndex((s) => s.id === out);
    const y0 = card.states.map((s) => Math.round(o.y0 && o.y0[s.id] != null ? o.y0[s.id] : s.y0)), Y = []; let events = 0, neg = false;
    for (let k = 0; k < runs; k += 1) {
      const n = y0.slice(), row = []; let t = 0, i = 0; const scope = Object.assign({}, params);
      while (i < x.length) {
        card.states.forEach((s, q) => { scope[s.id] = n[q]; }); const w = fs.map((f) => Math.max(0, f.evaluate(scope))), tot = w.reduce((a, b) => a + b, 0), next = tot > 0 ? t - Math.log(1 - R()) / tot : Infinity;
        while (i < x.length && x[i] < next) { row.push(n[j]); i += 1; }
        if (next === Infinity || next > T1) { while (i < x.length) { row.push(n[j]); i += 1; } break; }
        let u = R() * tot, r = 0; while (u > w[r] && r < w.length - 1) { u -= w[r]; r += 1; } card.reactions[r].change.forEach((d, q) => { n[q] += d; if (n[q] < 0) neg = true; }); t = next; events += 1;
        if (events > 4e6) throw new Error('Too many events. Choose a smaller population or a shorter time.');
      }
      Y.push(row);
    }
    const det = A().simulate(card, { params: o.params, y0: o.y0, t1: T1, points: 200 }).result.Y[j], end = Y.map((r) => r[r.length - 1]), zero = end.filter((v) => v === 0).length, mean = end.reduce((a, b) => a + b, 0) / runs, N = name(card, out);
    const peaks = Y.map((r) => Math.max(...r)), answer = card.id === 'epidemic' && out === 'I' ? `The peak lies between ${Math.min(...peaks)} and ${Math.max(...peaks)} infected in ${runs} runs of the same outbreak.` : `In ${runs} runs with the same rules, ${zero ? `${zero} end at zero` : 'none ends at zero'}. The average end is ${fmt(mean)}; the rule without chance gives ${fmt(det[det.length - 1])}.`;
    return { x, series: Y.map((y, i) => ({ name: i ? '' : 'single runs', y, thin: true, step: true })).concat([{ name: 'without chance', y: det, heavy: true }]), xlabel: 'time [' + card.timeUnit + ']', unit: card.states[j].unit, ylabel: N, answer, zero, mean, peaks,
      checks: [{ pass: !neg, text: 'Counts stay whole and never below zero' }, { pass: true, text: `Exact stochastic simulation, ${events.toLocaleString('en')} events, seed ${o.seed || 5}` }] };
  }

  /* Least squares in the logarithm of positive values (Levenberg–Marquardt); standard errors from the local curvature. */
  function fit(card, o) {
    const D = o.data, keys = o.keys, j = card.states.findIndex((s) => s.id === D.state); if (j < 0) throw new Error('Choose what was measured.'); if (!keys || !keys.length) throw new Error('Choose at least one value to estimate.'); if (D.t.length < keys.length + 1) throw new Error(`${D.t.length} points cannot estimate ${keys.length} values.`);
    const base = A().values(card, o.params), T = Math.max(...D.t), log = keys.map((k) => card.params[k].min > 0 && base[k] > 0), enc = (v, i) => (log[i] ? Math.log(v) : v), dec = (v, i) => (log[i] ? Math.exp(v) : v); let evals = 0;
    const pred = (q, grid) => { evals += 1; const params = Object.assign({}, base); keys.forEach((k, i) => { params[k] = dec(q[i], i); }); const r = A().simulate(card, { params, y0: o.y0, t1: grid ? grid : T, points: 400, rtol: 1e-7, atol: 1e-10 }).result; return grid ? r : D.t.map((t) => { const u = t / T * 399, i = Math.min(398, Math.floor(u)); return r.Y[j][i] + (u - i) * (r.Y[j][i + 1] - r.Y[j][i]); }); };
    const res = (q) => pred(q).map((v, i) => v - D.y[i]), ss = (r) => r.reduce((a, b) => a + b * b, 0);
    const jac = (q, r0) => keys.map((_, k) => { const h = 1e-4 * Math.max(1, Math.abs(q[k])), p = q.slice(); p[k] += h; const r1 = res(p); return r1.map((v, i) => (v - r0[i]) / h); });
    const solve = (M, b) => { const n = b.length, a = M.map((r, i) => r.concat(b[i])); for (let i = 0; i < n; i += 1) { let p = i; for (let k = i + 1; k < n; k += 1) if (Math.abs(a[k][i]) > Math.abs(a[p][i])) p = k; [a[i], a[p]] = [a[p], a[i]]; if (Math.abs(a[i][i]) < 1e-300) return null; for (let k = 0; k < n; k += 1) if (k !== i) { const f = a[k][i] / a[i][i]; for (let c = i; c <= n; c += 1) a[k][c] -= f * a[i][c]; } } return a.map((r, i) => r[n] / r[i]); };
    const from = (q0) => { let q = q0, r = res(q), s = ss(r), mu = 1e-2; for (let it = 0; it < 60; it += 1) { const J = jac(q, r), H = J.map((a) => J.map((b) => a.reduce((t, v, i) => t + v * b[i], 0))), g = J.map((a) => a.reduce((t, v, i) => t + v * r[i], 0)); let ok = false, rel = 0; for (let tr = 0; tr < 8 && !ok; tr += 1) { const st = solve(H.map((row, i) => row.map((v, k) => (i === k ? v * (1 + mu) + 1e-14 : v))), g.map((v) => -v)); if (st) { const p = q.map((v, i) => v + Math.max(-1.5, Math.min(1.5, st[i]))); let r2 = null; try { r2 = res(p); } catch (_e) { /* step left the model's range */ } if (r2 && r2.every(Number.isFinite) && ss(r2) < s) { rel = (s - ss(r2)) / s; q = p; r = r2; s = ss(r2); mu = Math.max(1e-9, mu / 5); ok = true; } } if (!ok) mu *= 6; } if (!ok || rel < 1e-10) break; } return { q, r, s }; };
    const R = rng(3), tries = [keys.map((k, i) => enc(base[k], i))]; for (let k = 0; k < 4; k += 1) tries.push(tries[0].map((v, i) => v + (log[i] ? 1.2 : Math.max(1, Math.abs(v))) * (R() - 0.5))); const fits = tries.map((q) => { try { return from(q); } catch (_e) { return null; } }).filter(Boolean).sort((a, b) => a.s - b.s), best = fits[0]; if (!best) throw new Error('The model could not be run at these values.');
    const J = jac(best.q, best.r), H = J.map((a) => J.map((b) => a.reduce((t, v, i) => t + v * b[i], 0))), dof = D.t.length - keys.length, s2 = best.s / dof, cov = keys.map((_, c) => solve(H, keys.map((_, i) => (i === c ? 1 : 0)))), good = cov.every((c) => c && c.every(Number.isFinite)) && cov.every((c, i) => c[i] >= 0);
    const est = keys.map((k, i) => { const v = dec(best.q[i], i), se = good ? Math.sqrt(cov[i][i] * s2) : Infinity; return { key: k, value: v, se: log[i] ? v * se : se, rel: log[i] ? se : se / Math.max(1e-12, Math.abs(v)) }; }); let corr = 0, pair = null; if (good) keys.forEach((a, i) => keys.forEach((b, k) => { if (k > i) { const c = cov[i][k] / Math.sqrt(cov[i][i] * cov[k][k]); if (Math.abs(c) > Math.abs(corr)) { corr = c; pair = [a, b]; } } }));
    const mean = D.y.reduce((a, b) => a + b, 0) / D.y.length, r2 = 1 - best.s / (D.y.reduce((a, b) => a + (b - mean) ** 2, 0) || 1), loose = est.filter((e) => !(e.rel < 0.5)), tr = pred(best.q, T);
    return { x: tr.T, series: [{ name: 'model', y: tr.Y[j], heavy: true }], points: D.t.map((t, i) => [t, D.y[i]]), xlabel: 'time' + (/^(–|a\.u\.)$/.test(card.timeUnit) ? '' : ' [' + card.timeUnit + ']'), unit: card.states[j].unit, ylabel: name(card, D.state), est, sse: best.s, r2, corr, params: Object.fromEntries(est.map((e) => [e.key, e.value])),
      answer: `The model explains ${(100 * Math.max(0, r2)).toFixed(1)} % of the variation in the data.${loose.length ? ` The data do not pin down ${loose.map((e) => e.key).join(' and ')}.` : pair && Math.abs(corr) > 0.95 ? ` ${pair[0]} and ${pair[1]} trade off against each other, so read them together.` : ''}${r2 > 0.8 ? ' A good fit does not show that the mechanism is right.' : ' It does not describe these data well.'}`,
      checks: [{ pass: fits.filter((f) => f.s < best.s * 1.01 + 1e-12).length > 1, text: `${fits.filter((f) => f.s < best.s * 1.01 + 1e-12).length} of ${tries.length} starts reach the same best fit` }, { pass: good && !loose.length, text: good ? `Every estimate has a relative standard error ${loose.length ? 'to look at: ' + loose.map((e) => e.key + ' ' + (100 * e.rel).toFixed(0) + ' %').join(', ') : 'below 50 %'}` : 'The data cannot separate these values' }, { pass: true, text: `Least squares on ${D.t.length} points, ${evals} runs. Errors assume independent, equal noise.` }] };
  }

  /* "Write your own": one line per statement.  dx/dt = …   name = number [low, high]   x(0) = number   time = number unit */
  function parse(text) {
    const eq = {}, init = {}, par = {}, order = []; let t1 = 50, unit = 'a.u.', title = 'My model'; const err = (i, m) => { const e = new Error(`Line ${i + 1}: ${m}`); e.line = i; throw e; }, NUM = '[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?', ID = '[A-Za-z][A-Za-z0-9_]*';
    String(text).split('\n').forEach((raw, i) => {
      const [body, note = ''] = raw.split('#'), l = body.trim(); let m; if (!l) { if (i === 0 && note.trim()) title = note.trim(); return; }
      if ((m = l.match(new RegExp(`^d\\s*(${ID})\\s*/\\s*dt\\s*=\\s*(.+)$`)))) { if (eq[m[1]]) err(i, `${m[1]} has two equations.`); eq[m[1]] = { src: m[2].replace(/\*\*/g, '^'), line: i, note: note.trim() }; order.push(m[1]); }
      else if ((m = l.match(new RegExp(`^(${ID})\\s*\\(\\s*0\\s*\\)\\s*=\\s*(${NUM})$`)))) init[m[1]] = Number(m[2]);
      else if ((m = l.match(new RegExp(`^time\\s*=\\s*(${NUM})\\s*(.*)$`)))) { t1 = Number(m[1]); unit = m[2].trim() || 'a.u.'; if (!(t1 > 0)) err(i, 'time must be above zero.'); }
      else if ((m = l.match(new RegExp(`^(${ID})\\s*=\\s*(${NUM})\\s*(?:\\[\\s*(${NUM})\\s*,\\s*(${NUM})\\s*\\])?$`)))) { const v = Number(m[2]), lo = m[3] != null ? Number(m[3]) : Math.min(v / 5, v * 3), hi = m[4] != null ? Number(m[4]) : Math.max(v / 5, v * 3) || 1; if (lo > hi) err(i, 'the low end is above the high end.'); if (['t', 'time', 'e', 'pi', 'i'].includes(m[1])) err(i, `${m[1]} already has a meaning; choose another name.`); par[m[1]] = { value: v, min: lo, max: hi, unit: '–', status: 'assumed', note: note.trim() }; }
      else err(i, `"${l}" is not understood. Write dx/dt = …, k = 0.5, x(0) = 1 or time = 50.`);
    });
    if (!order.length) throw new Error('Write at least one line that starts with dx/dt =.'); if (order.length > 20) throw new Error('At most 20 equations.');
    order.forEach((s) => { if (par[s]) throw new Error(`${s} is both a changing quantity and a fixed value.`); let node; try { node = root.math.parse(eq[s].src); } catch (e) { err(eq[s].line, 'the formula cannot be read (' + e.message + ').'); }
      const allowed = new Set(['exp', 'log', 'sqrt', 'abs', 'min', 'max', 'sin', 'cos', 'tan', 'tanh', 'pi', 'e', 't'].concat(order, Object.keys(par))); node.traverse((q) => { if (q.isSymbolNode && !allowed.has(q.name)) err(eq[s].line, `${q.name} has no value yet. Add a line such as ${q.name} = 1.`); if (q.isAssignmentNode || q.isFunctionAssignmentNode || q.isAccessorNode || q.isBlockNode) err(eq[s].line, 'only formulas are allowed here.'); }); });
    Object.keys(init).forEach((k) => { if (!eq[k]) throw new Error(`${k}(0) is set, but there is no equation d${k}/dt.`); });
    return { id: 'own', subject: 'own', title, question: '', states: order.map((s) => ({ id: s, name: s, unit: 'a.u.', y0: init[s] != null ? init[s] : 1 })), params: par, eqs: order.map((s) => eq[s].src), t1, timeUnit: unit, outputs: order.slice(0, 4), signed: true, checks: [], sources: 'Your own model.' };
  }
  /* the moving pictures: a solved run plus the moments at which dots move, or many solved runs from many starts */
  function live(card, o) {
    const L = root.FokoLiveModel || require('./live-model.js'), k = L.kind(card.id), r = time(card, o); r.live = { kind: k, p: Object.fromEntries(Object.entries(card.params).map(([a, q]) => [a, o.params && o.params[a] != null ? o.params[a] : q.value])) };
    if (k === 'dots') { const p = r.live.p, sim = A().simulate(card, { params: o.params, y0: o.y0, t1: o.t1, points: 2000 }).result, m = L.moments(card.id, sim.T, sim.Y, card.states.map((s) => s.id), p); Object.assign(r.live, { moves: m.list, first: m.first }); r.checks = r.checks.concat([{ pass: m.worst < 3, text: Object.keys(m.first).length ? `${m.list.length} moves drawn; in every pool the number of dots stays within ${Math.ceil(m.worst)} of the solution` : `${m.list.length} moves drawn, each when the solution has carried that much` }]); }
    if (k === 'swarm') { const s = L.swarm(card, A().simulate, o); Object.assign(r.live, s); r.checks = [{ pass: s.lost === 0, text: `${s.runs.length} starting points, each followed with the full equations` }].concat(r.checks); }
    return r;
  }
  const OPS = { time, live, settle, scan, matters, chance, fit };
  const api = Object.assign({ OPS, describe, parse, fmt, range, rng, run(op, card, o) { cards.validate(card); if (!OPS[op]) throw new Error('Unknown question.'); return OPS[op](card, o || {}); } });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoOps = api;
}(typeof self !== 'undefined' ? self : globalThis));
