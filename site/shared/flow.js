/* flow.js — living scientific backgrounds, shared by chilperic.github.io,
   FokoLab and the Plant Logic guide. Any <canvas class="flow" data-system="NAME">
   whose NAME is a motif below is drawn here instead of as an ODE flow.
   Each motif draws one idea of a discipline, computed in the browser:
     phyllotaxis  golden-angle floret packing (plant development)
     plant        an L-system shoot above ground and its roots below (plant architecture)
     venation     a leaf's vein hierarchy: midrib, secondaries, reticulate tertiaries (leaf anatomy)
     turing       Gray–Scott reaction–diffusion spots (pattern formation)
     phylogeny    lineages branching and going extinct through time (evolution)
     brownian     random walkers spreading from a source (diffusion, stochastic processes)
     cells        a dividing cell lineage; dye halves at every division (T-cell proliferation)
     chains       acyl chains elongated two carbons at a time (fatty-acid synthesis)
     network      a reaction network with fluxes travelling along its edges (systems biology)
     eigen        a linear map: particles follow the flow of x' = Ax along its eigen-directions
     fern         the Barnsley fern, an iterated function system (fractals)
     galton       a Galton board filling into a binomial, beside its normal limit (statistics)
   Static picture for readers who prefer reduced motion; paused off screen. */
(() => {
  "use strict";
  const TAU = Math.PI * 2, GOLD = 137.50776 * Math.PI / 180;
  const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const lerp = (a, b, t) => a + (b - a) * t;

  const M = {};

  M.phyllotaxis = {
    name: "phyllotaxis: florets placed at the golden angle, 137.5°",
    init: (c) => ({ n: 0, max: 640, hold: 0 }),
    frame(c, s) {
      const { g, cx, cy, R, pal } = c; g.clearRect(0, 0, c.W, c.H);
      if (s.n < s.max) s.n += 3; else if (++s.hold > 240) { s.n = 0; s.hold = 0; }
      const k = R / Math.sqrt(s.max);
      for (let i = 1; i <= s.n; i++) {
        const r = k * Math.sqrt(i), a = i * GOLD + c.t * .00008, age = Math.min(1, (s.n - i) / 60);
        g.globalAlpha = c.alpha * (.35 + .65 * age);
        g.fillStyle = pal[i % 8 === 0 ? 1 : i % 13 === 0 ? 2 : 0];
        g.beginPath(); g.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), (1.2 + 3.2 * (1 - i / s.max)) * age + .6, 0, TAU); g.fill();
      }
    },
  };

  function lsys(seed, R) {
    const r = rng(seed), segs = [];
    function br(x, y, ang, len, w, d, root) {
      if (d > (root ? 6 : 7) || len < 3) return;
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      segs.push({ x, y, x2, y2, w, d, root });
      const n = root ? 2 + (r() < .4) : 2;
      for (let i = 0; i < n; i++) {
        const spread = root ? .55 + r() * .5 : .38 + r() * .3, side = i % 2 ? 1 : -1;
        br(x2, y2, ang + side * spread * (i === 2 ? .2 : 1) + (r() - .5) * .25, len * (root ? .68 + r() * .12 : .72 + r() * .1), w * .68, d + 1, root);
      }
      if (!root && d > 2 && r() < .6) segs.push({ leaf: true, x: x2, y: y2, a: ang, d: d + 1, s: R * .035 });
    }
    br(0, 0, -Math.PI / 2, R * .3, 4.2, 0, false);
    br(0, 0, Math.PI / 2, R * .22, 3.4, 0, true);
    segs.sort((a, b) => a.d - b.d);
    return segs;
  }
  M.plant = {
    name: "an L-system plant: shoot and roots grow by repeated branching",
    init: (c) => ({ segs: lsys(7, c.R), n: 0, hold: 0, seed: 7 }),
    frame(c, s) {
      const { g, cx, cy, pal } = c; g.clearRect(0, 0, c.W, c.H);
      if (s.n < s.segs.length) s.n += 1.4; else if (++s.hold > 260) { s.seed++; s.segs = lsys(s.seed, c.R); s.n = 0; s.hold = 0; }
      g.globalAlpha = c.alpha * .6; g.strokeStyle = pal[3]; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(cx - c.R * .55, cy); g.lineTo(cx + c.R * .55, cy); g.stroke();
      for (let i = 0; i < Math.min(Math.floor(s.n), s.segs.length); i++) {
        const p = s.segs[i];
        g.globalAlpha = c.alpha;
        if (p.leaf) {
          g.fillStyle = pal[0]; g.save(); g.translate(cx + p.x, cy + p.y); g.rotate(p.a);
          g.beginPath(); g.ellipse(p.s, 0, p.s, p.s * .42, 0, 0, TAU); g.fill(); g.restore(); continue;
        }
        g.strokeStyle = p.root ? pal[2] : pal[1]; g.lineWidth = Math.max(.7, p.w); g.lineCap = "round";
        g.beginPath(); g.moveTo(cx + p.x, cy + p.y); g.lineTo(cx + p.x2, cy + p.y2); g.stroke();
      }
    },
  };

  M.venation = {
    name: "leaf venation: midrib, secondary veins and the reticulate network between them",
    init(c) {
      const r = rng(11), L = c.R * 1.7, Wd = c.R * .62, veins = [];
      const half = (u) => Wd * Math.sin(Math.PI * Math.pow(u, .85)) * (1 - .15 * u);
      veins.push({ pts: Array.from({ length: 30 }, (_, i) => [-L / 2 + L * i / 29, 3 * Math.sin(i / 5)]), w: 3, o: 0 });
      const sec = [];
      for (let k = 1; k < 11; k++) for (const side of [-1, 1]) {
        const u0 = k / 11.5, x0 = -L / 2 + L * u0, pts = [];
        for (let j = 0; j <= 12; j++) { const t = j / 12, x = x0 + t * L * .2, h = half(Math.min(.99, u0 + t * .2)) * .92; pts.push([x, side * h * Math.pow(t, .8)]); }
        sec.push({ pts, side, k }); veins.push({ pts, w: 1.6, o: 1 + k * .1 });
      }
      for (const side of [-1, 1]) {
        const ss = sec.filter((v) => v.side === side);
        for (let k = 0; k < ss.length - 1; k++) for (let j = 3; j < 12; j += 2) {
          const a = ss[k].pts[j], b = ss[k + 1].pts[Math.max(2, j - 2 + ((r() * 3) | 0))], m = [(a[0] + b[0]) / 2 + (r() - .5) * 8, (a[1] + b[1]) / 2 + (r() - .5) * 8];
          veins.push({ pts: [a, m, b], w: .7, o: 3 + r() });
        }
      }
      veins.sort((a, b) => a.o - b.o);
      const outline = []; for (let i = 0; i <= 60; i++) { const u = i / 60; outline.push([-L / 2 + L * u, half(u)]); } for (let i = 60; i >= 0; i--) { const u = i / 60; outline.push([-L / 2 + L * u, -half(u)]); }
      return { veins, outline, n: 0, hold: 0 };
    },
    frame(c, s) {
      const { g, cx, cy, pal } = c; g.clearRect(0, 0, c.W, c.H);
      if (s.n < s.veins.length) s.n += .6; else if (++s.hold > 300) { s.n = 0; s.hold = 0; }
      g.save(); g.translate(cx, cy); g.rotate(-.35);
      g.globalAlpha = c.alpha * .25; g.fillStyle = pal[0]; g.beginPath(); s.outline.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill();
      g.globalAlpha = c.alpha; g.strokeStyle = pal[1]; g.lineCap = "round"; g.lineJoin = "round";
      for (let i = 0; i < Math.min(Math.floor(s.n), s.veins.length); i++) { const v = s.veins[i]; g.lineWidth = v.w; g.beginPath(); v.pts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      g.restore();
    },
  };

  M.turing = {
    name: "Gray–Scott reaction–diffusion: a pattern that forms itself",
    init(c) {
      const w = 200, h = Math.max(60, Math.round(200 * c.H / c.W)), A = new Float32Array(w * h).fill(1), B = new Float32Array(w * h);
      const r = rng(5); for (let k = 0; k < 70; k++) { const x = (r() * w) | 0, y = (r() * h) | 0; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const q = ((y + j + h) % h) * w + (x + i + w) % w; A[q] = .5; B[q] = .25 + .05 * r(); } }
      const off = document.createElement("canvas"); off.width = w; off.height = h;
      return { w, h, A, B, A2: new Float32Array(w * h), B2: new Float32Array(w * h), off, img: off.getContext("2d").createImageData(w, h), t: 0 };
    },
    frame(c, s) {
      const { w, h } = s, F = .037, K = .06;
      for (let it = 0; it < 12; it++) {
        const { A, B, A2, B2 } = s;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = y * w + x, l = y * w + (x + w - 1) % w, rr = y * w + (x + 1) % w, u = ((y + h - 1) % h) * w + x, d = ((y + 1) % h) * w + x;
          const la = A[l] + A[rr] + A[u] + A[d] - 4 * A[i], lb = B[l] + B[rr] + B[u] + B[d] - 4 * B[i], ab2 = A[i] * B[i] * B[i];
          A2[i] = A[i] + (.2 * la - ab2 + F * (1 - A[i])); B2[i] = B[i] + (.1 * lb + ab2 - (K + F) * B[i]);
        }
        [s.A, s.A2] = [s.A2, s.A]; [s.B, s.B2] = [s.B2, s.B];
      }
      const col = c.rgb[0], px = s.img.data;
      for (let i = 0; i < w * h; i++) { const v = Math.min(1, Math.max(0, s.B[i] * 3.2 - .15)); px[4 * i] = col[0]; px[4 * i + 1] = col[1]; px[4 * i + 2] = col[2]; px[4 * i + 3] = v * 255 * c.alpha; }
      s.off.getContext("2d").putImageData(s.img, 0, 0);
      const { g } = c; g.clearRect(0, 0, c.W, c.H); g.imageSmoothingEnabled = true; g.drawImage(s.off, 0, 0, c.W, c.H);
      if (++s.t > 2400) Object.assign(s, M.turing.init(c));
    },
  };

  M.phylogeny = {
    name: "a phylogeny growing through time: lineages split and some go extinct",
    init(c) { const y0 = c.cy; return { tips: [{ x: c.W * .06, y: y0, dy: 0, c: 0 }], segs: [], r: rng(3) }; },
    frame(c, s) {
      const { g, pal } = c, r = s.r, step = 1.6;
      g.globalAlpha = c.alpha; g.lineWidth = 1.5; g.lineCap = "round";
      const next = [];
      for (const p of s.tips) {
        const x2 = p.x + step, y2 = p.y + p.dy; p.dy *= .96;
        g.strokeStyle = pal[p.c % pal.length]; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x2, y2); g.stroke();
        p.x = x2; p.y = y2;
        if (r() < .02 && s.tips.length < 40) { next.push({ x: x2, y: y2, dy: -2.2 * (.5 + r()), c: (p.c + 1) % pal.length }); p.dy = 2.2 * (.5 + r()); }
        if (s.tips.length > 3 && r() < .002 * Math.max(1, s.tips.length / 10)) { g.fillStyle = pal[p.c % pal.length]; g.beginPath(); g.arc(x2, y2, 2.2, 0, TAU); g.fill(); continue; }
        next.push(p);
      }
      s.tips = next.length ? next.filter((p) => p.y > 0 && p.y < c.H) : [];
      if (!s.tips.length || s.tips[0].x > c.W * .98) { g.clearRect(0, 0, c.W, c.H); Object.assign(s, M.phylogeny.init(c)); }
    },
  };

  M.brownian = {
    name: "Brownian walkers spreading from a source: diffusion as many random steps",
    init(c) { const r = rng(9); return { r, w: Array.from({ length: 140 }, () => ({ x: c.cx, y: c.cy, c: (r() * 4) | 0 })), t: 0 }; },
    frame(c, s) {
      const { g, pal } = c, r = s.r;
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.025)"; g.fillRect(0, 0, c.W, c.H); g.globalCompositeOperation = "source-over";
      g.globalAlpha = c.alpha; g.lineWidth = 1;
      for (const p of s.w) {
        const a = r() * TAU, d = 2.4 + r() * 1.6, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
        g.strokeStyle = pal[p.c]; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.stroke(); p.x = x; p.y = y;
      }
      if (++s.t > 900) { s.t = 0; s.w.forEach((p) => { p.x = c.cx; p.y = c.cy; }); }
    },
  };

  M.cells = {
    name: "a dividing cell lineage: each division halves the dye, as in a proliferation assay",
    init(c) { return { cells: [{ x: c.cx, y: c.cy, r: 9, gen: 0, t: 0, T: 60 }], r: rng(2), hold: 0 }; },
    frame(c, s) {
      const { g, pal } = c, r = s.r; g.clearRect(0, 0, c.W, c.H);
      const add = [];
      for (const p of s.cells) {
        p.t++; p.r = Math.min(9, p.r + .02);
        if (p.t > p.T && s.cells.length + add.length < 120 && p.gen < 7) {
          const a = r() * TAU; p.t = 0; p.T = 50 + r() * 70; p.gen++; p.r = 6.5;
          add.push({ x: p.x + Math.cos(a) * 7, y: p.y + Math.sin(a) * 7, r: 6.5, gen: p.gen, t: 0, T: 50 + r() * 70 });
          p.x -= Math.cos(a) * 7; p.y -= Math.sin(a) * 7;
        }
      }
      s.cells.push(...add);
      for (let i = 0; i < s.cells.length; i++) for (let j = i + 1; j < s.cells.length; j++) {
        const a = s.cells[i], b = s.cells[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + b.r + 1;
        if (d < m) { const k = (m - d) / d * .25; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
      }
      for (const p of s.cells) {
        g.globalAlpha = c.alpha * (.25 + .75 * Math.pow(.5, p.gen * .55));
        g.fillStyle = pal[p.gen % pal.length]; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
        g.globalAlpha = c.alpha * .9; g.strokeStyle = pal[0]; g.lineWidth = .8; g.stroke();
      }
      if (s.cells.length >= 120 && ++s.hold > 200) Object.assign(s, M.cells.init(c));
    },
  };

  M.chains = {
    name: "acyl chains elongated two carbons per cycle, as in fatty-acid synthesis",
    init(c) { const r = rng(4); return { r, ch: Array.from({ length: 9 }, (_, i) => ({ x: c.W * (.1 + .85 * r()), y: c.H * (.12 + .78 * r()), a: (r() - .5) * .8, n: 2 + 2 * ((r() * 3) | 0), t: r() * 100, c: i % 4 })) }; },
    frame(c, s) {
      const { g, pal } = c; g.clearRect(0, 0, c.W, c.H); const b = 11;
      g.lineWidth = 1.6; g.lineJoin = "round"; g.lineCap = "round";
      for (const p of s.ch) {
        if (++p.t > 90) { p.t = 0; p.n += 2; if (p.n > 18) p.n = 2; }
        p.x += Math.cos(p.a) * .12; p.y += Math.sin(p.a * 3) * .05;
        if (p.x > c.W + 60) p.x = -200;
        const grow = Math.min(1, p.t / 30), n = p.n + (p.n < 18 ? 2 * grow : 0);
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = c.alpha; g.strokeStyle = pal[p.c];
        g.beginPath(); g.moveTo(0, 0);
        for (let k = 1; k < n; k++) g.lineTo(k * b * .87, k % 2 ? -b * .5 : 0);
        g.stroke();
        g.beginPath(); g.moveTo(0, 0); g.lineTo(-b * .2, -b * .9); g.moveTo(3, 0); g.lineTo(-b * .2 + 3, -b * .9); g.stroke();
        g.fillStyle = pal[(p.c + 1) % pal.length]; g.beginPath(); g.arc(-b * .25, -b * 1.05, 3, 0, TAU); g.fill();
        g.restore();
      }
    },
  };

  M.network = {
    name: "a reaction network: fluxes travel along its edges",
    init(c) {
      const r = rng(8), n = 26, nodes = Array.from({ length: n }, () => ({ x: c.cx + (r() - .5) * c.R * 2.4, y: c.cy + (r() - .5) * c.R * 1.6, vx: 0, vy: 0 })), edges = [];
      for (let i = 1; i < n; i++) edges.push([i, (r() * i) | 0]);
      for (let k = 0; k < 12; k++) { const a = (r() * n) | 0, b = (r() * n) | 0; if (a !== b) edges.push([a, b]); }
      return { nodes, edges, pulses: [], r };
    },
    frame(c, s) {
      const { g, pal } = c, { nodes, edges } = s; g.clearRect(0, 0, c.W, c.H);
      const L = c.R * .32;
      for (const [a, b] of edges) { const A = nodes[a], B = nodes[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, f = (d - L) * .01; A.vx += dx / d * f; A.vy += dy / d * f; B.vx -= dx / d * f; B.vy -= dy / d * f; }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const A = nodes[i], B = nodes[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy) + 4, f = Math.min(2, 300 / (d * d)); A.vx -= dx / d * f; A.vy -= dy / d * f; B.vx += dx / d * f; B.vy += dy / d * f; }
      for (const p of nodes) { p.vx += (c.cx - p.x) * .0006; p.vy += (c.cy - p.y) * .0006; p.vx *= .85; p.vy *= .85; p.x += p.vx; p.y += p.vy; }
      g.globalAlpha = c.alpha * .55; g.strokeStyle = pal[0]; g.lineWidth = 1.1;
      for (const [a, b] of edges) { g.beginPath(); g.moveTo(nodes[a].x, nodes[a].y); g.lineTo(nodes[b].x, nodes[b].y); g.stroke(); }
      if (s.r() < .12) s.pulses.push({ e: (s.r() * edges.length) | 0, t: 0, c: 1 + ((s.r() * 2) | 0) });
      g.globalAlpha = c.alpha;
      s.pulses = s.pulses.filter((p) => (p.t += .012) < 1);
      for (const p of s.pulses) { const [a, b] = edges[p.e]; g.fillStyle = pal[p.c]; g.beginPath(); g.arc(lerp(nodes[a].x, nodes[b].x, p.t), lerp(nodes[a].y, nodes[b].y, p.t), 2.6, 0, TAU); g.fill(); }
      for (const p of nodes) { g.fillStyle = pal[3]; g.beginPath(); g.arc(p.x, p.y, 4.2, 0, TAU); g.fill(); }
    },
  };

  M.eigen = {
    name: "a linear map x′ = Ax: motion splits along its two eigen-directions",
    init(c) { return { r: rng(6), p: [] }; },
    frame(c, s) {
      const { g, pal, cx, cy, R } = c, e1 = [Math.cos(.5), Math.sin(.5)], e2 = [Math.cos(2.1), Math.sin(2.1)], l1 = .7, l2 = -1.1;
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.04)"; g.fillRect(0, 0, c.W, c.H); g.globalCompositeOperation = "source-over";
      g.globalAlpha = c.alpha * .9; g.lineWidth = 1.4;
      for (const [e, col] of [[e1, pal[1]], [e2, pal[2]]]) { g.strokeStyle = col; g.beginPath(); g.moveTo(cx - e[0] * R * 1.6, cy - e[1] * R * 1.6); g.lineTo(cx + e[0] * R * 1.6, cy + e[1] * R * 1.6); g.stroke(); }
      while (s.p.length < 70) { const th = s.r() * TAU; s.p.push({ a: Math.cos(th) * .25, b: Math.sin(th) * 1.4, c: (s.r() * 4) | 0 }); }
      g.lineWidth = 1.2;
      s.p = s.p.filter((p) => {
        const x0 = cx + (p.a * e1[0] + p.b * e2[0]) * R, y0 = cy + (p.a * e1[1] + p.b * e2[1]) * R;
        p.a *= 1 + l1 * .012; p.b *= 1 + l2 * .012;
        const x1 = cx + (p.a * e1[0] + p.b * e2[0]) * R, y1 = cy + (p.a * e1[1] + p.b * e2[1]) * R;
        g.strokeStyle = pal[p.c]; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        return Math.abs(p.a) < 1.8 && Math.abs(p.a) > 1e-4;
      });
    },
  };

  M.fern = {
    name: "the Barnsley fern: four affine maps iterated at random",
    init: () => ({ x: 0, y: 0, r: rng(1), n: 0 }),
    frame(c, s) {
      const { g, pal } = c, sc = c.R * .19;
      g.globalAlpha = c.alpha * .7;
      for (let k = 0; k < 260; k++) {
        const u = s.r(); let x, y;
        if (u < .01) { x = 0; y = .16 * s.y; } else if (u < .86) { x = .85 * s.x + .04 * s.y; y = -.04 * s.x + .85 * s.y + 1.6; }
        else if (u < .93) { x = .2 * s.x - .26 * s.y; y = .23 * s.x + .22 * s.y + 1.6; } else { x = -.15 * s.x + .28 * s.y; y = .26 * s.x + .24 * s.y + .44; }
        s.x = x; s.y = y; g.fillStyle = pal[y > 7 ? 1 : 0]; g.fillRect(c.cx + x * sc, c.cy + c.R * .95 - y * sc, 1.3, 1.3);
      }
      if (++s.n > 1400) { g.clearRect(0, 0, c.W, c.H); s.n = 0; }
    },
  };

  M.galton = {
    name: "a Galton board: many left-or-right steps add up to a bell curve",
    init(c) { return { balls: [], bins: new Array(17).fill(0), r: rng(12), total: 0 }; },
    frame(c, s) {
      const { g, pal, cx } = c, rows = 16, top = c.H * .12, gap = Math.min(c.W / 40, (c.H * .5) / rows), bh = c.H * .9; g.clearRect(0, 0, c.W, c.H);
      g.globalAlpha = c.alpha * .5; g.fillStyle = pal[3];
      for (let i = 0; i < rows; i++) for (let j = 0; j <= i; j++) { g.beginPath(); g.arc(cx + (j - i / 2) * gap, top + i * gap, 1.6, 0, TAU); g.fill(); }
      if (s.r() < .5) s.balls.push({ row: 0, k: 0, t: 0, c: (s.r() * 3) | 0 });
      g.globalAlpha = c.alpha;
      s.balls = s.balls.filter((b) => {
        b.t += .2; if (b.t >= 1) { b.t = 0; b.row++; if (s.r() < .5) b.k++; }
        if (b.row >= rows) { s.bins[b.k]++; s.total++; return false; }
        g.fillStyle = pal[b.c]; g.beginPath(); g.arc(cx + (b.k - b.row / 2 + (b.t - .5) * .0) * gap, top + (b.row + b.t) * gap, 2.6, 0, TAU); g.fill(); return true;
      });
      const maxH = c.H * .3, peak = Math.max(...s.bins, 1);
      for (let k = 0; k <= rows; k++) { const h = s.bins[k] / peak * maxH; g.fillStyle = pal[0]; g.fillRect(cx + (k - rows / 2) * gap - gap * .4, bh - h, gap * .8, h); }
      g.strokeStyle = pal[1]; g.lineWidth = 1.6; g.beginPath();
      for (let k = 0; k <= 80; k++) { const x = -rows / 2 + rows * k / 80, y = Math.exp(-x * x / (rows / 2)); k ? g.lineTo(cx + x * gap, bh - y * maxH) : g.moveTo(cx + x * gap, bh - y * maxH); }
      g.stroke();
      if (s.total > 1200) Object.assign(s, M.galton.init(c));
    },
  };

  window.FokoMotifs = {
    has: (n) => n in M,
    name: (n) => M[n].name,
    start(cv, n, pal, alphaDefault) {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, mot = M[n];
      const note = cv.parentElement.querySelector(".flow-note");
      if (note && !note.textContent.trim()) note.textContent = `Background: ${mot.name}, computed live in your browser`;
      const alpha = parseFloat(cv.dataset.alpha || alphaDefault), scale = parseFloat(cv.dataset.scale || "1");
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      let c, s, running = false;
      function size() {
        const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext("2d");
        if (r.width < 2 || r.height < 2) { setTimeout(size, 120); return; }
        cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); g.setTransform(d, 0, 0, d, 0, 0);
        let cx = r.width * parseFloat(cv.dataset.x || ".72"), cy = r.height * parseFloat(cv.dataset.y || ".5");
        const a = cv.dataset.anchor && document.querySelector(cv.dataset.anchor);
        if (a && r.width > 700) { const ar = a.getBoundingClientRect(); cx = ar.left - r.left + ar.width / 2; cy = ar.top - r.top + ar.height / 2; }
        c = { g, W: r.width, H: r.height, cx, cy, R: Math.min(r.width, r.height) * .42 * scale, pal, rgb: pal.map(hex), alpha, t: 0 };
        s = mot.init(c);
      }
      function frame(ts) { if (!running) return; if (c) { c.t = ts; mot.frame(c, s); c.g.globalAlpha = 1; } requestAnimationFrame(frame); }
      size();
      if (c && (reduce || cv.dataset.calm)) { for (let k = 0; k < 900; k++) mot.frame(c, s); c.g.globalAlpha = 1; }
      if (cv.dataset.calm && !reduce) {
        /* calm: a still picture that comes alive only while its window is hovered or focused */
        const host = cv.closest(cv.dataset.calm) || cv.parentElement;
        const on = () => { if (!running) { running = true; requestAnimationFrame(frame); } }, off = () => { running = false; };
        host.addEventListener("pointerenter", on); host.addEventListener("pointerleave", off); host.addEventListener("focusin", on); host.addEventListener("focusout", off);
      } else if (!reduce) {
        new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting && !document.hidden; if (running && !was) requestAnimationFrame(frame); }).observe(cv);
        document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; });
      }
      let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (reduce) for (let k = 0; k < 900; k++) mot.frame(c, s); }, 250); });
    },
  };
})();

/* flow.js — live phase-space backgrounds, shared by chilperic.github.io, FokoLab and the
   Plant Logic guide. Any <canvas class="flow" data-system="NAME"> gets trajectories of
   that dynamical system, integrated with fourth-order Runge–Kutta in the browser.
   Optional: data-anchor="CSS selector" centres the attractor on an element;
   data-scale="1.2" zooms; data-palette="green|gold|teal|rust|violet|mixed|light".
   Static (pre-drawn) for readers who prefer reduced motion; paused when off screen. */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SYS = {
    // predator–prey with logistic prey: a stable focus (FokoLab example)
    pp: { f: (x, y) => [x * (1 - x / 10) - .4 * x * y, .2 * x * y - .3 * y], c: [1.5, 2.125], span: [11, 5.2], box: [[.3, 8.8], [.2, 4.4]], dt: .035, name: "predator–prey model (stable focus)" },
    // Stuart–Landau normal form of a Hopf bifurcation: a circular limit cycle
    hopf: { f: (x, y) => { const r = x * x + y * y; return [x - 1.3 * y - x * r, 1.3 * x + y - y * r]; }, c: [0, 0], span: [5.4, 3.2], box: [[-2.6, 2.6], [-1.6, 1.6]], dt: .02, name: "Hopf normal form (circular limit cycle)" },
    // Van der Pol relaxation oscillator
    vdp: { f: (x, y) => [y, 1.6 * (1 - x * x) * y - x], c: [0, 0], span: [7.5, 11], box: [[-3.5, 3.5], [-5, 5]], dt: .012, name: "Van der Pol oscillator (relaxation limit cycle)" },
    // FitzHugh–Nagumo excitable cell
    fhn: { f: (v, w) => [v - v * v * v / 3 - w + .5, .08 * (v + .7 - .8 * w)], c: [0, .57], span: [6, 3.6], box: [[-2.6, 2.6], [-.9, 2.4]], dt: .05, name: "FitzHugh–Nagumo model (oscillating excitable cell)" },
    // Sel'kov model of glycolytic oscillations
    selkov: { f: (x, y) => [-x + .08 * y + x * x * y, .6 - .08 * y - x * x * y], c: [.9, 1.35], span: [3.4, 3.2], box: [[0, 3], [0, 3]], dt: .03, name: "Sel'kov glycolysis model (metabolic limit cycle)" },
    // Brusselator chemical oscillator
    bruss: { f: (x, y) => [1 - 4 * x + x * x * y, 3 * x - x * x * y], c: [2.05, 2.8], span: [5.2, 5.6], box: [[0, 4.5], [0, 5.5]], dt: .02, name: "Brusselator (chemical limit cycle)" },
    // damped double well: two attractors, a bistable switch
    bistable: { f: (x, y) => [y, x - x * x * x - .28 * y], c: [0, 0], span: [4.4, 3.4], box: [[-2.1, 2.1], [-1.6, 1.6]], dt: .03, name: "double-well system (two stable states)" },
    // Lorenz attractor seen in the x–z plane (third coordinate integrated alongside)
    lorenz: { f3: (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], c: [0, 25], span: [60, 56], dt: .006, name: "Lorenz system (chaotic attractor)" },
    // Rössler band, seen from above (x–y)
    rossler: { f3: (x, y, z) => [-y - z, x + .2 * y, .2 + z * (x - 5.7)], p: [0, 1], s3: [[-8, 8], [-8, 8], [0, 1]], c: [1, -1.5], span: [27, 25], dt: .03, life: [40, 60], name: "Rössler system (chaotic band)" },
    // Thomas' cyclically symmetric attractor, x–y
    thomas: { f3: (x, y, z) => [Math.sin(y) - .208186 * x, Math.sin(z) - .208186 * y, Math.sin(x) - .208186 * z], p: [0, 1], s3: [[-3, 3], [-3, 3], [-3, 3]], c: [0, 0], span: [10, 9], dt: .08, life: [60, 90], name: "Thomas system (cyclically symmetric attractor)" },
    // Lotka–Volterra: a family of closed cycles around (1, 1)
    lv: { f: (x, y) => [x - x * y, x * y - y], c: [1.15, 1.15], span: [4.6, 4.2], box: [[.25, 2.6], [.25, 2.6]], dt: .03, name: "Lotka–Volterra model (nested closed cycles)" },
    // hard excitation: stable rest, an unstable cycle at r = 1 and a stable cycle at r = 2
    hardex: { f: (x, y) => { const r2 = x * x + y * y, g = -(r2 - 1) * (r2 - 4) / 4; return [g * x - 1.2 * y, g * y + 1.2 * x]; }, c: [0, 0], span: [6.4, 5.2], box: [[-2.8, 2.8], [-2.8, 2.8]], dt: .02, name: "oscillator with hard excitation (rest and limit cycle coexist)" },
  };
  const PAL = {
    mixed: ["#1c6672", "#c98e26", "#486b44", "#a85c35", "#725f95"],
    green: ["#486b44", "#6f8f5c", "#0e3f33", "#c98e26"],
    gold: ["#e0b257", "#c98e26", "#f2d48f", "#a6d49a"],
    teal: ["#1c6672", "#4a9be0", "#7cc8cc", "#c98e26"],
    rust: ["#a85c35", "#d98b5f", "#725f95", "#c98e26"],
    violet: ["#725f95", "#9d8cc4", "#4a9be0", "#c98e26"],
    light: ["#ffffff", "#e0b257", "#a6d49a", "#7cc8cc"],
    nteal: ["#6ec3f4", "#9fe3ff", "#f2b84b", "#ffffff"],
    ngreen: ["#7bd389", "#c4f1a8", "#f2b84b", "#9fe3ff"],
    ngold: ["#f2b84b", "#ffd98a", "#ff8a65", "#ffffff"],
    nrust: ["#ff8a65", "#ffc2a8", "#f2b84b", "#a78bfa"],
    nviolet: ["#a78bfa", "#d4c6ff", "#6ec3f4", "#f2b84b"],
    nmixed: ["#6ec3f4", "#f2b84b", "#7bd389", "#ff8a65", "#a78bfa"],
  };
  function rk(sys, s, dt) {
    if (sys.f3) {
      const F = (p) => sys.f3(p[0], p[1], p[2]), add = (p, k, h) => p.map((v, i) => v + h * k[i]);
      const k1 = F(s), k2 = F(add(s, k1, dt / 2)), k3 = F(add(s, k2, dt / 2)), k4 = F(add(s, k3, dt));
      return s.map((v, i) => v + dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
    }
    const f = sys.f, [x, y] = s;
    const k1 = f(x, y), k2 = f(x + dt / 2 * k1[0], y + dt / 2 * k1[1]), k3 = f(x + dt / 2 * k2[0], y + dt / 2 * k2[1]), k4 = f(x + dt * k3[0], y + dt * k3[1]);
    return [x + dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y + dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
  }
  function start(cv) {
    if (cv.dataset.flowOn) return; cv.dataset.flowOn = "1";
    const pal = PAL[cv.dataset.palette || "mixed"] || PAL.mixed;
    if (window.FokoMotifs && FokoMotifs.has(cv.dataset.system)) return FokoMotifs.start(cv, cv.dataset.system, pal, ".42");
    const sys = SYS[cv.dataset.system || "pp"]; if (!sys) return;
    const zoom = parseFloat(cv.dataset.scale || "1");
    const note = cv.parentElement.querySelector(".flow-note");
    if (note && !note.textContent.trim()) note.textContent = `Background: ${sys.name}, computed live in your browser`;
    let g, W, H, anchor, parts = [], running = false;
    const pi = sys.p || [0, 2], proj = (s) => sys.f3 ? [s[pi[0]], s[pi[1]]] : s;
    const map = (s) => { const [x, y] = proj(s); return [anchor[0] + (x - sys.c[0]) * W / sys.span[0] * zoom, anchor[1] - (y - sys.c[1]) * H / sys.span[1] * zoom]; };
    const spawn = () => {
      let s;
      if (sys.f3) s = (sys.s3 || [[-15, 15], [-15, 15], [5, 45]]).map(([a, b]) => a + Math.random() * (b - a));
      else s = [sys.box[0][0] + Math.random() * (sys.box[0][1] - sys.box[0][0]), sys.box[1][0] + Math.random() * (sys.box[1][1] - sys.box[1][0])];
      return { s, t: 0, life: sys.life ? sys.life[0] + Math.random() * sys.life[1] : (sys.f3 ? 30 : 12) + Math.random() * (sys.f3 ? 40 : 28), c: pal[(Math.random() * pal.length) | 0] };
    };
    function size() {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = Math.max(1, W * d); cv.height = Math.max(1, H * d);
      g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
      const a = cv.dataset.anchor && document.querySelector(cv.dataset.anchor);
      if (a && W > 700) { const ar = a.getBoundingClientRect(); anchor = [ar.left - r.left + ar.width / 2, ar.top - r.top + ar.height / 2]; }
      else anchor = [W * (parseFloat(cv.dataset.x || ".72")), H * (parseFloat(cv.dataset.y || ".5"))];
      parts = Array.from({ length: Math.round((W > 700 ? 64 : 30) * parseFloat(cv.dataset.density || "1")) }, spawn);
    }
    const alpha = parseFloat(cv.dataset.alpha || ".42");
    function step(n) {
      g.lineWidth = 1.5; g.lineCap = "round"; g.globalAlpha = alpha;
      for (const p of parts) {
        for (let i = 0; i < n; i++) {
          const a0 = map(p.s); p.s = rk(sys, p.s, sys.dt); p.t += sys.dt; const a1 = map(p.s);
          if (!isFinite(a1[0])) { Object.assign(p, spawn()); break; }
          g.strokeStyle = p.c; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.stroke();
        }
        if (p.t > p.life) Object.assign(p, spawn());
      }
      g.globalAlpha = 1;
    }
    function frame() {
      if (!running) return;
      g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.03)"; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = "source-over"; step(sys.f3 ? 4 : 2); requestAnimationFrame(frame);
    }
    const still = () => { for (let k = 0; k < (sys.f3 ? 900 : 450); k++) step(1); };
    size();
    if (reduce || cv.dataset.calm) still();
    if (cv.dataset.calm && !reduce) {
      const host = cv.closest(cv.dataset.calm) || cv.parentElement;
      const on = () => { if (!running) { running = true; requestAnimationFrame(frame); } }, off = () => { running = false; };
      host.addEventListener("pointerenter", on); host.addEventListener("pointerleave", off); host.addEventListener("focusin", on); host.addEventListener("focusout", off);
    } else if (!reduce) {
      new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting && !document.hidden; if (running && !was) requestAnimationFrame(frame); }).observe(cv);
      document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; });
    }
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (reduce) still(); }, 200); });
  }
  window.FokoFlow = { start };
  const go = () => document.querySelectorAll("canvas.flow").forEach(start);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
