/* The lab entrance: choose a lab by its logo, then see only its models. The address keeps the lab, so "back" works. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id), tiles = [...document.querySelectorAll('.tile')], heads = [...document.querySelectorAll('.lab-head')], find = $('find');
  function show() {
    const t = find.value.trim().toLowerCase(), key = location.hash.slice(1), lab = heads.some((h) => h.dataset.lab === key) ? key : '', every = key === 'all', list = !!(t || lab || every); let n = 0;
    tiles.forEach((x) => { const on = list && (t ? x.dataset.find.includes(t) : every || x.dataset.labs.split(' ').includes(lab)); x.hidden = !on; n += on; });
    heads.forEach((h) => { h.hidden = !!t || h.dataset.lab !== lab; }); $('labs').hidden = list; $('back').hidden = !list; $('ask').hidden = !!lab && !t; $('none').hidden = !list || n > 0;
  }
  find.oninput = show; $('back').querySelector('a').onclick = (e) => { e.preventDefault(); find.value = ''; if (location.hash) location.hash = ''; show(); };
  addEventListener('hashchange', () => { find.value = ''; show(); scrollTo(0, 0); }); show();
}());
