"""Puts pictures from out/ under each other, to look at several at once. Usage: blender -b -P sheet.py -- name.png a b c"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np

import lib

out, *names = sys.argv[sys.argv.index("--") + 1:]
rows = []
for n in names:
    img = bpy.data.images.load(os.path.join(lib.OUT, n + ".png"))
    w, h = img.size
    a = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)[::-1]
    rows.append(a[a.shape[0] * 2 // 10:a.shape[0] * 82 // 100] if h == 270 else a)
W = max(r.shape[1] for r in rows)
full = []
for r in rows:
    pad = np.zeros((r.shape[0] + 4, W, 4), np.float32)
    pad[..., 3] = 1
    a = r[..., 3:]
    pad[:r.shape[0], :r.shape[1], :3] = r[..., :3] * a + 0.35 * (1 - a)
    full.append(pad)
lib.save(np.concatenate(full), out, 2)
