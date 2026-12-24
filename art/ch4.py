"""Chapter 4. Usage: blender -b -P ch4.py -- tunnel|arm|printer|printer_off|deck|deck_dark"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import body
import kit
import lib
from kit import COOL, D, RED, SIT, TEAL, figure
from lib import area, box, cable, ellipsoid, mat, point, tube

what = sys.argv[sys.argv.index("--") + 1]
lib.reset()
ring = lambda x, y, z, r, t, mt, n=30: tube([(x + r * math.cos(a), y + r * math.sin(a), z) for a in [math.tau * k / n for k in range(n)]], t, mt, cyclic=True)

if what == "arm":                                          # 96 x 120, hangs from the rail
    m = kit.Mats()
    box((0, 0, 2.3), (0.7, 0.4, 0.22), m.redpipe, 0.04)
    for s in (-1, 1):
        ellipsoid((s * 0.24, -0.22, 2.4), (0.08, 0.04, 0.08), m.steel)
    ellipsoid((0, 0, 2.14), (0.17, 0.17, 0.15), m.steel)
    tube([(0, 0, 2.1), (0.42, 0, 1.6)], 0.075, m.white)
    ellipsoid((0.42, 0, 1.6), (0.12, 0.12, 0.12), m.steel)
    tube([(0.42, 0, 1.6), (0.02, 0, 1.02)], 0.06, m.white)
    ellipsoid((0.02, 0, 1.0), (0.1, 0.1, 0.1), m.steel)
    # two padded fingers, made for carrying people
    for s in (-1, 1):
        tube([(0.02, 0, 0.98), (0.02 + s * 0.2, -0.02, 0.84), (0.02 + s * 0.16, -0.04, 0.58)], 0.045, m.cloth)
        ellipsoid((0.02 + s * 0.16, -0.04, 0.56), (0.06, 0.07, 0.07), m.cloth)
    ellipsoid((0.0, -0.22, 2.3), (0.05, 0.03, 0.05), m.cyan)
    cable((0.1, -0.05, 2.15), (0.45, -0.1, 1.55), 0.12, 0.018, m.black)
    lib.world((0.08, 0.12, 0.2), 0.7)
    area((-0.8, -1.6, 2.9), (0, 0, 1.4), 0.7, 44, COOL)
    area((1.2, -0.8, 1.0), (0, 0, 1.4), 0.6, 16, RED)
    lib.camera(96, 120, 0, 1.45)
    lib.save(lib.pixelate(lib.render(64, transparent=True, exposure=0.15), dither=0), "arm")
elif what == "tunnel":
    W = 1344
    X = lambda p: kit.px(p, W)
    m = kit.Mats(False)
    kit.shell(m, 28, (X(210), X(470), X(760), X(1050)), ())
    kit.side_door(m, X(48), m.black)
    kit.side_door(m, X(1292), m.black)
    kit.rail(m, 28)
    # pipes everywhere: nobody was meant to live in here
    for z, t, mt in ((0.35, 0.13, m.pipe), (0.62, 0.07, m.redpipe), (2.35, 0.1, m.steel), (2.55, 0.06, m.pipe), (2.68, 0.05, m.redpipe)):
        last = X(108)
        for p in (330, 620, 910, 1180):
            tube([(last, D - 0.24, z), (X(p) - 0.72, D - 0.24, z)], t, mt)
            last = X(p) + 0.72
        tube([(last, D - 0.24, z), (X(1236), D - 0.24, z)], t, mt)
    void = mat("alc", "121a2c", 0.9)
    for p in (330, 620, 910, 1180):
        x = X(p)
        box((x, D - 0.1, 1.2), (1.24, 0.16, 2.4), void)
        for s in (-1, 1):
            box((x + s * 0.68, D - 0.3, 1.22), (0.16, 0.6, 2.44), m.rib, 0.04)
        box((x, D - 0.3, 2.46), (1.52, 0.6, 0.14), m.rib, 0.04)
        box((x, D - 0.62, 2.46), (0.7, 0.03, 0.05), m.cyan)
        area((x, D - 0.5, 2.36), (x, D - 0.4, 0), 0.5, 7, TEAL)
    # tally marks scratched by several hands
    for g in range(5):
        for k in range(5):
            box((X(604) + (g % 3) * 0.3 + k * 0.045 - 0.05, D - 0.2, 1.75 - (g // 3) * 0.32 + 0.03 * math.sin(g * 3 + k)), (0.014, 0.01, 0.17), m.white, rot=(0, 0.05 * math.sin(g + k), 0))
    for k, p in enumerate(range(150, 1290, 38)):
        if min(abs(p - a) for a in (330, 620, 910, 1180)) > 44 and k % 3 == 0:
            box((X(p), D - 0.2, 1.5 + 0.3 * math.sin(k)), (0.3, 0.12, 0.4), m.wall2, 0.03)
            box((X(p), D - 0.27, 1.6 + 0.3 * math.sin(k)), (0.05, 0.02, 0.05), m.red)
    lib.world((0.05, 0.08, 0.15), 0.36)
    for p in (210, 470, 760, 1050):
        area((X(p), 1.0, 2.7), (X(p), 1.9, 0), 0.5, 16, RED)
        box((X(p), D - 0.52, 2.72), (0.24, 0.1, 0.08), m.red)
    area((X(60), 1.0, 2.6), (X(70), 1.9, 0), 0.5, 16, COOL)
    area((X(1280), 1.0, 2.6), (X(1270), 1.9, 0), 0.5, 16, COOL)
    kit.deck_light(28)
    for p in (400, 1000):
        tube([(X(p), -0.6, -1.5), (X(p), -0.6, 5)], 0.13, m.fg)
    kit.finish("tunnel", W, 0.45)
elif what.startswith("printer"):
    off = what.endswith("off")
    W = 960
    X = lambda p: kit.px(p, W)
    m = kit.Mats()
    LAMPS = (-6.6, -2.9, 5.2)
    kit.shell(m, 20, (-9.45, X(118), X(486), 9.5), LAMPS)
    kit.side_door(m, X(48), m.black)
    kit.side_door(m, X(912), m.black)
    kit.rail(m, 20)
    # one hundred and six drawers, as long as a person
    front = mat("drawer", "8fa0ac", 0.4, 0.4, wear=0.25)
    for c in range(9):
        for r in range(5):
            x, z = X(152) + c * 0.76, 0.42 + r * 0.46
            box((x, D - 0.14, z), (0.7, 0.14, 0.4), front, 0.03)
            box((x, D - 0.24, z - 0.08), (0.26, 0.05, 0.035), m.steel, 0.01)
            box((x - 0.2, D - 0.22, z + 0.08), (0.14, 0.01, 0.06), m.white)
            ellipsoid((x + 0.25, D - 0.22, z + 0.09), (0.022, 0.01, 0.022), m.red if (c * 5 + r) % 7 else m.cyan)
    # the tank and its half-made occupant
    tx, ty = X(548), 1.7
    tube([(tx, ty, 0.0), (tx, ty, 0.55)], 0.62, m.wall2)
    tube([(tx, ty, 2.45), (tx, ty, 3.2)], 0.62, m.wall2)
    for z in (0.56, 2.44):
        ring(tx, ty, z, 0.6, 0.05, m.steel)
    fluid = mat("fluid", "12444f" if not off else "0e2b35", 0.3, emit=1.0 if not off else 0.12)
    box((tx, ty + 0.35, 1.5), (0.98, 0.06, 1.9), fluid)
    for s in (-1, 1):
        tube([(tx + s * 0.55, ty - 0.1, 0.55), (tx + s * 0.55, ty - 0.1, 2.45)], 0.03, m.steel)
    b = body.build(dict(lean=8, head=26, arm_l=6, arm_r=8, elb_l=16, elb_r=18, leg_l=0, leg_r=0, knee_l=0, knee_r=0, dz=0.0), (tx, ty, 0.36), 60, glow=False)
    lib.bpy.context.view_layer.update()
    for o in list(lib.bpy.data.objects):                   # nothing below the waist yet
        p = o
        while p.parent:
            p = p.parent
        if p == b and o.type == "MESH" and (o.matrix_world.translation.z < 1.27 and any(q in o.data.materials[0].name for q in ("suit", "boot"))) and o.parent.matrix_world.translation.z < 1.4:
            lib.bpy.data.objects.remove(o)
    ring(tx, ty, 1.27, 0.34, 0.03, m.steel)                # the print head
    ring(tx, ty, 1.24, 0.3, 0.02, m.cyan if not off else m.cyan_dim)
    tube([(tx + 0.34, ty, 1.27), (tx + 0.55, ty, 1.27)], 0.025, m.steel)
    # the real Tham, at the machine he finished
    cx = X(700)
    box((cx + 0.55, D - 0.45, 0.5), (1.5, 0.7, 1.0), m.wall2, 0.04)
    box((cx + 0.55, D - 0.55, 1.03), (1.55, 0.75, 0.07), m.steel, 0.02, rot=(0.15, 0, 0))
    kit.monitor(m, cx + 0.45, 1.75, 1.3, 0.8)
    for k in range(7):
        box((cx - 0.02 + k * 0.15, D - 0.29, 1.5 + 0.16 * abs(math.sin(k * 1.7))), (0.07, 0.01, 0.1 + 0.3 * abs(math.sin(k * 1.7))), m.cyan_dim)
    box((X(684), 1.45, 0.45), (0.46, 0.46, 0.08), m.black, 0.02)
    tube([(X(684), 1.45, 0), (X(684), 1.45, 0.42)], 0.05, m.steel)
    box((X(684) - 0.24, 1.45, 0.86), (0.07, 0.44, 0.74), m.black, 0.02)
    lib.mat("suit", "7d8a86", 0.95)
    figure("tham", X(684), 1.45, dict(SIT, lean=12, head=44, arm_l=46, arm_r=44, elb_l=34, elb_r=30), 24)
    # core record
    lx = X(790)
    box((lx, D - 0.35, 0.8), (0.6, 0.5, 1.6), m.wall, 0.05)
    box((lx, D - 0.62, 1.32), (0.46, 0.02, 0.34), m.screen)
    kit.mnemos_ring(m, lx, D - 0.64, 1.32, 0.1)
    for k in range(5):
        box((lx - 0.16 + k * 0.08, D - 0.62, 0.95), (0.05, 0.02, 0.05), m.cyan)
    lib.world((0.08, 0.13, 0.2), 0.3)
    for x, e in zip(LAMPS, (44, 54, 34)):
        area((x, 1.2, 3.04), (x, 1.45, 0), 1.3, e, COOL, 0.3)
    if not off:
        point((tx, 0.9, 1.6), 12, TEAL)
    area((tx, 0.4, 2.6), (tx, ty, 1.7), 0.5, 8 if not off else 4, COOL)
    area((X(690), 0.5, 2.8), (X(690), 1.5, 0.8), 0.6, 18, COOL)
    kit.deck_light(20)
    cable((-8.4, -0.6, 3.7), (-3.4, -0.6, 4.4), 0.6, 0.05, m.fg)
    tube([(7.95, -0.6, -1.5), (7.95, -0.6, 5)], 0.13, m.fg)
    kit.finish(what, W, 0.18)
else:
    dark = what.endswith("dark")
    W = 768
    X = lambda p: kit.px(p, W)
    m = kit.Mats(False)
    g0, g1 = X(190), X(640)
    kit.shell(m, 16, (-7.7, X(172), X(658), 7.72), (), gap=(g0, g1))
    # taller window than the kit's gap: cut-in frame
    kit.side_door(m, X(48), m.black)
    kit.side_door(m, X(720), m.black)
    kit.node(m, X(132))
    kit.stars(X(415), 1.9, 11, 3.4, 130)
    for x in (g0, X(340), X(490), g1):
        box((x, D - 0.14, 1.8), (0.14, 0.34, 1.5), m.rib, 0.03)
    for z in (1.16, 2.4):
        box((X(415), D - 0.14, z), (g1 - g0 + 0.2, 0.34, 0.12), m.rib, 0.03)
    # AEGIS-07, seen from AEGIS-07
    hullx = mat("shiphull", "57367f" if not dark else "221538", 0.6, emit=0.4 if not dark else 0.2)
    lit = mat("warmw", "ffd9a0", emit=6) if not dark else mat("deadw", "130c22", 0.9)
    y, sx, sz = 8.0, X(430), 1.02                          # further away sits higher in this camera
    box((sx, y, sz), (5.4, 0.4, 0.62), hullx, 0.12)
    box((sx - 1.2, y, sz + 0.42), (2.0, 0.4, 0.34), hullx, 0.08)
    box((sx + 0.9, y, sz - 0.4), (2.4, 0.4, 0.26), hullx, 0.06)
    box((sx + 2.85, y, sz), (0.6, 0.4, 0.98), hullx, 0.08)
    ellipsoid((sx - 2.75, y, sz), (0.55, 0.3, 0.3), hullx)
    tube([(sx - 0.2, y, sz + 0.5), (sx - 0.2, y, sz + 1.0)], 0.02, hullx)
    for k in range(20):
        box((sx - 2.4 + k * 0.25, y - 0.25, sz + 0.06), (0.13, 0.02, 0.11), lit)
    for k in range(7):
        box((sx - 2.0 + k * 0.25, y - 0.25, sz + 0.44), (0.13, 0.02, 0.1), lit)
    for k in range(8):
        box((sx - 0.1 + k * 0.27, y - 0.25, sz - 0.4), (0.1, 0.02, 0.07), lit)
    if not dark:
        box((sx + 3.18, y, sz), (0.1, 0.3, 0.6), mat("violet", "8258ad", emit=3))
    # signal lamp desk under the window
    lx = X(440)
    box((lx, D - 0.62, 0.45), (1.5, 0.6, 0.9), m.wall2, 0.04)
    box((lx, D - 0.7, 0.94), (1.56, 0.66, 0.06), m.steel, 0.02, rot=(0.2, 0, 0))
    for k in range(4):
        box((lx - 0.42 + k * 0.28, D - 0.95, 0.96), (0.16, 0.14, 0.05), m.cyan if k % 2 else m.white, 0.01, rot=(0.2, 0, 0))
    tube([(lx + 0.62, D - 0.6, 0.95), (lx + 0.62, D - 0.6, 1.3)], 0.03, m.steel)
    ellipsoid((lx + 0.62, D - 0.56, 1.4), (0.14, 0.14, 0.14), m.steel)
    for p in (236, 590):
        box((X(p), D - 0.6, 0.24), (0.9, 0.5, 0.1), m.wall, 0.03)
        for s in (-1, 1):
            box((X(p) + s * 0.36, D - 0.6, 0.1), (0.07, 0.44, 0.2), m.steel)
    lib.world((0.06, 0.09, 0.17), 0.34)
    area((X(415), D + 1.6, 2.1), (X(415), 0.8, 0.2), 6.0, 90 if not dark else 26, (0.62, 0.42, 1.0) if not dark else (0.5, 0.6, 1.0), 1.0)
    area((X(80), 0.9, 2.8), (X(90), 1.9, 0), 0.8, 20, COOL)
    area((X(700), 0.9, 2.8), (X(695), 1.9, 0), 0.7, 16, COOL)
    point((lx, 1.3, 1.3), 3, TEAL)
    kit.deck_light(16)
    kit.finish(what, W, 0.4)
