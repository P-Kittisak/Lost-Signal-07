"""The player: a jointed figure posed by angles. Everyone printed from Tham looks like this."""
import math

from lib import box, ellipsoid, empty, limb, mat

# joint angles in degrees, positive swings forward
IDLE = dict(lean=3, head=4, arm_l=-3, arm_r=5, elb_l=10, elb_r=14, leg_l=3, leg_r=-4, knee_l=3, knee_r=5, dz=0.0)


def walk(t):
    """Pose at phase t (0..1) of a tired, careful walk."""
    s = math.sin(math.tau * t)

    def leg(p):
        a = math.sin(math.tau * p)
        thigh = 21 * a + 3
        knee = 5 + 40 * max(0.0, math.cos(math.tau * p)) ** 1.6 + 7 * max(0.0, -a)
        return thigh, knee
    ll, kl = leg(t)
    lr, kr = leg(t + 0.5)
    return dict(lean=6, head=7, arm_l=-17 * s, arm_r=17 * s, elb_l=16 + 7 * max(0, -s), elb_r=16 + 7 * max(0, s),
                leg_l=ll, leg_r=lr, knee_l=kl, knee_r=kr, dz=-0.022 * abs(s))


# suit, shoulders, skin, hair, size, and how the hair is worn
LOOKS = {
    "tham": ("a9b7bf", "3a4a5c", "c79a78", "15131a", 1.0, "short"),
    "ilse": ("375072", "20304b", "d8b49a", "a9a294", 0.985, "bun"),
    "noor": ("e0e6e6", "9fb0b8", "a77a58", "1c1418", 0.95, "long"),
    "sora": ("6b5a3c", "3d3324", "dcb898", "17151c", 0.92, "bob"),
    "dom": ("7a4a2c", "3a2a20", "6e4a36", "120e10", 1.05, "beard"),
}


def build(pose=IDLE, loc=(0, 0, 0), yaw=22, wound=False, who="tham", glow=True):
    """Figure 1.76 m tall facing +x, turned `yaw` degrees towards the camera."""
    c_suit, c_dark, c_skin, c_hair, size, style = LOOKS[who]
    k = "" if who == "tham" else "_" + who
    suit = mat("suit" + k, c_suit, 0.8)
    dark = mat("suit_dark" + k, c_dark, 0.8)
    boot = mat("boot", "1b222e", 0.5)
    skin = mat("skin" + k, c_skin, 0.55)
    hair = mat("hair" + k, c_hair, 0.5)
    band = mat("band", "3cc4c9", emit=5) if glow else mat("band_off", "18656f", 0.5)
    burn = mat("burn", "861d28", 0.4)
    hd = lambda a: math.radians(-a)

    root = empty(loc)
    root.rotation_euler = (0, 0, math.radians(-yaw))
    root.scale = (size, size, size)
    hip = empty((0, 0, 0.92 + pose["dz"]), root)
    chest = empty((0, 0, 0.06), hip)
    chest.rotation_euler = (0, hd(-pose["lean"]), 0)

    ellipsoid((0, 0, 0.0), (0.125, 0.165, 0.13), suit, hip)
    limb((0, 0, 0.02), (0.01, 0, 0.36), 0.125, 0.15, suit, chest, 1.25)
    ellipsoid((0, 0, 0.015), (0.132, 0.17, 0.034), dark, chest)
    ellipsoid((0.0, 0, 0.44), (0.12, 0.215, 0.085), dark, chest)
    limb((0.0, 0, 0.47), (0.02, 0, 0.56), 0.055, 0.05, skin, chest)

    head = empty((0.02, 0, 0.56), chest)
    head.rotation_euler = (0, hd(-pose["head"]), 0)
    ellipsoid((0.02, 0, 0.115), (0.098, 0.078, 0.125), skin, head)
    ellipsoid((0.05, 0, 0.05), (0.06, 0.055, 0.055), skin, head)
    ellipsoid((0.118, 0, 0.095), (0.02, 0.014, 0.025), skin, head)
    ellipsoid((-0.008, 0, 0.142), (0.096, 0.086, 0.108), hair, head)
    ellipsoid((0.032, 0, 0.205), (0.07, 0.068, 0.042), hair, head)
    ellipsoid((-0.045, 0, 0.075), (0.052, 0.066, 0.06), hair, head)
    if style == "bun":
        ellipsoid((-0.115, 0, 0.15), (0.05, 0.05, 0.05), hair, head)
    elif style == "long":
        limb((-0.05, 0, 0.1), (-0.075, 0, -0.12), 0.075, 0.045, hair, head, 1.1)
    elif style == "bob":
        ellipsoid((-0.02, 0, 0.09), (0.088, 0.094, 0.1), hair, head)
    elif style == "beard":
        ellipsoid((0.066, 0, 0.026), (0.05, 0.056, 0.042), hair, head)
    for y in (-0.036, 0.036):
        ellipsoid((0.108, y, 0.118), (0.012, 0.012, 0.009), hair, head)

    for side, y in (("r", -1), ("l", 1)):
        sh = empty((0, y * 0.205, 0.42), chest)
        sh.rotation_euler = (0, hd(pose["arm_" + side]), 0)
        limb((0, 0, 0), (0, y * 0.02, -0.28), 0.062, 0.048, suit, sh)
        el = empty((0, y * 0.02, -0.29), sh)
        el.rotation_euler = (0, hd(pose["elb_" + side]), 0)
        limb((0, 0, 0), (0, 0, -0.22), 0.048, 0.038, suit, el)
        ellipsoid((0.008, 0, -0.30), (0.036, 0.028, 0.058), burn if wound and side == "r" else skin, el)
        if side == "r":
            box((0, 0, -0.235), (0.088, 0.088, 0.024), band, parent=el)

        th = empty((0, y * 0.088, -0.03), hip)
        th.rotation_euler = (0, hd(pose["leg_" + side]), 0)
        limb((0, 0, 0), (0, 0, -0.40), 0.088, 0.062, suit, th)
        kn = empty((0, 0, -0.41), th)
        kn.rotation_euler = (0, hd(-pose["knee_" + side]), 0)
        limb((0, 0, 0), (0, 0, -0.26), 0.062, 0.05, suit, kn)
        limb((0, 0, -0.27), (0, 0, -0.40), 0.058, 0.055, boot, kn)
        box((0.045, 0, -0.44), (0.25, 0.10, 0.075), boot, 0.03, parent=kn)
    return root
