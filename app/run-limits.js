/* Pictures and controls for the Limits lab (computations: app/limits.js). */
(function (root) {
  'use strict';
  const FokoStyle = (typeof self !== 'undefined' ? self : globalThis).FokoStyle || require('./fokoplot-style.js');
  const S = root.FokoLimits, [BLUE, RED, GREEN, VIOLET, OCHRE] = FokoStyle.series, INK = FokoStyle.ink, SOFT = FokoStyle.ink2, W = 1360, H = 900;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, num = (v, d) => v.toFixed(d == null ? 1 : d).replace('-', '−'), pct = (v) => Math.round(100 * v);
  const earlier = root.FokoKinds;
  root.FokoKinds = (t) => {
    const { params, slider, choice, el, say, plotBox, pageCanvas, later, go, side, keep } = t, one = { a: '' };
    const val = (k, v) => (params[k] != null ? params[k] : v), set = (k, ms) => (v) => { params[k] = v; later(ms == null ? 20 : ms); };
    const button = (text, on, cls) => { const b = el('button', cls || 'btn line', text); b.type = 'button'; b.style.marginTop = '8px'; b.onclick = on; return b; };
    const canvas = (says) => { const c = pageCanvas(W, H), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round'; c.setAttribute('aria-label', says); return g; };
    const text = (g, s, x, y, size, c, align) => { g.font = `${innerWidth < 600 && size < 45 ? Math.round(size * 1.3) : size}px Nunito`; g.fillStyle = c || INK; g.textAlign = align || 'center'; g.fillText(s, x, y); };

    const line = () => {
      const IDS = ['horseshoe', 'ring', 'pair', 'ball'], X = (x) => 680 + 270 * x; let raf = 0, now = null;
      const state = () => { const tall = val('tall', 1), speed = val('speed', 0.5), T = S.stay(tall, speed); return { id: IDS[val('who', 1) - 1], tall, speed, T, view: val('view', 1), at: Math.min(now == null ? val('t', 0.7) : now, 1) * T }; };
      const strip = (g, id, tall, speed, from, to, y, c) => { g.fillStyle = c; const N = 260; for (let i = 0; i < N; i += 1) { const a = from + (to - from) * i / N, b = from + (to - from) * (i + 1) / N; S.cut(id, tall, speed, (a + b) / 2).forEach(([p, q]) => { const u = y(a), v = y(b); g.fillRect(X(p), Math.min(u, v), X(q) - X(p), Math.abs(v - u) + 0.8); }); } };
      const paint = () => {
        const { id, tall, speed, T, view, at } = state(), g = canvas('A line, a creature that lives on it, and a visitor from the plane'), y0 = view === 1 ? 470 : view === 2 ? 170 : 560, bits = S.cut(id, tall, speed, at);
        g.strokeStyle = SOFT; g.lineWidth = 3; g.beginPath(); g.moveTo(60, y0); g.lineTo(1300, y0); g.stroke();
        if (view === 3) { const k = 205, dy = speed * at * k; g.save(); g.globalAlpha = 0.9; strip(g, id, tall, speed, 0, T, (u) => y0 - speed * u * k + dy, '#d7e6f3'); g.restore(); text(g, 'the line', 1300, y0 + 44, 28, SOFT, 'right'); }
        if (view === 2) { const px = Math.min(110, 620 / Math.max(1, T)); strip(g, id, tall, speed, 0, at, (u) => y0 + 26 + (at - u) * px, '#f4cdbd'); text(g, 'now', 1300, y0 - 18, 28, SOFT, 'right'); text(g, 'earlier', 1300, 850, 28, SOFT, 'right'); g.strokeStyle = FokoStyle.axis; g.lineWidth = 3; g.beginPath(); g.moveTo(1284, y0 + 60); g.lineTo(1284, 800); g.moveTo(1274, 786); g.lineTo(1284, 802); g.lineTo(1294, 786); g.stroke(); }
        g.strokeStyle = RED; g.lineWidth = 16; bits.forEach(([a, b]) => { g.beginPath(); g.moveTo(X(a), y0); g.lineTo(X(b), y0); g.stroke(); });
        // the creature: a short stroke with an eye; it can never leave the line
        g.strokeStyle = GREEN; g.lineWidth = 20; g.beginPath(); g.moveTo(150, y0); g.lineTo(212, y0); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(208, y0, 8, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(210, y0, 4, 0, 7); g.fill(); text(g, 'the creature', 176, y0 + 50, 28, GREEN);
        if (view === 1) text(g, bits.length ? (bits.length === 1 ? 'something is here' : `${bits.length} things are here`) : 'nothing is here', 680, y0 - 70, 40, bits.length ? RED : SOFT);
        return { id, tall, speed, T, view, bits };
      };
      const verdict = (s) => {
        const v = S.VISITORS[s.id], N = 4000; let sum = 0; for (let i = 0; i < N; i += 1) sum += S.cut(s.id, s.tall, s.speed, (i + 0.5) * s.T / N).reduce((m, [a, b]) => m + b - a, 0) * s.T / N;
        const ts = Array.from({ length: 121 }, (_, i) => i * s.T / 120); keep({ x: ts, series: [{ name: 'pieces on the line', y: ts.map((u) => S.cut(s.id, s.tall, s.speed, u).length) }, { name: 'length covered', y: ts.map((u) => S.cut(s.id, s.tall, s.speed, u).reduce((m, [a, b]) => m + b - a, 0)) }], xlabel: 'time [s]' });
        say(s.view === 1 ? 'The creature sees only what touches its line. Things come out of nowhere, grow, split and vanish. Nothing on the line explains why.'
          : s.view === 2 ? 'Now the creature keeps a diary. Page by page the shape comes back, without leaving the line. But is it tall, or only slow? The diary cannot say.'
            : `From the plane it is simple: ${v.name} moves across. What looked like birth, splitting and death was one thing passing by.`,
        [{ pass: Math.abs(sum * s.speed - s.tall * v.area) < 0.01, text: `Lengths in the diary, added up over time and multiplied by the speed, give the area of the visitor: ${num(s.tall * v.area, 2)}` }, { pass: true, text: 'Make the visitor twice as tall and twice as fast: the creature lives through exactly the same thing.' }, { pass: true, text: 'This is geometry, an image for a limit. It is not Gödel’s theorem.' }]);
      };
      const play = () => { cancelAnimationFrame(raf); const t0 = performance.now(); const step = (u) => { now = Math.min(1, (u - t0) / 7000); paint(); if (now < 1 && document.contains(document.querySelector('canvas'))) raf = requestAnimationFrame(step); else { params.t = 1; now = null; side(); go(); } }; raf = requestAnimationFrame(step); };
      return {
        asks: one, stop() { cancelAnimationFrame(raf); now = null; },
        side(box) {
          box.append(choice('Look', [['1', 'from inside the line'], ['2', 'from inside, with a diary'], ['3', 'from the plane above']], String(val('view', 1)), (v) => { params.view = Number(v); side(); go(); }),
            choice('Who passes through?', [['1', 'first visitor'], ['2', 'second visitor'], ['3', 'third visitor'], ['4', 'fourth visitor']], String(val('who', 1)), (v) => { params.who = Number(v); params.view = Math.min(2, val('view', 1)); side(); go(); }),
            slider({ key: 't', label: 'Moment', lo: 0, hi: 1, step: 0.01, value: val('t', 0.7), on: (v) => { cancelAnimationFrame(raf); now = null; params.t = v; later(0); } }));
          if (val('view', 1) > 1) box.append(slider({ key: 'speed', label: 'Speed of the visitor', lo: 0.25, hi: 1, step: 0.05, value: val('speed', 0.5), on: set('speed') }), slider({ key: 'tall', label: 'Height of the visitor', lo: 0.5, hi: 1.5, step: 0.05, value: val('tall', 1), on: set('tall') }));
          if (!calm()) box.append(button('Let it pass', play, 'btn'));
        },
        draw() { cancelAnimationFrame(raf); now = null; verdict(paint()); },
        eqs: 'seen at time t = the line ∩ the visitor, moved down by speed · t<br>area = speed · ∫ length seen dt', sources: 'After Edwin A. Abbott (1884), Flatland. Adding up slices to get an area: Cavalieri’s principle, 1635.',
      };
    };

    const shadow = () => ({
      asks: one,
      side(box) {
        const v = val('view', 1);
        box.append(choice('You can measure only', [['1', 'x, how fast the air turns'], ['3', 'z, how warm air is stacked']], String(val('k', 1)), (s) => { params.k = Number(s); go(); }), choice('Show', [['1', 'the number over time'], ['2', 'the number with its own past'], ['3', 'what it was made from']], String(v), (s) => { params.view = Number(s); side(); go(); }));
        if (v === 2) box.append(slider({ key: 'lag', label: 'How far back it looks', lo: 0, hi: 0.6, step: 0.01, unit: 'time units', value: val('lag', 0.1), on: set('lag', 40) }));
      },
      draw() {
        const B = S.butterfly(), k = val('k', 1) - 1, view = val('view', 1), lag = view === 2 ? Math.round(100 * val('lag', 0.1)) : 10, nm = k ? 'z' : 'x', mem = S.guessState(k, lag, 2), bare = S.guessState(k, 10, 0);
        if (view === 1) { const x = Array.from({ length: 2000 }, (_, i) => i / 100), d = { x, series: [{ name: nm, y: x.map((_, i) => B[i][k]), color: k ? OCHRE : BLUE }], xlabel: 'time', ylabel: nm, zero: false }; plotBox(d); keep(d); }
        else {
          const N = 5200, p = B.slice(lag, lag + N).map((s, i) => (view === 3 ? [s[0], s[2]] : [s[k], B[i][k]])), g = canvas(view === 3 ? 'The whole path of the Lorenz system: two wings' : `${nm} now against ${nm} a moment ago`), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), e = Math.max(...ys), X = (v) => 180 + 1000 * (v - a) / (b - a), Y = (v) => 810 - 750 * (v - c) / (e - c);
          g.lineWidth = 2.4; g.globalAlpha = 0.75; for (let i = 0; i < p.length - 1; i += 1) { g.strokeStyle = B[lag + i][0] > 0 ? BLUE : RED; g.beginPath(); g.moveTo(X(p[i][0]), Y(p[i][1])); g.lineTo(X(p[i + 1][0]), Y(p[i + 1][1])); g.stroke(); } g.globalAlpha = 1;
          text(g, view === 3 ? 'x' : `${nm} now`, 680, 878, 32, SOFT); g.save(); g.translate(120, 435); g.rotate(-Math.PI / 2); text(g, view === 3 ? 'z' : `${nm}, ${num(lag / 100, 2)} earlier`, 0, 0, 32, SOFT); g.restore();
          keep({ x: xs.map((_, i) => i / 100), series: [{ name: view === 3 ? 'x' : nm + ' now', y: xs }, { name: view === 3 ? 'z' : nm + ' earlier', y: ys }], xlabel: 'time' });
        }
        say(view === 1 ? 'This is all you get: one number that goes up and down. Three things move behind it. Can you find the others?'
          : view === 3 ? 'The butterfly. Blue is one wing, red the other. Now ask which of its shadows still knows this.'
            : k ? `One wing only! Red and blue lie on top of each other. The number z is the same on both sides, so no memory of it, however long, brings back the side you are on.`
              : lag < 3 ? 'Without looking back there is only a line. Look a little further into the past.' : lag <= 25 ? 'Two wings appear, from one number and its past. The shape is bent, but what lies close together in the truth lies close together here.' : `Far back. In this flat picture the wings fold over each other. ${mem.miss < 0.1 ? 'With two looks back instead of one, the state can still be found.' : 'The past has less and less to say about now.'}`,
        [{ pass: true, text: `Guessing the whole state from ${nm}: ${pct(bare.miss)} % off without a past, ${num(100 * mem.miss)} % off with two looks back (100 % is a blind guess). ${mem.n} tries, each answered by the most similar moment.` }, { pass: true, text: 'Colours show the true side. The method never sees them.' }]);
      },
      eqs: 'dx/dt = 10 (y − x) &nbsp; dy/dt = x (28 − z) − y &nbsp; dz/dt = x y − 8z/3<br>picture: x(t) against x(t − lag). For guessing the state: x(t), x(t − lag), x(t − 2 lag)', sources: 'Lorenz (1963), Journal of the Atmospheric Sciences 20, 130. Packard and others (1980), Physical Review Letters 45, 712. Takens (1981), Detecting strange attractors in turbulence, Lecture Notes in Mathematics 898, 366: almost every measured quantity will do. z is one of the exceptions, because the equations stay the same when x and y change sign: King and Stewart (1992), Physica D 58, 216.',
    });

    const rivals = () => {
      let seed = 1, open = false;
      return {
        asks: one,
        side(box) {
          box.append(slider({ key: 'last', label: 'You measured until day', lo: 3, hi: 24, step: 1, value: val('last', 8), on: (v) => { params.last = v; later(40); } }), slider({ key: 'noise', label: 'Error of one measurement', lo: 0, hi: 10, step: 0.5, value: val('noise', 3), on: set('noise', 40) }), button('Measure again', () => { seed += 1; open = false; side(); go(); }), button(open ? 'Hide the law' : 'Which law made the points?', () => { open = !open; side(); go(); }, 'btn'));
        },
        draw() {
          const last = val('last', 8), noise = val('noise', 3), law = [1, 0, 0, 1, 1, 0, 1, 0][seed % 8] ? 'gompertz' : 'logistic', pts = S.measure(law, last, noise, seed), F = ['logistic', 'gompertz'].map((k) => S.fit(k, pts)), x = Array.from({ length: 151 }, (_, i) => i * 24 / 150), ys = ['logistic', 'gompertz'].map((k, i) => x.map((u) => S.LAWS[k].f(F[i].p, u)));
          let far = 0; x.forEach((_, i) => { if (Math.abs(ys[0][i] - ys[1][i]) > Math.abs(ys[0][far] - ys[1][far])) far = i; }); const top = 1.6 * Math.max(100, ...pts.map((p) => p[1])), d = { x, series: [{ name: 'logistic', y: ys[0].map((v) => (v > top ? NaN : v)), color: BLUE }, { name: 'Gompertz', y: ys[1].map((v) => (v > top ? NaN : v)), color: RED }], points: pts, xlabel: 'days', ylabel: 'size' };
          if (open) d.series.push({ name: 'the truth', y: x.map((u) => S.LAWS[law].f(S.LAWS[law].truth, u)), color: GREEN, dash: true }); if (x[far] > last) { d.mark = x[far]; d.markLabel = 'measure here'; } plotBox(d); keep({ x, series: [{ name: 'logistic', y: ys[0] }, { name: 'Gompertz', y: ys[1] }], xlabel: 'days' });
          const wrong = S.mistaken(last, noise, 100), better = F[0].sse <= F[1].sse ? 'logistic' : 'gompertz', gap = F[0].sse + F[1].sse < 1e-6 ? 0 : Math.abs(F[0].sse - F[1].sse) / Math.max(F[0].sse, F[1].sse);
          say(open ? `The points came from the ${S.LAWS[law].name} law. The better fit was ${better === law ? 'right' : 'wrong'} this time.` : wrong > 0.02 ? `Both laws run through the points. The ${S.LAWS[better].name} law fits ${gap < 0.05 ? 'a hair ' : ''}better, but in 100 repeats of this experiment the better fit was the wrong law ${Math.round(100 * wrong)} times.` : `With these measurements the better fit is a reliable judge between these two laws: wrong ${Math.round(100 * wrong)} times in 100. You have seen where they part.`,
            [{ pass: true, text: `Sum of squared misses: logistic ${num(F[0].sse, 1)}, Gompertz ${num(F[1].sse, 1)}. Both laws have three free values, so neither is simpler.` }, { pass: true, text: `The two fits differ most on day ${num(x[far], 0)}, by ${num(Math.abs(ys[0][far] - ys[1][far]), 0)}${x[far] > last ? '. One measurement there says more than many between the old ones.' : '.'}` }]);
        },
        eqs: 'logistic: dN/dt = r · N · (1 − N ÷ K)<br>Gompertz: dN/dt = b · N · ln(K ÷ N)', sources: 'Gompertz (1825), Philosophical Transactions 115, 513. Verhulst (1838), Correspondance mathématique et physique 10, 113. Measuring where rival models disagree: Box and Hill (1967), Technometrics 9, 57. The points are made up. Hidden values: start 5, limit 100, r = 0.5 or b = 0.25 per day.',
      };
    };

    const forecast = () => ({
      asks: one,
      side(box) {
        const jump = val('jump', 0);
        box.append(choice('When people read “it will be full”, they', [['1', 'stay away'], ['2', 'come too']], String(val('kind', 1)), (v) => { params.kind = Number(v); go(); }), slider({ key: 'p', label: 'Your forecast: share that will come', lo: 0, hi: 1, step: 0.01, value: val('p', 0.3), on: set('p') }), choice('They react', [['0', 'some sooner, some later'], ['1', 'all at once, at 60 %']], String(jump), (v) => { params.jump = Number(v); side(); go(); }));
        if (!jump) box.append(slider({ key: 'sharp', label: 'How sharply they react', lo: 0, hi: 20, step: 0.5, value: val('sharp', 4), on: set('sharp') }));
      },
      draw() {
        const kind = val('kind', 1) === 2 ? 'follow' : 'avoid', k = val('jump', 0) ? Infinity : val('sharp', 4), p = val('p', 0.3), F = S.honest(kind, k), come = S.crowd(kind, k, p), path = S.correct(kind, k, p, 40), x = Array.from({ length: 301 }, (_, i) => i / 300), near = F.find((f) => Math.abs(f.p - p) < 0.012);
        const cx = [p], cy = [0]; path.slice(1).forEach((v, i) => { cx.push(path[i], v); cy.push(v, v); });
        const y = x.map((u) => S.crowd(kind, k, u)); if (k === Infinity) { const j = x.findIndex((u) => u >= 0.6 - 1e-9); y[j] = NaN; }
        const d = { x, series: [{ name: 'who really comes', y, color: BLUE }, { name: 'forecast = truth', y: x.slice(), color: FokoStyle.muted, dash: true }, { x: cx, y: cy, name: 'corrected again and again', color: OCHRE, thin: true }], dots: F.map((f) => ({ x: f.p, y: f.p, stable: f.reached })), xlabel: 'share you announce', ylabel: 'share that comes' }; plotBox(d); keep({ x, series: d.series.slice(0, 1), xlabel: 'announced' });
        const end = path[40], calmEnd = Math.abs(path[40] - path[39]) < 2e-3;
        say(!F.length ? `You announce ${pct(p)} %, and ${pct(come)} % come. No number you can announce will come true. Suppose one did: at 60 % or more all stay away, below it all come. Each case contradicts itself.`
          : near ? `You announce ${pct(p)} %, and ${pct(come)} % come. The forecast comes true, although everybody has read it.${near.reached ? '' : ' But miss it by a little, and correcting takes you away from it.'}`
            : `You announce ${pct(p)} %, and ${pct(come)} % come, because they have read it. ${calmEnd ? `Correct it again and again and you end at ${pct(end)} %.` : `Correct it again and again and you jump between ${pct(Math.min(end, path[39]))} % and ${pct(Math.max(end, path[39]))} % for ever, though an honest forecast exists.`}`,
        [{ pass: F.every((f) => Math.abs(S.crowd(kind, k, f.p) - f.p) < 1e-9), text: F.length ? `Forecasts that come true: ${F.map((f) => `${pct(f.p)} %${f.reached ? '' : ' (correcting leads away from it)'}`).join(', ')}` : 'No forecast comes true. Checked for every number from 0 to 100 %.' }, { pass: true, text: 'If the reaction has no jump, its curve must cross the dashed line somewhere, so at least one honest forecast always exists.' }]);
      },
      eqs: 'come = 10 % + 80 % ÷ (1 + e<sup>± k (forecast − 60 %)</sup>)<br>honest forecast: come(forecast) = forecast', sources: 'Grunberg and Modigliani (1954), The predictability of social events, Journal of Political Economy 62, 465. Simon (1954), Bandwagon and underdog effects, Public Opinion Quarterly 18, 245. The bar that nobody can predict: Arthur (1994), American Economic Review 84, 406. The reaction curve is made up.',
    });

    const border = () => ({
      asks: one,
      side(box) { box.append(slider({ key: 'c', label: 'How strongly neighbours act on each other', lo: 0.05, hi: 0.495, step: 0.005, value: val('c', 0.42), on: set('c') }), slider({ key: 'n', label: 'Neighbours you keep on each side', lo: 0, hi: 30, step: 1, value: val('n', 3), on: set('n') })); },
      draw() {
        const c = val('c', 0.42), n = val('n', 3), miss = S.missed(c, n), need = S.enough(c, 0.01), small = innerWidth < 600, x = Array.from({ length: 31 }, (_, i) => i), d = { x, series: [{ name: 'what you miss', y: x.map((k) => 100 * S.missed(c, k)), color: RED }], xlabel: small ? 'neighbours kept' : 'neighbours kept on each side', ylabel: 'what you miss [%]', mark: n, markLabel: 'your border' };
        plotBox(d); keep(d);
        say(`${n ? `You keep ${n} on each side and call the rest “outside”.` : 'You look at one alone and call everything else “outside”.'} That misses ${miss < 0.001 ? 'less than 0.1' : num(100 * miss, miss < 0.1 ? 1 : 0)} % of what happens in the middle. ${miss <= 0.01 ? 'For most purposes you may stop here. The world goes on outside, but it hardly matters for this question.' : need > 30 ? `Here even the far neighbours matter. You would have to keep ${need} to come within 1 %. Such a system has no natural border.` : `Keep ${need} and you come within 1 %.`}`,
          [{ pass: true, text: 'Once the border is wide, every further neighbour cuts the error by about the same factor. The error gets small, but never zero.' }, { pass: S.missed(c, 30) <= S.missed(c, 0), text: 'A wider border never makes this answer worse. In real models it can, because everything you add has to be measured.' }]);
      },
      eqs: 'x<sub>i</sub> = 1 + c · (x<sub>i−1</sub> + x<sub>i+1</sub>), &nbsp; the ones outside the border are set to 0<br>missed = 1 ÷ cosh((n + 1) · k), &nbsp; cosh k = 1 ÷ (2c)', sources: 'An exact solution of a linear chain, found for this page and compared with a direct calculation. Real neighbours are not alike, and real ties are not all the same.',
    });

    const stopping = () => ({
      asks: one,
      side(box) { box.append(slider({ key: 'sure', label: 'Stop when you are this sure', lo: 55, hi: 99.5, step: 0.5, unit: '%', value: val('sure', 95), on: set('sure') }), slider({ key: 'clear', label: 'How clear each look is', lo: 0.05, hi: 0.5, step: 0.01, value: val('clear', 0.1), on: set('clear') }), slider({ key: 'cost', label: 'Price of 100 looks (a right answer is worth 100)', lo: 0.5, hi: 60, step: 0.5, value: val('cost', 10), on: set('cost') })); },
      draw() {
        const m = val('clear', 0.1), p = val('sure', 95) / 100, k = val('cost', 10) / 1e4, top = S.best(m, k), T = S.looks(m, p), x = Array.from({ length: 100 }, (_, i) => 50 + 0.5 * i).slice(1), d = { x, series: [{ name: 'worth in the end', y: x.map((v) => 100 * S.gain(m, k, v / 100)), color: BLUE }], xlabel: 'how sure you want to be [%]', ylabel: 'worth in the end', mark: 100 * p, markLabel: 'you stop' };
        d.series[0].y = d.series[0].y.map((v) => Math.max(0, v)); plotBox(d); keep(d);
        const off = 100 * (S.gain(m, k, top) - S.gain(m, k, p));
        say(`To be ${num(100 * p, p * 100 % 1 ? 1 : 0)} % sure you need about ${Math.max(1, Math.round(T))} looks. ${off < 0.5 ? 'That is a good moment to stop. A little earlier or later hardly matters.' : p > top ? `You think too long. Beyond ${num(100 * top, 0)} % every bit of certainty costs more than it is worth.` : `You stop too early. Up to ${num(100 * top, 0)} %, another look is still worth its price.`}`,
          [{ pass: true, text: `The best place to stop is ${num(100 * top, 1)} % sure, not 100 %. Full certainty would need looks without end.` }, { pass: S.gain(m, k, top) >= S.gain(m, k, p) - 1e-9, text: 'You could also ask how long to think about this choice. That question has the same shape, one level up.' }]);
      },
      eqs: 'looks needed on average = ln(p ÷ (1 − p)) · (2p − 1) ÷ (2 · clear²)<br>worth in the end = p − price · looks', sources: 'Wald (1945), Sequential tests of statistical hypotheses, Annals of Mathematical Statistics 16, 117. Two possible answers, equally likely at first, and many small looks that do not depend on each other.',
    });

    return Object.assign(earlier ? earlier(t) : {}, { line, shadow, rivals, forecast, border, stopping });
  };
}(typeof self !== 'undefined' ? self : globalThis));
