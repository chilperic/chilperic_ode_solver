/* Codyledon ODE numerical core — pure, DOM-free, testable.
 * Browser/worker: window.FokoODECore or self.FokoODECore
 * Node: require('./src/core/ode.js')
 */
(function (root) {
  'use strict';

  const BROWSER_METHODS = new Set(['auto', 'rosenbrock', 'rk45', 'rk45_adaptive', 'rk5', 'rk5_fixed', 'rk4', 'heun_adaptive', 'heun', 'heun_fixed', 'euler']);
  const EXPORT_ONLY_METHODS = new Set(['radau', 'bdf', 'lsoda', 'dop853']);
  const STIFF_RATIO = 1e3;

  function assert(condition, message) {
    if (!condition) throw new Error(message);
  }
  function finiteNumber(value, name) {
    assert(value != null && typeof value !== 'boolean' && typeof value !== 'object' && !(typeof value === 'string' && !value.trim()), `${name} must be a number, not blank or null.`);
    const n = Number(value);
    assert(Number.isFinite(n), `${name} must be finite (got ${value}).`);
    return n;
  }
  function positiveNumber(value, fallback, name) {
    if (value === undefined || value === null || String(value).trim() === '') return fallback;
    const n = finiteNumber(value, name);
    assert(n > 0, `${name} must be > 0 (got ${value}).`);
    return n;
  }
  function optionalPositive(value, fallback, name) {
    if (value === undefined || value === null || String(value).trim() === '' || String(value).trim().toLowerCase() === 'auto') return fallback;
    return positiveNumber(value, fallback, name);
  }
  function norm(v) { return Math.sqrt(v.reduce((a, b) => a + b * b, 0)); }
  function add(y, k, h) { return y.map((v, i) => v + h * k[i]); }
  function lincomb(y, ks, coefs, h) {
    return y.map((v, i) => v + h * coefs.reduce((sum, coefficient, j) => sum + coefficient * ks[j][i], 0));
  }
  function validateDerivative(k, n, context) {
    assert(Array.isArray(k) && k.length === n, `${context} returned ${Array.isArray(k) ? k.length : 'non-array'} values; expected ${n}.`);
    return k.map((value, i) => finiteNumber(value, `${context} derivative at index ${i}`));
  }
  function callRhs(rhs, t, y, params) {
    return validateDerivative(rhs(t, y.slice(), params), y.length, 'ODE right-hand side');
  }

  function rk45Step(rhs, t, y, h, params, rtol, atol) {
    const k1 = callRhs(rhs, t, y, params);
    const k2 = callRhs(rhs, t + h / 4, lincomb(y, [k1], [1 / 4], h), params);
    const k3 = callRhs(rhs, t + 3 * h / 8, lincomb(y, [k1, k2], [3 / 32, 9 / 32], h), params);
    const k4 = callRhs(rhs, t + 12 * h / 13, lincomb(y, [k1, k2, k3], [1932 / 2197, -7200 / 2197, 7296 / 2197], h), params);
    const k5 = callRhs(rhs, t + h, lincomb(y, [k1, k2, k3, k4], [439 / 216, -8, 3680 / 513, -845 / 4104], h), params);
    const k6 = callRhs(rhs, t + h / 2, lincomb(y, [k1, k2, k3, k4, k5], [-8 / 27, 2, -3544 / 2565, 1859 / 4104, -11 / 40], h), params);
    const y4 = y.map((v, i) => v + h * (25 / 216 * k1[i] + 1408 / 2565 * k3[i] + 2197 / 4104 * k4[i] - 1 / 5 * k5[i]));
    const y5 = y.map((v, i) => v + h * (16 / 135 * k1[i] + 6656 / 12825 * k3[i] + 28561 / 56430 * k4[i] - 9 / 50 * k5[i] + 2 / 55 * k6[i]));
    let error = 0;
    for (let i = 0; i < y.length; i += 1) {
      const scale = atol + rtol * Math.max(Math.abs(y[i]), Math.abs(y5[i]));
      error = Math.max(error, Math.abs(y5[i] - y4[i]) / scale);
    }
    return { y: y5, error, evaluations: 6 };
  }

  /* Linear solve with partial pivoting; returns an LU factorisation reused for the three stages. */
  function luFactor(A) {
    const n = A.length; const M = A.map((row) => row.slice()); const piv = Array.from({ length: n }, (_, i) => i);
    for (let k = 0; k < n; k += 1) {
      let p = k; for (let i = k + 1; i < n; i += 1) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
      assert(Math.abs(M[p][k]) > 1e-300, 'Rosenbrock iteration matrix is singular; reduce the step or check the Jacobian.');
      if (p !== k) { [M[p], M[k]] = [M[k], M[p]]; [piv[p], piv[k]] = [piv[k], piv[p]]; }
      for (let i = k + 1; i < n; i += 1) { const f = M[i][k] / M[k][k]; M[i][k] = f; for (let j = k + 1; j < n; j += 1) M[i][j] -= f * M[k][j]; }
    }
    return { M, piv };
  }
  function luSolve(F, b) {
    const { M, piv } = F; const n = M.length; const x = piv.map((i) => b[i]);
    for (let i = 0; i < n; i += 1) for (let j = 0; j < i; j += 1) x[i] -= M[i][j] * x[j];
    for (let i = n - 1; i >= 0; i -= 1) { for (let j = i + 1; j < n; j += 1) x[i] -= M[i][j] * x[j]; x[i] /= M[i][i]; }
    return x;
  }
  /* Rosenbrock 2(3) step, L-stable (Shampine & Reichelt 1997, the method behind MATLAB ode23s).
     W = I - h d J with a finite-difference Jacobian; second-order solution, third-order error estimate. */
  const ROS_D = 1 / (2 + Math.SQRT2), ROS_E32 = 6 + Math.SQRT2;
  function rosenbrockStep(rhs, t, y, h, params, rtol, atol, jac) {
    const n = y.length;
    const J = jac || finiteDifferenceJacobian(rhs, t, y, params);
    const W = J.map((row, i) => row.map((v, j) => (i === j ? 1 : 0) - h * ROS_D * v));
    const F = luFactor(W);
    const F0 = callRhs(rhs, t, y, params);
    const dt = Math.sqrt(Number.EPSILON) * Math.max(1, Math.abs(t));
    const Ft = callRhs(rhs, t + dt, y, params);
    const T = F0.map((v, i) => h * ROS_D * (Ft[i] - v) / dt);
    const k1 = luSolve(F, F0.map((v, i) => v + T[i]));
    const F1 = callRhs(rhs, t + 0.5 * h, y.map((v, i) => v + 0.5 * h * k1[i]), params);
    const k2r = luSolve(F, F1.map((v, i) => v - k1[i]));
    const k2 = k2r.map((v, i) => v + k1[i]);
    const ynew = y.map((v, i) => v + h * k2[i]);
    const F2 = callRhs(rhs, t + h, ynew, params);
    const k3 = luSolve(F, F2.map((v, i) => v - ROS_E32 * (k2[i] - F1[i]) - 2 * (k1[i] - F0[i]) + T[i]));
    let error = 0;
    for (let i = 0; i < n; i += 1) {
      const e = h / 6 * (k1[i] - 2 * k2[i] + k3[i]);
      const scale = atol + rtol * Math.max(Math.abs(y[i]), Math.abs(ynew[i]));
      error = Math.max(error, Math.abs(e) / scale);
    }
    return { y: ynew, error, evaluations: 4 + 2 * n, jacobian: J };
  }
  /* Cheap stiffness probe at the start: spectral radius of the Jacobian times the interval, and eigenvalue spread. */
  function stiffAtStart(rhs, t0, t1, y0, params) {
    if (y0.length > 40) return { stiff: false, reason: 'not probed above 40 states' };
    try {
      const J = finiteDifferenceJacobian(rhs, t0, y0, params);
      let gersh = 0; J.forEach((row) => { gersh = Math.max(gersh, row.reduce((s, v) => s + Math.abs(v), 0)); });
      const span = Math.abs(t1 - t0);
      let ratio = NaN;
      if (y0.length <= 8) {
        const roots = polynomialRoots(characteristicPolynomial(J));
        const re = roots.roots.map((r) => Math.abs(r.re)).filter((v) => Number.isFinite(v) && v > 1e-12);
        if (re.length >= 2) ratio = Math.max(...re) / Math.min(...re);
      }
      const stiff = gersh * span > 1e4 || (Number.isFinite(ratio) && ratio >= STIFF_RATIO && gersh * span > 50);
      return { stiff, stiffnessProduct: gersh * span, ratio, reason: stiff ? 'fast decay modes relative to the interval' : 'no strong separation of timescales at t0' };
    } catch (error) { return { stiff: false, reason: 'Jacobian probe failed: ' + error.message }; }
  }

  function fixedStep(rhs, method, t, y, h, params) {
    if (method === 'euler') {
      return { y: add(y, callRhs(rhs, t, y, params), h), evaluations: 1 };
    }
    if (method === 'heun' || method === 'heun_fixed') {
      const k1 = callRhs(rhs, t, y, params);
      const k2 = callRhs(rhs, t + h, add(y, k1, h), params);
      return { y: y.map((v, i) => v + h * (k1[i] + k2[i]) / 2), evaluations: 2 };
    }
    if (method === 'rk5' || method === 'rk5_fixed') {
      const step = rk45Step(rhs, t, y, h, params, 1, 1);
      return { y: step.y, evaluations: 6 };
    }
    const k1 = callRhs(rhs, t, y, params);
    const k2 = callRhs(rhs, t + h / 2, add(y, k1, h / 2), params);
    const k3 = callRhs(rhs, t + h / 2, add(y, k2, h / 2), params);
    const k4 = callRhs(rhs, t + h, add(y, k3, h), params);
    return {
      y: y.map((v, i) => v + h * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6),
      evaluations: 4
    };
  }

  function heunAdaptiveStep(rhs, t, y, h, params, rtol, atol) {
    const big = fixedStep(rhs, 'heun', t, y, h, params);
    const half1 = fixedStep(rhs, 'heun', t, y, h / 2, params);
    const half2 = fixedStep(rhs, 'heun', t + h / 2, half1.y, h / 2, params);
    let error = 0;
    for (let i = 0; i < y.length; i += 1) {
      const scale = atol + rtol * Math.max(Math.abs(y[i]), Math.abs(half2.y[i]));
      error = Math.max(error, Math.abs(half2.y[i] - big.y[i]) / scale);
    }
    return { y: half2.y, error, evaluations: big.evaluations + half1.evaluations + half2.evaluations };
  }


  function finiteDifferenceJacobian(rhs, t, y, params) {
    const n = y.length;
    const matrix = Array.from({ length: n }, function () { return Array(n).fill(0); });
    for (let column = 0; column < n; column += 1) {
      const step = Math.sqrt(Number.EPSILON) * Math.max(1, Math.abs(y[column]));
      const plus = y.slice();
      const minus = y.slice();
      plus[column] += step;
      minus[column] -= step;
      const fp = callRhs(rhs, t, plus, params);
      const fm = callRhs(rhs, t, minus, params);
      for (let row = 0; row < n; row += 1) matrix[row][column] = (fp[row] - fm[row]) / (2 * step);
    }
    return matrix;
  }

  function matrixMultiply(left, right) {
    return left.map(function (row) {
      return right[0].map(function (_, column) {
        return row.reduce(function (sum, value, index) { return sum + value * right[index][column]; }, 0);
      });
    });
  }

  function matrixTrace(matrix) {
    return matrix.reduce(function (sum, row, index) { return sum + row[index]; }, 0);
  }

  function characteristicPolynomial(matrix) {
    const n = matrix.length;
    let B = Array.from({ length: n }, function (_, row) {
      return Array.from({ length: n }, function (__, column) { return row === column ? 1 : 0; });
    });
    const coefficients = [1];
    for (let k = 1; k <= n; k += 1) {
      const AB = matrixMultiply(matrix, B);
      const coefficient = -matrixTrace(AB) / k;
      coefficients.push(coefficient);
      B = AB.map(function (row, i) {
        return row.map(function (value, j) { return value + (i === j ? coefficient : 0); });
      });
    }
    return coefficients;
  }

  function cAdd(a, b) { return { re: a.re + b.re, im: a.im + b.im }; }
  function cSub(a, b) { return { re: a.re - b.re, im: a.im - b.im }; }
  function cMul(a, b) { return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re }; }
  function cDiv(a, b) {
    const denominator = b.re * b.re + b.im * b.im;
    if (denominator < 1e-30) return { re: a.re / 1e-15, im: a.im / 1e-15 };
    return { re: (a.re * b.re + a.im * b.im) / denominator, im: (a.im * b.re - a.re * b.im) / denominator };
  }
  function cAbs(value) { return Math.hypot(value.re, value.im); }
  function polynomialAt(coefficients, z) {
    return coefficients.slice(1).reduce(function (value, coefficient) {
      return cAdd(cMul(value, z), { re: coefficient, im: 0 });
    }, { re: coefficients[0], im: 0 });
  }

  function polynomialRoots(coefficients) {
    const degree = coefficients.length - 1;
    if (degree < 1) return { roots: [], converged: true, residual: 0 };
    if (degree === 1) return { roots: [{ re: -coefficients[1] / coefficients[0], im: 0 }], converged: true, residual: 0 };
    const normalized = coefficients.map(function (value) { return value / coefficients[0]; });
    const radius = 1 + Math.max.apply(null, normalized.slice(1).map(Math.abs));
    let roots = Array.from({ length: degree }, function (_, index) {
      const angle = 2 * Math.PI * (index + 0.25) / degree;
      return { re: radius * Math.cos(angle), im: radius * Math.sin(angle) };
    });
    let converged = false;
    for (let iteration = 0; iteration < 160; iteration += 1) {
      let maximumChange = 0;
      const next = roots.map(function (rootValue, index) {
        let denominator = { re: 1, im: 0 };
        roots.forEach(function (other, otherIndex) {
          if (otherIndex !== index) denominator = cMul(denominator, cSub(rootValue, other));
        });
        const correction = cDiv(polynomialAt(normalized, rootValue), denominator);
        maximumChange = Math.max(maximumChange, cAbs(correction));
        return cSub(rootValue, correction);
      });
      roots = next;
      if (maximumChange < 1e-10) { converged = true; break; }
    }
    const residual = Math.max.apply(null, roots.map(function (rootValue) { return cAbs(polynomialAt(normalized, rootValue)); }));
    return { roots, converged: converged && residual < 1e-5, residual };
  }

  function localTimescaleEvidence(rhs, result, params) {
    const n = result.Y.length;
    if (!n || n > 8) {
      return { available: false, likelyStiff: false, ratio: NaN, method: 'not evaluated above 8 states', samples: [] };
    }
    const indexes = Array.from(new Set([0, Math.floor((result.T.length - 1) / 2), result.T.length - 1]));
    const samples = [];
    for (const index of indexes) {
      const state = result.Y.map(function (row) { return row[index]; });
      try {
        const jacobian = finiteDifferenceJacobian(rhs, result.T[index], state, params);
        const roots = polynomialRoots(characteristicPolynomial(jacobian));
        const realScales = roots.roots.map(function (value) { return Math.abs(value.re); }).filter(Number.isFinite);
        const maximum = realScales.length ? Math.max.apply(null, realScales) : 0;
        const threshold = Math.max(1e-10, maximum * 1e-8);
        const active = realScales.filter(function (value) { return value > threshold; });
        const ratio = active.length >= 2 ? Math.max.apply(null, active) / Math.min.apply(null, active) : 1;
        samples.push({
          t: result.T[index],
          ratio,
          eigenvalues: roots.roots.map(function (value) { return { re: value.re, im: value.im }; }),
          converged: roots.converged,
          polynomialResidual: roots.residual,
        });
      } catch (error) {
        samples.push({ t: result.T[index], ratio: NaN, converged: false, error: String(error.message || error) });
      }
    }
    const reliable = samples.filter(function (sample) { return sample.converged && Number.isFinite(sample.ratio); });
    const ratio = reliable.length ? Math.max.apply(null, reliable.map(function (sample) { return sample.ratio; })) : NaN;
    return {
      available: reliable.length > 0,
      likelyStiff: Number.isFinite(ratio) && ratio >= 1e3,
      ratio,
      threshold: 1e3,
      method: 'finite-difference Jacobian with local characteristic roots at start/mid/end; heuristic, not a stiffness certificate',
      samples,
    };
  }

  function validateConfig(cfg, rhs) {
    assert(cfg && typeof cfg === 'object', 'solveWithRhs needs a configuration object.');
    assert(typeof rhs === 'function', 'solveWithRhs needs a right-hand-side function.');
    const t0 = finiteNumber(cfg.t0, 't0');
    const t1 = finiteNumber(cfg.t1, 't1');
    assert(t1 !== t0, 't1 must differ from t0.');
    assert(Array.isArray(cfg.y0) && cfg.y0.length > 0, 'y0 must be a non-empty numeric array.');
    const y0 = cfg.y0.map((value, i) => finiteNumber(value, `y0[${i}]`));
    const vars = Array.isArray(cfg.vars) && cfg.vars.length === y0.length
      ? cfg.vars.map(String)
      : y0.map((_, i) => `x${i + 1}`);
    const method = String(cfg.method || 'rk45').toLowerCase();
    if (EXPORT_ONLY_METHODS.has(method)) {
      throw new Error(`${method.toUpperCase()} is export-only. Choose Auto, Rosenbrock (stiff), RK45, RK5, RK4, Heun, or Euler for browser computation.`);
    }
    assert(BROWSER_METHODS.has(method), `Unsupported browser ODE method: ${method}.`);
    return { t0, t1, y0, vars, method };
  }

  function solveWithRhs(cfg, rhs, hooks) {
    const valid = validateConfig(cfg, rhs);
    let autoChoice = null;
    if (valid.method === 'auto') { autoChoice = stiffAtStart(rhs, valid.t0, valid.t1, valid.y0, cfg.params && typeof cfg.params === 'object' ? cfg.params : {}); valid.method = autoChoice.stiff ? 'rosenbrock' : 'rk45'; }
    const callbacks = hooks || {};
    const cancelled = typeof callbacks.cancelled === 'function' ? callbacks.cancelled : () => false;
    const progress = typeof callbacks.progress === 'function' ? callbacks.progress : () => {};
    const now = typeof callbacks.now === 'function'
      ? callbacks.now
      : (() => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()));

    const t0 = valid.t0;
    const t1 = valid.t1;
    const direction = Math.sign(t1 - t0);
    const span = Math.abs(t1 - t0);
    let points = Math.max(2, Math.min(20000, Math.floor(Number(cfg.points) || 800)));
    let explicitTimes = null;
    if (cfg.outputTimes !== undefined) {
      assert(Array.isArray(cfg.outputTimes) && cfg.outputTimes.length >= 2 && cfg.outputTimes.length <= 20000,
        'outputTimes must contain 2–20,000 values including both endpoints.');
      explicitTimes = cfg.outputTimes.slice();
      assert(explicitTimes.every(Number.isFinite), 'outputTimes must contain finite numbers, not coerced strings or nulls.');
      assert(explicitTimes[0] === t0 && explicitTimes[explicitTimes.length - 1] === t1,
        'outputTimes must include the exact start and end times.');
      assert(explicitTimes.every((v, i) => i === 0 || direction * (v - explicitTimes[i - 1]) > 0),
        'outputTimes must be strictly ordered in the integration direction, without duplicates.');
      points = explicitTimes.length;
    }
    const params = cfg.params && typeof cfg.params === 'object' ? cfg.params : {};
    const rtol = positiveNumber(cfg.rtol, 1e-6, 'rtol');
    const atol = positiveNumber(cfg.atol, 1e-9, 'atol');
    const maxStep = Math.min(span, optionalPositive(cfg.maxStep, span / 60, 'maxStep'));
    const initialStep = Math.min(maxStep, optionalPositive(cfg.initialStep, span / 100, 'initialStep'));
    const fixedStepSize = optionalPositive(cfg.stepSize, null, 'stepSize');
    const safety = Math.min(0.98, Math.max(0.2, positiveNumber(cfg.safety, 0.9, 'safety')));
    let stiffMethod = valid.method === 'rosenbrock';
    let switchedAt = null;
    const adaptive = stiffMethod || valid.method === 'rk45' || valid.method === 'rk45_adaptive' || valid.method === 'heun_adaptive';
    // Internal integration and output sampling have independent resolutions.
    const explicitMax = cfg.maxStep != null && String(cfg.maxStep).trim() !== '' && String(cfg.maxStep).toLowerCase() !== 'auto';
    const fixedLimit = Math.min(fixedStepSize || Infinity, explicitMax ? maxStep : Infinity);
    const stepBudget = cfg.stepBudget === undefined ? 200000 : Math.min(200000, finiteNumber(cfg.stepBudget, 'step budget'));
    assert(Number.isInteger(stepBudget) && stepBudget >= 1, 'Step budget must be a positive integer.');
    if (!adaptive && Number.isFinite(fixedLimit)) {
      assert(Math.ceil(span / fixedLimit) + points - 1 <= stepBudget,
        `Requested fixed step exceeds the browser capacity of ${stepBudget.toLocaleString()} integration steps. Increase the step or shorten the interval; the solver will not silently coarsen it.`);
    }

    const targetTimes = explicitTimes || Array.from({ length: points }, (_, i) => t0 + (t1 - t0) * i / (points - 1));
    const T = [];
    const Y = Array.from({ length: valid.y0.length }, () => []);
    let t = t0;
    let y = valid.y0.slice();
    let accepted = 0;
    let rejected = 0;
    let domainRejections = 0;
    let consecutiveDomainRejections = 0;
    let functionEvaluations = 0;
    let minStep = Infinity;
    let maxUsed = 0;
    let maxStateNorm = norm(y);
    const stepTrace = { time: [], step: [], error: [], accepted: [] };
    const traceLimit = Math.max(200, Math.min(20000, Math.floor(Number(cfg.traceLimit) || 6000)));
    function recordStep(time, stepSize, error, wasAccepted) {
      if (stepTrace.time.length >= traceLimit) return;
      stepTrace.time.push(time);
      stepTrace.step.push(Math.abs(stepSize));
      stepTrace.error.push(Number.isFinite(error) ? error : NaN);
      stepTrace.accepted.push(Boolean(wasAccepted));
    }
    const startedAt = now();

    function pushSample(time, state) {
      T.push(time);
      state.forEach((value, j) => Y[j].push(value));
    }
    function validateState(state) {
      assert(state.every(Number.isFinite), 'Solution produced a non-finite state.');
      const stateNorm = norm(state);
      maxStateNorm = Math.max(maxStateNorm, stateNorm);
      assert(stateNorm <= 1e12, 'Solution diverged beyond the browser safety bound (norm > 1e12).');
    }

    pushSample(t, y);
    let lastJacobian = null, jacobianAt = NaN;
    if (adaptive) {
      let h = Math.min(maxStep, initialStep) * direction;
      for (let index = 1; index < targetTimes.length; index += 1) {
        const target = targetTimes[index];
        let guard = 0;
        while ((direction > 0 && t < target) || (direction < 0 && t > target)) {
          if (cancelled()) return { ok: false, cancelled: true, error: 'Cancelled' };
          guard += 1;
          assert(guard <= stepBudget && accepted + rejected < stepBudget, 'Adaptive step limit reached. The problem may be stiff or unstable.');
          if (Math.abs(h) > Math.abs(target - t)) h = target - t;
          assert(t + h !== t && Number.isFinite(h), 'Step underflow: cannot advance time while satisfying the requested tolerance. Rescale time or use an independent solver.');
          let step, trialEvaluations = 0;
          const trialRhs = (at, state, parameters) => { trialEvaluations += 1; return rhs(at, state, parameters); };
          try {
            step = stiffMethod
              ? rosenbrockStep(trialRhs, t, y, h, params, rtol, atol, jacobianAt === t ? lastJacobian : null)
              : valid.method === 'heun_adaptive'
                ? heunAdaptiveStep(trialRhs, t, y, h, params, rtol, atol)
                : rk45Step(trialRhs, t, y, h, params, rtol, atol);
            if (stiffMethod) { lastJacobian = step.jacobian; jacobianAt = t; }
            else if (autoChoice && accepted > 0 && accepted % 200 === 0) {
              // Stiffness can appear during a run (Robertson): probe the current state and switch once.
              const probe = stiffAtStart(rhs, t, t1, y, params);
              if (probe.stiff) { stiffMethod = true; valid.method = 'rosenbrock'; switchedAt = { t, accepted, probe }; continue; }
            }
          } catch (error) {
            functionEvaluations += trialEvaluations;
            // A valid resident state can have an invalid intermediate RK stage.
            // Only explicitly typed numeric-domain errors after stage one are retryable.
            // Syntax errors, invalid initial states and fixed-step methods still fail.
            if (error.code !== 'FOKO_RHS_DOMAIN' || trialEvaluations <= 1 || consecutiveDomainRejections >= 32) throw error;
            consecutiveDomainRejections += 1; domainRejections += 1; rejected += 1;
            recordStep(t, h, Infinity, false);
            h *= 0.2;
            continue;
          }
          functionEvaluations += trialEvaluations;
          const acceptedStep = Number.isFinite(step.error) && step.error <= 1;
          recordStep(t, h, step.error, acceptedStep);
          if (acceptedStep) {
            t += h;
            y = step.y;
            validateState(y);
            accepted += 1;
            consecutiveDomainRejections = 0;
            minStep = Math.min(minStep, Math.abs(h));
            maxUsed = Math.max(maxUsed, Math.abs(h));
            const factor = Math.min(4, Math.max(0.15, safety * Math.pow(1 / Math.max(step.error, 1e-12), stiffMethod ? 1 / 3 : 0.2)));
            h *= factor;
            h = Math.sign(h || direction) * Math.min(Math.abs(h), maxStep);
          } else {
            rejected += 1;
            h *= Number.isFinite(step.error) ? Math.max(0.1, 0.85 * Math.pow(1 / step.error, stiffMethod ? 1 / 3 : 0.25)) : 0.1;
          }
        }
        pushSample(target, y);
        if (index % 50 === 0) progress(index / (targetTimes.length - 1), 'Solving');
      }
    } else {
      for (let index = 1; index < targetTimes.length; index += 1) {
        if (cancelled()) return { ok: false, cancelled: true, error: 'Cancelled' };
        const target = targetTimes[index];
        const interval = target - t;
        const count = Number.isFinite(fixedLimit) ? Math.max(1, Math.ceil(Math.abs(interval) / fixedLimit)) : 1;
        assert(accepted + count <= stepBudget, 'Fixed-step browser capacity limit reached; requested steps were not coarsened.');
        const h = interval / count;
        const start = t;
        for (let sub = 0; sub < count; sub += 1) {
          if (cancelled()) return { ok: false, cancelled: true, error: 'Cancelled' };
          const at = start + sub * h;
          assert(at + h !== at, 'Fixed step underflow: cannot advance time at this scale.');
          const step = fixedStep(rhs, valid.method, at, y, h, params);
          y = step.y;
          functionEvaluations += step.evaluations;
          recordStep(at, h, NaN, true);
          validateState(y);
          accepted += 1;
          minStep = Math.min(minStep, Math.abs(h));
          maxUsed = Math.max(maxUsed, Math.abs(h));
        }
        t = target;
        pushSample(target, y);
        if (index % 100 === 0) progress(index / (targetTimes.length - 1), 'Solving');
      }
    }

    const runtime = now() - startedAt;
    const rejectionRatio = rejected / Math.max(1, accepted + rejected);
    const tinyStep = Number.isFinite(minStep) && minStep < span * 1e-8;
    const stiffness = localTimescaleEvidence(rhs, { T, Y }, params);
    const warnings = [];
    if (!stiffMethod && (rejectionRatio > 0.2 || rejected > 20 || tinyStep)) warnings.push('Adaptive-step evidence indicates possible stiffness or instability. Browser RK integration is exploratory; validate with Radau, BDF, or LSODA in Python.');
    if (stiffness.likelyStiff && !stiffMethod) {
      const ratioText = Number.isFinite(stiffness.ratio) ? stiffness.ratio.toExponential(2) : 'unavailable';
      warnings.push(`Local Jacobian timescale separation is approximately ${ratioText} (heuristic threshold 1e3). ${adaptive ? 'Treat the trajectory as requiring independent stiff-solver verification.' : 'A fixed-step explicit method cannot estimate or control its local error here; do not interpret this trajectory without stiff-solver verification.'}`);
    }
    const warning = warnings.join(' ');

    return {
      ok: true,
      status: warning ? 'warning' : 'success',
      kind: 'ode',
      T,
      Y,
      vars: valid.vars,
      diagnostics: {
        method: valid.method,
        requestedMethod: autoChoice ? 'auto' : valid.method,
        autoChoice,
        switchedAt,
        accepted,
        rejected,
        domainRejections,
        rejectionRatio,
        functionEvaluations,
        runtime,
        minStep: Number.isFinite(minStep) ? minStep : 0,
        maxStep: maxUsed,
        requestedMaxStep: cfg.maxStep == null ? 'auto' : cfg.maxStep,
        requestedFixedStep: fixedStepSize,
        errorControlled: adaptive,
        outputPoints: points,
        outputGrid: explicitTimes ? 'explicit measurement times' : 'uniform output grid',
        stepBudget,
        rtol,
        atol,
        maxStateNorm,
        localTimescaleRatio: stiffness.available ? stiffness.ratio : NaN,
        stiffnessAssessment: stiffness.available ? (stiffness.likelyStiff ? 'likely local timescale separation' : 'no strong local timescale separation detected') : 'not available',
        stiffnessThreshold: stiffness.threshold || 1e3,
        stiffnessMethod: stiffness.method,
        stiffnessSamples: stiffness.samples.map(function (sample) { return `t=${Number(sample.t).toPrecision(4)}: ${Number.isFinite(sample.ratio) ? sample.ratio.toExponential(2) : 'unavailable'}`; }).join('; '),
        warning,
        stepTrace,
        stepTraceTruncated: stepTrace.time.length >= traceLimit
      },
      provenance: {
        engine: 'FokoODECore',
        browserComputed: true,
        method: valid.method,
        points,
        t0,
        t1,
        stiffnessEvidence: stiffness
      }
    };
  }

  function conservationDrift(result, weights) {
    assert(result && Array.isArray(result.Y) && result.Y.length > 0, 'conservationDrift needs an ODE result.');
    const n = result.Y.length;
    const w = weights == null ? Array(n).fill(1) : weights.map(Number);
    assert(w.length === n && w.every(Number.isFinite), 'weights must match the number of state variables.');
    const totals = result.T.map((_, i) => result.Y.reduce((sum, row, j) => sum + w[j] * row[i], 0));
    const reference = totals[0];
    const scale = Math.max(1, Math.abs(reference));
    const absolute = Math.max(...totals.map(value => Math.abs(value - reference)));
    return { reference, absolute, relative: absolute / scale, totals };
  }

  const api = {
    BROWSER_METHODS: Array.from(BROWSER_METHODS),
    EXPORT_ONLY_METHODS: Array.from(EXPORT_ONLY_METHODS),
    solveWithRhs,
    conservationDrift,
    fixedStep,
    rk45Step,
    rosenbrockStep,
    stiffAtStart,
    finiteDifferenceJacobian,
    characteristicPolynomial,
    polynomialRoots,
    localTimescaleEvidence
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoODECore = api;
}(typeof self !== 'undefined' ? self : globalThis));
