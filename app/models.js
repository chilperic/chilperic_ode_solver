(function () {
  'use strict';
  const tiles = [...document.querySelectorAll('.tile')], find = document.getElementById('find'), bs = [...document.querySelectorAll('#filters button')], more = document.getElementById('more'); let g = '', all = false;
  // without a subject or a search, only a few models are shown first
  const show = () => { const t = find.value.trim().toLowerCase(), few = !g && !t && !all; let n = 0; tiles.forEach((x) => { const on = (!g || x.dataset.group === g) && x.dataset.find.includes(t) && (!few || 'first' in x.dataset); x.hidden = !on; n += on; }); more.parentNode.hidden = !few; document.getElementById('none').hidden = n > 0; };
  const pick = (k) => { g = k; all = false; bs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === k))); show(); };
  bs.forEach((b) => { b.onclick = () => { find.value = ''; pick(b.dataset.g); history.replaceState(null, '', b.dataset.g ? '#' + b.dataset.g : location.pathname); }; }); find.oninput = show; more.onclick = () => { all = true; show(); }; if (bs.some((b) => b.dataset.g && '#' + b.dataset.g === location.hash)) pick(location.hash.slice(1)); else show();
}());
