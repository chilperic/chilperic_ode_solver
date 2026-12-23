/* What moves in "Watch it move". No page elements here: the worker and the tests run this file.
 * Three kinds. "dots": every dot stands for a fixed amount and leaves its pool when the solved flow has carried that much.
 * "swarm": many starting points, each solved like any other run. "valley": a ball on the landscape of a one-line equation. */
(function (root) {
  'use strict';
  /* x, y, w, h of a pool on a sheet of 1360 × 900; per: dots for one unit of the model; secs: seconds the film lasts */
  const DOTS = {
    'stomata-vpd': { secs: 40, strip: ['gs'], pore: true, says: 'One blue dot is 40 mmol of water. One red dot is 0.4 mmol of CO₂, a hundred times less.',
      pools: [{ id: 'air', open: true }, { id: 'leaf', open: true }],
      flows: [{ from: 'leaf', to: 'air', look: 'water', per: 1 / 40, rate: (y, p, t) => 1000 * y.gs * (t > p.tstep ? p.D2 : p.D1) / p.Pa }, { from: 'air', to: 'leaf', look: 'co2', per: 1 / 400, rate: (y, p) => p.Amax * y.gs / (y.gs + p.gh) }] },
    'mm-product': { secs: 30, per: 6, strip: ['S', 'Pr'], says: 'One dot is a sixth of a millimolar. The product sits down on the enzyme and gets in its way.',
      pools: [{ id: 'S', name: 'substrate', at: [260, 330, 400, 380], look: 'sugar' }, { id: 'Pr', name: 'product', at: [1100, 330, 400, 380], look: 'half' }],
      flows: [{ from: 'S', to: 'Pr', by: [680, 330], rate: (y, p) => p.Vmax * y.S / (p.Km * (1 + y.Pr / p.Ki) + y.S) }],
      enzymes: [{ at: [680, 330], name: 'enzyme', slow: (y, p) => 1 - (p.Km + y.S) / (p.Km * (1 + y.Pr / p.Ki) + y.S) }] },
    channel: { secs: 30, per: 12, strip: ['A', 'I', 'Pr', 'L'], says: 'Twelve dots are one millimolar. Dots that take the upper road are handed over directly and never swim free.',
      pools: [{ id: 'A', name: 'substrate', at: [170, 330, 280, 330], look: 'sugar' }, { id: 'I', name: 'swimming free', at: [680, 440, 230, 200], look: 'half' }, { id: 'Pr', name: 'product', at: [1190, 330, 280, 330], look: 'product' }, { id: 'L', name: 'lost', at: [1010, 622, 260, 90], look: 'lost' }],
      flows: [{ from: 'A', to: 'Pr', by: [430, 330], over: [680, 120], then: [930, 330], rate: (y, p) => p.f * p.V1 * y.A / (p.K1 + y.A) }, { from: 'A', to: 'I', by: [430, 330], rate: (y, p) => (1 - p.f) * p.V1 * y.A / (p.K1 + y.A) }, { from: 'I', to: 'Pr', by: [930, 330], rate: (y, p) => p.V2 * y.I / (p.K2 + y.I) }, { from: 'I', to: 'L', rate: (y, p) => p.kl * y.I }],
      enzymes: [{ at: [430, 330], name: 'enzyme 1' }, { at: [930, 330], name: 'enzyme 2' }] },
    glycolysis: { secs: 90, per: 12, strip: ['y', 'x'], says: 'Sugar comes in evenly. The split product switches the enzyme on, so the waiting sugar goes through in bursts.',
      pools: [{ id: 'in', open: true, at: [60, 330] }, { id: 'y', name: 'sugar waiting', at: [370, 330, 330, 370], look: 'sugar' }, { id: 'x', name: 'split product', at: [1000, 330, 280, 330], look: 'half' }, { id: 'out', open: true, at: [1330, 330] }],
      flows: [{ from: 'in', to: 'y', rate: (y, p) => p.b }, { from: 'y', to: 'x', by: [690, 330], rate: (y, p) => (p.a + y.x * y.x) * y.y }, { from: 'x', to: 'out', rate: (y) => y.x }],
      enzymes: [{ at: [690, 330], name: 'enzyme', on: (y, p) => y.x * y.x / (y.x * y.x + 1) }], back: { from: [884, 232], to: [716, 268], by: [790, 130], rate: (y) => Math.min(1, y.x * y.x / 2), name: 'switches it on' } },
    'tcell-generations': { secs: 36, per: 0.5, strip: ['Q0', 'D1', 'D2', 'D3'], cells: true, says: 'One picture of a cell stands for two cells. Small cells rest, large ones are awake. Grey ones die.',
      pools: [0, 1, 2, 3].flatMap((g) => [{ id: 'Q' + g, name: g ? 'after ' + g + (g > 1 ? ' divisions' : ' division') : 'at the start', at: [190 + 327 * g, 180, 290, 190], look: 'rest' }, { id: 'D' + g, at: [190 + 327 * g, 480, 290, 250], look: 'awake' }]).concat({ id: 'gone', open: true }),
      flows: [0, 1, 2, 3].flatMap((g) => [{ from: 'Q' + g, to: 'D' + g, rate: (y, p) => p.a * y['Q' + g] }, { from: 'D' + g, to: 'gone', look: 'dead', rate: (y, p) => p.m * y['D' + g] }].concat(g < 3 ? [{ from: 'D' + g, to: 'Q' + (g + 1), gives: 2, rate: (y, p) => p.d * y['D' + g] }] : [])) },
  };

  /* the moments at which each flow has carried one more dot; the amount is added up along the solved curve */
  function moments(id, T, Y, ids, p) {
    const S = DOTS[id], n = T.length, at = (i) => Object.fromEntries(ids.map((k, j) => [k, Y[j][i]])), ys = T.map((_, i) => at(i)), list = [];
    const totals = S.flows.map((f, k) => {
      const per = f.per || S.per, r = ys.map((y, i) => Math.max(0, f.rate(y, p, T[i]))); let c = 0, next = 0.5;
      for (let i = 1; i < n; i += 1) { const add = (r[i] + r[i - 1]) / 2 * (T[i] - T[i - 1]) * per; while (c + add >= next) { list.push([T[i - 1] + (T[i] - T[i - 1]) * (next - c) / add, k]); next += 1; } c += add; }
      return c / per;
    });
    list.sort((a, b) => a[0] - b[0]);
    /* how far the counted dots are from the solution, at every moment and in every pool */
    const first = {}, now = {}; S.pools.filter((q) => !q.open).forEach((q) => { now[q.id] = first[q.id] = Math.round(ys[0][q.id] * S.per); }); let worst = 0, e = 0;
    for (let i = 0; i < n; i += 1) { while (e < list.length && list[e][0] <= T[i]) { const f = S.flows[list[e][1]]; if (f.from in now) now[f.from] -= 1; if (f.to in now) now[f.to] += f.gives || 1; e += 1; } Object.keys(now).forEach((k) => { worst = Math.max(worst, Math.abs(now[k] - ys[i][k] * S.per)); }); }
    return { list, first, worst, totals };
  }

  /* Many starts need speed: the formulas are turned into one plain function and stepped with the Dormand–Prince 5(4) pair.
   * tests/app-live.mjs compares it with the solver that every other question uses. Only sums, products, powers, comparisons and known functions pass. */
  const FN = ['exp', 'log', 'sqrt', 'abs', 'min', 'max', 'sin', 'cos', 'tan', 'tanh'];
  function rates(card, p) {
    const ids = card.states.map((s) => s.id), js = (n) => {
      if (n.isConstantNode) return `(${Number(n.value)})`; if (n.isParenthesisNode) return js(n.content);
      if (n.isSymbolNode) { const i = ids.indexOf(n.name); if (i >= 0) return `y[${i}]`; if (n.name in p) return `(${Number(p[n.name])})`; if (n.name === 't') return 't'; if (n.name === 'pi') return 'Math.PI'; if (n.name === 'e') return 'Math.E'; }
      if (n.isOperatorNode) { const a = n.args.map(js); if (a.length === 1 && '+-'.includes(n.op)) return `(${n.op}${a[0]})`; if (n.op === '^') return `Math.pow(${a.join()})`; if (['+', '-', '*', '/', '>', '<', '>=', '<='].includes(n.op)) return `(${a.join(n.op)})`; }
      if (n.isFunctionNode && FN.includes(n.fn.name)) return `Math.${n.fn.name}(${n.args.map(js).join()})`;
      throw new Error('This formula cannot be drawn as a moving picture.'); };
    return new Function('t', 'y', 'd', card.eqs.map((q, i) => `d[${i}]=${js(root.math.parse(q))};`).join(''));
  }
  const DP = [[1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]], DC = [0.2, 0.3, 0.8, 8 / 9, 1, 1], DE = [71 / 57600, 0, -71 / 16695, 71 / 1920, -17253 / 339200, 22 / 525, -1 / 40];
  function follow(f, y0, T1, points) {
    const n = y0.length, T = Float64Array.from({ length: points }, (_, i) => T1 * i / (points - 1)), Y = y0.map((v) => { const a = new Float64Array(points); a[0] = v; return a; }), k = Array.from({ length: 7 }, () => new Float64Array(n)), z = new Float64Array(n); let y = Float64Array.from(y0), t = 0, h = T1 / points / 4, tries = 0; f(0, y, k[0]);
    for (let q = 1; q < points; q += 1) while (t < T[q] - 1e-12 * T1) {
      if ((tries += 1) > 400000) throw new Error('too many steps'); const s = Math.min(h, T[q] - t);
      for (let a = 0; a < 6; a += 1) { for (let j = 0; j < n; j += 1) { let v = 0; for (let b = 0; b <= a; b += 1) v += DP[a][b] * k[b][j]; z[j] = y[j] + s * v; } f(t + DC[a] * s, z, k[a + 1]); }
      let e = 0; for (let j = 0; j < n; j += 1) { let v = 0; for (let b = 0; b < 7; b += 1) v += DE[b] * k[b][j]; e = Math.max(e, Math.abs(s * v) / (1e-9 + 1e-7 * Math.max(Math.abs(y[j]), Math.abs(z[j])))); }
      if (!Number.isFinite(e)) { h = s / 10; if (h < 1e-14 * T1) throw new Error('runs away'); f(t, y, k[0]); continue; }
      if (e <= 1) { t += s; y.set(z); k[0].set(k[6]); if (s === h || e > 0.1) h = s * Math.min(4, 0.9 * (e || 1e-4) ** -0.2); if (t >= T[q] - 1e-12 * T1) for (let j = 0; j < n; j += 1) Y[j][q] = y[j]; } else h = s * Math.max(0.2, 0.9 * e ** -0.2);
    }
    return { T, Y };
  }

  /* where the swarm starts. A cloud smaller than a grain for the weather, the whole picture for the others. */
  const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const SWARM = {
    lorenz: { plane: ['x', 'z'], n: 36, T: 40, secs: 56, start: (r) => ({ x: -8 + 0.02 * (r() - 0.5), y: -8 + 0.02 * (r() - 0.5), z: 27 + 0.02 * (r() - 0.5) }) },
    vanderpol: { plane: ['x', 'v'], n: 60, T: 30, secs: 40, start: (r, p) => ({ x: 6 * r() - 3, v: (2 * r() - 1) * (2 + 1.4 * p.mu) }) },
    nerve: { plane: ['V', 'w'], n: 60, T: 140, secs: 36, start: (r) => ({ V: 5 * r() - 2.5, w: 3 * r() - 1 }) },
    'predator-prey': { plane: ['x', 'y'], n: 36, T: 80, secs: 40, start: (r, p) => ({ x: p.K * (0.03 + 0.95 * r()), y: (0.05 + 1.6 * r()) * p.r / p.a }) },
    toggle: { plane: ['u', 'v'], n: 90, T: 30, secs: 26, start: (r, p) => ({ u: r() * Math.max(p.a1, p.a2) * 1.05, v: r() * Math.max(p.a1, p.a2) * 1.05 }) },
    epidemic: { plane: ['S', 'I'], n: 40, T: 120, secs: 26, start: (r) => { const S = 1000 * r(), I = 5 + (1000 - S) * 0.25 * r(); return { S, I, R: Math.max(0, 1000 - S - I) }; } },
    glycolysis: { plane: ['x', 'y'], n: 50, T: 60, secs: 50, start: (r) => ({ x: 0.05 + 2.4 * r(), y: 0.1 + 3.4 * r() }) },
  };
  function swarm(card, simulate, o) {
    const p = Object.fromEntries(Object.entries(card.params).map(([k, q]) => [k, o.params && o.params[k] != null ? o.params[k] : q.value])), r = rnd(7), ids = card.states.map((s) => s.id); let W = SWARM[card.id];
    if (!W) { /* your own model: start around the path of the model itself */
      if (ids.length < 2) throw new Error('This picture needs two equations. Add a second line that starts with dy/dt =.');
      const q = simulate(card, { params: o.params, y0: o.y0, t1: o.t1, points: 200 }).result, box = [0, 1].map((j) => { const lo = Math.min(...q.Y[j]), hi = Math.max(...q.Y[j]), m = 0.35 * (hi - lo) || 0.5; return [lo >= 0 ? Math.max(0, lo - m) : lo - m, hi + m]; });
      W = { plane: ids.slice(0, 2), n: 40, T: o.t1 || card.t1, secs: 30, start: () => ({ [ids[0]]: box[0][0] + r() * (box[0][1] - box[0][0]), [ids[1]]: box[1][0] + r() * (box[1][1] - box[1][0]) }) };
    }
    const f = rates(card, p), runs = [], points = card.id === 'lorenz' ? 2400 : card.id === 'vanderpol' ? 1500 : 500; let T = null, lost = 0;
    for (let i = 0; i < W.n; i += 1) { try { const y0 = Object.assign({}, o.y0, W.start(r, p)), s = follow(f, card.states.map((q) => (y0[q.id] != null ? y0[q.id] : q.y0)), W.T, points); T = s.T; runs.push(W.plane.map((k) => Float32Array.from(s.Y[ids.indexOf(k)]))); } catch (_e) { lost += 1; } }
    if (!runs.length) throw new Error('No start could be followed with these values.');
    /* resting places: ends that no longer move, gathered into groups */
    const m = T.length - 1, k = Math.floor(m * 0.93), size = [0, 1].map((j) => { let lo = Infinity, hi = -Infinity; runs.forEach((q) => q[j].forEach((v) => { if (v < lo) lo = v; if (v > hi) hi = v; })); return [lo, hi]; }), far = (a, b) => Math.hypot(...[0, 1].map((j) => (a[j] - b[j]) / (size[j][1] - size[j][0] || 1))), ends = [], group = runs.map((q) => {
      const e = [q[0][m], q[1][m]]; if (far(e, [q[0][k], q[1][k]]) > 0.01) return -1; let g = ends.findIndex((x) => far(x.at, e) < 0.04); if (g < 0) { ends.push({ at: e, n: 0 }); g = ends.length - 1; } ends[g].n += 1; return g; });
    let apart = null; if (card.id === 'lorenz') for (let i = 0; i <= m && apart === null; i += 1) { let lo = Infinity, hi = -Infinity; runs.forEach((q) => { lo = Math.min(lo, q[0][i]); hi = Math.max(hi, q[0][i]); }); if (hi - lo > 10) apart = T[i]; }
    return { T: Float32Array.from(T), runs, group, ends, box: size, plane: W.plane, secs: W.secs, lost, apart };
  }

  /* one equation dx/dt = f(x) is a ball in thick honey on the landscape V, because f is the slope of V turned round */
  const VALLEY = {
    schlogl: { lo: 0, hi: 3, speed: 1.6, f: (x, p) => p.k1 * x * x - p.k2 * x ** 3 + p.k3 - p.k4 * x, V: (x, p) => -(p.k1 * x ** 3 / 3 - p.k2 * x ** 4 / 4 + p.k3 * x - p.k4 * x * x / 2) },
  };
  function rests(id, p) { const L = VALLEY[id], out = [], N = 1200, hi = 12, g = (i) => hi * i / N + 1e-6; for (let i = 0; i < N; i += 1) { let a = g(i), b = g(i + 1); const fa = L.f(a, p), fb = L.f(b, p); if (fa === 0 || fa * fb >= 0) continue; for (let k = 0; k < 60; k += 1) { const m = (a + b) / 2; if (L.f(a, p) * L.f(m, p) <= 0) b = m; else a = m; } out.push({ x: (a + b) / 2, stable: fa > 0 }); } return out; }
  function roll(id, x, p, dt) { const f = VALLEY[id].f, n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; for (let i = 0; i < n; i += 1) { const a = f(x, p), b = f(x + h / 2 * a, p), c = f(x + h / 2 * b, p), d = f(x + h * c, p); x += h / 6 * (a + 2 * b + 2 * c + d); } return x; }

  const kind = (id) => (DOTS[id] ? 'dots' : VALLEY[id] ? 'valley' : 'swarm');
  const api = { DOTS, SWARM, VALLEY, moments, swarm, rates, follow, rests, roll, kind };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoLiveModel = api;
}(typeof self !== 'undefined' ? self : globalThis));
