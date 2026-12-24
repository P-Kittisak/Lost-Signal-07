"""Close-up panels for the puzzles. Usage: blender -b -P closeups.py -- keypad|valves|power|wheel|card"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np

import lib
from lib import area, box, cable, ellipsoid, mat, tube

what = sys.argv[sys.argv.index("--") + 1]
# these pictures use their own scale: `px` pixels for `span` metres across


def shoot(w, h, span, name, transparent=False, dither=0.035, ex=0.1):
    lib.camera(w, h, 0, 0, tilt=0)
    lib.bpy.context.scene.camera.data.ortho_scale = span
    out = lib.pixelate(lib.render(96, transparent=transparent, exposure=ex), dither=dither)
    lib.save(out, name)
    lib.save(out, name + "_x3", 3)
    return out


def plate(w, h):
    box((0, 0.1, 0), (w + 1, 0.1, h + 1), mat("wallp", "2a3e5d", 0.7, 0.2, wear=0.4))
    box((0, 0.02, 0), (w, 0.1, h), mat("plate", "4a6480", 0.5, 0.4, wear=0.35), 0.03)
    for x in (-w / 2 + 0.07, w / 2 - 0.07):
        for z in (-h / 2 + 0.07, h / 2 - 0.07):
            ellipsoid((x, -0.04, z), (0.028, 0.02, 0.028), mat("screw", "7d93a8", 0.35, 0.8))
            box((x, -0.06, z), (0.04, 0.01, 0.007), mat("slot", "10141d"), rot=(0, 0.6, 0))


def light():
    lib.world((0.09, 0.14, 0.2), 0.55)
    area((-1.2, -2.2, 2.0), (0, 0, 0), 0.8, 74, (0.76, 0.9, 1.0))
    area((1.8, -1.6, -0.9), (0, 0, 0), 0.6, 12, (0.2, 0.8, 0.9))


lib.reset()
black = mat("black", "10141d", 0.5)
steel = mat("steel", "7d93a8", 0.35, 0.7, wear=0.2)
if what == "keypad":                                       # 176 x 232, 1.76 x 2.32 m
    plate(1.6, 2.16)
    box((0, -0.05, 0.78), (1.24, 0.06, 0.34), black, 0.03)
    box((0, -0.085, 0.78), (1.14, 0.02, 0.24), mat("scr", "0e2b35", 0.4, emit=0.8))
    keys = "123456789C0E"
    for i, k in enumerate(keys):
        x, z = -0.42 + (i % 3) * 0.42, 0.33 - (i // 3) * 0.36
        box((x, -0.06, z), (0.36, 0.08, 0.3), black, 0.03)
        worn = k in "2479"
        box((x, -0.11, z), (0.31, 0.1, 0.25), mat("keyworn" if worn else "key", "a98768" if worn else "5f7f9f", 0.25 if worn else 0.7, wear=0.1), 0.05 if worn else 0.03)
        if worn:                                           # rubbed bright in the middle
            ellipsoid((x + 0.02, -0.158, z - 0.01), (0.105, 0.012, 0.08), mat("rub", "d3b08d", 0.3))
    light()
    shoot(176, 232, 2.32, "close_keypad")
elif what == "power":                                      # 320 x 180, 3.2 x 1.8 m
    plate(3.04, 1.64)
    box((0, -0.05, 0.55), (2.6, 0.06, 0.26), black, 0.03)
    for i in range(5):
        x = -1.12 + i * 0.56
        box((x, -0.05, -0.17), (0.42, 0.06, 0.94), black, 0.03)
        box((x, -0.085, -0.12), (0.07, 0.03, 0.5), mat("rail", "20304b", 0.6))
    cable((-1.5, -0.02, -0.75), (-1.3, -0.02, -1.0), 0.05, 0.03, black)
    light()
    shoot(320, 180, 3.2, "close_power")
elif what == "valves":                                     # 320 x 180
    plate(3.04, 1.64)
    pipe = mat("pipe", "51402f", 0.4, 0.6, wear=0.3)
    for z in (0.02, -0.66):
        tube([(-1.45, -0.1, z), (1.45, -0.1, z)], 0.07, steel)
    for i in range(4):
        x = -1.02 + i * 0.52
        tube([(x, -0.1, 0.02), (x, -0.1, -0.66)], 0.05, pipe)
        box((x, -0.12, 0.02), (0.18, 0.18, 0.18), steel, 0.02)
    # valve D has burst before: soot blown out around it, not a neat shape
    soft, burnt = mat("soot", "1c2940", 0.95), mat("scorch", "0b0f1a", 0.95)
    for k in range(26):
        a = k * 2.4; r = 0.045 * math.sqrt(k) * (1 + 0.3 * math.sin(k * 7.1))
        s = 0.1 * (1 + 0.45 * math.sin(k * 3.7))
        x, z = 0.54 + r * 1.15 * math.cos(a), -0.32 + r * math.sin(a)
        ellipsoid((x, -0.03, z), (s * 1.7, 0.012, s * 1.35), soft)
        if k < 16:
            ellipsoid((x, -0.036, z), (s * 1.1, 0.014, s * 0.85), burnt)
    box((0.9, -0.09, 0.45), (0.02, 0.02, 0.02), steel)
    tube([(0.95 + 0.29 * math.cos(a), -0.12, 0.42 + 0.29 * math.sin(a)) for a in [math.tau * k / 36 for k in range(36)]], 0.035, steel, cyclic=True)
    ellipsoid((0.95, -0.08, 0.42), (0.28, 0.03, 0.28), mat("dial", "b9c7cd", 0.5))
    box((-0.45, -0.05, 0.42), (1.5, 0.08, 0.62), black, 0.04)
    box((1.2, -0.08, -0.35), (0.2, 0.08, 0.62), black, 0.03)
    light()
    shoot(320, 180, 3.2, "close_valves")
elif what == "wheel":                                      # 8 turns of a wheel, 48 x 48 each
    frames = []
    for f in range(8):
        lib.reset()
        red = mat("wheel", "bf3138", 0.4, wear=0.25)
        a0 = -f * (math.tau / 4) / 8
        tube([(0.19 * math.cos(a), 0, 0.19 * math.sin(a)) for a in [math.tau * k / 32 for k in range(32)]], 0.036, red, cyclic=True)
        for k in range(4):
            a = a0 + k * math.tau / 4
            tube([(0, 0, 0), (0.18 * math.cos(a), 0, 0.18 * math.sin(a))], 0.026, red)
        ellipsoid((0, -0.03, 0), (0.06, 0.05, 0.06), mat("hub", "7d93a8", 0.35, 0.8))
        light()
        lib.camera(48, 48, 0, 0, tilt=0)
        lib.bpy.context.scene.camera.data.ortho_scale = 0.48
        frames.append(lib.pixelate(lib.render(48, transparent=True, exposure=0.1), dither=0))
    sheet = np.concatenate(frames, 1)
    lib.save(sheet, "wheel")
    lib.save(sheet, "wheel_x3", 3)
elif what == "card":                                       # 200 x 128
    paper = mat("paper", "c6d6df", 0.9, wear=0.12)
    box((0, 0.05, 0), (3, 0.02, 2), mat("tab", "0d1220", 0.8))
    box((0, 0, 0), (1.8, 0.02, 1.08), paper, 0.03)
    box((0, -0.015, 0.4), (1.8, 0.01, 0.2), mat("strip", "861d28", 0.8))
    ellipsoid((0.72, -0.012, -0.36), (0.13, 0.004, 0.1), mat("thumb", "7d9bb6", 0.9))
    box((0.62, -0.012, 0.06), (0.36, 0.006, 0.22), mat("chip", "a98768", 0.3, 0.6))
    light()
    shoot(200, 128, 2.0, "close_card")
elif what == "seats":                                      # the galley table from above, 320 x 180
    box((0, 0.3, 0), (4, 0.1, 2.4), mat("floor", "20304b", 0.7, wear=0.5))
    for x in (-1.2, -0.4, 0.4, 1.2):
        box((x, 0.24, 0), (0.012, 0.02, 2.4), black)
    for x, z in ((-1.2, 0), (-0.45, 0.66), (0.55, 0.66), (-0.45, -0.66), (0.55, -0.66)):
        ellipsoid((x, 0.1, z), (0.2, 0.05, 0.2), mat("stool", "375072", 0.7))
        tube([(x + 0.2 * math.cos(a), 0.06, z + 0.2 * math.sin(a)) for a in [math.tau * k / 28 for k in range(28)]], 0.016, steel, cyclic=True)
    box((0.06, -0.05, 0), (2.1, 0.08, 0.78), mat("table", "7d93a8", 0.4, 0.5, wear=0.35), 0.04)
    box((0.06, -0.08, 0), (1.98, 0.06, 0.66), mat("top", "a0b8cb", 0.5, 0.2, wear=0.2), 0.03)
    for k, (dx, dz) in enumerate(((-0.14, 0), (-0.09, 0.02), (-0.04, -0.01), (0.03, 0.015), (0.08, -0.01), (0.12, 0.02), (0.16, 0))):  # his knuckles, for years
        ellipsoid((0.55 + dx, -0.115, -0.31 + dz), (0.022, 0.012, 0.018), black)
        ellipsoid((0.555 + dx, -0.112, -0.316 + dz), (0.032, 0.01, 0.026), mat("bruise", "486688", 0.9))
    light()
    shoot(320, 180, 3.2, "close_seats", ex=-0.1)
elif what == "cup":                                        # five cups from above, 34 x 34 each
    frames = []
    for c in ("57367f", "e8f0f0", "a98768", "22909a", "bf3138"):
        lib.reset()
        ring = lambda r, t, m, y: tube([(r * math.cos(a), y, r * math.sin(a)) for a in [math.tau * k / 32 for k in range(32)]], t, m, cyclic=True)
        ellipsoid((0, 0, 0), (0.115, 0.04, 0.115), mat("tin", "7d93a8", 0.4, 0.5))
        ellipsoid((0, -0.03, 0), (0.09, 0.02, 0.09), mat("coffee", "33271f", 0.2))
        ring(0.112, 0.022, mat("rim", c, 0.5), -0.03)
        tube([(0.11, 0, 0.05), (0.158, -0.01, 0.03), (0.158, -0.01, -0.03), (0.11, 0, -0.05)], 0.014, mat("rim", c, 0.5))
        light()
        lib.camera(34, 34, 0, 0, tilt=0)
        lib.bpy.context.scene.camera.data.ortho_scale = 0.34
        frames.append(lib.pixelate(lib.render(48, transparent=True, exposure=0.2), dither=0))
    sheet = np.concatenate(frames, 1)
    lib.save(sheet, "cups")
    lib.save(sheet, "cups_x3", 3)
elif what == "doses":                                      # tray, shelf and bottle, 320 x 180
    plate(3.04, 1.64)
    box((0.35, -0.05, 0.32), (2.0, 0.06, 0.62), black, 0.05)
    box((0.35, -0.08, 0.32), (1.9, 0.05, 0.52), mat("tray", "a0b8cb", 0.35, 0.5, wear=0.2), 0.05)
    box((0.35, -0.07, -0.62), (2.1, 0.12, 0.06), steel, 0.01)
    # the bottle: 25 of 40 left
    box((-1.12, -0.09, -0.02), (0.5, 0.1, 1.06), mat("glass", "33271f", 0.2), 0.08)
    box((-1.12, -0.09, 0.62), (0.34, 0.12, 0.2), mat("lid", "c6d6df", 0.6), 0.03)
    box((-1.12, -0.15, 0.3), (0.42, 0.01, 0.22), mat("label", "d3b08d", 0.9))
    for k in range(25):
        x, z = -1.28 + (k % 5) * 0.08 + 0.02 * (k // 5 % 2), -0.46 + (k // 5) * 0.082
        ellipsoid((x, -0.15, z), (0.034, 0.02, 0.026), mat("pill", "efd6b4", 0.6))
    light()
    shoot(320, 180, 3.2, "close_doses")
elif what == "bands":                                      # six channels, 320 x 180
    plate(3.04, 1.64)
    for i in range(6):
        x = -1.2 + i * 0.48
        box((x, -0.05, 0.2), (0.42, 0.06, 1.0), black, 0.03)
        box((x, -0.085, 0.2), (0.34, 0.02, 0.9), mat("scr", "0a1a22", 0.3))
        box((x, -0.06, -0.58), (0.3, 0.08, 0.28), black, 0.03)
        box((x, -0.1, -0.58), (0.05, 0.03, 0.2), mat("rail", "20304b", 0.6))
    light()
    shoot(320, 180, 3.2, "close_bands")
elif what == "palm":                                       # the reader beside cabin 5, 220 x 180
    plate(2.04, 1.64)
    box((0, -0.06, -0.06), (1.1, 0.08, 1.3), black, 0.06)
    box((0, -0.11, -0.06), (0.98, 0.03, 1.18), mat("read", "0e2b35", 0.2, emit=0.7), 0.05)
    hand = mat("print", "18656f", 0.6, emit=1.2)
    ellipsoid((0, -0.12, -0.24), (0.23, 0.02, 0.25), hand)
    for x, z, a, l in ((-0.19, 0.1, 0.22, 0.17), (-0.07, 0.19, 0.06, 0.2), (0.06, 0.18, -0.07, 0.19), (0.18, 0.08, -0.22, 0.15), (0.29, -0.2, -0.95, 0.15)):
        ellipsoid((x, -0.12, z), (0.05, 0.02, l), hand, rot=(0, -a, 0))
    light()
    shoot(220, 180, 2.2, "close_palm")
elif what == "bar":                                        # the door of cabin 5, and the bar on its own
    box((0, 0.1, 0), (4, 0.1, 2.4), mat("wallp", "2a3e5d", 0.7, 0.2, wear=0.4))
    box((0, 0.02, 0), (2.1, 0.1, 2.4), mat("door", "4a6480", 0.5, 0.3, wear=0.35))
    for s in (-1, 1):
        box((s * 1.05, 0.0, 0), (0.05, 0.12, 2.4), black)
        for z in (0.62, -0.42):
            box((s * 1.24, -0.08, z), (0.24, 0.2, 0.34), mat("bracket", "861d28", 0.5, wear=0.3), 0.03)
    box((0, -0.04, 0.42), (0.98, 0.06, 0.5), steel, 0.05)
    box((0, -0.07, 0.42), (0.84, 0.04, 0.38), mat("pane", "0a1a22", 0.15), 0.03)
    light()
    shoot(320, 180, 3.2, "close_bar")
elif what == "beam":
    box((0, 0, 0), (2.56, 0.16, 0.24), mat("beam", "7d93a8", 0.4, 0.6, wear=0.4), 0.03)
    for s in (-1, 1):
        box((s * 1.16, -0.03, 0), (0.24, 0.16, 0.26), mat("bracket", "bf3138", 0.5, wear=0.3), 0.02)
    tube([(-0.2, -0.1, 0), (-0.2, -0.2, 0), (0.2, -0.2, 0), (0.2, -0.1, 0)], 0.035, black)
    light()
    shoot(260, 30, 2.6, "beam", transparent=True, dither=0)
elif what == "rods":                                       # five channels into the core, 320 x 180
    plate(3.04, 1.64)
    for i in range(5):
        x = -1.12 + i * 0.56
        box((x, -0.05, 0.0), (0.4, 0.06, 1.42), black, 0.03)
        box((x, -0.085, 0.0), (0.2, 0.03, 0.86), mat("well", "0a1a22", 0.3))
        for k in range(5):
            box((x - 0.15, -0.09, -0.34 + k * 0.17), (0.06, 0.02, 0.012), steel)
    light()
    shoot(320, 180, 3.2, "close_rods")
elif what == "lamps":                                      # three rows of five, 320 x 180
    plate(3.04, 1.64)
    for r in range(3):
        box((0, -0.05, 0.5 - r * 0.5), (2.7, 0.06, 0.42), black, 0.03)
        for i in range(5):
            box((-0.3 + i * 0.37, -0.085, 0.5 - r * 0.5), (0.32, 0.03, 0.34), mat("lens", "0d1220" if r == 1 else "221538", 0.2), 0.03)
    light()
    shoot(320, 180, 3.2, "close_lamps")
elif what == "wave":                                       # the scope in the command centre, 320 x 150
    plate(3.04, 1.34)
    box((0, -0.05, 0), (2.86, 0.06, 1.16), black, 0.04)
    box((0, -0.085, 0), (2.72, 0.02, 1.02), mat("scr", "0a1a22", 0.3, emit=0.5))
    light()
    shoot(320, 150, 3.2, "close_wave")
