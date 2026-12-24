/* The big picture on the start page. Click a place and the picture moves in on it; a card says what happens there and opens its models.
 * app/map.svg is drawn by tools/bigmap.py in the repository chilperic.github.io. Without this script every place is a plain link. */
(function () {
  'use strict';
  const box = document.getElementById('bigmap'), svg = document.getElementById('map'), card = document.getElementById('map-card'), C = window.FokoCatalog; if (!box || !svg || !C) return;
  const W = 2340, H = 1350, calm = matchMedia('(prefers-reduced-motion: reduce)'), el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const places = [...svg.querySelectorAll('.place')], find = (k) => places.find((p) => p.dataset.lab === k), key = document.currentScript.src.split('?')[1] || '';
  /* what each place adds, and where to go next: {lab|words} becomes a link on the map */
  const NEXT = {
    plants: 'Look inside a leaf and you find {cells|cells}. Look down and you reach the {soil|soil}. Ask what a plant should do with its summer and you need {optimization|optimization}.',
    cells: 'Inside each cell runs a {metabolism|metabolism}. With only a few cells, {chance|chance} decides.',
    metabolism: 'Every arrow in a pathway is a speed, so most of these models are {ode|equations of change}.',
    populations: 'Count animals and you write {ode|equations of change}. Follow single ones and you have {agents|agents}.',
    motion: 'The rules are exact and still the weather stays a surprise. For real luck, go to {chance|Chance}.',
    maths: 'A few rules can grow a fern. More of them grow {patterns|patterns}.',
    soil: 'Water goes in, up through the {plants|plants} and out through their leaves. How fast each step runs is a question for {ode|equations of change}.',
    paradise: 'Nobody asked for these questions. Years later they turn up in {maths|shapes}, in knotted DNA in {cells|cells}, and in the {motion|weather}. Next door you reach the {limits|limits} of all this.',
    limits: 'The drawing shows the whole island, until it has to show itself. A model meets the same trouble. Then you need another view: {numbers|real numbers}, or another {ode|model}.',
    society: 'Nobody sits at the head of this table. Follow single people and you have {agents|agents}. Follow a habit for a thousand years and you are in {populations|evolution}. What it all means is a question for {limits|the limits}.',
    ode: 'You need to know how fast things flow in and out. Measured {numbers|numbers} tell you whether the speeds are right.',
    agents: 'When everybody is alike, a crowd behaves like {ode|a smooth flow}. When a few know everyone, it does not.',
    optimization: 'The highest point is only as good as the landscape. Check it against {numbers|real numbers}.',
    chance: 'Take the average of many runs and you are back at {ode|a smooth curve}.',
    patterns: 'Neighbours that act on each other draw spots, stripes and {maths|shapes}.',
    learning: 'A method that learns needs {numbers|numbers}. It can predict well and still not know why.',
    numbers: 'If you know the mechanism, fit {own|your own model}. If you do not, let a method {learning|learn}.',
    own: 'Start with {ode|how fast things change}. Then bring {numbers|your numbers}.',
  };
  const MORE = {
    society: [['questions.html', 'What can nine sciences say about truth, death or right and wrong?'], ['run.html?m=vote', 'Can a group want nothing clear when everybody in it does?'], ['run.html?m=opinions', 'When does talking bring people together?'], ['run.html?m=trust', 'When is it worth being kind first?']],
    numbers: [['data.html?q=groups', 'Are the groups different?'], ['data.html?q=together', 'Do two things go together?'], ['data.html?q=curve', 'Which curve fits?']],
    learning: [['data.html?q=predict', 'Can one column be predicted from the others?'], ['data.html?q=curve', 'Which curve fits?']],
    own: [['run.html?own=1', 'Write one line per equation'], ['book.html', 'Learn how in the free book']],
  };
  /* one question followed across the map: every step is a run that exists */
  const WAYS = {
    epidemic: ['An epidemic', [['populations', 'A disease jumps from person to person.', 'run.html?m=epidemic'], ['ode', 'Write how fast people fall ill and recover. A smooth wave appears.', 'run.html?m=epidemic&q=time'], ['chance', 'Run it again with luck. Some outbreaks never start.', 'run.html?m=epidemic&q=chance'], ['agents', 'Give people different numbers of friends. Now it matters whom you vaccinate.', 'run.html?m=contacts'], ['numbers', 'Compare with counted cases and estimate the speeds.', 'run.html?m=epidemic&q=fit']]],
    leaf: ['A leaf in the heat', [['plants', 'The sun warms a leaf, and water cools it.', 'run.html?m=leaf-energy'], ['ode', 'Its pores answer dry air slowly. Follow the water lost on the way.', 'run.html?m=stomata-vpd'], ['optimization', 'Share out the enzymes as well as possible.', 'run.html?m=leaf&q=share'], ['numbers', 'Which curve does uptake follow as light increases?', 'data.html?q=curve']]],
    rain: ['A drop of rain', [['soil', 'It soaks into sand and runs off clay.', 'run.html?m=soak'], ['plants', 'A leaf pulls it up and spends it through its pores.', 'run.html?m=stomata-vpd'], ['optimization', 'The season may end early. When should the plant switch to seeds?', 'run.html?m=season'], ['numbers', 'Did the watered plants really grow better?', 'data.html?q=groups']]],
    cells: ['Cells that divide', [['cells', 'A hundred T cells wake up and divide.', 'run.html?m=tcell-generations'], ['ode', 'Count every generation with its own equation.', 'run.html?m=tcell-generations&q=scan'], ['chance', 'Follow single families. Many die out.', 'run.html?m=families'], ['numbers', 'Read the division rate from counted cells.', 'run.html?m=tcell-generations&q=fit']]],
  };
  WAYS.moving = ['Watch it move', [['plants', 'Water leaves a leaf and CO₂ comes in through the same pores.', 'run.html?m=stomata-vpd&q=live'], ['metabolism', 'Yeast gets sugar evenly and burns it in pulses.', 'run.html?m=glycolysis&q=live'], ['cells', 'T cells wake up, divide and die.', 'run.html?m=tcell-generations&q=live'], ['ode', 'A chemical switch: push the ball into the other valley.', 'run.html?m=schlogl&q=live'], ['motion', 'Thirty-six almost equal worlds circle together, then lose each other.', 'run.html?m=lorenz&q=live']]];
  WAYS.know = ['What can we know?', [['limits', 'A creature on a line meets something from the plane. It sees only pieces.', 'run.html?m=line'], ['limits', 'With a memory, one number can bring back a whole world. Another number never can.', 'run.html?m=shadow'], ['numbers', 'Two good stories pass through the same points. Measure where they part.', 'run.html?m=rivals'], ['agents', 'A forecast changes the people who read it.', 'run.html?m=forecast'], ['motion', 'The rules are exact, and still the far future stays hidden.', 'run.html?m=lorenz'], ['limits', 'And here is a true sentence that the rules themselves can never reach.', 'run.html?m=godel']]];
  let cam = { x: 0, y: 0, w: W }, frame = 0, now = null, way = null; const strip = document.getElementById('map-way');
  const ratio = () => svg.clientWidth / Math.max(1, svg.clientHeight), full = () => Math.min(W, H * ratio()), small = () => innerWidth <= 760;
  const clamp = (c) => { const w = Math.max(260, Math.min(full(), c.w)), h = w / ratio(); return { w, x: Math.max(0, Math.min(W - w, c.x)), y: Math.max(0, Math.min(H - h, c.y)) }; };
  const draw = () => { svg.setAttribute('viewBox', `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.w.toFixed(1)} ${(cam.w / ratio()).toFixed(1)}`); box.classList.toggle('near', cam.w < full() * 0.97); };
  function go(to, quick) {
    to = clamp(to); cancelAnimationFrame(frame); if (quick || calm.matches) { cam = to; draw(); return; }
    const from = Object.assign({}, cam), cx = (c) => c.x + c.w / 2, cy = (c) => c.y + c.w / ratio() / 2, t0 = performance.now(), T = 750;
    (function step(t) { const u = Math.min(1, Math.max(0, (t - t0) / T)), e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, w = from.w * (to.w / from.w) ** e, q = Math.abs(from.w - to.w) < 1 ? e : (w - from.w) / (to.w - from.w); cam = { w, x: cx(from) + (cx(to) - cx(from)) * q - w / 2, y: cy(from) + (cy(to) - cy(from)) * q - w / ratio() / 2 }; if (u < 1) frame = requestAnimationFrame(step); else cam = to; draw(); }(t0));
  }
  /* on a wide screen the card covers the right side, so the place is shown in the free part on the left */
  function frameOf(b) { const free = small() || card.hidden ? 1 : 1 - (card.offsetWidth + 16) / box.clientWidth, h = svg.clientHeight, w = Math.max(b[2] / free, b[3] * box.clientWidth / h) * 1.06; return { w, x: b[0] + b[2] / 2 - w * free / 2, y: b[1] + b[3] / 2 - w / ratio() / 2 }; }
  const boxOf = (p) => p.dataset.box.split(' ').map(Number);
  const rich = (text) => { const p = el('p', 'next'); text.split(/(\{[^}]+\})/).forEach((s) => { const m = s.match(/^\{(\w+)\|(.+)\}$/); if (!m) { p.append(s); return; } const b = el('button', 'textlink', m[2]); b.type = 'button'; b.onclick = () => open(m[1], true); p.append(b); }); return p; };
  const head = (title) => { const h = el('div', 'head'), x = el('button', 'shut', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Back to the whole map'); x.onclick = () => whole(true); if (typeof title === 'string') { const t = el('h2', '', title); t.tabIndex = -1; h.append(t); } else h.append(title); h.append(x); return h; };
  const signs = (k) => svg.querySelectorAll('.signs').forEach((g) => g.classList.toggle('on', g.dataset.of === k));
  const mark = (k) => places.forEach((p) => p.classList.toggle('on', k === null ? false : [].concat(k).includes(p.dataset.lab)));
  function open(k, focus) {
    const p = find(k); if (!p) return; clearWay(); now = k; const [name, says] = C.LABS[k], img = p.querySelector('image').getAttribute('href'), title = el('h2'); title.tabIndex = -1; const pic = el('img'); pic.src = img; pic.alt = name; title.append(pic);
    const list = el('ul', 'here'), own = MORE[k], items = own || C.inLab(k).slice(0, 4).map((m) => ['run.html?m=' + m.id, m.ask, m.id]);
    items.forEach(([href, text, id]) => { const li = el('li'), a = el('a'); a.href = href; if (id) { const i = el('img'); i.src = `app/tiles/${id}.svg?${key}`; i.alt = ''; i.width = 80; i.height = 45; a.append(i); } a.append(el('span', '', text)); li.append(a); if (id) { const s = (v) => { const g = svg.querySelector(`.signs[data-of="${k}"] [data-m="${id}"]`); if (g) g.classList.toggle('lit', v); }; li.onmouseenter = () => s(true); li.onmouseleave = () => s(false); } list.append(li); });
    const n = own ? 0 : C.inLab(k).length, all = el('a', 'btn', own ? { numbers: 'Bring a table', learning: 'Let it learn', own: 'Write a model', society: 'Enter the lab' }[k] : n > 4 ? `Enter the lab: ${n} models` : 'Enter the lab'); all.href = p.getAttribute('href');
    card.replaceChildren(head(title), el('p', '', says), list, rich(NEXT[k]), all); card.hidden = false; card.scrollTop = 0; mark(k); signs(k); go(frameOf(boxOf(p))); if (focus) title.focus({ preventScroll: true }); if (small() && focus) card.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  const trail = svg.querySelector('#trail');
  function clearWay() { way = null; strip.hidden = true; trail.removeAttribute('d'); box.classList.remove('way'); document.querySelectorAll('[data-way]').forEach((b) => b.setAttribute('aria-pressed', 'false')); svg.querySelectorAll('.stop').forEach((n) => n.remove()); }
  function follow(id) {
    clearWay(); way = id; now = null; card.hidden = true; signs(null); const [name, steps] = WAYS[id], P = steps.map(([k]) => find(k).dataset.at.split(' ').map(Number)); document.querySelector(`[data-way="${id}"]`).setAttribute('aria-pressed', 'true');
    trail.setAttribute('d', P.slice(1).reduce((d, q, i) => { const o = P[i], mx = (o[0] + q[0]) / 2, my = (o[1] + q[1]) / 2, l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, b = 0.18 * l; return d + `Q${mx + (q[1] - o[1]) / l * b} ${my - (q[0] - o[0]) / l * b} ${q[0]} ${q[1]}`; }, `M${P[0]}`)); box.classList.add('way');
    P.forEach((q, i) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'stop'); g.innerHTML = `<circle cx="${q[0]}" cy="${q[1]}" r="27"/><text x="${q[0]}" y="${q[1] + 13}" text-anchor="middle">${i + 1}</text>`; svg.append(g); });
    const ol = el('ol', 'steps'); steps.forEach(([k, text, href]) => { const li = el('li'), a = el('a', '', C.LABS[k][0]); a.href = href; li.append(a, el('span', '', text)); li.onmouseenter = () => mark(k); li.onmouseleave = () => mark(steps.map((s) => s[0])); ol.append(li); });
    const h = head(name); strip.replaceChildren(h, ol); strip.hidden = false; mark(steps.map((s) => s[0]));
    const xs = P.map((q) => q[0]), ys = P.map((q) => q[1]), x = Math.min(...xs) - 170, y = Math.min(...ys) - 170; go(frameOf([x, y, Math.max(...xs) + 170 - x, Math.max(...ys) + 170 - y])); strip.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  function whole(focus) { const last = now && find(now); clearWay(); now = null; card.hidden = true; mark(null); signs(null); const w = full(); go({ w, x: small() ? Math.min(cam.x, W - w) : (W - w) / 2, y: 0 }); if (focus && last) last.focus({ preventScroll: true }); }
  /* drag to move; a drag is not a click */
  let hold = null, moved = false; const fingers = new Map();
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.map-card,.map-tools')) return; fingers.set(e.pointerId, e); moved = false; hold = { x: e.clientX, y: e.clientY, cam: Object.assign({}, cam) }; });
  addEventListener('pointermove', (e) => { if (!fingers.has(e.pointerId) || !hold) return; const k = cam.w / box.clientWidth;
    if (fingers.size === 2) { const o = [...fingers.values()].find((f) => f.pointerId !== e.pointerId), b = fingers.get(e.pointerId), d0 = Math.hypot(b.clientX - o.clientX, b.clientY - o.clientY), d1 = Math.hypot(e.clientX - o.clientX, e.clientY - o.clientY); fingers.set(e.pointerId, e); moved = true; if (d0 > 5 && d1 > 5) zoom(d0 / d1, (e.clientX + o.clientX) / 2, (e.clientY + o.clientY) / 2, true); return; }
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; cancelAnimationFrame(frame); cam = clamp({ w: hold.cam.w, x: hold.cam.x - dx * k, y: hold.cam.y - dy * k }); draw(); box.classList.add('drag'); });
  const drop = (e) => { fingers.delete(e.pointerId); if (!fingers.size) { hold = null; box.classList.remove('drag'); } else { const f = [...fingers.values()][0]; hold = { x: f.clientX, y: f.clientY, cam: Object.assign({}, cam) }; } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop); svg.addEventListener('dragstart', (e) => e.preventDefault());
  function zoom(f, px, py, quick) { const r = svg.getBoundingClientRect(), u = px == null ? 0.5 : (px - r.left) / r.width, v = py == null ? 0.5 : (py - r.top) / r.height, w = Math.max(260, Math.min(full(), cam.w * f)); go({ w, x: cam.x + (cam.w - w) * u, y: cam.y + (cam.w - w) / ratio() * v }, quick); }
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(e.deltaY * 0.006), e.clientX, e.clientY, true); }, { passive: false });
  svg.addEventListener('click', (e) => { const p = e.target.closest('.place'); if (moved) { e.preventDefault(); return; } if (!p || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(p.dataset.lab, true); });
  svg.addEventListener('focusin', (e) => { const p = e.target.closest('.place'); if (p && p.matches(':focus-visible') && !now && !way) { const b = boxOf(p), h = cam.w / ratio(); if (b[0] < cam.x || b[0] + b[2] > cam.x + cam.w || b[1] < cam.y || b[1] + b[3] > cam.y + h) go({ w: cam.w, x: b[0] + b[2] / 2 - cam.w / 2, y: b[1] + b[3] / 2 - h / 2 }); } });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && (now || way)) whole(true); });
  document.getElementById('map-in').onclick = () => zoom(0.65); document.getElementById('map-out').onclick = () => zoom(1.55); document.getElementById('map-all').onclick = () => whole(false);
  document.querySelectorAll('[data-way]').forEach((b) => { b.onclick = () => (way === b.dataset.way ? whole(false) : follow(b.dataset.way)); });
  let width = 0; new ResizeObserver(() => { if (box.clientWidth === width) { draw(); return; } width = box.clientWidth; if (now) go(frameOf(boxOf(find(now))), true); else if (!way) go({ w: full(), x: small() ? 20 : 0, y: 0 }, true); }).observe(box);
  const still = document.getElementById('map-still'); if (calm.matches) { svg.querySelectorAll('.runner').forEach((n) => n.remove()); still.remove(); } else still.onclick = () => { const stop = !svg.animationsPaused(); svg[stop ? 'pauseAnimations' : 'unpauseAnimations'](); still.textContent = stop ? 'Let it move' : 'Hold still'; };
  box.classList.add('live');
}());
