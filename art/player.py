"""Player sprite sheets. Usage: blender -b -P player.py -- normal|dark|ilse|noor|sora|dom|tham"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np

import body
import lib

state = sys.argv[sys.argv.index("--") + 1]
FW, FH, WALK, REST = 64, 104, 12, 4


crew = state if state in body.LOOKS else None


def frame(pose, yaw=22):
    lib.reset()
    body.build(pose, yaw=yaw, who=crew or "tham", glow=not crew)
    if state == "dark":
        lib.world((0.05, 0.09, 0.16), 0.5)
        lib.area((-1.5, -1.6, 2.2), (0, 0, 1), 0.6, 16, (0.3, 0.75, 0.9))
        lib.area((2.2, -0.6, 2.0), (0, 0, 1), 0.6, 16, (1.0, 0.16, 0.1))
        ex = 0.3
    else:
        lib.world((0.1, 0.15, 0.22), 0.9)
        lib.area((0.4, -0.9, 3.2), (0, 0, 0.9), 0.9, 62, (0.76, 0.9, 1.0))
        lib.area((-1.8, 0.9, 1.9), (0, 0, 1.1), 0.5, 26, (0.4, 0.8, 1.0))
        ex = 0.1
    lib.camera(FW, FH, 0, 0.95)
    return lib.pixelate(lib.render(48, transparent=True, exposure=ex), dither=0)


frames = [frame(body.walk(i / WALK)) for i in range(WALK)]
for i in range(REST):                                      # breathing
    s = 0.5 - 0.5 * math.cos(math.tau * i / REST)
    frames.append(frame(dict(body.IDLE, lean=3 + 1.6 * s, head=4 + 2.5 * s, dz=-0.012 * s, arm_r=5 + s, arm_l=-3 + s)))
I = body.IDLE
SIT = dict(I, lean=9, head=20, leg_l=74, leg_r=78, knee_l=70, knee_r=74, arm_l=16, arm_r=20, elb_l=44, elb_r=48, dz=-0.33)
MID = dict(I, lean=30, head=6, leg_l=44, leg_r=48, knee_l=56, knee_r=60, arm_l=20, arm_r=24, elb_l=30, elb_r=34, dz=-0.13)


def mix(a, b, t):
    return {k: a[k] + (b[k] - a[k]) * t for k in a}


frames += [frame(p) for p in (
    dict(I, arm_r=62, elb_r=18, lean=7, head=8),                             # 16 use something
    dict(I, arm_r=58, elb_r=62, lean=4),                                     # 17 knock, hand back
    dict(I, arm_r=66, elb_r=26, lean=7),                                     # 18 knock, hand on the wall
    dict(I, lean=-9, head=-4, arm_l=28, arm_r=34, elb_l=62, elb_r=70, leg_l=9, leg_r=-13, knee_l=8, knee_r=12, dz=-0.02),  # 19 startled
    SIT, mix(SIT, MID, 0.55), MID, mix(MID, I, 0.55),                        # 20-23 getting up
)]
WAVE = dict(I, arm_l=132, elb_l=46, lean=0, head=0)
frames += [frame(dict(I, lean=0, head=-2), 90), frame(WAVE, 74)]              # 24 facing us, 25 waving
sheet = np.concatenate(frames, 1)
lib.save(sheet, f"crew_{state}" if crew else f"player_{state}")
lib.save(sheet, f"_check_{state}", 2)
