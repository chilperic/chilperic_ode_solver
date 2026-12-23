/* Pictures and controls for the Soil lab and Cantor's paradise (computations: app/deep.js). */
(function (root) {
  'use strict';
  const FokoStyle = (typeof self !== 'undefined' ? self : globalThis).FokoStyle || require('./fokoplot-style.js');
  const S = root.FokoDeep, [BLUE, RED, GREEN] = FokoStyle.series, OCHRE = FokoStyle.series[4], INK = FokoStyle.ink, SOFT = FokoStyle.ink2, W = 1360, H = 900;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, num = (v, d) => v.toFixed(d == null ? 1 : d).replace('-', '−'), pct = (v) => Math.round(100 * v);
  const earlier = root.FokoKinds;
  root.FokoKinds = (t) => {
    const { params, slider, choice, el, say, plotBox, pageCanvas, later, go, side, keep, begin } = t, one = { a: '' };
    const val = (k, v) => (params[k] != null ? params[k] : v), set = (k, ms) => (v) => { params[k] = v; later(ms == null ? 20 : ms); };
    const button = (text, on, cls) => { const b = el('button', cls || 'btn line', text); b.type = 'button'; b.onclick = on; return b; };
    const canvas = (says) => { const c = pageCanvas(W, H), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; c.setAttribute('aria-label', says); return [g, c]; };
    const text = (g, s, x, y, size, c, align) => { g.font = `${innerWidth < 600 && size < 45 ? Math.round(size * 1.3) : size}px Nunito`; g.fillStyle = c || INK; g.textAlign = align || 'center'; g.fillText(s, x, y); };

    const soak = () => ({
      asks: one,
      side(box) {
        box.append(slider({ key: 'rain', label: 'Rain', lo: 1, hi: 150, step: 1, unit: 'mm per hour', value: val('rain', 30), on: set('rain') }),
          slider({ key: 'hours', label: 'It rains for', lo: 0.25, hi: 12, step: 0.25, unit: 'hours', value: val('hours', 2), on: set('hours') }),
          slider({ key: 'wet', label: 'Pores already full of water', lo: 0, hi: 0.9, step: 0.05, value: val('wet', 0.2), on: set('wet') }));
      },
      draw() {
        const rain = val('rain', 30), hours = val('hours', 2), wet = val('wet', 0.2), keys = Object.keys(S.SOILS), R = keys.map((k) => S.soak(k, rain, hours, wet)), [g] = canvas('Three pits after the rain: ' + keys.map((k, i) => `${S.SOILS[k].name} wet to ${Math.round(R[i].depth)} mm`).join(', '));
        const deep = Math.max(...R.map((r) => r.depth)), scale = [200, 400, 800, 1600, 3200, 6400].find((v) => v >= deep * 1.05) || 12800, top = 300, k = 520 / scale, most = rain * hours, tint = ['#f1dfae', '#c9a77c', '#c98d72'];
        keys.forEach((id, i) => {
          const x = 150 + 410 * i, r = R[i], w = 340;
          g.fillStyle = tint[i]; g.fillRect(x, top, w, 520); g.fillStyle = 'rgba(38,98,158,.52)'; g.fillRect(x, top, w, Math.min(520, r.depth * k));
          const grain = [9, 5, 2.4][i], step = [34, 22, 13][i]; g.fillStyle = 'rgba(40,40,40,.22)'; for (let y = top + step; y < top + 512; y += step) for (let a = x + step / 2 + ((y - top) / step % 2) * step / 2; a < x + w - 4; a += step) { g.beginPath(); g.arc(a, y, grain, 0, 7); g.fill(); }
          const pool = 130 * r.off / most; g.fillStyle = 'rgba(38,98,158,.75)'; g.fillRect(x, top - pool, w, pool); g.strokeStyle = GREEN; g.lineWidth = 6; g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, top); g.stroke();
          text(g, S.SOILS[id].name, x + w / 2, 62, 44); text(g, `${Math.round(r.in)} mm in`, x + w / 2, 108, 30, BLUE); text(g, r.off > 0.5 ? `${Math.round(r.off)} mm runs off` : 'nothing runs off', x + w / 2, 150, 30, r.off > 0.5 ? RED : SOFT);
        });
        text(g, '0', 128, top + 12, 26, SOFT, 'right'); [0.25, 0.5, 0.75, 1].forEach((f) => text(g, scale * f >= 1000 ? `${scale * f / 1000} m` : `${scale * f / 10} cm`, 128, top + 520 * f + (f === 1 ? 0 : 9), 26, SOFT, 'right'));
        keep({ x: [1, 2, 3], series: [{ name: 'water taken in [mm]', y: R.map((r) => r.in) }, { name: 'runs off [mm]', y: R.map((r) => r.off) }, { name: 'wet to a depth of [mm]', y: R.map((r) => r.depth) }], xlabel: '1 sand, 2 loam, 3 clay' });
        const off = keys.filter((_, i) => R[i].off > 0.5).map((q) => S.SOILS[q].name.toLowerCase()), first = R.findIndex((r) => r.off > 0.5);
        say(!off.length ? 'All three soils swallow this rain.' : `${off.length === 3 ? 'Too much rain for all three soils.' : `Too much rain for ${off.join(' and ')}.`} On clay, puddles stand after ${R[2].pond * 60 < 90 ? `${Math.max(1, Math.round(R[2].pond * 60))} minutes` : `${num(R[2].pond)} hours`}, and ${pct(R[2].off / most)} % of the water runs away.`,
          [{ pass: R.every((r) => Math.abs(r.in + r.off - most) < 1e-6), text: `Water in + water that runs off = ${num(most, most < 10 ? 1 : 0)} mm of rain` }, { pass: true, text: 'The wet soil is treated as completely full. Where nothing runs off, real water spreads thinner and goes deeper.' }]);
      },
      eqs: 'speed into the soil = K · (1 + suction · free pores ÷ water taken in)<br>before puddles stand: speed = rain', sources: 'Green and Ampt (1911), Journal of Agricultural Science 4, 1. Values for bare soil: Rawls, Brakensiek and Miller (1983), Journal of Hydraulic Engineering 109, 62. Cracks, worm holes and plants change them a lot.',
    });

    const warmth = () => ({
      asks: one,
      side(box) {
        const span = val('day', 0) ? 'day' : 'year';
        box.append(choice('Follow the ground through', [['0', 'a year'], ['1', 'a day']], String(val('day', 0)), (v) => { params.day = Number(v); delete params.z; side(); go(); }),
          slider({ key: 'z', label: 'Depth', lo: 0, hi: span === 'year' ? 10 : 0.6, step: span === 'year' ? 0.1 : 0.01, unit: 'm', value: val('z', span === 'year' ? 2 : 0.1), on: set('z') }),
          slider({ key: 'A', label: 'Swing at the surface, up and down', lo: 1, hi: 25, step: 0.5, unit: '°C', value: val('A', 10), on: set('A') }),
          choice('The ground is', Object.keys(S.GROUND).map((k, i) => [String(i), k]), String(val('g', 3)), (v) => { params.g = Number(v); go(); }));
      },
      draw() {
        const day = val('day', 0), span = day ? 'day' : 'year', z = val('z', day ? 0.1 : 2), A = val('A', 10), ground = Object.keys(S.GROUND)[val('g', 3)], m = S.warmth(ground, span), N = day ? 24 : 12, x = Array.from({ length: 241 }, (_, i) => i * N / 240), wave = (d) => x.map((v) => m.at(d, v / N, A, 10)), late = m.late(z) * N;
        const d = { x, series: [{ name: 'surface', y: wave(0), color: OCHRE }, { name: z ? `${num(z, day ? 2 : 1)} m deep` : 'also at the surface', y: wave(z), color: BLUE }], xlabel: day ? 'hours' : 'months', ylabel: 'temperature [°C]' }; plotBox(d); keep(d);
        const swing = A * m.left(z), when = day ? `${num(late)} hours` : `${num(late)} months`;
        say(z === 0 ? 'At the surface the ground follows the weather. Go deeper.' : `At ${num(z, day ? 2 : 1)} m only ${pct(m.left(z)) < 1 ? 'less than 1' : pct(m.left(z))} % of the swing is left: ${num(swing, swing < 1 ? 2 : 1)} °C up and down. The warmest moment comes ${when} late${!day && late > 5 && late < 7 ? ', so it is warmest down there in winter' : ''}.`,
          [{ pass: true, text: `The swing shrinks to 37 % every ${m.d < 1 ? `${num(100 * m.d, 0)} cm` : `${num(m.d, 2)} m`}` }, { pass: true, text: 'Even ground, no frost, no flowing water, average 10 °C' }]);
      },
      eqs: 'T = mean + A · e<sup>−z/d</sup> · sin(2πt/P − z/d)<br>d = √(κ · P ÷ π)', sources: 'Heat conduction in even ground, as Fourier solved it. How fast heat spreads in each soil: Oke (1987), Boundary Layer Climates, table 2.1.',
    });

    const pull = () => ({
      asks: one,
      side(box) {
        box.append(slider({ key: 'dry', label: 'Dryness of the soil (its pull on water)', lo: 0, hi: 5, step: 0.1, unit: 'MPa', value: val('dry', 0.5), on: set('dry') }),
          slider({ key: 'need', label: 'Water the leaf loses', lo: 0.5, hi: 14, step: 0.25, unit: 'mmol m⁻² s⁻¹', value: val('need', 4), on: set('need') }),
          slider({ key: 'half', label: 'Pull at which half the flow is lost', lo: 1, hi: 6, step: 0.1, unit: 'MPa', value: val('half', 3), on: set('half') }));
      },
      draw() {
        const dry = val('dry', 0.5), need = val('need', 4), half = val('half', 3), r = S.pull(dry, half, need), end = dry + 2.2 * half, x = Array.from({ length: 121 }, (_, i) => dry + (end - dry) * i / 120), d = { x, series: [{ name: 'water the pipes can carry', y: x.map((p) => S.flow(dry, p, half)), color: BLUE }, { name: 'water the leaf loses', y: x.map(() => need), color: RED }], xlabel: 'pull in the leaf [MPa]', ylabel: 'water [mmol m⁻² s⁻¹]' };
        if (r.leaf !== null) { d.mark = r.leaf; d.markLabel = 'the leaf'; } plotBox(d); keep(d);
        say(r.leaf === null ? `The pipes cannot follow. They carry at most ${num(r.most)}, and the leaf loses ${num(need, 2)}. Its pores must close, or air fills the pipes one after another.` : `The leaf must pull with ${num(r.leaf)} MPa, about ${Math.round(r.leaf / 0.101325)} times the pressure of the air. ${r.lost > 0.02 ? `Air bubbles then block ${pct(r.lost)} % of the flow near the leaf.` : 'The pipes stay almost full.'}`,
          [{ pass: r.leaf === null || Math.abs(S.flow(dry, r.leaf, half) - need) < 1e-6, text: `Most the pipes can carry from this soil: ${num(r.most)} mmol m⁻² s⁻¹` }, { pass: true, text: 'Left out: water stored in the stem, height, and drying of the soil next to the root' }]);
      },
      eqs: 'k(p) = k<sub>max</sub> · 2<sup>−(p ÷ half)³</sup><br>flow = sum of k(p) from the pull in the soil to the pull in the leaf', sources: 'After Sperry and Love (2015), What plant hydraulics can tell us about responses to climate-change droughts, New Phytologist 207, 14. The values are examples.',
    });

    const cantor = () => ({
      asks: one,
      side(box) {
        box.append(slider({ key: 'n', label: 'Steps', lo: 0, hi: 12, step: 1, value: val('n', 6), on: set('n') }), slider({ key: 'm', label: 'Share cut out of the middle', lo: 0.05, hi: 0.8, step: 0.01, value: val('m', 1 / 3), on: set('m') }), button('Cut out one third', () => { delete params.m; side(); go(); }, 'textlink'));
      },
      draw() {
        const n = val('n', 6), m = val('m', 1 / 3), [g] = canvas(`Cantor’s set after ${n} steps`), row = Math.min(104, 800 / (n + 1)), COL = [BLUE, GREEN, OCHRE, RED, FokoStyle.series[3]];
        for (let i = 0; i <= n; i += 1) { g.fillStyle = COL[i % 5]; S.cantor(i, m).forEach(([a, b]) => g.fillRect(60 + 1240 * a, 40 + i * row, Math.max(0.7, 1240 * (b - a)), row * 0.52)); }
        const P = S.cantor(n, m), len = P.reduce((s, [a, b]) => s + b - a, 0), D = S.dimension(m); keep({ x: P.map((_, i) => i + 1), series: [{ name: 'from', y: P.map((p) => p[0]) }, { name: 'to', y: P.map((p) => p[1]) }], xlabel: 'piece' });
        say(n === 0 ? 'One line of length 1. Cut out its middle, then the middle of every piece that is left.' : `${P.length.toLocaleString('en')} ${P.length === 1 ? 'piece' : 'pieces'} with a total length of ${len < 0.001 ? len.toExponential(1) : num(len, 3)}. Go on for ever and the length is zero. Yet as many points remain as the whole line had.`,
          [{ pass: Math.abs(len - (1 - m) ** n) < 1e-9, text: `Length = (1 − ${num(m, 2)}) to the power ${n}` }, { pass: true, text: `Dimension ${num(D, 3)}: more than single points (0), less than a line (1)` }, { pass: true, text: 'Why as many points: note left or right at every step. Each endless list of lefts and rights leads to one point, just as each number has its endless list of 0s and 1s.' }]);
      },
      eqs: 'length after n steps = (1 − m)ⁿ<br>dimension = ln 2 ÷ ln(2 ÷ (1 − m))', sources: 'Cantor (1883), Über unendliche, lineare Punktmannichfaltigkeiten 5, Mathematische Annalen 21, 545.',
    });

    const diagonal = () => {
      let seed = 1, rows = null, added = 0;
      const fresh = () => { rows = S.list(val('n', 10), seed); added = 0; };
      return {
        asks: one,
        side(box) {
          box.append(slider({ key: 'n', label: 'Numbers in the list', lo: 4, hi: 16, step: 1, value: val('n', 10), on: (v) => { params.n = v; rows = null; later(20); } }),
            button('Put the missing number on the list', () => { rows = [S.missing(rows), ...rows.slice(0, -1)]; added += 1; go(); }), button('Another list', () => { seed += 1; rows = null; go(); }));
        },
        draw() {
          if (!rows || rows.length !== val('n', 10)) fresh(); const n = rows.length, miss = S.missing(rows), [g] = canvas('A list of numbers with the digits on its diagonal marked'), k = Math.min(74, 700 / n), x0 = 680 - (n * k) / 2 + 40, size = k * 0.62;
          rows.forEach((r, i) => { const y = 50 + (i + 0.5) * k; text(g, '0.', x0 - 8, y + size * 0.35, size, SOFT, 'right'); r.forEach((d, j) => { const x = x0 + (j + 0.5) * k; if (i === j) { g.fillStyle = '#f6ddd2'; g.beginPath(); g.arc(x, y, k * 0.42, 0, 7); g.fill(); } text(g, d, x, y + size * 0.35, size, i === j ? RED : INK); }); text(g, '…', x0 + (n + 0.35) * k, y + size * 0.35, size, SOFT); });
          const y = 50 + (n + 0.95) * k; g.strokeStyle = FokoStyle.axis; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - k, y - k * 0.62); g.lineTo(x0 + (n + 0.7) * k, y - k * 0.62); g.stroke(); text(g, '0.', x0 - 8, y + size * 0.35, size, BLUE, 'right'); miss.forEach((d, j) => text(g, d, x0 + (j + 0.5) * k, y + size * 0.35, size, BLUE)); text(g, '…', x0 + (n + 0.35) * k, y + size * 0.35, size, BLUE); text(g, 'missing', x0 - k * 0.95, y + size * 0.3, 30, BLUE, 'right');
          keep({ x: rows.map((_, i) => i + 1), series: rows.map((_, j) => ({ name: 'digit ' + (j + 1), y: rows.map((r) => r[j]) })), xlabel: 'number on the list' });
          say(added ? `The blue number went to the top of the list, and at once another one is missing. ${added > 2 ? 'This never ends.' : 'Try again.'}` : 'The blue number is not on the list. It differs from the first number in the first digit, from the second in the second digit, and so on down the diagonal.',
            [{ pass: rows.every((r, i) => r[i] !== miss[i]), text: 'Different from every number shown, in the red digit' }, { pass: true, text: 'The same works for an endless list. So no list, not even an endless one, holds all numbers between 0 and 1: there is more than one size of infinity.' }]);
        },
        eqs: 'digit k of the new number = 5, or 6 if number k on the list has a 5 there', sources: 'Cantor (1891), Über eine elementare Frage der Mannigfaltigkeitslehre, Jahresbericht der Deutschen Mathematiker-Vereinigung 1, 75. David Hilbert (1926), Über das Unendliche, Mathematische Annalen 95, 161: “No one shall expel us from the paradise that Cantor has created.”',
      };
    };

    const loops = () => {
      const POSTS = [[430, 470], [930, 470]], R = 34, READY = { a: 'Once round one post', b: 'There and back', c: 'Twice round', d: 'A figure of eight', e: 'The picture puzzle' }, WORDS = { a: 'a', b: 'aA', c: 'aa', d: 'aB', e: 'abAB' };
      let loop = null, raf = 0, own = false, tight = false; const two = () => val('posts', 2) > 1, posts = () => (two() ? POSTS : [[680, 470]]);
      const ring = (o, dir, r) => Array.from({ length: 41 }, (_, i) => { const a = Math.PI / 2 + dir * 2 * Math.PI * i / 40; return [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)]; });
      const ready = (w) => { const P = posts(); return S.relax(S.even([...w].flatMap((c, i) => { const o = P[Math.min(P.length - 1, 'ab'.indexOf(c.toLowerCase()))]; return [[680 + 26 * (i - 1.5), 800 - 12 * i], ...ring(o, c < 'a' ? -1 : 1, 150 + 42 * i)]; }), 360).loop, P, R, 140).loop; };
      const paint = () => {
        const [g, c] = canvas('A loop of rubber and posts it may go round'); posts().forEach((o) => { g.fillStyle = '#e4d2b0'; g.strokeStyle = OCHRE; g.lineWidth = 6; g.beginPath(); g.arc(o[0], o[1], R - 6, 0, 7); g.fill(); g.stroke(); });
        if (loop && loop.length) { g.strokeStyle = RED; g.lineWidth = 7; g.beginPath(); loop.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.stroke(); if (S.even(loop, 8).length < 40) { g.fillStyle = RED; g.beginPath(); g.arc(...loop[0], 12, 0, 7); g.fill(); } }
        hand(c);
      };
      const verdict = () => {
        const w = S.word(loop, posts()), n = S.turns(w), k = two() ? 2 : 1, free = !w; keep({ x: loop.map((_, i) => i), series: [{ name: 'x', y: loop.map((p) => p[0]) }, { name: 'y', y: loop.map((p) => p[1]) }] });
        const round = (v) => `${Math.abs(v) === 1 ? 'once' : Math.abs(v) === 2 ? 'twice' : Math.abs(v) + ' times'} ${v > 0 ? 'one way' : 'the other way'}`;
        say(free ? 'This loop comes off. It can shrink to a single point without crossing a post.' : k === 2 && !n[0] && !n[1] ? 'Counted with direction, it goes round neither post. Still it cannot come off! Take away either post, and it falls free.' : `This loop is caught. It goes round ${k === 2 ? [['left', n[0]], ['right', n[1]]].filter((v) => v[1]).map(([s, v]) => `the ${s} post ${round(v)}`).join(' and round ') : `the post ${round(n[0])}`}.`,
          [{ pass: true, text: free ? 'Every crossing is undone by the next one' : `Its word: ${[...w].map((c) => (c < 'a' ? c.toLowerCase() + '⁻¹' : c)).join(' ')}. Loops with the same word can be moved into each other.` }, { pass: true, text: 'Pulling and bending never changes the word, only crossing a post does' }]);
      };
      const shrink = () => {
        cancelAnimationFrame(raf); if (!loop) return; tight = true; const before = S.word(loop, posts()); let k = 0; const some = (n) => { const r = S.relax(loop, posts(), R, n); loop = r.loop; return r.still; };
        const done = () => { paint(); if (S.word(loop, posts()) !== before) { go(); return; } verdict(); };
        if (calm()) { some(3000); done(); return; }
        const step = () => { k += 1; const end = some(10); paint(); if (end || k > 300) { done(); return; } raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
      };
      function hand(c) {
        if (c._hand) return; c._hand = true; c.style.touchAction = 'none'; c.style.cursor = 'crosshair'; let on = false; const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
        c.addEventListener('pointerdown', (e) => { e.preventDefault(); cancelAnimationFrame(raf); on = true; own = true; tight = false; loop = [at(e)]; c.setPointerCapture(e.pointerId); begin('Draw a loop. Let go and it closes.'); paint(); });
        c.addEventListener('pointermove', (e) => { if (!on) return; const p = at(e), q = loop[loop.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 6) { loop.push(p); paint(); } });
        const end = () => { if (!on) return; on = false; if (loop.length < 8) { own = false; go(); return; } loop = S.tighten(S.even(loop, 360).loop, posts(), R); paint(); verdict(); }; c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
      }
      return {
        asks: one, stop() { cancelAnimationFrame(raf); },
        side(box) {
          const keys = Object.keys(READY).filter((k) => two() || 'abc'.includes(k));
          box.append(choice('Posts', [['2', 'two'], ['1', 'one']], String(val('posts', 2)), (v) => { params.posts = Number(v); own = false; if (v === '1' && val('w', 5) > 3) params.w = 1; side(); go(); }),
            choice('A loop to start from', keys.map((k) => [String('abcde'.indexOf(k) + 1), READY[k]]), String(Math.min(val('w', 5), keys.length)), (v) => { params.w = Number(v); own = false; go(); }), button('Pull it tight', shrink, 'btn'), el('p', 'small quiet', 'Or draw your own loop in the picture.'));
        },
        draw() { cancelAnimationFrame(raf); if (!own || !loop) { const k = 'abcde'[val('w', two() ? 5 : 1) - 1]; loop = ready(WORDS[k]); tight = false; } paint(); verdict(); },
        eqs: 'a: past the left post one way, a⁻¹: back. b, b⁻¹: the same for the right post.<br>a a⁻¹ and b b⁻¹ cancel. What is left names the loop.', sources: 'The fundamental group of a plane without two points: Poincaré (1895), Analysis Situs; Hatcher (2002), Algebraic Topology, chapter 1. “The picture puzzle” is a b a⁻¹ b⁻¹: a picture hung on two nails that falls when either nail is pulled out.',
      };
    };

    const godel = () => {
      let k = 1, guess = '';
      const pick = () => val('s', 4), about = () => [`Machine ${k} never prints “good morning”`, `Machine ${k} prints “Machine ${k} never prints “good morning””`, `Machine ${k} prints “good morning”`, S.itself(k)][pick() - 1];
      const lines = (g, s, w) => { const out = ['']; s.split(' ').forEach((x) => { const l = out[out.length - 1], n = l ? l + ' ' + x : x; if (l && g.measureText(n).width > w) out.push(x); else out[out.length - 1] = n; }); return out; };
      /* a slip of paper with the sentence on it; returns where it ends */
      const slip = (g, s, y, c, fill, mark) => {
        const size = innerWidth < 600 ? 60 : 36; g.font = `${size}px Nunito`; const L = lines(g, s, 980), h = L.length * size * 1.3 + 34; g.fillStyle = fill; g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.roundRect(150, y, 1130, h, 14); g.fill(); g.stroke();
        L.forEach((l, i) => text(g, l, 236, y + 14 + size * 1.3 * (i + 0.78), size, INK, 'left')); text(g, mark, 192, y + h / 2 + 16, 48, c); return y + h;
      };
      return {
        asks: one,
        side(box) {
          box.append(choice('Give the machine a sentence', [['4', 'one that speaks about itself'], ['1', 'it never prints “good morning”'], ['2', 'it prints the sentence before'], ['3', 'it prints “good morning”']], String(pick()), (v) => { params.s = Number(v); guess = ''; side(); go(); }));
          if (pick() === 4) box.append(el('p', 'small', 'Should an honest machine print it? Try both.'), button('Suppose it prints it', () => { guess = 'yes'; go(); }), button('Suppose it never does', () => { guess = 'no'; go(); }));
          if (pick() === 4 && k < 4) box.append(button(`Build machine ${k + 1}, which knows it`, () => { k += 1; guess = ''; side(); go(); }, 'btn'));
          if (pick() === 4) box.append(el('p', 'small quiet', 'The doubling of a text is the text, followed by itself in quotation marks. Double the words inside the marks, and you get the whole sentence again.'));
          if (k > 1) box.append(button('Back to machine 1', () => { k = 1; guess = ''; side(); go(); }, 'textlink'));
        },
        draw() {
          const s = about(), p = S.prints(k, s), own = pick() === 4, true_ = S.holds(s), known = Array.from({ length: k - 1 }, (_, i) => S.itself(i + 1)), [g] = canvas(`Machine ${k} and the sentence: ${s}`);
          // the machine: a box with three cog wheels and a slot
          g.fillStyle = '#e8eef5'; g.strokeStyle = BLUE; g.lineWidth = 6; g.beginPath(); g.roundRect(430, 24, 500, 150, 26); g.fill(); g.stroke(); text(g, `Machine ${k}`, 760, 116, 52, INK);
          [[500, 100, 34], [560, 74, 24], [566, 126, 20]].forEach(([x, y, r], n) => { g.strokeStyle = [OCHRE, RED, GREEN][n]; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 96; i += 1) { const a = i * Math.PI / 48, q = r + (Math.sin(a * 9) > 0 ? 6 : 0); g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); g.stroke(); });
          text(g, 'prints sentences about what machines print, and only true ones', 680, 222, 30, SOFT);
          let y = 252; (innerWidth < 600 ? known.slice(-1) : known).forEach((x) => { y = slip(g, x, y, GREEN, '#eef7f1', '✓') + 16; });
          const top = y + (known.length ? 6 : 40), end = slip(g, s, top, p ? GREEN : RED, p ? '#eef7f1' : '#fdf1ec', p ? '✓' : own ? '?' : '×');
          if (own) { g.strokeStyle = RED; g.lineWidth = 6; const a = top + 34, b = end - 30; g.beginPath(); g.moveTo(1280, b); g.bezierCurveTo(1350, b, 1350, a, 1290, a); g.stroke(); g.beginPath(); g.moveTo(1308, a - 14); g.lineTo(1288, a); g.lineTo(1308, a + 14); g.stroke(); }
          keep({ x: [...known, s].map((_, i) => i + 1), series: [{ name: 'true', y: [...known, s].map((x) => Number(S.holds(x))) }, { name: 'printed by this machine', y: [...known, s].map((x) => Number(S.prints(k, x))) }], xlabel: 'sentence' });
          say(!own ? (p ? 'True, and the machine prints it.' : 'False, so an honest machine never prints it.') : guess === 'yes' ? 'Then the sentence is false, because it says it is never printed. The machine has printed something false. It is not honest any more.' : guess === 'no' ? 'Then what the sentence says is right. It is true, and this honest machine can never say so.'
            : k > 1 ? `Machine ${k} prints the sentence that machine ${k - 1} could not. But now there is a sentence about machine ${k}. ${k > 2 ? 'This never ends.' : ''}` : 'This sentence says of itself that machine 1 never prints it. Should the machine print it?',
          [{ pass: S.sentence(s) !== null, text: `The sentence is ${true_ ? 'true' : 'false'}. Machine ${k} ${p ? 'prints it' : 'never prints it'}.` }, { pass: true, text: 'We can see that the sentence is true because we look from outside and take the machine to be honest. From inside it stays out of reach.' }]);
        },
        eqs: 'doubling of A = A “A”<br>A = Machine 1 never prints the doubling of<br>doubling of A = Machine 1 never prints the doubling of “Machine 1 never prints the doubling of”',
        sources: 'A toy after the printing machine in Raymond Smullyan (1992), Gödel’s Incompleteness Theorems, chapter 1. Kurt Gödel (1931), Über formal unentscheidbare Sätze der Principia Mathematica und verwandter Systeme I, Monatshefte für Mathematik und Physik 38, 173, did it with numbers instead of quotation marks: any fixed list of rules that can do arithmetic and never contradicts itself leaves some true sentence about numbers without a proof. He announced it in Königsberg on 7 September 1930. One day later, in the same city, David Hilbert ended a speech with “We must know. We will know.” The theorem is about such rules. It does not say that a cell or a mind is beyond science.',
      };
    };

    return Object.assign(earlier ? earlier(t) : {}, { soak, warmth, pull, cantor, diagonal, loops, godel });
  };
}(typeof self !== 'undefined' ? self : globalThis));
