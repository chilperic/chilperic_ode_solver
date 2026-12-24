/* The map on the start page: four old questions run through time as rivers. Follow one from answer to answer, or move the years.
 * What stands where comes from app/rivers.js; app/map.svg is drawn by tools/rivermap.py in the repository chilperic.github.io.
 * Without this script every station is a plain link to something you can try. */
(function () {
  'use strict';
  const box = document.getElementById('bigmap'), svg = document.getElementById('map'), card = document.getElementById('map-card'), C = window.FokoCatalog, R = window.FokoRivers; if (!box || !svg || !C || !R) return;
  const W = 2340, H = 1350, START = 300, END = 2200, calm = matchMedia('(prefers-reduced-motion: reduce)'), key = document.currentScript.src.split('?')[1] || '', $ = (id) => document.getElementById(id);
  const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const stops = [...svg.querySelectorAll('.place')], find = (id) => stops.find((p) => p.dataset.id === id), river = (id) => R.RIVERS.find((r) => r.id === id);

  /* the camera */
  let cam = { x: 0, y: 0, w: W }, frame = 0, now = null;
  const ratio = () => svg.clientWidth / Math.max(1, svg.clientHeight), full = () => Math.min(W, H * ratio()), small = () => innerWidth <= 760;
  const clamp = (c) => { const w = Math.max(260, Math.min(full(), c.w)), h = w / ratio(), over = card.hidden || small() ? 0 : w * (card.offsetWidth + 16) / box.clientWidth; return { w, x: Math.max(0, Math.min(W - w + over, c.x)), y: Math.max(0, Math.min(H - h, c.y)) }; };
  const draw = () => { svg.setAttribute('viewBox', `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.w.toFixed(1)} ${(cam.w / ratio()).toFixed(1)}`); box.classList.toggle('near', cam.w < full() * 0.97); };
  function go(to, quick) {
    to = clamp(to); cancelAnimationFrame(frame); if (quick || calm.matches) { cam = to; draw(); return; }
    const from = Object.assign({}, cam), cx = (c) => c.x + c.w / 2, cy = (c) => c.y + c.w / ratio() / 2, t0 = performance.now(), T = 900;
    (function step(t) { const u = Math.min(1, Math.max(0, (t - t0) / T)), e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, w = from.w * (to.w / from.w) ** e, q = Math.abs(from.w - to.w) < 1 ? e : (w - from.w) / (to.w - from.w); cam = { w, x: cx(from) + (cx(to) - cx(from)) * q - w / 2, y: cy(from) + (cy(to) - cy(from)) * q - w / ratio() / 2 }; if (u < 1) frame = requestAnimationFrame(step); else cam = to; draw(); }(t0));
  }
  /* on a wide screen the card covers the right side, so the place is shown in the free part on the left */
  function frameOf(b) { const free = small() || card.hidden ? 1 : 1 - (card.offsetWidth + 16) / box.clientWidth, h = svg.clientHeight, w = Math.max(b[2] / free, b[3] * box.clientWidth / h) * 1.06; return { w, x: b[0] + b[2] / 2 - w * free / 2, y: b[1] + b[3] / 2 - w / ratio() / 2 }; }

  /* time: the rivers have run as far as x; what comes later waits, pale, on the dry bed */
  const years = $('years'), year = $('year'), play = $('play-time'), grown = svg.querySelector('#grown-to'); let time = END, run = 0;
  function until(x) {
    time = Math.max(START, Math.min(END, x)); grown.setAttribute('width', time >= END ? W : time); stops.forEach((p) => p.classList.toggle('later', Number(p.dataset.x) > time + 1));
    const t = time >= 2115 ? 'today' : time < 420 ? 'before the first notches' : R.say(R.yearOf(time)); years.value = Math.round(time); years.setAttribute('aria-valuetext', t); year.textContent = t[0].toUpperCase() + t.slice(1);
  }
  function halt() { cancelAnimationFrame(run); run = 0; play.textContent = 'Let time run'; }
  function flow(from, to, T) {
    halt(); if (calm.matches) { until(to); return; } const t0 = performance.now(); play.textContent = 'Stop'; if (Math.abs(to - from) < 1) { until(to); halt(); return; }
    (function step(t) { const u = Math.min(1, Math.max(0, (t - t0) / T)); until(from + (to - from) * u); if (u < 1) run = requestAnimationFrame(step); else halt(); }(t0));
  }
  years.oninput = () => { halt(); if (now) whole(false, true); until(Number(years.value)); };
  play.onclick = () => { if (run) { halt(); return; } if (now) whole(false, true); flow(time >= END - 1 ? START : time, END, 16000 * (time >= END - 1 ? 1 : (END - time) / (END - START))); };

  /* the card */
  const mark = (r, id) => { box.classList.toggle('way', !!r); svg.querySelectorAll('[data-river]').forEach((g) => g.classList.toggle('on', g.dataset.river === r)); stops.forEach((p) => { const s = R.station(p.dataset.id); p.classList.toggle('mine', s.river.id === r); p.classList.toggle('on', p.dataset.id === id); }); document.querySelectorAll('[data-follow]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.follow === r))); };
  const link = (href, text, c) => { const a = el('a', c || '', text); a.href = href; return a; };
  const button = (text, c, f) => { const b = el('button', c, text); b.type = 'button'; b.onclick = f; return b; };
  function fill(r, i, parts, focus) {
    const head = el('div', 'head'), top = el('p', 'river', r.ask), shut = button('×', 'shut', () => whole(true)); shut.setAttribute('aria-label', 'Back to the whole map'); head.append(top, shut);
    const dots = el('div', 'dots'); r.stations.concat({ when: 'today', open: true }).forEach((s, k) => { const b = button('', k === i ? 'dot on' : 'dot', () => (s.open ? shore(r, true) : open(s.id, true))); b.setAttribute('aria-label', s.open ? 'Today: what is still open' : `${s.when}, ${s.who}`); if (k === i) b.setAttribute('aria-current', 'step'); dots.append(b); });
    card.replaceChildren(head, dots, ...parts); card.hidden = false; card.scrollTop = 0; const h = card.querySelector('h2'); h.tabIndex = -1; if (focus) { h.focus({ preventScroll: true }); (small() ? card : box).scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); }
  }
  function open(id, focus) {
    const s = R.station(id); if (!s) return; const r = s.river, p = find(id), next = r.stations[s.i + 1]; halt(); now = { river: r.id, id }; mark(r.id, id);
    const parts = [el('p', 'whowhen', `${s.when[0].toUpperCase() + s.when.slice(1)} · ${s.where}`), el('h2', '', s.q), el('p', 'who', s.who)]; const a = el('p', 'said', s.a); if (s.wrong) a.prepend(el('b', 'wrong', 'Wrong, and useful'), ' '); parts.push(a);
    if (id === 'cantor') { const q = el('blockquote', '', '“No one shall expel us from the paradise that Cantor has created.”'); q.append(el('cite', '', 'David Hilbert')); parts.push(q); }
    R.STREAMS.filter((w) => w[0] === id || w[1] === id).forEach((w) => { const o = R.station(w[0] === id ? w[1] : w[0]), t = el('p', 'side', w[2] + ' '); t.append(button(w[0] === id ? 'Take the side stream' : 'See where it came from', 'textlink', () => open(o.id, true))); parts.push(t); });
    const tries = el('p', 'try'); tries.append(link(s.href, s.go, 'btn line')); if (s.lab) tries.append(link({ learning: 'data.html?q=predict', numbers: 'data.html', own: 'run.html?own=1' }[s.lab] || `models.html#${s.lab}`, { learning: 'Your own table', numbers: 'All questions for a table' }[s.lab] || `The lab: ${C.LABS[s.lab][0]}`, 'small')); if (s.lab !== 'own') parts.push(tries); else { tries.lastChild.remove(); parts.push(tries); }
    const on = el('div', 'onward'); on.append(el('span', '', 'And that raises the next question'), button(next ? next.q : 'What is still open today?', 'nextq', () => (next ? open(next.id, true) : shore(r, true)))); parts.push(on);
    fill(r, s.i, parts, focus); const from = time; if (from > Number(p.dataset.x) || calm.matches) until(Number(p.dataset.x) + 24); else flow(from, Number(p.dataset.x) + 24, 900); go(frameOf(p.dataset.box.split(' ').map(Number)));
  }
  function shore(r, focus) {
    now = { river: r.id, id: null }; mark(r.id, null); const parts = [el('p', 'whowhen', 'Today'), el('h2', '', 'And here the river meets the sea.'), el('p', 'said', r.open)]; const t = el('p', 'try'); t.append(link('shore.html', 'What can be known at all?', 'btn')); parts.push(t);
    const on = el('div', 'onward'); on.append(el('span', '', 'Follow another question')); R.RIVERS.filter((o) => o !== r).forEach((o) => on.append(button(o.ask, 'nextq', () => follow(o.id)))); parts.push(on);
    fill(r, r.stations.length, parts, focus); flow(time, END, 900); const y = Number(find(r.stations[0].id).dataset.at.split(' ')[1]); go(frameOf([1800, y - 225, 540, 390]));
  }
  const follow = (id) => { until(START); open(river(id).stations[0].id, true); };
  function whole(focus, stay) { const last = now && now.id && find(now.id); now = null; card.hidden = true; mark(null, null); if (!stay) { halt(); until(END); } const w = full(); go(small() ? { w: Math.min(w, 640), x: 0, y: 0 } : { w, x: (W - w) / 2, y: 0 }); if (focus && last) last.focus({ preventScroll: true }); }

  /* drag to move; a drag is not a click */
  let hold = null, moved = false; const fingers = new Map();
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.map-card,.map-tools')) return; fingers.set(e.pointerId, e); moved = false; hold = { x: e.clientX, y: e.clientY, cam: Object.assign({}, cam) }; });
  addEventListener('pointermove', (e) => { if (!fingers.has(e.pointerId) || !hold) return; const k = cam.w / box.clientWidth;
    if (fingers.size === 2) { const o = [...fingers.values()].find((f) => f.pointerId !== e.pointerId), b = fingers.get(e.pointerId), d0 = Math.hypot(b.clientX - o.clientX, b.clientY - o.clientY), d1 = Math.hypot(e.clientX - o.clientX, e.clientY - o.clientY); fingers.set(e.pointerId, e); moved = true; if (d0 > 5 && d1 > 5) zoom(d0 / d1, (e.clientX + o.clientX) / 2, (e.clientY + o.clientY) / 2, true); return; }
    const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!moved && Math.hypot(dx, dy) < 6) return; moved = true; cancelAnimationFrame(frame); cam = clamp({ w: hold.cam.w, x: hold.cam.x - dx * k, y: hold.cam.y - dy * k }); draw(); box.classList.add('drag'); });
  const drop = (e) => { fingers.delete(e.pointerId); if (!fingers.size) { hold = null; box.classList.remove('drag'); } else { const f = [...fingers.values()][0]; hold = { x: f.clientX, y: f.clientY, cam: Object.assign({}, cam) }; } }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop); svg.addEventListener('dragstart', (e) => e.preventDefault());
  function zoom(f, px, py, quick) { const r = svg.getBoundingClientRect(), u = px == null ? 0.5 : (px - r.left) / r.width, v = py == null ? 0.5 : (py - r.top) / r.height, w = Math.max(260, Math.min(full(), cam.w * f)); go({ w, x: cam.x + (cam.w - w) * u, y: cam.y + (cam.w - w) / ratio() * v }, quick); }
  box.addEventListener('wheel', (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(e.deltaY * 0.006), e.clientX, e.clientY, true); }, { passive: false });
  svg.addEventListener('click', (e) => { if (moved) { e.preventDefault(); return; } const p = e.target.closest('.place,.spring'); if (!p || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (p.dataset.river) follow(p.dataset.river); else open(p.dataset.id, true); });
  svg.addEventListener('focusin', (e) => { const p = e.target.closest('.place'); if (p && p.matches(':focus-visible') && !now) { const b = p.dataset.box.split(' ').map(Number), h = cam.w / ratio(); if (b[0] < cam.x || b[0] + b[2] > cam.x + cam.w || b[1] < cam.y || b[1] + b[3] > cam.y + h) go({ w: cam.w, x: b[0] + b[2] / 2 - cam.w / 2, y: b[1] + b[3] / 2 - h / 2 }); } });
  addEventListener('keydown', (e) => { if (!now) return; if (e.key === 'Escape') whole(true); });
  $('map-in').onclick = () => zoom(0.65); $('map-out').onclick = () => zoom(1.55); $('map-all').onclick = () => { whole(false); go({ w: full(), x: 0, y: 0 }); };
  document.querySelectorAll('[data-follow]').forEach((b) => { b.onclick = () => (now && now.river === b.dataset.follow ? whole(false) : follow(b.dataset.follow)); });
  let width = 0; new ResizeObserver(() => { if (box.clientWidth === width) { draw(); return; } width = box.clientWidth; if (now && now.id) go(frameOf(find(now.id).dataset.box.split(' ').map(Number)), true); else if (!now) go({ w: small() ? Math.min(full(), 640) : full(), x: 0, y: 0 }, true); }).observe(box);
  const still = $('map-still'); if (calm.matches) { svg.querySelectorAll('.runner').forEach((n) => n.remove()); still.remove(); } else still.onclick = () => { const stop = !svg.animationsPaused(); svg[stop ? 'pauseAnimations' : 'unpauseAnimations'](); still.textContent = stop ? 'Let it move' : 'Hold still'; if (stop) { halt(); } };
  box.classList.add('live'); $('time').hidden = false; until(END);
  const wanted = R.RIVERS.find((r) => location.hash === '#follow-' + r.id); if (wanted) follow(wanted.id); else if (!location.hash && !calm.matches && !small()) { until(START); flow(START, END, 6500); }
}());
