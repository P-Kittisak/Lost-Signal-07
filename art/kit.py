"""Parts every room of the ship shares."""
import math

import lib
from lib import area, box, cable, ellipsoid, mat, point, tube

COOL, TEAL, RED = (0.72, 0.9, 1.0), (0.15, 0.85, 0.9), (1.0, 0.1, 0.07)
D, H = 2.7, 3.2


class Mats:
    """The ship's materials. `lit` is False when the ceiling lamps are off."""

    def __init__(self, lit=True, warm=False):
        if warm:                                           # remembered rooms: the same ship in lamplight
            for name, c in (("hull", "2a2320"), ("wall", "7a6a58"), ("wall2", "54483e"), ("rib", "8a7862"), ("floor", "4a3f36"), ("steel", "a8988a")):
                mat(name, c, 0.6, 0.2, wear=0.3)
            mat("lamp", "ffe2b8", emit=9 if lit else 0.0)
        self.hull = mat("hull", "18233a", 0.75, wear=0.3)
        self.wall = mat("wall", "4a6480", 0.6, 0.2, wear=0.35)
        self.wall2 = mat("wall2", "35495f", 0.65, 0.2, wear=0.35)
        self.rib = mat("rib", "5b7690", 0.5, 0.4, wear=0.3)
        self.floor = mat("floor", "2c3c50", 0.35, 0.4, wear=0.4)
        self.steel = mat("steel", "7d93a8", 0.35, 0.7, wear=0.2)
        self.black = mat("black", "10141d", 0.5)
        self.white = mat("white", "b9c7cd", 0.5, wear=0.15)
        self.cloth = mat("cloth", "8fa6b3", 0.9)
        self.pipe = mat("pipe", "51402f", 0.4, 0.6, wear=0.3)
        self.redpipe = mat("redpipe", "861d28", 0.5, wear=0.3)
        self.lamp = mat("lamp", "c6e4ea", emit=9 if lit else 0.0)
        self.cyan = mat("cyan", "3cc4c9", emit=5)
        self.cyan_dim = mat("cyan_dim", "18656f", emit=1.4)
        self.red = mat("red", "ff3a30", emit=9)
        self.screen = mat("screen", "0e2b35", 0.2, emit=1.2)
        self.void = mat("void", "0d1220", 0.9)
        self.fg = mat("fg", "05060b", 1.0)


def shell(m, width, ribs, lamps, gap=None):
    """Floor, walls, ceiling and the cut-open decks above and below. `gap` = (x0, x1) leaves out wall panels."""
    w = width + 1
    n = math.ceil(w / 2 / 1.25)
    if gap:
        for x0, x1 in ((-w / 2, gap[0]), (gap[1], w / 2)):
            box(((x0 + x1) / 2, D + 0.1, 1.6), (x1 - x0, 0.2, 3.6), m.wall2)
        box(((gap[0] + gap[1]) / 2, D + 0.1, 0.5), (gap[1] - gap[0], 0.2, 1.4), m.wall2)
        box(((gap[0] + gap[1]) / 2, D + 0.1, 2.8), (gap[1] - gap[0], 0.2, 0.9), m.wall2)
    else:
        box((0, D + 0.1, 1.6), (w, 0.2, 3.6), m.wall2)
    box((0, D / 2, -0.06), (w, D, 0.12), m.floor)
    box((0, D / 2, H + 0.08), (w, D, 0.16), m.hull)
    for x in range(-math.ceil(w), math.ceil(w)):
        box((x * 0.5 + 0.25, D / 2, 0.004), (0.47, D - 0.1, 0.012), m.floor, 0.008)
    for i in range(-n, n + 1):
        x = i * 1.25
        box((x, D - 0.02, 0.62), (1.19, 0.08, 0.95), m.wall2, 0.025)
        if not gap or x + 0.6 < gap[0] or x - 0.6 > gap[1]:
            box((x, D - 0.03, 1.72), (1.19, 0.08, 1.12), m.wall, 0.03)
            for dx in (-0.52, 0.52):
                for z in (1.24, 2.2):
                    box((x + dx, D - 0.08, z), (0.035, 0.03, 0.035), m.steel)
        box((x, D - 0.02, 2.72), (1.19, 0.08, 0.74), m.wall2, 0.025)
        if i % 2 == 0:
            for k in range(5):
                box((x, D - 0.08, 0.42 + k * 0.075), (0.75, 0.04, 0.025), m.black)
    box((0, D - 0.1, 1.13), (w, 0.09, 0.06), m.steel, 0.01)
    for x in ribs:
        box((x, D - 0.16, 1.6), (0.24, 0.34, 3.2), m.rib, 0.04)
        box((x, D - 0.62, 2.92), (0.22, 1.1, 0.16), m.rib, 0.03, rot=(math.radians(-24), 0, 0))
    # above the ceiling and below the floor: the cross-section
    box((0, 0.3, 4.85), (w, 1.0, 0.7), m.hull)
    box((0, 0.3, -1.5), (w, 1.0, 0.9), m.hull)
    box((0, 2.2, 3.9), (w, 0.1, 1.6), m.void)
    box((0, 2.2, -0.7), (w, 0.1, 1.4), m.void)
    for z, r, mt, y in ((3.62, 0.13, m.steel, 0.7), (3.95, 0.07, m.pipe, 0.5), (4.16, 0.05, m.redpipe, 0.6), (4.33, 0.05, m.pipe, 0.8),
                        (-0.42, 0.09, m.pipe, 0.5), (-0.66, 0.06, m.steel, 0.4), (-0.86, 0.05, m.redpipe, 0.6)):
        tube([(-w / 2, y, z), (w / 2, y, z)], r, mt)
    half = int(width / 2)
    for x in range(-half + (half + 1) % 2, half + 1, 2):
        box((x + 0.4, 0.25, 3.85), (0.12, 0.3, 1.2), m.rib, 0.02)
        box((x - 0.3, 0.25, -0.6), (0.12, 0.3, 1.0), m.rib, 0.02)
        tube([(x, 0.4, 3.62), (x, 0.4, 3.3)], 0.06, m.steel)
    box((0, 0.02, 3.28), (w, 0.06, 0.1), m.rib, 0.01)
    box((0, 0.02, -0.1), (w, 0.06, 0.1), m.rib, 0.01)
    for x in lamps:
        box((x, 1.35, H - 0.04), (1.5, 0.42, 0.1), m.black, 0.02)
        box((x, 1.35, H - 0.1), (1.34, 0.26, 0.04), m.lamp)


def deck_light(width):
    area((0, 0.2, 4.7), (0, 0.8, 3.6), width - 2, 26, (0.4, 0.6, 1.0), 0.3)
    area((0, 0.0, -1.0), (0, 0.6, -0.4), width - 2, 9, (1.0, 0.45, 0.3), 0.2)


def side_door(m, x, light):
    """Double door in the back wall with a status lamp above."""
    box((x, D - 0.18, 1.35), (1.9, 0.4, 2.7), m.rib, 0.06)
    box((x, D - 0.36, 1.22), (1.5, 0.12, 2.42), m.black)
    for s in (-1, 1):
        box((x + s * 0.365, D - 0.4, 1.21), (0.71, 0.1, 2.38), m.wall, 0.04)
        box((x + s * 0.4, D - 0.47, 1.65), (0.4, 0.04, 0.7), m.wall2, 0.03)
        for k in range(4):
            box((x + s * 0.38, D - 0.47, 0.35 + k * 0.13), (0.56, 0.03, 0.05), m.redpipe if k % 2 else m.black)
    box((x, D - 0.44, 2.58), (0.7, 0.06, 0.09), light)


def monitor(m, x, z, w, h):
    box((x, D - 0.2, z), (w + 0.14, 0.12, h + 0.14), m.black, 0.03)
    box((x, D - 0.27, z), (w, 0.02, h), m.screen)


def mnemos_ring(m, x, y, z, r):
    pts = [(x + r * math.cos(a), y, z + r * math.sin(a)) for a in [math.tau * i / 28 for i in range(28)]]
    tube(pts, r * 0.14, m.steel, cyclic=True)
    tube([(x + (p[0] - x) * 0.72, y - 0.01, z + (p[2] - z) * 0.72) for p in pts], r * 0.072, m.cyan, cyclic=True)
    ellipsoid((x, y, z), (r * 0.34, 0.05, r * 0.34), m.cyan)


def px(x, width_px):
    """Metres from the middle of the room for a pixel column."""
    return (x - width_px / 2) / lib.PX_PER_M


def node(m, x):
    """MNEMOS machine set into the wall: where the game is saved."""
    box((x, D - 0.22, 1.5), (0.72, 0.22, 1.2), m.wall2, 0.06)
    box((x, D - 0.35, 1.5), (0.56, 0.06, 1.0), m.black, 0.04)
    mnemos_ring(m, x, D - 0.42, 1.68, 0.19)
    for k in range(5):
        box((x - 0.14 + 0.07 * k, D - 0.4, 1.26), (0.03, 0.03, (0.08, 0.17, 0.11, 0.2, 0.07)[k]), m.cyan)
    for dx in (-0.2, 0.2):
        lib.cable((x + dx, D - 0.2, 2.1), (x + dx * 3, D - 0.3, 3.1), 0.12, 0.04, m.black)
    lib.point((x, 1.7, 1.7), 5, TEAL)


def rail(m, width, y=1.5):
    """The track EVA's maintenance arm runs on."""
    w = width + 1
    tube([(-w / 2, y, 2.8), (w / 2, y, 2.8)], 0.04, m.steel)
    for k in range(-int(w / 2), int(w / 2) + 1, 2):
        box((k + 0.5, y, 2.95), (0.07, 0.14, 0.26), m.rib)


def stars(cx, cz, w, h, n=90, seed=7, y=12.0):
    import random
    r = random.Random(seed)
    box((cx, y + 0.2, cz), (w + 2, 0.1, h + 2), mat("space", "090c15", 1.0))
    st = mat("star", "c6d6df", emit=3)
    for _ in range(n):
        s = r.choice((0.016, 0.018, 0.03))
        box((cx + r.uniform(-w / 2, w / 2), y, cz + r.uniform(-h / 2, h / 2)), (s, 0.02, s), st)


def figure(who, x, y, pose, yaw=22, lying=False, z=0.0, **k):
    import body
    root = body.build(pose, (x, y, z), yaw, who=who, glow=k.pop("glow", False), **k)
    if lying:
        root.rotation_euler = (0, -math.pi / 2, 0)
    return root


SIT = dict(lean=6, head=8, leg_l=80, leg_r=84, knee_l=80, knee_r=82, arm_l=30, arm_r=34, elb_l=60, elb_r=64, dz=-0.4)
LIE = dict(lean=0, head=-4, leg_l=2, leg_r=-2, knee_l=2, knee_r=2, arm_l=6, arm_r=8, elb_l=14, elb_r=16, dz=0.0)
SLUMP = dict(lean=34, head=40, leg_l=80, leg_r=84, knee_l=80, knee_r=82, arm_l=60, arm_r=64, elb_l=60, elb_r=40, dz=-0.4)
WARM = (1.0, 0.68, 0.36)


def finish(name, width_px, exposure, stamp=None, samples=96):
    lib.camera(width_px, 270, 0, 1.6)
    out = lib.pixelate(lib.render(samples, exposure=exposure))
    if stamp:
        stamp(out)
    lib.save(out, name)
    lib.save(out, name + "_x2", 2)


def at(x, y, z, width_px):
    return lib.to_px(x, y, z, width_px, 270, 0, 1.6)
