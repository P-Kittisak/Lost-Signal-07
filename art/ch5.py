"""Chapter 5. Usage: blender -b -P ch5.py -- command|command_dark|bay|bay_open"""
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
circle = lambda x, y, z, r, t, mt, n=36: tube([(x + r * math.cos(a), y, z + r * math.sin(a)) for a in [math.tau * k / n for k in range(n)]], t, mt, cyclic=True)

if what.startswith("command"):
    dark = what.endswith("dark")
    W = 960
    X = lambda p: kit.px(p, W)
    m = kit.Mats(not dark)
    if dark:
        m.screen = mat("screen_off", "090c15", 0.4)
        m.cyan = m.cyan_dim = mat("cyan_off", "0e2b35", 0.4)
    LAMPS = (-6.9, -1.6, 2.4)
    g0, g1 = X(690), X(852)
    kit.shell(m, 20, (X(92), X(196), X(404), X(684), X(866), 9.6), LAMPS, gap=(g0, g1))
    kit.side_door(m, X(48), m.black)
    kit.side_door(m, X(136), m.black)
    kit.side_door(m, X(912), m.black)
    kit.monitor(m, X(256), 1.95, 1.7, 1.0)
    for k in range(3):
        box((X(256) - 0.62, D - 0.29, 2.24 - k * 0.29), (0.16, 0.01, 0.13), (m.cyan, m.cyan, m.red if not dark else m.black)[k])
    kit.node(m, X(366))
    box((X(440), D - 0.2, 1.72), (0.66, 0.14, 0.66), m.black, 0.04)
    circle(X(440), D - 0.29, 1.72, 0.2, 0.02, m.cyan)
    ellipsoid((X(440), D - 0.29, 1.72), (0.05, 0.02, 0.05), m.cyan)
    # signal desk: the scope over a bank of keys
    sx = X(530)
    box((sx, D - 0.45, 0.45), (2.2, 0.7, 0.9), m.wall2, 0.04)
    box((sx, D - 0.6, 0.95), (2.26, 0.75, 0.06), m.steel, 0.02, rot=(0.2, 0, 0))
    kit.monitor(m, sx, 1.82, 1.9, 0.96)
    for k in range(48):
        h = 0.07 + 0.3 * abs(math.sin(k * 0.42) * math.sin(k * 0.13 + 1))
        if k % 10 not in (8, 9):
            box((sx - 0.86 + k * 0.0366, D - 0.29, 1.82), (0.02, 0.01, h), m.cyan if not dark else m.black)
    for r in range(2):
        for k in range(12):
            box((sx - 0.88 + k * 0.16, D - 0.78 + r * 0.16, 0.98 + r * 0.03), (0.1, 0.1, 0.03), m.white if (k * 5 + r) % 7 else m.red, rot=(0.2, 0, 0))
    # radio
    rx = X(640)
    box((rx, D - 0.4, 0.5), (1.0, 0.56, 1.0), m.wall, 0.04)
    box((rx, D - 0.45, 1.22), (0.8, 0.4, 0.42), m.black, 0.03)
    for k in range(6):
        box((rx - 0.1, D - 0.66, 1.08 + k * 0.05), (0.44, 0.02, 0.018), m.steel)
    ellipsoid((rx + 0.27, D - 0.66, 1.22), (0.07, 0.03, 0.07), m.red)
    tube([(rx + 0.33, D - 0.4, 1.4), (rx + 0.4, D - 0.3, 2.3)], 0.012, m.steel)
    # the great window
    kit.stars(X(771), 1.9, 5, 3.4, 90, seed=11)
    for x in (g0, g1):
        box((x, D - 0.14, 1.8), (0.14, 0.34, 1.5), m.rib, 0.03)
    for z in (1.16, 2.4):
        box(((g0 + g1) / 2, D - 0.14, z), (g1 - g0 + 0.2, 0.34, 0.12), m.rib, 0.03)
    # the captain's chair, turned away
    cx = X(748)
    tube([(cx, 1.5, 0), (cx, 1.5, 0.45)], 0.07, m.steel)
    box((cx, 1.5, 0.5), (0.6, 0.56, 0.12), m.black, 0.04)
    box((cx - 0.26, 1.5, 0.98), (0.12, 0.56, 0.86), m.black, 0.05, rot=(0, -0.1, 0))
    lib.world((0.07, 0.11, 0.18) if not dark else (0.05, 0.08, 0.16), 0.32)
    if not dark:
        for x, e in zip(LAMPS, (56, 56, 40)):
            area((x, 1.2, 3.04), (x, 1.45, 0), 1.3, e, COOL, 0.3)
        point((sx, 1.4, 1.6), 9, TEAL)
        point((X(256), 1.5, 1.9), 8, TEAL)
    area((X(800), 0.9, 3.0), (X(890), 2.4, 1.0), 1.0, 0 if dark else 30, COOL)
    area(((g0 + g1) / 2, D + 1.4, 2.1), ((g0 + g1) / 2 - (0.6 if dark else 0), 0.7, 0.2), 2.6, 60 if dark else 36, (0.5, 0.64, 1.0), 1.0)
    if dark:
        area((X(300), 0.6, 2.9), (X(400), 1.6, 0.6), 1.6, 8, COOL)
    kit.deck_light(20)
    cable((-4.4, -0.6, 4.4), (0.8, -0.6, 3.7), 0.6, 0.05, m.fg)

    def stamp(out):
        if dark:
            return
        for k, (d, c) in enumerate((("5", "8df0ea"), ("1", "8df0ea"), ("6", "ee5a50"))):
            u, v = kit.at(X(256) + 0.36, D - 0.28, 2.24 - k * 0.29, W)
            lib.stamp_digits(out, d, u, v - 3, c)
            for i in range(20):
                if i % 5 != 4 and i < 4 + 5 * (3 - k):
                    out[v, u - 26 + i, :3] = lib.hex_rgb("22909a")
    kit.finish(what, W, 0.18 if not dark else 0.5, stamp)
else:
    opened = what.endswith("open")
    W = 480
    X = lambda p: kit.px(p, W)
    m = kit.Mats()
    LAMP = (-2.4, 1.4)
    kit.shell(m, 10, (X(100), X(288), 4.9), LAMP)
    kit.side_door(m, X(48), m.black)
    # pod hatch, never opened
    px = X(190)
    box((px, D - 0.2, 1.35), (2.2, 0.36, 2.5), m.rib, 0.1)
    box((px, D - 0.42, 1.35), (1.7, 0.1, 2.06), m.wall, 0.12)
    box((px, D - 0.49, 1.72), (1.1, 0.04, 0.5), mat("podglass", "0e2b35", 0.15, emit=0.4), 0.06)
    for k in range(5):
        box((px - 0.44 + k * 0.22, D - 0.52, 1.62), (0.13, 0.02, 0.2), m.black, 0.03)
    for k in range(6):
        box((px - 0.75 + k * 0.3, D - 0.48, 0.52), (0.15, 0.03, 0.1), m.redpipe if k % 2 else m.white)
    # the airlock
    ax = X(366)
    box((ax, D - 0.2, 1.5), (2.7, 0.36, 3.0), m.wall2, 0.08)
    for r, t, mt, y in ((1.12, 0.1, m.steel, 0.42), (0.98, 0.05, m.redpipe, 0.46)):
        circle(ax, D - y, 1.38, r, t, mt)
    if opened:
        light = mat("beyond", "e8f0f0", emit=9)
        ellipsoid((ax, D - 0.44, 1.38), (0.96, 0.02, 0.96), light)
        for k, (dx, dz) in enumerate(((-0.62, -0.1), (-0.32, 0.12), (0.0, 0.0), (0.33, 0.14), (0.64, -0.06))):
            figure("tham", ax + dx, D - 0.64 - 0.04 * (k % 2), dict(lean=0, head=2, arm_l=2, arm_r=2, elb_l=6, elb_r=6, leg_l=0, leg_r=0, knee_l=0, knee_r=0, dz=0.0), 90, z=0.2 + dz)
        box((ax, D - 0.95, 0.3), (2.5, 0.12, 0.6), m.wall2, 0.03)  # the sill they stand behind
        box((ax, D - 0.95, 0.62), (2.56, 0.2, 0.05), m.rib, 0.01)
        for name in ("suit", "suit_dark", "skin", "hair", "boot", "band_off"):
            b = next(n for n in mat(name, "000000").node_tree.nodes if n.type == "BSDF_PRINCIPLED")
            b.inputs["Base Color"].default_value = (0, 0, 0, 1)
            b.inputs["Specular IOR Level"].default_value = 0
        area((ax, 1.1, 1.4), (ax - 1.6, 0.2, 0), 1.4, 170, (0.86, 0.94, 1.0))
    else:
        ellipsoid((ax, D - 0.38, 1.38), (0.94, 0.07, 0.94), m.wall)
        for a in (0.26, 0.26 + math.tau / 3, 0.26 + 2 * math.tau / 3):
            tube([(ax, D - 0.48, 1.38), (ax + 0.86 * math.cos(a), D - 0.46, 1.38 + 0.86 * math.sin(a))], 0.05, m.steel)
        circle(ax, D - 0.52, 1.38, 0.24, 0.04, m.redpipe)
        ellipsoid((ax, D - 0.5, 1.38), (0.12, 0.05, 0.12), m.steel)
    for s in (-1, 1):
        box((ax + s * 1.16, D - 0.42, 2.62), (0.2, 0.08, 0.1), m.red if not opened else m.cyan)
    box((ax - 1.0, D - 0.4, 0.95), (0.18, 0.1, 0.32), m.redpipe, 0.02)
    lib.world((0.07, 0.11, 0.18), 0.3)
    for x, e in zip(LAMP, (60, 34) if not opened else (14, 4)):
        area((x, 1.2, 3.04), (x, 1.45, 0), 1.2, e, COOL, 0.3)
    if not opened:
        area((ax, 0.9, 2.9), (ax, 2.0, 0.6), 0.6, 16, RED)
    kit.deck_light(10)
    kit.finish(what, W, 0.18)
