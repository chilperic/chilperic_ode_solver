/* The Limits lab: what can be known from inside. A plane met by a creature on a line, an attractor seen through one number,
 * two growth laws behind the same points, a forecast that people read. No page elements here, so the tests can run it. */
(function (root) {
  'use strict';
  /* ── Visitors from the plane. chords(id, y): the pieces of the line that a visitor covers at height y ── */
  const disc = (cx, cy, r, y) => { const d = r * r - (y - cy) ** 2; return d > 0 ? [[cx - Math.sqrt(d), cx + Math.sqrt(d)]] : []; };
  const without = (a, b) => (!a.length ? [] : !b.length ? a : [[a[0][0], b[0][0]], [b[0][1], a[0][1]]]);
  const lens = (r, h) => r * r * Math.acos(h / r) - h * Math.sqrt(r * r - h * h); // part of a disc beyond a straight cut at distance h
  const VISITORS = {
    ball: { name: 'a full round', chords: (y) => disc(0, 0, 1, y), area: Math.PI },
    ring: { name: 'a ring', chords: (y) => without(disc(0, 0, 1, y), disc(0, 0, 0.6, y)), area: Math.PI * (1 - 0.36) },
    pair: { name: 'two separate rounds', chords: (y) => [...disc(-0.7, 0, 0.55, y), ...disc(0.7, 0, 0.55, y)], area: 2 * Math.PI * 0.55 ** 2 },
    horseshoe: { name: 'a horseshoe', chords: (y) => (y > 0.45 ? [] : without(disc(0, 0, 1, y), disc(0, 0, 0.55, y))), area: Math.PI * (1 - 0.55 ** 2) - (lens(1, 0.45) - lens(0.55, 0.45)) },
  };
  /* A visitor stretched `tall` times moves down through the line with `speed`. At time t the line cuts it at this height of the unstretched shape. */
  const cut = (id, tall, speed, t) => VISITORS[id].chords(-1 + speed * t / tall);
  const stay = (tall, speed) => 2 * tall / speed;

  /* ── The Lorenz system seen through one number ── */
  let track = null;
  function butterfly() {
    if (track) return track; const f = ([x, y, z]) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], h = 0.01, add = (a, b, k) => a.map((v, i) => v + k * b[i]); let s = [1, 1, 20]; track = [];
    for (let i = 0; i < 9000; i += 1) { const a = f(s), b = f(add(s, a, h / 2)), c = f(add(s, b, h / 2)), d = f(add(s, c, h)); s = s.map((v, j) => v + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); if (i >= 1000) track.push(s); }
    return track;
  }
  /* Guess the whole state from the shadow alone: find the most similar moment in the past of the shadow and take the state of that moment.
   * The result is the average miss, as a share of the miss of a blind guess. `lag` in steps of 0.01; `memory` = how many earlier looks are used. */
  function guessState(k, lag, memory) {
    const S = butterfly(), from = lag * 2, look = (i) => Array.from({ length: memory + 1 }, (_, j) => S[i - j * lag][k]), far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])); let miss = 0, blind = 0, n = 0;
    const seen = []; for (let i = from; i < S.length; i += 2) seen.push([i, look(i)]);
    for (let m = 0; m < seen.length; m += 23) { const [i, a] = seen[m]; let best = Infinity, at = 0; for (const [j, b] of seen) { if (Math.abs(i - j) < 100) continue; let d = 0; for (let q = 0; q <= memory; q += 1) d += (a[q] - b[q]) ** 2; if (d < best) { best = d; at = j; } } miss += far(S[i], S[at]); blind += far(S[i], S[(i + 3571) % S.length]); n += 1; }
    return { miss: miss / blind, n };
  }

  /* ── Two growth laws and the same points ── */
  const LAWS = {
    logistic: { name: 'logistic', f: ([a, K, r], t) => K / (1 + (K / a - 1) * Math.exp(-r * t)), truth: [5, 100, 0.5], tries: [[5, 100, 0.5], [4, 40, 0.8], [6, 250, 0.35]] },
    gompertz: { name: 'Gompertz', f: ([a, K, r], t) => K * Math.exp(Math.log(a / K) * Math.exp(-r * t)), truth: [5, 100, 0.25], tries: [[5, 100, 0.25], [4, 50, 0.4], [5, 400, 0.12]] },
  };
  function dice(seed) { let a = seed >>> 0; const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); }
  const measure = (law, last, noise, seed) => { const g = dice(seed), L = LAWS[law]; return Array.from({ length: 10 }, (_, i) => { const t = last * i / 9; return [t, L.f(L.truth, t) + noise * g()]; }); };
  function solve3(A, b) { const m = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < 3; c += 1) { let p = c; for (let r = c + 1; r < 3; r += 1) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r; [m[c], m[p]] = [m[p], m[c]]; if (Math.abs(m[c][c]) < 1e-300) return null; for (let r = 0; r < 3; r += 1) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k < 4; k += 1) m[r][k] -= f * m[c][k]; } } return m.map((r, i) => r[3] / r[i]); }
  /* least squares (Levenberg and Marquardt) on the logarithms of the three values, from three starting points */
  function fit(law, pts) {
    const L = LAWS[law], val = (q) => q.map(Math.exp), sse = (q) => pts.reduce((s, [t, y]) => s + (L.f(val(q), t) - y) ** 2, 0), ok = (q) => q.every((v) => v > -7 && v < 12); let best = { sse: Infinity };
    for (const s0 of L.tries) {
      let q = s0.map(Math.log), e = sse(q), mu = 0.01;
      for (let k = 0; k < 120; k += 1) {
        const p = val(q), J = pts.map(([t]) => { const y = L.f(p, t); return [0, 1, 2].map((i) => { const z = q.slice(); z[i] += 1e-6; return (L.f(val(z), t) - y) / 1e-6; }); }), r = pts.map(([t, y]) => y - L.f(p, t));
        const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => J.reduce((s, w) => s + w[i] * w[j], 0))), b = [0, 1, 2].map((i) => J.reduce((s, w, n) => s + w[i] * r[n], 0)); let moved = false, gain = 0;
        for (let m = 0; m < 12 && !moved; m += 1) { const d = solve3(A.map((w, i) => w.map((v, j) => (i === j ? v * (1 + mu) + 1e-12 : v))), b), z = d && q.map((v, i) => v + d[i]); if (z && ok(z) && sse(z) < e) { const n = sse(z); gain = e - n; e = n; q = z; mu = Math.max(1e-9, mu / 5); moved = true; } else mu *= 4; }
        if (!moved || gain < 1e-10 * (e + 1e-12)) break;
      }
      if (e < best.sse) best = { sse: e, p: val(q) };
    }
    return best;
  }
  /* how often the better fit is the wrong law, when the true law is known */
  function mistaken(last, noise, runs) { let wrong = 0; for (let k = 0; k < runs; k += 1) { const law = k % 2 ? 'gompertz' : 'logistic', p = measure(law, last, noise, 1000 + k); if ((fit('logistic', p).sse <= fit('gompertz', p).sse ? 'logistic' : 'gompertz') !== law) wrong += 1; } return wrong / runs; }

  /* ── A forecast that people read. p: the share that is announced; the answer is the share that comes ── */
  const crowd = (kind, k, p) => { const side = kind === 'follow' ? 1 : -1, s = k === Infinity ? (side * (p - 0.6) > 0 || (side < 0 && p === 0.6) ? 1 : 0) : 1 / (1 + Math.exp(-side * k * (p - 0.6))); return 0.1 + 0.8 * s; };
  /* forecasts that come true: p = crowd(p). A jump over the diagonal is not one. */
  function honest(kind, k) {
    const g = (p) => crowd(kind, k, p) - p, out = [], N = 2000; for (let i = 0; i < N; i += 1) { let a = i / N, b = (i + 1) / N; if (g(a) === 0) { out.push(a); continue; } if (g(a) * g(b) >= 0) continue; for (let m = 0; m < 60; m += 1) { const c = (a + b) / 2; if (g(a) * g(c) <= 0) b = c; else a = c; } if (Math.abs(g(a)) < 1e-6 || Math.abs(g(b)) < 1e-6) out.push((a + b) / 2); }
    return out.map((p) => { const slope = k === Infinity ? 0 : (crowd(kind, k, p + 1e-6) - crowd(kind, k, p - 1e-6)) / 2e-6; return { p, slope, reached: Math.abs(slope) < 1 }; });
  }
  const correct = (kind, k, p, n) => { const out = [p]; for (let i = 0; i < n; i += 1) out.push(crowd(kind, k, out[i])); return out; };

  /* ── Where to draw the border. A long row of neighbours, each fed from outside and by the two beside it (strength c < 1/2).
   * Keep n on each side and forget the rest: how wrong is the one in the middle? The exact answer is 1/cosh((n + 1) k) with cosh k = 1/(2c) ── */
  const missed = (c, n) => (c <= 0 ? 0 : 1 / Math.cosh((n + 1) * Math.acosh(1 / (2 * c))));
  const enough = (c, small) => { let n = 0; while (missed(c, n) > small && n < 1e5) n += 1; return n; };
  /* ── When to stop. Evidence comes in small noisy steps with drift m; stop as soon as you are p sure. Exact mean number of looks (Wald) ── */
  const looks = (m, p) => Math.log(p / (1 - p)) / (2 * m * m) * (2 * p - 1);
  const gain = (m, cost, p) => p - cost * looks(m, p);
  const best = (m, cost) => { let lo = 0.5, hi = 1 - 1e-9; for (let k = 0; k < 200; k += 1) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (gain(m, cost, a) < gain(m, cost, b)) lo = a; else hi = b; } return (lo + hi) / 2; };
  const api = { missed, enough, looks, gain, best, VISITORS, cut, stay, butterfly, guessState, LAWS, measure, fit, mistaken, crowd, honest, correct };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoLimits = api;
}(typeof self !== 'undefined' ? self : globalThis));
