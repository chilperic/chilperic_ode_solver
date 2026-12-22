"""Reference values for the browser Rosenbrock solver, computed with SciPy Radau at tight tolerance.

Run: python3 tests/stiff_reference.py > tests/stiff-reference.json
"""
import json
import numpy as np
from scipy.integrate import solve_ivp

def robertson(t, y):
    a, b, c = y
    return [-0.04 * a + 1e4 * b * c, 0.04 * a - 1e4 * b * c - 3e7 * b * b, 3e7 * b * b]

def vdp(mu):
    return lambda t, y: [y[1], mu * (1 - y[0] ** 2) * y[1] - y[0]]

def oregonator(t, y):  # Field-Noyes, Hairer & Wanner II test problem
    a, b, c = y
    return [77.27 * (b + a * (1 - 8.375e-6 * a - b)), (c - (1 + a) * b) / 77.27, 0.161 * (a - c)]

cases = {
    "robertson": dict(f=robertson, y0=[1, 0, 0], t1=40.0),
    "vdp1000": dict(f=vdp(1000.0), y0=[2, 0], t1=1000.0),
    "oregonator": dict(f=oregonator, y0=[1, 2, 3], t1=30.0),
}
out = {}
for name, c in cases.items():
    times = list(np.linspace(0, c["t1"], 9))
    s = solve_ivp(c["f"], (0, c["t1"]), c["y0"], method="Radau", rtol=1e-11, atol=1e-13, t_eval=times)
    assert s.success, name
    out[name] = {"y0": c["y0"], "t1": c["t1"], "times": times, "Y": s.y.tolist(), "nfev": int(s.nfev)}
print(json.dumps(out, indent=1))
