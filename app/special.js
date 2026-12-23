/* Models that are not systems of rate equations: seeds, family trees, gene drift and reaction–diffusion patterns. DOM-free. */
(function (root) {
  'use strict';
  const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* Seeds: seed k sits at angle k·angle and radius sqrt(k) (Vogel 1979). Evenness: smallest gap between neighbours, relative to the golden angle. */
  const GOLD = 180 * (3 - Math.sqrt(5));
  const seeds = (angle, n) => Array.from({ length: n }, (_, k) => { const r = Math.sqrt(k + 0.5), a = k * angle * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; });
  function gap(angle, n) { const p = seeds(angle, n), g = []; for (let i = Math.floor(n / 4); i < n; i += 1) { let m = 1e9; for (let j = 0; j < n; j += 1) if (i !== j) { const d = (p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2; if (d < m) m = d; } g.push(m); } return Math.sqrt(Math.min(...g)); }

  /* Family trees: a cell divides with probability p, otherwise dies (Galton–Watson). Extinction = min(1, (1-p)/p). */
  function families(p, generations, trees, seed) {
    const R = rng(seed), sizes = []; let dead = 0;
    const show = []; for (let k = 0; k < trees; k += 1) { let level = [null], nodes = [{ g: 0, parent: -1 }], ids = [0], alive = 1; for (let g = 1; g <= generations && ids.length; g += 1) { const next = []; ids.forEach((id) => { if (R() < p) { for (let c = 0; c < 2; c += 1) if (nodes.length < 4000) { nodes.push({ g, parent: id }); next.push(nodes.length - 1); } } }); ids = next; alive = ids.length; } if (!alive) dead += 1; sizes.push(alive); if (show.length < 12) show.push(nodes); level = null; }
    return { trees: show, sizes, dead: dead / trees, theory: Math.min(1, (1 - p) / p) };
  }
  /* extinction within g generations: iterate q -> (1-p) + p q² */
  const goneBy = (p, g) => { let q = 0; for (let i = 0; i < g; i += 1) q = (1 - p) + p * q * q; return q; };

  /* Wright–Fisher drift of a new variant with advantage s in N gene copies. Kimura (1962) for the chance to take over. */
  function binomial(n, p, R) { if (p <= 0) return 0; if (p >= 1) return n; let k = 0; for (let i = 0; i < n; i += 1) if (R() < p) k += 1; return k; }
  function drift(N, s, runs, seed) {
    const R = rng(seed), paths = []; let won = 0, lost = 0; const cap = 12 * N;
    for (let r = 0; r < runs; r += 1) { let x = 1, t = 0; const path = [1 / N]; while (x > 0 && x < N && t < cap) { const f = x / N; x = binomial(N, f * (1 + s) / (1 + s * f), R); t += 1; if (r < 60) path.push(x / N); } if (x === N) won += 1; else if (x === 0) lost += 1; if (r < 60) paths.push(path); }
    const theory = Math.abs(s) < 1e-9 ? 1 / N : (1 - Math.exp(-2 * s)) / (1 - Math.exp(-2 * N * s));
    return { paths, won: won / runs, lost: lost / runs, theory, runs };
  }

  /* Gray–Scott patterns on a periodic grid; forward Euler, five-point Laplacian, h = 1, dt = 1. */
  function patterns(n, seed) {
    let u = new Float32Array(n * n).fill(1), v = new Float32Array(n * n), u2 = new Float32Array(n * n), v2 = new Float32Array(n * n); const R = rng(seed);
    for (let k = 0; k < 14; k += 1) { const cx = Math.floor(R() * n), cy = Math.floor(R() * n); for (let dy = -4; dy <= 4; dy += 1) for (let dx = -4; dx <= 4; dx += 1) { const i = ((cy + dy + n) % n) * n + (cx + dx + n) % n; u[i] = 0.5; v[i] = 0.25 + 0.05 * R(); } }
    const Du = 0.16, Dv = 0.08;
    return { n, get v() { return v; }, get u() { return u; }, step(F, k, times) { for (let q = 0; q < times; q += 1) { for (let y = 0; y < n; y += 1) { const a = ((y + n - 1) % n) * n, b = y * n, c = ((y + 1) % n) * n; for (let x = 0; x < n; x += 1) { const l = x ? x - 1 : n - 1, r = x < n - 1 ? x + 1 : 0, i = b + x, U = u[i], V = v[i], uv = U * V * V; u2[i] = U + Du * (u[a + x] + u[c + x] + u[b + l] + u[b + r] - 4 * U) - uv + F * (1 - U); v2[i] = V + Dv * (v[a + x] + v[c + x] + v[b + l] + v[b + r] - 4 * V) + uv - (F + k) * V; } } [u, u2] = [u2, u]; [v, v2] = [v2, v]; } } };
  }
  const api = { GOLD, seeds, gap, families, goneBy, drift, patterns };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoSpecial = api;
}(typeof self !== 'undefined' ? self : globalThis));
