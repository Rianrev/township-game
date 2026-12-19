"""Build the Panen Jaya 3D assets that do not come from ChatGPT's packages (fence, hay, hall, tree,
bush, truck) in Blender.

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
    'Wood': 'c08a52', 'WoodDark': '8a5a33', 'Hay': 'e8c25a', 'HayBand': 'c9a040',
    'Wall': 'fff0d2', 'Stone': 'b9a88f', 'Roof': 'd9534f', 'RoofDark': 'b23f3b', 'Brick': 'b5654a',
    'Glass': '8fd3ff', 'Door': '8a5a33', 'Sign': '7a4a24', 'Trunk': '8a5a33', 'Leaf': '5cb845',
    'LeafDark': '3f9a34', 'Flower1': 'ff6b8a', 'Flower2': 'ffd84a', 'Tire': '2b2b2b', 'Hub': 'c9ced6',
    'Light': 'fff6c2', 'TruckRed': 'd2463c', 'Apron': 'ffffff', 'Black': '2b2b2b',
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

    def cyl(self, r_bottom, r_top, h, pos, mat, seg=12, rot=(0, 0, 0), keep=None, caps=True, depth=1.0):
        res = bmesh.ops.create_cone(self.bm, cap_ends=caps, cap_tris=False, segments=seg,
                                    radius1=r_bottom, radius2=r_top, depth=h)
        rm = max(r_bottom, r_top)
        verts = self._keep(res['verts'], keep, (rm, rm, h / 2))
        bmesh.ops.transform(self.bm, matrix=self._matrix(pos, rot, (1, depth, 1)), verts=verts)
        return self._finish(verts, mat)

    def between(self, a, b, r, mat, seg=10, r2=None):
        """Capsule from game point a to game point b."""
        pa, pb = g2b(*a), g2b(*b)
        d = pb - pa
        q = Vector((0, 0, 1)).rotation_difference(d)
        mid = (pa + pb) / 2
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(8, seg // 2 + 2), radius=1.0)
        verts = res['verts']
        r2 = r if r2 is None else r2
        L = d.length
        for v in verts:
            top = v.co.z > 1e-6
            rr = r2 if top else r
            v.co.x *= rr
            v.co.y *= rr
            v.co.z = v.co.z * rr + (L / 2 if top else -L / 2)
        m = Matrix.Translation(mid) @ q.to_matrix().to_4x4()
        bmesh.ops.transform(self.bm, matrix=m, verts=verts)
        return self._finish(verts, mat)

    def _keep(self, verts, keep, norm):
        """Delete verts for which keep(x, y, z) is false; coords are divided by norm first.
        Axes: x = character's left, y = forward, z = up."""
        if keep is None:
            return verts
        drop = [v for v in verts if not keep(v.co.x / norm[0], -v.co.y / norm[1], v.co.z / norm[2])]
        bmesh.ops.delete(self.bm, geom=drop, context='VERTS')
        return [v for v in verts if v.is_valid]

    def sphere(self, r, pos, mat, seg=14, scale=(1, 1, 1), rot=(0, 0, 0), cut=None, keep=None):
        """scale is in game axes (x, y, z). cut: drop vertices below cut*r (local up)."""
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(6, int(seg * 0.6)), radius=r)
        verts = res['verts']
        if cut is not None:
            keep0, c = keep, cut
            keep = lambda x, y, z: z >= c - 1e-6 and (keep0 is None or keep0(x, y, z))
        verts = self._keep(verts, keep, (r, r, r))
        sx, sy, sz = scale
        bmesh.ops.transform(self.bm, matrix=self._matrix(pos, rot, (sx, sz, sy)), verts=verts)
        return self._finish(verts, mat)

    def capsule(self, rb, rt, length, pos, mat, seg=16, depth=1.0, width=1.0, rot=(0, 0, 0), keep=None):
        """Smooth tapered capsule along local up: bottom radius rb, top radius rt.
        keep(x, y, z) filters on the unit sphere before stretching (open shells)."""
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(8, seg // 2 + 2), radius=1.0)
        verts = self._keep(res['verts'], keep, (1, 1, 1))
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

    def frustum(self, w0, d0, w1, d1, h, pos, mat):
        """Box-shaped frustum (hip roof): bottom w0 x d0 at pos.y, top w1 x d1 at pos.y + h.
        A top of 0 x 0 gives a pyramid, w1 > 0 with d1 = 0 a hip roof with a ridge."""
        x, y, z = pos
        rings = []
        for (w, d, yy) in ((w0, d0, y), (w1, d1, y + h)):
            rings.append([self.bm.verts.new(g2b(x + sx * w / 2, yy, z + sz * d / 2))
                          for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        a, b = rings
        faces = [self.bm.faces.new(list(reversed(a)))]
        for i in range(4):
            j = (i + 1) % 4
            quad = [a[i], a[j], b[j], b[i]]
            if len({v.co.to_tuple(5) for v in quad}) == 4:
                faces.append(self.bm.faces.new(quad))
            else:  # degenerate edge at the top: a triangle
                seen, tri = set(), []
                for v in quad:
                    k = v.co.to_tuple(5)
                    if k not in seen:
                        seen.add(k)
                        tri.append(v)
                faces.append(self.bm.faces.new(tri))
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        verts = a + b
        bmesh.ops.remove_doubles(self.bm, verts=verts, dist=1e-5)
        return self._finish([v for v in verts if v.is_valid], mat)

    def profile(self, pts, length, pos, mat, rot=(0, 0, 0)):
        """Polygon pts [(x, y)] in the game x/y plane, extruded `length` along game z, centred on pos."""
        m = self._matrix(pos, rot, (1, 1, 1))
        L = length / 2
        front = [self.bm.verts.new(m @ g2b(x, y, L)) for x, y in pts]
        back = [self.bm.verts.new(m @ g2b(x, y, -L)) for x, y in pts]
        faces = [self.bm.faces.new(front), self.bm.faces.new(list(reversed(back)))]
        n = len(pts)
        for i in range(n):
            j = (i + 1) % n
            faces.append(self.bm.faces.new((front[i], back[i], back[j], front[j])))
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        return self._finish(front + back, mat)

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


# ---------------------------------------------------------------- farm
# Only what the game still takes from this file: the fence, the hay bales, the hall, trees, bushes and the
# truck. Characters, animals, items, soil and rice plants, crates, stalls, coops, barns and the conveyor
# come from ChatGPT's packages (assets/characters, assets/models/tugas05..08C); their old versions were removed.
def build_farm():
    post = asset('fence_post')
    p = Part('FencePostMesh', post)
    p.box((0.14, 0.72, 0.14), (0, 0.36, 0), 'Wood', bevel=0.015)
    p.cyl(0.1, 0.0, 0.12, (0, 0.78, 0), 'Wood', seg=4, rot=(0, 0, math.pi / 4))
    p.done()
    rail = asset('fence_rail')
    Part('FenceRailMesh', rail).box((1, 0.09, 0.06), (0, 0, 0), 'Wood').done()

    hay = asset('hay')
    p = Part('HayMesh', hay)
    p.cyl(0.45, 0.45, 0.9, (0, 0.45, 0), 'Hay', seg=16, rot=ALONG_X)
    for x in (-0.25, 0.25):
        p.cyl(0.46, 0.46, 0.06, (x, 0.45, 0), 'HayBand', seg=16, rot=ALONG_X)
    p.done()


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
spacing = {'hall': 9, 'truck': 4, 'tree': 3}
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
