/* Coupled C3–C4 leaf at steady state: energy balance, water supply and enzyme-limited CO2 fixation.
 * DOM-free. Written from the balances, not from a rearranged quadratic, so every term can be read off:
 *
 *   mesophyll heat     Im = cp gh (Tm - Ta) + lambda E + ua (Tm - Tb) + eps sigma (Tm^4 - Ta^4)
 *   sheath heat        Ib + ua (Tm - Tb) = eps sigma (Tb^4 - Ta^4)
 *   water              E  = gs (es(Tm) - RH es(Ta)) / P,  gs = largest value with E <= supply and gs <= gsMax
 *   sheath CO2         Vp + gbs (Cm - Cs) = Vb (Cs - g* O)/(Cs + Kc(1 + O/Ko)) - Rb
 *   leaf CO2           gc (Ca - Cm) = [Vp - gbs (Cs - Cm)] + Vm (Cm - g* O)/(Cm + Kc(1 + O/Ko)) - Rm
 *
 * gs is conductance to water vapour; the CO2 path uses gs/1.6 in series with gm. O2 in the sheath equals the
 * mesophyll value (no sheath O2 evolution). There is no light limitation: rates are PEPC- and Rubisco-limited,
 * so light acts here only as a heat load.
 */
(function (root) {
  'use strict';
  const R = 8.3145, SIGMA = 5.670374419e-8, T25 = 298.15, P = 101325, RT25 = R * T25;
  const conc = (ubar) => ubar * 0.1 / RT25 * 1e6;            // µbar -> µmol m-3 at 25 °C
  const molToMs = (g) => g * RT25 / P;                        // mol m-2 s-1 -> m s-1
  const barToMs = (g) => g * 1e-5 * RT25;                     // mol m-2 s-1 bar-1 -> m s-1
  const es = (T) => 611 * Math.exp(17.27 * (T - 273.15) / (T - 36)); // Pa, Tetens

  /* 25 °C kinetic sets and activation energies: the values bundled with the public package
     photosynthesis-climate-adaptation-model (sets named von_caemmerer_2000_* and von_caemmerer_2021_c4). */
  const KINETICS = {
    c3: { label: 'C3-type Rubisco', kc: 404, ko: 248000, kp: 80, gstar: 0.000193, gbs: 0.001 },
    c4: { label: 'C4-type Rubisco', kc: 1210, ko: 292000, kp: 82, gstar: 0.000381679, gbs: 0.003 },
  };
  const TEMP = {
    vpEa: 70373, vpHd: 117910, vpS: 376, vcEa: 67294, vcHd: 144568, vcS: 472,
    kcEa: 64200, koEa: 10500, kpEa: 38300, rEa: 66400, gsEa: 31100, gmEa: 49800,
  };
  const OPTICS = { fCanopy: 0.8, aMes: 0.85, tMes: 0.1, rMes: 0.3, aBs: 0.8, tBs: 0.1, rBs: 0.2, rhoSoil: 0.3 };
  const HEAT = { ua: 20, gh: 0.9, cp: 29.2, lambda: 44440, eps: 0.98 };
  const TYPES = {
    c3: { label: 'C3 leaf', kin: 'c3', fp: 0, fm: 1, fb: 0 },
    mid: { label: 'C3–C4 intermediate', kin: 'c3', fp: 0.20, fm: 0.55, fb: 0.25 },
    c4: { label: 'C4 leaf', kin: 'c4', fp: 0.65, fm: 0, fb: 0.35 },
  };
  const DEFAULTS = { light: 600, tair: 28, rh: 50, co2: 420, o2: 210000, supply: 6, gsMax: 0.6, vtot: 130, gm: 1, rfrac: 0.015 };

  const arr = (T, ea) => Math.exp(ea * (T - T25) / (T25 * R * T));
  const peaked = (T, ea, hd, ds) => arr(T, ea) * (1 + Math.exp((T25 * ds - hd) / RT25)) / (1 + Math.exp((T * ds - hd) / (R * T)));

  function irradiance(I) {
    const o = OPTICS;
    const soil = o.rhoSoil * ((1 - o.fCanopy) * I + o.fCanopy * o.tMes * o.tBs * I);
    return { mes: o.fCanopy * o.aMes * I + o.rMes * soil, bs: o.fCanopy * o.tMes * o.aBs * I + o.rBs * soil };
  }

  /* Leaf temperatures for a given stomatal conductance (Newton on the two heat balances). */
  function heat(gs, e) {
    const Ta = e.tair + 273.15, I = irradiance(e.light), h = HEAT, ea = e.rh / 100 * es(Ta);
    const flux = (Tm, Tb) => {
      const E = gs * (es(Tm) - ea) / P;
      const f = { E, sensible: h.cp * h.gh * (Tm - Ta), latent: h.lambda * E, exchange: h.ua * (Tm - Tb),
        lwMes: h.eps * SIGMA * (Tm ** 4 - Ta ** 4), lwBs: h.eps * SIGMA * (Tb ** 4 - Ta ** 4), inMes: I.mes, inBs: I.bs };
      f.r1 = f.inMes - f.sensible - f.latent - f.exchange - f.lwMes; f.r2 = f.inBs + f.exchange - f.lwBs; return f;
    };
    let Tm = Ta, Tb = Ta, f = flux(Tm, Tb), it = 0;
    for (; it < 60 && Math.max(Math.abs(f.r1), Math.abs(f.r2)) > 1e-9; it += 1) {
      const des = es(Tm) * 17.27 * (273.15 - 36) / (Tm - 36) ** 2;
      const a = -h.cp * h.gh - h.lambda * gs * des / P - h.ua - 4 * h.eps * SIGMA * Tm ** 3, b = h.ua, c = h.ua, d = -h.ua - 4 * h.eps * SIGMA * Tb ** 3;
      const D = a * d - b * c; const s1 = (-f.r1 * d + b * f.r2) / D, s2 = (-a * f.r2 + c * f.r1) / D;
      const k = Math.min(1, 15 / Math.max(Math.abs(s1), Math.abs(s2), 1e-12)); Tm += k * s1; Tb += k * s2; f = flux(Tm, Tb);
    }
    return Object.assign(f, { Tm, Tb, iterations: it });
  }

  /* Stomata open until water loss meets the supply, or to their maximum. */
  function openStomata(e) {
    const lim = e.supply / 1000; let h = heat(e.gsMax, e);
    if (h.E <= lim) return Object.assign(h, { gs: e.gsMax, limitedBy: 'maximum opening' });
    let lo = 0, hi = e.gsMax;
    for (let i = 0; i < 60; i += 1) { const m = (lo + hi) / 2; if (heat(m, e).E > lim) hi = m; else lo = m; }
    h = heat(lo, e); return Object.assign(h, { gs: lo, limitedBy: 'water supply' });
  }

  /* Net CO2 fixation at given temperatures and conductance. Both CO2 balances have one root each:
     fixation rises and supply falls with CO2, so bisection cannot miss it. */
  function carbon(h, e, t) {
    const k = KINETICS[t.kin], O = conc(e.o2), Ca = conc(e.co2), T = TEMP;
    const Vp25 = t.fp * e.vtot, Vm25 = t.fm * e.vtot, Vb25 = t.fb * e.vtot;
    const Vpm = Vp25 * peaked(h.Tm, T.vpEa, T.vpHd, T.vpS), Vm = Vm25 * peaked(h.Tm, T.vcEa, T.vcHd, T.vcS), Vb = Vb25 * peaked(h.Tb, T.vcEa, T.vcHd, T.vcS);
    const Km = (x) => conc(k.kc) * arr(x, T.kcEa) * (1 + O / (conc(k.ko) * arr(x, T.koEa)));
    const Kmm = Km(h.Tm), Kmb = Km(h.Tb), Kp = conc(k.kp) * arr(h.Tm, T.kpEa);
    const Gm = k.gstar * arr(h.Tm, T.gsEa) * O, Gb = k.gstar * arr(h.Tb, T.gsEa) * O;
    // respiration scales with total Rubisco, half in each compartment
    const R25 = e.rfrac * (Vm25 + Vb25) / 2, Rm = R25 * arr(h.Tm, T.rEa), Rb = R25 * arr(h.Tb, T.rEa);
    const gbs = barToMs(k.gbs), gsc = molToMs(h.gs / 1.6), gm = barToMs(e.gm) * arr(h.Tm, T.gmEa), gc = gsc > 0 ? gsc * gm / (gsc + gm) : 0;
    const at = (Cm) => {
      const Vp = Vpm * Cm / (Kp + Cm);
      // gbs Cs^2 + b Cs + c = 0 from the sheath balance; the positive root is unique
      const S = Vp + gbs * Cm + Rb, b = gbs * Kmb + Vb - S, c = -(S * Kmb + Vb * Gb);
      const q = Math.sqrt(b * b - 4 * gbs * c), Cs = b > 0 ? -2 * c / (b + q) : (q - b) / (2 * gbs);
      const leak = gbs * (Cs - Cm), VcM = Vm * (Cm - Gm) / (Cm + Kmm), VcB = Vb * (Cs - Gb) / (Cs + Kmb);
      return { Cm, Cs, Vp, leak, VcM, VcB, A: VcM + VcB - Rm - Rb, bsResidual: Vp - leak - (VcB - Rb) };
    };
    const f = (Cm) => gc * (Ca - Cm) - at(Cm).A;
    let lo = 0, hi = Ca; for (let i = 0; i < 60 && f(hi) > 0; i += 1) hi *= 2;
    const closed = f(hi) > 0; for (let i = 0; i < 90; i += 1) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    const s = at((lo + hi) / 2);
    return Object.assign(s, { uptake: gc * (Ca - s.Cm), carbonResidual: gc * (Ca - s.Cm) - s.A, unresolved: closed, Rm, Rb,
      cmUbar: s.Cm * RT25 / 1e5, csUbar: s.Cs * RT25 / 1e5, leakiness: s.Vp > 0 ? s.leak / s.Vp : null });
  }

  function solve(env, type) {
    const e = Object.assign({}, DEFAULTS, env); const t = typeof type === 'string' ? TYPES[type] : type;
    const h = openStomata(e), c = carbon(h, e, t);
    return { env: e, type: t, heat: h, carbon: c, A: c.A, E: h.E * 1000, gs: h.gs, TmC: h.Tm - 273.15, TbC: h.Tb - 273.15, wue: h.E > 0 ? c.A / (h.E * 1000) : null,
      checks: [
        { name: 'Heat balance', pass: Math.max(Math.abs(h.r1), Math.abs(h.r2)) < 1e-6, text: 'largest residual ' + Math.max(Math.abs(h.r1), Math.abs(h.r2)).toExponential(1) + ' W m⁻²' },
        { name: 'Carbon balance', pass: Math.abs(c.carbonResidual) < 1e-6 && Math.abs(c.bsResidual) < 1e-6 && !c.unresolved, text: 'CO₂ entering minus CO₂ fixed ' + Math.abs(c.carbonResidual).toExponential(1) + ', bundle sheath ' + Math.abs(c.bsResidual).toExponential(1) + ' µmol m⁻² s⁻¹' },
        { name: 'Water', pass: h.E * 1000 <= e.supply + 1e-9, text: 'loss ' + (h.E * 1000).toFixed(2) + ' of ' + e.supply + ' mmol m⁻² s⁻¹ supply; opening set by ' + h.limitedBy },
        { name: 'Physical range', pass: c.Cm > 0 && c.Cs > 0 && h.Tm > 253 && h.Tm < 333, text: 'mesophyll CO₂ ' + c.cmUbar.toFixed(0) + ' µbar, leaf ' + (h.Tm - 273.15).toFixed(1) + ' °C' },
      ] };
  }
  function sweep(env, key, xs, type) { return xs.map((x) => solve(Object.assign({}, env, { [key]: x }), type)); }

  /* Net fixation for every split of the same total capacity. Leaf temperature and stomata do not depend on the split. */
  function allocation(env, kin, n = 40) {
    const e = Object.assign({}, DEFAULTS, env), h = openStomata(e), pts = []; let best = null;
    for (let i = 0; i <= n; i += 1) for (let j = 0; j <= n - i; j += 1) {
      const t = { kin, fp: i / n, fm: j / n, fb: (n - i - j) / n }, A = carbon(h, e, t).A; const p = { fp: t.fp, fm: t.fm, fb: t.fb, A }; pts.push(p); if (!best || A > best.A) best = p;
    }
    return { points: pts, best, step: 1 / n };
  }
  const api = { DEFAULTS, TYPES, KINETICS, TEMP, OPTICS, HEAT, conc, heat, openStomata, carbon, solve, sweep, allocation };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.FokoLeaf = api;
}(typeof self !== 'undefined' ? self : globalThis));
