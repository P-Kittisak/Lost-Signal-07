"""Chapter 3. Usage: blender -b -P ch3.py -- lab|reactor|reactor_mirror"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import lib
from kit import COOL, D, RED, TEAL, figure
from lib import area, box, cable, ellipsoid, mat, point, tube

what = sys.argv[sys.argv.index("--") + 1]
lib.reset()
W = 768
X = lambda p: kit.px(p, W)
m = kit.Mats()
ring = lambda x, y, z, r, t, mt, n=30: tube([(x + r * math.cos(a), y + r * math.sin(a), z) for a in [math.tau * k / n for k in range(n)]], t, mt, cyclic=True)

if what == "lab":
    LAMPS = (-5.3, 0.1, 5.6)
    kit.shell(m, 16, (-7.7, -4.45, 4.35, 7.72), LAMPS)
    kit.side_door(m, X(48), m.black)
    kit.side_door(m, X(720), m.black)
    kit.node(m, X(132))
    pad = mat("pad", "2a3e5d", 0.8)
    for i, p in enumerate((222, 306, 390, 474, 558)):
        x = X(p)
        # seat, back, arm rests, and a ring that comes down over the head
        box((x, 1.7, 0.2), (0.62, 0.6, 0.4), m.wall2, 0.05)
        box((x, 1.62, 0.47), (0.7, 0.66, 0.13), pad, 0.05)
        box((x, 1.98, 0.94), (0.66, 0.14, 0.94), pad, 0.06, rot=(-0.12, 0, 0))
        for s in (-1, 1):
            box((x + s * 0.4, 1.62, 0.68), (0.1, 0.6, 0.07), m.steel, 0.02)
            box((x + s * 0.4, 1.8, 0.42), (0.07, 0.1, 0.5), m.steel)
        box((x, 2.2, 1.68), (0.34, 0.1, 0.2), m.black, 0.02)
        ring(x, 1.75, 2.02, 0.3, 0.05, m.steel)
        ring(x, 1.75, 1.975, 0.24, 0.022, m.cyan)
        tube([(x, 2.05, 2.02), (x, 2.4, 2.3), (x, 2.55, 3.2)], 0.05, m.steel)
        cable((x + 0.2, 2.3, 2.1), (X(636), D - 0.3, 2.7), 0.16 + 0.05 * i, 0.03, m.black)
    # the core: a column where all five meet
    cx = X(636)
    tube([(cx, D - 0.5, 0.0), (cx, D - 0.5, 0.5)], 0.42, m.wall2)
    tube([(cx, D - 0.5, 0.5), (cx, D - 0.5, 2.5)], 0.26, mat("coreglass", "12444f", 0.2, emit=0.9))
    for k in range(5):
        ring(cx, D - 0.5, 0.75 + k * 0.38, 0.29, 0.045, m.steel)
        ring(cx, D - 0.5, 0.93 + k * 0.38, 0.27, 0.022, m.cyan)
    tube([(cx, D - 0.5, 2.5), (cx, D - 0.5, 3.2)], 0.38, m.wall2)
    box((cx, 1.55, 0.95), (0.6, 0.3, 0.06), m.steel, 0.02, rot=(0.35, 0, 0))
    box((cx, 1.6, 0.46), (0.3, 0.2, 0.92), m.wall2, 0.03)
    # a clean print of the crew photograph, high on the wall
    box((X(180), D - 0.12, 1.95), (0.5, 0.05, 0.36), m.steel, 0.012)
    box((X(180), D - 0.16, 1.95), (0.43, 0.01, 0.29), m.white)
    for k in range(5):
        box((X(180) - 0.16 + k * 0.08, D - 0.17, 1.92), (0.045, 0.01, 0.15), (m.wall, m.white, m.pipe, m.wall2, m.redpipe)[k])
    lib.world((0.08, 0.13, 0.2), 0.32)
    for x, e in zip(LAMPS, (44, 56, 40)):
        area((x, 1.2, 3.04), (x, 1.45, 0), 1.4, e, COOL, 0.3)
    point((cx, 1.5, 1.5), 16, TEAL)
    for p in (222, 306, 390, 474, 558):
        point((X(p), 1.5, 1.8), 1.6, TEAL)
    kit.deck_light(16)
    cable((-6.0, -0.6, 4.4), (-1.5, -0.6, 3.7), 0.6, 0.05, m.fg)
    kit.finish("lab", W, 0.15)
else:
    mirror = what.endswith("mirror")
    LAMPS = (-6.0, 5.2)
    kit.shell(m, 16, (-7.7, -4.3, 2.6, 7.72), LAMPS)
    kit.side_door(m, X(48), m.black)
    kit.side_door(m, X(720), m.black)
    kit.node(m, X(134))
    # the reactor behind its curved glass
    cx = X(350)
    r = 1.62
    tube([(cx, D + 0.3, -0.1), (cx, D + 0.3, 0.42)], r + 0.14, m.wall2)
    tube([(cx, D + 0.3, 2.62), (cx, D + 0.3, 3.2)], r + 0.14, m.wall2)
    glass = mat("rglass", "57367f" if mirror else "12444f", 0.12, emit=0.32 if mirror else 0.5)
    tube([(cx, D + 0.3, 0.4), (cx, D + 0.3, 2.64)], r, glass)
    for z in (0.44, 2.6):
        ring(cx, D + 0.3, z, r + 0.07, 0.06, m.steel, 48)
    for a in (-2.5, -2.05, -1.57, -1.09, -0.64):
        gx, gy = cx + (r + 0.03) * math.cos(a), D + 0.3 + (r + 0.03) * math.sin(a)
        tube([(gx, gy, 0.42), (gx, gy, 2.62)], 0.035, m.steel)
    if not mirror:
        # fuel columns shining through
        for k, h in enumerate((1.0, 1.6, 0.4, 1.35, 0.7)):
            x = cx - 0.86 + k * 0.43
            y = D + 0.3 - math.sqrt(max(0.05, r * r - (x - cx) ** 2)) - 0.02
            tube([(x, y, 0.55), (x, y, 0.55 + h)], 0.05, m.cyan)
    else:
        for k, who in enumerate(("ilse", "noor", "sora", "tham", "dom")):
            x = cx - 1.08 + k * 0.54
            y = D + 0.3 - math.sqrt(r * r - (x - cx) ** 2) - 0.2
            figure(who, x, y, dict(lean=0, head=2, arm_l=2, arm_r=2, elb_l=6, elb_r=6, leg_l=0, leg_r=0, knee_l=0, knee_r=0, dz=0.0), 90, z=0.44)
        area((cx, 0.4, 2.4), (cx, 1.4, 1.4), 1.4, 46, (0.58, 0.28, 1.0))
    # control rod desk
    dx = X(566)
    box((dx, D - 0.5, 0.46), (1.9, 0.7, 0.92), m.wall2, 0.04)
    box((dx, D - 0.62, 0.97), (1.95, 0.7, 0.06), m.steel, 0.02, rot=(0.22, 0, 0))
    for k in range(5):
        x = dx - 0.72 + k * 0.36
        h = (0.2, 0.5, 0.1, 0.36, 0.62)[k]
        box((x, D - 0.2, 1.7), (0.16, 0.1, 1.1), m.black, 0.02)
        box((x, D - 0.27, 1.25 + h), (0.2, 0.08, 0.1), m.redpipe, 0.02)
        box((x, D - 0.9, 1.05), (0.12, 0.1, 0.12), m.red if k in (1, 3) else m.black, 0.02, rot=(0.22, 0, 0))
    # what is left of the chart
    box((X(484), D - 0.16, 1.72), (0.7, 0.08, 0.8), m.steel, 0.02)
    for a, b in ((0.0, 0.3), (-0.15, -0.1), (0.18, -0.2), (0.02, -0.32)):
        box((X(484) + a, D - 0.22, 1.72 + b), (0.22, 0.02, 0.18), m.white, rot=(0, a * 4 + 0.3, 0))
    for z, t, mt in ((2.75, 0.09, m.steel), (2.94, 0.06, m.redpipe)):
        tube([(cx + 1.7, D - 0.25, z), (7.0, D - 0.25, z)], t, mt)
    lib.world((0.08, 0.13, 0.2) if not mirror else (0.08, 0.07, 0.16), 0.3)
    for x, e in zip(LAMPS, (34, 62) if not mirror else (20, 34)):
        area((x, 1.2, 3.04), (x, 1.45, 0), 1.2, e, COOL, 0.3)
    if not mirror:
        area((cx, 0.9, 1.6), (cx, -1.0, 0.4), 1.8, 20, TEAL)
        point((cx, 0.7, 1.5), 12, TEAL)
    area((X(484), 1.3, 2.6), (X(484), D, 1.6), 0.4, 8, RED)
    kit.deck_light(16)
    tube([(-2.95, -0.6, -1.5), (-2.95, -0.6, 5)], 0.12, m.fg)
    cable((1.2, -0.6, 3.7), (6.2, -0.6, 4.4), 0.7, 0.05, m.fg)
    kit.finish(what, W, 0.18)
