/* FokoLab model cards: one model, many questions.
 * A card holds the model's states, parameters and equations with units and the status of every value
 * (constant, measured, fitted, borrowed, thesis, assumed). Every operation on ask.html (simulate, steady states,
 * sensitivity, Python export) reads a card; no operation keeps its own copy of the equations.
 * Equations use the math.js grammar: ^ for powers, exp/log/sqrt/abs/min/max, comparisons give 0 or 1.
 * signed: true marks cards whose states may be negative; otherwise every state is checked to stay ≥ 0.
 * Status "assumed" means an illustrative value chosen for the teaching range, not taken from data.
 */
(function (root) {
  'use strict';
  const P = (value, min, max, unit, status, note) => ({ value, min, max, unit, status, note: note || '' });
  /* fatty acid synthase: enzyme-bound chains C2…C18, one elongation per malonyl-CoA and two NADPH */
  const SYN = (() => {
    const T = 'thesis tables 5.4 and 5.7, rounded', B = (v, unit, note) => P(v, v / 5, v * 5, unit, 'thesis', (note ? note + '; ' : '') + T);
    const ec = [2, 4, 6, 8, 10, 12, 14, 16, 18].map((c) => 'EC' + c);
    const states = [['Ac', 'Acetyl-CoA', 107.96], ['M', 'Malonyl-CoA', 22.04], ['N', 'NADPH', 200], ['En', 'Free enzyme', 0.153]].concat(ec.map((id) => [id, 'Enzyme with a C' + id.slice(2) + ' chain', 0]),
      [['FA14', 'Free C14:0', 0], ['FA16', 'Free C16:0 (palmitate)', 0], ['FA18', 'Free C18:0', 0], ['CoA', 'Free CoA', 0], ['EnCoA', 'Enzyme blocked by CoA', 0]]).map(([id, name, y0]) => ({ id, name, unit: 'µM', y0 }));
    const params = { ki: B(0.043, 'µM⁻¹ s⁻¹', 'start of a chain'), ke: B(0.12, 'µM⁻² s⁻¹', 'elongation by two carbons'), kl: B(1.3e-6, 'µM⁻² s⁻¹', 'last elongation, C16 to C18'),
      r14: B(1.16, 's⁻¹', 'release of C14'), r16: B(0.03, 's⁻¹', 'release of C16'), r18: B(0.7, 's⁻¹', 'release of C18'), kb: B(0.041, 'µM⁻¹ s⁻¹', 'CoA binding'), ku: B(0.00026, 's⁻¹', 'CoA unbinding') };
    const v = (i) => (i === 7 ? 'kl' : 'ke') + '*' + ec[i] + '*M*N';           // chain i -> i + 1, i = 0…7
    const sum = ec.slice(0, 8).map((_, i) => v(i)).join(' + ');
    const bind = 'kb*En*CoA', free = 'ku*EnCoA', rel = { 6: 'r14*EC14', 7: 'r16*EC16', 8: 'r18*EC18' };
    const eqs = ['-ki*En*Ac', '-(' + sum + ')', '-2*(' + sum + ')', '-ki*En*Ac + r14*EC14 + r16*EC16 + r18*EC18 - ' + bind + ' + ' + free]
      .concat(ec.map((_, i) => (i === 0 ? 'ki*En*Ac' : v(i - 1)) + (i < 8 ? ' - ' + v(i) : '') + (rel[i] ? ' - ' + rel[i] : '')),
        ['r14*EC14', 'r16*EC16', 'r18*EC18', 'ki*En*Ac + ' + sum + ' - ' + bind + ' + ' + free, bind + ' - ' + free]);
    return { states, params, eqs };
  })();
  const CARDS = [
    {
      id: 'leaf-energy', subject: 'water', title: 'Leaf energy balance',
      question: 'How warm does a sunlit leaf get, and how fast does it settle, as transpiration cools it?',
      states: [{ id: 'T', name: 'Leaf temperature', unit: '°C', y0: 25 }],
      params: {
        R: P(500, 100, 900, 'W m⁻²', 'assumed', 'sunlight absorbed'),
        Ta: P(30, 10, 45, '°C', 'assumed', 'air temperature'),
        hc: P(25, 5, 60, 'W m⁻² K⁻¹', 'assumed', 'heat carried away by the air, both sides together; rises with wind, falls with leaf size'),
        E: P(0.004, 0, 0.012, 'mol m⁻² s⁻¹', 'assumed', 'transpiration rate, held fixed'),
        lam: P(44000, 44000, 44000, 'J mol⁻¹', 'constant', 'latent heat of vaporisation of water near 25 °C'),
        eps: P(0.96, 0.9, 1, '–', 'assumed', 'leaf emissivity'),
        sigma: P(5.670374419e-8, 5.670374419e-8, 5.670374419e-8, 'W m⁻² K⁻⁴', 'constant', 'Stefan–Boltzmann constant'),
        Cl: P(1250, 300, 3000, 'J m⁻² K⁻¹', 'assumed', 'leaf heat capacity per area; about 0.3 mm of water'),
      },
      eqs: ['(R - hc*(T - Ta) - 2*eps*sigma*((T + 273.15)^4 - (Ta + 273.15)^4) - lam*E) / Cl'],
      t1: 600, timeUnit: 's', outputs: ['T'],
      checks: ['At steady state the sunlight absorbed equals the heat given to the air, the heat radiated by both sides and the heat used by evaporation.', 'With E = 0 the leaf must end warmer than with E > 0.'],
      sources: 'Energy-balance form as in Campbell & Norman (1998), An Introduction to Environmental Biophysics. Both sides exchange heat radiation with surroundings at air temperature; a clear sky is colder and would cool the leaf more. Constants are physical; the other values are illustrative.',
    },
    {
      id: 'stomata-vpd', subject: 'water', title: 'Stomata after a dry-air step',
      question: 'When the air dries suddenly, how much water does a slow stomatal response cost before the leaf adjusts?',
      states: [
        { id: 'gs', name: 'Stomatal conductance to water', unit: 'mol m⁻² s⁻¹', y0: 0.3 },
        { id: 'W', name: 'Water transpired since t = 0', unit: 'mol m⁻²', y0: 0 },
        { id: 'Cg', name: 'Carbon fixed since t = 0', unit: 'mmol m⁻²', y0: 0 },
      ],
      params: {
        g0: P(0.01, 0, 0.05, 'mol m⁻² s⁻¹', 'assumed', 'residual conductance'),
        g1: P(4, 1, 8, 'kPa^0.5', 'assumed', 'Medlyn slope; higher in wetter-adapted plants'),
        Amax: P(20, 5, 40, 'µmol m⁻² s⁻¹', 'assumed', 'assimilation when conductance does not limit'),
        gh: P(0.15, 0.05, 0.5, 'mol m⁻² s⁻¹', 'assumed', 'conductance that gives half of Amax'),
        Ca: P(420, 300, 800, 'µmol mol⁻¹', 'measured', 'present-day atmospheric CO₂, rounded'),
        D1: P(1, 0.3, 2, 'kPa', 'assumed', 'vapour-pressure deficit before the step'),
        D2: P(3, 1, 5, 'kPa', 'assumed', 'vapour-pressure deficit after the step'),
        tstep: P(600, 0, 3000, 's', 'assumed', 'time of the step'),
        tau: P(600, 60, 1800, 's', 'assumed', 'stomatal response time constant; minutes in many species'),
        Pa: P(101.3, 80, 105, 'kPa', 'assumed', 'air pressure'),
      },
      // D(t) = D1 + (D2 - D1)·[t > tstep]; A follows conductance through a saturating supply curve
      eqs: [
        '(g0 + 1.6*(1 + g1/sqrt(D1 + (D2 - D1)*(t > tstep))) * Amax*gs/(gs + gh) / Ca - gs) / tau',
        'gs * (D1 + (D2 - D1)*(t > tstep)) / Pa',
        'Amax*gs/(gs + gh) / 1000',
      ],
      t1: 3600, timeUnit: 's', outputs: ['gs', 'W', 'Cg'],
      checks: ['Before the step the run should sit near the Medlyn optimum for D1 if it starts there.', 'Water-use efficiency Cg/W falls while conductance lags behind the new optimum.'],
      sources: 'Steady target follows the optimal stomatal model of Medlyn et al. (2011, Global Change Biology 17:2134); the first-order lag and the supply curve are simplifications for teaching.',
    },
    {
      id: 'mm-product', subject: 'metabolism', title: 'Enzyme reaction with product inhibition',
      question: 'How much does a product that inhibits its own enzyme slow the conversion of a substrate pool?',
      states: [{ id: 'S', name: 'Substrate', unit: 'mM', y0: 10 }, { id: 'Pr', name: 'Product', unit: 'mM', y0: 0 }],
      params: {
        Vmax: P(1, 0.1, 5, 'mM min⁻¹', 'assumed', 'maximal rate'),
        Km: P(2, 0.1, 10, 'mM', 'assumed', 'Michaelis constant'),
        Ki: P(1, 0.05, 50, 'mM', 'assumed', 'competitive inhibition constant of the product'),
      },
      eqs: ['-Vmax*S/(Km*(1 + Pr/Ki) + S)', 'Vmax*S/(Km*(1 + Pr/Ki) + S)'],
      t1: 60, timeUnit: 'min', outputs: ['S', 'Pr'], conserved: [1, 1],
      checks: ['S + Pr is conserved: drift is reported.', 'As Ki grows the run approaches plain Michaelis–Menten kinetics.'],
      sources: 'Michaelis–Menten rate law with competitive product inhibition; values illustrative.',
    },
    {
      id: 'schlogl', subject: 'metabolism', title: 'Bistable autocatalysis (Schlögl)',
      question: 'Can one chemical system hold two stable states, and which starting points end in each?',
      states: [{ id: 'x', name: 'Autocatalyst concentration', unit: 'a.u.', y0: 0.9 }],
      params: {
        k1: P(3.5, 2.5, 4.5, 'a.u.', 'assumed', 'autocatalytic production (x² term)'),
        k2: P(1, 1, 1, 'a.u.', 'assumed', 'cubic removal'),
        k3: P(1, 0.6, 1.4, 'a.u.', 'assumed', 'constant supply'),
        k4: P(3.5, 2.5, 4.5, 'a.u.', 'assumed', 'linear decay'),
      },
      eqs: ['k1*x^2 - k2*x^3 + k3 - k4*x'],
      t1: 20, timeUnit: 'a.u.', outputs: ['x'],
      checks: ['At the default values the steady states are exactly 0.5, 1 and 2: the right side factors as −(x − 0.5)(x − 1)(x − 2).', 'The middle state is unstable; the outer two are stable.'],
      sources: 'Schlögl (1972) second model, in a dimensionless form with known roots.',
    },
    {
      id: 'channel', subject: 'metabolism', title: 'Two enzymes with substrate channelling',
      question: 'How much intermediate escapes to the bulk when part of it is passed directly between enzymes?',
      states: [
        { id: 'A', name: 'Substrate', unit: 'mM', y0: 5 }, { id: 'I', name: 'Free intermediate', unit: 'mM', y0: 0 },
        { id: 'Pr', name: 'Product', unit: 'mM', y0: 0 }, { id: 'L', name: 'Intermediate lost to the bulk', unit: 'mM', y0: 0 },
      ],
      params: {
        V1: P(1, 0.2, 3, 'mM min⁻¹', 'assumed', 'first enzyme'), K1: P(1, 0.1, 5, 'mM', 'assumed', ''),
        V2: P(0.8, 0.2, 3, 'mM min⁻¹', 'assumed', 'second enzyme'), K2: P(0.5, 0.05, 5, 'mM', 'assumed', ''),
        f: P(0.5, 0, 1, '–', 'assumed', 'fraction of intermediate handed over directly'),
        kl: P(0.2, 0, 1, 'min⁻¹', 'assumed', 'loss of free intermediate to competing reactions'),
      },
      eqs: ['-V1*A/(K1 + A)', '(1 - f)*V1*A/(K1 + A) - V2*I/(K2 + I) - kl*I', 'f*V1*A/(K1 + A) + V2*I/(K2 + I)', 'kl*I'],
      t1: 60, timeUnit: 'min', outputs: ['Pr', 'L', 'I'], conserved: [1, 1, 1, 1],
      checks: ['A + I + Pr + L is conserved: drift is reported.', 'With f = 1 nothing is lost; with kl = 0 channelling only changes timing.'],
      sources: 'A minimal channelling scheme for teaching, not a model of a specific enzyme pair.',
    },
    {
      id: 'integral-feedback', subject: 'control', title: 'Homeostasis by integral feedback',
      question: 'Why does integral feedback return a regulated quantity exactly to its set point after a lasting disturbance, while proportional feedback does not?',
      states: [{ id: 'x', name: 'Regulated quantity', unit: 'a.u.', y0: 1 }, { id: 'z', name: 'Controller memory (integral)', unit: 'a.u.', y0: 0.5 }],
      params: {
        r: P(1, 0.5, 2, 'a.u.', 'assumed', 'set point'),
        d: P(0.5, 0.1, 2, 'time⁻¹', 'assumed', 'first-order loss'),
        kp: P(1, 0, 5, '–', 'assumed', 'proportional gain'),
        ki: P(0.5, 0, 3, 'time⁻¹', 'assumed', 'integral gain; 0 leaves proportional control only'),
        w: P(0.4, 0, 1, 'a.u. time⁻¹', 'assumed', 'size of the lasting disturbance'),
        tw: P(10, 0, 30, 'time', 'assumed', 'when the disturbance starts'),
      },
      eqs: ['max(0, kp*(r - x) + z) - d*x - w*(t > tw)', 'ki*(r - x)'],
      t1: 60, timeUnit: 'time', outputs: ['x', 'z'],
      checks: ['With ki > 0, x returns to r after the disturbance (as long as the actuator max(0, ·) does not saturate).', 'With ki = 0 the error persists and grows with w.'],
      sources: 'Textbook integral control (robust perfect adaptation; e.g. Yi et al. 2000, PNAS 97:4649, for the biological case).',
    },
    {
      id: 'predator-prey', subject: 'populations', title: 'Predator and prey', method: 'rosenbrock',
      question: 'Why do hunters and hunted rise and fall in turn?',
      states: [{ id: 'x', name: 'Prey', unit: 'per area', y0: 10 }, { id: 'y', name: 'Predators', unit: 'per area', y0: 2 }],
      params: {
        r: P(0.8, 0.1, 2, 'per year', 'assumed', 'growth rate of the prey when rare'), K: P(40, 5, 100, 'per area', 'assumed', 'number of prey the land can feed'),
        a: P(0.2, 0.02, 0.6, 'area per year', 'assumed', 'search rate of a predator'), h: P(0.3, 0.02, 1, 'year', 'assumed', 'time to handle one prey'),
        e: P(0.5, 0.1, 1, '–', 'assumed', 'new predators per prey eaten'), m: P(0.4, 0.1, 1.2, 'per year', 'assumed', 'death rate of predators'),
      },
      eqs: ['r*x*(1 - x/K) - a*x*y/(1 + a*h*x)', 'e*a*x*y/(1 + a*h*x) - m*y'],
      t1: 100, timeUnit: 'years', outputs: ['x', 'y'],
      checks: ['Neither population may become negative.'],
      sources: 'Rosenzweig–MacArthur model: logistic prey with a saturating (Holling type II) predator. Values are illustrative.',
    },
    {
      id: 'microbes', subject: 'soil', title: 'Bacteria that live off each other', method: 'rosenbrock',
      question: 'Can one kind of bacteria live on what another throws away?',
      states: [{ id: 'S', name: 'Sugar', unit: 'g/L', y0: 2 }, { id: 'A', name: 'Acetate', unit: 'g/L', y0: 0 }, { id: 'X1', name: 'Sugar eaters', unit: 'g/L', y0: 0.02 }, { id: 'X2', name: 'Acetate eaters', unit: 'g/L', y0: 0.02 }],
      params: {
        D: P(0.2, 0.02, 0.8, 'per hour', 'assumed', 'share of the liquid replaced each hour'), S0: P(2, 0.2, 10, 'g/L', 'assumed', 'sugar in the fresh liquid'),
        m1: P(0.7, 0.2, 1.2, 'per hour', 'assumed', 'fastest growth of the sugar eaters'), K1: P(0.05, 0.005, 0.5, 'g/L', 'assumed', 'sugar for half that growth'),
        Y1: P(0.4, 0.1, 0.6, 'g/g', 'assumed', 'new sugar eaters per sugar'), p: P(0.25, 0, 0.5, 'g/g', 'assumed', 'acetate thrown away per sugar'),
        Ki: P(0.3, 0.05, 5, 'g/L', 'assumed', 'acetate that halves the growth of the sugar eaters'),
        m2: P(0.4, 0.05, 1, 'per hour', 'assumed', 'fastest growth of the acetate eaters'), K2: P(0.05, 0.005, 0.5, 'g/L', 'assumed', 'acetate for half that growth'), Y2: P(0.3, 0.1, 0.5, 'g/g', 'assumed', 'new acetate eaters per acetate'),
      },
      eqs: ['D*(S0 - S) - m1*S/(K1 + S)*Ki/(Ki + A)*X1/Y1', '-D*A + p*m1*S/(K1 + S)*Ki/(Ki + A)*X1/Y1 - m2*A/(K2 + A)*X2/Y2', '(m1*S/(K1 + S)*Ki/(Ki + A) - D)*X1', '(m2*A/(K2 + A) - D)*X2'],
      t1: 120, timeUnit: 'hours', outputs: ['X1', 'X2'],
      checks: ['No amount may become negative.'],
      sources: 'Growth after Monod in a vessel with steady inflow and outflow. Cross-feeding on acetate was found in evolving Escherichia coli by Rosenzweig, Sharp, Treves and Adams (1994), Genetics 137, 903. Values are illustrative; real soil is patchy and far richer.',
    },
    {
      id: 'epidemic', subject: 'populations', title: 'An epidemic',
      question: 'How high does an outbreak climb, and who never gets ill?',
      states: [{ id: 'S', name: 'Susceptible', unit: 'people', y0: 990 }, { id: 'I', name: 'Infected', unit: 'people', y0: 10 }, { id: 'R', name: 'Recovered', unit: 'people', y0: 0 }],
      params: { b: P(0.4, 0.05, 1, 'per day', 'assumed', 'transmission rate: contacts per day that would infect'), g: P(0.15, 0.05, 0.5, 'per day', 'assumed', 'recovery rate; 1/g is the mean illness in days') },
      eqs: ['-b*S*I/(S + I + R)', 'b*S*I/(S + I + R) - g*I', 'g*I'],
      reactions: [{ rate: 'b*S*I/(S + I + R)', change: [-1, 1, 0], name: 'infection' }, { rate: 'g*I', change: [0, -1, 1], name: 'recovery' }],
      t1: 120, timeUnit: 'days', outputs: ['I', 'S', 'R'], conserved: [1, 1, 1],
      checks: ['The number of people stays constant.'],
      sources: 'Kermack–McKendrick SIR model with frequency-dependent transmission. Values are illustrative and describe no particular disease.',
    },
    {
      id: 'birth-death', subject: 'populations', title: 'A small population',
      question: 'When does chance alone end a population that should grow?',
      states: [{ id: 'n', name: 'Individuals', unit: 'count', y0: 5 }],
      params: { b: P(1, 0.1, 2, 'per year', 'assumed', 'births per individual when rare'), d: P(0.8, 0.1, 2, 'per year', 'assumed', 'deaths per individual'), K: P(100, 20, 400, 'count', 'assumed', 'size at which births would stop') },
      eqs: ['b*n*max(0, 1 - n/K) - d*n'],
      reactions: [{ rate: 'b*n*max(0, 1 - n/K)', change: [1], name: 'birth' }, { rate: 'd*n', change: [-1], name: 'death' }],
      t1: 60, timeUnit: 'years', outputs: ['n'],
      checks: ['The number never becomes negative.'],
      sources: 'Birth–death process with crowding in the birth rate; standard teaching model. Values are illustrative.',
    },
    {
      id: 'toggle', subject: 'cells', title: 'A genetic switch',
      question: 'How can two genes remember a decision?',
      states: [{ id: 'u', name: 'Protein U', unit: 'a.u.', y0: 1.2 }, { id: 'v', name: 'Protein V', unit: 'a.u.', y0: 1 }],
      params: { a1: P(4, 0.5, 10, 'a.u.', 'assumed', 'strongest production of U'), a2: P(4, 0.5, 10, 'a.u.', 'assumed', 'strongest production of V'), n: P(2, 1, 4, '–', 'assumed', 'steepness of the mutual blocking') },
      eqs: ['a1/(1 + v^n) - u', 'a2/(1 + u^n) - v'],
      t1: 30, timeUnit: 'a.u.', outputs: ['u', 'v'],
      checks: ['Both proteins stay non-negative.'],
      sources: 'Dimensionless toggle switch after Gardner, Cantor & Collins (2000), Nature 403, 339. Values are illustrative.',
    },
    {
      id: 'nerve', subject: 'dynamics', title: 'A nerve cell fires', signed: true,
      question: 'Why does a small push do nothing and a slightly larger one fire a pulse?',
      states: [{ id: 'V', name: 'Voltage', unit: 'a.u.', y0: -1.2 }, { id: 'w', name: 'Recovery', unit: 'a.u.', y0: -0.62 }],
      params: { J: P(0.2, 0, 1.5, 'a.u.', 'assumed', 'steady current into the cell'), a: P(0.7, 0.4, 1, '–', 'assumed', 'shape constant'), b: P(0.8, 0.4, 1, '–', 'assumed', 'shape constant'), s: P(0.08, 0.02, 0.2, '–', 'assumed', 'speed of recovery relative to voltage') },
      eqs: ['V - V^3/3 - w + J', 's*(V + a - b*w)'],
      t1: 200, timeUnit: 'a.u.', outputs: ['V', 'w'],
      checks: ['The path stays bounded.'],
      sources: 'FitzHugh–Nagumo equations, FitzHugh (1961), Biophysical Journal 1, 445, with the usual textbook constants.',
    },
    {
      id: 'lorenz', subject: 'dynamics', title: 'Weather in three equations', signed: true, sensitivityOff: true,
      question: 'Why can a simple, rule-bound system not be forecast far ahead?',
      states: [{ id: 'x', name: 'Turning speed', unit: 'a.u.', y0: 1 }, { id: 'y', name: 'Temperature difference', unit: 'a.u.', y0: 1 }, { id: 'z', name: 'Layering', unit: 'a.u.', y0: 1 }],
      params: { s: P(10, 5, 15, '–', 'assumed', 'Prandtl number'), rho: P(28, 0, 40, '–', 'assumed', 'heating from below'), be: P(2.6666667, 1, 4, '–', 'assumed', 'shape of the rolls') },
      eqs: ['s*(y - x)', 'x*(rho - z) - y', 'x*y - be*z'],
      t1: 40, timeUnit: 'a.u.', outputs: ['x', 'y', 'z'],
      checks: ['The path stays bounded.'],
      sources: 'Lorenz (1963), Journal of the Atmospheric Sciences 20, 130. After about t = 20 the exact path depends on the tolerance; its shape does not.',
    },
    {
      id: 'robertson', subject: 'dynamics', title: 'Robertson stiff chemistry',
      question: 'What makes a model stiff, and why does an explicit solver crawl on it?',
      states: [{ id: 'A', name: 'A', unit: '–', y0: 1 }, { id: 'B', name: 'B', unit: '–', y0: 0 }, { id: 'C', name: 'C', unit: '–', y0: 0 }],
      params: {
        k1: P(0.04, 0.01, 0.2, '–', 'borrowed', 'Robertson (1966)'),
        k2: P(3e7, 1e6, 5e7, '–', 'borrowed', 'B + B → C + B'),
        k3: P(1e4, 1e3, 5e4, '–', 'borrowed', 'B + C → A + C'),
      },
      eqs: ['-k1*A + k3*B*C', 'k1*A - k2*B^2 - k3*B*C', 'k2*B^2'],
      t1: 40, timeUnit: '–', outputs: ['A', 'B', 'C'], conserved: [1, 1, 1], method: 'auto',
      checks: ['A + B + C = 1 throughout.', 'Auto switches to the Rosenbrock solver once fast modes appear.'],
      sources: 'Robertson (1966); the standard stiff test problem (Hairer & Wanner, Solving ODEs II).',
    },
    {
      id: 'vanderpol', subject: 'dynamics', title: 'Van der Pol relaxation oscillator',
      question: 'How does an oscillator change as its nonlinearity grows from smooth waves to sudden jumps?',
      states: [{ id: 'x', name: 'x', unit: '–', y0: 2 }, { id: 'v', name: 'v', unit: '–', y0: 0 }],
      params: { mu: P(5, 0.1, 1000, '–', 'assumed', 'nonlinearity; large values make the model stiff') },
      eqs: ['v', 'mu*(1 - x^2)*v - x'],
      t1: 40, timeUnit: '–', outputs: ['x', 'v'], method: 'auto', signed: true,
      checks: ['The origin is the only steady state and is unstable for mu > 0.'],
      sources: 'van der Pol (1926).',
    },
  ];
  /* ── models from my own research: equations and reported values as in the theses named in each card;
        the older laboratories (lipids, T cells) hold the same equations, and tests/ask-cards.mjs compares them ── */
  const CH4 = 'thesis table 4.1, illustrative';
  CARDS.unshift(
    {
      id: 'liver-lipids', subject: 'research', title: 'Liver fatty-acid metabolism, four pools',
      question: 'How do making, burning and storing fat settle against each other in a liver cell?',
      lab: 'lipids/index.html', project: 'research/fatty-acid-metabolism.html',
      states: [
        { id: 'Ac', name: 'Acetyl-CoA', unit: 'a.u.', y0: 1 }, { id: 'M', name: 'Malonyl-CoA', unit: 'a.u.', y0: 1 },
        { id: 'F', name: 'Fatty acids', unit: 'a.u.', y0: 1 }, { id: 'G', name: 'Triglycerides', unit: 'a.u.', y0: 1 },
      ],
      params: {
        k1: P(1, 0, 3, 'a.u.', 'assumed', 'supply of acetyl-CoA; ' + CH4), k2: P(0.1, 0, 1, 'a.u.', 'assumed', 'supply of fatty acids'), k3: P(0.05, 0, 1, 'a.u.', 'assumed', 'supply of triglycerides'),
        alpha: P(0.1, 0.01, 1, 'time⁻¹', 'assumed', 'loss of acetyl-CoA'), beta: P(0.05, 0.01, 1, 'time⁻¹', 'assumed', 'loss of fatty acids'), gamma: P(0.05, 0.01, 1, 'time⁻¹', 'assumed', 'loss of triglycerides'),
        V1: P(2, 0.2, 6, 'a.u.', 'assumed', 'acetyl-CoA to malonyl-CoA'), V2: P(3, 0.2, 6, 'a.u.', 'assumed', 'fatty-acid synthesis'), V3: P(1, 0.1, 4, 'a.u.', 'assumed', 'storage as triglyceride'),
        V4: P(2, 0.1, 6, 'a.u.', 'assumed', 'oxidation back to acetyl-CoA'), V5: P(1, 0.1, 4, 'a.u.', 'assumed', 'release from triglyceride'),
        K1: P(1, 0.1, 5, 'a.u.', 'assumed', ''), K2: P(1, 0.1, 5, 'a.u.', 'assumed', ''), K3: P(1, 0.1, 5, 'a.u.', 'assumed', ''), K4: P(1, 0.1, 5, 'a.u.', 'assumed', ''), K5: P(1, 0.1, 5, 'a.u.', 'assumed', ''),
        q1: P(1, 0, 5, 'a.u.⁻¹', 'assumed', 'fatty acids slow the first step'), q4: P(1, 0, 5, 'a.u.⁻¹', 'assumed', 'malonyl-CoA slows oxidation'),
      },
      eqs: [
        'k1 - V1*Ac/((K1 + Ac)*(1 + q1*F)) + V4*F/((K4 + F)*(1 + q4*M)) - alpha*Ac',
        'V1*Ac/((K1 + Ac)*(1 + q1*F)) - V2*M/(K2 + M)',
        'k2 + V2*M/(K2 + M) - V3*F/(K3 + F) - V4*F/((K4 + F)*(1 + q4*M)) + V5*G/(K5 + G) - beta*F',
        'k3 + V3*F/(K3 + F) - V5*G/(K5 + G) - gamma*G',
      ],
      t1: 200, timeUnit: 'a.u.', outputs: ['F', 'M', 'G'],
      checks: ['At steady state total supply k1 + k2 + k3 equals total loss alpha·Ac + beta·F + gamma·G.', 'Raising q4 makes malonyl-CoA a stronger brake on fat burning.'],
      sources: 'Foko Kuate, PhD thesis (Heinrich Heine University Düsseldorf), chapter 4, equations 4.1.5–4.1.8. The values are illustrative, so read the behaviour, not the numbers.',
    },
    {
      id: 'fatty-acid-synthesis', subject: 'research', title: 'Fatty-acid synthesis step by step',
      question: 'Which chain lengths does fatty acid synthase release, and how does free CoA slow it down?',
      lab: 'lipids/index.html', project: 'research/fatty-acid-metabolism.html',
      states: SYN.states, params: SYN.params, eqs: SYN.eqs, t1: 5400, timeUnit: 's', outputs: ['FA16', 'FA14', 'FA18'], steadyOff: true, sensitivityOff: true, // 18 states and 180 runs would block the page for minutes
      conserved: [0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1],
      checks: ['Enzyme in all its forms is conserved: drift is reported.', 'With kb = 0 free CoA no longer binds the enzyme and synthesis runs longer at full speed.'],
      sources: 'Foko Kuate, PhD thesis (Heinrich Heine University Düsseldorf), chapter 5, equations 5.1.3–5.1.28; values rounded from tables 5.4 and 5.7.',
    },
    {
      id: 'glycolysis', subject: 'metabolism', title: 'Sugar burning in waves',
      question: 'Why does yeast fed evenly with sugar burn it in pulses?',
      states: [{ id: 'x', name: 'Split product (ADP)', unit: 'a.u.', y0: 0.4 }, { id: 'y', name: 'Sugar waiting (F6P)', unit: 'a.u.', y0: 1 }],
      params: { b: P(0.6, 0.1, 1.2, 'a.u.', 'assumed', 'sugar supply'), a: P(0.08, 0.02, 0.2, 'a.u.', 'assumed', 'speed of the enzyme without its product') },
      eqs: ['-x + a*y + x^2*y', 'b - a*y - x^2*y'],
      t1: 60, timeUnit: 'a.u.', outputs: ['y', 'x'],
      checks: ['The only resting point is x = b, y = b/(a + b²).'],
      sources: 'Sel’kov (1968), European Journal of Biochemistry 4, 79, in its dimensionless form. One enzyme, phosphofructokinase, is switched on by its own product. Real glycolysis has about ten steps; amounts and time have no units here.',
    },
    {
      id: 'tcell-generations', subject: 'research', title: 'T cells dividing, generation by generation',
      question: 'How many cells sit in each generation after activation, and when does death overtake division?',
      lab: 'tcells/index.html', project: 'research/tcell-proliferation.html',
      states: [0, 1, 2, 3].flatMap((g) => [{ id: 'Q' + g, name: 'Resting cells, generation ' + g, unit: 'cells', y0: g ? 0 : 100 }, { id: 'D' + g, name: 'Activated cells, generation ' + g, unit: 'cells', y0: 0 }]),
      params: {
        a: P(0.05, 0.005, 0.3, 'h⁻¹', 'assumed', 'activation rate'), d: P(0.08, 0.005, 0.3, 'h⁻¹', 'assumed', 'division rate of activated cells'), m: P(0.02, 0, 0.2, 'h⁻¹', 'assumed', 'death rate of activated cells'),
      },
      eqs: [0, 1, 2, 3].flatMap((g) => [(g ? '2*d*D' + (g - 1) + ' - ' : '-') + 'a*Q' + g, 'a*Q' + g + ' - ' + (g < 3 ? '(d + m)' : 'm') + '*D' + g]),
      t1: 120, timeUnit: 'h', outputs: ['D3', 'Q3', 'D2'],
      checks: ['Without death and with all cells followed, every founder leaves 2³ = 8 cells in generation 3.', 'These are mean numbers; the T-cell laboratory adds the random spread between experiments.'],
      sources: 'Mean equations of the generation-structured activation model in Foko Kuate, Mathematical models of T cell proliferation (2019), chapter 4, eq. 4.1.8. Rates are illustrative, not fitted.',
    },
  );
  const api = { CARDS, byId: (id) => CARDS.find((c) => c.id === id) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoModelCards = api;
}(typeof self !== 'undefined' ? self : globalThis));
