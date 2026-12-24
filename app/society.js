/* The Society lab: votes, opinions, trust, a habit that changes genes, and why bodies wear out.
 * No page elements here, so the tests can run it. */
(function (root) {
  'use strict';
  /* ── Votes. Three choices (0, 1, 2) and groups of voters, each with a size and an order from best to worst ── */
  const ORDERS = { round: [[0, 1, 2], [1, 2, 0], [2, 0, 1]], line: [[0, 1, 2], [1, 2, 0], [2, 1, 0]] };
  /* beats[a][b]: how many voters prefer a to b */
  const duel = (sizes, orders) => [0, 1, 2].map((a) => [0, 1, 2].map((b) => (a === b ? 0 : orders.reduce((n, o, i) => n + (o.indexOf(a) < o.indexOf(b) ? sizes[i] : 0), 0))));
  const top = (score, among) => { const s = (among || [0, 1, 2]), m = Math.max(...s.map((i) => score[i])), w = s.filter((i) => Math.abs(score[i] - m) < 1e-9); return w.length === 1 ? w[0] : null; };
  function count(sizes, orders) {
    const D = duel(sizes, orders), first = [0, 1, 2].map((a) => orders.reduce((n, o, i) => n + (o[0] === a ? sizes[i] : 0), 0)), points = [0, 1, 2].map((a) => orders.reduce((n, o, i) => n + (2 - o.indexOf(a)) * sizes[i], 0));
    const wins = (a, b) => D[a][b] > D[b][a], pair = [0, 1, 2].filter((a) => [0, 1, 2].every((b) => a === b || wins(a, b)));
    const cycle = (wins(0, 1) && wins(1, 2) && wins(2, 0)) || (wins(1, 0) && wins(2, 1) && wins(0, 2)), low = Math.min(...first), out = [0, 1, 2].filter((a) => first[a] === low);
    let last = null; if (out.length === 1) { const [a, b] = [0, 1, 2].filter((x) => x !== out[0]); last = wins(a, b) ? a : wins(b, a) ? b : null; }
    return { duel: D, first, points, cycle, plurality: top(first), runoff: last, borda: top(points), pairwise: pair.length ? pair[0] : null };
  }
  const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const SIX = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  /* how often a majority goes round in a circle, when every voter has a random order */
  function circles(voters, runs, seed) { const u = dice(seed); let n = 0; for (let k = 0; k < runs; k += 1) { const s = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < voters; i += 1) s[Math.floor(6 * u())] += 1; if (count(s, SIX).cycle) n += 1; } return n / runs; }

  /* ── Opinions between 0 and 1. In each round everybody moves to the average of all opinions no further away than `open` ── */
  function talk(start, open, rounds) {
    let x = start.slice().sort((a, b) => a - b); const steps = [x];
    for (let r = 0; r < rounds; r += 1) { const y = x.map((v) => { const near = x.filter((w) => Math.abs(w - v) <= open + 1e-12); return near.reduce((s, w) => s + w, 0) / near.length; }), still = y.every((v, i) => Math.abs(v - x[i]) < 1e-10); x = y; steps.push(x); if (still) break; }
    return steps;
  }
  const crowd = (n, kind, seed) => { const u = dice(seed); return Array.from({ length: n }, (_, i) => (kind === 'camps' ? (i % 2 ? 0.72 : 0.02) + 0.26 * u() : u())); };
  const camps = (x) => { const g = []; x.slice().sort((a, b) => a - b).forEach((v) => { const l = g.at(-1); if (l && v - l.at < 1e-4) l.n += 1; else g.push({ at: v, n: 1 }); }); return g; };

  /* ── Trust. Kind players help first and then do what the other did; takers never help. Help costs c and is worth b.
   * After each meeting the two meet again with probability w. Scores are per meeting. ── */
  const payoff = (b, c, w) => ({ kk: b - c, kt: -c * (1 - w), tk: b * (1 - w), tt: 0 });
  const needed = (b, c, w) => (w * b <= c ? null : c * (1 - w) / (w * (b - c)));
  function spread(b, c, w, x0, T, n) { const P = payoff(b, c, w), f = (x) => x * (1 - x) * (x * (P.kk - P.tk) + (1 - x) * (P.kt - P.tt)), h = T / n, out = [x0]; let x = x0; for (let i = 0; i < n; i += 1) { const a = f(x), d = f(x + h * a / 2), e = f(x + h * d / 2), g = f(x + h * e); x = Math.min(1, Math.max(0, x + h * (a + 2 * d + 2 * e + g) / 6)); out.push(x); } return out; }

  /* ── A habit and a gene. One copy is enough to digest milk as an adult. Those who can, and who live where milk is drunk, leave (1 + s) times as many children ── */
  function milk(s, drink, q0, generations) { const out = [q0], a = s * drink; let q = q0; for (let i = 0; i < generations; i += 1) { const none = (1 - q) ** 2, mean = 1 + a * (1 - none); q = q * (1 + a) / mean; out.push(q); } return out; }
  const able = (q) => 1 - (1 - q) ** 2;

  /* ── Why bodies wear out. The same risk of death every year, children from `from` on ── */
  const alive = (risk, age) => Math.exp(-risk * age), ahead = (risk, from, age) => (age <= from ? 1 : Math.exp(-risk * (age - from)));

  /* ── Dialectic. Two opposites v and w between −1 (gone) and 1 (everywhere):
   * dv/dt = −v + tanh(hold·v + a·w), slow·dw/dt = −w + tanh(hold·w + b·v). hold: how much a side feeds itself; a, b: what the other side does to it ── */
  const MEET = { answer: [-1, 1], exclude: [-1, -1], need: [1, 1] };
  const pull = (hold, a, b, slow) => ([v, w]) => [-v + Math.tanh(hold * v + a * w), (-w + Math.tanh(hold * w + b * v)) / slow];
  function argue(hold, a, b, slow, start, T, n) { const f = pull(hold, a, b, slow), h = T / n, out = [start]; let x = start; const go = (k, d) => [x[0] + d * k[0], x[1] + d * k[1]]; for (let i = 0; i < n; i += 1) { const p = f(x), q = f(go(p, h / 2)), r = f(go(q, h / 2)), s = f(go(r, h)); x = [0, 1].map((j) => x[j] + h * (p[j] + 2 * q[j] + 2 * r[j] + s[j]) / 6); out.push(x); } return out; }
  /* Does a point of rest hold? Close to it the rules are almost straight lines, and trace and determinant decide. Exactly on the
   * border (one of them zero) the straight lines say nothing, and the bend of tanh has to decide. In the middle it does:
   * trace 0, a = −b: E = (v² + slow·w²)/2 shrinks, on average over a turn, by a positive multiple of E² to leading order;
   * determinant 0, hold + |a| = 1, |a| = |b|: |tanh z| < |z|, so the larger of |v| and |w| always shrinks.
   * Anywhere else on the border the answer stays open: border without stable. ── */
  const EDGE = 1e-7;
  function verdict(v, tr, det, hold, a, b) {
    if (tr > EDGE || det < -EDGE) return { stable: false, border: false };
    if (tr < -EDGE && det > EDGE) return { stable: true, border: false };
    const middle = Math.abs(v) < 1e-6, even = Math.abs(Math.abs(a) - Math.abs(b)) < 1e-12;
    return { stable: middle && even && ((Math.abs(tr) <= EDGE && det > EDGE && a * b < 0) || (Math.abs(det) <= EDGE && tr < -EDGE && Math.abs(hold + Math.abs(a) - 1) < 1e-9)), border: true };
  }
  /* every place where both sides can rest, by scanning one side: w follows from v, because atanh(v) = hold·v + a·w */
  function rests(hold, a, b, slow) {
    const w = (v) => (Math.atanh(v) - hold * v) / a, g = (v) => -w(v) + Math.tanh(hold * w(v) + b * v), N = 40001, out = []; let v0 = -1 + 1e-9, g0 = g(v0);
    for (let i = 1; i < N; i += 1) { const v1 = Math.tanh(-10.7 + 21.4 * i / (N - 1)), g1 = g(v1); if (g0 === 0 || g0 * g1 < 0) { let lo = v0, hi = v1; for (let k = 0; k < 60; k += 1) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } const v = (lo + hi) / 2, y = w(v), sv = 1 - v * v, sy = 1 - y * y, tr = -1 + hold * sv + (-1 + hold * sy) / slow, det = ((-1 + hold * sv) * (-1 + hold * sy) - a * b * sv * sy) / slow; if (!out.some((o) => Math.abs(o.v - v) < 1e-6)) out.push({ v, w: y, ...verdict(v, tr, det, hold, a, b) }); } v0 = v1; g0 = g1; }
    return out;
  }
  const api = { MEET, argue, rests, ORDERS, duel, count, circles, talk, crowd, camps, payoff, needed, spread, milk, able, alive, ahead };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoSociety = api;
}(typeof self !== 'undefined' ? self : globalThis));
