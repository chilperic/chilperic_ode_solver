/* The two pictures of FokoLab. index.html shows the land: every place is a lab. time.html shows the same six questions as rivers through time.
 * On both, a question leads from answer to answer (app/rivers.js); on the land it leads from place to place.
 * The pictures are drawn by tools/bigmap.py and tools/rivermap.py in the repository chilperic.github.io. Without this script every place is a plain link. */
(function () {
  'use strict';
  const box = document.getElementById('bigmap'), svg = document.getElementById('map'), card = document.getElementById('map-card'), C = window.FokoCatalog, R = window.FokoRivers; if (!box || !svg || !C || !R) return;
  const LAND = svg.dataset.kind === 'land', [W, H] = LAND ? [2340, 1350] : svg.dataset.size.split(' ').map(Number), calm = matchMedia('(prefers-reduced-motion: reduce)'), key = document.currentScript.src.split('?')[1] || '', $ = (id) => document.getElementById(id);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const stops = [...svg.querySelectorAll('.place')], river = (id) => R.RIVERS.find((r) => r.id === id), cap = (t) => t[0].toUpperCase() + t.slice(1);
  const placeOf = (lab) => stops.find((p) => p.dataset.lab === lab), stopOf = (id) => stops.find((p) => p.dataset.id === id), shown = (s) => (LAND ? placeOf(s.place) : stopOf(s.id)), boxOf = (p) => p.dataset.box.split(' ').map(Number);

  /* the camera */
  let cam = { x: 0, y: 0, w: W }, frame = 0, now = null; /* now: {river, id} on a question, {lab} at a place */
  const ratio = () => svg.clientWidth / Math.max(1, svg.clientHeight), full = () => Math.min(W, H * ratio()), small = () => innerWidth <= 760;
  const clamp = (c) => { const w = Math.max(260, Math.min(full(), c.w)), h = w / ratio(), over = card.hidden || small() ? 0 : w * (card.offsetWidth + 16) / box.clientWidth; return { w, x: Math.max(0, Math.min(W - w + over, c.x)), y: Math.max(0, Math.min(H - h, c.y)) }; };
  const near = () => { box.classList.toggle('near', cam.w < full() * 0.97); };
  const draw = () => { svg.setAttribute('viewBox', `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.w.toFixed(1)} ${(cam.w / ratio()).toFixed(1)}`); near(); if (!LAND) atEra(); };
  function go(to, quick) {
    to = clamp(to); cancelAnimationFrame(frame); if (quick || calm.matches) { cam = to; draw(); return; }
    const from = Object.assign({}, cam), cx = (c) => c.x + c.w / 2, cy = (c) => c.y + c.w / ratio() / 2, t0 = performance.now(), T = 900;
    (function step(t) { const u = Math.min(1, Math.max(0, (t - t0) / T)), e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, w = from.w * (to.w / from.w) ** e, q = Math.abs(from.w - to.w) < 1 ? e : (w - from.w) / (to.w - from.w); cam = { w, x: cx(from) + (cx(to) - cx(from)) * q - w / 2, y: cy(from) + (cy(to) - cy(from)) * q - w / ratio() / 2 }; if (u < 1) frame = requestAnimationFrame(step); else cam = to; draw(); }(t0));
  }
  /* on a wide screen the card covers the right side, so the place is shown in the free part on the left */
  function frameOf(b) { const free = small() || card.hidden ? 1 : 1 - (card.offsetWidth + 16) / box.clientWidth, h = svg.clientHeight, w = Math.max(b[2] / free, b[3] * box.clientWidth / h) * 1.06; return { w, x: b[0] + b[2] / 2 - w * free / 2, y: b[1] + b[3] / 2 - w / ratio() / 2 }; }

  const rest = () => (LAND ? { w: full(), x: small() ? 20 : (W - full()) / 2, y: 0 } : { w: small() ? Math.min(full(), 760) : full(), x: 0, y: small() ? 130 : 0 });

  /* the card */
  const link = (href, text, c) => { const a = el('a', c || '', text); a.href = href; return a; };
  const button = (text, c, f) => { const b = el('button', c, text); b.type = 'button'; b.onclick = f; return b; };
  function show(top, parts, focus) {
    const head = el('div', 'head'), shut = button('×', 'shut', () => whole(true)); shut.setAttribute('aria-label', 'Back to the whole map'); head.append(top, shut);
    card.replaceChildren(head, ...parts); card.hidden = false; card.scrollTop = 0; const h = card.querySelector('h2'); h.tabIndex = -1; if (focus) { h.focus({ preventScroll: true }); (small() ? card : box).scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); }
  }
  const pressed = (r) => document.querySelectorAll('[data-follow]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.follow === r)));
  const dots = (r, i) => { const d = el('div', 'dots'); r.stations.concat({ open: true }).forEach((s, k) => { const b = button('', k === i ? 'dot on' : 'dot', () => (s.open ? shore(r, true) : open(s.id, true))); b.setAttribute('aria-label', s.open ? 'Today: what is still open' : `${s.when}, ${s.who}`); if (k === i) b.setAttribute('aria-current', 'step'); d.append(b); }); return d; };
  const quote = () => { const q = el('blockquote', '', '“No one shall expel us from the paradise that Cantor has created.”'); q.append(el('cite', '', 'David Hilbert')); return q; };

  /* one answer on the way of a question */
  function open(id, focus) {
    const s = R.station(id), p = s && shown(s); if (!p) return; const r = s.river, next = r.stations[s.i + 1]; now = { river: r.id, id }; pressed(r.id);
    const parts = [dots(r, s.i), el('p', 'whowhen', `${cap(s.when)} · ${s.where}`), el('h2', '', s.q), el('p', 'who', s.who)], a = el('p', 'said', s.a); if (s.wrong) a.prepend(el('b', 'wrong', 'Wrong, and useful'), ' '); parts.push(a); if (id === 'cantor') parts.push(quote());
    R.STREAMS.filter((w) => w[0] === id || w[1] === id).forEach((w) => { const o = R.station(w[0] === id ? w[1] : w[0]), t = el('p', 'side', w[2] + ' '); t.append(button(w[0] === id ? 'See what it led to' : 'See where it came from', 'textlink', () => open(o.id, true))); parts.push(t); });
    const t = el('p', 'try'); if (s.href) t.append(link(s.href, s.go, 'btn line')); t.append(LAND ? link(`time.html#at-${id}`, 'See it in time', 'small') : link(`index.html#place-${s.place}`, `On the map: ${C.LABS[s.place][0]}`, 'small')); parts.push(t);
    const on = el('div', 'onward'); on.append(el('span', '', 'And that raises the next question'), button(next ? next.q : 'What is still open today?', 'nextq', () => (next ? open(next.id, true) : shore(r, true)))); parts.push(on);
    show(el('p', 'river', r.ask), parts, focus); if (LAND) onLand(r, s.i); else inTime(r, s); go(frameOf(boxOf(p)));
  }
  /* the end of a question: what nobody knows */
  function shore(r, focus) {
    now = { river: r.id, id: null }; pressed(r.id); const parts = [dots(r, r.stations.length), el('p', 'whowhen', 'Today'), el('h2', '', 'And here knowledge ends, for now.'), el('p', 'said', r.open)], t = el('p', 'try'); t.append(link('shore.html', 'What can be known at all?', 'btn')); parts.push(t);
    const on = el('div', 'onward'); on.append(el('span', '', 'Follow another question')); R.RIVERS.filter((o) => o !== r).forEach((o) => on.append(button(o.ask, 'nextq', () => follow(o.id)))); parts.push(on); show(el('p', 'river', r.ask), parts, focus);
    if (LAND) { onLand(r, r.stations.length - 1); go(rest()); } else { inTime(r, null); go(frameOf([W - 540, Number(stopOf(r.stations[0].id).dataset.at.split(' ')[1]) - 225, 540, 390])); }
  }
  const follow = (id) => { if (!LAND) until(START); open(river(id).stations[0].id, true); };
  function whole(focus, stay) {
    const last = now && (now.lab ? placeOf(now.lab) : now.id && shown(R.station(now.id))); now = null; card.hidden = true; pressed(null); if (LAND) { clearTrail(); mark([]); signs(null); } else { inTime(null, null); if (!stay) { halt(); until(END); } }
    go(LAND && small() ? { w: full(), x: Math.min(cam.x, W - full()), y: 0 } : rest()); if (focus && last) last.focus({ preventScroll: true });
  }

  /* ── the land ── what each place adds, and where to go next: {lab|words} becomes a link on the map */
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
  const trail = svg.querySelector('#trail'), signs = (k) => svg.querySelectorAll('.signs').forEach((g) => g.classList.toggle('on', g.dataset.of === k)), mark = (k) => stops.forEach((p) => p.classList.toggle('on', k.includes(p.dataset.lab)));
  function clearTrail() { trail.removeAttribute('d'); box.classList.remove('way'); svg.querySelectorAll('.stop').forEach((n) => n.remove()); }
  /* the trail of a question grows with every answer; a place that is visited twice keeps one stone */
  function onLand(r, i) {
    clearTrail(); signs(null); box.classList.add('way'); const seen = r.stations.slice(0, i + 1).map((s) => s.place), walk = seen.filter((k, n) => k !== seen[n - 1]), P = walk.map((k) => placeOf(k).dataset.at.split(' ').map(Number)); mark(seen);
    trail.setAttribute('d', P.slice(1).reduce((d, q, n) => { const o = P[n], mx = (o[0] + q[0]) / 2, my = (o[1] + q[1]) / 2, l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, b = 0.18 * l; return d + `Q${mx + (q[1] - o[1]) / l * b} ${my - (q[0] - o[0]) / l * b} ${q[0]} ${q[1]}`; }, `M${P[0]}`));
    [...new Set(seen)].forEach((k) => { const [x, y] = placeOf(k).dataset.at.split(' ').map(Number), n = seen.lastIndexOf(k) + 1, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', n === i + 1 ? 'stop last' : 'stop'); g.innerHTML = `<circle cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y + 12}" text-anchor="middle">${n}</text>`; svg.append(g); });
  }
  const rich = (text) => { const p = el('p', 'next'); text.split(/(\{[^}]+\})/).forEach((s) => { const m = s.match(/^\{(\w+)\|(.+)\}$/); p.append(m ? button(m[2], 'textlink', () => visit(m[1], true)) : s); }); return p; };
  function visit(k, focus) {
    const p = placeOf(k); if (!p) return; clearTrail(); now = { lab: k }; pressed(null); const [name, says] = C.LABS[k], title = el('h2'), pic = el('img'); pic.src = p.querySelector('image').getAttribute('href'); pic.alt = name; title.append(pic);
    const list = el('ul', 'here'), own = MORE[k], items = own || C.inLab(k).slice(0, 4).map((m) => ['run.html?m=' + m.id, m.ask, m.id]);
    items.forEach(([href, text, id]) => { const li = el('li'), a = link(href, ''); if (id) { const i = el('img'); i.src = `app/tiles/${id}.svg?${key}`; i.alt = ''; i.width = 80; i.height = 45; a.append(i); } a.append(el('span', '', text)); li.append(a); if (id) { const s = (v) => { const g = svg.querySelector(`.signs[data-of="${k}"] [data-m="${id}"]`); if (g) g.classList.toggle('lit', v); }; li.onmouseenter = () => s(true); li.onmouseleave = () => s(false); } list.append(li); });
    const n = own ? 0 : C.inLab(k).length, all = link(p.getAttribute('href'), own ? { numbers: 'Bring a table', learning: 'Let it learn', own: 'Write a model', society: 'Enter the lab' }[k] : n > 4 ? `Enter the lab: ${n} models` : 'Enter the lab', 'btn');
    const came = R.all.filter((s) => s.place === k), past = el('div', 'came'); if (came.length) { past.append(el('span', '', 'Questions that led here')); came.slice(0, 3).forEach((s) => past.append(button(s.q, 'nextq', () => open(s.id, true)))); }
    show(title, [el('p', '', says), list, all, rich(NEXT[k]), past], focus); mark([k]); signs(k); go(frameOf(boxOf(p)));
  }

  /* ── time ── the rivers have run as far as x; what comes later waits on the dry bed */
  const START = 330, END = LAND ? 0 : W, years = $('years'), year = $('year'), play = $('play-time'), eras = $('eras'), grown = svg.querySelector('#grown-to'); let time = END, run = 0, chosen = null; /* chosen: the age a visitor asked for, until they move on */
  function until(x) {
    time = Math.max(START, Math.min(END, x)); grown.setAttribute('width', time); stops.forEach((p) => p.classList.toggle('later', Number(p.dataset.x) > time + 1));
    const t = time >= R.END ? 'today' : time < R.FIRST - 4 ? 'before the first notches' : R.say(R.yearOf(time)); years.value = Math.round(time); years.setAttribute('aria-valuetext', t); year.textContent = cap(t);
  }
  function halt() { cancelAnimationFrame(run); run = 0; if (play) play.textContent = 'Let time run'; }
  function flow(from, to, T, camera) {
    halt(); if (calm.matches) { until(to); return; } if (Math.abs(to - from) < 1) { until(to); return; } const t0 = performance.now(); play.textContent = 'Stop';
    (function step(t) { const u = Math.min(1, Math.max(0, (t - t0) / T)); until(from + (to - from) * u); if (camera) { cancelAnimationFrame(frame); cam = clamp({ w: cam.w, x: time - cam.w * 0.62, y: cam.y }); draw(); } if (u < 1) run = requestAnimationFrame(step); else halt(); }(t0));
  }
  function inTime(r, s) { svg.querySelectorAll('g[data-river],.spring').forEach((g) => g.classList.toggle('on', !!r && g.dataset.river === r.id)); box.classList.toggle('way', !!r); stops.forEach((p) => { p.classList.toggle('mine', !!r && R.station(p.dataset.id).river === r); p.classList.toggle('on', !!s && p.dataset.id === s.id); }); if (r && !s) { flow(time, END, 900); return; } if (s) { const x = Number(stopOf(s.id).dataset.x) + 26; if (time > x) { halt(); until(x); } else flow(time, x, 900); } }
  const eraX = (i) => (i ? R.xOf(R.ERAS[i].from) : 0);
  function atEra() { if (!eras) return; const m = now && now.id ? Number(stopOf(now.id).dataset.x) : cam.x + cam.w * cam.x / Math.max(1, W - cam.w); let k = 0; if (chosen !== null && !now) k = chosen; else R.ERAS.forEach((e, i) => { if (eraX(i) <= m) k = i; }); eras.querySelectorAll('button').forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); $('era-says').textContent = `${R.ERAS[k].name}. ${R.ERAS[k].says}`; }
  if (!LAND) {
    years.min = START; years.max = END; $('time').hidden = false; R.ERAS.forEach((e, i) => eras.append(button(e.short, '', () => { if (now) whole(false); halt(); until(END); chosen = i; const a = eraX(i), b = i + 1 < R.ERAS.length ? eraX(i + 1) : R.END, w = small() ? Math.min(full(), 760) : full(); go({ w, x: (a + b) / 2 - w / 2, y: cam.y }); })));
    box.addEventListener('pointerdown', () => { chosen = null; });
    years.oninput = () => { halt(); chosen = null; if (now) whole(false, true); until(Number(years.value)); go({ w: cam.w, x: time - cam.w * 0.62, y: cam.y }, true); };
    play.onclick = () => { chosen = null; if (run) { halt(); return; } if (now) whole(false, true); flow(time >= END - 1 ? START : time, END, 26000 * (time >= END - 1 ? 1 : (END - time) / (END - START)), true); };
  }

  /* drag to move; a drag is not a click */
  let hold = null, moved = false; const fingers = new Map();
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.map-card,.map-tools')) return; fingers.set(e.pointerId, e); moved = false; hold = { x: e.clientX, y: e.clientY, cam: Object.assign({}, cam) }; });
  addEventListener('pointermove', (e) => { if (!fingers.has(e.pointerId) || !hold) return; const k = cam.w / box.clientWidth;
    if (fingers.size === 2) { const o = [...fingers.values()].find((f) => f.pointerId !== e.pointerId), b = fingers.get(e.pointerId), d0 = Math.hypot(b.clientX - o.clientX, b.clientY - o.clientY), d1 = Math.hypot(e.clientX - o.clientX, e.clientY - o.clientY); fingers.set(e.pointerId, e); moved = true; if (d0 > 5 && d1 > 5) zoom(d0 / d1, (e.clientX + o.clientX) / 2, (e.clientY + o.clientY) / 2, true); return; }
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; cancelAnimationFrame(frame); cam = clamp({ w: hold.cam.w, x: hold.cam.x - dx * k, y: hold.cam.y - dy * k }); draw(); box.classList.add('drag'); });
  const drop = (e) => { fingers.delete(e.pointerId); if (!fingers.size) { hold = null; box.classList.remove('drag'); } else { const f = [...fingers.values()][0]; hold = { x: f.clientX, y: f.clientY, cam: Object.assign({}, cam) }; } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop); svg.addEventListener('dragstart', (e) => e.preventDefault());
  function zoom(f, px, py, quick) { const r = svg.getBoundingClientRect(), u = px == null ? 0.5 : (px - r.left) / r.width, v = py == null ? 0.5 : (py - r.top) / r.height, w = Math.max(260, Math.min(full(), cam.w * f)); go({ w, x: cam.x + (cam.w - w) * u, y: cam.y + (cam.w - w) / ratio() * v }, quick); }
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(e.deltaY * 0.006), e.clientX, e.clientY, true); }, { passive: false });
  svg.addEventListener('click', (e) => { if (moved) { e.preventDefault(); return; } const p = e.target.closest('.place,.spring'); if (!p || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (p.dataset.river) follow(p.dataset.river); else if (LAND) visit(p.dataset.lab, true); else open(p.dataset.id, true); });
  svg.addEventListener('focusin', (e) => { const p = e.target.closest('.place'); if (p && p.matches(':focus-visible') && !now) { const b = boxOf(p), h = cam.w / ratio(); if (b[0] < cam.x || b[0] + b[2] > cam.x + cam.w || b[1] < cam.y || b[1] + b[3] > cam.y + h) go({ w: cam.w, x: b[0] + b[2] / 2 - cam.w / 2, y: b[1] + b[3] / 2 - h / 2 }); } });
  addEventListener('keydown', (e) => { if (now && e.key === 'Escape') whole(true); });
  $('map-in').onclick = () => zoom(0.65); $('map-out').onclick = () => zoom(1.55); $('map-all').onclick = () => { whole(false); if (!LAND || small()) go({ w: full(), x: cam.x, y: 0 }); };
  document.querySelectorAll('[data-follow]').forEach((b) => { b.onclick = () => (now && now.river === b.dataset.follow ? whole(false) : follow(b.dataset.follow)); });
  let width = 0; new ResizeObserver(() => { if (box.clientWidth === width) { draw(); return; } width = box.clientWidth; const p = now && (now.lab ? placeOf(now.lab) : now.id && shown(R.station(now.id))); go(p ? frameOf(boxOf(p)) : rest(), true); }).observe(box);
  const still = $('map-still'); if (calm.matches) { svg.querySelectorAll('.runner').forEach((n) => n.remove()); still.remove(); } else still.onclick = () => { const stop = !svg.animationsPaused(); svg[stop ? 'pauseAnimations' : 'unpauseAnimations'](); still.textContent = stop ? 'Let it move' : 'Hold still'; if (stop) halt(); };
  box.classList.add('live', LAND ? 'land' : 'years'); if (!LAND) until(END);
  /* an address can name a question, an answer or a place */
  const read = () => { const [, what, id] = location.hash.match(/^#(follow|at|place)-([\w-]+)$/) || []; if (what === 'follow' && river(id)) follow(id); else if (what === 'at' && R.station(id)) open(id, true); else if (what === 'place' && LAND && placeOf(id)) visit(id, true); };
  read(); addEventListener('hashchange', read);
}());
