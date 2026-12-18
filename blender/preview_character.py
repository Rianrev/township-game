"""Preview of the new (v2) Panen Jaya character. Does NOT touch the game assets.

Run:  python3 blender/preview_character.py <repo_root> <out.glb>
  (or blender -b -P blender/preview_character.py -- <repo_root> <out.glb>)

Reuses the helpers of build_assets.py (everything before the animals section, without
running its build), then builds one 'person' asset with every optional part:
  Cap, Fringe, LongHair (ponytail), TwinTails, Jacket, Turtleneck, Apron
so a viewer can show the variants the same way the game does (visibility + recolour by
material name: Skin, Shirt, Pants, Hair, Cap, Apron, Jacket).
Same 11 bones and Idle / Walk / CarryIdle / CarryWalk clips as the current model.
"""
import math
import os
import sys

import bpy  # noqa: F401  (must come before bmesh)
import bmesh
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
ROOT = os.path.abspath(args[0] if args else os.path.join(os.path.dirname(__file__), '..'))
OUT = os.path.abspath(args[1] if len(args) > 1 else os.path.join(ROOT, 'person_v2.glb'))

src = open(os.path.join(ROOT, 'blender', 'build_assets.py')).read()
src = src[:src.index('# ---------------------------------------------------------------- animals')]
sys.argv = [sys.argv[0], ROOT]
exec(compile(src, 'build_assets.py', 'exec'))  # helpers: Part, mat_index, shell_from, build_person_actions, ...

COLORS.update({
    'Iris': '5a3a24', 'Lash': '2a1a12', 'Lip': 'c9636a', 'Jacket': '3f8f6b', 'Teeth': 'fbf6ee',
    'Brow': '3a2416', 'Shirt': 'f2efe6', 'Shoe': 'f4f4f4', 'Sole': 'd8d2c8', 'ShoeTrim': 'e8573f',
    'Pupil': '15100c', 'HairTie': 'e8573f',
})

# ---------------------------------------------------------------- proportions
# About 1.66 tall to the top of the hair; the head is about a quarter of that.
SHOULDER, ELBOW, WRIST = (0.19, 1.175, -0.005), (0.228, 0.94, -0.015), (0.25, 0.725, 0.0)
HIP, KNEE, ANKLE = (0.088, 0.81, 0), (0.092, 0.46, 0.0), (0.092, 0.11, -0.01)

BONES = []
for _s, _x in (('L', 1), ('R', -1)):
    BONES += [('UpperArm.' + _s, mirror(SHOULDER, _x), mirror(ELBOW, _x), 'Spine'),
              ('LowerArm.' + _s, mirror(ELBOW, _x), mirror(WRIST, _x), 'UpperArm.' + _s),
              ('UpperLeg.' + _s, mirror(HIP, _x), mirror(KNEE, _x), 'Hips'),
              ('LowerLeg.' + _s, mirror(KNEE, _x), mirror(ANKLE, _x), 'UpperLeg.' + _s)]
BONES = [('Hips', (0, 0.81, 0), (0, 0.95, 0), None),
         ('Spine', (0, 0.95, 0), (0, 1.24, 0), 'Hips'),
         ('Head', (0, 1.24, 0), (0, 1.7, 0), 'Spine')] + BONES

TORSO = [((0, 0.83, 0), (0.152, 0.118)), ((0, 0.93, 0.0), (0.14, 0.106)), ((0, 1.04, 0.012), (0.154, 0.116)),
         ((0, 1.125, 0.008), (0.172, 0.12)), ((0, 1.19, -0.004), (0.162, 0.1)), ((0, 1.24, 0), (0.056, 0.054)),
         ((0, 1.32, 0.005), (0.05, 0.05))]
WAIST_Y, COLLAR_Y, HEM_Y = 0.89, 1.225, 0.85
SUBSURF = int(os.environ.get('SUBSURF', '1'))
DECIMATE = float(os.environ.get('DECIMATE', '1'))

HEADK = float(os.environ.get('HEADK', '1'))  # 1 = variant A, about 1.3 = variant B (bigger head)
HEAD_R = tuple(r * HEADK for r in (0.168, 0.21, 0.182))
HEAD_C = Vector((0, 1.475 + (HEAD_R[1] - 0.21) * 0.85, 0.012))
F = HEAD_R[0] / 0.148  # face features were laid out on a 0.148-wide head at y 1.465


def hs(x, y, out=0.0):
    return head_surf(x * F, HEAD_C.y + (y - 1.465) * F, out * F)


def sc(*v):
    return tuple(a * F for a in v)


def head_pt(u, v, w):
    """Unit-sphere point (u left, v up, w forward) -> game point on the head surface."""
    rx, ry, rz = HEAD_R
    x, y, z = u * rx, v * ry, w * rz
    if v < 0:  # jaw tapers to a soft chin
        t = (-v) ** 1.5
        x *= 1 - 0.34 * t
        if w < 0:
            z *= 1 - 0.35 * t
        else:
            z *= 1 - 0.1 * t
    else:
        x *= 1 + 0.03 * v
    if w < 0:
        z *= 1.08  # rounder back of the skull
    if w > 0.55 and abs(v) < 0.6:  # a slightly flatter face
        z *= 1 - 0.05 * (w - 0.55) / 0.45
    return HEAD_C + Vector((x, y, z))


def on_head(u, v, w, s=1.0):
    n = Vector((u, v, w)).normalized()
    return HEAD_C + (head_pt(*n) - HEAD_C) * s


def unit_mesh(part, fn, mat, seg=24, keep=None):
    """UV sphere whose unit points are mapped through fn(u, v, w) -> game point.
    keep(x, y, z) (x left, y forward, z up) trims it; the border is snapped onto the keep line
    by sliding the outside vertices up towards the top, so the edge follows the line smoothly."""
    res = bmesh.ops.create_uvsphere(part.bm, u_segments=seg, v_segments=max(8, int(seg * 0.65)), radius=1.0)
    verts = res['verts']
    if keep is not None:
        ok = lambda c: keep(c.x, -c.y, c.z)
        inside = {v: ok(v.co) for v in verts}
        faces = {f for v in verts for f in v.link_faces}
        drop = [f for f in faces if not any(inside[v] for v in f.verts)]
        bmesh.ops.delete(part.bm, geom=drop, context='FACES_ONLY')
        loose = [v for v in verts if v.is_valid and not v.link_faces]
        bmesh.ops.delete(part.bm, geom=loose, context='VERTS')
        verts = [v for v in verts if v.is_valid]
        pole = Vector((0, 0, 1))
        for v in verts:
            if inside[v]:
                continue
            p0 = v.co.normalized()
            lo, hi = 0.0, 1.0
            for _ in range(14):
                t = (lo + hi) / 2
                if ok(p0.lerp(pole, t).normalized()):
                    hi = t
                else:
                    lo = t
            v.co = p0.lerp(pole, hi).normalized()
    for v in verts:
        u, w, up = v.co.x, -v.co.y, v.co.z
        v.co = g2b(*fn(u, up, w))
    return part._finish(verts, mat)


def strand(part, pts, radii, mat, flat=0.6, center=None, seg=8):
    """Chain of flattened tapered capsules through game points (a lock of hair, a tail)."""
    center = HEAD_C if center is None else Vector(center)
    for (a, b), (ra, rb) in zip(zip(pts, pts[1:]), zip(radii, radii[1:])):
        a, b = Vector(a), Vector(b)
        d = b - a
        L = d.length
        zax = d / L
        out = ((a + b) / 2 - center)
        out = (out - zax * out.dot(zax))
        out = out.normalized() if out.length > 1e-6 else Vector((0, 0, 1))
        xax = out.cross(zax).normalized()
        res = bmesh.ops.create_uvsphere(part.bm, u_segments=seg, v_segments=max(6, seg // 2 + 2), radius=1.0)
        verts = res['verts']
        for v in verts:
            top = v.co.z > 1e-6
            r = rb if top else ra
            lx, ly, lz = v.co.x * r, v.co.y * r * flat, v.co.z * r + (L / 2 if top else -L / 2)
            g = (a + b) / 2 + xax * lx + out * ly + zax * lz
            v.co = g2b(*g)
        part._finish(verts, mat)


def lock(part, u0, v0, w0, u1, v1, w1, r=0.04, s=(1.1, 1.13, 1.06), mat='Hair', flat=0.55, bend=0.0):
    """A hair lock from one head direction to another, arching off the scalp."""
    um, vm, wm = (u0 + u1) / 2 + bend, (v0 + v1) / 2, (w0 + w1) / 2
    pts = [on_head(u0, v0, w0, s[0]), on_head(um, vm, wm, s[1]), on_head(u1, v1, w1, s[2])]
    strand(part, pts, (r, r * 0.85, r * 0.22), mat, flat=flat)


def auto_weights(obj, only=None):
    """Like build_assets.auto_weights, but the chest and belly follow only the spine/hips,
    so raising the arms does not drag the front of the shirt or jacket sideways."""
    segs = [(n, Vector(h), Vector(t)) for n, h, t, _ in BONES if only is None or n in only]
    groups = {n: obj.vertex_groups.new(name=n) for n, _, _ in segs}
    core = {'Spine', 'Hips', 'Head'}
    for v in obj.data.vertices:
        p = Vector((v.co.x, v.co.z, -v.co.y))
        cand = segs
        if HIP[1] + 0.02 < p.y < SHOULDER[1] - 0.04 and abs(p.x) < torso_rx(p.y) + 0.01:
            cand = [x for x in segs if x[0] in core]
        elif p.y > HIP[1] + 0.02:  # the shirt never follows the thighs
            cand = [x for x in segs if not x[0].startswith(('UpperLeg', 'LowerLeg'))]
        d = sorted((seg_dist(p, h, t), n) for n, h, t in cand)
        picks = [d[0]] + [x for x in d[1:2] if x[0] < d[0][0] + 0.04]
        ws = [(1.0 / (x[0] + 0.004) ** 4, x[1]) for x in picks]
        tot = sum(w for w, _ in ws)
        for w, n in ws:
            groups[n].add([v.index], w / tot, 'REPLACE')


# ---------------------------------------------------------------- face placement
def build_head_bvh():
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1.0)
    for v in bm.verts:
        v.co = head_pt(v.co.x, v.co.z, -v.co.y)
    bm.normal_update()
    return BVHTree.FromBMesh(bm)


HEAD_BVH = None


def head_surf(x, y, out=0.0):
    """Front surface point of the head at game (x, y), pushed `out` along the normal,
    and the euler that turns a feature's forward axis to that normal."""
    loc, n, _, _ = HEAD_BVH.ray_cast(Vector((x, y, 1.0)), Vector((0, 0, -1)))
    n = n.normalized()
    if n.z < 0:
        n = -n
    p = loc + n * out
    return (p.x, p.y, p.z), (-math.asin(max(-1, min(1, n.y))), 0, math.atan2(n.x, n.z))


# ---------------------------------------------------------------- body
def build_body_mesh_v2():
    nodes = list(TORSO)
    edges = [(i, i + 1) for i in range(len(nodes) - 1)]
    for x in (1, -1):
        i = len(nodes)
        nodes += [(mirror(SHOULDER, x), (0.064, 0.064)), (mirror(ELBOW, x), (0.05, 0.05)),
                  (mirror(WRIST, x), (0.038, 0.036))]
        edges += [(4, i), (i, i + 1), (i + 1, i + 2)]
        j = len(nodes)
        nodes += [(mirror(HIP, x), (0.094, 0.098)), (mirror(KNEE, x), (0.07, 0.072)),
                  (mirror(ANKLE, x), (0.05, 0.052))]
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
    sub.levels = SUBSURF
    bpy.context.view_layer.objects.active = obj
    for m in ('Skin', 'Subsurf'):
        bpy.ops.object.modifier_apply(modifier=m)
    if DECIMATE < 1:
        dec = obj.modifiers.new('Decimate', 'DECIMATE')
        dec.ratio = DECIMATE
        bpy.ops.object.modifier_apply(modifier='Decimate')

    arm_a, arm_b, arm_c = Vector(SHOULDER), Vector(ELBOW), Vector(WRIST)
    up_dir = (arm_b - arm_a).normalized()
    lo_dir = (arm_c - arm_b).normalized()
    sleeve = {x: Vector(mirror(arm_a.lerp(arm_b, 0.55), x)) for x in (1, -1)}
    sleeve_no = {x: Vector((up_dir.x * x, up_dir.y, up_dir.z)) for x in (1, -1)}
    cuff = {x: Vector(mirror(arm_b.lerp(arm_c, 0.86), x)) for x in (1, -1)}
    cuff_no = {x: Vector((lo_dir.x * x, lo_dir.y, lo_dir.z)) for x in (1, -1)}
    planes = [(Vector((0, WAIST_Y, 0)), Vector((0, 1, 0))), (Vector((0, COLLAR_Y, 0)), Vector((0, 1, 0))),
              (Vector((0, HEM_Y, 0)), Vector((0, 1, 0)))]
    planes += [(sleeve[x], sleeve_no[x]) for x in (1, -1)] + [(cuff[x], cuff_no[x]) for x in (1, -1)]
    bm = bmesh.new()
    bm.from_mesh(me)
    for co, no in planes:
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-5,
                               plane_co=g2b(*co), plane_no=g2b(*no))
    bm.to_mesh(me)
    bm.free()

    def side(p, pts, nos):
        x = 1 if p.x > 0 else -1
        return (p - pts[x]).dot(nos[x])

    for n in ('Skin', 'Shirt', 'Pants'):
        mat_index(obj, n)
    order = {m.name: i for i, m in enumerate(obj.data.materials)}
    for f in obj.data.polygons:
        c = f.center
        p = Vector((c.x, c.z, -c.y))
        if p.y > 0.84 and abs(p.x) <= torso_rx(p.y) + 0.01:
            m = 'Pants' if p.y < WAIST_Y else 'Shirt' if p.y < COLLAR_Y else 'Skin'
        else:
            b = dominant_bone(p)
            if b.startswith(('UpperLeg', 'LowerLeg', 'Hips')):
                m = 'Pants' if p.y < WAIST_Y else 'Shirt'
            elif (b == 'Spine' and p.y < COLLAR_Y) or (b.startswith('UpperArm') and side(p, sleeve, sleeve_no) < 0):
                m = 'Shirt'
            else:
                m = 'Skin'
        f.material_index = order[m]
    body_info = dict(cuff=cuff, cuff_no=cuff_no)
    return obj, body_info


def build_person_v2():
    global HEAD_BVH
    HEAD_BVH = build_head_bvh()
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

    body, info = build_body_mesh_v2()

    # ---- hands (simple fingers) and sneakers
    bits = Part('PersonBits', sharp=70)
    for s, x in (('L', 1), ('R', -1)):
        bits.bone('LowerArm.' + s)
        wx = WRIST[0] * x
        bits.sphere(1.0, (wx + 0.004 * x, 0.672, 0.004), 'Skin', seg=10, scale=(0.027, 0.058, 0.047))  # palm
        for k, zf in enumerate((0.03, 0.011, -0.008, -0.026)):
            L = (0.052, 0.06, 0.056, 0.046)[k]
            strand(bits, [(wx, 0.64, zf + 0.002), (wx - 0.007 * x, 0.64 - L * 0.6, zf + 0.003),
                          (wx - 0.017 * x, 0.64 - L, zf + 0.002)], (0.0135, 0.0125, 0.0105), 'Skin',
                   flat=0.9, center=(wx + 0.1 * x, 0.6, zf), seg=6)
        strand(bits, [(wx - 0.01 * x, 0.69, 0.03), (wx - 0.022 * x, 0.66, 0.05), (wx - 0.027 * x, 0.635, 0.058)],
               (0.015, 0.013, 0.011), 'Skin', flat=0.9, center=(wx, 0.6, 0.0), seg=6)
        bits.bone('LowerLeg.' + s)
        ax = ANKLE[0] * x
        bits.sphere(1.0, (ax, 0.066, 0.034), 'Shoe', seg=14, scale=(0.066, 0.064, 0.135), cut=-0.45)
        bits.sphere(1.0, (ax, 0.032, 0.036), 'Sole', seg=14, scale=(0.07, 0.028, 0.14))
        bits.sphere(1.0, (ax, 0.068, 0.034), 'ShoeTrim', seg=12, scale=(0.0675, 0.013, 0.1325))
        bits.cyl(0.058, 0.056, 0.04, (ax, 0.128, -0.008), 'Pants', seg=16)  # trouser cuff
    bobj = bits.done()

    # ---- head and face
    h = Part('PersonHead', sharp=75).bone('Head')
    unit_mesh(h, head_pt, 'Skin', seg=26)
    for x in (-1, 1):
        h.sphere(1.0, (HEAD_R[0] * 0.98 * x, HEAD_C.y - 0.015, -0.012), 'Skin', seg=10, scale=sc(0.018, 0.042, 0.03))  # ear
        h.sphere(1.0, (HEAD_R[0] * 1.02 * x, HEAD_C.y - 0.015, -0.01), 'Skin', seg=8, scale=sc(0.008, 0.03, 0.02))
        ex, ey = 0.06 * x, 1.452
        pos, rot = hs(ex, ey, -0.006)
        h.sphere(1.0, pos, 'EyeWhite', seg=14, scale=sc(0.034, 0.03, 0.012), rot=rot)
        pos, rot = hs(ex + 0.002 * x, ey - 0.001, 0.0045)
        h.sphere(1.0, pos, 'Iris', seg=12, scale=sc(0.0215, 0.025, 0.006), rot=rot)
        pos, rot = hs(ex + 0.002 * x, ey - 0.001, 0.0085)
        h.sphere(1.0, pos, 'Pupil', seg=8, scale=sc(0.011, 0.013, 0.004), rot=rot)
        pos, rot = hs(ex + 0.010 * x, ey + 0.009, 0.0115)
        h.sphere(1.0, pos, 'EyeWhite', seg=6, scale=sc(0.0065, 0.0065, 0.003), rot=rot)  # sparkle
        # upper lid + lashes: a dark band over the top of the eye, flicking out at the corner
        pos, rot = hs(ex, ey + 0.004, -0.003)
        h.sphere(1.0, pos, 'Lash', seg=14, scale=sc(0.038, 0.031, 0.016), rot=rot,
                 keep=lambda a, b, c: c > 0.45)
        a, _ = hs(ex + 0.03 * x, ey + 0.012, 0.004)
        b, _ = hs(ex + 0.043 * x, ey + 0.02, 0.004)
        h.between(a, b, 0.0055 * F, 'Lash', seg=6, r2=0.002 * F)
        # thick, slightly arched brow
        p0, _ = hs(0.024 * x, 1.506, 0.004)
        p1, _ = hs(0.062 * x, 1.52, 0.006)
        p2, _ = hs(0.098 * x, 1.508, 0.004)
        h.between(p0, p1, 0.012 * F, 'Hair', seg=6, r2=0.011 * F)
        h.between(p1, p2, 0.011 * F, 'Hair', seg=6, r2=0.006 * F)
        pos, rot = hs(0.092 * x, 1.4, -0.006)
        h.sphere(1.0, pos, 'Cheek', seg=8, scale=sc(0.026, 0.015, 0.006), rot=rot)
    # nose: bridge + rounded tip
    a, _ = hs(0, 1.45, -0.004)
    b, _ = hs(0, 1.402, 0.006)
    h.between(a, b, 0.009 * F, 'Skin', seg=8, r2=0.012 * F)
    pos, rot = hs(0, 1.398, 0.006)
    h.sphere(1.0, pos, 'Skin', seg=8, scale=sc(0.02, 0.013, 0.014), rot=rot)
    # smiling mouth: dark opening, teeth, lower lip
    pos, rot = hs(0, 1.352, -0.004)
    h.sphere(1.0, pos, 'Mouth', seg=12, scale=sc(0.034, 0.016, 0.008), rot=rot, keep=lambda a, b, c: c < 0.3)
    pos, rot = hs(0, 1.354, -0.0005)
    h.sphere(1.0, pos, 'Teeth', seg=10, scale=sc(0.026, 0.006, 0.006), rot=rot, keep=lambda a, b, c: c < 0.2)
    pos, rot = hs(0, 1.333, -0.001)
    h.sphere(1.0, pos, 'Lip', seg=10, scale=sc(0.024, 0.008, 0.007), rot=rot)
    for x in (-1, 1):
        pos, rot = hs(0.036 * x, 1.357, -0.001)
        h.sphere(1.0, pos, 'Lip', seg=6, scale=sc(0.006, 0.005, 0.004), rot=rot)

    # ---- base hair: a thick cap with a soft hairline, plus sideburns and nape locks
    def hairline(u, w, v):  # keep() axes: x left, y forward, z up
        if w > 0.38:  # forehead and temples
            return v > 0.38 + 0.25 * w - 0.3 * abs(u)
        if w > 0.02:  # short sideburns in front of the ears
            return v > -0.1 + 0.55 * (w - 0.02)
        if w > -0.3:  # around the top of the ears
            return v > 0.12
        return v > -0.55
    unit_mesh(h, lambda u, v, w: on_head(u, v, w, 1.085), 'Hair', seg=24, keep=hairline)
    for x in (-1, 1):
        lock(h, 0.55 * x, 0.2, -0.75, 0.45 * x, -0.55, -0.75, r=0.04, s=(1.07, 1.09, 1.03))  # nape
    lock(h, 0.0, 0.2, -0.95, 0.0, -0.55, -0.85, r=0.045, s=(1.07, 1.1, 1.03))
    hobj = h.done()

    # ---- fringe: chunky locks swept to one side (hidden under a cap)
    fr = Part('Fringe', sharp=70).bone('Head')
    for i, (u0, u1) in enumerate(((-0.55, -0.62), (-0.2, -0.18), (0.15, 0.3), (0.45, 0.72))):
        lock(fr, u0 * 0.5 + 0.1, 0.97, 0.05, u1, 0.5 + 0.06 * abs(u1), 0.88, r=0.075 - 0.006 * abs(i - 1.5),
             s=(1.04, 1.12, 1.08), bend=0.1, flat=0.32)
    lock(fr, 0.15, 0.9, -0.45, -0.05, 0.92, 0.3, r=0.08, s=(1.03, 1.12, 1.1), flat=0.3)  # top volume
    fobj = fr.done()

    # ---- ponytail (game: LongHair)
    lh = Part('LongHair', sharp=60).bone('Head')
    tie = on_head(0, 0.55, -0.85, 1.12)
    lh.sphere(1.0, (tie.x, tie.y, tie.z), 'HairTie', seg=14, scale=(0.032, 0.032, 0.02), rot=(0.9, 0, 0))
    strand(lh, [tie + Vector((0, 0.01, -0.01)), tie + Vector((0, -0.02, -0.07)), tie + Vector((0, -0.12, -0.11)),
                tie + Vector((0, -0.26, -0.09)), tie + Vector((0, -0.36, -0.03))],
           (0.04, 0.062, 0.06, 0.045, 0.012), 'Hair', flat=0.75, center=tie + Vector((0, -0.1, 0.2)), seg=10)
    for x in (-1, 1):  # long locks framing the face
        lock(lh, 0.62 * x, 0.6, 0.55, 0.9 * x, -0.45, 0.42, r=0.04, s=(1.1, 1.13, 1.1))
    llobj = lh.done()

    # ---- twin tails
    tt = Part('TwinTails', sharp=60).bone('Head')
    for x in (-1, 1):
        t0 = on_head(0.8 * x, 0.3, -0.5, 1.09)
        tt.sphere(1.0, (t0.x, t0.y, t0.z), 'HairTie', seg=12, scale=(0.022, 0.034, 0.034))
        strand(tt, [t0, t0 + Vector((0.035 * x, -0.04, -0.03)), t0 + Vector((0.055 * x, -0.14, -0.035)),
                    t0 + Vector((0.045 * x, -0.27, -0.015)), t0 + Vector((0.02 * x, -0.36, 0.01))],
               (0.035, 0.058, 0.058, 0.042, 0.012), 'Hair', flat=0.8, center=t0 + Vector((-0.2 * x, 0, 0.05)), seg=10)
    ttobj = tt.done()

    # ---- baseball cap
    cap = Part('Cap', sharp=60).bone('Head')
    unit_mesh(cap, lambda u, v, w: on_head(u, v, w, 1.1), 'Cap', seg=24,
              keep=lambda u, w, v: v > 0.34 - 0.14 * w)
    brim = on_head(0, 0.32, 1.0, 1.1)
    cap.sphere(1.0, (0, brim.y - 0.005, brim.z + 0.07 * HEADK), 'Cap', seg=20, scale=(0.15 * HEADK, 0.016, 0.12 * HEADK),
               rot=(0.2, 0, 0))
    top = on_head(0, 1, 0, 1.1)
    cap.sphere(1.0, (top.x, top.y, top.z), 'Cap', seg=10, scale=(0.018, 0.009, 0.018))
    cobj = cap.done()

    # ---- turtleneck collar (sweater) and a plain T-shirt collar
    tn = Part('Turtleneck', sharp=60).bone('Spine')
    tn.cyl(0.066, 0.06, 0.07, (0, 1.262, 0.004), 'Shirt', seg=20)
    tn.cyl(0.072, 0.068, 0.03, (0, 1.24, 0.004), 'Shirt', seg=20)
    tnobj = tn.done()
    bits2 = Part('Collar', sharp=60).bone('Spine')
    bits2.cyl(0.07, 0.064, 0.02, (0, COLLAR_Y + 0.004, 0.0), 'Shirt', seg=20, caps=False)
    colobj = bits2.done()

    # ---- jacket: a layer of the body (open at the front) with collar, cuffs and pockets
    cuff, cuff_no = info['cuff'], info['cuff_no']

    def jacket_pick(p):
        if p.y < HEM_Y or p.y > COLLAR_Y + 0.01:
            return False
        b = dominant_bone(p)
        if b.startswith('LowerArm'):
            x = 1 if p.x > 0 else -1
            return (p - cuff[x]).dot(cuff_no[x]) < 0
        if p.z > 0 and abs(p.x) < 0.075 * max(0.0, (p.y - 1.08) / 0.15):
            return False
        return True
    jobj = shell_from(body, 'Jacket', 'Jacket', jacket_pick, offset=0.014)
    jk = Part('JacketBits', sharp=60).bone('Spine')
    # stand-up collar around the back of the neck, folding out at the front
    jk.cyl(0.09, 0.084, 0.05, (0, 1.245, -0.006), 'Jacket', seg=24, caps=False, depth=0.95,
           keep=lambda a, b, c: b < 0.35)
    jk.box((0.008, 0.24, 0.006), (0, 0.97, 0.112), 'Metal', bevel=0.002, rot=(0.0, 0, 0))  # zip
    jkobj = jk.done()
    cuffs = Part('JacketCuffs', sharp=60)
    for s, x in (('L', 1), ('R', -1)):
        cuffs.bone('LowerArm.' + s)
        c = cuff[x]
        cuffs.cyl(0.05, 0.047, 0.032, (c.x, c.y + 0.012, c.z), 'Jacket', seg=14, caps=False)
    cuobj = cuffs.done()

    # ---- apron (workers)
    def apron_pick(p):
        if p.z < 0.03:
            return False
        return WAIST_Y <= p.y <= 1.17 and abs(p.x) < 0.125 - 0.25 * max(0.0, p.y - 1.06)
    aobj = shell_from(body, 'Apron', 'Apron', apron_pick, offset=0.009)
    skirt = Part('ApronSkirt', sharp=70).bone('Hips')
    skirt.cyl(0.185, 0.165, 0.3, (0, 0.745, 0.012), 'Apron', seg=36, caps=False, depth=0.8,
              keep=lambda x, y, z: y > 0.2 and abs(x) < 0.9)
    skirt.cyl(0.158, 0.158, 0.025, (0, WAIST_Y, 0.006), 'ApronShade', seg=36, caps=False, depth=0.72)
    sobj = skirt.done()

    attach(body)
    attach(aobj)
    attach(jobj)
    for o in (bobj, hobj, fobj, llobj, ttobj, cobj, tnobj, colobj, jkobj, cuobj, sobj):
        attach(o, weights=False)

    def join(objs, name):
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.join()
        objs[0].name = name
        objs[0].data.name = name
        return objs[0]
    join([aobj, sobj], 'Apron')
    join([jobj, jkobj, cuobj], 'Jacket')

    build_person_actions(rig)
    return root


root = build_person_v2()
tris = 0
for o in scene.objects:
    if o.type == 'MESH':
        n = sum(len(p.vertices) - 2 for p in o.data.polygons)
        tris += n
        print(f'{o.name:12s} {n:6d} tris')
print('total tris', tris)

bpy.ops.object.select_all(action='DESELECT')
for o in scene.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', use_selection=True, export_apply=True,
    export_yup=True, export_cameras=False, export_lights=False,
    export_animations=True, export_animation_mode='ACTIONS', export_skins=True, export_def_bones=False,
    export_force_sampling=True, export_frame_range=False,
)
print('exported', OUT, os.path.getsize(OUT))
