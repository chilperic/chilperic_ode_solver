#!/usr/bin/env python3
"""Coupled C3-C4 leaf: independent SciPy solution of the Fokosome leaf laboratory.

All unknowns (two temperatures, conductance, two CO2 concentrations) are solved from the raw balances with
general root finders. The browser uses a different algorithm, so agreement checks the numerics of both.

    python3 leaf_c3c4.py fokosome-leaf-record.json     # repeat a run saved in the browser
"""
import json
import sys

import numpy as np
from scipy.optimize import brentq, root

R, SIGMA, T25, P = 8.3145, 5.670374419e-8, 298.15, 101325.0
KIN = {"c3": dict(kc=404, ko=248000, kp=80, gstar=0.000193, gbs=0.001),
       "c4": dict(kc=1210, ko=292000, kp=82, gstar=0.000381679, gbs=0.003)}
DEFAULTS = dict(light=600, tair=28, rh=50, co2=420, o2=210000, supply=6, gsMax=0.6, vtot=130, gm=1, rfrac=0.015)


def conc(ubar):
    return ubar * 0.1 / (R * T25) * 1e6


def es(T):
    return 611 * np.exp(17.27 * (T - 273.15) / (T - 36))


def arr(T, ea):
    return np.exp(ea * (T - T25) / (T25 * R * T))


def peaked(T, ea, hd, ds):
    return arr(T, ea) * (1 + np.exp((T25 * ds - hd) / (R * T25))) / (1 + np.exp((T * ds - hd) / (R * T)))


def temperatures(gs, e):
    Ta = e["tair"] + 273.15
    soil = 0.3 * (0.2 + 0.8 * 0.1 * 0.1) * e["light"]
    im, ib = 0.8 * 0.85 * e["light"] + 0.3 * soil, 0.8 * 0.1 * 0.8 * e["light"] + 0.2 * soil

    def transpiration(Tm):
        return gs * (es(Tm) - e["rh"] / 100 * es(Ta)) / P

    def f(x):
        Tm, Tb = x
        return [im - 29.2 * 0.9 * (Tm - Ta) - 44440 * transpiration(Tm) - 20 * (Tm - Tb) - 0.98 * SIGMA * (Tm**4 - Ta**4),
                ib + 20 * (Tm - Tb) - 0.98 * SIGMA * (Tb**4 - Ta**4)]
    s = root(f, [Ta, Ta], tol=1e-12)
    assert np.max(np.abs(f(s.x))) < 1e-6, s.message
    return s.x[0], s.x[1], transpiration(s.x[0])


def solve(env, kin, fp, fm, fb):
    e = {**DEFAULTS, **env}
    k = KIN[kin]
    lim = e["supply"] / 1000
    gs = e["gsMax"]
    if temperatures(gs, e)[2] > lim:
        gs = brentq(lambda g: temperatures(g, e)[2] - lim, 0, e["gsMax"], xtol=1e-14)
    Tm, Tb, E = temperatures(gs, e)
    O, Ca = conc(e["o2"]), conc(e["co2"])
    vm, vb = fm * e["vtot"], fb * e["vtot"]
    Vpm = fp * e["vtot"] * peaked(Tm, 70373, 117910, 376)
    Vm, Vb = vm * peaked(Tm, 67294, 144568, 472), vb * peaked(Tb, 67294, 144568, 472)
    K = lambda T: conc(k["kc"]) * arr(T, 64200) * (1 + O / (conc(k["ko"]) * arr(T, 10500)))
    G = lambda T: k["gstar"] * arr(T, 31100) * O
    r = e["rfrac"] * (vm + vb) / 2
    Rm, Rb = r * arr(Tm, 66400), r * arr(Tb, 66400)
    gbs, gsc = k["gbs"] * 1e-5 * R * T25, gs / 1.6 * R * T25 / P
    gm = e["gm"] * 1e-5 * R * T25 * arr(Tm, 49800)
    gc = gsc * gm / (gsc + gm) if gsc > 0 else 0.0

    def vp(Cm):
        return Vpm * Cm / (conc(k["kp"]) * arr(Tm, 38300) + Cm)

    def rub(V, C, T):
        return V * (C - G(T)) / (C + K(T))

    def sheath(Cm):
        f = lambda Cs: vp(Cm) - gbs * (Cs - Cm) - rub(Vb, Cs, Tb) + Rb
        return brentq(f, 0, Cm + (Vpm + Vb + Rb) / gbs + 1, xtol=1e-10, rtol=1e-14)

    def net(Cm):
        return rub(Vm, Cm, Tm) - Rm + rub(Vb, sheath(Cm), Tb) - Rb
    hi = Ca
    while gc * (Ca - hi) - net(hi) > 0:
        hi *= 2
    Cm = brentq(lambda c: gc * (Ca - c) - net(c), 0, hi, xtol=1e-10, rtol=1e-14)
    return dict(A=net(Cm), E=E * 1000, gs=gs, TmC=Tm - 273.15, TbC=Tb - 273.15, Cm=Cm, Cs=sheath(Cm))


if __name__ == "__main__":
    rec = json.load(open(sys.argv[1]))
    for case in rec["cases"]:
        t = case["type"]
        out = solve(rec["env"], t["kin"], t["fp"], t["fm"], t["fb"])
        print(t.get("label", t["kin"]), {k: round(float(v), 6) for k, v in out.items()}, "browser A:", case["A"])
