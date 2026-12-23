(function () {
  'use strict';
  const tiles = [...document.querySelectorAll('.tile')], find = document.getElementById('find'), bs = [...document.querySelectorAll('#filters button')]; let g = '';
  const show = () => { const t = find.value.trim().toLowerCase(); let n = 0; tiles.forEach((x) => { const on = (!g || x.dataset.group === g) && x.dataset.find.includes(t); x.hidden = !on; n += on; }); document.getElementById('none').hidden = n > 0; };
  const pick = (k) => { g = k; bs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === k))); show(); };
  bs.forEach((b) => { b.onclick = () => { pick(b.dataset.g); history.replaceState(null, '', b.dataset.g ? '#' + b.dataset.g : location.pathname); }; }); find.oninput = show; if (bs.some((b) => b.dataset.g && '#' + b.dataset.g === location.hash)) pick(location.hash.slice(1));
}());
