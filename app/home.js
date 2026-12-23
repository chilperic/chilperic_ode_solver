/* The start page: a stack of questions. You draw first; the model answers second. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id), KEY = 'fokolab-guessed'; let Q, k = 0, sheet, done = []; try { done = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { done = []; }
  const marks = () => { [...$('deck').children].forEach((b, i) => { b.setAttribute('aria-pressed', String(i === k)); b.classList.toggle('done', done.includes(Q[i].id)); b.setAttribute('aria-label', `Question ${i + 1}: ${Q[i].ask}${done.includes(Q[i].id) ? ' (answered)' : ''}`); }); };
  function open(i, focus) {
    k = i; const q = Q[k]; $('q-ask').textContent = q.ask; $('q-set').textContent = q.set; $('q-set').hidden = false; $('before').hidden = false; $('after').hidden = true; $('show').disabled = true; $('clear').hidden = true; marks();
    sheet = window.FokoGuess.mount($('sheet'), q, { change: (s) => { $('show').disabled = s < 0.6; $('clear').hidden = s === 0; } }); if (focus) $('q-ask').focus({ preventScroll: true });
  }
  function reveal() {
    const q = Q[k], r = sheet.reveal(); $('q-set').hidden = innerWidth > 900; $('before').hidden = true; $('after').hidden = false; $('verdict').textContent = window.FokoGuess.verdict(r); $('verdict').hidden = !$('verdict').textContent; $('why').textContent = q.why; $('note').textContent = q.note; $('play').href = 'run.html?' + q.link; $('next').hidden = k === Q.length - 1;
    if (!done.includes(q.id)) done.push(q.id); try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* private window */ } marks();
  }
  fetch('app/guesses.json?' + document.currentScript.src.split('?')[1]).then((r) => r.json()).then((d) => {
    Q = d; $('deck').replaceChildren(...Q.map((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.onclick = () => open(i); return b; }));
    $('show').onclick = $('skip').onclick = reveal; $('clear').onclick = () => sheet.clear(); $('again').onclick = () => open(k); $('next').onclick = () => open(k + 1, true);
    const h = Q.findIndex((q) => '#' + q.id === location.hash), first = Q.findIndex((q) => !done.includes(q.id)); open(h >= 0 ? h : Math.max(0, first)); if (h >= 0) $('guess').scrollIntoView();
  }).catch(() => { $('q-ask').textContent = 'The questions could not be loaded.'; $('q-set').textContent = 'Please reload the page, or choose a model below.'; });
}());
