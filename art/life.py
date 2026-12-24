"""Life Support. Usage: blender -b -P life.py -- normal"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import lib
from kit import COOL, D, RED, TEAL
from lib import area, box, cable, ellipsoid, hex_rgb, mat, point, tube

W = 640
lib.reset()
m = kit.Mats()
LAMPS = (-4.4, 0.3, 4.3)
kit.shell(m, 13.4, (-5.35, -1.75, 0.55, 2.35, 4.95), LAMPS)
kit.side_door(m, -5.95, m.cyan)

# oxygen graph: the curve is stamped on after rendering
GX, GZ, GW, GH = -3.42, 1.86, 2.3, 1.1
kit.monitor(m, GX, GZ, GW, GH)
box((GX, D - 0.45, 0.9), (2.1, 0.6, 0.08), m.steel, 0.02, rot=(0.25, 0, 0))
box((GX, D - 0.3, 0.45), (1.9, 0.4, 0.9), m.wall2, 0.04)
for k in range(12):
    box((GX - 0.8 + k * 0.145, D - 0.62, 0.97), (0.07, 0.06, 0.02), m.cyan if k in (2, 7) else m.white if k % 3 else m.red, rot=(0.25, 0, 0))

# algae columns that make the air
algae = mat("algae", "18656f", 0.3, emit=1.1)
for x in (-1.45, -1.12):
    tube([(x, D - 0.4, 0.35), (x, D - 0.4, 2.3)], 0.13, algae)
    for z in (0.28, 1.3, 2.36):
        tube([(x, D - 0.4, z - 0.05), (x, D - 0.4, z + 0.05)], 0.16, m.steel)
    for k in range(5):
        ellipsoid((x + 0.05 * math.sin(k * 2.1), D - 0.52, 0.55 + k * 0.36), (0.022, 0.02, 0.022), m.cyan)

# terminal with the damaged file
tx = -0.62
box((tx, D - 0.4, 0.5), (0.62, 0.5, 1.0), m.wall, 0.05)
box((tx, D - 0.42, 1.34), (0.62, 0.3, 0.5), m.black, 0.05, rot=(-0.12, 0, 0))
box((tx, D - 0.59, 1.35), (0.5, 0.02, 0.37), m.screen, rot=(-0.12, 0, 0))
for k, w in enumerate((0.3, 0.18, 0.36)):
    box((tx - 0.2 + w / 2, D - 0.62, 1.45 - k * 0.09), (w, 0.01, 0.025), m.red if k == 2 else m.cyan)
box((tx, D - 0.62, 1.03), (0.5, 0.18, 0.04), m.black, 0.01)

# MNEMOS wall node
nx = 1.35
box((nx, D - 0.22, 1.5), (0.72, 0.22, 1.2), m.wall2, 0.06)
box((nx, D - 0.35, 1.5), (0.56, 0.06, 1.0), m.black, 0.04)
kit.mnemos_ring(m, nx, D - 0.42, 1.68, 0.19)
for k in range(5):
    box((nx - 0.14 + 0.07 * k, D - 0.4, 1.26), (0.03, 0.03, (0.08, 0.17, 0.11, 0.2, 0.07)[k]), m.cyan)
for dx in (-0.2, 0.2):
    cable((nx + dx, D - 0.2, 2.1), (nx + dx * 3, D - 0.3, 3.1), 0.12, 0.04, m.black)

# valve wall: wheels at 24 pixels apart so the camera footage can point at them
VX = [(px - W / 2) / 48 for px in (456, 480, 504, 528)]
box((3.58, D - 0.14, 1.4), (2.2, 0.12, 1.9), m.wall2, 0.04)
tube([(2.6, D - 0.3, 0.75), (4.6, D - 0.3, 0.75)], 0.08, m.steel)
tube([(2.6, D - 0.3, 1.75), (4.6, D - 0.3, 1.75)], 0.08, m.steel)
wheel = mat("wheel", "bf3138", 0.45, wear=0.3)
for i, x in enumerate(VX):
    tube([(x, D - 0.3, 0.75), (x, D - 0.3, 1.75)], 0.05, m.pipe)
    tube([(x + 0.17 * math.cos(a), D - 0.48, 1.25 + 0.17 * math.sin(a)) for a in [math.tau * k / 20 for k in range(20)]], 0.03, wheel, cyclic=True)
    for a in (0.4, 0.4 + math.pi / 2):
        tube([(x - 0.16 * math.cos(a), D - 0.48, 1.25 - 0.16 * math.sin(a)), (x + 0.16 * math.cos(a), D - 0.48, 1.25 + 0.16 * math.sin(a))], 0.02, wheel)
box((VX[3], D - 0.2, 0.98), (0.4, 0.02, 0.5), mat("scorch", "10141d", 0.9))
kit.monitor(m, 3.2, 2.22, 0.9, 0.5)
tube([(4.28 + 0.24 * math.cos(a), D - 0.36, 2.2 + 0.24 * math.sin(a)) for a in [math.tau * k / 24 for k in range(24)]], 0.03, m.steel, cyclic=True)
ellipsoid((4.28, D - 0.3, 2.2), (0.22, 0.04, 0.22), m.white)
tube([(4.28, D - 0.38, 2.2), (4.14, D - 0.38, 2.08)], 0.014, m.red)

# round hatch at the end
hx = 5.78
box((hx, D - 0.2, 1.4), (1.35, 0.4, 2.8), m.rib, 0.06)
for r, mt, y in ((0.56, m.steel, 0.42), (0.42, m.wall, 0.46), (0.2, m.steel, 0.5)):
    tube([(hx + r * math.cos(a), D - y, 1.3 + r * math.sin(a)) for a in [math.tau * k / 32 for k in range(32)]], 0.06, mt, cyclic=True)
ellipsoid((hx, D - 0.38, 1.3), (0.54, 0.05, 0.54), m.wall2)
for a in (0.3, 0.3 + math.pi / 3, 0.3 + 2 * math.pi / 3):
    tube([(hx - 0.4 * math.cos(a), D - 0.48, 1.3 - 0.4 * math.sin(a)), (hx + 0.4 * math.cos(a), D - 0.48, 1.3 + 0.4 * math.sin(a))], 0.03, m.steel)
box((hx, D - 0.44, 2.45), (0.5, 0.06, 0.08), m.red)

lib.world((0.08, 0.13, 0.2), 0.36)
for x, e in zip(LAMPS, (62, 40, 84)):
    area((x, 1.3, 3.04), (x, 1.45, 0), 1.3, e, COOL, 0.3)
point((-1.3, 1.6, 1.3), 9, TEAL)
point((nx, 1.7, 1.7), 5, TEAL)
area((hx, 1.0, 2.5), (hx, 2.0, 0), 0.4, 14, RED)
kit.deck_light(13.4)
cable((-6.6, -0.6, 3.7), (-2.6, -0.6, 4.5), 0.6, 0.05, m.fg)
tube([(6.35, -0.6, -1.5), (6.35, -0.6, 5)], 0.14, m.fg)


def stamp(out):
    """107 breaths of one ship: rise, fall, rise, fall. The last one is still rising."""
    u0, v1 = kit.at(GX - GW / 2 + 0.06, D - 0.28, GZ - GH / 2 + 0.08, W)
    u1, v0 = kit.at(GX + GW / 2 - 0.06, D - 0.28, GZ + GH / 2 - 0.1, W)
    line, dim, last = hex_rgb("3cc4c9"), hex_rgb("12444f"), hex_rgb("ee5a50")
    for v in range(v0, v1 + 1, 9):
        out[v, u0:u1 + 1:2, :3] = dim
    span, period = u1 - u0, 7
    prev = None
    for i in range(span + 1):
        k, t = i // period, (i % period) / period
        final = i > span - 5
        h = (t / 0.75 if t < 0.75 else (1 - t) / 0.25) * (0.62 + 0.3 * ((k * 7) % 5) / 5) if not final else 0.1 + (i - span + 5) * 0.12
        v = round(v1 - 2 - h * (v1 - v0 - 6))
        a, b = (v, v) if prev is None else (min(prev, v), max(prev, v))
        out[a:b + 1, u0 + i, :3] = last if final else line
        prev = v


kit.finish("life", W, 0.15, stamp)
