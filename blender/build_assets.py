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
    'Shoe': '6a4028', 'Eye': '2a1d17', 'Mouth': '6e2626', 'Apron': 'ffffff', 'EyeWhite': 'ffffff',
    'Cheek': 'ff9c8c', 'Sole': 'f4ece0', 'ApronShade': 'e6e2da', 'Tongue': 'f07a7a',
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
    'Light': 'fff6c2', 'TruckRed': 'd2463c', 'StallPaint': 'd2463c', 'Awning': 'd2463c',
    'Gold': 'f2c230',
    # animal buildings
    'RoofGreen': '4f9a4a', 'RoofGreenDark': '3c7a38', 'MetalLight': 'e4e8ee', 'Panel': '2f4f86',
    'Belt': '3a3d44', 'Hatch': '2a2420',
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


# ---------------------------------------------------------------- people
# Cartoon proportions: a big round head (about a third of the height), a short
# chubby body, short limbs, big shoes and mitten hands. About 1.55 tall.
SHOULDER, ELBOW, WRIST = (0.2, 0.93, 0), (0.29, 0.72, 0), (0.32, 0.54, 0.01)
HIP, KNEE, ANKLE = (0.1, 0.58, 0), (0.11, 0.33, 0), (0.11, 0.11, 0)


def mirror(p, x):
    return (p[0] * x, p[1], p[2])


BONES = []  # (name, head, tail, parent) in game coords; L = character's left (+x)
for _s, _x in (('L', 1), ('R', -1)):
    BONES += [('UpperArm.' + _s, mirror(SHOULDER, _x), mirror(ELBOW, _x), 'Spine'),
              ('LowerArm.' + _s, mirror(ELBOW, _x), mirror(WRIST, _x), 'UpperArm.' + _s),
              ('UpperLeg.' + _s, mirror(HIP, _x), mirror(KNEE, _x), 'Hips'),
              ('LowerLeg.' + _s, mirror(KNEE, _x), mirror(ANKLE, _x), 'UpperLeg.' + _s)]
BONES = [('Hips', (0, 0.58, 0), (0, 0.72, 0), None),
         ('Spine', (0, 0.72, 0), (0, 0.98, 0), 'Hips'),
         ('Head', (0, 0.98, 0), (0, 1.4, 0), 'Spine')] + BONES

# torso stick figure: (game pos, (radius x, radius depth)); a round belly
TORSO = [((0, 0.6, 0), (0.19, 0.15)), ((0, 0.72, 0.01), (0.215, 0.175)), ((0, 0.86, 0), (0.2, 0.15)),
         ((0, 0.94, -0.005), (0.17, 0.125)), ((0, 1.0, 0), (0.07, 0.07)), ((0, 1.07, 0), (0.065, 0.065))]
WAIST_Y, COLLAR_Y = 0.645, 0.975

HEAD_C = (0, 1.25, 0.01)
HEAD_R = (0.265, 0.25, 0.242)  # radii in game x, y (up), z (depth)


def torso_rx(y):
    pts = [(p[1], r[0]) for p, r in TORSO]
    if y <= pts[0][0]:
        return pts[0][1]
    for (y0, r0), (y1, r1) in zip(pts, pts[1:]):
        if y <= y1:
            return r0 + (r1 - r0) * (y - y0) / (y1 - y0)
    return pts[-1][1]


def head_surf(x, y, out=0.0):
    """Point on the front of the head at game (x, y), pushed `out` along the surface
    normal, and the rotation that turns a feature's forward axis to that normal."""
    rx, ry, rz = HEAD_R
    u, v = x / rx, (y - HEAD_C[1]) / ry
    w = math.sqrt(max(0.0, 1 - u * u - v * v))
    n = Vector((u / rx, v / ry, w / rz)).normalized()  # game coords
    p = Vector((x, y, HEAD_C[2] + rz * w)) + n * out
    return (p.x, p.y, p.z), (-math.asin(n.y), 0, math.atan2(n.x, n.z))


def seg_dist(p, a, b):
    ab, ap = b - a, p - a
    t = max(0.0, min(1.0, ap.dot(ab) / ab.length_squared))
    return (ap - ab * t).length


def auto_weights(obj, only=None):
    """Smooth skin weights from distance to bone segments (two nearest bones blend at joints)."""
    segs = [(n, Vector(h), Vector(t)) for n, h, t, _ in BONES if only is None or n in only]
    groups = {n: obj.vertex_groups.new(name=n) for n, _, _ in segs}
    for v in obj.data.vertices:
        p = Vector((v.co.x, v.co.z, -v.co.y))  # blender -> game
        d = sorted((seg_dist(p, h, t), n) for n, h, t in segs)
        picks = [d[0]] + [x for x in d[1:2] if x[0] < d[0][0] + 0.04]
        ws = [(1.0 / (x[0] + 0.004) ** 4, x[1]) for x in picks]
        tot = sum(w for w, _ in ws)
        for w, n in ws:
            groups[n].add([v.index], w / tot, 'REPLACE')


def dominant_bone(p):
    return min((seg_dist(p, Vector(h), Vector(t)), n) for n, h, t, _ in BONES)[1]


def build_body_mesh():
    """One continuous body: skin modifier on a stick figure, smoothed with subdivision."""
    nodes = list(TORSO)
    edges = [(i, i + 1) for i in range(len(nodes) - 1)]
    for x in (1, -1):
        i = len(nodes)
        nodes += [(mirror(SHOULDER, x), (0.066, 0.066)), (mirror(ELBOW, x), (0.056, 0.056)),
                  (mirror(WRIST, x), (0.046, 0.046))]
        edges += [(3, i), (i, i + 1), (i + 1, i + 2)]
        j = len(nodes)
        nodes += [(mirror(HIP, x), (0.1, 0.1)), (mirror(KNEE, x), (0.08, 0.08)),
                  (mirror(ANKLE, x), (0.066, 0.066))]
        edges += [(0, j), (j, j + 1), (j + 1, j + 2)]
    me = bpy.data.meshes.new('PersonBody')
    me.from_pydata([g2b(*p) for p, _ in nodes], edges, [])
    obj = bpy.data.objects.new('PersonBody', me)
    coll.objects.link(obj)
    skin = obj.modifiers.new('Skin', 'SKIN')
    skin.use_smooth_shade = True
    sv = me.skin_vertices[0].data
    for i, (_, r) in enumerate(nodes):
        sv[i].radius = r
    sv[0].use_root = True
    sub = obj.modifiers.new('Subsurf', 'SUBSURF')
    sub.levels = 2
    bpy.context.view_layer.objects.active = obj
    for m in ('Skin', 'Subsurf'):
        bpy.ops.object.modifier_apply(modifier=m)
    # cut straight seams first so the clothes have clean edges
    arm_a, arm_b = Vector(SHOULDER), Vector(ELBOW)
    arm_dir = (arm_b - arm_a).normalized()
    sleeve = {x: Vector(mirror(arm_a.lerp(arm_b, 0.5), x)) for x in (1, -1)}
    sleeve_no = {x: Vector((arm_dir.x * x, arm_dir.y, 0)) for x in (1, -1)}
    planes = [(Vector((0, WAIST_Y, 0)), Vector((0, 1, 0))), (Vector((0, COLLAR_Y, 0)), Vector((0, 1, 0)))]
    planes += [(sleeve[x], sleeve_no[x]) for x in (1, -1)]
    bm = bmesh.new()
    bm.from_mesh(me)
    for co, no in planes:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5,
                               plane_co=g2b(*co), plane_no=g2b(*no))
    bm.to_mesh(me)
    bm.free()

    def above_sleeve(p):
        x = 1 if p.x > 0 else -1
        return (p - sleeve[x]).dot(sleeve_no[x]) < 0

    # paint clothes by region, like a texture on a sim
    for n in ('Skin', 'Shirt', 'Pants'):
        mat_index(obj, n)
    order = {m.name: i for i, m in enumerate(obj.data.materials)}
    for f in obj.data.polygons:
        c = f.center
        p = Vector((c.x, c.z, -c.y))
        if p.y > 0.6 and abs(p.x) <= torso_rx(p.y) + 0.01:  # torso (arms hang outside it)
            m = 'Pants' if p.y < WAIST_Y else 'Shirt' if p.y < COLLAR_Y else 'Skin'
        else:
            b = dominant_bone(p)
            if b.startswith(('UpperLeg', 'LowerLeg', 'Hips')):
                m = 'Pants' if p.y < WAIST_Y else 'Shirt'
            elif (b == 'Spine' and p.y < COLLAR_Y) or (b.startswith('UpperArm') and above_sleeve(p)):
                m = 'Shirt'
            else:
                m = 'Skin'
        f.material_index = order[m]
        f.use_smooth = True
    return obj


def shell_from(src, name, mat, pick, offset=0.007):
    """Copy the faces of src chosen by pick(center) and push them out along normals."""
    bm = bmesh.new()
    bm.from_mesh(src.data)
    drop = []
    for f in bm.faces:
        c = f.calc_center_median()
        if not pick(Vector((c.x, c.z, -c.y))):
            drop.append(f)
    bmesh.ops.delete(bm, geom=drop, context='FACES')
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * offset
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.clear()
    obj = bpy.data.objects.new(name, me)
    coll.objects.link(obj)
    mi = mat_index(obj, mat)
    for f in me.polygons:
        f.material_index = mi
        f.use_smooth = True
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

    def attach(obj, weights=True):
        obj.parent = rig
        obj.modifiers.new('Armature', 'ARMATURE').object = rig
        if weights:
            auto_weights(obj)
        return obj

    body = build_body_mesh()

    # hands, shoes and collar, each rigid on one bone
    bits = Part('PersonBits', sharp=70)
    bits.bone('Spine').cyl(0.092, 0.08, 0.045, (0, COLLAR_Y + 0.008, -0.003), 'Shirt', seg=24, depth=0.95)
    for s, x in (('L', 1), ('R', -1)):
        bits.bone('LowerArm.' + s)
        bits.sphere(0.064, (0.33 * x, 0.49, 0.015), 'Skin', seg=16, scale=(0.9, 1.0, 1.0))
        bits.sphere(0.027, (0.305 * x, 0.515, 0.065), 'Skin', seg=10)  # thumb
        bits.bone('LowerLeg.' + s)
        bits.sphere(0.092, (0.115 * x, 0.065, 0.035), 'Shoe', seg=18, scale=(0.92, 0.75, 1.4), cut=-0.5)
        bits.sphere(0.094, (0.115 * x, 0.026, 0.036), 'Sole', seg=18, scale=(0.94, 0.28, 1.42))
    bobj = bits.done()

    # big round head with a friendly face
    h = Part('PersonHead', sharp=70).bone('Head')
    h.sphere(1.0, HEAD_C, 'Skin', seg=32, scale=HEAD_R)
    for x in (-1, 1):
        h.sphere(0.055, (0.258 * x, 1.235, 0.0), 'Skin', seg=14, scale=(0.5, 0.95, 0.75))  # ear
        pos, rot = head_surf(0.09 * x, 1.275, -0.012)
        h.sphere(0.058, pos, 'EyeWhite', seg=18, scale=(0.8, 1.12, 0.45), rot=rot)
        pos, rot = head_surf(0.093 * x, 1.268, 0.004)
        h.sphere(0.04, pos, 'Eye', seg=16, scale=(0.82, 1.08, 0.4), rot=rot)
        pos, rot = head_surf(0.093 * x + 0.014, 1.288, 0.017)
        h.sphere(0.012, pos, 'EyeWhite', seg=8, scale=(1, 1, 0.5), rot=rot)  # sparkle
        a, _ = head_surf(0.05 * x, 1.353, 0.008)
        b, _ = head_surf(0.128 * x, 1.343, 0.008)
        h.between(a, b, 0.013, 'Hair', seg=8)  # brow
        pos, rot = head_surf(0.158 * x, 1.195, -0.008)
        h.sphere(0.046, pos, 'Cheek', seg=12, scale=(1, 0.65, 0.3), rot=rot)  # blush
    pos, rot = head_surf(0, 1.212, 0.01)
    h.sphere(0.03, pos, 'Skin', seg=12, scale=(1.15, 0.85, 0.8), rot=rot)  # nose
    pos, rot = head_surf(0, 1.155, -0.006)
    h.sphere(0.058, pos, 'Mouth', seg=16, scale=(1.15, 0.75, 0.3), rot=rot, keep=lambda x, y, z: z < 0.15)
    pos, rot = head_surf(0, 1.137, 0.001)
    h.sphere(0.03, pos, 'Tongue', seg=12, scale=(1.1, 0.55, 0.35), rot=rot)

    # short hair hugging the skull: hairline high on the forehead, low at the back
    def hairline(x, y, z):
        if abs(x) > 0.85 and -0.3 < y < 0.35 and z < 0.3:  # leave the ears out
            return False
        return z > (0.5 * y if y > 0 else 0.55 * y)
    hr = tuple(r + 0.02 for r in HEAD_R)
    h.sphere(1.0, (0, HEAD_C[1] + 0.005, HEAD_C[2] - 0.006), 'Hair', seg=32, scale=hr, keep=hairline)
    hobj = h.done()

    # fringe and tuft (the game hides this under a cap)
    fr = Part('Fringe', sharp=70).bone('Head')
    for x, y, s in ((-0.115, 1.415, 0.95), (-0.01, 1.44, 1.1), (0.105, 1.42, 1.0)):
        pos, rot = head_surf(x, y, 0.005)
        fr.sphere(0.085 * s, pos, 'Hair', seg=16, scale=(1.3, 0.72, 0.5), rot=(rot[0], 0.35 * x / 0.11, rot[2]))
    fr.between((0.0, 1.49, 0.02), (0.05, 1.57, -0.02), 0.034, 'Hair', seg=10, r2=0.012)
    fobj = fr.done()

    # bob haircut with locks framing the face
    lh = Part('LongHair', sharp=60).bone('Head')
    lh.sphere(1.0, (0, 1.24, -0.012), 'Hair', seg=28, scale=(0.3, 0.31, 0.27),
              keep=lambda x, y, z: y < 0.1 and z > -0.78)
    for x in (-1, 1):
        lh.between((0.235 * x, 1.36, 0.07), (0.245 * x, 1.06, 0.085), 0.05, 'Hair', seg=12, r2=0.062)
        lh.between((0.2 * x, 1.4, 0.13), (0.24 * x, 1.12, 0.14), 0.04, 'Hair', seg=12, r2=0.045)
    lobj = lh.done()

    cap = Part('Cap', sharp=60).bone('Head')
    cap.sphere(1.0, (0, 1.27, -0.005), 'Cap', seg=32, scale=(0.29, 0.275, 0.27), cut=0.2)
    cap.sphere(0.17, (0, 1.34, 0.255), 'Cap', seg=20, scale=(1.05, 0.12, 0.85), rot=(0.1, 0, 0))
    cap.sphere(0.022, (0, 1.545, -0.005), 'Cap', seg=10, scale=(1, 0.5, 1))
    cobj = cap.done()

    # apron: a layer of the body's own front surface, so it fits like printed cloth
    def apron_pick(p):
        if p.z < 0.04:
            return False
        return WAIST_Y <= p.y <= 0.93 and abs(p.x) < 0.16 - 0.3 * max(0.0, p.y - 0.82)
    aobj = shell_from(body, 'Apron', 'Apron', apron_pick, offset=0.008)
    skirt = Part('ApronSkirt', sharp=70).bone('Hips')
    skirt.cyl(0.235, 0.205, 0.28, (0, 0.505, 0.012), 'Apron', seg=40, caps=False, depth=0.8,
              keep=lambda x, y, z: y > 0.2 and abs(x) < 0.9)
    skirt.cyl(0.203, 0.203, 0.03, (0, WAIST_Y, 0.01), 'ApronShade', seg=40, caps=False, depth=0.82)  # waist tie
    sobj = skirt.done()

    attach(body)
    attach(aobj)
    for o in (bobj, hobj, fobj, lobj, cobj, sobj):  # already weighted to one bone by Part.bone()
        attach(o, weights=False)
    bpy.ops.object.select_all(action='DESELECT')
    sobj.select_set(True)
    aobj.select_set(True)
    bpy.context.view_layer.objects.active = aobj
    bpy.ops.object.join()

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


# ---------------------------------------------------------------- market stalls
def sign_anchor(root, pos, w, h):
    """Where the game hangs the stall's name sign; the empty's scale is the sign's size."""
    o = empty('SignAnchor', root, pos)
    o.scale = (w, 1, h)  # blender (x, y, z) = game (w, depth, h)
    return o


def stall_awning(p, n, width, y, depth, tilt, poles_z, scallops=False):
    sw = width / n
    for i in range(n):
        x = -width / 2 + sw / 2 + i * sw
        col = 'Awning' if i % 2 == 0 else 'White'
        p.box((sw, 0.06, depth), (x, y, 0.0), col, rot=(tilt, 0, 0))
        fy = y - math.sin(tilt) * depth / 2
        fz = math.cos(tilt) * depth / 2
        if scallops:
            p.sphere(sw * 0.5, (x, fy - 0.05, fz + 0.01), col, seg=14, scale=(1.0, 0.75, 0.2))
        else:
            p.cyl(0.11, 0.11, sw, (x, fy - 0.02, fz), col, seg=12, rot=ALONG_X)


def flower_box(p, x, z):
    p.box((0.4, 0.28, 0.4), (x, 0.14, z), 'WoodDark', bevel=0.02)
    p.ico(0.17, (x, 0.36, z), 'Leaf', sub=1)
    for k, (dx, dz) in enumerate(((-0.1, 0.08), (0.09, 0.1), (0.0, -0.08), (0.11, -0.06))):
        p.sphere(0.06, (x + dx, 0.47, z + dz), 'Flower1' if k % 2 == 0 else 'Flower2', seg=8)


def build_stalls():
    """Four looks for a market stall, one per upgrade level. Counter top at y 0.9,
    2 wide; the seller (player) stands in front (+z), buyers queue behind (-z).
    The game recolours 'StallPaint' and 'Awning' per product."""
    # level 1: a plain wooden table under a market umbrella
    r = asset('stall_1')
    p = Part('Stall1Mesh', r)
    p.box((2.0, 0.08, 1.0), (0, 0.86, 0), 'WoodLight', bevel=0.02)
    for x in (-0.9, 0.9):
        for z in (-0.4, 0.4):
            p.box((0.09, 0.82, 0.09), (x, 0.41, z), 'WoodDark', bevel=0.012)
    p.box((1.9, 0.38, 0.04), (0, 0.66, 0.47), 'Wood', bevel=0.012)
    p.box((1.8, 0.05, 0.82), (0, 0.2, 0), 'WoodDark')
    p.box((0.55, 0.32, 0.42), (-0.45, 0.39, -0.05), 'Crate', bevel=0.02)
    p.box((0.45, 0.26, 0.38), (0.5, 0.36, -0.03), 'Crate', bevel=0.02)
    p.cyl(0.03, 0.03, 2.0, (1.08, 1.0, -0.45), 'WoodDark', seg=8)
    p.cyl(0.9, 0.06, 0.38, (1.08, 2.0, -0.45), 'Awning', seg=8)
    p.cyl(0.92, 0.92, 0.05, (1.08, 1.8, -0.45), 'White', seg=8)
    p.sphere(0.05, (1.08, 2.2, -0.45), 'White', seg=8)
    p.done()
    sign_anchor(r, (0, 0.66, 0.5), 1.45, 0.34)

    # level 2: painted counter with a striped awning on two poles
    r = asset('stall_2')
    p = Part('Stall2Mesh', r)
    p.box((2.0, 0.66, 0.95), (0, 0.47, 0), 'StallPaint', bevel=0.03)
    p.box((2.12, 0.1, 1.08), (0, 0.85, 0), 'WoodLight', bevel=0.02)
    p.box((2.06, 0.12, 1.0), (0, 0.08, 0), 'WoodDark', bevel=0.02)
    for x in (-0.86, 0.86):
        p.box((0.07, 0.5, 0.02), (x, 0.47, 0.48), 'White')
    for x in (-0.98, 0.98):
        p.cyl(0.045, 0.045, 1.5, (x, 1.65, -0.46), 'White', seg=8)
    stall_awning(p, 4, 2.24, 2.42, 1.35, 0.15, -0.46)
    p.done()
    sign_anchor(r, (0, 0.5, 0.49), 1.35, 0.4)

    # level 3: bigger counter, four poles, scalloped awning, sign board, flower boxes
    r = asset('stall_3')
    p = Part('Stall3Mesh', r)
    p.box((2.04, 0.66, 0.98), (0, 0.47, 0), 'StallPaint', bevel=0.04)
    p.box((2.18, 0.1, 1.12), (0, 0.85, 0), 'WoodLight', bevel=0.025)
    p.box((2.1, 0.12, 1.04), (0, 0.08, 0), 'Stone', bevel=0.02)
    p.box((1.7, 0.44, 0.02), (0, 0.48, 0.5), 'White', bevel=0.005)
    for x in (-1.0, 1.0):
        for z in (-0.48, 0.48):
            p.cyl(0.05, 0.05, 1.5, (x, 1.65, z), 'White', seg=10)
    stall_awning(p, 6, 2.34, 2.45, 1.4, 0.1, -0.48, scallops=True)
    p.box((1.5, 0.52, 0.06), (0, 2.85, 0.2), 'Sign', bevel=0.02)
    for x in (-0.55, 0.55):
        p.box((0.05, 0.3, 0.05), (x, 2.55, 0.2), 'WoodDark')
    flower_box(p, -1.32, 0.3)
    flower_box(p, 1.32, 0.3)
    p.done()
    sign_anchor(r, (0, 2.85, 0.24), 1.38, 0.42)

    # level 4: a little shop with a tiled roof, lights, bunting, gold trim and plants
    r = asset('stall_4')
    p = Part('Stall4Mesh', r)
    p.box((2.08, 0.66, 1.0), (0, 0.47, 0), 'StallPaint', bevel=0.04)
    p.box((2.1, 0.05, 1.02), (0, 0.76, 0), 'Gold')
    p.box((2.22, 0.1, 1.14), (0, 0.85, 0), 'Wood', bevel=0.025)
    p.box((2.14, 0.12, 1.06), (0, 0.08, 0), 'Stone', bevel=0.02)
    p.box((1.76, 0.46, 0.02), (0, 0.46, 0.51), 'Gold', bevel=0.005)
    p.box((1.66, 0.38, 0.03), (0, 0.46, 0.515), 'White', bevel=0.005)
    for x in (-1.04, 1.04):
        for z in (-0.5, 0.5):
            p.box((0.11, 1.75, 0.11), (x, 1.77, z), 'Wood', bevel=0.015)
    p.prism(2.7, 1.7, 0.6, (0, 2.62, 0), 'Roof')
    p.box((2.8, 0.1, 0.14), (0, 3.22, 0), 'RoofDark', bevel=0.02)
    p.box((2.72, 0.1, 0.08), (0, 2.6, 0.85), 'RoofDark', bevel=0.02)
    p.box((2.72, 0.1, 0.08), (0, 2.6, -0.85), 'RoofDark', bevel=0.02)
    for i in range(9):
        p.sphere(0.045, (-1.2 + i * 0.3, 2.52, 0.88), 'Light', seg=8)
    flags = ('Flower1', 'Flower2', 'Label', 'Leaf')
    for i in range(7):
        p.cyl(0.075, 0.0, 0.16, (-0.9 + i * 0.3, 2.36, 0.55), flags[i % 4], seg=3, rot=(math.pi, 0, 0))
    p.box((1.72, 0.6, 0.07), (0, 2.98, 0.86), 'Sign', bevel=0.025, rot=(-0.25, 0, 0))
    p.box((1.82, 0.7, 0.04), (0, 2.98, 0.83), 'Gold', bevel=0.02, rot=(-0.25, 0, 0))
    for x in (-1.36, 1.36):
        p.cyl(0.2, 0.15, 0.32, (x, 0.16, 0.3), 'Brick', seg=12)
        p.ico(0.27, (x, 0.5, 0.3), 'Leaf', sub=2)
        p.sphere(0.06, (x + 0.1, 0.66, 0.42), 'Flower1', seg=8)
        p.sphere(0.06, (x - 0.12, 0.58, 0.45), 'Flower2', seg=8)
    p.done()
    o = sign_anchor(r, (0, 2.98, 0.91), 1.56, 0.48)
    o.rotation_euler = (0.25, 0, 0)  # leans back like the board

    build_big_stalls()


def big_counter(p, w=2.5, d=1.1, top='WoodLight', base='Stone', trim=None):
    """Wide counter for levels 5-8: top at y 0.9, front at z +d/2 (stalls stand 3.6 apart)."""
    p.box((w, 0.66, d), (0, 0.47, 0), 'StallPaint', bevel=0.04)
    if trim:
        p.box((w + 0.02, 0.05, d + 0.02), (0, 0.76, 0), trim)
    p.box((w + 0.14, 0.1, d + 0.14), (0, 0.85, 0), top, bevel=0.025)
    p.box((w + 0.06, 0.12, d + 0.06), (0, 0.08, 0), base, bevel=0.02)
    # front panel for the name sign and two side panels
    p.box((w - 0.4, 0.46, 0.02), (0, 0.47, d / 2 + 0.005), trim or 'White', bevel=0.005)


def produce_crates(p, x, z, n=2):
    """Small stacked crates beside the counter, full of goods (decoration)."""
    for k in range(n):
        y = 0.17 + k * 0.32
        p.box((0.5, 0.3, 0.42), (x, y, z), 'Crate', bevel=0.02)
        p.box((0.5, 0.04, 0.44), (x, y + 0.11, z), 'CrateDark')
    p.ico(0.16, (x - 0.1, 0.17 + n * 0.32 - 0.02, z), 'Grain', sub=1, scale=(1, 0.6, 1))
    p.ico(0.14, (x + 0.12, 0.17 + n * 0.32 - 0.04, z + 0.05), 'Flower1', sub=1, scale=(1, 0.6, 1))


def lantern(p, x, y, z, col='Flower1'):
    p.cyl(0.006, 0.006, 0.18, (x, y + 0.2, z), 'Black', seg=4)
    p.sphere(0.11, (x, y, z), col, seg=10, scale=(1, 1.25, 1))
    p.cyl(0.05, 0.05, 0.04, (x, y + 0.14, z), 'Gold', seg=8)
    p.cyl(0.05, 0.05, 0.04, (x, y - 0.14, z), 'Gold', seg=8)


def build_big_stalls():
    """Levels 5-8: from a big kiosk to a market hall under a big roof. Same counter top (y 0.9);
    wider (2.5) and a bit deeper (1.1) so more goods fit. Roofs stay high at the front so the
    goods on the counter stay in view of the camera (which looks down from the front)."""
    flags = ('Flower1', 'Flower2', 'Label', 'Leaf')

    # level 5: big kiosk: wide counter, back shelf, four posts, long striped awning, sign on top
    r = asset('stall_5')
    p = Part('Stall5Mesh', r)
    big_counter(p)
    p.box((2.5, 1.0, 0.25), (0, 1.4, -0.68), 'Wood', bevel=0.02)  # back shelf behind the counter
    for y in (1.15, 1.55):
        p.box((2.46, 0.04, 0.3), (0, y, -0.62), 'WoodDark')
    for x in (-1.3, 1.3):
        for z in (-0.6, 0.6):
            p.cyl(0.055, 0.055, 1.9, (x, 1.8, z), 'White', seg=10)
    stall_awning(p, 7, 2.8, 2.78, 1.5, 0.12, -0.6, scallops=True)
    p.box((1.9, 0.56, 0.07), (0, 3.26, -0.1), 'Sign', bevel=0.02)
    for x in (-0.7, 0.7):
        p.box((0.05, 0.36, 0.05), (x, 2.95, -0.1), 'WoodDark')
    produce_crates(p, -1.55, 0.25, 1)
    flower_box(p, 1.55, 0.3)
    p.done()
    sign_anchor(r, (0, 3.26, -0.06), 1.76, 0.44)

    # level 6: kiosk with a tiled roof that leans back, gold trim, lamps, bunting and crates
    r = asset('stall_6')
    p = Part('Stall6Mesh', r)
    big_counter(p, trim='Gold')
    for x in (-1.32, 1.32):
        for z in (-0.62, 0.62):
            p.box((0.13, 2.05, 0.13), (x, 1.9, z), 'Wood', bevel=0.02)
    # lean-to roof: high at the front so the counter stays visible
    p.box((3.0, 0.1, 1.9), (0, 3.05, -0.05), 'Roof', bevel=0.02, rot=(-0.22, 0, 0))
    p.box((3.06, 0.12, 0.12), (0, 3.27, 0.9), 'RoofDark', bevel=0.02)
    for i in range(7):
        p.box((3.02, 0.03, 0.05), (0, 3.12 - i * 0.04, 0.75 - i * 0.26), 'RoofDark', rot=(-0.22, 0, 0))
    for i in range(10):
        p.sphere(0.045, (-1.26 + i * 0.28, 2.9, 0.66), 'Light', seg=8)
    for i in range(9):
        p.cyl(0.075, 0.0, 0.16, (-1.12 + i * 0.28, 2.72, 0.64), flags[i % 4], seg=3, rot=(math.pi, 0, 0))
    p.box((2.0, 0.62, 0.08), (0, 3.62, 0.86), 'Sign', bevel=0.025)
    p.box((2.1, 0.72, 0.05), (0, 3.62, 0.83), 'Gold', bevel=0.02)
    produce_crates(p, -1.6, 0.2, 2)
    produce_crates(p, 1.6, 0.2, 1)
    p.done()
    sign_anchor(r, (0, 3.62, 0.91), 1.86, 0.5)

    # level 7: open market hall: gable roof on six posts, ridge sign, lanterns, side crates
    r = asset('stall_7')
    p = Part('Stall7Mesh', r)
    big_counter(p, top='Wood', trim='Gold')
    for x in (-1.45, 0, 1.45):
        for z in (-0.75, 0.75):
            if x == 0 and z > 0:
                continue  # keep the front open
            p.box((0.14, 2.45, 0.14), (x, 1.22, z), 'WoodDark', bevel=0.02)
            p.box((0.24, 0.14, 0.24), (x, 0.07, z), 'Stone', bevel=0.02)
    p.box((3.1, 0.14, 0.16), (0, 2.5, 0.75), 'WoodDark', bevel=0.02)
    p.box((3.1, 0.14, 0.16), (0, 2.5, -0.75), 'WoodDark', bevel=0.02)
    # gable roof with its ridge left-right; the short front slope stays behind the camera's view
    # of the counter (profile x = -game z after the quarter turn)
    roof_rot = (0, 0, math.pi / 2)
    out = [(0.85, 2.6), (-0.05, 3.3), (-0.78, 2.78)]
    pts = [Vector(q) for q in out]
    a = pts[0] + (pts[0] - pts[1]).normalized() * 0.22
    b = pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.18
    low = [(a.x, a.y), (pts[1].x, pts[1].y), (b.x, b.y)]
    p.profile(low + [(x, y + 0.1) for x, y in reversed(low)], 3.5, (0, 0, 0), 'Roof', rot=roof_rot)
    for sx in (-1, 1):  # gable ends
        p.profile([(0.85, 2.6), (-0.05, 3.3), (-0.78, 2.78)], 0.06, (sx * 1.5, 0, 0), 'Wall', rot=roof_rot)
    p.box((3.56, 0.1, 0.1), (0, 3.42, 0.05), 'RoofDark', bevel=0.02)
    for i in range(8):
        lantern(p, -1.3 + i * 0.37, 2.32, 0.78, ('Flower1', 'Flower2', 'Roof', 'Label')[i % 4])
    p.box((2.2, 0.66, 0.08), (0, 3.86, 0.1), 'Sign', bevel=0.025, rot=(-0.35, 0, 0))
    p.box((2.3, 0.76, 0.05), (0, 3.86, 0.07), 'Gold', bevel=0.02, rot=(-0.35, 0, 0))
    for x in (-0.8, 0.8):
        p.box((0.05, 0.4, 0.05), (x, 3.45, 0.05), 'WoodDark')
    produce_crates(p, -1.7, 0.35, 2)
    produce_crates(p, 1.7, 0.35, 2)
    p.done()
    o = sign_anchor(r, (0, 3.86, 0.15), 2.06, 0.54)
    o.rotation_euler = (0.35, 0, 0)

    # level 8: the big market hall: two-tier roof (joglo style) on stone-footed pillars,
    # gold trim, banners, lanterns, potted palms
    r = asset('stall_8')
    p = Part('Stall8Mesh', r)
    big_counter(p, top='Wood', base='Stone', trim='Gold')
    for x in (-1.6, 1.6):
        for z in (-0.85, 0.85):
            p.cyl(0.1, 0.1, 2.6, (x, 1.4, z), 'WoodDark', seg=12)
            p.box((0.3, 0.2, 0.3), (x, 0.1, z), 'Stone', bevel=0.03)
            p.cyl(0.13, 0.11, 0.1, (x, 2.66, z), 'Gold', seg=12)
    for z in (-0.85, 0.85):
        p.box((3.4, 0.16, 0.18), (0, 2.74, z), 'WoodDark', bevel=0.02)
    for x in (-1.6, 1.6):
        p.box((0.18, 0.16, 1.9), (x, 2.74, 0), 'WoodDark', bevel=0.02)
    # lower roof: a wide hipped skirt; upper roof: a tall peak with a gold ridge
    p.frustum(3.9, 1.9, 2.3, 1.0, 0.42, (0, 2.86, -0.25), 'Roof')
    p.frustum(2.4, 1.1, 0.9, 0.0, 0.9, (0, 3.26, -0.25), 'RoofDark')
    p.box((1.0, 0.08, 0.08), (0, 4.18, -0.25), 'Gold')
    for x in (-0.5, 0.5):
        p.sphere(0.09, (x, 4.22, -0.25), 'Gold', seg=10)
    for x in (-1.6, 1.6):
        for z in (-0.85, 0.85):
            p.cyl(0.04, 0.0, 0.25, (x * 1.18, 2.95, z * 1.05 - 0.25), 'Gold', seg=6, rot=(math.pi, 0, 0))
    for i in range(9):
        lantern(p, -1.4 + i * 0.35, 2.48, 0.88, ('Flower1', 'Flower2', 'Roof', 'Label')[i % 4])
    for sx in (-1, 1):  # banners on the front pillars
        p.box((0.32, 0.9, 0.02), (sx * 1.6, 1.85, 0.97), flags[(sx + 1) // 2], bevel=0.005)
        p.cyl(0.12, 0.0, 0.18, (sx * 1.6, 1.32, 0.97), flags[(sx + 1) // 2], seg=3, rot=(math.pi, 0, 0))
    p.box((2.3, 0.7, 0.08), (0, 3.55, 1.12), 'Sign', bevel=0.025, rot=(-0.3, 0, 0))
    p.box((2.42, 0.82, 0.05), (0, 3.55, 1.09), 'Gold', bevel=0.02, rot=(-0.3, 0, 0))
    for sx in (-1, 1):
        x = sx * 2.0
        p.cyl(0.2, 0.15, 0.34, (x, 0.17, 0.5), 'Brick', seg=12)
        p.cyl(0.035, 0.035, 0.7, (x, 0.65, 0.5), 'Trunk', seg=6)
        for k in range(5):
            a = k * 2 * math.pi / 5
            p.box((0.42, 0.03, 0.12), (x + 0.18 * math.cos(a), 1.0, 0.5 + 0.18 * math.sin(a)), 'Leaf', rot=(0, -a, -0.35))
    p.done()
    o = sign_anchor(r, (0, 3.55, 1.17), 2.16, 0.56)
    o.rotation_euler = (0.3, 0, 0)



# ---------------------------------------------------------------- animal buildings
# Coops (coop_1..5) and cow barns (barn_1..5), one per "Upgrade Kandang" level. The origin is the
# front centre at the door: the body goes back along -z, so the game can scale a building around its
# door. Products leave through the dark hatch at the front centre (belt height y 0.32) onto a conveyor.
def roof_shell(p, outline, over, t, length, pos, mat):
    """Roof following `outline` (eave, ..., eave), stretched `over` past both eaves, `t` thick."""
    pts = [Vector(q) for q in outline]
    a = pts[0] + (pts[0] - pts[1]).normalized() * over
    b = pts[-1] + (pts[-1] - pts[-2]).normalized() * over
    pts = [a] + pts[1:-1] + [b]
    low = [(q.x, q.y) for q in pts]
    p.profile(low + [(x, y + t) for x, y in reversed(low)], length, pos, mat)


def house(p, w, d, wall_h, top_pts, wall, roof, base=0.0, front=-0.08, over=0.14, t=0.08):
    """Walls with a gable/gambrel end facing the front; top_pts go from the right eave to the left."""
    cz = front - d / 2
    outline = [(w / 2, base + wall_h)] + [(x, base + y) for x, y in top_pts] + [(-w / 2, base + wall_h)]
    p.profile([(-w / 2, base), (w / 2, base)] + outline, d, (0, 0, cz), wall)
    roof_shell(p, outline, over, t, d + 0.22, (0, 0, cz + 0.02), roof)
    return cz


def gambrel_top(w, wall_h, h1, h2):
    return [(w * 0.33, wall_h + h1), (0, wall_h + h1 + h2), (-w * 0.33, wall_h + h1)]


def hatch(p, y=0.32, w=0.44, h=0.34, frame='White'):
    p.box((w + 0.1, h + 0.08, 0.04), (0, y, -0.07), frame)
    p.box((w, h, 0.05), (0, y, -0.05), 'Hatch')


def x_door(p, x, y, w, h, leaf, trim='White', z=-0.06):
    """Closed barn door leaf with a white frame and an X brace."""
    p.box((w, h, 0.05), (x, y, z), leaf)
    for dx in (-w / 2 + 0.03, w / 2 - 0.03):
        p.box((0.06, h, 0.03), (x + dx, y, z + 0.03), trim)
    for dy in (-h / 2 + 0.03, h / 2 - 0.03):
        p.box((w, 0.06, 0.03), (x, y + dy, z + 0.03), trim)
    ang = math.atan2(h - 0.06, w - 0.06)
    L = math.hypot(w - 0.06, h - 0.06)
    for a in (ang, -ang):
        p.box((L, 0.05, 0.025), (x, y, z + 0.03), trim, rot=(0, a, 0))


def doorway(p, w, h, trim='White', front=-0.08):
    """Open doorway at the front centre: dark inside, framed. Products come out of it onto the conveyor."""
    p.box((w, h, 0.04), (0, h / 2, front + 0.01), 'Hatch')
    p.box((w * 0.9, 0.03, 0.05), (0, 0.03, front + 0.02), 'Hay')
    for sx in (-1, 1):
        p.box((0.07, h + 0.07, 0.05), (sx * (w / 2 + 0.035), (h + 0.07) / 2, front + 0.02), trim)
    p.box((w + 0.14, 0.07, 0.05), (0, h + 0.035, front + 0.02), trim)


def sliding_doorway(p, w, h, leaf, trim='White', front=-0.08):
    """Open sliding barn doors: the opening in the middle, both leaves pushed aside on a rail."""
    doorway(p, w, h, trim, front)
    lw = w / 2 + 0.04
    for sx in (-1, 1):
        x_door(p, sx * (w / 2 + 0.07 + lw / 2), h / 2 + 0.02, lw, h, leaf, trim, z=front + 0.045)
        p.cyl(0.035, 0.035, 0.05, (sx * (w / 2 + 0.07 + lw / 2), h + 0.1, front + 0.08), 'Metal', seg=8, rot=ALONG_Z)
    p.box((2 * w + 0.5, 0.05, 0.04), (0, h + 0.1, front + 0.05), 'Black')


def roller_doorway(p, w, h, open_h, trim='Label', front=-0.08):
    """Modern roller door rolled up to `open_h`: dark opening below, shutter above."""
    doorway(p, w, open_h, trim, front)
    p.box((w + 0.14, h - open_h, 0.05), (0, open_h + 0.07 + (h - open_h) / 2, front + 0.02), 'Hub')
    for k in range(int((h - open_h) / 0.16)):
        p.box((w + 0.14, 0.025, 0.06), (0, open_h + 0.15 + k * 0.16, front + 0.025), 'Metal')
    p.cyl(0.08, 0.08, w + 0.2, (0, h + 0.12, front + 0.06), 'Metal', seg=10, rot=ALONG_X)


def silo(p, x, z, r, h, body, dome, band='Metal'):
    p.cyl(r, r, h, (x, h / 2, z), body, seg=18)
    p.sphere(r * 1.02, (x, h, z), dome, seg=18, cut=0.0)
    for y in (h * 0.25, h * 0.5, h * 0.75):
        p.cyl(r + 0.015, r + 0.015, 0.05, (x, y, z), band, seg=18)
    p.box((0.12, h * 0.85, 0.03), (x, h * 0.45, z + r + 0.02), band)


def window(p, x, y, z, w=0.36, h=0.3, frame='White'):
    p.box((w + 0.08, h + 0.08, 0.04), (x, y, z - 0.01), frame)
    p.box((w, h, 0.05), (x, y, z), 'Glass')
    p.box((0.04, h, 0.06), (x, y, z + 0.005), frame)


def build_buildings():
    # ---- coops
    r = asset('coop_1')  # small hen house on stilts
    p = Part('Coop1Mesh', r)
    for x in (-0.6, 0.6):
        for z in (-0.2, -1.1):
            p.box((0.09, 0.34, 0.09), (x, 0.17, z), 'WoodDark')
    p.box((1.5, 0.06, 1.2), (0, 0.33, -0.65), 'WoodDark')
    cz = house(p, 1.4, 1.1, 0.7, [(0, 1.08)], 'WoodLight', 'Roof', base=0.35)
    for y in (0.62, 0.86):
        p.box((1.42, 0.025, 0.02), (0, y, -0.07), 'Wood')
    p.cyl(0.15, 0.15, 0.03, (0, 1.2, -0.08), 'White', seg=16, rot=ALONG_Z)
    p.cyl(0.11, 0.11, 0.04, (0, 1.2, -0.06), 'Glass', seg=16, rot=ALONG_Z)
    # open hen door: dark opening, the plank door swung flat against the wall on its left
    p.box((0.42, 0.42, 0.04), (0, 0.57, -0.07), 'Hatch')
    for sx in (-1, 1):
        p.box((0.05, 0.47, 0.05), (sx * 0.235, 0.58, -0.06), 'White')
    p.box((0.52, 0.05, 0.05), (0, 0.81, -0.06), 'White')
    p.box((0.4, 0.4, 0.04), (-0.49, 0.57, -0.04), 'Wood')
    for y in (0.45, 0.69):
        p.box((0.4, 0.04, 0.02), (-0.49, y, -0.015), 'WoodDark')
    p.box((0.3, 0.36, 0.62), (0.82, 0.62, cz), 'Roof', bevel=0.02)
    p.box((0.36, 0.05, 0.68), (0.84, 0.82, cz), 'WoodDark', rot=(0, 0.3, 0))
    p.box((0.26, 0.03, 0.7), (-0.82, 0.2, cz), 'Wood', rot=(0, 0, 0), bevel=0.005)
    p.done()

    r = asset('coop_2')  # bigger coop on a stone base, long side to the front
    p = Part('Coop2Mesh', r)
    cz = -0.08 - 0.72
    p.box((2.1, 0.16, 1.54), (0, 0.08, cz), 'Stone', bevel=0.02)
    p.box((2.0, 1.0, 1.44), (0, 0.66, cz), 'Wood', bevel=0.02)
    for y in (0.4, 0.66, 0.92):
        p.box((2.02, 0.025, 1.46), (0, y, cz), 'WoodDark')
    for x in (-1.0, 1.0):
        p.box((0.09, 1.0, 0.09), (x, 0.66, -0.08), 'White')
    p.prism(2.34, 1.8, 0.62, (0, 1.15, cz), 'RoofDark')
    p.box((2.4, 0.08, 0.14), (0, 1.77, cz), 'Roof', bevel=0.02)
    doorway(p, 0.5, 0.62)
    p.box((0.52, 0.62, 0.05), (-0.58, 0.33, -0.035), 'Door')
    for y in (0.15, 0.33, 0.51):
        p.box((0.52, 0.03, 0.02), (-0.58, y, -0.005), 'WoodDark')
    p.box((1.3, 0.04, 0.04), (-0.3, 0.74, -0.02), 'Black')
    window(p, 0.66, 0.66, -0.06, 0.4, 0.32)
    p.box((0.32, 0.42, 1.0), (1.16, 0.58, cz), 'Roof', bevel=0.02)
    p.box((0.4, 0.05, 1.06), (1.18, 0.82, cz), 'WoodDark', rot=(0, -0.35, 0))
    p.sphere(0.1, (0, 1.42, -0.02), 'Egg', seg=10, scale=(1, 1.2, 0.4))
    p.done()

    r = asset('coop_3')  # chicken barn (lumbung ayam)
    p = Part('Coop3Mesh', r)
    W, D, H = 2.8, 1.95, 1.25
    cz = house(p, W, D, H, gambrel_top(W, H, 0.6, 0.42), 'StallRed', 'Screen')
    p.box((W + 0.06, 0.14, D + 0.06), (0, 0.07, cz), 'Stone')
    for x in (-W / 2, W / 2):
        p.box((0.08, H, 0.08), (x, H / 2, -0.08), 'White')
    sliding_doorway(p, 0.84, 0.95, 'StallRed')
    p.box((0.68, 0.56, 0.04), (0, 1.75, -0.07), 'White')
    p.box((0.58, 0.46, 0.05), (0, 1.75, -0.05), 'Hatch')
    p.box((0.5, 0.18, 0.06), (0, 1.6, -0.04), 'Hay')
    for x in (-1.41, 1.41):
        for z in (cz - 0.45, cz + 0.45):
            p.box((0.05, 0.34, 0.42), (x, 0.8, z), 'Glass')
    p.box((0.42, 0.38, 0.42), (0, 2.42, cz), 'White')
    p.prism(0.58, 0.58, 0.26, (0, 2.61, cz), 'Screen')
    p.cyl(0.015, 0.015, 0.4, (0, 3.05, cz), 'Black', seg=6)
    p.sphere(0.07, (0, 3.18, cz), 'Red', seg=8, scale=(1.3, 1, 0.5))
    p.cyl(0.03, 0.0, 0.09, (0.1, 3.18, cz), 'Orange', seg=5, rot=(0, math.pi / 2, 0))
    p.done()

    r = asset('coop_4')  # barn with a silo
    p = Part('Coop4Mesh', r)
    W, D, H = 2.9, 2.4, 1.4
    cz = house(p, W, D, H, gambrel_top(W, H, 0.65, 0.48), 'StallRed', 'Screen')
    p.box((W + 0.06, 0.16, D + 0.06), (0, 0.08, cz), 'Stone')
    for x in (-W / 2, W / 2):
        p.box((0.08, H, 0.08), (x, H / 2, -0.08), 'White')
    sliding_doorway(p, 0.9, 1.05, 'StallRed')
    p.box((0.74, 0.6, 0.04), (0, 1.95, -0.07), 'White')
    p.box((0.64, 0.5, 0.05), (0, 1.95, -0.05), 'Hatch')
    p.box((0.56, 0.2, 0.06), (0, 1.8, -0.04), 'Hay')
    for x in (-1.2, 1.2):
        window(p, x, 0.75, -0.06, 0.3, 0.3)
    silo(p, 1.95, -1.25, 0.44, 2.8, 'Hub', 'Roof')
    p.cyl(0.06, 0.06, 0.6, (1.45, 2.2, -1.25), 'Metal', seg=8, rot=ALONG_X)
    p.cyl(0.24, 0.2, 0.5, (-1.75, 0.25, -0.5), 'Crate', seg=12)
    p.box((0.42, 0.4, 0.42), (0, 2.68, cz), 'White')
    p.prism(0.58, 0.58, 0.26, (0, 2.88, cz), 'Screen')
    p.cyl(0.015, 0.015, 0.4, (0, 3.3, cz), 'Black', seg=6)
    p.sphere(0.07, (0, 3.42, cz), 'Red', seg=8, scale=(1.3, 1, 0.5))
    p.done()

    r = asset('coop_5')  # modern poultry farm: metal shed, solar roof, two silos
    p = Part('Coop5Mesh', r)
    W, D, H = 3.9, 2.8, 1.55
    cz = house(p, W, D, H, [(0, H + 0.48)], 'MetalLight', 'Hub', over=0.18, t=0.1)
    p.box((W + 0.08, 0.16, D + 0.08), (0, 0.08, cz), 'Stone')
    p.box((W + 0.02, 0.16, 0.03), (0, 1.3, -0.065), 'Label')
    for x in (-1.6, -0.95, 0.95, 1.6):
        p.box((0.05, 1.1, 0.03), (x, 0.65, -0.065), 'Hub')
    roller_doorway(p, 1.2, 1.15, 0.7)
    for x in (-1.3, 1.3):
        p.cyl(0.27, 0.27, 0.04, (x, 0.82, -0.07), 'Metal', seg=18, rot=ALONG_Z)
        p.cyl(0.23, 0.23, 0.05, (x, 0.82, -0.06), 'Screen', seg=18, rot=ALONG_Z)
        for a in (0.4, 0.4 + math.pi / 2):
            p.box((0.42, 0.04, 0.03), (x, 0.82, -0.03), 'Metal', rot=(0, a, 0))
    slope = math.atan2(0.48, W / 2)
    for side in (-1, 1):
        for z in (cz - 0.75, cz + 0.35):
            xx = side * 0.95
            yy = H + 0.48 * (1 - 0.95 / (W / 2)) + 0.13
            p.box((0.95, 0.04, 0.85), (xx, yy, z), 'Panel', rot=(0, side * slope, 0))
    p.box((0.9, 0.5, 0.05), (0, 1.75, -0.07), 'Label', bevel=0.02)
    p.sphere(0.13, (0, 1.76, -0.03), 'Egg', seg=12, scale=(0.8, 1, 0.3))
    for x in (-2.42, 2.42):
        silo(p, x, -1.3, 0.4, 3.0, 'MetalLight', 'Label')
    p.done()

    # ---- cow barns
    r = asset('barn_1')  # open lean-to shed with a milking station
    p = Part('Barn1Mesh', r)
    p.box((1.7, 0.95, 0.08), (0, 0.475, -1.2), 'Wood')
    for x in (-0.85, 0.85):
        p.box((0.08, 0.95, 1.1), (x, 0.475, -0.65), 'Wood')
        p.box((0.1, 1.24, 0.1), (x, 0.62, -0.1), 'WoodDark')
    for y in (0.3, 0.62):
        p.box((1.72, 0.025, 0.02), (0, y, -1.15), 'WoodDark')
    p.box((2.0, 0.07, 1.42), (0, 1.12, -0.62), 'RoofGreen', rot=(-0.27, 0, 0))
    p.cyl(0.3, 0.3, 0.6, (-0.45, 0.3, -0.75), 'Hay', seg=14, rot=ALONG_X)
    p.box((0.7, 0.26, 0.3), (0.45, 0.13, -0.95), 'WoodDark')
    p.box((0.62, 0.02, 0.22), (0.45, 0.25, -0.95), 'Water')
    p.box((0.56, 0.5, 0.36), (0, 0.25, -0.26), 'CrateBlue', bevel=0.03)
    hatch(p, 0.32, 0.36, 0.26)
    p.done()

    r = asset('barn_2')  # wooden stable
    p = Part('Barn2Mesh', r)
    cz = -0.08 - 0.72
    p.box((2.3, 1.05, 1.44), (0, 0.6, cz), 'Wood', bevel=0.02)
    p.box((2.36, 0.12, 1.5), (0, 0.06, cz), 'WoodDark')
    for x in (-1.15, 1.15):
        p.box((0.09, 1.05, 0.09), (x, 0.6, -0.08), 'White')
    p.prism(2.6, 1.85, 0.66, (0, 1.12, cz), 'RoofGreen')
    p.box((2.66, 0.08, 0.14), (0, 1.78, cz), 'RoofGreenDark', bevel=0.02)
    for x in (-0.74, 0.74):
        x_door(p, x, 0.5, 0.5, 0.78, 'Wood')
    doorway(p, 0.56, 0.72)
    p.box((0.9, 0.24, 0.05), (0, 1.35, -0.02), 'White', bevel=0.02)
    p.done()

    r = asset('barn_3')  # classic barn with a green gambrel roof
    p = Part('Barn3Mesh', r)
    W, D, H = 2.8, 1.75, 1.25
    cz = house(p, W, D, H, gambrel_top(W, H, 0.58, 0.42), 'WoodDark', 'RoofGreen')
    p.box((W + 0.06, 0.14, D + 0.06), (0, 0.07, cz), 'Stone')
    for x in (-W / 2, W / 2):
        p.box((0.08, H, 0.08), (x, H / 2, -0.08), 'White')
    sliding_doorway(p, 0.84, 0.95, 'WoodDark')
    p.box((0.68, 0.56, 0.04), (0, 1.72, -0.07), 'White')
    p.box((0.58, 0.46, 0.05), (0, 1.72, -0.05), 'Hatch')
    p.box((0.5, 0.18, 0.06), (0, 1.57, -0.04), 'Hay')
    for x in (-1.41, 1.41):
        p.box((0.05, 0.34, 0.42), (x, 0.8, cz), 'Glass')
    p.done()

    r = asset('barn_4')  # barn with a silo
    p = Part('Barn4Mesh', r)
    W, D, H = 2.9, 2.1, 1.35
    cz = house(p, W, D, H, gambrel_top(W, H, 0.62, 0.46), 'WoodDark', 'RoofGreen')
    p.box((W + 0.06, 0.16, D + 0.06), (0, 0.08, cz), 'Stone')
    for x in (-W / 2, W / 2):
        p.box((0.08, H, 0.08), (x, H / 2, -0.08), 'White')
    sliding_doorway(p, 0.9, 1.05, 'WoodDark')
    p.box((0.72, 0.58, 0.04), (0, 1.88, -0.07), 'White')
    p.box((0.62, 0.48, 0.05), (0, 1.88, -0.05), 'Hatch')
    p.box((0.54, 0.2, 0.06), (0, 1.73, -0.04), 'Hay')
    for x in (-1.2, 1.2):
        window(p, x, 0.75, -0.06, 0.3, 0.3)
    silo(p, 1.92, -1.1, 0.42, 2.6, 'Hub', 'RoofGreen')
    p.cyl(0.06, 0.06, 0.55, (1.45, 2.0, -1.1), 'Metal', seg=8, rot=ALONG_X)
    p.done()

    r = asset('barn_5')  # modern dairy: cow-patterned shed, milk tank, silo
    p = Part('Barn5Mesh', r)
    W, D, H = 3.6, 2.35, 1.5
    cz = house(p, W, D, H, [(0, H + 0.46)], 'MetalLight', 'Hub', over=0.18, t=0.1)
    p.box((W + 0.08, 0.16, D + 0.08), (0, 0.08, cz), 'Stone')
    p.box((W + 0.02, 0.15, 0.03), (0, 1.28, -0.065), 'Label')
    for x, y, w, h in ((-1.45, 0.75, 0.42, 0.3), (-1.15, 1.02, 0.26, 0.2), (1.35, 0.55, 0.46, 0.34), (1.5, 0.98, 0.3, 0.22)):
        p.box((w, h, 0.03), (x, y, -0.065), 'Black', bevel=0.01)
    roller_doorway(p, 1.16, 1.12, 0.7)
    p.box((0.9, 0.46, 0.05), (0, 1.72, -0.07), 'Label', bevel=0.02)
    p.cyl(0.11, 0.11, 0.06, (0, 1.72, -0.04), 'White', seg=12, rot=ALONG_Z)
    p.cyl(0.4, 0.4, 1.5, (2.25, 0.7, -1.1), 'Hub', seg=18, rot=ALONG_Z)
    for z in (-1.85, -0.35):
        p.sphere(0.4, (2.25, 0.7, z), 'Hub', seg=16, scale=(1, 1, 0.35))
    for z in (-1.6, -0.6):
        p.box((0.5, 0.32, 0.08), (2.25, 0.16, z), 'Metal')
    p.cyl(0.06, 0.06, 0.4, (2.25, 1.15, -1.1), 'Metal', seg=8)
    silo(p, -2.22, -1.2, 0.38, 2.8, 'MetalLight', 'Label')
    p.done()

    # ---- conveyor belt, 1 long along +z from the door; the game stretches it (scale z)
    r = asset('conveyor')
    p = Part('ConveyorMesh', r)
    p.box((0.4, 0.05, 1.0), (0, 0.29, 0.5), 'Belt')
    for x in (-0.23, 0.23):
        p.box((0.05, 0.1, 1.0), (x, 0.3, 0.5), 'Metal')
        for z in (0.15, 0.85):
            p.box((0.05, 0.26, 0.05), (x, 0.13, z), 'Metal')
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
build_stalls()
build_buildings()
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
spacing = {'hall': 9, 'stall_1': 3, 'stall_2': 3, 'stall_3': 3.4, 'stall_4': 3.4, 'stall_5': 3.6, 'stall_6': 3.6, 'stall_7': 3.8, 'stall_8': 4.4, 'truck': 4, 'hen_house': 2.5, 'cow': 2.5, 'tree': 3,
           'coop_1': 2.5, 'coop_2': 3, 'coop_3': 3.6, 'coop_4': 5, 'coop_5': 6.2,
           'barn_1': 2.5, 'barn_2': 3, 'barn_3': 3.6, 'barn_4': 5, 'barn_5': 6}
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
