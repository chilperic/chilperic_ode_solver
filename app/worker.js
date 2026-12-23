/* Runs one question at a time, away from the page, so the page stays responsive. */
'use strict';
const V = self.location.search;
importScripts('fokoplot-style.js'); importScripts('../site/assets/vendor/mathjs/math-15.2.0.js', ...['core/ode.js', 'core/steady.js', 'core/sensitivity.js', 'core/studio-compute.js', 'models/model-cards.js', 'core/ask.js'].map((f) => '../site/src/' + f + V), 'live-model.js' + V, 'ops.js' + V);
self.onmessage = (e) => {
  const { id, op, card, own, options } = e.data;
  try {
    const c = own ? FokoOps.parse(own) : FokoModelCards.byId(card), t = performance.now(), r = FokoOps.run(op, c, options); r.ms = performance.now() - t;
    if (r.record && ['time', 'live', 'settle', 'matters'].includes(op)) { const y0 = options.y0 || {}; r.python = FokoAsk.pythonScript(Object.assign({}, c, { t1: options.t1 || c.t1, states: c.states.map((s) => Object.assign({}, s, { y0: y0[s.id] != null ? y0[s.id] : s.y0 })) }), r.record); }
    self.postMessage({ id, ok: true, r });
  } catch (err) { self.postMessage({ id, ok: false, message: err.message, line: err.line }); }
};
