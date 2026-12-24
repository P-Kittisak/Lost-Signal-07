"""Corridor A. Usage: blender -b -P corridor.py -- plain|window"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import lib
from kit import COOL, D, RED, TEAL
from lib import area, box, cable, ellipsoid, mat, point, tube

window = sys.argv[sys.argv.index("--") + 1] == "window"
W = 1152
lib.reset()
m = kit.Mats()
LAMPS = (-9.2, -4.4, 0.4, 5.2, 9.4)
WX = -6.42
kit.shell(m, 24, (-9.9, -8.1, -4.7, -0.2, 2.4, 6.2, 8.9), LAMPS, (WX - 1.05, WX + 1.05) if window else None)
kit.side_door(m, -11.0, m.cyan)
kit.side_door(m, 10.55, m.red)

# pipes that run the length of the wall
for z, r, mt in ((2.52, 0.07, m.steel), (2.66, 0.045, m.pipe), (2.78, 0.045, m.redpipe)):
    tube([(-9.7, D - 0.2, z), (8.8, D - 0.2, z)], r, mt)
for x in (-7.3, -3.2, 1.2, 4.6, 7.6):
    box((x, D - 0.18, 2.62), (0.09, 0.2, 0.46), m.rib, 0.01)
box((0, 0.35, 0.02), (24, 0.05, 0.03), m.cyan_dim)

# screen for the security camera; the game draws the picture
box((-2.2, D - 0.2, 1.82), (2.24, 0.14, 1.36), m.black, 0.04)
box((-2.2, D - 0.28, 1.82), (2.0, 0.02, 1.125), m.screen)
box((-2.2, D - 0.3, 2.62), (0.2, 0.3, 0.14), m.steel, 0.03)
cable((-3.1, D - 0.15, 1.3), (-3.6, D - 0.15, 0.7), 0.1, 0.02, m.black)

# tool shelf with the voice recorder
box((4.05, D - 0.35, 1.0), (1.2, 0.5, 0.05), m.steel, 0.01)
for x in (3.55, 4.55):
    box((x, D - 0.35, 0.5), (0.05, 0.42, 1.0), m.steel)
box((3.72, D - 0.35, 1.14), (0.38, 0.28, 0.22), m.redpipe, 0.02)
box((3.72, D - 0.35, 1.28), (0.2, 0.04, 0.05), m.steel)
box((4.12, D - 0.4, 1.06), (0.22, 0.15, 0.08), m.black, 0.02)
box((4.16, D - 0.49, 1.07), (0.03, 0.02, 0.03), m.red)
tube([(4.4, D - 0.3, 1.05), (4.58, D - 0.42, 1.05)], 0.02, m.steel)
box((4.0, D - 0.35, 0.3), (0.5, 0.4, 0.36), m.wall, 0.03)

# keypad beside the far door
box((9.4, D - 0.2, 1.42), (0.34, 0.12, 0.5), m.steel, 0.03)
box((9.4, D - 0.27, 1.56), (0.24, 0.02, 0.1), m.red)
for r in range(4):
    for c in range(3):
        box((9.32 + c * 0.08, D - 0.27, 1.44 - r * 0.075), (0.05, 0.03, 0.045), m.white)

# scattered things
for x, w, h in ((-8.7, 0.7, 0.5), (-8.55, 0.45, 0.85), (6.9, 0.8, 0.55), (7.5, 0.5, 0.4)):
    box((x, D - 0.45, h / 2), (w, 0.55, h), m.wall2, 0.04)
box((1.4, D - 0.16, 1.62), (0.5, 0.12, 0.72), m.redpipe, 0.03)
box((1.4, D - 0.24, 1.62), (0.36, 0.03, 0.5), m.black)

if window:                                                 # H4: a ship that cannot be there
    box((WX, 9.0, 1.8), (9, 0.1, 6), mat("space", "090c15", 1.0))
    violet, warm = mat("violet", "8258ad", emit=2.6), mat("warm", "ffd9a0", emit=6)
    hullx = mat("shiphull", "57367f", 0.6, emit=0.35)
    import random
    random.seed(7)
    for _ in range(40):
        box((WX + random.uniform(-2, 2), 8.9, 0.95 + random.uniform(-0.7, 0.8)), (0.018, 0.02, 0.018), mat("star", "c6d6df", emit=3))
    sx, sz = WX + 0.02, 1.2
    box((sx, 7, sz), (1.5, 0.3, 0.3), hullx, 0.05)
    box((sx - 0.35, 7, sz + 0.22), (0.5, 0.3, 0.18), hullx, 0.04)
    box((sx + 0.82, 7, sz), (0.2, 0.3, 0.46), hullx, 0.04)
    ellipsoid((sx - 0.78, 7, sz), (0.16, 0.12, 0.13), hullx)
    for k in range(9):
        box((sx - 0.62 + k * 0.15, 6.8, sz + 0.03), (0.055, 0.02, 0.05), warm)
    for k in range(3):
        box((sx - 0.5 + k * 0.14, 6.8, sz + 0.25), (0.05, 0.02, 0.04), warm)
    box((sx + 0.95, 7, sz), (0.06, 0.2, 0.3), violet)
    for z in (1.18, 2.34):
        box((WX, D - 0.12, z), (2.3, 0.3, 0.12), m.rib, 0.03)
    for x in (WX - 1.08, WX + 1.08):
        box((x, D - 0.12, 1.76), (0.14, 0.3, 1.24), m.rib, 0.03)
    area((WX, 3.2, 1.8), (WX, 1.0, 0.4), 1.6, 34, (0.62, 0.32, 1.0))

lib.world((0.08, 0.13, 0.2), 0.32)
for x, e in zip(LAMPS, (70, 26, 80, 22, 74)):
    area((x, 1.3, 3.04), (x, 1.45, 0), 1.3, e, COOL, 0.3)
area((-11, 1.0, 2.5), (-11, 2.0, 0), 0.4, 14, TEAL)
area((10.5, 1.0, 2.5), (10.4, 2.0, 0), 0.4, 26, RED)
point((-2.2, 1.6, 1.8), 7, TEAL)
kit.deck_light(24)
tube([(11.7, -0.6, -1.5), (11.7, -0.6, 5)], 0.16, m.fg)
cable((-9.5, -0.6, 4.3), (-5.2, -0.6, 3.6), 0.6, 0.05, m.fg)
cable((2.0, -0.6, 3.7), (6.8, -0.6, 4.4), 0.7, 0.045, m.fg)
kit.finish("corridor_window" if window else "corridor", W, 0.15)
