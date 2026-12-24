"""Shared helpers: modelling, lighting, rendering and the pixel-art pass."""
import math
import os

import bpy
import numpy as np
from mathutils import Vector

PX_PER_M = 48  # one metre is 48 game pixels
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)

# The whole game is drawn with these colours only.
PALETTE = [
    "05060b", "090c15", "0d1220", "121a2c", "18233a", "20304b", "2a3e5d", "375072",
    "486688", "5f7f9f", "7d9bb6", "a0b8cb", "c6d6df", "e8f0f0",
    "0a1a22", "0e2b35", "12444f", "18656f", "22909a", "3cc4c9", "8df0ea",
    "1a080d", "330c14", "55121c", "861d28", "bf3138", "ee5a50", "ffa088",
    "2a1c26", "46303c", "6b4753", "95676d",
    "130c22", "221538", "382257", "57367f", "8258ad",
    "1d1714", "33271f", "4a3a2e", "7a5f47", "a98768", "d3b08d", "efd6b4",
]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()


def srgb_to_linear(c):
    c = np.asarray(c, dtype=np.float32)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def hex_rgb(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], dtype=np.float32)


_mats = {}


def mat(name, color, rough=0.6, metal=0.0, emit=0.0, wear=0.0):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    rgb = (*[float(v) for v in srgb_to_linear(hex_rgb(color))], 1.0)
    b.inputs["Base Color"].default_value = rgb
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = rgb
        b.inputs["Emission Strength"].default_value = emit
    if wear:
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 2.3
        noise.inputs["Detail"].default_value = 6
        ramp = nt.nodes.new("ShaderNodeMapRange")
        ramp.inputs["From Min"].default_value = 0.35
        ramp.inputs["From Max"].default_value = 0.65
        ramp.inputs["To Min"].default_value = 1 - wear
        ramp.inputs["To Max"].default_value = 1 + wear * 0.4
        mul = nt.nodes.new("ShaderNodeVectorMath")
        mul.operation = "SCALE"
        mul.inputs[0].default_value = rgb[:3]
        nt.links.new(geo.outputs["Position"], noise.inputs["Vector"])
        nt.links.new(noise.outputs[0], ramp.inputs["Value"])
        nt.links.new(ramp.outputs[0], mul.inputs["Scale"])
        nt.links.new(mul.outputs[0], b.inputs["Base Color"])
    _mats[name] = m
    return m


def _finish(o, material, parent=None, bevel=0.0, smooth=False):
    if material:
        o.data.materials.append(material)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL")
        mod.width = bevel
        mod.segments = 2
    if smooth:
        o.data.shade_smooth()
    if parent:
        o.parent = parent
    return o


def _obj(name, mesh):
    o = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(o)
    return o


def box(c, s, material, bevel=0.0, rot=(0, 0, 0), parent=None):
    """Box from its centre and full size."""
    x, y, z = (v / 2 for v in s)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z),
         (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new("box")
    me.from_pydata(v, [], f)
    o = _obj("box", me)
    o.location = c
    o.rotation_euler = rot
    return _finish(o, material, parent, bevel)


def tube(points, r, material, parent=None, cyclic=False):
    """Round pipe or cable through the points."""
    cu = bpy.data.curves.new("tube", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for p, q in zip(sp.points, points):
        p.co = (*q, 1)
    sp.use_cyclic_u = cyclic
    o = _obj("tube", cu)
    cu.materials.append(material)
    if parent:
        o.parent = parent
    return o


def cable(a, b, sag, r, material, n=14):
    a, b = Vector(a), Vector(b)
    pts = []
    for i in range(n + 1):
        t = i / n
        p = a.lerp(b, t)
        p.z -= sag * 4 * t * (1 - t)
        pts.append(p)
    return tube(pts, r, material)


def ellipsoid(c, s, material, parent=None, rot=(0, 0, 0)):
    import bmesh
    me = bpy.data.meshes.new("ell")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=1)
    bm.to_mesh(me)
    bm.free()
    o = _obj("ell", me)
    o.location, o.scale, o.rotation_euler = c, s, rot
    return _finish(o, material, parent, smooth=True)


def limb(a, b, r1, r2, material, parent=None, flat=1.0):
    """Tapered capsule between two local points."""
    import bmesh
    a, b = Vector(a), Vector(b)
    d = b - a
    L = d.length
    me = bpy.data.meshes.new("limb")
    bm = bmesh.new()
    rings, seg = [], 16
    prof = [(-r1 * math.cos(t), r1 * math.sin(t)) for t in np.linspace(0.15, math.pi / 2, 5)]
    prof += [(L + r2 * math.sin(t), r2 * math.cos(t)) for t in np.linspace(0, math.pi / 2 - 0.15, 5)]
    for z, r in prof:
        rings.append([bm.verts.new((r * math.cos(k * math.tau / seg), flat * r * math.sin(k * math.tau / seg), z))
                      for k in range(seg)])
    for p, q in zip(rings, rings[1:]):
        for k in range(seg):
            bm.faces.new((p[k], p[(k + 1) % seg], q[(k + 1) % seg], q[k]))
    bm.faces.new(reversed(rings[0]))
    bm.faces.new(rings[-1])
    bm.to_mesh(me)
    bm.free()
    o = _obj("limb", me)
    o.location = a
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    return _finish(o, material, parent, smooth=True)


def empty(loc, parent=None):
    o = bpy.data.objects.new("joint", None)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if parent:
        o.parent = parent
    return o


def area(loc, target, size, energy, color, size_y=None):
    li = bpy.data.lights.new("area", "AREA")
    li.energy, li.color = energy, color
    li.size = size
    if size_y:
        li.shape, li.size_y = "RECTANGLE", size_y
    o = _obj_light(li, loc)
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def point(loc, energy, color, r=0.08):
    li = bpy.data.lights.new("pt", "POINT")
    li.energy, li.color, li.shadow_soft_size = energy, color, r
    return _obj_light(li, loc)


def _obj_light(li, loc):
    o = bpy.data.objects.new(li.name, li)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    return o


def camera(w_px, h_px, cx, cz, tilt=8.0):
    """Side-on orthographic camera, tilted down a little so floors show."""
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("cam")
    cam.type = "ORTHO"
    cam.ortho_scale = max(w_px, h_px) / PX_PER_M
    o = bpy.data.objects.new("cam", cam)
    sc.collection.objects.link(o)
    t = math.radians(tilt)
    d = 30
    o.location = (cx, -d * math.cos(t), cz + d * math.sin(t))
    o.rotation_euler = (math.pi / 2 - t, 0, 0)
    sc.camera = o
    sc.render.resolution_x, sc.render.resolution_y = w_px, h_px
    sc.render.resolution_percentage = 100
    return o


def world(color, strength):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength


def render(samples=96, transparent=False, exposure=0.0):
    """Render the frame and return linear-light sRGB-encoded pixels, top row first."""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 5
    sc.cycles.filter_width = 0.8
    sc.render.film_transparent = transparent
    sc.view_settings.view_transform = "Filmic"
    sc.view_settings.look = "Medium High Contrast"
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    path = os.path.join(OUT, f"_raw_{os.getpid()}.png")
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(path)
    w, h = img.size
    buf = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(buf)
    bpy.data.images.remove(img)
    os.remove(path)
    return buf.reshape(h, w, 4)[::-1].copy()


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], dtype=np.float32) / 16 - 0.47


def _lab(rgb):
    """Oklab, so that 'nearest colour' matches what the eye sees."""
    l = srgb_to_linear(np.clip(rgb, 0, 1))
    m1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566],
                   [.0883024619, .2817188376, .6299787005]], dtype=np.float32)
    m2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099],
                   [.0259040371, .7827717662, -.8086757660]], dtype=np.float32)
    return np.cbrt(l @ m1.T) @ m2.T


def pixelate(px, dither=0.045):
    """Snap a render to the palette with light ordered dithering."""
    pal = np.stack([hex_rgb(c) for c in PALETTE])
    h, w, _ = px.shape
    lab = _lab(px[..., :3])
    lab[..., 0] += np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w] * dither
    d = ((lab[:, :, None, :] - _lab(pal)[None, None]) ** 2 * np.array([1.0, 2.2, 2.2])).sum(-1)
    out = np.ones_like(px)
    out[..., :3] = pal[d.argmin(-1)]
    out[..., 3] = (px[..., 3] > 0.5).astype(np.float32)
    out[out[..., 3] == 0] = 0
    return out


DIGITS = {
    "1": ("0010", "0110", "0010", "0010", "0010", "0010", "0111"),
    "5": ("1111", "1000", "1110", "0001", "0001", "1001", "0110"),
    "6": ("0110", "1000", "1000", "1110", "1001", "1001", "0110"),
    "0": ("0110", "1001", "1001", "1001", "1001", "1001", "0110"),
    "3": ("1110", "0001", "0001", "0110", "0001", "0001", "1110"),
    "7": ("1111", "0001", "0001", "0010", "0010", "0100", "0100"),
    ":": ("0", "0", "1", "0", "1", "0", "0"),
}


def stamp_digits(px, text, x, y, color):
    """Draw LED digits straight onto the pixel grid so they stay readable."""
    c = hex_rgb(color)
    for ch in text:
        for j, row in enumerate(DIGITS[ch]):
            for i, on in enumerate(row):
                if on == "1":
                    px[y + j, x + i, :3] = c
        x += len(DIGITS[ch][0]) + 1


def to_px(x, y, z, w, h, cx, cz, tilt=8.0):
    """World position to pixel position for a camera made by camera()."""
    t = math.radians(tilt)
    return (round(w / 2 + (x - cx) * PX_PER_M),
            round(h / 2 - ((z - cz) * math.cos(t) + y * math.sin(t)) * PX_PER_M))


def save(px, name, scale=1):
    if scale > 1:
        px = px.repeat(scale, 0).repeat(scale, 1)
    h, w, _ = px.shape
    img = bpy.data.images.new(name, w, h, alpha=True)
    img.pixels.foreach_set(px[::-1].astype(np.float32).ravel())
    img.filepath_raw = os.path.join(OUT, name + ".png")
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)
    print("SAVED", name, w, h)
