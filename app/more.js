/* Eight small experiments: a season, a lump of cells, a town, a network, a wild population, climbers, a matrix and a fern. DOM-free. */
(function (root) {
  'use strict';
  const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const normal = (R) => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());

  /* Season: all growth goes into leaves until day s, then into seeds (Cohen 1971). Leaves L = exp(a·s); seeds = a·L·(end − s).
   * The end of the season is uniform between T − w and T + w; a plant that has not switched by then leaves nothing. */
  function seedsFor(a, T, w, s) { const lo = T - w, hi = T + w, L = Math.exp(a * s); if (w <= 0) return a * L * Math.max(0, T - s); if (s <= lo) return a * L * (T - s); return s >= hi ? 0 : a * L * (hi - s) ** 2 / (2 * (hi - lo)); }
  /* the switch day with the best long-run growth over many years, when each year's seeds are next year's plants: highest mean of the logarithm */
  function everyYear(a, T, w) { const f = (s) => { const A = T - w - s, B = T + w - s; return a * s + (w > 0 ? (B * Math.log(B) - (A > 0 ? A * Math.log(A) : 0)) / (B - A) - 1 : Math.log(A)); }; let lo = 0, hi = T - w - 1e-9; for (let i = 0; i < 90; i += 1) { const p = lo + (hi - lo) * 0.382, q = lo + (hi - lo) * 0.618; if (f(p) < f(q)) lo = p; else hi = q; } return (lo + hi) / 2; }
  function season(a, T, w) { const n = 400, end = T + w, x = Array.from({ length: n + 1 }, (_, i) => i * end / n), y = x.map((s) => seedsFor(a, T, w, s)); let lo = 0, hi = end; { let k = y.indexOf(Math.max(...y)); lo = x[Math.max(0, k - 1)]; hi = x[Math.min(n, k + 1)]; } for (let i = 0; i < 80; i += 1) { const p = lo + (hi - lo) * 0.382, q = lo + (hi - lo) * 0.618; if (seedsFor(a, T, w, p) < seedsFor(a, T, w, q)) lo = p; else hi = q; } const best = (lo + hi) / 2, top = seedsFor(a, T, w, best); return { x, y: y.map((v) => 100 * v / top), best, lost: w > 0 ? Math.max(0, best - (T - w)) / (2 * w) : 0, safe: everyYear(a, T, w) }; }

  /* Oxygen in a ball of cells of radius R [µm]. D [µm²/s], C0 outside [mol/m³], M used [mol/m³/s]. Beyond the critical radius the centre has none. */
  const OXYGEN = { D: 2000 };
  function ball(R, C0, M) {
    const D = OXYGEN.D, crit = Math.sqrt(6 * D * C0 / M); let core = 0;
    if (R > crit) { let lo = 0, hi = 1; for (let i = 0; i < 80; i += 1) { const z = (lo + hi) / 2; if (1 - 3 * z * z + 2 * z ** 3 > (crit / R) ** 2) lo = z; else hi = z; } core = R * (lo + hi) / 2; }
    const at = (r) => (r <= core ? 0 : C0 + M / (6 * D) * (r * r - R * R) + (core > 0 ? M * core ** 3 / (3 * D) * (1 / r - 1 / R) : 0));
    return { crit, core, at, dead: (core / R) ** 3 };
  }

  /* Town: two kinds of households on a square grid whose edges join; a household moves when too few neighbours are like it (Schelling 1971). */
  function town(n, want, seed) {
    const R = rng(seed), g = new Uint8Array(n * n); for (let i = 0; i < n * n; i += 1) { const u = R(); g[i] = u < 0.1 ? 0 : u < 0.55 ? 1 : 2; }
    const like = (i, k) => { const y = Math.floor(i / n), x = i % n; let s = 0, t = 0; for (let b = -1; b < 2; b += 1) for (let a = -1; a < 2; a += 1) if (a || b) { const v = g[((y + b + n) % n) * n + (x + a + n) % n]; if (v) { t += 1; if (v === k) s += 1; } } return t ? s / t : 1; };
    const unhappy = () => { const u = []; for (let i = 0; i < n * n; i += 1) if (g[i] && like(i, g[i]) < want) u.push(i); return u; };
    const share = () => { let s = 0, c = 0; for (let i = 0; i < n * n; i += 1) if (g[i]) { s += like(i, g[i]); c += 1; } return s / c; };
    return { n, g, like, unhappy, share, round() { const u = unhappy(); if (!u.length) return 0; const free = []; for (let i = 0; i < n * n; i += 1) if (!g[i]) free.push(i); for (let i = u.length - 1; i > 0; i -= 1) { const j = Math.floor(R() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } u.forEach((i) => { if (like(i, g[i]) >= want) return; const f = Math.floor(R() * free.length), to = free[f]; g[to] = g[i]; g[i] = 0; free[f] = i; }); return u.length; } };
  }

  /* Contacts: a network in which newcomers prefer well-connected people (Barabási and Albert 1999), m links each. */
  function contacts(n, m, seed) { const R = rng(seed), links = [], pool = []; for (let i = 0; i <= m; i += 1) for (let j = 0; j < i; j += 1) { links.push([j, i]); pool.push(i, j); } for (let i = m + 1; i < n; i += 1) { const to = new Set(); while (to.size < m) to.add(pool[Math.floor(R() * pool.length)]); to.forEach((j) => { links.push([j, i]); pool.push(i, j); }); } const near = Array.from({ length: n }, () => []); links.forEach(([a, b]) => { near[a].push(b); near[b].push(a); }); return { n, links, near }; }
  function order(net, how, seed) { const R = rng(seed), all = Array.from({ length: net.n }, (_, i) => i); for (let i = all.length - 1; i > 0; i -= 1) { const j = Math.floor(R() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } if (how === 'hubs') return all.sort((a, b) => net.near[b].length - net.near[a].length); if (how === 'friends') { const seen = new Set(); let guard = 0; while (seen.size < net.n && guard < 60 * net.n) { guard += 1; const p = net.near[Math.floor(R() * net.n)]; seen.add(p[Math.floor(R() * p.length)]); } all.forEach((i) => seen.add(i)); return [...seen]; } return all; }
  /* largest group still joined by contacts once `out` are protected */
  function largest(net, out) { const off = new Uint8Array(net.n); out.forEach((i) => { off[i] = 1; }); let best = []; for (let s = 0; s < net.n; s += 1) if (!off[s]) { const q = [s]; off[s] = 1; for (let k = 0; k < q.length; k += 1) net.near[q[k]].forEach((j) => { if (!off[j]) { off[j] = 1; q.push(j); } }); if (q.length > best.length) best = q; } return best; }
  function place(net, seed) { // spring layout, fixed number of rounds
    const R = rng(seed), n = net.n, p = Array.from({ length: n }, () => [R() - 0.5, R() - 0.5]), k = 1 / Math.sqrt(n); for (let it = 0; it < 160; it += 1) { const f = p.map(() => [0, 0]), t = 0.12 * (1 - it / 160) + 0.002; for (let i = 0; i < n; i += 1) for (let j = 0; j < i; j += 1) { const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], d2 = dx * dx + dy * dy + 1e-6, w = k * k / d2; f[i][0] += dx * w; f[i][1] += dy * w; f[j][0] -= dx * w; f[j][1] -= dy * w; } net.links.forEach(([i, j]) => { const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], w = Math.hypot(dx, dy) / k * 0.55; f[i][0] -= dx * w; f[i][1] -= dy * w; f[j][0] += dx * w; f[j][1] += dy * w; }); p.forEach((q, i) => { const w = 0.9; f[i][0] -= q[0] * w; f[i][1] -= q[1] * w; const l = Math.hypot(f[i][0], f[i][1]) || 1, s = Math.min(l * 0.1, t) / l; q[0] += f[i][0] * s; q[1] += f[i][1] * s; }); }
    const m = (c) => [Math.min(...p.map((q) => q[c])), Math.max(...p.map((q) => q[c]))], X = m(0), Y = m(1); return p.map((q) => [(q[0] - X[0]) / (X[1] - X[0]), (q[1] - Y[0]) / (Y[1] - Y[0])]);
  }

  /* One population, one rule: x' = r·x·(1 − x) (May 1976). period = 0 when no repeat up to 64 is found. */
  function wild(r, x0, steps) { const y = [x0]; for (let i = 0; i < steps; i += 1) y.push(r * y[i] * (1 - y[i])); return y; }
  function period(r) { let x = 0.3; for (let i = 0; i < 20000; i += 1) x = r * x * (1 - x); const a = x; for (let k = 1; k <= 64; k += 1) { x = r * x * (1 - x); if (Math.abs(x - a) < 1e-7) return k; } return 0; }

  /* Climbers on a rugged hill. Each tries a random step and keeps it only if it leads higher. */
  const height = (x, rough) => Math.exp(-(((x - 0.7) / 0.3) ** 2)) + rough * 0.22 * (Math.cos(2 * Math.PI * 7 * (x - 0.7)) - 1);
  function climb(rough, step, n, tries, seed) { const R = rng(seed), start = [], end = []; for (let i = 0; i < n; i += 1) { let x = (i + 0.5) / n, h = height(x, rough); start.push(x); for (let k = 0; k < tries; k += 1) { const y = x + step * normal(R); if (y < 0 || y > 1) continue; const v = height(y, rough); if (v > h) { x = y; h = v; } } end.push(x); } return { start, end, top: end.filter((x) => Math.abs(x - 0.7) < 1 / 14).length, high: end.reduce((s, x) => s + height(x, rough), 0) / n }; }

  /* What a 2 × 2 matrix does: area, and the directions it only stretches */
  function matrix(a, b, c, d) { const t = a + d, det = a * d - b * c, q = t * t / 4 - det, dirs = []; if (q >= -1e-12) { const s = Math.sqrt(Math.max(0, q)); (s < 1e-9 ? [t / 2] : [t / 2 + s, t / 2 - s]).forEach((l) => { const v = Math.abs(b) + Math.abs(a - l) > 1e-9 ? [b, l - a] : [l - d, c], m = Math.hypot(...v); if (m > 1e-9) dirs.push({ l, v: [v[0] / m, v[1] / m] }); else dirs.push({ l, v: [1, 0], all: true }); }); } return { det, dirs, turn: q < 0 ? Math.atan2(Math.sqrt(-q), t / 2) * 180 / Math.PI : 0, size: q < 0 ? Math.sqrt(det) : null }; }

  /* Barnsley's fern: four rules picked at random, again and again. bend turns each next frond [degrees]. */
  function fern(n, bend, size, seed) { const R = rng(seed), o = new Float32Array(2 * n), th = bend * Math.PI / 180, c = size * Math.cos(th), s = size * Math.sin(th); let x = 0, y = 0; for (let i = -30; i < n; i += 1) { const u = R(); let a, b; if (u < 0.01) { a = 0; b = 0.16 * y; } else if (u < 0.86) { a = c * x + s * y; b = -s * x + c * y + 1.6; } else if (u < 0.93) { a = 0.2 * x - 0.26 * y; b = 0.23 * x + 0.22 * y + 1.6; } else { a = -0.15 * x + 0.28 * y; b = 0.26 * x + 0.24 * y + 0.44; } x = a; y = b; if (i >= 0) { o[2 * i] = x; o[2 * i + 1] = y; } } return o; }

  const api = { seedsFor, season, everyYear, OXYGEN, ball, town, contacts, order, largest, place, wild, period, height, climb, matrix, fern };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoMore = api;
}(typeof self !== 'undefined' ? self : globalThis));
