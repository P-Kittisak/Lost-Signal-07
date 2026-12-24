"""Full-screen pictures, 480 x 270. Usage: blender -b -P pictures.py -- mirror|photo|ship|end_acceptance|end_denial|end_rescue|end_loop|end_awakening|end_observer"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np

import body
import kit
import lib
from kit import COOL, LIE, RED, SIT, TEAL, WARM, figure
from lib import area, box, cable, ellipsoid, mat, point, tube

what = sys.argv[sys.argv.index("--") + 1]
lib.reset()
rnd = random.Random(5)
STAND = dict(lean=0, head=0, arm_l=3, arm_r=3, elb_l=8, elb_r=8, leg_l=0, leg_r=0, knee_l=0, knee_r=0, dz=0.0)
circle = lambda x, y, z, r, t, mt, n=48: tube([(x + r * math.cos(a), y, z + r * math.sin(a)) for a in [math.tau * k / n for k in range(n)]], t, mt, cyclic=True)


def shoot(span, cx, cz, tilt=0, ex=0.1, w=480, h=270):
    lib.camera(w, h, cx, cz, tilt)
    bpy.context.scene.camera.data.ortho_scale = span
    return lib.pixelate(lib.render(96, exposure=ex), dither=0.04)


def done(out, name=None):
    lib.save(out, name or what)
    lib.save(out, "_" + (name or what), 2)


if what == "mirror":                                       # the room in the glass: lit, and one person in it
    wall = mat("w", "8a93a6", 0.7, wear=0.25)
    violet = (0.72, 0.5, 1.0)
    box((0, 3.0, 1.5), (6, 0.1, 3), wall)
    box((0, 1.5, -0.05), (6, 3, 0.1), mat("f", "4a5a74", 0.5, wear=0.3))
    for x in (-1.6, 0.0, 1.6):
        box((x, 2.93, 1.5), (0.03, 0.05, 3), mat("seam", "35495f", 0.8))
    box((0.35, 2.3, 0.76), (1.9, 0.7, 0.06), mat("desk", "a0b8cb", 0.4, 0.4))
    for s in (-1, 1):
        box((0.35 + s * 0.88, 2.3, 0.37), (0.07, 0.6, 0.74), mat("leg", "5f7f9f", 0.5))
    ellipsoid((1.05, 2.4, 1.2), (0.09, 0.09, 0.09), mat("bulb", "ffd9a0", emit=9))
    tube([(1.05, 2.45, 0.78), (1.05, 2.45, 1.15)], 0.018, mat("leg", "5f7f9f"))
    for k in range(4):
        box((-0.35 + k * 0.17, 2.4, 0.9), (0.1, 0.1, 0.2 + 0.05 * (k % 2)), mat(f"b{k}", ("861d28", "e8f0f0", "a98768", "375072")[k]))
    box((0.3, 1.55, 0.44), (0.5, 0.5, 0.08), mat("chair", "20304b", 0.8), 0.03)
    mat("hair_noor", "0d1220", 1.0)
    figure("noor", 0.3, 1.6, dict(SIT, head=16, lean=12, arm_l=52, arm_r=56, elb_l=44, elb_r=40), -90)
    # frame of the mirror
    fr = mat("frame", "10141d", 0.5)
    for s in (-1, 1):
        box((s * 1.72, -0.5, 1.15), (0.9, 0.1, 3), fr)
        box((0, -0.5, 1.15 + s * 1.06), (4, 0.1, 0.5), fr)
        box((s * 1.28, -0.56, 1.15), (0.05, 0.05, 1.66), mat("rim", "7d93a8", 0.3, 0.8))
        box((0, -0.56, 1.15 + s * 0.82), (2.6, 0.05, 0.05), mat("rim", "7d93a8", 0.3, 0.8))
    lib.world((0.12, 0.1, 0.2), 0.5)
    area((0, 0.9, 2.9), (0, 2.2, 0.6), 1.4, 130, violet)
    point((1.05, 2.1, 1.25), 8, WARM)
    area((1.6, 2.6, 2.4), (0.3, 1.6, 1.0), 0.5, 26, violet)
    area((-2.4, -2.0, 2.2), (0, -0.5, 1), 0.6, 12, COOL)
    done(shoot(3.7, 0, 1.15))
elif what == "photo":
    box((0, 0.3, 0), (5, 0.1, 3), mat("wallp", "35495f", 0.7, wear=0.4))
    box((0, 0.2, 0), (2.76, 0.04, 1.62), mat("paper", "c6d6df", 0.8, wear=0.1))
    box((0, 0.17, 0.04), (2.56, 0.02, 1.34), mat("sky", "486688", 0.9))
    crew = ("ilse", "noor", "sora", "tham", "dom")
    heads = {}
    for k, who in enumerate(crew):
        x = -1.0 + k * 0.5
        r = figure(who, x, 0.0, STAND, 90, z=0)
        size = body.LOOKS[who][4]
        r.scale = (size * 0.35, size * 0.95, size * 0.95)  # pressed flat, like paper
        r.location = (x, 0.12, -1.27)
        heads[who] = (x, (0.98 + 0.56 + 0.115) * size * 0.95 - 1.27)
    white = mat("scratch", "e8f0f0", 0.9)
    deep = mat("deep", "05060b", 0.9)
    for who, (x, z) in heads.items():
        if who == "tham":
            continue
        for k in range(46):                                # layer over layer
            a = rnd.uniform(0.15, 1.0) * rnd.choice((-1, 1))
            box((x + rnd.gauss(0, 0.045), -0.14 - k * 0.002, z + rnd.gauss(0, 0.05)), (rnd.uniform(0.12, 0.3), 0.004, rnd.uniform(0.006, 0.013)), white if k % 3 else deep, rot=(0, a, 0))
    # the lower half of the figures is cut off by the edge of the print
    box((0, -0.2, -0.95), (2.76, 0.02, 0.58), mat("paper", "c6d6df"))
    box((0, -0.2, -1.6), (5, 0.03, 0.76), mat("wallp", "35495f"))
    for s in (-1, 1):
        box((s * 1.36, -0.22, 0.8), (0.24, 0.01, 0.16), mat("tape", "a98768", 0.9), rot=(0, s * 0.7, 0))
    lib.world((0.12, 0.17, 0.24), 0.6)
    area((-1.4, -2.4, 2.0), (0, 0, 0), 0.8, 130, COOL)
    done(shoot(3.3, 0, -0.04, ex=0.05))
elif what == "ship":                                       # five of them at a lit window, waving
    hullx = mat("hull", "57367f", 0.6, emit=0.25)
    rim = mat("rim", "382257", 0.6, emit=0.1)
    back = mat("room", "efd6b4", 0.8, emit=1.1)
    box((0, 1.6, 1.4), (6, 0.1, 3.4), back)
    for s in (-1, 1):
        box((0, 0, 1.36 + s * 1.62), (9, 0.3, 1.3), hullx)
        box((s * 3.4, 0, 1.2), (2.2, 0.3, 4), hullx)
        box((0, -0.18, 1.36 + s * 1.0), (4.9, 0.14, 0.08), rim)
        box((s * 2.36, -0.18, 1.36), (0.1, 0.14, 2.06), rim)
    for x in (-1.68, 0.87):
        box((x + 0.4, -0.1, 1.36), (0.05, 0.1, 2.0), rim)
    for k, who in enumerate(("ilse", "noor", "sora", "tham", "dom")):
        figure(who, -1.7 + k * 0.85, 0.7, dict(STAND, arm_l=140 + 6 * (k % 3), elb_l=30 + 5 * k), 88, z=-0.1)
    lib.world((0.12, 0.08, 0.2), 0.4)
    area((0, 0.9, 2.6), (0, 0.6, 0.6), 2.4, 60, WARM)
    area((0.6, -2.4, 1.6), (0, 0.7, 1.5), 1.2, 26, (0.9, 0.86, 1.0))
    area((-2.4, -2.6, 3.0), (0, 0, 1.2), 1.4, 46, (0.6, 0.35, 1.0))
    done(shoot(5.4, 0, 1.36))
elif what == "end_acceptance":                             # one person, one window, morning of nothing
    kit.stars(0, 1.6, 12, 7, 170, seed=3)
    m = kit.Mats(False)
    for x in (-3.4, 3.4):
        box((x, 1.0, 1.6), (0.3, 0.4, 5), m.rib, 0.05)
    box((0, 1.0, 0.36), (12, 0.5, 0.24), m.rib, 0.05)
    box((0, 1.0, 3.75), (12, 0.5, 0.3), m.rib, 0.05)
    box((0, 0.2, -0.1), (12, 3, 0.2), m.floor)
    sun = mat("sun", "ffe2b8", emit=22)
    ellipsoid((1.9, 9, 1.35), (0.34, 0.1, 0.34), sun)
    figure("tham", -0.5, 0.3, dict(body.IDLE, head=-6), -74, glow=False)
    box((0.35, 0.3, 0.3), (0.5, 0.5, 0.6), m.wall2, 0.05)
    lib.world((0.06, 0.1, 0.18), 0.4)
    area((3.0, 3.0, 2.2), (-0.5, 0.2, 0.9), 0.9, 320, (1.0, 0.8, 0.56))
    area((-2.5, -2.0, 3.0), (0, 0, 1), 1.0, 14, COOL)
    done(shoot(6.8, 0, 1.75, 6, 0.3))
elif what == "end_loop":                                   # the same bed, seen from above
    m = kit.Mats(False)
    box((0, 0, -0.5), (8, 6, 0.1), m.floor)
    box((0, 0, -0.2), (2.5, 1.36, 0.4), m.wall2, 0.08)
    box((0, 0, 0.04), (2.3, 1.2, 0.14), m.white, 0.06)
    box((-0.86, 0, 0.14), (0.44, 0.74, 0.1), m.cloth, 0.05)
    figure("tham", 0.84, 0, LIE, z=0.22, lying=True, glow=True)
    for s in (-1, 1):                                      # and the beds on either side
        box((0, s * 1.9, -0.2), (2.5, 1.36, 0.4), m.wall2, 0.08)
        box((0, s * 1.9, 0.04), (2.3, 1.2, 0.14), m.white, 0.06)
        box((-0.86, s * 1.9, 0.14), (0.44, 0.74, 0.1), m.cloth, 0.05)
    for k in range(20):
        ellipsoid((rnd.uniform(-1.1, 1.1), rnd.uniform(-0.6, 0.6), 0.115), (rnd.uniform(0.03, 0.12), rnd.uniform(0.03, 0.09), 0.004), mat("wet", "7d9bb6", 0.1))
    lib.world((0.05, 0.08, 0.15), 0.3)
    area((-0.4, 0.2, 3.2), (-0.1, 0, 0), 0.7, 90, COOL)
    area((2.6, -2.0, 1.6), (0, 0, 0), 0.8, 26, TEAL)
    lib.camera(480, 270, 0, 0)
    c = bpy.context.scene.camera
    c.location, c.rotation_euler = (0, 0, 12), (0, 0, 0)
    c.data.ortho_scale = 5.6
    done(lib.pixelate(lib.render(96, exposure=0.25), dither=0.04))
elif what == "end_awakening":                              # five waves run into one and leave
    out = np.ones((270, 480, 4), np.float32)
    out[..., :3] = lib.hex_rgb("05060b")
    for _ in range(170):
        out[rnd.randrange(270), rnd.randrange(480), :3] = lib.hex_rgb(rnd.choice(("486688", "7d9bb6", "c6d6df")))
    cols = ["7d9bb6", "e8f0f0", "d3b08d", "3cc4c9", "ee5a50"]
    for u in range(480):
        t = u / 479
        join = 1 / (1 + math.exp(-(t - 0.46) * 15))
        for k in range(5):
            own = (k - 2) * 38 * (1 - join) + math.sin(u * (0.055 + 0.013 * k) + k * 2) * (15 - 3 * join)
            one = math.sin(u * 0.16) * 30 * math.exp(-((t - 0.72) / 0.2) ** 2) + math.sin(u * 0.31) * 9 * join
            v = 135 + own * (1 - join) + one * join
            for dv in range(-1, 2 if join > 0.7 else 1):
                y = int(round(v)) + dv
                if 0 <= y < 270:
                    out[y, u, :3] = lib.hex_rgb("8df0ea" if join > 0.7 else cols[k])
    for a in range(0, 3600):                               # the ring it leaves through
        r = 58
        x, y = 408 + r * 0.36 * math.cos(a / 572.96), 135 + r * math.sin(a / 572.96)
        for d in (0, 1):
            out[int(y), int(x) + d, :3] = lib.hex_rgb("3cc4c9")
    done(out)
elif what in ("end_denial", "end_rescue"):                 # from the rooms themselves
    src, x0 = {"end_denial": ("galley_full", 92), "end_rescue": ("bay_open", 0)}[what]
    img = bpy.data.images.load(os.path.join(lib.OUT, src + ".png"))
    w, h = img.size
    a = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(a)
    done(a.reshape(h, w, 4)[::-1][:, x0:x0 + 480])
elif what == "end_observer":                               # the whole ship, from where you have been sitting
    def pic(n):
        img = bpy.data.images.load(os.path.join(lib.OUT, n + ".png"))
        w, h = img.size
        a = np.empty(w * h * 4, np.float32)
        img.pixels.foreach_get(a)
        return a.reshape(h, w, 4)[::-1].copy()
    H = 162
    rows = [["deck", "command", "bay"], ["lab", "reactor", "printer"], ["hall", "galley", "room4"], ["medbay_normal", "corridor_window", "life"]]
    big = np.zeros((4 * H + 60, 2700, 4), np.float32)
    big[..., 3] = 1
    big[..., :3] = lib.hex_rgb("05060b")
    for _ in range(900):
        big[rnd.randrange(big.shape[0]), rnd.randrange(2700), :3] = lib.hex_rgb(rnd.choice(("486688", "7d9bb6", "c6d6df")))
    hull = lib.hex_rgb("20304b")
    for r, row in enumerate(rows):
        strips = [pic(n)[52:52 + H] for n in row]
        width = sum(s.shape[1] for s in strips) + 12 * (len(strips) - 1)
        x = (2700 - width) // 2 + (0, -60, 40, -20)[r]
        y = 30 + r * H
        big[y - 4:y + H + 4, x - 22:x + width + 22, :3] = hull
        for s in strips:
            big[y:y + H, x:x + s.shape[1]] = s
            x += s.shape[1] + 12
    lib.save(big, "cross")
    k = big.shape[1] / 480
    small = np.zeros((270, 480, 4), np.float32)
    small[..., 3] = 1
    small[..., :3] = lib.hex_rgb("05060b")
    for _ in range(200):
        small[rnd.randrange(270), rnd.randrange(480), :3] = lib.hex_rgb("486688")
    hh = int(big.shape[0] / k)
    y0 = (270 - hh) // 2
    for v in range(hh):
        for u in range(480):
            small[y0 + v, u, :3] = big[int(v * k):int((v + 1) * k) + 1, int(u * k):int((u + 1) * k) + 1, :3].mean((0, 1))
    done(lib.pixelate(small, dither=0.03))
