/* "Watch it move": draws what app/live-model.js prepared. The film shows the solved equations; nothing here invents a movement
 * except the small tremble of the dots inside a pool. It starts still for visitors who ask their system for less motion. */
(function (root) {
  'use strict';
  const L = root.FokoLiveModel, F = root.FokoStyle, [BLUE, RED, GREEN, VIOLET, OCHRE] = F.series, INK = F.ink, SOFT = F.ink2, W = 1360, TAU = 2 * Math.PI;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, mix = (a, b, u) => a + (b - a) * u, clip = (v) => Math.max(0, Math.min(1, v));
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  let film = null;

  function mount(box, card, live, r, opts) {
    stop(); if (box._ro) box._ro.disconnect();
    const H = 900, c = el('canvas'), bar = el('div', 'film'), g = c.getContext('2d'), p = Object.fromEntries(Object.entries(card.params).map(([k, q]) => [k, opts.params[k] != null ? opts.params[k] : q.value]));
    c.width = W; c.height = H; c.setAttribute('role', 'img'); c.setAttribute('aria-label', opts.alt); g.lineCap = g.lineJoin = 'round';
    const small = () => innerWidth < 600, say = (s, x, y, size, col, align, font) => { g.font = `${font === 'hand' ? 'bold ' : ''}${Math.round(size * (small() ? 1.35 : 1))}px ${font === 'hand' ? 'Caveat' : 'Nunito'}`; g.fillStyle = col || INK; g.textAlign = align || 'center'; g.fillText(s, x, y); };
    const tool = { g, W, H, say, small, p, card, r, live }, S = { dots: live.kind === 'dots' && L.DOTS[card.id].pore ? pore : dots, swarm, valley }[live.kind](tool, opts);
    const button = (t, on) => { const b = el('button', 'btn line', t); b.type = 'button'; b.onclick = on; bar.append(b); return b; };
    let raf = 0, last = 0, on = false; const go = button('Stop', () => (on ? hold() : run()));
    const tick = (now) => { if (!c.isConnected) { stop(); return; } const dt = Math.min(0.05, (now - last) / 1000); last = now; S.step(dt); S.draw(); raf = requestAnimationFrame(tick); };
    const run = () => { on = true; go.textContent = 'Stop'; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }, hold = () => { on = false; go.textContent = 'Play'; cancelAnimationFrame(raf); };
    (S.buttons || [['From the beginning', () => S.again()]]).forEach(([t, f]) => button(t, () => { f(); if (!on) { if (calm()) S.draw(); else run(); } }));
    box.replaceChildren(c, bar); film = { hold }; if (calm()) { for (let i = 0; i < 300; i += 1) S.step(0.03); hold(); S.draw(); } else run();
    if (document.fonts) document.fonts.load('bold 30px Caveat').then(() => { if (!on) S.draw(); });
  }
  function stop() { if (film) film.hold(); film = null; }

  /* a quiet copy of the curve under the picture, with the present moment on it */
  function strip(t, ids, secs) {
    const { g, r, card } = t, T = r.all.T, m = T.length - 1, Y = ids.map((k) => r.all.Y[r.all.ids.indexOf(k)]), hi = Math.max(...Y.flat()) * 1.05 || 1, x0 = 60, x1 = W - 60, y0 = 868, h = 122, col = [BLUE, RED, GREEN, OCHRE], X = (v) => x0 + (x1 - x0) * v / T[m], V = (v) => y0 - h * v / hi;
    return { at(now) {
      g.strokeStyle = F.axis; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke(); let i = 0; while (i < m && T[i + 1] <= now) i += 1;
      Y.forEach((y, k) => { [[0, m, 0.22], [0, i, 1]].forEach(([a, b, o]) => { g.globalAlpha = o; g.strokeStyle = col[k]; g.lineWidth = 4.5; g.beginPath(); for (let j = a; j <= b; j += 1) g[j ? 'lineTo' : 'moveTo'](X(T[j]), V(y[j])); g.stroke(); }); g.globalAlpha = 1; g.fillStyle = col[k]; g.beginPath(); g.arc(X(T[i]), V(y[i]), 8, 0, TAU); g.fill(); });
      const u = /^(–|a\.u\.)$/.test(card.timeUnit) ? '' : ' ' + card.timeUnit; t.say(`time ${root.FokoOps.fmt(+now.toPrecision(3))}${u}`, x1, y0 - h - 6, 27, SOFT, 'right');
    }, secs };
  }
  const valueAt = (r, id, now) => { const T = r.all.T, y = r.all.Y[r.all.ids.indexOf(id)]; let i = 0; while (i < T.length - 2 && T[i + 1] <= now) i += 1; const u = clip((now - T[i]) / (T[i + 1] - T[i] || 1)); return mix(y[i], y[i + 1], u); };

  /* ── how things look ── */
  function token(g, look, x, y, k, u) {
    k = k || 1; const ring = (r, f, s, w) => { g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = w || 2.5; g.stroke(); } };
    if (look === 'water') { ring(8.5, '#8fc0e6', BLUE); } else if (look === 'co2') { g.fillStyle = BLUE; [-11, 11].forEach((d) => { g.beginPath(); g.arc(x + d * k, y, 7 * k, 0, TAU); g.fillStyle = '#e58a63'; g.fill(); g.strokeStyle = RED; g.lineWidth = 2.5; g.stroke(); }); ring(8.5, INK); }
    else if (look === 'sugar') { g.beginPath(); for (let i = 0; i < 6; i += 1) g[i ? 'lineTo' : 'moveTo'](x + 13 * k * Math.cos(i * TAU / 6), y + 13 * k * Math.sin(i * TAU / 6)); g.closePath(); g.fillStyle = '#f3d58c'; g.fill(); g.strokeStyle = OCHRE; g.lineWidth = 3; g.stroke(); }
    else if (look === 'half') { g.beginPath(); for (let i = 0; i < 3; i += 1) g[i ? 'lineTo' : 'moveTo'](x + 12 * k * Math.cos(i * TAU / 3 - 0.5), y + 12 * k * Math.sin(i * TAU / 3 - 0.5)); g.closePath(); g.fillStyle = '#eda27f'; g.fill(); g.strokeStyle = RED; g.lineWidth = 3; g.stroke(); }
    else if (look === 'product') ring(10, '#a5ded3', GREEN, 3); else if (look === 'lost') ring(8, '#dde3e8', SOFT, 2);
    else { const big = look === 'awake', dead = look === 'dead', f = dead ? '#dfe3e6' : big ? '#dcbfe2' : '#efe4f2', s = dead ? '#9aa5ad' : VIOLET; ring(big ? 15 : 11, f, s, 2.6); g.globalAlpha *= dead ? 0.6 : 1; g.beginPath(); g.arc(x + (u || 0), y, (big ? 6.5 : 4.5) * k, 0, TAU); g.fillStyle = dead ? '#9aa5ad' : VIOLET; g.fill(); }
  }
  const spot = (i, n, w, h, big) => { const k = big ? 0.93 : 0.9, q = Math.sqrt((i + 0.5) / Math.max(n, 14)) * k, a = i * 2.39996; return [q * w / 2 * Math.cos(a), q * h / 2 * Math.sin(a)]; };

  /* ── pools, enzymes and dots under way ── */
  function dots(t) {
    const { g, card, r, live, p, say } = t, D = L.DOTS[card.id], pool = Object.fromEntries(D.pools.map((q) => [q.id, q])), T1 = r.all.T[r.all.T.length - 1], rate = T1 / D.secs, line = strip(t, D.strip, D.secs), GO = D.cells ? 1.5 : 1, moves = live.moves.map(([at, k]) => [pool[D.flows[k].from].open ? at - GO * rate : at, k]).sort((a, b) => a[0] - b[0]); let now, next, home, away, clock, end;
    const again = () => { now = 0; next = 0; clock = 0; end = 0; away = []; home = {}; D.pools.forEach((q) => { if (!q.open) home[q.id] = Array.from({ length: live.first[q.id] }, (_, i) => { const [a, b] = spot(i, live.first[q.id], q.at[2] - 36, q.at[3] - 36); return { x: q.at[0] + a, y: q.at[1] + b }; }); }); };
    const place = (q, i, n, d) => { const [a, b] = spot(i, n, q.at[2] - 36, q.at[3] - 36, true), k = Math.sin(clock * 1.7 + i * 1.3) * 2.4; return [q.at[0] + a + k + (d || 0), q.at[1] + b + Math.cos(clock * 1.4 + i * 2.1) * 2.4]; };
    const send = (f) => {
      const a = pool[f.from], b = pool[f.to]; if (!a.open && !home[a.id].length) return false;
      const from = a.open ? [a.at[0] - 40, a.at[1] + 60 * Math.sin(next * 1.9)] : ((q) => [q.x, q.y])(home[a.id].pop());
      const n = f.gives || 1; for (let k = 0; k < n; k += 1) { const to = b.open ? (b.at ? [b.at[0] + 60, b.at[1] + 70 * Math.sin(next * 2.3)] : [from[0] + 26 * Math.sin(next * 1.7), from[1] + 150]) : ((i) => place(b, i, i + 1))(home[b.id].length + away.filter((q) => q.f.to === b.id).length); away.push({ f, from, to, u: 0, k, n }); } return true; };
    const way = (q) => { const pts = [q.from].concat([q.f.by, q.f.over, q.f.then].filter(Boolean), [q.to]), m = pts.length - 1, s = clip(q.u) * m, i = Math.min(m - 1, Math.floor(s)), e = s - i, v = e * e * (3 - 2 * e); let [x, y] = [mix(pts[i][0], pts[i + 1][0], v), mix(pts[i][1], pts[i + 1][1], v)]; if (q.f.over && (i === 1 || i === 2)) { const w = i === 1 ? Math.sin(e * TAU / 4) : 1 - Math.sin((1 - e) * TAU / 4); y = mix(pts[i][1], pts[i + 1][1], i === 1 ? w : 1 - Math.cos(e * TAU / 4)); } return [x, y]; };
    again();
    return { again,
      step(dt) {
        clock += dt; if (end) { end += dt; if (end > 5) again(); } else { now = Math.min(T1, now + dt * rate); while (next < moves.length && moves[next][0] <= now) { if (!send(D.flows[moves[next][1]])) break; next += 1; } if (now >= T1 || (next >= moves.length && !away.length && now > 0.1 * T1)) end = 1e-6; }
        D.pools.forEach((q) => { if (!q.open) home[q.id].forEach((s, i, l) => { const [x, y] = place(q, i, l.length), e = 1 - Math.exp(-5 * dt); s.x += (x - s.x) * e; s.y += (y - s.y) * e; }); });
        away.forEach((q) => { q.u += dt / (GO * (q.f.over ? 1.8 : 1)); if (q.u >= 1 && !pool[q.f.to].open) home[q.f.to].push({ x: q.to[0], y: q.to[1] }); }); away = away.filter((q) => q.u < 1);
      },
      draw() {
        g.clearRect(0, 0, W, 900); const y = Object.fromEntries(r.all.ids.map((k) => [k, valueAt(r, k, now)]));
        D.pools.forEach((q) => { if (q.open) return; const [x, a, w, h] = q.at; g.beginPath(); g.ellipse(x, a, w / 2, h / 2, 0, 0, TAU); g.fillStyle = q.look === 'awake' ? '#f7eef9' : q.look === 'rest' ? '#fbf8fc' : '#fbf7ec'; g.fill(); g.strokeStyle = q.look === 'awake' || q.look === 'rest' ? '#cdb3d4' : '#d9c48e'; g.lineWidth = 3; g.stroke(); });
        if (D.back) { const b = D.back, v = b.rate(y, p); g.strokeStyle = GREEN; g.globalAlpha = 0.25 + 0.75 * v; g.lineWidth = 3 + 9 * v; g.beginPath(); g.moveTo(...b.from); g.quadraticCurveTo(...b.by, ...b.to); g.stroke(); const [bx, by] = b.to; g.beginPath(); g.moveTo(bx - 14, by - 22); g.lineTo(bx, by); g.lineTo(bx + 20, by - 14); g.stroke(); g.globalAlpha = 1; say(b.name, 790, 84, 34, GREEN, 'center', 'hand'); }
        (D.enzymes || []).forEach((e) => { const [x, a] = e.at, bite = 0.32 + 0.16 * Math.sin(clock * 7), v = e.on ? e.on(y, p) : 1, slow = e.slow ? clip(e.slow(y, p)) : 0; g.beginPath(); g.moveTo(x - 6, a); g.arc(x, a, 62, Math.PI + bite, Math.PI - bite + TAU, false); g.closePath(); g.globalAlpha = 0.35 + 0.65 * v * (1 - 0.6 * slow); g.fillStyle = '#b9d3ea'; g.fill(); g.globalAlpha = 1; g.strokeStyle = BLUE; g.lineWidth = 5; g.stroke(); say(e.name, x, a + 104, 32, BLUE, 'center', 'hand'); if (e.slow) { say(`${Math.round(100 * slow)} % slower`, x, a + 142, 29, slow > 0.3 ? RED : SOFT); for (let i = 0; i < Math.round(slow * 5); i += 1) token(g, 'half', x + 30 * Math.cos(i * 1.2 - 0.9), a + 34 * Math.sin(i * 1.2 - 0.9), 0.9); } });
        D.pools.forEach((q) => { if (q.open) return; const n = home[q.id].length, k = n > 130 ? 0.72 : n > 80 ? 0.85 : 1; for (let i = 0; i < n; i += 1) { token(g, q.look, home[q.id][i].x, home[q.id][i].y, k); } const [x, a, , h] = q.at; if (q.name) say(q.name, x, a - h / 2 - 20, D.cells ? 34 : 36, INK, 'center', 'hand'); });
        if (D.cells) { say('resting', 14, 74, 26, SOFT, 'left'); say('awake', 14, 368, 26, SOFT, 'left'); [0, 1, 2, 3].forEach((k) => say(`${Math.round(y['Q' + k] + y['D' + k])} cells`, 190 + 327 * k, 652, 30, VIOLET)); }
        else D.pools.forEach((q) => { if (!q.open && q.id !== 'L') say(root.FokoOps.fmt(+y[q.id].toFixed(2)) + (card.states[0].unit === 'a.u.' ? '' : ' ' + card.states[0].unit), q.at[0], q.at[1] + q.at[3] / 2 + 38, 28, SOFT); });
        away.forEach((q) => { const [x, a] = way(q), b = pool[q.f.to], s = pool[q.f.from], look = q.f.look || (q.u < 0.5 ? s.look || b.look : b.look || s.look); g.globalAlpha = b.open ? 1 - clip((q.u - 0.55) / 0.45) : s.open ? clip(q.u * 4) : 1;
          if (q.n === 2) { const v = clip((q.u - 0.12) / 0.4), d = 15 * v * (1 - clip((q.u - 0.6) / 0.4)); token(g, q.u < 0.5 ? 'awake' : 'rest', x + (q.k ? d : -d), a, 1); } else token(g, look, x, a, 1); g.globalAlpha = 1; });
        line.at(now);
      } };
  }

  /* ── one pore of a leaf: the opening is the solved conductance, the dots are the solved flows ── */
  function pore(t) {
    const { g, card, r, live, p, say } = t, D = L.DOTS[card.id], T1 = r.all.T[r.all.T.length - 1], rate = T1 / D.secs, line = strip(t, D.strip, D.secs), CX = 680, Y0 = 330, GMAX = Math.max(0.35, ...r.all.Y[r.all.ids.indexOf('gs')]); let now, next, away, clock, end;
    const again = () => { now = 0; next = 0; clock = 0; end = 0; away = []; }, half = () => 8 + 74 * valueAt(r, 'gs', now) / GMAX; again();
    return { again, step(dt) { clock += dt; if (end) { end += dt; if (end > 5) again(); } else { now = Math.min(T1, now + dt * rate); while (next < live.moves.length && live.moves[next][0] <= now) { const s = (next * 0.618) % 1; away.push({ k: live.moves[next][1], u: 0, s, v: (next * 0.387) % 1 }); next += 1; } if (now >= T1) end = 1e-6; } away.forEach((q) => { q.u += dt / 3.4; }); away = away.filter((q) => q.u < 1); },
      draw() {
        const w = half(), dry = now > p.tstep ? p.D2 : p.D1, d = clip((dry - 0.5) / 3.5); g.clearRect(0, 0, W, 900); g.fillStyle = `rgb(${Math.round(mix(232, 252, d))},${Math.round(mix(243, 236, d))},${Math.round(mix(250, 208, d))})`; g.fillRect(0, 0, W, Y0);
        g.fillStyle = '#e4f1e6'; g.fillRect(0, Y0, W, 356); // inside: wet walls round an air space
        const cell = (x, y, a, b, fill, s) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = s || GREEN; g.lineWidth = 4; g.stroke(); };
        [[150, 560, 118, 74], [390, 622, 128, 62], [980, 622, 128, 62], [1215, 560, 118, 74], [250, 440, 96, 46], [1110, 440, 96, 46]].forEach(([x, y, a, b], i) => { cell(x, y, a, b, '#c5e2c9'); for (let k = 0; k < 6; k += 1) { g.beginPath(); g.ellipse(x + a * 0.68 * Math.cos(k * TAU / 6 + i), y + b * 0.62 * Math.sin(k * TAU / 6 + i), 13, 7, k + i, 0, TAU); g.fillStyle = GREEN; g.fill(); } });
        for (const s of [-1, 1]) for (let k = 0; k < 3; k += 1) { const x = CX + s * (w + 262 + 172 * k); cell(x, Y0 + 8, 84, 34, '#f3f9f1'); }
        for (const s of [-1, 1]) { g.save(); g.translate(CX + s * (w + 74), Y0 + 6); g.beginPath(); g.moveTo(-s * 74, 0); g.bezierCurveTo(-s * 70, -66, s * 62, -84, s * 92, -8); g.bezierCurveTo(s * 72, 74, -s * 66, 70, -s * 74, 0); g.closePath(); g.fillStyle = '#8cc79a'; g.fill(); g.strokeStyle = GREEN; g.lineWidth = 5; g.stroke(); for (let k = 0; k < 4; k += 1) { g.beginPath(); g.ellipse(s * (-22 + 24 * k), (k % 2 ? 1 : -1) * 18, 11, 7, 0.5, 0, TAU); g.fillStyle = '#2f7d57'; g.fill(); } g.restore(); }
        away.forEach((q) => { const u = q.u, x0 = CX + (q.s - 0.5) * 760, pass = CX + (q.v - 0.5) * 2 * Math.max(0, w - 12), x1 = CX + (q.v - 0.5) * 900; let x, y; if (q.k === 0) { y = u < 0.5 ? mix(Y0 + 235, Y0, u * 2) : mix(Y0, 26, (u - 0.5) * 2); } else { y = u < 0.5 ? mix(30, Y0, u * 2) : mix(Y0, Y0 + 225, (u - 0.5) * 2); } const e = u < 0.5 ? 1 - (1 - u * 2) ** 2 : (u - 0.5) * 2; x = u < 0.5 ? mix(x0, pass, e) : mix(pass, x1, e * e); g.globalAlpha = Math.min(1, u * 8, (1 - u) * 5); token(g, q.k === 0 ? 'water' : 'co2', x + 5 * Math.sin(clock * 3 + q.s * 20), y, 1); g.globalAlpha = 1; });
        say(now > p.tstep ? 'the air turned dry' : 'mild air', 26, 50, 38, d > 0.4 ? OCHRE : BLUE, 'left', 'hand'); say('inside the leaf', 26, 670, 34, GREEN, 'left', 'hand'); say('water out', W - 26, 50, 36, BLUE, 'right', 'hand'); say('CO₂ in', W - 26, 92, 36, RED, 'right', 'hand');
        const E = D.flows[0].rate({ gs: valueAt(r, 'gs', now) }, p, now), A = D.flows[1].rate({ gs: valueAt(r, 'gs', now) }, p, now); say(`${Math.round(1000 * E / A)} water for one CO₂`, CX, 672, 31, INK); line.at(now);
      } };
  }

  /* ── many starts, one set of rules ── */
  function swarm(t) {
    const { g, card, live, say } = t, T = live.T, m = T.length - 1, T1 = T[m], N = live.runs.length, [bx, by] = live.box, pad = 0.05, x0 = 110, x1 = W - 40, y0 = 800, y1 = 40, low = (b) => (b[0] >= 0 && b[0] < 0.12 * b[1] ? 0 : b[0] - pad * (b[1] - b[0])), X = (v) => x0 + (x1 - x0) * (v - low(bx)) / (bx[1] + pad * (bx[1] - bx[0]) - low(bx)), Y = (v) => y0 - (y0 - y1) * (v - low(by)) / (by[1] + pad * (by[1] - by[0]) - low(by));
    const COL = [BLUE, RED, GREEN, OCHRE, VIOLET], tint = (i) => (live.ends.length > 1 && card.id !== 'epidemic' ? (live.group[i] < 0 ? F.muted : COL[live.group[i] % 5]) : COL[i % 5]), name = (k) => { const s = card.states.find((q) => q.id === k); return s.name || k; }, P = live.runs.map(([a, b]) => { const q = new Float32Array(2 * (m + 1)); for (let i = 0; i <= m; i += 1) { q[2 * i] = X(a[i]); q[2 * i + 1] = Y(b[i]); } return q; });
    const back = el('canvas'); back.width = W; back.height = 900; const b = back.getContext('2d'); b.lineJoin = 'round'; b.lineWidth = 1.6; b.globalAlpha = card.id === 'lorenz' ? 0.05 : 0.16; P.forEach((q, i) => { b.strokeStyle = card.id === 'lorenz' ? BLUE : tint(i); b.beginPath(); for (let k = 0; k <= m; k += 1) b[k ? 'lineTo' : 'moveTo'](q[2 * k], q[2 * k + 1]); b.stroke(); });
    let now = 0, end = 0; const tail = Math.round(m * (card.id === 'lorenz' ? 0.022 : 0.07)), again = () => { now = 0; end = 0; };
    return { again, step(dt) { if (end) { end += dt; if (end > 3) again(); } else { now = Math.min(T1, now + dt * T1 / live.secs); if (now >= T1) end = 1e-6; } },
      draw() {
        g.clearRect(0, 0, W, 900); g.drawImage(back, 0, 0); g.strokeStyle = F.axis; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
        const f = now / T1 * m, i = Math.min(m - 1, Math.floor(f)), u = f - i; g.lineWidth = 4;
        for (let k = 0; k < N; k += 1) { const q = P[k], x = mix(q[2 * i], q[2 * i + 2], u), y = mix(q[2 * i + 1], q[2 * i + 3], u), c = tint(k), a = Math.max(0, i - tail); g.strokeStyle = c; for (let part = 0; part < 3; part += 1) { const s = a + Math.floor((i - a) * part / 3), e = part === 2 ? i : a + Math.floor((i - a) * (part + 1) / 3); g.globalAlpha = 0.14 + 0.2 * part; g.beginPath(); g.moveTo(q[2 * s], q[2 * s + 1]); for (let j = s + 1; j <= e; j += 1) g.lineTo(q[2 * j], q[2 * j + 1]); if (part === 2) g.lineTo(x, y); g.stroke(); } g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.lineWidth = 4; }
        if (card.id !== 'epidemic') live.ends.forEach((q, k) => { g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.arc(X(q.at[0]), Y(q.at[1]), 21, 0, TAU); g.stroke(); });
        say(name(live.plane[0]), (x0 + x1) / 2, 862, 32); g.save(); g.translate(58, (y0 + y1) / 2); g.rotate(-TAU / 4); say(name(live.plane[1]), 0, 0, 32); g.restore();
        const un = /^(–|a\.u\.)$/.test(card.timeUnit) ? '' : ' ' + card.timeUnit; say(`time ${root.FokoOps.fmt(+now.toPrecision(3))}${un}`, x1, 862, 28, SOFT, 'right');
      } };
  }

  /* ── a ball between two valleys. It keeps its place when a slider bends the ground: that is what memory means here. ── */
  let place = null;
  function valley(t, opts) {
    const { g, card, p, say } = t, id = card.id, D = L.VALLEY[id], R = L.rests(id, p), start = opts.y0.x != null ? opts.y0.x : card.states[0].y0; let x = opts.moved && place != null ? place : start, clock = 0; const tr = [];
    const hi = Math.max(D.hi, 1.12 * Math.max(...R.map((q) => q.x))), xs = Array.from({ length: 241 }, (_, i) => hi * i / 240), v = xs.map((q) => D.V(q, p)), inner = R.length ? [D.V(R[0].x, p), ...R.map((q) => D.V(q.x, p))] : v, lo = Math.min(...inner), top = Math.max(...inner), room = Math.max(0.1, (top - lo) * 2.6), X = (q) => 70 + (W - 140) * q / hi, Y = (q) => Math.max(-60, 640 - 420 * (q - lo) / room);
    return { again() { x = start; tr.length = 0; }, buttons: [['Push it to the left', () => { x = Math.max(0, x - 0.65); tr.length = 0; }], ['Push it to the right', () => { x += 0.65; tr.length = 0; }]],
      step(dt) { clock += dt; x = L.roll(id, x, p, dt * D.speed); place = x; tr.push(x); if (tr.length > 700) tr.shift(); },
      draw() {
        g.clearRect(0, 0, W, 900); g.beginPath(); g.moveTo(X(0), 720); xs.forEach((q, i) => g.lineTo(X(q), Y(v[i]))); g.lineTo(X(hi), 720); g.closePath(); g.fillStyle = '#e6f1e7'; g.fill(); g.beginPath(); xs.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q), Y(v[i]))); g.strokeStyle = GREEN; g.lineWidth = 6; g.stroke();
        R.forEach((q) => { const a = X(q.x), b = Y(D.V(q.x, p)); say(q.stable ? 'valley' : 'top of the hill', a, b + (q.stable ? 60 : 56), 34, q.stable ? GREEN : RED, 'center', 'hand'); say(root.FokoOps.fmt(+q.x.toPrecision(3)), a, b + 100, 27, SOFT); });
        const bx = X(x), h = 0.004 * hi, s = (Y(D.V(x + h, p)) - Y(D.V(Math.max(0, x - h), p))) / (X(x + h) - X(Math.max(0, x - h))), n = Math.hypot(1, s), cx = bx + s / n * 30, cy = Y(D.V(x, p)) - 30 / n - 3; g.beginPath(); g.arc(cx, cy, 30, 0, TAU); g.fillStyle = '#e58a63'; g.fill(); g.strokeStyle = RED; g.lineWidth = 5; g.stroke(); const a = X(x) / 30; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 24 * Math.cos(a), cy + 24 * Math.sin(a)); g.stroke();
        g.strokeStyle = F.axis; g.lineWidth = 2.5; g.beginPath(); g.moveTo(70, 780); g.lineTo(W - 70, 780); g.stroke(); say('amount of the substance', W / 2, 872, 31); [0, 0.25, 0.5, 0.75, 1].forEach((k) => say(root.FokoOps.fmt(+(hi * k).toPrecision(3)), X(hi * k), 820, 25, SOFT)); g.fillStyle = RED; g.beginPath(); g.moveTo(bx, 758); g.lineTo(bx - 13, 780); g.lineTo(bx + 13, 780); g.closePath(); g.fill();
      } };
  }
  const forget = () => { place = null; };
  root.FokoLive = { mount, stop, forget, spoken: (card, r) => words(card, r) };

  /* one plain sentence under each picture */
  function words(card, r) {
    const l = r.live, id = card.id, D = L.DOTS[id], n = l.runs && l.runs.length;
    if (D) return D.says;
    if (l.kind === 'valley') return null;
    if (id === 'lorenz') return l.apart ? `${n} worlds start almost exactly alike. They circle as one until about time ${Math.round(l.apart)}, then they lose each other. The shape stays; the forecast is gone.` : `${n} worlds start almost exactly alike and stay together. With this heating the weather can be forecast.`;
    if (l.ends.length > 1 && id === 'toggle') return `${n} cells follow the same rules. ${l.ends.map((e) => `${e.n} end where ${e.at[0] > e.at[1] ? 'gene U has won' : 'gene V has won'}`).join(', ')}. Only the start decides.`;
    if (id === 'toggle') return `All ${n} cells end at the same place, so nothing is remembered. Make both genes stronger or steeper.`;
    if (id === 'epidemic') return `${n} towns with different numbers of people who can still fall ill. Every path moves left. It climbs only while more than ${Math.round(1000 * l.p.g / l.p.b)} of 1000 people can fall ill.`;
    const still = l.ends.reduce((a, e) => a + e.n, 0); if (still === n && l.ends.length === 1) return `${n} different starts, and all of them come to rest at the same place.`; if (still === 0) return `${n} different starts. None of them comes to rest: they all join the same kind of circulation.`; return `${n} different starts, ${still} of them come to rest.`;
  }
}(typeof self !== 'undefined' ? self : globalThis));
