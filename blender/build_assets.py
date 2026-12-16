"""Build all Panen Jaya 3D assets in Blender.

Run with Blender:   blender -b -P blender/build_assets.py -- <repo_root>
or with the bpy module:  python blender/build_assets.py <repo_root>

Outputs:
  blender/panen_jaya_assets.blend  (editable source, assets laid out side by side)
  assets/models/assets.glb         (all assets, each a top-level node, used by the game)

Coordinates in this file are "game" coordinates (x right, y up, z towards the
camera; characters face +z). They are converted to Blender's Z-up axes, and the
glTF exporter converts them back to Y-up.
"""
import math
import os
import sys

import bpy  # must come before bmesh when using the bpy module
import bmesh
from mathutils import Euler, Matrix, Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ROOT = os.path.abspath(args[0] if args else os.path.join(os.path.dirname(__file__), '..'))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
coll = scene.collection

# ---------------------------------------------------------------- materials
COLORS = {
    # people
    'Skin': 'f2c49b', 'Shirt': 'e8573f', 'Pants': '3b5fa8', 'Hair': '4a2e1c', 'Cap': '2f74d0',
    'Shoe': '3a2a20', 'Eye': '2a1d17', 'Mouth': 'a8473c', 'Apron': 'ffffff', 'EyeWhite': 'ffffff',
    'Cheek': 'f4a08f', 'Sole': 'efe6d8',
    # animals
    'White': 'fafafa', 'WhiteShade': 'ececec', 'Red': 'e53935', 'Orange': 'f5a623', 'Black': '2b2b2b',
    'Pink': 'f4b6b6', 'DarkPink': 'c97a7a', 'Horn': 'f1e6c8', 'Hoof': '4a3a30',
    # items
    'Grain': 'f2c94c', 'GrainDark': 'd9a92e', 'Band': '9b6a2f', 'StemEnd': 'b8a050', 'Egg': 'fff3dc',
    'Bottle': 'f7f7f7', 'Label': '4aa3e8', 'BottleCap': '2f6fc4',
    # farm
    'Stalk': '5fbf3a', 'Soil': '8a5a33', 'SoilDark': '6e4526', 'Wood': 'c08a52', 'WoodLight': 'c98a4b',
    'WoodDark': '8a5a33', 'Crate': 'a8743f', 'CrateDark': '875a2e', 'StallRed': 'd2463c',
    'StallRedDark': 'a8342c', 'Metal': '8d97a6', 'Screen': '3a3f48', 'Keys': 'd8dde4', 'Water': '6ec6f0',
    'CrateBlue': '5d8fd6', 'CrateBlueDark': '3f6fb5', 'Hay': 'e8c25a', 'HayBand': 'c9a040',
    # buildings / nature
    'Wall': 'fff0d2', 'Stone': 'b9a88f', 'Roof': 'd9534f', 'RoofDark': 'b23f3b', 'Brick': 'b5654a',
    'Glass': '8fd3ff', 'Door': '8a5a33', 'Sign': '7a4a24', 'Trunk': '8a5a33', 'Leaf': '5cb845',
    'LeafDark': '3f9a34', 'Flower1': 'ff6b8a', 'Flower2': 'ffd84a', 'Tire': '2b2b2b', 'Hub': 'c9ced6',
    'Light': 'fff6c2', 'TruckRed': 'd2463c',
}
MATS = {}


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def mat_index(obj, name):
    if name not in MATS:
        h = COLORS[name]
        rgb = [srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
        m = bpy.data.materials.new(name)
        try:
            m.use_nodes = True
        except Exception:
            pass
        bsdf = m.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = (*rgb, 1)
        bsdf.inputs['Roughness'].default_value = 0.85
        m.diffuse_color = (*rgb, 1)
        MATS[name] = m
    m = MATS[name]
    mats = obj.data.materials
    for i, x in enumerate(mats):
        if x == m:
            return i
    mats.append(m)
    return len(mats) - 1


# ---------------------------------------------------------------- helpers
def g2b(x, y, z):
    """game coords -> blender coords"""
    return Vector((x, -z, y))


ALONG_X = (0, math.pi / 2, 0)   # cylinder axis -> game x
ALONG_Z = (math.pi / 2, 0, 0)   # cylinder axis -> game z (forward)


def empty(name, parent=None, pos=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.empty_display_size = 0.15
    coll.objects.link(o)
    if parent:
        o.parent = parent
    o.location = g2b(*pos)
    return o


class Part:
    """One mesh object built from several primitives (each with its own material)."""

    def __init__(self, name, parent=None, pos=(0, 0, 0), sharp=40):
        self.name, self.parent, self.pos, self.sharp = name, parent, pos, sharp
        self.bm = bmesh.new()
        self.dl = self.bm.verts.layers.deform.verify()
        self.groups, self.cur = [], None
        self.obj = bpy.data.objects.new(name, bpy.data.meshes.new(name))
        coll.objects.link(self.obj)

    def bone(self, name):
        """Following primitives are skinned 100% to this bone."""
        if name not in self.groups:
            self.groups.append(name)
        self.cur = self.groups.index(name)
        return self

    def _matrix(self, pos, rot, scale):
        return Matrix.Translation(g2b(*pos)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))

    def _finish(self, verts, mat, bevel=0.0, segs=2):
        faces = {f for v in verts for f in v.link_faces}
        if bevel > 0:
            edges = list({e for f in faces for e in f.edges})
            res = bmesh.ops.bevel(self.bm, geom=edges, offset=bevel, segments=segs, affect='EDGES', profile=0.5)
            # the primitive is an island: every face touching its verts belongs to it
            allv = [v for v in verts if v.is_valid] + list(res['verts'])
            faces = {f for v in allv for f in v.link_faces}
        mi = mat_index(self.obj, mat)
        for f in faces:
            f.material_index = mi
        if self.cur is not None:
            for v in {v for f in faces for v in f.verts}:
                v[self.dl][self.cur] = 1.0
        return self

    def box(self, size, pos, mat, bevel=0.0, rot=(0, 0, 0)):
        w, h, d = size
        r = bmesh.ops.create_cube(self.bm, size=1, matrix=self._matrix(pos, rot, (w, d, h)))
        return self._finish(r['verts'], mat, bevel, 2)

    def cyl(self, r_bottom, r_top, h, pos, mat, seg=12, rot=(0, 0, 0)):
        res = bmesh.ops.create_cone(self.bm, cap_ends=True, cap_tris=False, segments=seg,
                                    radius1=r_bottom, radius2=r_top, depth=h,
                                    matrix=self._matrix(pos, rot, (1, 1, 1)))
        return self._finish(res['verts'], mat)

    def sphere(self, r, pos, mat, seg=14, scale=(1, 1, 1), rot=(0, 0, 0), cut=None):
        """scale is in game axes (x, y, z). cut: drop vertices below cut*r (local up)."""
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(6, int(seg * 0.6)), radius=r)
        verts = res['verts']
        if cut is not None:
            low = [v for v in verts if v.co.z < cut * r - 1e-6]
            bmesh.ops.delete(self.bm, geom=low, context='VERTS')
            verts = [v for v in verts if v.is_valid]
        sx, sy, sz = scale
        bmesh.ops.transform(self.bm, matrix=self._matrix(pos, rot, (sx, sz, sy)), verts=verts)
        return self._finish(verts, mat)

    def capsule(self, rb, rt, length, pos, mat, seg=16, depth=1.0, width=1.0, rot=(0, 0, 0)):
        """Smooth tapered capsule along local up: bottom radius rb, top radius rt."""
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(8, seg // 2 + 2), radius=1.0)
        verts = res['verts']
        for v in verts:
            top = v.co.z > 1e-6
            r = rt if top else rb
            v.co.x *= r * width
            v.co.y *= r * depth
            v.co.z = v.co.z * r + (length / 2 if top else -length / 2)
        bmesh.ops.transform(self.bm, matrix=self._matrix(pos, rot, (1, 1, 1)), verts=verts)
        return self._finish(verts, mat)

    def ico(self, r, pos, mat, sub=1, scale=(1, 1, 1)):
        res = bmesh.ops.create_icosphere(self.bm, subdivisions=sub, radius=r)
        sx, sy, sz = scale
        bmesh.ops.transform(self.bm, matrix=self._matrix(pos, (0, 0, 0), (sx, sz, sy)), verts=res['verts'])
        return self._finish(res['verts'], mat)

    def prism(self, length, depth, height, pos, mat, rot=(0, 0, 0)):
        """Triangular roof prism along game x, base at pos.y, apex up."""
        m = self._matrix(pos, rot, (1, 1, 1))
        L, D = length / 2, depth / 2
        pts = []
        for x in (-L, L):
            pts.append([self.bm.verts.new(m @ Vector(p)) for p in ((x, -D, 0), (x, D, 0), (x, 0, height))])
        a, b = pts
        faces = [self.bm.faces.new((a[0], a[2], a[1])), self.bm.faces.new((b[0], b[1], b[2])),
                 self.bm.faces.new((a[0], b[0], b[2], a[2])), self.bm.faces.new((a[1], a[2], b[2], b[1])),
                 self.bm.faces.new((a[0], a[1], b[1], b[0]))]
        verts = a + b
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        return self._finish(verts, mat)

    def done(self):
        me = self.obj.data
        for g in self.groups:
            self.obj.vertex_groups.new(name=g)
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        for p in me.polygons:
            p.use_smooth = True
        if self.sharp <= 0:
            for p in me.polygons:
                p.use_smooth = False
        else:
            me.set_sharp_from_angle(angle=math.radians(self.sharp))
        if self.parent:
            self.obj.parent = self.parent
        self.obj.location = g2b(*self.pos)
        return self.obj


ROOTS = []


def asset(name):
    r = empty(name)
    ROOTS.append(r)
    return r


# ---------------------------------------------------------------- people
BONES = []  # (name, head, tail, parent) in game coords; L = character's left (+x)
for _s, _x in (('L', 1), ('R', -1)):
    BONES += [('UpperArm.' + _s, (0.25 * _x, 1.03, 0), (0.265 * _x, 0.8, 0), 'Spine'),
              ('LowerArm.' + _s, (0.265 * _x, 0.8, 0), (0.275 * _x, 0.56, 0), 'UpperArm.' + _s),
              ('UpperLeg.' + _s, (0.1 * _x, 0.58, 0), (0.1 * _x, 0.31, 0), 'Hips'),
              ('LowerLeg.' + _s, (0.1 * _x, 0.31, 0), (0.1 * _x, 0.06, 0), 'UpperLeg.' + _s)]
BONES = [('Hips', (0, 0.55, 0), (0, 0.75, 0), None),
         ('Spine', (0, 0.75, 0), (0, 1.1, 0), 'Hips'),
         ('Head', (0, 1.1, 0), (0, 1.55, 0), 'Spine')] + BONES


def skinned(part, rig):
    obj = part.done()
    obj.parent = rig
    mod = obj.modifiers.new('Armature', 'ARMATURE')
    mod.object = rig
    return obj


def build_person():
    root = asset('person')
    rig = bpy.data.objects.new('PersonRig', bpy.data.armatures.new('PersonRig'))
    coll.objects.link(rig)
    rig.parent = root
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = rig.data.edit_bones
    for name, head, tail, parent in BONES:
        b = eb.new(name)
        b.head, b.tail, b.roll = g2b(*head), g2b(*tail), 0
        if parent:
            b.parent = eb[parent]
    bpy.ops.object.mode_set(mode='OBJECT')

    body = Part('PersonBody', sharp=60)
    body.bone('Hips')
    body.capsule(0.165, 0.175, 0.06, (0, 0.6, 0), 'Pants', depth=0.72)
    body.bone('Spine')
    body.capsule(0.17, 0.2, 0.3, (0, 0.84, 0), 'Shirt', depth=0.7)
    body.capsule(0.058, 0.062, 0.08, (0, 1.09, 0), 'Skin', seg=12)
    body.bone('Head')
    body.sphere(0.21, (0, 1.3, 0), 'Skin', seg=24, scale=(1, 1.08, 1))
    for x in (-1, 1):
        body.sphere(0.05, (0.205 * x, 1.3, -0.005), 'Skin', seg=12, scale=(0.45, 1, 0.75))
        body.sphere(0.045, (0.075 * x, 1.335, 0.182), 'EyeWhite', seg=14, scale=(1, 1.2, 0.6))
        body.sphere(0.027, (0.075 * x, 1.33, 0.205), 'Eye', seg=12, scale=(1, 1.15, 0.6))
        body.capsule(0.013, 0.013, 0.06, (0.077 * x, 1.405, 0.196), 'Hair', seg=8, rot=(0, math.pi / 2 + 0.15 * x, 0))
        body.sphere(0.036, (0.12 * x, 1.255, 0.17), 'Cheek', seg=10, scale=(1, 0.7, 0.4))
    body.sphere(0.038, (0, 1.29, 0.215), 'Skin', seg=12, scale=(0.9, 1, 0.9))
    body.capsule(0.012, 0.012, 0.055, (0, 1.215, 0.198), 'Mouth', seg=8, rot=(0, math.pi / 2, 0))
    body.sphere(0.226, (0, 1.325, -0.012), 'Hair', seg=24, scale=(1, 1.06, 1.03), cut=0.05)
    body.sphere(0.2, (0, 1.27, -0.07), 'Hair', seg=20, scale=(1.02, 0.9, 0.85))
    for x, y in ((-0.1, 1.4), (0, 1.415), (0.1, 1.4)):
        body.sphere(0.08, (x, y, 0.15), 'Hair', seg=14, scale=(1, 0.5, 0.6))
    for s_, x in (('L', 1), ('R', -1)):
        body.bone('UpperArm.' + s_)
        body.sphere(0.075, (0.245 * x, 1.0, 0), 'Shirt', seg=14)                          # shoulder
        body.capsule(0.066, 0.072, 0.12, (0.255 * x, 0.94, 0), 'Shirt', seg=14)          # sleeve
        body.capsule(0.05, 0.055, 0.12, (0.263 * x, 0.83, 0), 'Skin', seg=12)            # upper arm
        body.bone('LowerArm.' + s_)
        body.capsule(0.043, 0.052, 0.17, (0.27 * x, 0.69, 0), 'Skin', seg=12)            # forearm
        body.sphere(0.058, (0.277 * x, 0.55, 0.005), 'Skin', seg=14, scale=(0.75, 1.15, 0.95))  # hand
        body.sphere(0.024, (0.262 * x, 0.565, 0.045), 'Skin', seg=8)                       # thumb
        body.bone('UpperLeg.' + s_)
        body.capsule(0.072, 0.088, 0.2, (0.1 * x, 0.45, 0), 'Pants', seg=16)
        body.bone('LowerLeg.' + s_)
        body.capsule(0.06, 0.07, 0.17, (0.1 * x, 0.2, 0), 'Pants', seg=16)
        body.capsule(0.055, 0.06, 0.13, (0.1 * x, 0.055, 0.04), 'Shoe', seg=16, width=1.25, rot=ALONG_Z)
        body.box((0.12, 0.02, 0.25), (0.1 * x, 0.01, 0.04), 'Sole', bevel=0.008)
    skinned(body, rig)

    # optional pieces the game shows or hides
    lh = Part('LongHair', sharp=60).bone('Head')
    lh.capsule(0.15, 0.19, 0.14, (0, 1.17, -0.1), 'Hair', seg=18, depth=0.55)
    lh.sphere(0.09, (0, 1.06, -0.13), 'Hair', seg=14, scale=(1, 1.3, 0.8))
    skinned(lh, rig)
    cap = Part('Cap', sharp=60).bone('Head')
    cap.sphere(0.232, (0, 1.385, -0.01), 'Cap', seg=24, scale=(1, 0.7, 1.02), cut=0.0)
    cap.cyl(0.234, 0.232, 0.05, (0, 1.4, -0.01), 'Cap', seg=24)
    cap.sphere(0.15, (0, 1.41, 0.2), 'Cap', seg=20, scale=(1.05, 0.12, 0.85))
    cap.sphere(0.03, (0, 1.545, -0.01), 'Cap', seg=10, scale=(1, 0.5, 1))
    skinned(cap, rig)
    ap = Part('Apron').bone('Spine')
    ap.box((0.34, 0.4, 0.025), (0, 0.76, 0.148), 'Apron', bevel=0.012)
    ap.box((0.2, 0.08, 0.03), (0, 0.7, 0.16), 'Apron', bevel=0.01)
    for x in (-1, 1):
        ap.box((0.035, 0.24, 0.02), (0.11 * x, 1.02, 0.12), 'Apron', rot=(0.35, 0, 0))
    skinned(ap, rig)

    build_person_actions(rig)


def build_person_actions(rig):
    """Idle, Walk, CarryIdle, CarryWalk. Angles are 'forward swing' in radians."""
    scene.render.fps = 30
    pbs = rig.pose.bones
    for pb in pbs:
        pb.rotation_mode = 'XYZ'
    # find, per bone, which sign of X rotation swings its tail forward (game +z = blender -y)
    sign = {}
    for pb in pbs:
        rest = (rig.matrix_world @ pb.tail).y
        pb.rotation_euler = (0.5, 0, 0)
        bpy.context.view_layer.update()
        sign[pb.name] = 1 if (rig.matrix_world @ pb.tail).y < rest else -1
        pb.rotation_euler = (0, 0, 0)
        bpy.context.view_layer.update()

    def legs_walk():
        return {
            'UpperLeg.L': [(0, 0.55), (5, 0), (10, -0.55), (15, 0), (20, 0.55)],
            'UpperLeg.R': [(0, -0.55), (5, 0), (10, 0.55), (15, 0), (20, -0.55)],
            'LowerLeg.L': [(0, -0.1), (5, -0.15), (10, -0.25), (15, -0.9), (20, -0.1)],
            'LowerLeg.R': [(0, -0.25), (5, -0.9), (10, -0.1), (15, -0.15), (20, -0.25)],
        }

    def carry_arms(n):
        return {'UpperArm.L': [(0, 1.05), (n, 1.05)], 'UpperArm.R': [(0, 1.05), (n, 1.05)],
                'LowerArm.L': [(0, 0.65), (n, 0.65)], 'LowerArm.R': [(0, 0.65), (n, 0.65)]}

    walk = legs_walk()
    walk.update({
        'UpperArm.L': [(0, -0.5), (5, 0), (10, 0.5), (15, 0), (20, -0.5)],
        'UpperArm.R': [(0, 0.5), (5, 0), (10, -0.5), (15, 0), (20, 0.5)],
        'LowerArm.L': [(0, 0.35), (20, 0.35)], 'LowerArm.R': [(0, 0.35), (20, 0.35)],
        'Spine': [(0, 0.07), (20, 0.07)], 'Head': [(0, -0.05), (20, -0.05)],
    })
    bob_walk = [(0, 0), (5, 0.045), (10, 0), (15, 0.045), (20, 0)]
    idle = {
        'Spine': [(0, 0), (30, 0.035), (60, 0)], 'Head': [(0, 0), (30, -0.04), (60, 0)],
        'UpperArm.L': [(0, 0.04), (30, 0.1), (60, 0.04)], 'UpperArm.R': [(0, 0.04), (30, 0.1), (60, 0.04)],
        'LowerArm.L': [(0, 0.15), (60, 0.15)], 'LowerArm.R': [(0, 0.15), (60, 0.15)],
    }
    bob_idle = [(0, 0), (30, -0.012), (60, 0)]
    carry_walk = legs_walk()
    carry_walk.update(carry_arms(20))
    carry_walk['Spine'] = [(0, 0.03), (20, 0.03)]
    carry_idle = dict(idle)
    carry_idle.update(carry_arms(60))

    for name, keys, bob, length in (('Idle', idle, bob_idle, 60), ('Walk', walk, bob_walk, 20),
                                    ('CarryIdle', carry_idle, bob_idle, 60), ('CarryWalk', carry_walk, bob_walk, 20)):
        act = bpy.data.actions.new(name)
        act.use_fake_user = True
        rig.animation_data_create()
        rig.animation_data.action = act
        for pb in pbs:
            pb.rotation_euler = (0, 0, 0)
            pb.location = (0, 0, 0)
            for f in (0, length):  # every bone keyed so blending never leaves a stale pose
                pb.keyframe_insert('rotation_euler', frame=f)
        for bname, kl in keys.items():
            pb = pbs[bname]
            for f, a in kl:
                pb.rotation_euler = (sign[bname] * a, 0, 0)
                pb.keyframe_insert('rotation_euler', frame=f)
        hips = pbs['Hips']  # Hips points up, so its local Y is up
        for f, up in bob:
            hips.location = (0, up, 0)
            hips.keyframe_insert('location', frame=f)
        act.frame_range = (0, length)
    rig.animation_data.action = None
    for pb in pbs:
        pb.rotation_euler = (0, 0, 0)
        pb.location = (0, 0, 0)


# ---------------------------------------------------------------- animals
def build_chicken():
    root = asset('chicken')
    p = Part('ChickenMesh', root)
    p.sphere(0.24, (0, 0.32, 0), 'White', seg=14, scale=(1, 0.85, 1.15))
    for x in (-0.21, 0.21):
        p.sphere(0.14, (x, 0.33, -0.03), 'WhiteShade', seg=10, scale=(0.35, 0.7, 1))
    p.cyl(0.12, 0.0, 0.26, (0, 0.46, -0.27), 'WhiteShade', seg=6, rot=(-0.7, 0, 0))
    p.sphere(0.13, (0, 0.58, 0.18), 'White', seg=12)
    for z, y in ((0.11, 0.72), (0.17, 0.735), (0.23, 0.715)):
        p.sphere(0.045, (0, y, z), 'Red', seg=8)
    p.sphere(0.035, (0, 0.5, 0.29), 'Red', seg=8, scale=(1, 1.4, 1))
    p.cyl(0.045, 0.0, 0.11, (0, 0.57, 0.32), 'Orange', seg=6, rot=(math.pi / 2, 0, 0))
    for x in (-0.09, 0.09):
        p.sphere(0.025, (x, 0.61, 0.26), 'Eye', seg=6)
        p.box((0.04, 0.16, 0.04), (x * 0.9, 0.08, 0), 'Orange')
        p.box((0.1, 0.02, 0.12), (x * 0.9, 0.01, 0.03), 'Orange')
    p.done()


def build_cow():
    root = asset('cow')
    p = Part('CowMesh', root)
    p.box((0.7, 0.6, 1.2), (0, 0.75, 0), 'White', bevel=0.08)
    p.box((0.72, 0.3, 0.4), (0, 0.85, 0.15), 'Black', bevel=0.03)
    p.box((0.5, 0.25, 0.32), (0.12, 0.96, -0.35), 'Black', bevel=0.03)
    p.box((0.42, 0.42, 0.44), (0, 1.0, 0.78), 'White', bevel=0.06)
    p.box((0.2, 0.15, 0.2), (-0.12, 1.13, 0.75), 'Black', bevel=0.02)
    p.box((0.38, 0.2, 0.16), (0, 0.9, 1.0), 'Pink', bevel=0.04)
    for x in (-0.08, 0.08):
        p.sphere(0.03, (x, 0.93, 1.08), 'DarkPink', seg=6)
    for x in (-0.15, 0.15):
        p.sphere(0.035, (x, 1.08, 0.99), 'Eye', seg=8)
        p.cyl(0.045, 0.0, 0.16, (x * 0.93, 1.28, 0.72), 'Horn', seg=6)
        p.box((0.16, 0.07, 0.1), (x * 1.8, 1.12, 0.7), 'Pink', bevel=0.02)
    for x in (-0.24, 0.24):
        for z in (-0.42, 0.42):
            p.box((0.15, 0.42, 0.15), (x, 0.27, z), 'White', bevel=0.02)
            p.box((0.16, 0.08, 0.16), (x, 0.04, z), 'Hoof', bevel=0.01)
    p.sphere(0.14, (0, 0.43, -0.2), 'Pink', seg=10, scale=(1, 0.6, 1))
    p.cyl(0.03, 0.03, 0.45, (0, 0.72, -0.63), 'White', seg=6, rot=(-0.15, 0, 0))
    p.sphere(0.06, (0, 0.5, -0.66), 'Black', seg=8)
    p.done()


# ---------------------------------------------------------------- items
def build_items():
    r = asset('rice')
    p = Part('RiceMesh', r)
    p.cyl(0.13, 0.13, 0.46, (0, 0.13, 0), 'Grain', seg=10, rot=ALONG_X)
    p.cyl(0.14, 0.14, 0.08, (0, 0.13, 0), 'Band', seg=10, rot=ALONG_X)
    p.cyl(0.13, 0.0, 0.14, (0.3, 0.13, 0), 'GrainDark', seg=10, rot=ALONG_X)
    p.cyl(0.12, 0.12, 0.02, (-0.235, 0.13, 0), 'StemEnd', seg=10, rot=ALONG_X)
    p.done()

    e = asset('egg')
    Part('EggMesh', e).sphere(0.14, (0, 0.165, 0), 'Egg', seg=14, scale=(1, 1.18, 1)).done()

    m = asset('milk')
    p = Part('MilkMesh', m)
    p.cyl(0.11, 0.11, 0.24, (0, 0.12, 0), 'Bottle', seg=14)
    p.cyl(0.114, 0.114, 0.1, (0, 0.12, 0), 'Label', seg=14)
    p.cyl(0.11, 0.05, 0.07, (0, 0.275, 0), 'Bottle', seg=14)
    p.cyl(0.055, 0.055, 0.06, (0, 0.335, 0), 'BottleCap', seg=10)
    p.done()


# ---------------------------------------------------------------- farm
def build_farm():
    plant = asset('rice_plant')
    offsets = [(0, 0), (0.22, 0.2), (-0.22, 0.2), (0.22, -0.2), (-0.22, -0.2)]
    stalks = Part('Stalks', plant)
    grains = Part('Grains', plant)
    for i, (ox, oz) in enumerate(offsets):
        for j, (ax, az) in enumerate(((0.22, 0), (-0.15, 0.18), (-0.1, -0.2))):
            rot = (ax, az, 0)
            stalks.cyl(0.035, 0.008, 0.55, (ox, 0.27, oz), 'Stalk', seg=5, rot=rot)
            # grain head sits on the stalk tip, following its tilt
            c = g2b(ox, 0.27, oz) + Euler(rot).to_matrix() @ Vector((0, 0, 0.32))
            grains.sphere(0.045, (c.x, c.z, -c.y), 'Grain', seg=6, scale=(1, 2.2, 1), rot=rot)
    stalks.done()
    grains.done()

    soil = asset('soil')
    p = Part('SoilMesh', soil)
    p.box((0.92, 0.12, 0.92), (0, 0.06, 0), 'Soil', bevel=0.03)
    for z in (-0.28, 0, 0.28):
        p.box((0.84, 0.03, 0.1), (0, 0.125, z), 'SoilDark', bevel=0.01)
    p.done()

    stall = asset('stall')
    p = Part('StallMesh', stall)
    p.box((3.2, 0.62, 1.05), (0, 0.47, 0), 'StallRed', bevel=0.03)
    p.box((3.3, 0.12, 1.2), (0, 0.84, 0), 'WoodLight', bevel=0.02)
    p.box((3.25, 0.1, 1.1), (0, 0.12, 0), 'StallRedDark', bevel=0.02)
    for x in (-1.2, -0.4, 0.4, 1.2):
        p.box((0.06, 0.5, 0.02), (x, 0.47, 0.53), 'StallRedDark')
    for x in (-1.55, 1.55):
        p.cyl(0.05, 0.05, 1.75, (x, 1.77, -0.5), 'Apron', seg=8)
    for i in range(6):
        col = 'StallRed' if i % 2 == 0 else 'Apron'
        x = -1.375 + i * 0.55
        p.box((0.55, 0.07, 1.45), (x, 2.6, -0.15), col, rot=(-0.12, 0, 0))
        p.cyl(0.14, 0.14, 0.55, (x, 2.5, 0.58), col, seg=10, rot=ALONG_X)
    p.done()
    reg = Part('Register', stall)
    reg.box((0.5, 0.25, 0.4), (1.3, 1.025, -0.1), 'Metal', bevel=0.03)
    reg.box((0.42, 0.18, 0.05), (1.3, 1.25, -0.22), 'Screen', bevel=0.01)
    reg.box((0.4, 0.03, 0.16), (1.3, 1.16, 0.03), 'Keys')
    reg.done()

    hh = asset('hen_house')
    p = Part('HenHouseMesh', hh)
    p.box((1.2, 0.9, 0.9), (0, 0.45, 0), 'StallRed', bevel=0.03)
    p.prism(1.45, 1.25, 0.55, (0, 0.88, 0), 'WoodDark')
    p.box((0.38, 0.46, 0.04), (0, 0.27, 0.46), 'Door', bevel=0.01)
    p.cyl(0.1, 0.1, 0.04, (0, 0.7, 0.46), 'Screen', seg=12, rot=ALONG_Z)
    p.box((0.3, 0.03, 0.55), (0, 0.13, 0.66), 'Wood', rot=(-0.45, 0, 0))
    p.done()

    ec = asset('egg_crate')
    p = Part('EggCrateMesh', ec)
    p.box((1.8, 0.24, 0.72), (0, 0.12, 0), 'Crate', bevel=0.02)
    for y in (0.06, 0.18):
        p.box((1.82, 0.04, 0.74), (0, y, 0), 'CrateDark')
    p.done()

    mc = asset('milk_crate')
    p = Part('MilkCrateMesh', mc)
    p.box((0.7, 0.22, 1.5), (0, 0.11, 0), 'CrateBlue', bevel=0.02)
    p.box((0.72, 0.05, 1.52), (0, 0.21, 0), 'CrateBlueDark')
    p.done()

    post = asset('fence_post')
    p = Part('FencePostMesh', post)
    p.box((0.14, 0.72, 0.14), (0, 0.36, 0), 'Wood', bevel=0.015)
    p.cyl(0.1, 0.0, 0.12, (0, 0.78, 0), 'Wood', seg=4, rot=(0, 0, math.pi / 4))
    p.done()
    rail = asset('fence_rail')
    Part('FenceRailMesh', rail).box((1, 0.09, 0.06), (0, 0, 0), 'Wood').done()

    tr = asset('trough')
    p = Part('TroughMesh', tr)
    p.box((1.4, 0.3, 0.4), (0, 0.15, 0), 'WoodDark', bevel=0.02)
    p.box((1.26, 0.02, 0.28), (0, 0.29, 0), 'Water')
    p.done()

    hay = asset('hay')
    p = Part('HayMesh', hay)
    p.cyl(0.45, 0.45, 0.9, (0, 0.45, 0), 'Hay', seg=16, rot=ALONG_X)
    for x in (-0.25, 0.25):
        p.cyl(0.46, 0.46, 0.06, (x, 0.45, 0), 'HayBand', seg=16, rot=ALONG_X)
    p.done()


# ---------------------------------------------------------------- buildings / nature
def build_world():
    hall = asset('hall')
    p = Part('HallMesh', hall)
    p.box((7, 2.4, 2.2), (0, 1.2, 0), 'Wall', bevel=0.04)
    p.box((7.1, 0.25, 2.3), (0, 0.125, 0), 'Stone', bevel=0.02)
    p.prism(7.5, 2.9, 1.3, (0, 2.38, 0), 'Roof')
    p.box((7.6, 0.12, 0.2), (0, 3.68, 0), 'RoofDark', bevel=0.02)
    p.box((0.45, 0.9, 0.45), (2.4, 3.3, -0.35), 'Brick', bevel=0.02)
    p.box((1.15, 1.65, 0.06), (0, 0.85, 1.11), 'Apron')
    p.box((1.0, 1.5, 0.08), (0, 0.78, 1.13), 'Door', bevel=0.01)
    p.sphere(0.05, (0.35, 0.8, 1.18), 'Flower2', seg=8)
    p.box((1.6, 0.15, 0.45), (0, 0.075, 1.32), 'Stone', bevel=0.02)
    for x in (-2.4, -1.3, 1.3, 2.4):
        p.box((0.92, 0.82, 0.06), (x, 1.4, 1.11), 'Apron')
        p.box((0.8, 0.7, 0.08), (x, 1.4, 1.13), 'Glass')
        p.box((0.06, 0.7, 0.1), (x, 1.4, 1.14), 'Apron')
        p.box((0.85, 0.14, 0.18), (x, 0.93, 1.22), 'WoodDark', bevel=0.02)
        for k in range(3):
            p.sphere(0.07, (x - 0.25 + k * 0.25, 1.05, 1.22), 'Flower1' if k % 2 == 0 else 'Flower2', seg=8)
    p.box((3.3, 0.75, 0.06), (0, 2.0, 1.13), 'Sign', bevel=0.02)
    p.done()

    tree = asset('tree')
    Part('TrunkMesh', tree).cyl(0.24, 0.18, 1.2, (0, 0.6, 0), 'Trunk', seg=8).done()
    leaves = Part('Leaves', tree, sharp=0)
    leaves.ico(0.95, (0, 1.75, 0), 'Leaf', sub=1)
    leaves.ico(0.7, (0.45, 2.3, 0.1), 'Leaf', sub=1)
    leaves.ico(0.6, (-0.4, 2.2, -0.2), 'Leaf', sub=1)
    leaves.done()

    bush = asset('bush')
    b = Part('BushMesh', bush, sharp=0)
    b.ico(0.4, (0, 0.3, 0), 'LeafDark', sub=1)
    b.ico(0.3, (0.32, 0.22, 0.05), 'LeafDark', sub=1)
    b.ico(0.28, (-0.3, 0.2, -0.05), 'LeafDark', sub=1)
    b.done()

    truck = asset('truck')
    p = Part('TruckMesh', truck)
    p.box((2.7, 0.18, 1.3), (-0.1, 0.45, 0), 'Black', bevel=0.02)
    p.box((1.6, 0.4, 1.3), (-0.55, 0.74, 0), 'TruckRed', bevel=0.04)
    p.box((1.5, 0.05, 1.15), (-0.55, 0.93, 0), 'WoodDark')
    p.box((1.05, 0.95, 1.25), (0.8, 1.0, 0), 'TruckRed', bevel=0.1)
    p.box((0.06, 0.42, 1.0), (1.33, 1.25, 0), 'Glass')
    p.box((0.55, 0.36, 1.27), (0.82, 1.27, 0), 'Glass')
    p.box((0.12, 0.16, 1.32), (1.37, 0.6, 0), 'Hub', bevel=0.03)
    for z in (-0.45, 0.45):
        p.sphere(0.08, (1.33, 0.8, z), 'Light', seg=8)
    for x in (-0.85, 0.85):
        for z in (-0.65, 0.65):
            p.cyl(0.3, 0.3, 0.2, (x, 0.3, z), 'Tire', seg=14, rot=ALONG_Z)
            p.cyl(0.14, 0.14, 0.22, (x, 0.3, z), 'Hub', seg=10, rot=ALONG_Z)
    p.done()


# ---------------------------------------------------------------- build + export
build_person()
build_chicken()
build_cow()
build_items()
build_farm()
build_world()

models_dir = os.path.join(ROOT, 'assets', 'models')
os.makedirs(models_dir, exist_ok=True)
glb = os.path.join(models_dir, 'assets.glb')

bpy.ops.object.select_all(action='DESELECT')
for o in scene.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=glb, export_format='GLB', use_selection=True, export_apply=True,
    export_yup=True, export_cameras=False, export_lights=False,
    export_animations=True, export_animation_mode='ACTIONS', export_skins=True, export_def_bones=False,
    export_force_sampling=True, export_frame_range=False,
)
print('exported', glb, os.path.getsize(glb), 'bytes')

# lay the assets out in a grid for viewing/editing in Blender, then save the .blend
spacing = {'hall': 9, 'stall': 4.5, 'truck': 4, 'hen_house': 2.5, 'cow': 2.5, 'tree': 3}
x = 0.0
for r in ROOTS:
    s = spacing.get(r.name, 1.6)
    r.location = Vector((x + s / 2, 0, 0))
    x += s
bpy.ops.object.select_all(action='DESELECT')

# simple lighting + camera so the .blend renders out of the box
sun = bpy.data.objects.new('Sun', bpy.data.lights.new('Sun', 'SUN'))
sun.data.energy = 3
sun.rotation_euler = Euler((math.radians(50), 0, math.radians(30)))
coll.objects.link(sun)
world = bpy.data.worlds.new('World')
world.color = (0.6, 0.8, 1.0)
scene.world = world

blend = os.path.join(ROOT, 'blender', 'panen_jaya_assets.blend')
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
print('saved', blend)
