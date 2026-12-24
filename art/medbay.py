"""Medical Bay. Usage: blender -b -P medbay.py -- normal|dark [with_player]"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import lib
from lib import area, box, cable, camera, ellipsoid, mat, point, tube

args = sys.argv[sys.argv.index("--") + 1:]
state = args[0]
dark = state == "dark"
lib.reset()

hull = mat("hull", "18233a", 0.75, wear=0.3)
wall = mat("wall", "4a6480", 0.6, 0.2, wear=0.35)
wall2 = mat("wall2", "35495f", 0.65, 0.2, wear=0.35)
rib = mat("rib", "5b7690", 0.5, 0.4, wear=0.3)
floor = mat("floor", "2c3c50", 0.35, 0.4, wear=0.4)
steel = mat("steel", "7d93a8", 0.35, 0.7, wear=0.2)
black = mat("black", "10141d", 0.5)
white = mat("white", "b9c7cd", 0.5, wear=0.15)
cloth = mat("cloth", "8fa6b3", 0.9)
pipe = mat("pipe", "51402f", 0.4, 0.6, wear=0.3)
redpipe = mat("redpipe", "861d28", 0.5, wear=0.3)
lamp = mat("lamp", "c6e4ea", emit=0.0 if dark else 9)
cyan = mat("cyan", "3cc4c9", emit=5)
cyan_dim = mat("cyan_dim", "18656f", emit=1.4)
red = mat("red", "ff3a30", emit=9)
screen = mat("screen", "0e2b35", 0.2, emit=1.2)

W0, W1, D, H = -8.2, 8.2, 2.7, 3.2

# shell, cut open towards the camera
box((0, D + 0.1, 1.6), (17, 0.2, 3.6), wall2)
box((0, D / 2, -0.06), (17, D, 0.12), floor)
box((0, D / 2, H + 0.08), (17, D, 0.16), hull)
for x in range(-16, 17):                                   # floor plates
    box((x * 0.5 + 0.25, D / 2, 0.004), (0.47, D - 0.1, 0.012), floor, 0.008)
for i in range(-6, 7):                                     # wall panels
    x = i * 1.25
    box((x, D - 0.02, 0.62), (1.19, 0.08, 0.95), wall2, 0.025)
    box((x, D - 0.03, 1.72), (1.19, 0.08, 1.12), wall, 0.03)
    box((x, D - 0.02, 2.72), (1.19, 0.08, 0.74), wall2, 0.025)
    for dx in (-0.52, 0.52):
        for z in (1.24, 2.2):
            box((x + dx, D - 0.08, z), (0.035, 0.03, 0.035), steel)
    if i % 2 == 0:
        for k in range(5):
            box((x, D - 0.08, 0.42 + k * 0.075), (0.75, 0.04, 0.025), black)
box((0, D - 0.1, 1.13), (17, 0.09, 0.06), steel, 0.01)
for x in (-7.5, -4.6, -0.1, 3.05, 5.9):                    # structural ribs
    box((x, D - 0.16, 1.6), (0.24, 0.34, 3.2), rib, 0.04)
    box((x, D - 0.62, 2.92), (0.22, 1.1, 0.16), rib, 0.03, rot=(math.radians(-24), 0, 0))

# above the ceiling and below the floor: the cross-section
box((0, 0.3, 4.85), (17, 1.0, 0.7), hull)
box((0, 0.3, -1.5), (17, 1.0, 0.9), hull)
box((0, 2.2, 3.9), (17, 0.1, 1.6), mat("void", "0d1220", 0.9))
box((0, 2.2, -0.7), (17, 0.1, 1.4), mat("void", "0d1220", 0.9))
for z, r, m, y in ((3.62, 0.13, steel, 0.7), (3.95, 0.07, pipe, 0.5), (4.16, 0.05, redpipe, 0.6), (4.33, 0.05, pipe, 0.8)):
    tube([(-8.4, y, z), (8.4, y, z)], r, m)
for z, r, m, y in ((-0.42, 0.09, pipe, 0.5), (-0.66, 0.06, steel, 0.4), (-0.86, 0.05, redpipe, 0.6)):
    tube([(-8.4, y, z), (8.4, y, z)], r, m)
for x in range(-7, 8, 2):
    box((x + 0.4, 0.25, 3.85), (0.12, 0.3, 1.2), rib, 0.02)
    box((x - 0.3, 0.25, -0.6), (0.12, 0.3, 1.0), rib, 0.02)
    tube([(x, 0.4, 3.62), (x, 0.4, 3.3)], 0.06, steel)
box((0, 0.02, 3.28), (17, 0.06, 0.1), rib, 0.01)
box((0, 0.02, -0.1), (17, 0.06, 0.1), rib, 0.01)

# ceiling lamps
LAMPS = (-6.1, -2.9, 1.5, 4.9)
for x in LAMPS:
    box((x, 1.35, H - 0.04), (1.5, 0.42, 0.1), black, 0.02)
    box((x, 1.35, H - 0.1), (1.34, 0.26, 0.04), lamp)


def bed(x, used):
    box((x, 1.75, 0.2), (1.2, 0.5, 0.4), wall2, 0.05)
    box((x, 1.75, 0.5), (2.1, 0.86, 0.14), white, 0.05)
    box((x, 1.75, 0.61), (2.0, 0.78, 0.12), cloth, 0.05)
    ellipsoid((x - 0.76, 1.7, 0.71), (0.2, 0.28, 0.07), white)
    if used:                                               # thrown-back blanket
        for k, (dx, dz) in enumerate(((0.2, 0.7), (0.45, 0.75), (0.7, 0.71))):
            ellipsoid((x + dx, 1.62, dz), (0.2, 0.4, 0.07 + 0.02 * (k % 2)), cloth)
        box((x + 0.55, 1.28, 0.42), (0.6, 0.05, 0.5), cloth, 0.03, rot=(0.12, 0.05, 0))
    arch = [(x - 0.55 + 0.0 * a, 1.75 + 0.62 * math.cos(a), 0.55 + 0.95 * math.sin(a))
            for a in [math.pi * i / 18 for i in range(19)]]
    tube(arch, 0.075, white)
    tube([(p[0] + 0.085, p[1], p[2]) for p in arch], 0.022, cyan if used or not dark else cyan_dim)
    # wall monitor over the bed
    box((x + 0.25, D - 0.2, 1.78), (0.86, 0.1, 0.56), black, 0.03)
    box((x + 0.25, D - 0.26, 1.78), (0.76, 0.02, 0.46), screen)
    n = 22
    if used:
        beat = {8: 0.05, 9: 0.15, 10: -0.1, 11: 0.04}
    else:
        beat = {}
    pts = [(x - 0.1 + 0.7 * i / n, D - 0.29, 1.78 + beat.get(i % 16, 0)) for i in range(n + 1)]
    if used or not dark:
        tube(pts, 0.0125, cyan if used else red)
    cable((x + 0.25, D - 0.2, 1.5), (x - 0.5, 1.9, 1.4), 0.12, 0.018, black)


bed(-6.0, True)
bed(-2.6, False)
if dark:                                                   # H1: the bed is empty, the scanner disagrees
    heat, core = mat("heat", "bf3138", emit=2.2), mat("core", "ffa088", emit=2.5)
    sx, sy, sz = -2.35, D - 0.3, 1.72
    ellipsoid((sx - 0.27, sy, sz + 0.035), (0.052, 0.01, 0.05), core)
    ellipsoid((sx - 0.1, sy, sz + 0.01), (0.14, 0.01, 0.055), heat)
    ellipsoid((sx - 0.12, sy - 0.02, sz + 0.012), (0.07, 0.01, 0.03), core)
    ellipsoid((sx + 0.14, sy, sz - 0.01), (0.19, 0.01, 0.034), heat)
    box((sx, sy, sz - 0.075), (0.7, 0.01, 0.022), cyan)

# drip stand and trolley between the beds
tube([(-4.35, 1.3, 0.05), (-4.35, 1.3, 1.85)], 0.02, steel)
tube([(-4.55, 1.3, 1.85), (-4.15, 1.3, 1.85)], 0.016, steel)
tube([(-4.55, 1.3, 0.05), (-4.15, 1.3, 0.05)], 0.025, steel)
ellipsoid((-4.52, 1.3, 1.64), (0.075, 0.04, 0.14), mat("bag", "7a5f47", 0.2))
cable((-4.52, 1.3, 1.5), (-5.2, 1.5, 0.75), 0.2, 0.012, white)
for z in (0.25, 0.8):
    box((-1.0, 1.5, z), (0.75, 0.45, 0.04), steel, 0.01)
for x in (-1.35, -0.65):
    tube([(x, 1.3, 0.05), (x, 1.3, 0.95)], 0.016, steel)
for k, (dx, h, m) in enumerate(((-0.24, 0.14, white), (-0.1, 0.2, cyan_dim), (0.05, 0.1, steel), (0.2, 0.16, redpipe))):
    box((-1.0 + dx, 1.45, 0.82 + h / 2), (0.08, 0.08, h), m, 0.015)

# MNEMOS: the machine that is always powered
mx = 1.45
box((mx, 1.95, 0.18), (1.25, 1.0, 0.36), black, 0.05)
box((mx, 2.05, 1.35), (0.95, 0.75, 2.1), wall2, 0.09)
box((mx, 1.66, 1.5), (0.7, 0.1, 1.45), black, 0.05)
ring = [(mx + 0.25 * math.cos(a), 1.58, 1.78 + 0.25 * math.sin(a)) for a in [math.tau * i / 28 for i in range(28)]]
tube(ring, 0.035, steel, cyclic=True)
tube([(mx + (p[0] - mx) * 0.72, 1.57, 1.78 + (p[2] - 1.78) * 0.72) for p in ring], 0.018, cyan, cyclic=True)
ellipsoid((mx, 1.58, 1.78), (0.085, 0.05, 0.085), cyan)
for k in range(7):
    box((mx - 0.24 + 0.08 * k, 1.59, 1.22), (0.035, 0.03, (0.09, 0.2, 0.14, 0.26, 0.12, 0.22, 0.07)[k]), cyan)
for k, dx in enumerate((-0.36, -0.2, 0.2, 0.36)):          # cables that feed it
    cable((mx + dx, 2.0, 2.35), (mx + dx * 2.6, 1.6, 3.15), 0.22, 0.045, black)
    cable((mx + dx, 1.6, 0.2), (mx + dx * 3.4, 1.1, 0.03), 0.05, 0.035, black)

# wall clock, stuck at 03:07
CLOCK = (-0.95, D - 0.19, 2.42)
box((-0.95, D - 0.14, 2.42), (0.62, 0.08, 0.28), black, 0.02)
point((-0.95, D - 0.35, 2.42), 0.25, (1.0, 0.1, 0.07), 0.02)

# lockers, power panel, door
for k in range(2):
    box((3.75 + k * 0.55, 2.35, 0.95), (0.52, 0.55, 1.9), wall, 0.03)
    box((3.93 + k * 0.55, 2.06, 1.0), (0.03, 0.04, 0.22), steel)
    for z in (1.6, 1.66, 1.72):
        box((3.72 + k * 0.55, 2.07, z), (0.26, 0.02, 0.02), black)
box((5.15, D - 0.18, 1.45), (0.5, 0.16, 0.8), steel, 0.03)
box((5.15, D - 0.27, 1.45), (0.4, 0.03, 0.68), black)
for k in range(4):
    for j in range(9):
        lit = j < (4, 2, 2, 1)[k]
        box((5.01 + j * 0.035, D - 0.3, 1.7 - k * 0.16), (0.022, 0.02, 0.06), (red if k == 0 else cyan) if lit else hull)
dx = 7.0
box((dx, D - 0.18, 1.35), (1.9, 0.4, 2.7), rib, 0.06)
box((dx, D - 0.36, 1.22), (1.5, 0.12, 2.42), black)
for s in (-1, 1):
    box((dx + s * 0.365, D - 0.4, 1.21), (0.71, 0.1, 2.38), wall, 0.04)
    box((dx + s * 0.4, D - 0.47, 1.65), (0.4, 0.04, 0.7), wall2, 0.03)
    for k in range(4):
        box((dx + s * 0.38, D - 0.47, 0.35 + k * 0.13), (0.56, 0.03, 0.05), redpipe if k % 2 else black, rot=(0, 0.0, 0))
box((dx, D - 0.44, 2.58), (0.7, 0.06, 0.09), red)

# foreground silhouettes give depth
fg = mat("fg", "05060b", 1.0)
tube([(-7.75, -0.6, -1.5), (-7.75, -0.6, 5)], 0.16, fg)
cable((-7.7, -0.6, 3.6), (-4.4, -0.6, 4.4), 0.7, 0.05, fg)
cable((3.6, -0.6, 4.5), (8.3, -0.6, 3.5), 0.55, 0.045, fg)

# light
cool, teal, rd = (0.72, 0.9, 1.0), (0.15, 0.85, 0.9), (1.0, 0.1, 0.07)
if dark:
    lib.world((0.05, 0.09, 0.16), 0.35)
    area((-6.0, 0.7, 2.4), (-6.0, 1.9, 0.6), 0.6, 9, teal)
    area((-2.35, 1.9, 1.75), (-2.5, 1.4, 0.4), 0.5, 2.5, rd)
    area((7.0, 0.8, 2.5), (6.6, 1.9, 0), 0.5, 55, rd)
    exposure = 0.55
else:
    lib.world((0.08, 0.13, 0.2), 0.45)
    for x, e in zip(LAMPS, (120, 95, 34, 110)):            # one lamp is failing
        area((x, 1.3, H - 0.16), (x, 1.45, 0), 1.3, e, cool, 0.3)
    area((7.0, 1.0, 2.5), (6.8, 2.0, 0), 0.4, 26, rd)
    exposure = 0.15
point((mx, 1.25, 1.75), 11, teal)
area((0, 0.2, 4.7), (0, 0.8, 3.6), 14, 26, (0.4, 0.6, 1.0), 0.3)
area((0, 0.0, -1.0), (0, 0.6, -0.4), 14, 9, (1.0, 0.45, 0.3), 0.2)

if "with_player" in args:
    import body
    body.build(loc=(-3.9 if not dark else -4.0, 0.62, 0.0))
    area((-3.9, -2.5, 2.6), (-3.9, 0.6, 1.0), 0.8, 10 if dark else 22, (0.6, 0.8, 1.0))

W = 768
camera(W, 270, 0, 1.6)
px = lib.render(96, exposure=exposure)
name = f"medbay_{state}" + ("_player" if "with_player" in args else "")
out = lib.pixelate(px)
u, v = lib.to_px(*CLOCK, W, 270, 0, 1.6)
lib.stamp_digits(out, "03:07", u - 11, v - 3, "ee5a50")
lib.save(out, name)
lib.save(out, name + "_x2", 2)
