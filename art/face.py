"""Close-up of body 106. The head is a MakeHuman (CC0) model from head_cc0.glb.
Usage: blender -b -P face.py [-- window]
`window` is the same face looking in through the door of cabin 5."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Euler, Vector

import lib
from lib import area, box, mat

WINDOW = "window" in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
lib.reset()
bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, "head_cc0.glb"))
for o in list(bpy.data.objects):
    if o.name.startswith(("far", "Icosphere")):
        bpy.data.objects.remove(o)
arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
arm.animation_data_clear()
for tr in arm.pose.bones:
    tr.rotation_mode = "XYZ"
    tr.rotation_euler = (0, 0, 0)
    tr.location = (0, 0, 0)

# cold, bloodless skin
for m in bpy.data.materials:
    b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None) if m.node_tree else None
    if not b or not m.name.startswith("body"):
        continue
    link = b.inputs["Base Color"].links[0]
    src = link.from_socket
    nt = m.node_tree
    hsv = nt.nodes.new("ShaderNodeHueSaturation")
    hsv.inputs["Saturation"].default_value = 0.62
    hsv.inputs["Value"].default_value = 0.95 if WINDOW else 0.8
    nt.links.new(src, hsv.inputs["Color"])
    nt.links.new(hsv.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.5

head = arm.pose.bones["head"]
bpy.context.view_layer.update()
hw = arm.matrix_world @ head.head
print("HEAD", hw, "FWD", arm.matrix_world.to_euler())
c = hw + Vector((0, 0, 0.075))

# the suit collar and the door behind
import bmesh
lib.ellipsoid(hw + Vector((0, 0.045, -0.2)), (0.24, 0.13, 0.115), mat("suitc", "8296a4", 0.85))
lib.tube([(hw.x + 0.083 * math.cos(a), hw.y + 0.02 + 0.083 * math.sin(a), hw.z - 0.085 - 0.02 * math.cos(a + 1.57)) for a in [math.tau * k / 30 for k in range(30)]], 0.02, mat("collar", "20304b", 0.8), cyclic=True)
door = mat("doorc", "35495f", 0.6, 0.3, wear=0.4)
box(c + Vector((0, 0.22, 0)), (2, 0.05, 2), door)
box(c + Vector((0, 0.18, 0.21)), (2, 0.05, 0.09), mat("barc", "7d93a8", 0.4, 0.7, wear=0.3), 0.01)
for x in (-0.33, 0.35):
    box(c + Vector((x, 0.19, 0)), (0.02, 0.03, 2), mat("grv", "10141d", 0.8))

if WINDOW:
    for o in list(bpy.data.objects):                       # behind: the hall wall, not the door
        if o.type == "MESH" and any(m and m.name in ("barc", "grv") for m in o.data.materials):
            bpy.data.objects.remove(o)
    fr = mat("frame", "20304b", 0.5, 0.3, wear=0.4)
    rim = mat("rimw", "7d93a8", 0.35, 0.8)
    fy = -0.3
    for s in (-1, 1):
        box(c + Vector((s * 0.485, fy, 0)), (0.6, 0.05, 2), fr)
        box(c + Vector((0, fy, s * 0.385 - 0.03)), (2, 0.05, 0.56), fr)
        lib.tube([c + Vector((s * 0.183, fy - 0.03, -0.133)), c + Vector((s * 0.183, fy - 0.03, 0.073))], 0.008, rim)
        lib.tube([c + Vector((-0.183, fy - 0.03, s * 0.103 - 0.03)), c + Vector((0.183, fy - 0.03, s * 0.103 - 0.03))], 0.008, rim)
    box(c + Vector((0.13, 0.17, 0.062)), (0.1, 0.03, 0.045), mat("clockb", "05060b", 0.6))

# head fallen to one side, mouth a little open; built by tilting the camera's world
jaw = arm.pose.bones.get("jaw")
if jaw:
    jaw.rotation_euler = (0.02 if WINDOW else 0.13, 0, 0)

sc = bpy.context.scene
cam = bpy.data.cameras.new("c")
cam.lens = 62
o = bpy.data.objects.new("c", cam)
sc.collection.objects.link(o)
o.location = c + (Vector((0, -1.5, -0.03)) if WINDOW else Vector((0.14, -0.8, -0.03)))
d = (c + Vector((0.0, 0, -0.045)) - o.location).to_track_quat("-Z", "Y").to_euler()
if not WINDOW:
    d.rotate_axis("Z", math.radians(13))
else:
    cam.lens = 96
o.rotation_euler = d
sc.camera = o
sc.render.resolution_x, sc.render.resolution_y = 320, 180

lib.world((0.05, 0.08, 0.14), 0.5)
area(c + Vector((-0.5, -0.75, 0.55)), c, 0.3, 3 if WINDOW else 11, (0.86, 0.93, 1.0))
if WINDOW:
    area(c + Vector((0.25, -0.05, 0.6)), c, 0.3, 9, (1.0, 0.78, 0.5))
    area(c + Vector((-0.05, -0.22, -0.4)), c, 0.2, 3.2, (1.0, 0.72, 0.45))
area(c + Vector((0.7, 0.0, 0.3)), c, 0.2, 0.7, (1.0, 0.25, 0.2))
area(c + Vector((0.4, -0.7, -0.2)), c, 0.4, 1.2, (0.55, 0.7, 1.0))
out = lib.pixelate(lib.render(128, exposure=0.1), dither=0.035)
if WINDOW:
    from bpy_extras.object_utils import world_to_camera_view as see
    p = see(sc, o, c + Vector((0.13, 0.15, 0.062)))
    lib.stamp_digits(out, "03:07", int(p.x * 320) - 11, int((1 - p.y) * 180) - 3, "ee5a50")
name = "window5" if WINDOW else "face"
lib.save(out, name)
lib.save(out, name + "_x4", 4)
