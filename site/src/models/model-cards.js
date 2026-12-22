/* Codyledon model cards: one model, many questions.
 * A card holds the model's states, parameters and equations with units and the status of every value
 * (constant, measured, fitted, borrowed, assumed). Every operation on ask.html (simulate, steady states,
 * sensitivity, Python export) reads a card; no operation keeps its own copy of the equations.
 * Equations use the math.js grammar: ^ for powers, exp/log/sqrt/abs/min/max, comparisons give 0 or 1.
 * signed: true marks cards whose states may be negative; otherwise every state is checked to stay ≥ 0.
 * Status "assumed" means an illustrative value chosen for the teaching range, not taken from data.
 */
(function (root) {
  'use strict';
  const P = (value, min, max, unit, status, note) => ({ value, min, max, unit, status, note: note || '' });
  const CARDS = [
    {
      id: 'leaf-energy', subject: 'water', title: 'Leaf energy balance',
      question: 'How warm does a sunlit leaf get, and how fast does it settle, as transpiration cools it?',
      states: [{ id: 'T', name: 'Leaf temperature', unit: '°C', y0: 25 }],
      params: {
        R: P(500, 100, 900, 'W m⁻²', 'assumed', 'absorbed short- and long-wave radiation'),
        Ta: P(30, 10, 45, '°C', 'assumed', 'air temperature'),
        hc: P(25, 5, 60, 'W m⁻² K⁻¹', 'assumed', 'convective heat transfer coefficient; rises with wind, falls with leaf size'),
        E: P(0.004, 0, 0.012, 'mol m⁻² s⁻¹', 'assumed', 'transpiration rate, held fixed'),
        lam: P(44000, 44000, 44000, 'J mol⁻¹', 'constant', 'latent heat of vaporisation of water near 25 °C'),
        eps: P(0.96, 0.9, 1, '–', 'assumed', 'leaf emissivity'),
        sigma: P(5.670374419e-8, 5.670374419e-8, 5.670374419e-8, 'W m⁻² K⁻⁴', 'constant', 'Stefan–Boltzmann constant'),
        Cl: P(1250, 300, 3000, 'J m⁻² K⁻¹', 'assumed', 'leaf heat capacity per area; about 0.3 mm of water'),
      },
      eqs: ['(R - hc*(T - Ta) - eps*sigma*((T + 273.15)^4 - (Ta + 273.15)^4) - lam*E) / Cl'],
      t1: 600, timeUnit: 's', outputs: ['T'],
      checks: ['At steady state the absorbed radiation equals sensible + long-wave + latent heat: the residual is reported.', 'With E = 0 the leaf must end warmer than with E > 0.'],
      sources: 'Energy-balance form as in Campbell & Norman (1998), An Introduction to Environmental Biophysics. Constants are physical; the other values are illustrative.',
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
  const api = { CARDS, byId: (id) => CARDS.find((c) => c.id === id) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoModelCards = api;
}(typeof self !== 'undefined' ? self : globalThis));
