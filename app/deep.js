/* The Soil lab and Cantor's paradise: water soaking in, heat going down, water pulled up,
 * Cantor's set, Cantor's diagonal and loops round posts. No page elements here, so the tests can run it. */
(function (root) {
  'use strict';

  /* ── Rain on dry ground (Green and Ampt 1911) ──
   * pores: share of the soil that water can fill; pull: suction at the wet front [mm]; K: speed in wet soil [mm/h].
   * Values: Rawls, Brakensiek and Miller (1983). */
  const SOILS = {
    sand: { name: 'Sand', pores: 0.417, pull: 49.5, K: 117.8 },
    loam: { name: 'Loam', pores: 0.434, pull: 88.9, K: 3.4 },
    clay: { name: 'Clay', pores: 0.385, pull: 316.3, K: 0.3 },
  };
  /* rain [mm/h] for `hours`; wet: share of the pores that is full before the rain */
  function soak(soil, rain, hours, wet) {
    const s = SOILS[soil], room = s.pores * (1 - wet), m = s.pull * room, total = rain * hours;
    let F = total, pond = Infinity;
    if (rain > s.K) {
      const Fp = s.K * m / (rain - s.K); pond = Fp / rain;
      if (hours > pond) { // F − Fp − m·ln((m + F)/(m + Fp)) = K·(t − t_pond)
        let lo = Fp, hi = total;
        for (let i = 0; i < 100; i += 1) { const x = (lo + hi) / 2; if (x - Fp - m * Math.log((m + x) / (m + Fp)) < s.K * (hours - pond)) lo = x; else hi = x; }
        F = (lo + hi) / 2;
      }
    }
    return { in: F, off: total - F, pond, depth: F / room };
  }

  /* ── Heat going down: T(z,t) = mean + A·exp(−z/d)·sin(ωt − z/d) ──
   * k: thermal diffusivity [1e-6 m²/s], from Oke (1987), table 2.1. */
  const GROUND = { 'dry sand': 0.24, 'wet sand': 0.74, 'dry clay': 0.18, 'wet clay': 0.51 };
  const SPAN = { year: 365.25 * 86400, day: 86400 };
  function warmth(ground, span) {
    const P = SPAN[span], d = Math.sqrt(GROUND[ground] * 1e-6 * P / Math.PI);
    return { d, at: (z, u, A, mean) => mean + A * Math.exp(-z / d) * Math.sin(2 * Math.PI * u - z / d), left: (z) => Math.exp(-z / d), late: (z) => z / d / (2 * Math.PI) };
  }

  /* ── Water pulled up through pipes that fail under tension (after Sperry and Love 2015) ──
   * k(p) = kmax·exp(−(p/b)^c); flow = ∫ k dp from the tension in the soil to the tension in the leaf. */
  const PIPES = { kmax: 5, c: 3 }; // mmol m⁻² s⁻¹ MPa⁻¹
  const pipe = (p, half) => PIPES.kmax * Math.exp(-Math.LN2 * (p / half) ** PIPES.c);
  function flow(from, to, half) { const n = 400, h = (to - from) / n; let s = pipe(from, half) + pipe(to, half); for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * pipe(from + i * h, half); return s * h / 3; }
  function pull(dry, half, need) {
    const end = Math.max(dry, 0) + 4 * half, most = flow(dry, end, half); let leaf = null;
    if (need < most) { let lo = dry, hi = end; for (let i = 0; i < 60; i += 1) { const x = (lo + hi) / 2; if (flow(dry, x, half) < need) lo = x; else hi = x; } leaf = (lo + hi) / 2; }
    return { most, leaf, lost: leaf === null ? 1 : 1 - pipe(leaf, half) / PIPES.kmax };
  }

  /* ── Cantor's set: take the middle share m out of every piece, n times ── */
  function cantor(n, m) { let P = [[0, 1]]; for (let i = 0; i < n; i += 1) P = P.flatMap(([a, b]) => { const w = (b - a) * (1 - m) / 2; return [[a, a + w], [b - w, b]]; }); return P; }
  const dimension = (m) => Math.LN2 / Math.log(2 / (1 - m));

  /* ── Cantor's diagonal: a number that differs from row k in digit k ── */
  function list(n, seed) { let a = seed * 7919 + 17; const next = () => { a = a * 16807 % 2147483647; return a; }; for (let i = 0; i < 5; i += 1) next(); return Array.from({ length: n }, () => Array.from({ length: n }, () => Math.floor(next() / 2147483647 * 10))); }
  const missing = (rows) => rows.map((r, k) => (r[k] === 5 ? 6 : 5)); // only 5 and 6, so 0.4999… = 0.5000… can never confuse us

  /* ── Loops round posts ──
   * Two loops are the same if one can be moved into the other without crossing a post. The word records each crossing of the
   * ray that goes up from post 1 (a, or A in the other direction) and from post 2 (b, B). Neighbours that undo each other are
   * dropped, also across the start, because a loop has no start. Nothing left: the loop comes off. */
  function word(loop, posts) {
    const w = [];
    loop.forEach((p, i) => {
      const q = loop[(i + 1) % loop.length], hits = [];
      posts.forEach((o, k) => { if ((p[0] < o[0]) === (q[0] < o[0])) return; const u = (o[0] - p[0]) / (q[0] - p[0]), y = p[1] + u * (q[1] - p[1]); if (y < o[1]) hits.push([u, q[0] > p[0] ? 'ab'[k] : 'AB'[k]]); });
      hits.sort((a, b) => a[0] - b[0]).forEach(([, c]) => { if (w.length && w[w.length - 1] !== c && w[w.length - 1].toLowerCase() === c.toLowerCase()) w.pop(); else w.push(c); });
    });
    while (w.length > 1 && w[0] !== w[w.length - 1] && w[0].toLowerCase() === w[w.length - 1].toLowerCase()) { w.pop(); w.shift(); }
    return w.join('');
  }
  const turns = (w) => ['a', 'b'].map((c) => [...w].reduce((s, x) => s + (x === c ? 1 : x === c.toUpperCase() ? -1 : 0), 0));
  /* the same loop with n points at equal distances */
  function even(loop, n) {
    const L = [0]; loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
    const all = L[loop.length], out = []; let k = 0;
    for (let i = 0; i < n; i += 1) { const s = all * i / n; while (L[k + 1] < s) k += 1; const p = loop[k], q = loop[(k + 1) % loop.length], u = (s - L[k]) / (L[k + 1] - L[k] || 1); out.push([p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])]); }
    return { loop: out, length: all };
  }
  /* one small pull on a rubber band that cannot enter a post of radius r */
  function tighten(loop, posts, r) {
    const n = loop.length;
    return loop.map((p, i) => {
      const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n]; let x = p[0] + 0.45 * ((a[0] + b[0]) / 2 - p[0]) * 2, y = p[1] + 0.45 * ((a[1] + b[1]) / 2 - p[1]) * 2;
      posts.forEach((o) => { const d = Math.hypot(x - o[0], y - o[1]); if (d < r) { const e = d || 1e-9; x = o[0] + (x - o[0]) / e * r; y = o[1] + (y - o[1]) / e * r; } });
      return [x, y];
    });
  }

  /* `steps` pulls; the points are spread evenly again and again, with fewer of them as the loop gets shorter */
  function relax(loop, posts, r, steps) {
    let l = loop, len = Infinity;
    for (let i = 1; i <= steps; i += 1) { l = tighten(l, posts, r); if (i % 5 === 0) { const e = even(l, Math.max(40, Math.min(360, Math.round(even(l, 1).length / 6)))), still = Math.abs(len - e.length) < 0.002 || e.length < 30; l = e.loop; len = e.length; if (still) return { loop: l, length: len, still }; } }
    return { loop: l, length: len, still: false };
  }

  /* Honest machines (after Smullyan's printing machine). Machine k prints sentences about what machines 1…k print, and only true ones.
   * A sentence reads: Machine j [never] prints [the doubling of] “text”. The doubling of a text is the text followed by itself in quotation marks.
   * Rules of machine k, for j ≤ k: it may print “j prints X” once j has printed X; “j never prints X” when X is no sentence, because machines print only sentences;
   * and it starts with the sentence about itself of every earlier machine. */
  const doubling = (x) => `${x} “${x}”`, gap = (j) => `Machine ${j} never prints the doubling of`, itself = (j) => doubling(gap(j));
  function sentence(s) {
    const m = /^Machine ([1-9]\d*) (never prints|prints) (the doubling of )?“([\s\S]*)”$/.exec(s); if (!m) return null;
    let open = 0; for (const c of m[4]) { if (c === '“') open += 1; if (c === '”') open -= 1; if (open < 0) return null; } if (open) return null;
    return { machine: Number(m[1]), never: m[2] !== 'prints', about: m[3] ? doubling(m[4]) : m[4] };
  }
  function prints(k, s, seen) {
    const p = sentence(s); if (!p || p.machine > k || (seen || []).includes(s)) return false;
    if (!p.never) return prints(p.machine, p.about, [...(seen || []), s]);
    return !sentence(p.about) || (p.machine < k && s === itself(p.machine));
  }
  const holds = (s) => { const p = sentence(s); return p ? prints(p.machine, p.about) !== p.never : null; };

  const api = { doubling, gap, itself, sentence, prints, holds, SOILS, soak, GROUND, warmth, PIPES, pipe, flow, pull, cantor, dimension, list, missing, word, turns, even, tighten, relax };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoDeep = api;
}(typeof self !== 'undefined' ? self : globalThis));
