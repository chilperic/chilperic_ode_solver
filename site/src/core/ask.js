/* FokoLab "Ask a model": the operations that work on any model card.
 * DOM-free. Uses the shared cores only: FokoStudioCompute.compile (equations), FokoODECore (integration,
 * Jacobians, eigenvalues), FokoSteadyCore (Newton), FokoSensitivityCore (Morris). Each operation returns its
 * result with diagnostics and a run record; pythonScript(record) writes a SciPy script that repeats the question.
 */
(function (root) {
  'use strict';
  const need = (name) => { const v = root[name] || (typeof require === 'function' ? null : null); if (!v) throw new Error(name + ' is not loaded.'); return v; };

  function values(card, overrides) {
    const p = {}; Object.entries(card.params).forEach(([k, d]) => { p[k] = d.value; });
    return Object.assign(p, overrides || {});
  }
  function hash(text) { let h = 2166136261 >>> 0; for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); }
  function cardHash(card) { return hash(JSON.stringify({ s: card.states.map((s) => [s.id, s.y0]), p: Object.entries(card.params).map(([k, d]) => [k, d.value]), e: card.eqs })); }
  function rhsOf(card, math) {
    const model = { vars: card.states.map((s) => s.id), eqs: card.eqs, params: Object.fromEntries(Object.keys(card.params).map((k) => [k, card.params[k].value])) };
    return need('FokoStudioCompute').compile(model, math || root.math);
  }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function record(card, question, settings, params, extra) {
    return Object.assign({
      schema: 'fokolab.run/1', card: card.id, cardTitle: card.title, cardHash: cardHash(card), question,
      params, settings, createdAt: new Date().toISOString(), engine: 'browser',
      version: (root.FOKOLAB_VERSION || 'unknown'),
    }, extra || {});
  }

  /* Simulate: integrate the card; Auto picks the stiff solver when needed. */
  function simulate(card, opts = {}) {
    const ODE = need('FokoODECore');
    const params = values(card, opts.params);
    const rhs = rhsOf(card, opts.math);
    const settings = { method: opts.method || card.method || 'auto', t0: 0, t1: Number(opts.t1 || card.t1), points: opts.points || 600, rtol: opts.rtol || 1e-7, atol: opts.atol || 1e-10 };
    const y0 = card.states.map((s) => (opts.y0 && opts.y0[s.id] != null ? Number(opts.y0[s.id]) : s.y0));
    const res = ODE.solveWithRhs(Object.assign({ y0, vars: card.states.map((s) => s.id), params, maxStep: settings.t1 / 20 }, settings), rhs);
    const checks = [];
    if (card.conserved) {
      const drift = ODE.conservationDrift(res, card.conserved);
      checks.push({ name: 'Conserved total (' + card.states.filter((_, i) => card.conserved[i]).map((s) => s.id).join(' + ') + ')', value: drift.relative, pass: drift.relative < 1e-6, text: 'relative drift ' + drift.relative.toExponential(2) });
    }
    const neg = card.states.map((s, j) => [s.id, Math.min(...res.Y[j]), Math.max(...res.Y[j].map(Math.abs))]).filter(([, m, big]) => m < -1e-8 * Math.max(1, big));
    if (!card.signed) checks.push({ name: 'Non-negative states', pass: neg.length === 0, text: neg.length ? 'negative values in ' + neg.map(([id, m]) => id + ' (min ' + m.toExponential(2) + ')').join(', ') : 'all states stay ≥ 0' });
    return { kind: 'simulate', result: res, checks, record: record(card, 'simulate', Object.assign({ y0, solverUsed: res.diagnostics.method, steps: res.diagnostics.accepted, rejected: res.diagnostics.rejected }, settings), params) };
  }

  /* Steady states: Newton from many starts, then local stability from the Jacobian's eigenvalues. */
  function steady(card, opts = {}) {
    const ODE = need('FokoODECore'), ST = need('FokoSteadyCore');
    const params = values(card, opts.params);
    const rhs = rhsOf(card, opts.math);
    const tEval = Number(opts.tEval != null ? opts.tEval : card.t1); // forcing evaluated at the end of the run window
    const n = card.states.length; const rnd = mulberry32(opts.seed || 7);
    const y0 = card.states.map((s) => s.y0);
    const starts = [y0.slice()];
    try { const sim = simulate(card, { params: opts.params, points: 50 }); [49, 8, 16, 24, 32, 40].forEach((i) => starts.push(sim.result.Y.map((r) => r[i]))); } catch (_e) { /* a failed run only removes one start */ }
    const scale = y0.map((v) => Math.max(1, Math.abs(v)));
    for (let k = 0; k < (opts.starts || 24); k += 1) starts.push(scale.map((s) => { const v = s * Math.pow(10, -2 + 2.6 * rnd()); return card.signed && rnd() < 0.5 ? -v : v; }));
    const residual = (x) => rhs(tEval, x, params);
    const search = (list) => ST.solveMultiStart({ residual, starts: list, tolerance: 1e-10, maxIterations: 200, rootTolerance: 1e-6 });
    let out = search(starts);
    if (card.signed && n <= 4) { // where values may be negative, a model often has a mirror image of each resting point
      out.uniqueSolutions.map((r) => r.x).forEach((x) => { for (let m = 1; m < 2 ** n; m += 1) starts.push(x.map((v, i) => (m >> i & 1 ? -v : v))); });
      out = search(starts);
    }
    const solutions = out.uniqueSolutions.map((r) => {
      const J = ODE.finiteDifferenceJacobian(rhs, tEval, r.x, params);
      let stability = { label: 'not computed', eigenvalues: [] };
      if (n <= 8) {
        const roots = ODE.polynomialRoots(ODE.characteristicPolynomial(J));
        const maxRe = Math.max(...roots.roots.map((z) => z.re));
        const tol = 1e-8 * Math.max(1, ...roots.roots.map((z) => Math.hypot(z.re, z.im)));
        stability = { label: !roots.converged ? 'eigenvalues not converged' : maxRe < -tol ? 'stable' : maxRe > tol ? 'unstable' : 'marginal (needs more than linearisation)', eigenvalues: roots.roots, maxRealPart: maxRe, converged: roots.converged };
      }
      return { x: r.x, residualNorm: r.residualNorm, iterations: r.iterations, nonNegative: r.x.every((v) => v >= -1e-9), stability };
    }).sort((a, b) => a.x[0] - b.x[0]);
    const converged = out.results.filter((r) => r.converged).length;
    return { kind: 'steady', solutions, starts: starts.length, converged, tEval,
      note: 'Multi-start Newton finds the steady states reachable from ' + starts.length + ' starting points; it cannot prove that no other steady state exists.',
      record: record(card, 'steady', { starts: starts.length, tolerance: 1e-10, tEval, seed: opts.seed || 7 }, params) };
  }

  /* Sensitivity: Morris screening of one output (its value at the end of the run, or its mean over the run). */
  function sensitivity(card, opts = {}) {
    const SE = need('FokoSensitivityCore');
    const output = opts.output || card.outputs[0]; const j = card.states.findIndex((s) => s.id === output);
    const summary = opts.summary || 'final';
    const names = Object.keys(card.params).filter((k) => card.params[k].max > card.params[k].min);
    const parameters = Object.fromEntries(names.map((k) => [k, [card.params[k].value, card.params[k].min, card.params[k].max]]));
    const fixed = values(card, opts.params);
    const evaluate = (p) => {
      const sim = simulate(card, { params: Object.assign({}, fixed, p), points: 120, rtol: 1e-6, atol: 1e-9 });
      const row = sim.result.Y[j];
      return summary === 'mean' ? row.reduce((a, b) => a + b, 0) / row.length : row[row.length - 1];
    };
    const seed = opts.seed || 11;
    const res = SE.morris({ parameters, evaluate, trajectories: opts.trajectories || 20, levels: 6, seed, bootstrapReplicates: 100 });
    res.rows.sort((a, b) => b.muStar - a.muStar);
    return { kind: 'sensitivity', output, summary, morris: res,
      record: record(card, 'sensitivity', { method: 'morris', output, summary, trajectories: res.trajectories, levels: res.levels, seed, evaluations: res.evaluations, ranges: parameters }, fixed) };
  }

  /* Python: a self-contained SciPy script that repeats the recorded question. */
  function pyExpr(src) {
    return String(src).replace(/\^/g, '**').replace(/\b(exp|log|sqrt|sin|cos|tan|abs)\(/g, 'np.$1(')
      .replace(/\bmax\(/g, 'np.maximum(').replace(/\bmin\(/g, 'np.minimum(').replace(/\(t > (\w+)\)/g, '(1.0 if t > $1 else 0.0)');
  }
  /* The picture of a downloaded script: FokoPlot if it is installed, otherwise the same style written out as rcParams. */
  function pythonPlot(card) {
    const F = root.FokoStyle || (typeof require !== 'undefined' ? require('../../../app/fokoplot-style.js') : null); if (!F) return [];
    const pt = (v) => +(v * 0.75).toFixed(2), units = [...new Set(card.states.map((x) => x.unit))];
    return ['', 'if "--plot" in sys.argv:', '    import matplotlib', '    matplotlib.use("Agg")', '    import matplotlib.pyplot as plt', '    try:', '        import fokoplot', `        fokoplot.use("${F.theme}", "${F.context}")`,
      '    except (ImportError, AssertionError):  # the FokoPlot style, written out', '        plt.rcParams.update({',
      `            "figure.facecolor": "${F.surface}", "axes.facecolor": "${F.surface}", "savefig.facecolor": "${F.surface}",`,
      `            "text.color": "${F.ink}", "axes.labelcolor": "${F.ink2}", "xtick.labelcolor": "${F.ink2}", "ytick.labelcolor": "${F.ink2}",`,
      `            "axes.edgecolor": "${F.axis}", "xtick.color": "${F.axis}", "ytick.color": "${F.axis}", "grid.color": "${F.grid}",`,
      `            "font.size": ${pt(F.px.font)}, "lines.linewidth": ${pt(F.px.line)}, "axes.linewidth": ${pt(F.px.axis)}, "grid.linewidth": ${pt(F.px.grid)},`,
      '            "axes.spines.top": False, "axes.spines.right": False, "axes.grid": True, "axes.grid.axis": "y", "axes.axisbelow": True,',
      `            "legend.frameon": False, "axes.prop_cycle": plt.cycler(color=${JSON.stringify(F.series)}),`, '        })',
      `    units = ${JSON.stringify(units)}`, `    states = ${JSON.stringify(card.states.map((x) => [x.name || x.id, x.unit]))}`,
      '    fig, axes = plt.subplots(len(units), 1, figsize=(7.2, 1.2 + 2.8 * len(units)), sharex=True, squeeze=False, layout="constrained")',
      '    for ax, unit in zip(axes[:, 0], units):', '        for (name, u), values in zip(states, sol.y):', '            if u == unit:', '                ax.plot(sol.t, values, label=name)',
      '        ax.set_ylabel(unit); ax.legend()', `    axes[-1, 0].set_xlabel("time [${card.timeUnit}]")`,
      '    name = os.path.splitext(os.path.basename(sys.argv[0]))[0] + ".png"', '    fig.savefig(name, dpi=200)', '    print("picture:", name, file=sys.stderr)'];
  }
  function pythonScript(card, rec) {
    const ids = card.states.map((s) => s.id); const p = rec.params; const s = rec.settings;
    const lines = [
      '#!/usr/bin/env python3',
      `"""FokoLab run record ${rec.cardHash}: "${card.title}", question "${rec.question}".`,
      `Recreated with SciPy from the model card; created ${rec.createdAt}.`,
      ...(rec.question === 'simulate' ? ['Add --plot to also save the picture (needs matplotlib).'] : []),
      'Units: ' + card.states.map((x) => `${x.id} [${x.unit}]`).join(', ') + `; time [${card.timeUnit}].`,
      '"""',
      'import json', 'import os', 'import sys', 'import numpy as np', 'from scipy.integrate import solve_ivp', '',
      'params = ' + JSON.stringify(p, null, 1).replace(/\n\s*/g, ' '),
      'y0 = ' + JSON.stringify(card.states.map((x) => x.y0)), '',
      'def rhs(t, y, params=params):',
      '    ' + Object.keys(p).map((k) => `${k} = params["${k}"]`).join('; '),
      '    ' + ids.join(', ') + (ids.length === 1 ? ', = y' : ' = y'),
      '    return [', ...card.eqs.map((e) => '        ' + pyExpr(e) + ','), '    ]', '',
    ];
    const method = { rosenbrock: 'Radau', auto: 'LSODA' }[s.solverUsed || s.method] || 'RK45';
    if (rec.question === 'simulate') {
      lines.push(`t = np.linspace(${s.t0}, ${s.t1}, ${s.points})`,
        `sol = solve_ivp(rhs, (${s.t0}, ${s.t1}), y0, method="${method}", t_eval=t, rtol=${s.rtol}, atol=${s.atol})`,
        'assert sol.success, sol.message',
        `print(json.dumps({${ids.map((id, i) => `"${id}_end": float(sol.y[${i}, -1])`).join(', ')}}))`, ...pythonPlot(card));
    } else if (rec.question === 'steady') {
      lines.push('from scipy.optimize import root', `rng = np.random.default_rng(${s.seed})`,
        `scale = np.maximum(1, np.abs(np.array(y0, float)))`,
        `starts = [np.array(y0, float)] + [scale * 10 ** rng.uniform(-2, 0.6, size=len(y0)) for _ in range(${s.starts})]`,
        'found = []', 'for x0 in starts:',
        `    r = root(lambda x: rhs(${s.tEval}, x), x0, tol=1e-12)`,
        '    if r.success and np.linalg.norm(rhs(' + s.tEval + ', r.x)) < 1e-8 and not any(np.allclose(r.x, f, rtol=1e-6, atol=1e-9) for f in found):',
        '        found.append(r.x)', 'for x in sorted(found, key=lambda v: v[0]):',
        '    eps = 1e-7 * np.maximum(1, np.abs(x))',
        `    J = np.column_stack([(np.array(rhs(${s.tEval}, x + e)) - np.array(rhs(${s.tEval}, x - e))) / (2 * e[i]) for i, e in enumerate(np.diag(eps))])`,
        '    lam = np.linalg.eigvals(J)', '    print(x, "stable" if lam.real.max() < 0 else "unstable", lam)');
    } else if (rec.question === 'sensitivity') {
      const j = ids.indexOf(s.output);
      lines.push(`ranges = ${JSON.stringify(s.ranges)}  # name: [value, min, max]`,
        `rng = np.random.default_rng(${s.seed})`, 'names = list(ranges)', `levels, r = ${s.levels}, ${s.trajectories}`, 'delta = levels / (2 * (levels - 1))',
        'def out(u):',
        '    q = dict(params); q.update({k: ranges[k][1] + u[i] * (ranges[k][2] - ranges[k][1]) for i, k in enumerate(names)})',
        `    sol = solve_ivp(lambda t, y: rhs(t, y, q), (0, ${card.t1}), y0, method="LSODA", rtol=1e-6, atol=1e-9, t_eval=np.linspace(0, ${card.t1}, 120))`,
        `    return float(sol.y[${j}].mean() if "${s.summary}" == "mean" else sol.y[${j}, -1])`,
        'ee = {k: [] for k in names}', 'grid = np.arange(levels // 2) / (levels - 1)',
        'for _ in range(r):', '    u = rng.choice(grid, size=len(names)); f = out(u)',
        '    for i in rng.permutation(len(names)):', '        u2 = u.copy(); u2[i] += delta; f2 = out(u2)', '        ee[names[i]].append((f2 - f) / delta); u, f = u2, f2',
        'for k in sorted(names, key=lambda k: -np.mean(np.abs(ee[k]))):', '    print(f"{k:8s} mu*={np.mean(np.abs(ee[k])):.4g} sigma={np.std(ee[k], ddof=1):.4g}")',
        '# Morris trajectories are random: compare rankings, not exact numbers, with the browser run.');
    }
    return lines.join('\n') + '\n';
  }

  const api = { values, cardHash, rhsOf, simulate, steady, sensitivity, pythonScript, pyExpr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoAsk = api;
}(typeof self !== 'undefined' ? self : globalThis));
