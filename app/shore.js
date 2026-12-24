/* The shore of knowledge: twelve questions to sort into known, not yet, never and nobody can tell. */
(function (root) {
  'use strict';
  const PLACES = { known: ['We know it', 'dry land'], yet: ['Not yet', 'shallow water'], never: ['Never, from here', 'the deep sea'], fog: ['Nobody can tell', 'fog'] };
  const ASK = [
    ['Is there a largest prime number?', 'known', 'No, and Euclid knew why. Take any list of primes, multiply them all and add one. Whatever prime divides the result was not on your list.', 'by proof'],
    ['Is there life in the sea under the ice of Jupiter’s moon Europa?', 'yet', 'Nobody knows, but we know how to find out: go there and look.', 'nobody has looked'],
    ['What song did people sing by the fire 40 000 years ago?', 'never', 'Flutes of that age were found, made of bone. The songs left no trace. It was once easy to know. You only had to be there.', 'the trace is lost'],
    ['Is every even number above 2 the sum of two primes?', 'fog', 'Goldbach asked this in 1742. It holds as far as anyone has checked, beyond a billion billion. A proof may come tomorrow, or there may be none.', 'perhaps not provable'],
    ['What are the stars made of?', 'known', 'Mostly hydrogen and helium. In 1835 Auguste Comte wrote that we would never know. About 25 years later Kirchhoff and Bunsen read it in the light. Be careful with “never”.', 'it was once called impossible'],
    ['Is there an infinity larger than that of the whole numbers and smaller than that of the points on a line?', 'never', 'Cantor lost sleep over it. Gödel and Cohen showed that the usual rules of mathematics can prove neither yes nor no (as long as those rules do not contradict themselves). With other rules it can be decided.', 'the rules are too weak'],
    ['What is most of the matter in the universe?', 'yet', 'Galaxies turn as if there were much more matter than we see. Several experiments are looking for it.', 'we are looking'],
    ['Will it rain in Paris on this day in ten years?', 'never', 'Small errors in today’s weather grow so fast that a forecast for a single day fails after about two weeks. In ten years a child will be able to tell you.', 'too sensitive, but only from here'],
    ['Can one program tell for every program whether it will ever stop?', 'known', 'No. Alan Turing proved it in 1936. This is a special kind of knowledge: we know for sure that something cannot be done.', 'we know that we cannot'],
    ['What is it like to be an octopus?', 'fog', 'We can follow its nerves. Whether that will ever tell us how it feels, or whether it feels, people disagree.', 'we do not know what an answer would look like'],
    ['Where exactly is an electron, and exactly how fast does it move?', 'never', 'According to quantum theory no state has both. Perhaps nothing is hidden from us. The question may ask for something that does not exist.', 'the question asks too much'],
    ['Why is there something and not nothing?', 'fog', 'Every reason you give is again something. Some call this the deepest question, others say that it is not a real one.', 'perhaps not a question'],
  ];
  const api = { PLACES, ASK };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoShore = api;
  if (typeof document === 'undefined' || !document.getElementById('shore')) return;

  const $ = (id) => document.getElementById(id), el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; }, NS = 'http://www.w3.org/2000/svg';
  // where the flags stand in the drawing (tools/table.py): three to four for each place
  const SPOT = { known: [[190, 150], [270, 118], [120, 118]], yet: [[505, 226], [560, 262]], never: [[650, 280], [730, 224], [812, 268], [900, 230]], fog: [[650, 128], [770, 134], [890, 126]] }, used = { known: 0, yet: 0, never: 0, fog: 0 };
  const picks = [...document.querySelectorAll('[data-place]')]; let n = 0, right = 0;
  const flag = (k, i) => { const [x, y] = SPOT[k][used[k]++], g = document.createElementNS(NS, 'g'), c = { known: '#1f6a57', yet: '#005a9d', never: '#822e88', fog: '#51626f' }[k]; g.setAttribute('transform', `translate(${x} ${y})`); g.setAttribute('class', 'flag'); g.innerHTML = `<path d="M0 0V-52" stroke="#192c3a" stroke-width="4" stroke-linecap="round"/><path d="M2 -52L42 -43L2 -29Z" fill="${c}"/><text x="13" y="-37" font-size="17" font-weight="700" fill="#fff">${i + 1}</text>`; $('shore').append(g); };
  const ask = () => { $('s-ask').textContent = ASK[n][0]; $('s-no').textContent = `${n + 1} of ${ASK.length}`; $('s-after').hidden = true; $('s-pick').hidden = false; };
  picks.forEach((b) => b.addEventListener('click', () => {
    const [, k, why, kind] = ASK[n], mine = b.dataset.place; flag(k, n); if (mine === k) right += 1;
    $('s-say').textContent = `${mine === k ? 'So I think too.' : 'I would put it elsewhere.'} ${PLACES[k][0]}: ${kind}.`; $('s-why').textContent = why; $('s-pick').hidden = true; $('s-after').hidden = false; $('s-next').textContent = n + 1 < ASK.length ? 'Next question' : 'Look at the whole shore'; $('s-next').focus({ preventScroll: true });
  }));
  $('s-next').addEventListener('click', () => { n += 1; if (n < ASK.length) { ask(); return; } $('s-card').replaceChildren(el('h2', '', 'Your shore'), el('p', '', `We agreed on ${right} of ${ASK.length}. Where we did not, look at the word “never”. It always means: never with these rules, these traces, or from this place. Change the place and the water may turn into land.`)); });
  ask();
}(typeof self !== 'undefined' ? self : globalThis));
