"""Crew quarters hall. Usage: blender -b -P quarters.py -- dark|lit"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body
import kit
import lib
from kit import COOL, D, RED, TEAL
from lib import area, box, cable, ellipsoid, mat, point, tube

lit = sys.argv[sys.argv.index("--") + 1] == "lit"
W = 960
lib.reset()
m = kit.Mats(lit)
LAMPS = (-6.5, -1.1, 3.9, 7.6)
kit.shell(m, 20, (-8.35, -5.15, -2.44, 0.27, 5.2, 9.5), LAMPS)
X = [(px - W / 2) / 48 for px in (168, 298, 428, 558, 846)]

# the way back
box((-9.15, D - 0.2, 1.4), (1.3, 0.4, 2.8), m.rib, 0.06)
ellipsoid((-9.15, D - 0.38, 1.3), (0.54, 0.05, 0.54), m.wall2)
tube([(-9.15 + 0.56 * math.cos(a), D - 0.42, 1.3 + 0.56 * math.sin(a)) for a in [math.tau * k / 32 for k in range(32)]], 0.06, m.steel, cyclic=True)

off = mat("off", "20304b", 0.4)
for i, x in enumerate(X):
    box((x, D - 0.16, 1.18), (1.36, 0.3, 2.36), m.rib, 0.05)
    box((x, D - 0.3, 1.1), (1.08, 0.1, 2.14), m.wall2, 0.04)
    box((x, D - 0.36, 1.62), (0.7, 0.04, 0.5), m.wall, 0.03)
    box((x + 0.38, D - 0.38, 1.05), (0.09, 0.08, 0.24), m.steel, 0.01)
    box((x, D - 0.33, 2.24), (0.42, 0.04, 0.07), off if i == 3 else m.red)
    box((x - 0.86, D - 0.12, 1.62), (0.24, 0.05, 0.3), m.black, 0.01)
# room 5 is held shut from out here
bx = X[4]
box((bx, D - 0.44, 1.32), (1.5, 0.08, 0.13), m.steel, 0.02)
for s in (-1, 1):
    box((bx + s * 0.7, D - 0.42, 1.32), (0.12, 0.14, 0.26), m.redpipe, 0.02)

# sound meter at 640 px
gx = (640 - W / 2) / 48
box((gx, D - 0.2, 1.62), (0.52, 0.14, 0.62), m.steel, 0.04)
box((gx, D - 0.28, 1.7), (0.42, 0.02, 0.3), m.white)
tube([(gx + 0.13 * math.cos(a), D - 0.3, 1.6 + 0.2 * math.sin(a)) for a in [math.pi * (0.2 + 0.6 * k / 10) for k in range(11)]], 0.01, m.black)
tube([(gx, D - 0.3, 1.58), (gx - 0.15, D - 0.3, 1.7)], 0.014, m.redpipe)

for x, w, h in ((-7.75, 0.5, 0.36), (1.0, 0.55, 0.5), (4.35, 0.6, 0.42)):
    box((x + 0.05, D - 0.42, h / 2), (w, 0.5, h), m.wall2, 0.04)
box((-0.36, D - 0.36, 0.09), (0.3, 0.22, 0.14), m.cloth, 0.05)

# body 106
body.build(dict(lean=-14, head=30, arm_l=10, arm_r=22, elb_l=24, elb_r=48, leg_l=78, leg_r=84, knee_l=30, knee_r=12, dz=-0.79),
           loc=(bx - 0.1, D - 0.72, 0), yaw=62, wound=True)

if lit:
    lib.world((0.06, 0.1, 0.17), 0.3)
    for x, e in zip(LAMPS, (14, 10, 26, 95)):
        area((x, 1.3, 3.04), (x, 1.45, 0), 1.1, e, COOL, 0.3)
    area((bx, 0.2, 1.8), (bx, D - 0.7, 0.5), 0.6, 9, COOL)
    ex = 0.2
else:
    lib.world((0.05, 0.09, 0.16), 0.32)
    for x in X[:3]:
        area((x, D - 0.6, 2.3), (x, D - 0.7, 0), 0.35, 5.5, RED)
    area((-9.1, 0.8, 2.6), (-8.6, 1.9, 0), 0.6, 16, TEAL)
    area((gx, 1.6, 2.2), (gx, D, 1.5), 0.3, 1.8, COOL)
    ex = 0.45
kit.deck_light(20)
tube([(5.6, -0.6, -1.5), (5.6, -0.6, 5)], 0.13, m.fg)
cable((-7.0, -0.6, 3.6), (-2.6, -0.6, 4.4), 0.7, 0.05, m.fg)
kit.finish("quarters_lit" if lit else "quarters_dark", W, ex)
