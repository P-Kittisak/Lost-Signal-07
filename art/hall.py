"""Crew quarters hall from chapter 2 on: lit, longer, with a way to the galley. Usage: blender -b -P hall.py -- body|empty|night"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body
import kit
import lib
from kit import COOL, D, RED, TEAL
from lib import area, box, cable, ellipsoid, mat, point, tube

mode = sys.argv[sys.argv.index("--") + 1]
lit = True
night = mode == "night"
W, S = 1152, -2.0  # everything from quarters.py sits 2 m further left of the centre
lib.reset()
m = kit.Mats(lit, warm=night)
LAMPS = tuple(x + S for x in (-6.5, -1.1, 3.9, 7.6)) + (10.6,)
kit.shell(m, 24, tuple(x + S for x in (-8.35, -5.15, -2.44, 0.27, 5.2)) + (7.0, 9.1), LAMPS)
kit.side_door(m, (1082 - W / 2) / 48, m.black)
X = [(px - W / 2) / 48 for px in (168, 298, 428, 558, 846)]

BACK = -9.15 + S
# the way back
box((BACK, D - 0.2, 1.4), (1.3, 0.4, 2.8), m.rib, 0.06)
ellipsoid((BACK, D - 0.38, 1.3), (0.54, 0.05, 0.54), m.wall2)
tube([(BACK + 0.56 * math.cos(a), D - 0.42, 1.3 + 0.56 * math.sin(a)) for a in [math.tau * k / 32 for k in range(32)]], 0.06, m.steel, cyclic=True)

off = mat("off", "20304b", 0.4)
for i, x in enumerate(X):
    box((x, D - 0.16, 1.18), (1.36, 0.3, 2.36), m.rib, 0.05)
    box((x, D - 0.3, 1.1), (1.08, 0.1, 2.14), m.wall2, 0.04)
    box((x, D - 0.36, 1.62), (0.7, 0.04, 0.5), m.wall, 0.03)
    box((x + 0.38, D - 0.38, 1.05), (0.09, 0.08, 0.24), m.steel, 0.01)
    box((x, D - 0.33, 2.24), (0.42, 0.04, 0.07), m.black)
    box((x - 0.86, D - 0.12, 1.62), (0.24, 0.05, 0.3), m.black, 0.01)
# room 5 is held shut from out here
bx = X[4]
bar = 2.34 if night else 1.32  # that night the bar was still up
box((bx, D - 0.44, bar), (1.5, 0.08, 0.13), m.redpipe if night else m.steel, 0.02)
for s in (-1, 1):
    box((bx + s * 0.7, D - 0.42, 1.32), (0.12, 0.14, 0.26), m.redpipe, 0.02)

# sound meter at 640 px
gx = (640 - W / 2) / 48
box((gx, D - 0.2, 1.62), (0.52, 0.14, 0.62), m.steel, 0.04)
box((gx, D - 0.28, 1.7), (0.42, 0.02, 0.3), m.white)
tube([(gx + 0.13 * math.cos(a), D - 0.3, 1.6 + 0.2 * math.sin(a)) for a in [math.pi * (0.2 + 0.6 * k / 10) for k in range(11)]], 0.01, m.black)
tube([(gx, D - 0.3, 1.58), (gx - 0.15, D - 0.3, 1.7)], 0.014, m.redpipe)

for x, w, h in ((-7.75 + S, 0.5, 0.36), (1.0 + S, 0.55, 0.5), (4.35 + S, 0.6, 0.42), (8.3, 0.7, 0.46)):
    box((x + 0.05, D - 0.42, h / 2), (w, 0.5, h), m.wall2, 0.04)
box((-0.36 + S, D - 0.36, 0.09), (0.3, 0.22, 0.14), m.cloth, 0.05)

# maintenance rail for EVA's arm
tube([(-12.5, 1.5, 2.8), (12.5, 1.5, 2.8)], 0.04, m.steel)
for k in range(-12, 13, 2):
    box((k + 0.5, 1.5, 2.95), (0.07, 0.14, 0.26), m.rib)
# palm reader and card slots by room 5
box((bx + 0.92, D - 0.16, 1.3), (0.34, 0.1, 0.62), m.black, 0.02)
box((bx + 0.92, D - 0.23, 1.2), (0.22, 0.02, 0.26), m.cyan_dim)
for k in range(3):
    box((bx + 0.92, D - 0.23, 1.42 + k * 0.06), (0.2, 0.02, 0.02), m.white)

# body 106
if mode == "body":
    body.build(dict(lean=-14, head=30, arm_l=10, arm_r=22, elb_l=24, elb_r=48, leg_l=78, leg_r=84, knee_l=30, knee_r=12, dz=-0.79),
               loc=(bx - 0.1, D - 0.72, 0), yaw=62, wound=True)

lib.world((0.06, 0.1, 0.17) if not night else (0.16, 0.12, 0.09), 0.32 if not night else 0.5)
warm = (1.0, 0.68, 0.36) if night else COOL
for x, e in zip(LAMPS, (40, 34, 38, 46, 44) if not night else (52, 48, 52, 56, 52)):
    area((x, 1.3, 3.04), (x, 1.45, 0), 1.3, e, warm, 0.3)
kit.deck_light(24)
tube([(3.6, -0.6, -1.5), (3.6, -0.6, 5)], 0.13, m.fg)
cable((-9.0, -0.6, 3.6), (-4.6, -0.6, 4.4), 0.7, 0.05, m.fg)
kit.finish({"body": "hall_body", "empty": "hall", "night": "hall_night"}[mode], W, 0.15)
