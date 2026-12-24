/* What visitors read about each model: the question, the three to five values worth changing, and which questions make sense.
 * Equations, units and sources are not repeated here; they live on the model cards (site/src/models/model-cards.js). */
(function (root) {
  'use strict';
  const GROUPS = { plants: ['Plants', 'green'], metabolism: ['Metabolism', 'ochre'], cells: ['Cells & genes', 'violet'], populations: ['Populations & evolution', 'red'], motion: ['Motion, control & pattern', 'blue'], maths: ['Shapes & numbers', 'blue'], soil: ['Soil', 'ochre'], paradise: ['Pure mathematics', 'violet'], limits: ['Limits', 'red'], society: ['Society', 'ochre'] };
  // Each lab has its own hand-written logo, site/assets/brand/labs/<key>.svg, made by tools/labs.py in chilperic.github.io.
  // A model has one subject (its group) and appears in every lab by method that it uses.
  const LABS = {
    plants: ['Plants', 'How a leaf, a flower and a whole plant spend light, water and time.'], metabolism: ['Metabolism', 'How enzymes make, pass on and hold back molecules.'], cells: ['Cells', 'How cells divide, grow, die and remember.'],
    populations: ['Evolution', 'How animals, people and genes spread, compete and disappear.'], motion: ['Motion', 'How things swing, fire, settle or never repeat.'], maths: ['Shapes', 'How a few rules and numbers make a landscape, a plane or a fern.'],
    soil: ['Soil', 'What water, heat, roots and bacteria do under your feet.'], paradise: ['Paradise', 'Pure mathematics, for the joy of it: infinity, and loops that cannot come off.'],
    limits: ['Limits', 'What can you know from inside? Shadows, rival stories, forecasts that people read, and a true sentence that no rule can reach.'],
    society: ['Society', 'How people decide, stop listening, trust one another, and change their own genes.'],
    ode: ['ODE', 'Ordinary differential equations: say how fast things change, and the lab works out what follows.'], agents: ['Agents', 'Give each one a simple rule and watch what the crowd does.'], optimization: ['Optimization', 'Look for the best choice, and see why a search can miss it.'],
    chance: ['Chance', 'Run the same rules again and get a different story.'], patterns: ['Patterns', 'How order appears in space without a plan.'], learning: ['Learning', 'Let a method learn from a table, and test it on rows it has not seen.'],
    numbers: ['Numbers', 'Paste a table and ask what it says.'], own: ['Model', 'Write your own equations.'],
  };
  const WAYS = { ode: null, agents: ['town', 'opinions', 'contacts', 'climb', 'families'], optimization: ['season', 'climb'], chance: ['birth-death', 'drift', 'families', 'fern', 'epidemic'], patterns: ['patterns', 'seeds', 'ball', 'town', 'fern'] };
  // q: allowed questions. main: [key, label, low, high, step]. scan: value changed first in "What if". out: quantities shown first.
  const all = ['time', 'settle', 'scan', 'matters', 'fit'], M = [
    { id: 'leaf', kind: 'leaf', group: 'plants', name: 'C₃ and C₄ leaves', ask: 'When does a C₄ leaf beat a C₃ leaf?', mine: 'leaf-model', intro: 'Three leaves with the same enzyme capacity share one sky. Heat, water and carbon are solved together.' },
    { id: 'leaf-energy', group: 'plants', name: 'A leaf in the sun', ask: 'How warm does a sunlit leaf get?', q: all, main: [['R', 'Sunlight absorbed', 100, 900, 10], ['Ta', 'Air temperature', 5, 45, 1], ['hc', 'Cooling by wind', 5, 60, 1], ['E', 'Water evaporated', 0, 0.012, 0.0005]], scan: 'E' },
    { id: 'stomata-vpd', group: 'plants', name: 'Stomata in dry air', ask: 'What does a slow leaf pay when the air dries?', q: ['time', 'scan', 'matters', 'fit'], main: [['tau', 'Response time of the pores', 60, 1800, 30], ['D2', 'Dryness after the step', 1, 5, 0.1], ['g1', 'Willingness to spend water', 1, 8, 0.1]], scan: 'tau', out: ['gs'] },
    { id: 'seeds', kind: 'seeds', group: 'plants', name: 'Seeds in a sunflower', ask: 'Why do sunflowers turn by 137.5°?', intro: 'Each new seed appears at a fixed angle from the last one and is pushed outward.' },
    { id: 'season', kind: 'season', group: 'plants', name: 'A plant’s one summer', ask: 'When should a plant stop growing and make seeds?', intro: 'The plant has one season. Each day its leaves can build more leaves, or seeds.' },
    { id: 'liver-lipids', group: 'metabolism', name: 'Fat in the liver', ask: 'What sets the level of fatty acids in the liver?', mine: 'fatty-acid', q: all, main: [['k1', 'Supply of acetyl-CoA', 0.2, 3, 0.05], ['V2', 'Speed of fatty-acid synthesis', 0.5, 6, 0.1], ['beta', 'Loss of fatty acids', 0.01, 0.5, 0.01], ['V4', 'Speed of fat storage', 0.2, 5, 0.1]], scan: 'k1' },
    { id: 'fatty-acid-synthesis', group: 'metabolism', name: 'Building fatty acids', ask: 'Which chain lengths does the enzyme release?', mine: 'fatty-acid', q: ['time', 'scan'], main: [['r14', 'Release at 14 carbons', 0.1, 4, 0.05], ['r16', 'Release at 16 carbons', 0.005, 0.15, 0.005], ['kb', 'Blocking by free CoA', 0, 0.2, 0.002]], scan: 'r14', slow: true },
    { id: 'glycolysis', group: 'metabolism', name: 'Sugar burning in waves', ask: 'Why does yeast burn sugar in pulses?', q: all, main: [['b', 'Sugar supply', 0.1, 1.2, 0.02], ['a', 'Speed of the enzyme on its own', 0.02, 0.2, 0.005]], scan: 'b', scanSpan: [0.1, 1.2], out: ['y', 'x'] },
    { id: 'mm-product', group: 'metabolism', name: 'An enzyme slowed by its product', ask: 'Why does a reaction run out of breath?', q: ['time', 'scan', 'matters', 'fit'], main: [['Vmax', 'Top speed', 0.1, 4, 0.05], ['Km', 'Substrate for half speed', 0.2, 10, 0.1], ['Ki', 'Product that blocks half', 0.1, 10, 0.1]], scan: 'Ki', out: ['Pr', 'S'] },
    { id: 'channel', group: 'metabolism', name: 'Hand-over between two enzymes', ask: 'Does passing a molecule directly save any?', q: ['time', 'scan', 'matters', 'fit'], main: [['f', 'Share handed over directly', 0, 1, 0.05], ['kl', 'Leak from the open pool', 0, 1, 0.02], ['V2', 'Speed of the second enzyme', 0.1, 3, 0.05]], scan: 'f' },
    { id: 'schlogl', group: 'metabolism', name: 'A chemical switch', ask: 'How can one reaction rest at two levels?', q: all, main: [['k4', 'Loss', 2.5, 4.5, 0.02], ['k1', 'Self-made gain', 2.5, 4.5, 0.02], ['k3', 'Steady supply', 0.2, 2, 0.02]], scan: 'k4', shift: 0.95, start: ['x', 0, 3, 0.05] },
    { id: 'tcell-generations', group: 'cells', name: 'T cells dividing', ask: 'How many T cells come from one hundred?', mine: 'tcell', q: ['time', 'scan', 'matters', 'fit'], main: [['d', 'Division rate', 0.01, 0.2, 0.005], ['a', 'Activation rate', 0.005, 0.2, 0.005], ['m', 'Death rate', 0, 0.1, 0.002]], scan: 'm' },
    { id: 'families', kind: 'families', group: 'cells', name: 'Family trees of cells', ask: 'When does a cell line die out by chance?', mine: 'tcell', intro: 'Every cell either divides or dies. The rule is the same for all; the families are not.' },
    { id: 'ball', kind: 'ball', group: 'cells', name: 'A ball of cells', ask: 'How big can a lump of cells grow without blood?', intro: 'Oxygen enters from outside and is used up on its way in.' },
    { id: 'toggle', group: 'cells', name: 'A genetic switch', ask: 'How can two genes remember a decision?', q: all, main: [['a1', 'Strength of gene U', 0.5, 10, 0.1], ['a2', 'Strength of gene V', 0.5, 10, 0.1], ['n', 'Steepness', 1, 4, 0.1]], scan: 'a1', start: ['u', 0, 5, 0.1] },
    { id: 'predator-prey', group: 'populations', name: 'Predator and prey', ask: 'Why do hunters and hunted rise and fall in turn?', q: all, main: [['K', 'Prey the land can feed', 5, 100, 1], ['a', 'Search rate of predators', 0.02, 0.6, 0.01], ['m', 'Death rate of predators', 0.1, 1.2, 0.02]], scan: 'K' },
    { id: 'epidemic', group: 'populations', name: 'An epidemic', ask: 'How high does an outbreak climb?', q: ['time', 'scan', 'chance', 'matters', 'fit'], main: [['b', 'Infections per person and day', 0.05, 1, 0.01], ['g', 'Recovery per day', 0.05, 0.5, 0.01]], scan: 'b', scanOut: 'R' },
    { id: 'birth-death', group: 'populations', name: 'A small population', ask: 'When does chance alone end a population?', first: 'chance', q: ['chance', 'time', 'settle', 'scan', 'matters', 'fit'], main: [['b', 'Births per head', 0.1, 2, 0.05], ['d', 'Deaths per head', 0.1, 2, 0.05], ['K', 'Room to grow', 20, 400, 10]], scan: 'd', start: ['n', 1, 50, 1] },
    { id: 'drift', kind: 'drift', group: 'populations', name: 'Selection against chance', ask: 'How often does a good gene get lost?', intro: 'A new gene variant starts in one copy. Selection pushes it up; chance pushes it anywhere.' },
    { id: 'contacts', kind: 'contacts', group: 'populations', name: 'Who meets whom', ask: 'Whom should you vaccinate first?', intro: 'A few people know many others; most know few.' },
    { id: 'town', kind: 'town', group: 'populations', name: 'Neighbours', ask: 'How does a town split when nobody wants it to?', intro: 'Blue and yellow households live side by side. Each stays put if enough neighbours are like itself.' },
    { id: 'ageing', kind: 'ageing', group: 'populations', name: 'Why bodies wear out', ask: 'Why do we grow old at all?', intro: 'Imagine bodies that never weaken. Accidents still happen, a few every year.' },
    { id: 'wild', kind: 'wild', group: 'populations', name: 'Boom and bust', ask: 'When does a simple population turn wild?', intro: 'Many animals leave many young. Many young leave too little food.' },
    { id: 'soak', kind: 'soak', group: 'soil', name: 'Rain on dry ground', ask: 'Where does the rain go?', intro: 'The same rain falls on sand, loam and clay.' },
    { id: 'warmth', kind: 'warmth', group: 'soil', name: 'Summer under the ground', ask: 'How deep does the summer reach?', intro: 'Heat needs time to travel down, and fades on the way.' },
    { id: 'pull', kind: 'pull', group: 'soil', name: 'Water on its way up', ask: 'How hard must a leaf pull to drink?', intro: 'A leaf pulls water out of the soil through thousands of thin pipes. Pull too hard, and air breaks in.' },
    { id: 'microbes', group: 'soil', name: 'Bacteria that live off each other', ask: 'Can one kind live on what another throws away?', q: all, main: [['D', 'Liquid replaced each hour', 0.02, 0.6, 0.01], ['p', 'Acetate thrown away per sugar', 0, 0.5, 0.01], ['Ki', 'Acetate that halves growth', 0.05, 5, 0.05], ['S0', 'Sugar in the fresh liquid', 0.2, 10, 0.1]], scan: 'D', out: ['X1', 'X2'] },
    { id: 'integral-feedback', group: 'motion', name: 'Keeping steady', ask: 'How does a body return to exactly the same value?', q: all, main: [['ki', 'Memory of past error', 0, 2, 0.05], ['kp', 'Reaction to present error', 0, 4, 0.1], ['w', 'Size of the disturbance', 0, 1, 0.05]], scan: 'ki', scanSpan: [0.02, 2] },
    { id: 'nerve', group: 'motion', name: 'A nerve cell fires', ask: 'Why does a small push do nothing and a larger one fire?', q: ['time', 'settle', 'scan', 'matters'], main: [['J', 'Current into the cell', 0, 1.5, 0.02], ['s', 'Speed of recovery', 0.02, 0.2, 0.005]], scan: 'J', start: ['V', -2, 2, 0.05] },
    { id: 'vanderpol', group: 'motion', name: 'Slow build-up, sudden release', ask: 'What makes a rhythm jerky?', q: ['time', 'settle', 'scan'], main: [['mu', 'Strength of the push', 0.1, 10, 0.1]], scan: 'mu', scanSpan: [0.1, 10] },
    { id: 'lorenz', group: 'motion', name: 'Weather in three equations', ask: 'Why can weather not be forecast far ahead?', q: ['time', 'settle', 'scan'], main: [['rho', 'Heating from below', 0, 40, 0.5], ['s', 'Prandtl number', 5, 15, 0.5]], scan: 'rho', plane: ['x', 'z'], out: ['x'] },
    { id: 'patterns', kind: 'patterns', group: 'motion', name: 'Spots and stripes', ask: 'How do two chemicals draw spots?', intro: 'One substance feeds the reaction, the other speeds up its own making and spreads more slowly.' },
    { id: 'robertson', group: 'motion', name: 'Fast and slow at once', ask: 'What happens when one step is a billion times faster?', q: ['time', 'scan'], main: [['k1', 'Slow step', 0.01, 0.2, 0.005]], scan: 'k1', out: ['A', 'C'] },
    { id: 'climb', kind: 'climb', group: 'maths', name: 'Forty climbers in fog', ask: 'Why do good searchers get stuck?', intro: 'Each climber feels only the ground nearby and never steps down.' },
    { id: 'matrix', kind: 'matrix', group: 'maths', name: 'Four numbers move a plane', ask: 'What does a matrix do?', intro: 'Four numbers move every point of the grid.' },
    { id: 'fern', kind: 'fern', group: 'maths', name: 'A fern from four rules', ask: 'How little does it take to draw a fern?', intro: 'One dot jumps again and again. Each jump follows one of four rules, picked by chance.' },
    { id: 'cantor', kind: 'cantor', group: 'paradise', name: 'Cantor’s dust', ask: 'What is left when you keep cutting out the middle?', intro: 'Take a line. Cut out the middle, then the middle of each piece, and never stop.' },
    { id: 'diagonal', kind: 'diagonal', group: 'paradise', name: 'More than endless', ask: 'Can you list every number?', intro: 'Here is a list of numbers between 0 and 1. Read down its diagonal and change every digit.' },
    { id: 'loops', kind: 'loops', group: 'paradise', name: 'Loops round posts', ask: 'When can a loop come off?', intro: 'A rubber band lies round two posts. It may bend and stretch, but never cross a post.' },
    { id: 'line', kind: 'line', group: 'limits', name: 'The creature on a line', ask: 'What can a creature on a line know about the plane?', intro: 'It lives on a line and has never heard of up and down. Now something from the plane passes through.' },
    { id: 'shadow', kind: 'shadow', group: 'limits', name: 'The shadow that remembers', ask: 'Can one number bring back a whole world?', intro: 'Three things move together. You can measure only one of them.' },
    { id: 'rivals', kind: 'rivals', group: 'limits', name: 'Two stories, one curve', ask: 'Which of two good models is right?', intro: 'Something grows. Two laws explain the points, and only one of them made them.' },
    { id: 'forecast', kind: 'forecast', group: 'limits', name: 'A forecast people read', ask: 'Can a forecast come true once everybody knows it?', intro: 'You announce how many people will come tonight. They read it, and then they decide.' },
    { id: 'godel', kind: 'godel', group: 'limits', name: 'What no machine can say', ask: 'Can one set of rules say everything true?', intro: 'This machine prints sentences about itself, and it never prints a false one. Give it a sentence.' },
    { id: 'vote', kind: 'vote', group: 'society', name: 'A vote that goes in circles', ask: 'Can a group want nothing clear when everybody in it does?', intro: 'A village has money for one thing: a park, a school or a road. Three groups of voters, each with its own order of wishes.' },
    { id: 'opinions', kind: 'opinions', group: 'society', name: 'Who still listens to whom', ask: 'When does talking bring people together?', intro: 'Ninety people talk. Each moves to the middle of the opinions that are not too far from their own.' },
    { id: 'trust', kind: 'trust', group: 'society', name: 'Kindness that pays', ask: 'When is it worth being kind first?', intro: 'Two people meet. Helping costs a little and gives the other more. Some always take. Others help first, and then answer in kind.' },
    { id: 'dialectic', kind: 'dialectic', group: 'society', name: 'Dialectic', ask: 'What happens when opposites act on each other?', intro: 'A thesis calls up its opposite. Do they make peace, does one win, or do they turn for ever? It depends on how they are tied together.' },
    { id: 'milk', kind: 'milk', group: 'society', name: 'A habit that changed the genes', ask: 'Can a way of life rewrite the genes?', intro: 'Few adult mammals can digest milk. Then some people began to keep cattle.' },
  ];
  // What each model cannot tell, however well it runs. Shown under the answer.
  const BLIND = {
    'leaf': 'whether real plants use their enzymes this way. All values are typical ones, none was fitted here.',
    'leaf-energy': 'what the pores do. The water loss is a number you set, not something the leaf decides.',
    'stomata-vpd': 'how the pores feel dry air. It only gives them a speed.',
    'seeds': 'how the plant finds this angle. It only shows why the angle is good.',
    'season': 'whether plants plan. It shows the best choice for someone who knows the odds.',
    'liver-lipids': 'how one person’s liver behaves. It has no hormones and no meals.',
    'fatty-acid-synthesis': 'what happens to the fatty acids after the enzyme lets go.',
    'glycolysis': 'why pulses would be good for yeast. It shows only that they can happen.',
    'mm-product': 'which of several mechanisms slows the enzyme. Different ones can draw the same curve.',
    'channel': 'whether two real enzymes touch each other. That needs an experiment.',
    'schlogl': 'which level a single small vessel will choose. For that you need chance.',
    'tcell-generations': 'why cells divide or die. It counts them, it does not know the signals.',
    'families': 'what makes sisters alike. Here every cell decides alone.',
    'ball': 'how a real tumour grows. Its cells do not move, change or meet immune cells.',
    'toggle': 'when noise flips the switch. Here every run is perfectly smooth.',
    'predator-prey': 'when a species dies out. The numbers can get tiny and still come back.',
    'epidemic': 'who meets whom. It mixes everybody with everybody.',
    'birth-death': 'why an animal dies. Every one has the same luck.',
    'drift': 'why a gene is good. You decide that before it starts.',
    'contacts': 'who your friends are. The network is made up.',
    'town': 'why real towns are divided. Money, law and history are missing.',
    'wild': 'whether wild numbers in nature come from this rule. Bad weather can look the same.',
    'soak': 'what cracks, worms and roots do to the rain.',
    'warmth': 'what happens in frost or under snow.',
    'pull': 'how a tree repairs its pipes, or whether it can.',
    'microbes': 'what happens when a third kind moves in.',
    'integral-feedback': 'which molecules do the job. Many circuits could follow the same equations.',
    'nerve': 'which channels open. Two simple equations stand in for all of them.',
    'vanderpol': 'whether a heartbeat works like this. It shares the rhythm, not the parts.',
    'lorenz': 'tomorrow’s weather. It is a sketch of moving air with three numbers.',
    'patterns': 'whether a leopard uses this recipe. Other mechanisms can draw the same spots.',
    'robertson': 'anything about one real reaction. It is a classic test for software like this.',
    'climb': 'whether the top it found is the highest. No climber can know from where it stands.',
    'matrix': 'what happens when things bend. It only knows straight lines.',
    'fern': 'how a fern grows. It copies the shape, not the plant.',
    'cantor': 'whether anything in nature is like this. Matter runs out of pieces.',
    'diagonal': 'whether another size of infinity lies between the counting numbers and these. The usual axioms of mathematics cannot decide it.',
    'loops': 'which loops can be moved into each other in space. There, every loop slips off a post.',
    'godel': 'whether you are such a machine.',
    'line': 'whether we are such creatures. It is a picture of a limit, not a proof that we have it.',
    'shadow': 'whether your own measurement is a good shadow. Real ones are noisy and short.',
    'rivals': 'whether a third law made the points. It compares only the stories it was given.',
    'vote': 'which wish is the right one, or who was not allowed to vote.',
    'opinions': 'why people hold an opinion. Money, power and good arguments are missing.',
    'trust': 'whether kindness is good. It shows only when it pays.',
    'dialectic': 'what the two sides mean, or which of them is right.',
    'milk': 'which genes and habits really met, or when. That takes bones, pots and DNA.',
    'ageing': 'what death means to someone who knows about it.',
    'forecast': 'how real people react to a forecast. That needs a study of people.',
  };
  M.forEach((m) => { m.blind = BLIND[m.id]; });
  const QUESTIONS = { time: 'What happens?', live: 'Watch it move', settle: 'Where does it settle?', scan: 'What if…?', chance: 'What does chance do?', matters: 'What matters most?', fit: 'Does it match my data?' };
  // these also have a moving picture (app/live-model.js), offered right after "What happens?"
  ['stomata-vpd', 'glycolysis', 'mm-product', 'channel', 'schlogl', 'tcell-generations', 'toggle', 'predator-prey', 'epidemic', 'nerve', 'vanderpol', 'lorenz'].forEach((id) => { const m = M.find((x) => x.id === id), i = m.q.indexOf('time') + 1; m.q = m.q.slice(0, i).concat('live', m.q.slice(i)); });
  WAYS.ode = M.filter((m) => !m.kind).map((m) => m.id); // every model that is a set of equations
  const inLab = (k) => (WAYS[k] ? WAYS[k].map((id) => M.find((m) => m.id === id)) : M.filter((m) => m.group === k));
  const api = { GROUPS, LABS, WAYS, inLab, MODELS: M, QUESTIONS, byId: (id) => M.find((m) => m.id === id) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoCatalog = api;
}(typeof self !== 'undefined' ? self : globalThis));
