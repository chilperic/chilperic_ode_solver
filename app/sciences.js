/* How the sciences contain one another, and one bridge between every two of them. */
(function (root) {
  'use strict';
  const T = root.FokoTable || require('./round-table.js');
  // from the widest circle to the smallest
  const NESTS = [
    { id: 'made', word: 'is made of', rings: ['Physics: matter', 'Biology: what is alive', 'Anthropology: people', 'Sociology: groups', 'Politics: who decides'], say: 'Every state is made of people, every person is alive, and everything alive is made of matter. So physics seems to hold them all. But the widest circle says the least about the smallest one. No law of motion explains an election.', out: 'Mathematics, statistics, computer science and philosophy are missing. What would a number be made of?' },
    { id: 'uses', word: 'borrows tools from', rings: ['The social sciences', 'Biology', 'Physics', 'Statistics, computer science', 'Logic, mathematics'], say: 'Each circle borrows tools from the circles inside it. Now the smallest circle serves them all, and mathematics seems to be the heart of everything.', out: 'But tools are not the whole work. Whoever wants to know how a village lives has to live there for a while.' },
    { id: 'asks', word: 'is studied by', rings: ['Philosophy: what is knowing?', 'Anthropology: seeing a world', 'Sociology: who is believed', 'Politics: what gets paid for', 'The natural sciences'], say: 'Science is something people do. So those who study people can study it too, and now physics sits in the middle, as one human activity among others.', out: 'This does not turn facts into opinions. People found out that the Earth goes round the Sun, and it went round before there were people.' },
  ];
  const B = {
    'maths philosophy': ['Logic', 'What follows from what, whatever the words mean?', 'godel'], 'maths physics': ['Symmetry', 'Emmy Noether showed it in 1918: if a law of motion stays the same under a smooth change, something is conserved.'],
    'maths sociology': ['Networks', 'Why do a few unlikely friendships make a large world small?', 'contacts'], 'maths statistics': ['Probability', 'How much can chance do all by itself?', 'birth-death'],
    'maths politics': ['Voting theory', 'With three or more choices, every way of adding up rankings breaks some simple rule of fairness.', 'vote'], 'maths computing': ['Computability', 'Some questions are perfectly clear, and still no program can answer them all.', 'godel'],
    'maths anthropology': ['Kinship', 'In 1949 the mathematician André Weil wrote the marriage rules of an Australian people as algebra.'], 'maths biology': ['Patterns', 'Can two substances that spread draw the spots on a fish?', 'patterns'],
    'philosophy physics': ['Time', 'Is the past as real as this moment?'], 'philosophy sociology': ['Made by people, true for all?', 'A fact is found by some people, in some place. How can it hold for everybody?'],
    'philosophy statistics': ['Learning from the past', 'The sun has risen every day so far. What exactly does that tell you about tomorrow?', 'rivals'], 'philosophy politics': ['Justice', 'Which rules would you choose if you did not know who you were going to be?', 'trust'],
    'philosophy computing': ['Thinking machines', 'If a machine answers as you do, does it think as you do?'], 'philosophy anthropology': ['Translation', 'Can every thought be said in every language?'],
    'philosophy biology': ['Life', 'Where does a thing end and a living being begin?'], 'physics sociology': ['Crowds', 'People who walk in two directions form lanes. Nobody planned them.', 'town'],
    'physics statistics': ['Heat', 'Nobody can follow every molecule. Why is the average enough?', 'birth-death'], 'physics politics': ['Climate', 'Physics says what warms the air. It cannot say who should pay.'],
    'physics computing': ['The price of forgetting', 'To erase one bit you must give off at least a tiny amount of heat. Rolf Landauer worked it out in 1961.'], 'physics anthropology': ['Old hearths', 'Carbon that slowly decays tells how long ago somebody sat by this fire.'],
    'physics biology': ['Nerves', 'How does a voltage become a heartbeat or a thought?', 'nerve'], 'sociology statistics': ['Surveys', 'You asked a thousand people. Who did not answer?'],
    'sociology politics': ['Public opinion', 'Do we vote as we think, or think as our friends vote?', 'opinions'], 'sociology computing': ['Artificial societies', 'Give a thousand little agents one simple wish. What city do they build?', 'town'],
    'sociology anthropology': ['Everyday life', 'One began in far-away villages, the other in its own cities. What do they see when they change places?'], 'sociology biology': ['Epidemics', 'A virus travels along friendships.', 'contacts'],
    'statistics politics': ['Counting people', 'The word “statistics” comes from “state”. Who is counted, and who is left out?'], 'statistics computing': ['Learning machines', 'When does a program learn, and when does it only remember?', 'data.html?q=predict'],
    'statistics anthropology': ['One village, all people?', 'How many ways of life must you know before you may say “human beings”?'], 'statistics biology': ['Heredity', 'How much of a difference runs in the family, and how much is luck?', 'drift'],
    'politics computing': ['Automatic decisions', 'A program decides who gets the loan. Who decided how it decides?'], 'politics anthropology': ['Living without a state', 'How do people keep the peace where there is no police?', 'trust'],
    'politics biology': ['Public health', 'A vaccine is biology. A vaccination campaign is politics.', 'epidemic'], 'computing anthropology': ['Languages', 'What is lost when a machine knows a hundred languages, and seven thousand are spoken?'],
    'computing biology': ['The text in the cell', 'DNA is written with four letters. Who reads it, and who decides when?', 'toggle'], 'anthropology biology': ['A habit in the genes', 'People kept cattle, and their genes changed. Who made whom?', 'milk'],
  };
  const bridge = (a, b) => B[a + ' ' + b] || B[b + ' ' + a];
  const api = { NESTS, B, bridge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoSciences = api;
  if (typeof document === 'undefined' || !document.getElementById('nest')) return;

  const $ = (id) => document.getElementById(id), el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x) n.textContent = x; return n; };
  const words = [...document.querySelectorAll('[data-nest]')], texts = [...document.querySelectorAll('#nest text')];
  const nest = (k) => { const n = NESTS.find((x) => x.id === k); texts.forEach((t, i) => { t.textContent = n.rings[i]; }); $('nest-say').textContent = n.say; $('nest-out').textContent = n.out; words.forEach((b) => (b.dataset.nest === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'))); };
  words.forEach((b) => b.addEventListener('click', () => nest(b.dataset.nest))); nest('made');

  const seats = [...document.querySelectorAll('.seat')], name = (k) => T.SEATS.find((s) => s[0] === k)[1], lines = [...document.querySelectorAll('.web line')]; let on = [];
  const draw = () => {
    seats.forEach((b) => b.setAttribute('aria-pressed', on.includes(b.dataset.seat)));
    lines.forEach((l) => { const [a, b] = l.dataset.of.split(' '), n = on.includes(a) + on.includes(b); l.setAttribute('class', n === 2 ? 'both' : n && on.length === 1 ? 'one' : ''); });
    const v = $('voice'); if (!on.length) { v.replaceChildren(el('span', 'quiet', 'Choose two sciences.')); return; } if (on.length === 1) { v.replaceChildren(el('b', '', name(on[0])), el('span', 'quiet', 'and …?')); return; }
    const [title, text, go] = bridge(...on); $('q-now').textContent = title; v.replaceChildren(el('b', '', on.map(name).join(' and ')), el('span', '', text)); if (go) { const a = el('a', 'try', 'Try it'); a.href = go.includes('.html') ? go : 'run.html?m=' + go; v.append(a); }
  };
  seats.forEach((b) => b.addEventListener('click', () => { const k = b.dataset.seat; on = on.length === 2 ? [k] : on.includes(k) ? [] : on.concat(k); if (on.length < 2) $('q-now').textContent = 'Between two chairs'; draw(); })); draw();
}(typeof self !== 'undefined' ? self : globalThis));
