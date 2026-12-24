/* The round table: seven big questions, nine sciences, one sentence each. The build reads QUESTIONS and SEATS; the page uses the rest. */
(function (root) {
  'use strict';
  // in the order in which they sit, so that natural and social sciences are neighbours
  const SEATS = [['maths', 'Mathematics'], ['philosophy', 'Philosophy'], ['physics', 'Physics'], ['sociology', 'Sociology'], ['statistics', 'Statistics'], ['politics', 'Politics'], ['computing', 'Computer science'], ['anthropology', 'Anthropology'], ['biology', 'Biology']];
  const QUESTIONS = [
    { id: 'truth', ask: 'What is true?', short: 'Truth', say: {
      maths: 'True and provable are not the same. No consistent rulebook that can do arithmetic proves every true sentence.',
      philosophy: 'First say what you are asking: what “true” means, or how we find out.',
      physics: 'Trust what stays the same when somebody else looks from somewhere else.',
      sociology: 'Ask who was believed, and why them.',
      statistics: 'Data never say “true”. They say how surprised you should be.',
      politics: 'Without a few shared facts, people cannot even disagree properly.',
      computing: 'Give me a claim and a way to check it. Checking can be much easier than finding.',
      anthropology: 'Other people have sorted the world differently, and found their way in it.',
      biology: 'Our senses were shaped to keep us alive, not to show us everything.' },
    need: 'Logic shows how far proof can reach. Measurement shows what survives a test. Social science asks who was heard before the test began. Leave one out, and you may be sure of something wrong.', tries: ['godel', 'rivals'], dig: [['How do we know that something is true?', 'We check it.'], ['How do we know that the check is good?', 'It worked before, and it agrees with other checks.'], ['Why trust what worked before?', 'Because trusting it has worked so far.']], ends: ['circle', 'We use experience to defend learning from experience. David Hume saw this circle in the 1700s, and nobody has fully left it since.'], open: 'Is there anything that stays true in every frame, or only in the frames we can imagine?' },
    { id: 'morals', ask: 'Where do right and wrong come from?', short: 'Right and wrong', say: {
      maths: 'If two will meet again often enough, being kind first can pay.',
      philosophy: 'From what is, alone, no “you should” follows.',
      physics: 'I can tell you what will fall. I cannot tell you what should.',
      sociology: 'We learn the rules long before we can ask for the reasons.',
      statistics: 'What most people do is a number. What they ought to do is not.',
      politics: 'When someone calls a rule natural, ask whom it serves.',
      computing: 'A machine follows a rule. Somebody had to choose the rule.',
      anthropology: 'Rules differ from place to place. Rules about hurting others turn up again and again.',
      biology: 'Pain is much older than people. Some animals even comfort one another.' },
    need: 'Morals are made by people, but that does not make them arbitrary. A bridge is made by people too, and it falls if it ignores the load. Perhaps pain is part of the load that morals must carry.', tries: ['trust', 'town'], dig: [['Why should I not hurt you?', 'Because it hurts me.'], ['Why should your pain count for me?', 'Because yours counts for you, and I am not so different.'], ['Why treat alike what is alike?', 'Try to argue about it without already doing it.']], ends: ['start', 'Here you stand on an axiom. You can accept it or refuse it. You cannot prove it from something deeper.'], open: 'If nobody could feel pain, would anything still be wrong?' },
    { id: 'death', ask: 'What does death do to the living?', short: 'Death', say: {
      maths: 'Give everybody the same risk each year. Nobody lives for ever, and yet no age is the last.',
      philosophy: 'Epicurus said that where death is, we are not. Then what is it that we fear?',
      physics: 'Life is something that flows. When the flow stops, everything slowly evens out.',
      sociology: 'How long you may expect to live depends on where, and to whom, you were born.',
      statistics: 'I can tell you how many. Never who.',
      politics: 'Clean water is a decision. It is also years of life.',
      computing: 'A copy can outlive its machine. Would you call that surviving?',
      anthropology: 'Almost everywhere, the living do something for their dead.',
      biology: 'Selection hardly sees what happens after most children are born. So bodies wear out, and nobody planned it.' },
    need: 'Biology can explain why a body ends. It cannot explain why we sing at a grave. A stone is not dead, because it never lived: death came into the world with life, and its meaning came with us.', tries: ['ageing', 'dialectic'], dig: [['Why do we fear death?', 'Because almost everything we care about needs a tomorrow.'], ['Would endless tomorrows help?', 'Then nothing would have to be done today.'], ['So does the end give life its value?', 'Perhaps a part of it. But nobody calls a life better because it was cut short.']], ends: ['start', 'Here you have to choose where to begin: is life good because it ends, or although it ends?'], open: 'Would we love in the same way if we had endless time?' },
    { id: 'nature', ask: 'Is it nature or culture?', short: 'Nature and culture', say: {
      maths: 'When two causes multiply, “which one did more?” has no answer.',
      philosophy: 'The word to doubt is “or”.',
      physics: 'Everything you do obeys my laws. They do not say what you will do.',
      sociology: 'What feels natural is often what we learned first.',
      statistics: 'A trait can run strongly in families and still change when the world changes.',
      politics: '“It is natural” has excused many injustices. To explain is not to allow.',
      computing: 'Some messages travel in genes, others in words. Words can cross the world in a day.',
      anthropology: 'I have looked for people without a culture. There are none.',
      biology: 'Where people kept cattle, many adults came to digest milk. The habit changed the genes.' },
    need: 'Culture is not paint on top of nature. It is part of the world that selects. Genes and habits change each other, at very different speeds, and it takes both kinds of science to see it.', tries: ['milk', 'dialectic'], dig: [['Why do you speak?', 'My genes gave me a throat, and a brain that learns.'], ['Why this language?', 'Because people around me spoke it.'], ['Why did people speak at all?', 'Probably because it helped those who could, and they had children.']], ends: ['circle', 'Genes made room for words, and words changed which genes did well. This circle has turned for a very long time.'], open: 'What would be left of you without everything you learned from others?' },
    { id: 'together', ask: 'Can many wills become one?', short: 'Deciding together', say: {
      maths: 'A majority can prefer A to B, B to C, and C to A, all at once.',
      philosophy: 'What everybody wants and what is good for everybody: are they the same?',
      physics: 'Countless small magnets can line up without a leader. Sometimes a crowd does too.',
      sociology: 'We listen most to those who already think nearly as we do.',
      statistics: 'Better to ask a thousand people well than a million badly.',
      politics: 'Before you count the votes, ask who wrote the question.',
      computing: 'Everyone follows a small rule, and the crowd does something that nobody chose.',
      anthropology: 'Some communities talk until nobody objects any more. It takes long, and it can hold.',
      biology: 'A swarm of bees picks its new home when enough scouts agree on one place.' },
    need: 'Mathematics shows that no way of counting is innocent. Politics and sociology show who gains by each of them. A fair decision needs the proof, and it needs the history.', tries: ['vote', 'opinions', 'town'], dig: [['Who should decide?', 'The majority.'], ['Who decided that the majority decides?', 'An earlier agreement.'], ['And who decided how to agree on that?', 'An agreement before it.']], ends: ['stairs', 'Every rule for deciding needs a rule before it. Somewhere people simply began, and others went along.'], open: 'Can a group want something that none of its members wants?' },
    { id: 'mind', ask: 'What is it like to be you?', short: 'Consciousness', say: {
      maths: 'A thing can contain a full description of itself without falling into an endless loop.',
      philosophy: 'There are two questions here: what it is to feel, and what it is to know that you feel.',
      physics: 'Suppose I followed every signal in your brain. Would I ever meet the colour red?',
      sociology: 'You learned to say “I” from other people.',
      statistics: 'I compare many people. For your own feeling there is only one witness.',
      politics: 'Who counts as someone has always been fought over.',
      computing: 'A short program can print its own code. Nobody thinks that it feels anything.',
      anthropology: 'Not everybody draws the border of the self where you draw it.',
      biology: 'An octopus learns and explores with a brain built very differently from yours.' },
    need: 'From outside we can measure what goes along with a feeling. From inside there is the feeling itself. No science at this table has yet shown how to get from one to the other.', tries: ['line', 'shadow', 'nerve'], dig: [['How do you know that you feel?', 'I notice it.'], ['Who notices?', 'I do.'], ['And who notices the one who notices?', 'I again, one step later.']], ends: ['stairs', 'Either the stairs end in a feeling that needs no witness, or they never end.'], open: 'Does a self begin with feeling, or with knowing that one feels?' },
    { id: 'society', ask: 'Can we know people the way we know planets?', short: 'Knowing society', say: {
      maths: 'If people react without sudden jumps, some forecast can come true even after everybody has read it.',
      philosophy: 'To explain an act from outside and to understand it from inside are two jobs.',
      physics: 'My planets never read my papers.',
      sociology: 'Give people a name, and they may grow into it, or fight it.',
      statistics: 'Two things that rise together are a clue, not a cause.',
      politics: 'Whoever names the groups has already begun to govern.',
      computing: 'I may guess what you will click. That does not mean I know why.',
      anthropology: 'Live there for a year before you explain it.',
      biology: 'We too study things with a history. No two cases are quite the same.' },
    need: 'A model makes an idea about society clear enough to be wrong. Social science reminds the model that its categories have a history, and that the people in it can read.', tries: ['forecast', 'opinions'], dig: [['Why do people follow a rule?', 'Because others follow it.'], ['Why do the others?', 'Because they expect the rest to do so.'], ['And if everybody stopped expecting it?', 'Then the rule would soon be gone. Money works like that too.']], ends: ['circle', 'A circle that holds itself up. It is made of nothing but expectations, and still you can lean on it.'], open: 'Can a theory of society stay true once society knows it?' },
  ];
  /* Ask “why?” long enough and you reach one of three places (the old trilemma of Agrippa) */
  const ENDS = { start: 'You have reached a starting point.', circle: 'You have reached a circle.', stairs: 'You have reached stairs without an end.' };
  const api = { SEATS, QUESTIONS, ENDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoTable = api;
  if (typeof document === 'undefined' || !document.getElementById('table')) return;

  const $ = (id) => document.getElementById(id), seats = [...document.querySelectorAll('.seat')], picks = [...document.querySelectorAll('.big-q')], parts = [...document.querySelectorAll('.q-part')]; let now = QUESTIONS[0];
  const speak = (key) => { const s = SEATS.find((x) => x[0] === key); $('voice').replaceChildren(Object.assign(document.createElement('b'), { textContent: s[1] }), Object.assign(document.createElement('span'), { textContent: now.say[key] })); seats.forEach((b) => { const me = b.dataset.seat === key; b.setAttribute('aria-pressed', me); if (me) b.classList.add('heard'); }); };
  const show = (q) => {
    now = q; $('q-now').textContent = q.ask; $('voice').replaceChildren(Object.assign(document.createElement('span'), { className: 'quiet', textContent: 'Whom do you ask first?' }));
    seats.forEach((b) => { b.classList.remove('heard'); b.setAttribute('aria-pressed', false); }); picks.forEach((a) => (a.id === q.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); parts.forEach((p) => { p.hidden = p.dataset.of !== q.id; });
  };
  const read = () => show(QUESTIONS.find((q) => q.id === location.hash.slice(1)) || QUESTIONS[0]);
  picks.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', '#' + a.id); read(); }));
  document.querySelectorAll('.dig').forEach((d) => { // one step further down with every click
    const steps = [...d.querySelectorAll('.step')], b = d.querySelector('button'), end = d.querySelector('.end'); let n = 0;
    b.addEventListener('click', () => { if (n < steps.length) { steps[n].hidden = false; n += 1; b.textContent = n < steps.length ? 'Deeper' : 'And the last level?'; return; } end.hidden = false; b.hidden = true; });
  });
  seats.forEach((b) => b.addEventListener('click', () => speak(b.dataset.seat)));
  addEventListener('hashchange', read); read();
}(typeof self !== 'undefined' ? self : globalThis));
