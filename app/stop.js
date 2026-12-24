/* The page “When to stop”: one more level with every click, and a card that says where you stopped. Nothing is stored or sent. */
(function () {
  'use strict';
  const d = document.querySelector('.dig'), steps = [...d.querySelectorAll('.step')], up = d.querySelector('button'); let n = 0;
  up.addEventListener('click', () => { if (n < steps.length) { steps[n].hidden = false; n += 1; up.textContent = n < steps.length ? 'One level higher' : 'And above that?'; return; } d.querySelector('.end').hidden = false; up.hidden = true; });
  const fields = [...document.querySelectorAll('.card3 textarea')], card = document.getElementById('border-card'), copy = document.getElementById('copy');
  const text = () => { const [q, a, b, c] = fields.map((f) => (f.value.trim() || f.placeholder).replace(/[.\s]+$/, '')); return `${/\?$/.test(q) ? q : q + '?'} My answer holds for ${a}. It does not speak about ${b}. I would start again if ${c}.`; };
  const draw = () => { card.textContent = text(); fields.forEach((f) => { f.style.height = 'auto'; f.style.height = f.scrollHeight + 2 + 'px'; }); copy.textContent = 'Copy'; };
  fields.forEach((f) => f.addEventListener('input', draw)); copy.addEventListener('click', () => { navigator.clipboard.writeText(text()).then(() => { copy.textContent = 'Copied'; }, () => { copy.textContent = 'Please copy it by hand'; }); }); draw();
}());
