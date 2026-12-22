"""One integrated emblem: a germinating seedling built from his subjects.
seed coat = code braces { }, the seed inside = a T cell, left cotyledon veins = a metabolic cycle,
right cotyledon veins = a phylogeny, roots write </> (code): the main root is the slash and descends a
landscape by gradient steps (optimisation), ground = a fatty-acid chain (lipid metabolism),
light = a control loop: summing junction, light in, feedback from the leaf."""
import math, json, subprocess, glob
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]; OUT = ROOT / "site" / "assets" / "brand"
GLYPH_FILE = ROOT / "tools" / "brand" / "codyledon-glyphs.json"
GLYPHS = json.loads(GLYPH_FILE.read_text()) if GLYPH_FILE.exists() else {}
FONTS = {  # SIL OFL fonts from npm @fontsource; only needed to add new text to the glyph cache
    "fraunces": "/tmp/f3/x_fontsource-fraunces-5.3.2.tgz/package/files/fraunces-latin-400-normal.woff",
    "mono": "/tmp/f2/x_fontsource-jetbrains-mono-5.3.1.tgz/package/files/jetbrains-mono-latin-400-normal.woff",
    "mono700": "/tmp/f2/x_fontsource-jetbrains-mono-5.3.1.tgz/package/files/jetbrains-mono-latin-700-normal.woff",
}
FR = "fraunces"; JB = "mono"
def T(font, text, size, x=0, y=0):
    """Text as SVG path data, from the cached outlines in tools/brand/codyledon-glyphs.json.
    A missing entry is made with opentype.js (/tmp/f2/txt.js) and added to the cache."""
    key = f"{font}|{text}|{size}"
    if key not in GLYPHS:
        GLYPHS[key] = json.loads(subprocess.check_output(["node", "/tmp/f2/txt.js", FONTS[font], text, str(size), "0", "0"]))
        GLYPH_FILE.write_text(json.dumps(GLYPHS, ensure_ascii=False, indent=0))
    g = GLYPHS[key]
    return {"d": _shift(g["d"], x, y), "adv": g["adv"]}
def _shift(d, x, y):
    import re
    out = []; toks = re.findall(r"[MLQCZ]|-?[0-9.]+", d); i = 0; cmd = None; k = 0
    for t in toks:
        if t in "MLQCZ": cmd = t; k = 0; out.append(t); continue
        v = float(t) + (x if k % 2 == 0 else y); k += 1; out.append(f"{v:.2f}")
    return " ".join(out)
BG='#13232b'; CR='#f3eee2'; GOLD='#e6b450'; LEAF='#4f9f6a'; LEAF2='#3d8a5a'; TEAL='#7ccfd6'; PINK='#e889b5'; VIO='#9b86d6'; MUTE='#8aa3ad'
def P(pts,z=False): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+('Z' if z else '')
def leafpts(px,py,L,ang,w=.40,n=80):
    a=math.radians(ang);ux,uy=math.cos(a),math.sin(a);nx,ny=-uy,ux; pts=[]
    for i in range(n+1):
        t=2*math.pi*i/n; u=(1-math.cos(t))/2; ww=w*L*math.sin(t)*(1-.25*u)*(1 if t<math.pi else 1)
        pts.append((px+L*u*ux+ww*nx,py+L*u*uy+ww*ny))
    return pts
def along(px,py,L,ang,f,g):
    a=math.radians(ang);ux,uy=math.cos(a),math.sin(a);nx,ny=-uy,ux; return (px+L*f*ux+L*g*nx,py+L*f*uy+L*g*ny)
def emblem(ox=0,oy=0):
    o=[]; cx=200+ox
    # code: below ground the roots write </>. The main root is the slash; it descends a landscape by
    # gradient steps (optimisation) to the gold minimum; two lateral roots bend into the angle brackets.
    mx,my=cx-34,346+oy
    for k,(a,b) in enumerate(((78,30),(58,22),(40,15),(24,9),(11,4.5))):
        o.append(f'<ellipse cx="{mx}" cy="{my}" rx="{a}" ry="{b}" fill="none" stroke="{TEAL}" stroke-opacity="{.16+.09*k:.2f}" stroke-width="1"/>')
    # ground = a fatty-acid chain in skeletal form (the lipid project): a zigzag carbon backbone ending in COOH
    zz=[(cx-138+i*17,(250 if i%2 else 243)+oy) for i in range(17)]
    o.append(f'<path d="{P(zz)}" stroke="{CR}" stroke-opacity=".32" stroke-width="1.3" fill="none" stroke-linejoin="round"/>')
    ex,ey=zz[-1]; o.append(f'<path d="M{ex} {ey}L{ex+9} {ey-12}M{ex+3} {ey+1}L{ex+12} {ey-11}M{ex} {ey}L{ex+15} {ey+3}" stroke="{CR}" stroke-opacity=".4" stroke-width="1.2" fill="none"/>')
    ol=T('mono','O',9,ex+9,ey-14); oh=T('mono','OH',9,ex+17,ey+7)
    o.append(f'<path d="{ol["d"]}" fill="{CR}" fill-opacity=".5"/><path d="{oh["d"]}" fill="{CR}" fill-opacity=".5"/>')
    path=[(cx,284+oy),(cx-4,298+oy),(cx-11,311+oy),(cx-19,323+oy),(cx-26,334+oy),(mx,my)]
    o.append(f'<path d="{P(path)}" stroke="{CR}" stroke-opacity=".9" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
    o.append(''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2" fill="{CR}"/>' for x,y in path[1:-1])+f'<circle cx="{mx}" cy="{my}" r="4.2" fill="{GOLD}"/>')
    # the brackets < and > stand either side of the root's slash, each drawn as a saddle of a flow
    for (x0,ap,sg) in ((cx-54,cx-80,-1),(cx+20,cx+46,1)):
        o.append(f'<path d="M{x0} {300+oy}L{ap} {322+oy}L{x0} {344+oy}" stroke="{GOLD}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
        # each bracket is a saddle: apex = fixed point, upper arm = stable manifold (flow in),
        # lower arm = unstable manifold (flow out); hyperbolic orbits fill the bracket's opening
        ay=322+oy; L=math.hypot(x0-ap,22)
        e1=((x0-ap)/L,(300+oy-ay)/L); e2=((x0-ap)/L,(344+oy-ay)/L)
        for K,op in ((60,.8),(200,.5)):
            us=[L*.95*(1-i/60)+(K/(L*.95))*(i/60) for i in range(61)]
            pts=[(ap+u*e1[0]+K/u*e2[0], ay+u*e1[1]+K/u*e2[1]) for u in us]
            o.append(f'<path d="{P(pts)}" stroke="{TEAL}" stroke-opacity="{op}" stroke-width="1.1" fill="none"/>')
            u0=math.sqrt(K); q0=(ap+u0*e1[0]+K/u0*e2[0], ay+u0*e1[1]+K/u0*e2[1]); u1=u0*.9; q1=(ap+u1*e1[0]+K/u1*e2[0], ay+u1*e1[1]+K/u1*e2[1])
            an=math.atan2(q1[1]-q0[1],q1[0]-q0[0])
            o.append(f'<path d="M{q1[0]-4*math.cos(an-.6):.1f} {q1[1]-4*math.sin(an-.6):.1f}L{q1[0]:.1f} {q1[1]:.1f}L{q1[0]-4*math.cos(an+.6):.1f} {q1[1]-4*math.sin(an+.6):.1f}" stroke="{TEAL}" stroke-width="1.1" fill="none" stroke-linecap="round"/>')
        def chev(px,py,qx,qy,col):
            a=math.atan2(qy-py,qx-px); mx2,my2=(px+qx)/2,(py+qy)/2
            return f'<path d="M{mx2-6*math.cos(a-.55):.1f} {my2-6*math.sin(a-.55):.1f}L{mx2:.1f} {my2:.1f}L{mx2-6*math.cos(a+.55):.1f} {my2-6*math.sin(a+.55):.1f}" stroke="{col}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        o.append(f'<circle cx="{ap}" cy="{ay}" r="2.6" fill="{BG}" stroke="{GOLD}" stroke-width="1.5"/>')
    # the slash is a gradient flow: arrows down the root toward the minimum
    for i in (1,3):
        (px,py),(qx,qy)=path[i],path[i+1]; a=math.atan2(qy-py,qx-px); mx2,my2=(px+qx)/2,(py+qy)/2
        o.append(f'<path d="M{mx2-5*math.cos(a-.6):.1f} {my2-5*math.sin(a-.6):.1f}L{mx2:.1f} {my2:.1f}L{mx2-5*math.cos(a+.6):.1f} {my2-5*math.sin(a+.6):.1f}" stroke="{CR}" stroke-width="1.4" fill="none" stroke-linecap="round"/>')
    # stem
    top=(cx,158+oy)
    o.append(f'<path d="M{cx} {246+oy}C{cx-6} {220+oy} {cx+7} {190+oy} {top[0]} {top[1]}" stroke="{LEAF}" stroke-width="6" fill="none" stroke-linecap="round"/>')
    # left cotyledon: metabolic cycle in its veins
    L1=118; a1=-158; lp=leafpts(*top,L1,a1)
    o.append(f'<path d="{P(lp,True)}" fill="{LEAF}"/>')
    o.append(f'<path d="M{top[0]} {top[1]}L{along(*top,L1,a1,.95,0)[0]:.1f} {along(*top,L1,a1,.95,0)[1]:.1f}" stroke="{CR}" stroke-opacity=".75" stroke-width="1.4"/>')
    cc=along(*top,L1,a1,.55,0); r=16; nodes=[(cc[0]+r*math.cos(2*math.pi*k/7+.3),cc[1]+r*.8*math.sin(2*math.pi*k/7+.3)) for k in range(7)]
    o.append(f'<path d="{P(nodes,True)}" stroke="{CR}" stroke-opacity=".8" stroke-width="1.3" fill="none"/>')
    for k in (0,3,5): 
        e=along(*top,L1,a1,.3+.1*k,.28 if k%2 else -.28); o.append(f'<path d="M{nodes[k][0]:.1f} {nodes[k][1]:.1f}L{e[0]:.1f} {e[1]:.1f}" stroke="{CR}" stroke-opacity=".55" stroke-width="1"/><circle cx="{e[0]:.1f}" cy="{e[1]:.1f}" r="1.8" fill="{CR}" fill-opacity=".7"/>')
    for x,y in nodes: o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="2.6" fill="{GOLD}"/>')
    # arrowhead on the cycle (direction of flux)
    # right cotyledon: phylogeny veins
    L2=118; a2=-22; rp=leafpts(*top,L2,a2)
    o.append(f'<path d="{P(rp,True)}" fill="{LEAF2}"/>')
    def br(f0,g0,f1,g1,w=1.3): 
        a=along(*top,L2,a2,f0,g0); b=along(*top,L2,a2,f1,g1); return f'<path d="M{a[0]:.1f} {a[1]:.1f}L{b[0]:.1f} {b[1]:.1f}" stroke="{CR}" stroke-opacity=".8" stroke-width="{w}" stroke-linecap="round"/>'
    o.append(br(0,0,.9,0,1.4))
    for f,s in ((.25,1),(.42,-1),(.6,1)):
        o.append(br(f,0,f+.16,.2*s)); o.append(br(f+.16,.2*s,f+.27,.29*s,1)); o.append(br(f+.16,.2*s,f+.3,.13*s,1))
        for tip in ((f+.27,.29*s),(f+.3,.13*s)):
            p=along(*top,L2,a2,*tip); o.append(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="2.2" fill="{VIO}"/>')
    # dynamical systems: the leaf junction is a saddle. The stem is its stable manifold (flow up into the
    # node), the two midribs its unstable manifold (flow out along the leaves); hyperbolic orbits pass
    # between them. The dashed line above the node continues the stem as the unstable branch of a pitchfork.
    def rot(u, v, a=-20):
        r = math.radians(a); return (top[0] + u * math.cos(r) - v * math.sin(r), top[1] + u * math.sin(r) + v * math.cos(r))
    for sgx, sgy, kk in ((1, -1, 420), (-1, -1, 420), (1, -1, 900), (-1, -1, 900), (1, 1, 1500), (-1, 1, 1500), (1, 1, 2600), (-1, 1, 2600)):
        pts = [(sgx * u, sgy * kk / u) for u in [6 + i * 1.2 for i in range(140)] if (kk / u < 100 if sgy < 0 else kk / u < 82) and kk / u > (12 if sgy < 0 else 34)]
        
        pts = [ (top[0] + x_, top[1] + y_) for x_, y_ in pts]
        if len(pts) > 3:
            o.append(f'<path d="{P(pts)}" fill="none" stroke="{TEAL}" stroke-opacity=".5" stroke-width="1"/>')
            m = pts[len(pts) // 2]; m2 = pts[len(pts) // 2 + 1]; a = math.atan2(m2[1] - m[1], m2[0] - m[0])
            if sgy < 0: a = a  # orbits move away from the stem axis: along increasing |u|
            o.append(f'<path d="M{m[0] - 4 * math.cos(a - .5):.1f} {m[1] - 4 * math.sin(a - .5):.1f}L{m[0]:.1f} {m[1]:.1f}L{m[0] - 4 * math.cos(a + .5):.1f} {m[1] - 4 * math.sin(a + .5):.1f}" stroke="{TEAL}" stroke-opacity=".8" stroke-width="1.1" fill="none"/>')
    o.append(f'<path d="M{top[0]} {top[1] - 6}V{top[1] - 54}" stroke="{CR}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="3 3"/>')
    o.append(f'<path d="M{top[0] - 4} {top[1] + 30}L{top[0]} {top[1] + 23}L{top[0] + 4} {top[1] + 30}" stroke="{CR}" stroke-width="1.6" fill="none" stroke-linecap="round"/>')
    for ang in (a1, a2):
        q = along(*top, 118, ang, .5, 0); d = math.radians(ang)
        o.append(f'<path d="M{q[0] - 5 * math.cos(d - .5):.1f} {q[1] - 5 * math.sin(d - .5):.1f}L{q[0]:.1f} {q[1]:.1f}L{q[0] - 5 * math.cos(d + .5):.1f} {q[1] - 5 * math.sin(d + .5):.1f}" stroke="{CR}" stroke-width="1.6" fill="none" stroke-linecap="round"/>')
    o.append(f'<circle cx="{top[0]}" cy="{top[1]}" r="4.2" fill="{BG}" stroke="{CR}" stroke-width="1.6"/>')
    # seed coat split open as code braces around a T cell
    sc=(cx,268+oy)
    bl=T('fraunces','{',64,sc[0]-46,sc[1]+20); brr=T('fraunces','}',64,sc[0]+20,sc[1]+20)
    o.append(f'<path d="{bl["d"]}" fill="{GOLD}" transform="rotate(-14 {sc[0]-34} {sc[1]})"/><path d="{brr["d"]}" fill="{GOLD}" transform="rotate(14 {sc[0]+32} {sc[1]})"/>')
    o.append(f'<circle cx="{sc[0]}" cy="{sc[1]}" r="17" fill="{BG}" stroke="{PINK}" stroke-width="2.6"/><circle cx="{sc[0]+2}" cy="{sc[1]+1}" r="10.5" fill="{VIO}" fill-opacity=".85"/>')
    for k in range(10):
        a=2*math.pi*k/10+.2; bx,by=sc[0]+17*math.cos(a),sc[1]+17*math.sin(a); tx,ty=sc[0]+23*math.cos(a),sc[1]+23*math.sin(a)
        nx_,ny_=-math.sin(a)*3,math.cos(a)*3
        o.append(f'<path d="M{bx:.1f} {by:.1f}L{tx:.1f} {ty:.1f}M{tx:.1f} {ty:.1f}l{nx_+3*math.cos(a):.1f} {ny_+3*math.sin(a):.1f}M{tx:.1f} {ty:.1f}l{-nx_+3*math.cos(a):.1f} {-ny_+3*math.sin(a):.1f}" stroke="{PINK}" stroke-width="1.3" stroke-linecap="round"/>')
    # control loop: sun as a summing junction, light in, feedback from the leaf
    sj=(cx+122,64+oy)
    o.append(f'<circle cx="{sj[0]}" cy="{sj[1]}" r="13" fill="none" stroke="{GOLD}" stroke-width="2"/><path d="M{sj[0]-9} {sj[1]-9}L{sj[0]+9} {sj[1]+9}M{sj[0]+9} {sj[1]-9}L{sj[0]-9} {sj[1]+9}" stroke="{GOLD}" stroke-width="1.5"/>')
    for k in range(8):
        a=2*math.pi*k/8; o.append(f'<path d="M{sj[0]+18*math.cos(a):.1f} {sj[1]+18*math.sin(a):.1f}L{sj[0]+24*math.cos(a):.1f} {sj[1]+24*math.sin(a):.1f}" stroke="{GOLD}" stroke-width="1.6" stroke-linecap="round"/>')
    tgt=along(*top,L2,a2,.8,-.15)
    o.append(f'<path d="M{sj[0]-10} {sj[1]+16}L{tgt[0]+3:.1f} {tgt[1]-6:.1f}" stroke="{GOLD}" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M{tgt[0]+3:.1f} {tgt[1]-6:.1f}l1 -9M{tgt[0]+3:.1f} {tgt[1]-6:.1f}l8 -4" stroke="{GOLD}" stroke-width="1.6" stroke-linecap="round"/>')
    lt=along(*top,L1,a1,.75,.22)
    o.append(f'<path d="M{lt[0]:.1f} {lt[1]-4:.1f}C{lt[0]-10:.1f} {sj[1]-70:.1f} {sj[0]-20} {sj[1]-60} {sj[0]-3} {sj[1]-15}" stroke="{TEAL}" stroke-width="1.5" fill="none" stroke-opacity=".9"/><path d="M{sj[0]-3} {sj[1]-15}l-7 -5M{sj[0]-3} {sj[1]-15}l1 -9" stroke="{TEAL}" stroke-width="1.5" stroke-linecap="round"/>')
    mn=T('mono700','−',14,sj[0]-22,sj[1]-16); o.append(f'<path d="{mn["d"]}" fill="{TEAL}"/>')
    return ''.join(o)
INK_LIGHT = "#16303a"

def themed(svg, light):
    """Light-background version: cream line work becomes ink, the cell's background becomes white."""
    return svg.replace(CR, INK_LIGHT).replace(f'fill="{BG}"', 'fill="#ffffff"') if light else svg

def emblem_svg(bg=True, light=False):
    back = f'<rect width="400" height="400" rx="92" fill="{BG}"/>' if bg else ""
    body = themed(emblem(0, 6), light)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 20 320 380" role="img" aria-label="Codyledon">'
            f'<title>Codyledon</title>{back}{body}</svg>\n') if not bg else (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="Codyledon"><title>Codyledon</title>'
            f'{back}<g transform="translate(26 8) scale(.87)">{body}</g></svg>\n')

def icon_svg():
    """Small sizes: the two cotyledons, the seed braces and the cell, and the roots' </> below; no fine detail."""
    o = [f'<rect width="64" height="64" rx="15" fill="{BG}"/>', '<g transform="translate(0 -7)">',
         f'<path d="M32 44C31 38 33 31 32 25" stroke="{LEAF}" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
         f'<path d="{P(leafpts(32, 25, 24, -158, .46), True)}" fill="{LEAF}"/>',
         f'<path d="{P(leafpts(32, 25, 24, -22, .46), True)}" fill="{LEAF2}"/>',
         f'<path d="M24 38q-3.5 0-3.5 3.5t-3 3.5q3 0 3 3.5t3.5 3.5M40 38q3.5 0 3.5 3.5t3 3.5q-3 0-3 3.5t-3.5 3.5" stroke="{GOLD}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
         f'<circle cx="32" cy="45" r="4.8" fill="{VIO}" stroke="{PINK}" stroke-width="1.7"/>', '</g>',
         f'<path d="M24 50L19 55L24 60M40 50L45 55L40 60" stroke="{GOLD}" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
         f'<path d="M34.5 50L29.5 60" stroke="{CR}" stroke-width="2.1" stroke-linecap="round"/>']
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Codyledon"><title>Codyledon</title>{"".join(o)}</svg>\n'

def lockup_svg(light=False):
    bgc = "#fbf8f2" if light else BG; ink = INK_LIGHT if light else CR
    o = [f'<rect width="1000" height="400" fill="{bgc}"/>', themed(emblem(10, 0), light)]
    g = T('fraunces', 'Codyledon', 96, 430, 222); o.append(f'<path d="{g["d"]}" fill="{ink}"/>')
    t = T('mono', 'CODE · CELLS · PLANTS · LIPIDS · EVOLUTION · OPTIMISATION · CONTROL', 11.5, 434, 262)
    o.append(f'<path d="{t["d"]}" fill="{"#5b6f78" if light else MUTE}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 400" role="img" aria-label="Codyledon"><title>Codyledon</title>{"".join(o)}</svg>\n'

def social_svg():
    o = [f'<rect width="1200" height="630" fill="{BG}"/>', f'<g transform="translate(70 75) scale(1.25)">{emblem(0, 0)}</g>']
    g = T('fraunces', 'Codyledon', 120, 560, 330); o.append(f'<path d="{g["d"]}" fill="{CR}"/>')
    t = T('mono', 'models of living systems you can run in the browser', 18, 566, 384); o.append(f'<path d="{t["d"]}" fill="{MUTE}"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">{"".join(o)}</svg>\n'

if __name__ == "__main__":
    # Retired 22 Dec 2026: the logo now comes from chilperic.github.io tools/logo_family.py --codyledon <this repo>,
    # which imports T() (outlined text) from here. The first seedling emblem can still be written with --old.
    import sys
    if "--old" not in sys.argv:
        sys.exit("retired: run tools/logo_family.py in chilperic.github.io (or pass --old)")
    files = {"codyledon-emblem.svg": emblem_svg(), "codyledon-emblem-clear.svg": emblem_svg(bg=False),
             "codyledon-emblem-clear-light.svg": emblem_svg(bg=False, light=True), "codyledon-icon.svg": icon_svg(),
             "codyledon-lockup-dark.svg": lockup_svg(), "codyledon-lockup.svg": lockup_svg(True), "codyledon-social.svg": social_svg()}
    for n, s_ in files.items(): (OUT / n).write_text(s_, encoding="utf-8")
    print("wrote", ", ".join(files))
