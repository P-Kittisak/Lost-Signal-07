"""Chapter 2: the galley and the cabins.
Usage: blender -b -P ch2.py -- galley|galley_full|galley_vote|denial|room1|room2|room3|room3_mem|room4|room4_dark|room5|room5_mem|room5_dim"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
import lib
from kit import COOL, D, LIE, RED, SIT, SLUMP, TEAL, WARM, figure
from lib import area, box, cable, ellipsoid, mat, point, tube

what = sys.argv[sys.argv.index("--") + 1]
lib.reset()
rnd = random.Random(3)


def bed(m, x, y=2.0, w=2.0, blanket=True):
    box((x, y, 0.22), (w + 0.12, 0.92, 0.44), m.wall2, 0.04)
    box((x, y, 0.5), (w, 0.84, 0.14), m.white, 0.05)
    box((x - w / 2 + 0.24, y, 0.6), (0.4, 0.6, 0.1), m.cloth, 0.05)
    if blanket:
        box((x + 0.3, y, 0.6), (w - 0.62, 0.86, 0.08), mat("blanket", "375072", 0.95), 0.04)
    box((x, D - 0.12, 1.02), (w, 0.1, 0.1), m.steel, 0.02)


def desk(m, x, w=1.1):
    box((x, D - 0.4, 0.76), (w, 0.62, 0.06), m.steel, 0.015)
    for s in (-1, 1):
        box((x + s * (w / 2 - 0.05), D - 0.4, 0.37), (0.06, 0.56, 0.74), m.wall2)


if what.startswith("galley") or what == "denial":
    W = 768
    X = lambda p: kit.px(p, W)
    m = kit.Mats(warm=what != "galley")
    LAMPS = (-6.1, -0.2, 4.0)
    kit.shell(m, 16, (-7.75, -4.2, 2.75, 7.75), LAMPS)
    kit.side_door(m, X(48), m.black)
    kit.side_door(m, X(712), m.black)
    kit.node(m, X(128))
    kit.rail(m, 16)
    # table, 3.2 m long, bolted to the floor
    tx = X(332)
    top = mat("table", "8fa0ac", 0.4, 0.3, wear=0.2)
    box((tx, 1.35, 0.76), (3.2, 0.95, 0.07), top, 0.03)
    for s in (-1, 1):
        box((tx + s * 1.1, 1.35, 0.37), (0.16, 0.5, 0.74), m.rib, 0.02)
    # a dent or ten in the edge by the last seat
    for k in range(3):
        ellipsoid((X(382) + k * 0.05, 0.87, 0.78), (0.018, 0.02, 0.02), m.black)
    for k in range(7):
        ellipsoid((X(394) + k * 0.045, 0.87, 0.78), (0.018, 0.02, 0.02), m.black)
    seats = {"ilse": (X(236), 1.35, 10), "noor": (X(285), 2.12, 90), "sora": (X(350), 2.12, 90), "tham": (X(318), 0.62, -84), "dom": (X(388), 0.62, -84)}
    for x, y, _ in seats.values():
        tube([(x, y, 0), (x, y, 0.42)], 0.05, m.steel)
        ellipsoid((x, y, 0.45), (0.2, 0.2, 0.05), m.black)
    full = what != "galley"
    cupm = mat("cup", "c6d6df", 0.4)
    for i, (who, (x, y, _)) in enumerate(seats.items()):
        cx, cy = (x + 0.45, y) if who == "ilse" else (x + 0.2, 1.62 if y > 2 else 1.08)
        if full:
            tube([(cx, cy, 0.8), (cx, cy, 0.9)], 0.045, cupm)
        else:
            tube([(cx, cy, 0.84), (cx + 0.1, cy + 0.03 * (i - 2), 0.84)], 0.045, cupm)
    skip = {"galley": set(seats), "galley_full": set(), "galley_vote": {"ilse"}, "denial": {"tham"}}[what]
    for who, (x, y, yaw) in seats.items():
        if who not in skip:
            pose = dict(SIT)
            if what == "galley_vote" and who != "dom":
                pose.update(arm_l=150 if yaw < 0 else 34, elb_l=20 if yaw < 0 else 64, arm_r=150, elb_r=20)
                pose.update(arm_l=34, elb_l=64)
            figure(who, x, y, pose, yaw)
    # counter with the medicine tray, a sink, and Sora's set
    cx = X(560)
    box((cx, D - 0.42, 0.45), (3.3, 0.62, 0.9), m.wall2, 0.03)
    box((cx, D - 0.44, 0.93), (3.36, 0.7, 0.06), m.steel, 0.015)
    for k in range(5):
        box((cx - 1.3 + k * 0.65, D - 0.74, 0.48), (0.58, 0.03, 0.72), m.wall, 0.02)
    bx = X(508)
    box((bx, D - 0.5, 0.99), (0.7, 0.36, 0.03), m.white, 0.01)
    tube([(bx - 0.2, D - 0.5, 1.0), (bx - 0.2, D - 0.5, 1.2)], 0.06, mat("bottle", "a98768", 0.3))
    tube([(bx - 0.2, D - 0.5, 1.2), (bx - 0.2, D - 0.5, 1.24)], 0.065, m.white)
    for k in range(3):
        tube([(bx + 0.02 + k * 0.12, D - 0.52, 1.0), (bx + 0.02 + k * 0.12, D - 0.52, 1.07)], 0.035, cupm)
    sx = X(604)
    box((sx, D - 0.4, 1.16), (0.86, 0.36, 0.4), m.black, 0.03)
    for k in range(6):
        box((sx - 0.32 + k * 0.125, D - 0.59, 1.24), (0.08, 0.02, 0.14), m.cyan_dim if k == 4 else m.cyan)
        ellipsoid((sx - 0.32 + k * 0.125, D - 0.59, 1.06), (0.025, 0.02, 0.025), m.steel)
    tube([(sx + 0.55 + 0.1 * math.cos(a), D - 0.55, 1.1 + 0.1 * math.sin(a)) for a in [math.pi * k / 10 for k in range(11)]], 0.018, m.redpipe)
    for x, w in ((X(470), 1.3), (X(560), 1.5), (X(640), 1.0)):
        box((x, D - 0.25, 2.25), (w, 0.4, 0.56), m.wall, 0.03)
        box((x, D - 0.47, 2.05), (0.3, 0.03, 0.03), m.steel)
    box((X(236), D - 0.14, 2.1), (0.86, 0.1, 0.4), m.black, 0.03)
    # shelves
    for k in range(4):
        box((X(190) + 0.1 * k, D - 0.2, 1.75), (0.08, 0.2, 0.24 + 0.03 * (k % 2)), (m.redpipe, m.white, m.pipe, m.wall)[k])
    box((X(194), D - 0.2, 1.6), (0.7, 0.24, 0.03), m.steel)
    if full:
        lib.world((0.16, 0.12, 0.09), 0.5)
        for x, e in zip(LAMPS, (46, 88, 52)):
            area((x, 1.2, 3.04), (x, 1.4, 0), 1.3, e, WARM, 0.3)
        area((tx, 0.3, 2.9), (tx, 1.3, 0.7), 1.6, 40, WARM, 0.3)
    else:
        lib.world((0.08, 0.13, 0.2), 0.34)
        for x, e in zip(LAMPS, (36, 74, 58)):
            area((x, 1.3, 3.04), (x, 1.45, 0), 1.3, e, COOL, 0.3)
        point((sx, 1.7, 1.4), 3, TEAL)
    kit.deck_light(16)
    cable((-6.5, -0.6, 3.7), (-2.0, -0.6, 4.4), 0.6, 0.05, m.fg)
    tube([(6.02, -0.6, -1.5), (6.02, -0.6, 5)], 0.12, m.fg)

    def stamp(out):
        u, v = kit.at(X(236), D - 0.2, 2.1, W)
        lib.stamp_digits(out, "03:07", u - 11, v - 4, "ee5a50")
    kit.finish(what, W, 0.15, stamp)
else:
    W = 480
    X = lambda p: kit.px(p, W)
    n = int(what[4])
    mem, dark = what.endswith("_mem"), what.endswith("_dark")
    dim = what.endswith("_dim")
    m = kit.Mats(not dark and not dim, warm=mem or dim)
    LAMP = (-1.6, 2.6)
    kit.shell(m, 10, (-4.9, 4.9), LAMP)
    kit.side_door(m, X(48), m.black)
    if n == 1:
        bed(m, X(230))
        figure("ilse", X(230) + 0.82, 2.0, LIE, z=0.7, lying=True)
        box((X(230) + 0.28, 1.98, 0.8), (1.25, 0.88, 0.14), mat("blanket2", "2a3e5d", 0.95), 0.05)
        for dy in (-0.05, 0.05):
            ellipsoid((X(230) - 0.08 + dy, 1.8, 0.89), (0.075, 0.05, 0.035), mat("skin_ilse", "d8b49a"))
        desk(m, X(380))
        box((X(376), D - 0.45, 0.83), (0.42, 0.3, 0.05), m.redpipe, 0.01)
        box((X(376), D - 0.46, 0.865), (0.38, 0.27, 0.02), m.white)
        point((X(400), 1.9, 1.15), 5, WARM)
        ellipsoid((X(402), D - 0.4, 1.08), (0.07, 0.07, 0.07), mat("bulb", "ffd9a0", emit=6))
        tube([(X(402), D - 0.35, 0.78), (X(402), D - 0.35, 1.05)], 0.015, m.steel)
        for k in range(6):
            box((X(330) + k * 0.09, D - 0.2, 1.86), (0.07, 0.18, 0.26 + 0.03 * (k % 3)), (m.redpipe, m.wall, m.pipe, m.white, m.wall2, m.redpipe)[k])
        box((X(341), D - 0.2, 1.7), (0.7, 0.24, 0.03), m.steel)
        for k in range(4):
            tube([(X(150) + 0.28 * math.cos(a) * (1 - k * 0.2), D - 0.12, 1.8 + 0.28 * (1 - k * 0.2) * math.sin(a)) for a in [math.tau * i / 24 for i in range(24)]], 0.012, m.steel, cyclic=True)
    if n == 2:
        desk(m, X(160))
        box((X(158), D - 0.5, 0.81), (0.3, 0.22, 0.015), m.white)
        for k in range(4):
            tube([(X(140) + k * 0.13, D - 0.3, 0.8), (X(140) + k * 0.13, D - 0.3, 0.98)], 0.04, (m.white, mat("bottle", "a98768", 0.3), m.redpipe, m.white)[k])
        # a mirror: dark in this picture, the other room is a picture of its own
        box((X(262), D - 0.14, 1.62), (1.1, 0.1, 1.4), m.steel, 0.03)
        box((X(262), D - 0.2, 1.62), (0.98, 0.02, 1.28), mat("glassm", "20304b", 0.3, emit=0.5))
        bed(m, X(380))
        figure("noor", X(380) + 0.8, 2.0, LIE, z=0.7, lying=True)
        tube([(X(326), D - 0.7, 0.0), (X(326), D - 0.7, 0.5)], 0.18, m.wall2)
        tube([(X(326), D - 0.7, 0.51), (X(326), D - 0.7, 0.59)], 0.04, m.white)
        ellipsoid((X(262), D - 0.24, 2.42), (0.3, 0.04, 0.035), mat("mlamp", "c6e4ea", emit=4))
    if n == 3:
        foam = mat("foam", "2a1c26", 1.0)
        for i in range(17):
            for k in range(5):
                x = X(104) + i * 0.46
                if x < 4.8:
                    box((x, D - 0.14, 1.0 + k * 0.44), (0.4, 0.14, 0.38), foam, 0.09)
        desk(m, X(158), 1.0)
        box((X(158), D - 0.42, 1.0), (0.62, 0.3, 0.36), m.black, 0.03)
        for k in range(4):
            box((X(158) - 0.21 + k * 0.14, D - 0.59, 1.02), (0.09, 0.02, 0.18), m.red)
        desk(m, X(268), 1.2)
        box((X(268), D - 0.4, 1.06), (1.0, 0.34, 0.5), m.black, 0.03)
        for k in range(6):
            box((X(268) - 0.38 + k * 0.15, D - 0.59, 1.1), (0.09, 0.02, 0.24), m.cyan)
        for s in (-1, 1):
            tube([(X(268) + s * 0.25 + 0.12 * math.cos(a), D - 0.2, 1.62 + 0.12 * math.sin(a)) for a in [math.tau * i / 20 for i in range(20)]], 0.03, m.steel, cyclic=True)
        point((X(268), 1.7, 1.3), 4, TEAL)
        desk(m, X(400), 1.3)
        box((X(384), D - 1.02, 0.42), (0.42, 0.42, 0.07), m.black, 0.02)
        tube([(X(384), D - 1.02, 0.0), (X(384), D - 1.02, 0.4)], 0.05, m.steel)
        if not mem:
            figure("sora", X(380), D - 1.0, SLUMP, 30)
        point((X(400), 1.7, 1.3), 3, WARM)
        # taped-up vent
        box((X(330), D - 0.28, 2.55), (0.8, 0.05, 0.36), m.black)
        for r in (-0.4, 0.4):
            box((X(330), D - 0.32, 2.55), (0.95, 0.01, 0.07), m.white, rot=(0, r, 0))
    if n == 4:
        ink = mat("glowink", "3cc4c9", emit=1.6) if dark else None
        # the photograph
        box((X(186), D - 0.12, 1.62), (0.66, 0.05, 0.46), m.steel, 0.015)
        box((X(186), D - 0.16, 1.62), (0.58, 0.01, 0.38), m.white)
        for k in range(5):
            box((X(186) - 0.22 + k * 0.11, D - 0.17, 1.6), (0.06, 0.01, 0.18), m.wall2)
            if k != 3:
                box((X(186) - 0.22 + k * 0.11, D - 0.18, 1.66), (0.09, 0.01, 0.05), m.black, rot=(0, 0.5, 0))
        # dozens of lines in one hand: strokes, not letters
        y = 2.52
        row = 0
        inks = [mat("ink1", "0a0d14", 0.9), mat("ink2", "18233a", 0.9), mat("ink3", "330c14", 0.9)]
        while y > 0.9:
            x = X(238) + 0.1 * rnd.random()
            while x < X(376) - 0.2 * rnd.random():
                w = 0.05 + 0.1 * rnd.random()
                box((x + w / 2, D - 0.1, y + 0.012 * rnd.random()), (w, 0.01, 0.045), inks[(row * 7) % 3], rot=(0, rnd.uniform(-0.18, 0.18), 0))
                x += w + 0.03 + 0.05 * (rnd.random() > 0.8)
            y -= 0.105
            row += 1
        if dark:
            x = X(252)
            while x < X(362):
                w = 0.07 + 0.1 * rnd.random()
                box((x + w / 2, D - 0.13, 1.72), (w, 0.01, 0.07), ink, rot=(0, rnd.uniform(-0.12, 0.12), 0))
                x += w + 0.045
        bed(m, X(420), w=1.7)
    if n == 5:
        for k in range(10):
            g = (-0.42, 1.36) if k < 3 else (0.12, 1.12)
            j = k if k < 3 else k - 3
            ellipsoid((X(48) + g[0] + 0.11 * (j % 4), D - 0.47, g[1] - 0.12 * (j // 4)), (0.045, 0.02, 0.045), m.black)
        for k in range(34):
            ellipsoid((X(48) + rnd.uniform(-0.62, 0.62), D - 0.46, rnd.uniform(0.85, 1.7)), (0.035, 0.015, 0.035), m.wall2 if k % 2 else m.black)
        bed(m, X(230))
        box((X(330), D - 0.14, 1.75), (0.8, 0.06, 0.56), m.wall2, 0.02)   # charts
        for k in range(4):
            tube([(X(316) + k * 0.12, D - 0.19, 1.6), (X(320) + k * 0.13, D - 0.19, 1.9)], 0.008, m.white)
        if not (mem or dim):
            figure("dom", X(356), D - 0.62, dict(lean=-16, head=34, arm_l=16, arm_r=30, elb_l=30, elb_r=56, leg_l=74, leg_r=86, knee_l=34, knee_r=10, dz=-0.79), 62)
        box((X(428), D - 0.3, 0.35), (0.6, 0.5, 0.7), m.wall2, 0.04)
        box((X(428), D - 0.3, 0.76), (0.3, 0.2, 0.12), m.redpipe, 0.02)
    if mem:
        lib.world((0.16, 0.12, 0.09), 0.5)
        for x in LAMP:
            area((x, 1.2, 3.04), (x, 1.4, 0), 1.3, 66, WARM, 0.3)
    elif dim:
        lib.world((0.1, 0.07, 0.06), 0.34)
        area((-1.0, 0.8, 2.9), (-1.0, 1.6, 0), 0.8, 12, (1.0, 0.4, 0.2), 0.3)
    elif dark:
        lib.world((0.05, 0.09, 0.16), 0.35)
        area((X(48), 0.9, 2.5), (X(60), 1.8, 0), 0.5, 12, TEAL)
        area((X(306), 1.2, 1.9), (X(306), D, 1.7), 0.9, 2.5, TEAL)
    else:
        lib.world((0.07, 0.11, 0.18), 0.32)
        for x, e in zip(LAMP, {1: (46, 30), 2: (40, 44), 3: (24, 30), 4: (62, 40), 5: (44, 54)}[n]):
            area((x, 1.3, 3.04), (x, 1.45, 0), 1.2, e, COOL, 0.3)
    kit.deck_light(10)
    tube([(4.7, -0.6, -1.5), (4.7, -0.6, 5)], 0.12, m.fg)

    def stamp(out):
        if n == 5:
            u, v = kit.at(X(120), D - 0.2, 2.3, W)
            out[v - 5:v + 6, u - 14:u + 14, :3] = lib.hex_rgb("090c15")
            lib.stamp_digits(out, "03:07", u - 11, v - 3, "ee5a50")
    kit.finish(what, W, 0.45 if dark or dim else 0.18, stamp)
