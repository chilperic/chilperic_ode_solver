/* The page of the workshop: your sentences on the left, what follows from them on the right. The logic is in app/logic.js. */
(function () {
  'use strict';
  const L = window.FokoLogic, A = window.FokoArguments, $ = (id) => document.getElementById(id), el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
  const list = $('given'), ask = $('ask-line'), out = $('verdict-box'), picks = [...document.querySelectorAll('.big-q')]; let now = null, turned = false, touched = false, why = 0;
  const rows = () => [...list.children], fit = () => document.querySelectorAll('.shop textarea').forEach((t) => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; });
  $('ask-line').parentElement.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('textarea')) { e.preventDefault(); if (e.target !== ask) $('more').click(); } });
  addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(() => fit());
  function row(text) {
    const li = el('li'), on = el('input'), line = el('textarea'), bad = el('p', 'bad'); on.type = 'checkbox'; on.checked = true; on.setAttribute('aria-label', 'Use this sentence'); line.rows = 1; line.value = text; line.spellcheck = false; line.setAttribute('aria-label', 'A sentence you accept'); bad.hidden = true;
    on.onchange = line.oninput = () => { touched = true; think(); }; li.append(on, line, bad); list.append(li); return line;
  }
  const load = (a, twist) => { now = a; turned = twist; touched = false; list.replaceChildren(); (twist ? a.twist[1] : a.given).forEach(row); ask.value = twist ? a.twist[2] : a.ask; picks.forEach((p) => (p.id === a.id ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current'))); think(); };
  function think() {
    why = 0; fit(); out.replaceChildren(); let fine = true; const given = [], at = [];
    rows().forEach((li, i) => { const [on, line, bad] = li.children; li.classList.toggle('off', !on.checked); li.classList.remove('culprit'); bad.hidden = true; if (!on.checked || !line.value.trim()) return; try { given.push(L.read(line.value)); at.push(i); } catch (e) { bad.textContent = e.message; bad.hidden = false; fine = false; } });
    let goal = null; if (ask.value.trim()) try { goal = L.read(ask.value); } catch (e) { out.append(el('p', 'bad', 'The question: ' + e.message)); fine = false; }
    if (!fine) return; let r; try { r = L.judge(given, goal); } catch (e) { out.append(el('p', 'bad', e.message)); return; }
    const head = { yes: 'Yes, it follows.', no: 'No. The opposite follows.', open: 'Your sentences cannot say.', broken: 'Your sentences contradict each other.', fine: 'These sentences can all be true together.' }[r.is], h = el('h2', r.is, head); out.append(h);
    if (r.is === 'broken') { r.culprit.forEach((i) => rows()[at[i]].classList.add('culprit')); out.append(el('p', '', r.culprit.length === 1 ? 'The marked sentence cannot be true in any world.' : `No world has room for the ${r.culprit.length} marked sentences together. Take back any one of them, and this contradiction is gone. Which one it should be, logic does not tell you.`)); }
    if (r.is === 'open') { const used = given.concat(goal), box = el('div', 'worlds'); [[r.yes, 'A world where it is so'], [r.no, 'A world where it is not']].forEach(([w, t]) => { const d = el('div'), ul = el('ul'); L.tell(w, used).forEach((x) => { const li = el('li', x.so ? 'so' : 'not', L.sentence(x.so ? L.read(x.say) : L.neg(L.read(x.say)))); ul.append(li); }); d.append(el('h3', '', t), ul); box.append(d); }); out.append(el('p', '', 'Both of these worlds respect everything you wrote. From inside your rules, this cannot be known. You need one more sentence, or you have to go and look.'), box); const m = rows().filter((li) => li.children[0].checked).map((li) => li.children[1].value).concat(ask.value).map(L.many).find(Boolean); if (m && touched) out.append(el('p', 'small quiet', `The workshop does not look inside the word “${m}”. It takes a sentence with such a word as one piece, so a step that you see may be missing here.`)); }
    if (r.steps) steps(r); else if (r.is !== 'open' && r.is !== 'fine') out.append(el('p', 'small quiet', `Checked in all ${r.count} possible worlds.`));
    if (!touched) { out.append(el('p', 'learn', turned ? now.after : now.learn)); const b = el('button', 'btn line', turned ? 'Back to the first version' : now.twist[0]); b.type = 'button'; b.onclick = () => load(now, !turned); out.append(b); }
  }
  /* The tortoise of Lewis Carroll: every “but why?” asks for one more sentence, and never comes to an end */
  function steps(r) {
    const d = el('details', 'proof'), ol = el('ol'); d.open = r.steps.length <= 6; d.append(el('summary', '', r.steps.length <= 6 ? 'The steps' : `The ${r.steps.length} steps`)); r.steps.forEach((s) => { const li = el('li', s.a ? '' : 'clash'); li.append(el('span', '', s.text), el('small', '', s.why === 'given' ? 'you said so' : s.why + (s.from.length ? ` (${s.from.join(', ')})` : ''))); ol.append(li); }); d.append(ol); out.append(d);
    if (r.is !== 'yes' || !r.steps.some((s) => s.why === 'modus ponens')) return; const n = r.steps.length, b = el('button', 'textlink', 'But why must I accept the last step?'), p = el('p', 'tortoise'); b.type = 'button'; p.hidden = true;
    b.onclick = () => { why += 1; p.hidden = false; const all = Array.from({ length: n - 1 + why - 1 }, (_, i) => i + 1 + (i >= n - 1 ? 1 : 0)); p.textContent = why < 4 ? `${n + why}. If ${all.length > 2 ? `1 to ${all.at(-1)}` : all.join(' and ')} are true, then ${n} is true.` : 'You can go on like this for ever. Every new sentence needs a step that uses it. Lewis Carroll let a tortoise play this game with Achilles in 1895. A rule of thinking is not one more sentence. At some point you have to take the step.'; b.textContent = why < 4 ? 'And why must I accept that?' : ''; b.hidden = why >= 4; };
    d.append(p, b);
  }
  $('more').onclick = () => { touched = true; row('').focus(); };
  ask.oninput = () => { touched = true; think(); };
  const pick = () => load(A.find((a) => a.id === location.hash.slice(1)) || A[0], false);
  picks.forEach((p) => p.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', '#' + p.id); pick(); })); addEventListener('hashchange', pick); pick();
}());
