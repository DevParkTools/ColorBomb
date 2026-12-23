import bpy, bmesh, math, random, base64, json, sys, struct
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

random.seed(7)

class Model:
    def __init__(self):
        self.parts = []

    def add(self, bm, color, mask=0, smooth=False, part=0, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0)):
        M = Matrix.Translation(loc) @ Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X') @ Matrix.Diagonal((*scale, 1))
        bm.transform(M)
        bm.normal_update()
        self.parts.append((bm, color, mask, smooth, part))
        return bm

def box(sx, sy, sz, bevel=0.0, seg=1):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=seg, affect='EDGES', profile=0.6)
    return bm

def cyl(r1, r2, h, n=16, bevel=0.0, caps=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, segments=n, radius1=r1, radius2=r2, depth=h)
    if bevel:
        es = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.8]
        bmesh.ops.bevel(bm, geom=es, offset=bevel, segments=1, affect='EDGES')
    return bm

def sphere(r, u=20, v=14):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r)
    return bm

def ico(r, sub=2):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    return bm

def tube(pts, rad, n=6, closed=False):
    bm = bmesh.new()
    pts = [Vector(p) for p in pts]
    rings = []
    up = Vector((0, 0, 1))
    m = len(pts)
    for i, p in enumerate(pts):
        a = pts[(i - 1) % m] if closed or i else p
        b = pts[(i + 1) % m] if closed or i < m - 1 else p
        t = (b - a).normalized()
        s = t.cross(up)
        if s.length < 1e-4:
            s = t.cross(Vector((1, 0, 0)))
        s.normalize()
        w = s.cross(t).normalized()
        r = rad(i / max(1, m - 1)) if callable(rad) else rad
        rings.append([bm.verts.new(p + s * math.cos(k * math.tau / n) * r + w * math.sin(k * math.tau / n) * r) for k in range(n)])
    for i in range(m if closed else m - 1):
        A, B = rings[i], rings[(i + 1) % m]
        for k in range(n):
            bm.faces.new((A[k], B[k], B[(k + 1) % n], A[(k + 1) % n]))
    bm.normal_update()
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def torus(R, r, n=28, k=8):
    return tube([(R * math.cos(i * math.tau / n), R * math.sin(i * math.tau / n), 0) for i in range(n)], r, k, True)

def rock(r, sub=2, rough=0.25):
    bm = ico(r, sub)
    for v in bm.verts:
        v.co *= 1 + random.uniform(-rough, rough)
    return bm

def bake(model, ao=True, dist=0.35, strength=0.6, rays=24):
    verts, polys = [], []
    for bm, *_ in model.parts:
        bm.verts.index_update()
        off = len(verts)
        verts += [v.co.copy() for v in bm.verts]
        polys += [[off + v.index for v in f.verts] for f in bm.faces]
    tree = BVHTree.FromPolygons(verts, polys)
    dirs = []
    for i in range(rays):
        z = 1 - (i + .5) / rays
        a = i * 2.399963
        s = math.sqrt(1 - z * z)
        dirs.append(Vector((s * math.cos(a), s * math.sin(a), z)))
    cache = {}
    def occl(p, n):
        key = (tuple(round(c, 3) for c in p), tuple(round(c, 2) for c in n))
        if key not in cache:
            q = n.to_track_quat('Z', 'Y')
            hit = 0
            for d in dirs:
                w = q @ d
                loc, _, _, dd = tree.ray_cast(p + n * 0.004, w, dist)
                if loc is not None:
                    hit += 1 - dd / dist
            cache[key] = 1 - strength * min(1, hit / rays * 1.8)
        return cache[key]
    out, index, lookup = [], [], {}
    for bm, color, mask, smooth, part in model.parts:
        bm.normal_update()
        for tri in bm.calc_loop_triangles():
            face = tri[0].face
            for loop in tri:
                v = loop.vert
                n = v.normal if smooth else face.normal
                p = v.co
                inner = p.lerp(face.calc_center_median(), 0.04)
                k = occl(inner, n) if ao else 1
                c = color(p) if callable(color) else color
                glow = max(c) > 1.05
                rgb = tuple(min(255, int(x * (1 if glow else k) * 127.5 + .5)) for x in c)
                pos = (p.x, p.z, -p.y)
                nn = (n.x, n.z, -n.y)
                key = (tuple(round(x, 4) for x in pos), tuple(int(round(x * 127)) for x in nn), rgb, mask, part)
                if key not in lookup:
                    lookup[key] = len(out)
                    out.append(key)
                index.append(lookup[key])
    return out, index

def pack(model, **kw):
    out, index = bake(model, **kw)
    nv, ni = len(out), len(index)
    assert nv < 65535
    s = max(max(abs(c) for c in v[0]) for v in out) / 32767
    buf = bytearray(struct.pack('<HHf', nv, ni // 3, s))
    for v in out:
        buf += struct.pack('<3h', *[int(round(c / s)) for c in v[0]])
    for v in out:
        buf += struct.pack('<3b', *v[1])
    for v in out:
        buf += struct.pack('<5B', *v[2], v[3] * 255, v[4])
    if len(buf) & 1:
        buf += b'\0'
    buf += struct.pack('<%dH' % ni, *index)
    return base64.b64encode(bytes(buf)).decode(), nv, ni // 3

W = (.96, .96, .98)
M = {}

def block():
    m = Model()
    m.add(box(.975, .975, .96, .055), W, part=1, loc=(0, 0, -.02))
    for side in range(4):
        a = side * math.pi / 2
        R = Matrix.Rotation(a, 4, 'Z')
        for x in (-.2, .2):
            for hw, hh, y, col, glass in ((.135, .24, -.489, (.92, .92, .95), 0), (.105, .21, -.494, (.5, .55, .7), 1)):
                bm = bmesh.new()
                vs = [bm.verts.new((x + dx, y, dz - .02)) for dx, dz in ((-hw, -hh), (hw, -hh), (hw, hh), (-hw, hh))]
                bm.faces.new(vs)
                bm.transform(R)
                bm.normal_update()
                m.parts.append((bm, col, glass, False, 1))
            sill = box(.31, .045, .055)
            sill.transform(Matrix.Translation((x, -.498, -.285)))
            sill.transform(R)
            sill.normal_update()
            m.parts.append((sill, (1.0, 1.0, 1.0), 0, False, 1))
    for x, y, sx, sy in ((0, -.41, .9, .07), (0, .41, .9, .07), (-.41, 0, .07, .76), (.41, 0, .07, .76)):
        m.add(box(sx, sy, .07), (1.0, 1.0, 1.0), part=1, loc=(x, y, .475))
    m.add(box(.66, .66, .024), (1.04, 1.04, 1.045), part=1, loc=(0, 0, .494))
    m.add(box(.26, .2, .07, .02), (.86, .88, .94), part=1, loc=(.13, .1, .535))
    m.add(box(.965, .965, .9, .09), (1.04, 1.04, 1.045), part=0, loc=(0, 0, -.04))
    m.add(box(.74, .74, .14, .05), (1.045, 1.045, 1.048), part=0, loc=(0, 0, .42))
    return pack(m, dist=.16, strength=.55)

def bomb_shapes():
    res = {}
    def one(name, bm, smooth):
        m = Model()
        m.add(bm, (1, 1, 1), smooth=smooth)
        res['s_' + name] = pack(m, ao=False)
    one('ball', ico(.5, 3), True)
    one('cube', box(.84, .84, .84, .16, 3), True)
    g = ico(.57, 1)
    bmesh.ops.bevel(g, geom=list(g.edges), offset=.035, segments=1, affect='EDGES')
    one('gem', g, False)
    bm = bmesh.new()
    pts = [bm.verts.new(p) for p in ((.66, 0, 0), (-.66, 0, 0), (0, .66, 0), (0, -.66, 0), (0, 0, .66), (0, 0, -.66))]
    for a in (0, 1):
        for b in (2, 3):
            for c in (4, 5):
                bm.faces.new((pts[a], pts[b], pts[c]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=.07, segments=2, affect='EDGES')
    one('diamond', bm, False)
    one('can', cyl(.43, .43, .84, 24, .09), False)
    cap = sphere(.37, 20, 14)
    for v in cap.verts:
        v.co.z += .2 if v.co.z > 0 else -.2
    one('capsule', cap, True)
    d = ico(.6, 1)
    bmesh.ops.bevel(d, geom=list(d.verts), offset=.13, segments=1, affect='VERTICES')
    one('facet', d, False)
    s = ico(.5, 3)
    for v in s.verts:
        v.co *= 1 + .09 * math.sin(v.co.x * 13) * math.sin(v.co.y * 13) * math.sin(v.co.z * 13)
    s.normal_update()
    one('squish', s, True)
    return res

def bombcap():
    m = Model()
    m.add(cyl(.2, .2, .14, 18, .025), (.24, .22, .46), loc=(0, 0, .5))
    m.add(cyl(.14, .14, .13, 18, .02), (.34, .32, .62), loc=(0, 0, .61))
    m.add(torus(.2, .032, 20, 6), (1.5, 1.15, .3), smooth=True, loc=(0, 0, .5))
    pts = [(0, 0, .66), (0, .0, .74), (.04, 0, .79), (.1, 0, .8), (.14, 0, .77)]
    m.add(tube(pts, .032, 7), (.85, .66, .42), smooth=True)
    return pack(m)

def balloon():
    m = Model()
    b = sphere(.56, 24, 18)
    for v in b.verts:
        t = max(0, -v.co.z / .56)
        v.co.x *= 1 - .18 * t * t
        v.co.y *= 1 - .18 * t * t
        v.co.z *= 1.2
    m.add(b, (1, 1, 1), smooth=True)
    body = pack(m, ao=False)
    k = Model()
    k.add(cyl(.13, .03, .16, 10), (1, .82, .3), loc=(0, 0, -.72))
    k.add(torus(.07, .028, 14, 6), (1, .82, .3), smooth=True, loc=(0, 0, -.67))
    k.add(tube([(.07 * math.sin(i * .9), .05 * math.cos(i * .9), -.8 - i * .075) for i in range(14)], .016, 5), (.85, .87, 1), smooth=True)
    k.add(box(.3, .3, .22, .04), (.75, .45, .22), loc=(0, 0, -1.9))
    k.add(torus(.17, .025, 4, 5), (1, .8, .4), loc=(0, 0, -1.79), rot=(0, 0, math.pi / 4))
    return body, pack(k)

def barrel():
    m = Model()
    bm = cyl(.45, .45, 1.15, 20, 0, True)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > .5], cuts=5)
    for v in bm.verts:
        k = 1 + .2 * (1 - (v.co.z / .575) ** 2)
        v.co.x *= k
        v.co.y *= k
    m.add(bm, lambda p: (.95, .24, .3) if int((math.atan2(p.y, p.x) + math.pi) / math.tau * 20) % 2 else (.82, .16, .26))
    for z, r in ((-.38, .515), (.38, .515), (-.57, .455), (.57, .455)):
        m.add(torus(r, .04, 24, 6), (1.35, 1.05, .28), smooth=True, loc=(0, 0, z))
    m.add(cyl(.37, .37, .05, 20), (.25, 1.3, 1.5), loc=(0, 0, .585))
    for i in range(7):
        a = i * math.tau / 7 + .3
        L = random.uniform(.14, .42)
        r = .47
        m.add(tube([(r * math.cos(a), r * math.sin(a), .59), (.52 * math.cos(a), .52 * math.sin(a), .52), (.555 * math.cos(a), .555 * math.sin(a), .52 - L)], lambda t: .05 + .025 * t, 7), (.25, 1.3, 1.5), smooth=True)
        m.add(sphere(.075, 10, 8), (.25, 1.3, 1.5), smooth=True, loc=(.557 * math.cos(a), .557 * math.sin(a), .52 - L))
    return pack(m)

def gift():
    m = Model()
    pink, gold = (.96, .28, .62), (1.45, 1.2, .3)
    m.add(box(.9, .9, .72, .05), pink, loc=(0, 0, -.08))
    m.add(box(1.0, 1.0, .2, .045), (1.0, .42, .72), loc=(0, 0, .36))
    for sx, sy in ((.2, 1.02), (1.02, .2)):
        m.add(box(sx, sy, .23, .01), gold, loc=(0, 0, .365))
        m.add(box(sx if sx < .5 else .92, sy if sy < .5 else .92, .71), gold, loc=(0, 0, -.08))
    for s in (-1, 1):
        loop = [(s * (.02 + .24 * math.sin(t * math.pi)), .02 * math.sin(t * math.tau), .48 + .22 * math.sin(t * math.pi) * (1 - .4 * math.cos(t * math.pi)) - .0) for t in [i / 14 for i in range(15)]]
        m.add(tube(loop, .055, 8), gold, smooth=True)
        m.add(tube([(0, 0, .48), (s * .2, -.22, .49), (s * .3, -.4, .47)], .04, 6), gold, smooth=True)
    m.add(sphere(.09, 12, 10), gold, smooth=True, loc=(0, 0, .49))
    return pack(m)

def prism():
    m = Model()
    def crystal(r, h, col, loc, rot):
        bm = cyl(r, r, h, 6)
        top = [f for f in bm.faces if f.normal.z > .9]
        bot = [f for f in bm.faces if f.normal.z < -.9]
        for fs, d in ((top, h * .42), (bot, -h * .42)):
            c = fs[0].calc_center_median() + Vector((0, 0, d))
            res = bmesh.ops.poke(bm, faces=fs)
            res['verts'][0].co = c
        m.add(bm, col, loc=loc, rot=rot)
    crystal(.27, .75, (.55, 1.45, 1.75), (0, 0, .08), (0, 0, 0))
    for i in range(5):
        a = i * math.tau / 5
        crystal(.12, .34, (1.35, .7, 1.75) if i % 2 else (.6, .9, 1.9), (.34 * math.cos(a), .34 * math.sin(a), -.2), (-math.sin(a) * .55, math.cos(a) * .55, 0))
    m.add(torus(.78, .03, 36, 6), (1.4, .75, 1.8), smooth=True, rot=(.28, 0, 0))
    return pack(m)

def ufo():
    m = Model()
    d = sphere(1, 28, 16)
    for v in d.verts:
        v.co.z *= .27 if v.co.z > 0 else .2
    m.add(d, (.62, .68, .9), smooth=True)
    m.add(torus(.93, .075, 32, 8), (.42, .46, .72), smooth=True)
    for i in range(10):
        a = i * math.tau / 10
        m.add(sphere(.085, 10, 8), (1.9, 1.5, .3) if i % 2 else (1.9, .45, .9), smooth=True, loc=(.95 * math.cos(a), .95 * math.sin(a), 0))
    m.add(cyl(.48, .42, .1, 24, .02), (.4, .42, .68), loc=(0, 0, .25))
    head = sphere(.2, 14, 10)
    m.add(head, (.45, 1.0, .4), smooth=True, loc=(0, 0, .44))
    for s in (-1, 1):
        m.add(sphere(.065, 10, 8), (.06, .05, .14), smooth=True, loc=(s * .085, -.17, .47))
        m.add(tube([(s * .07, 0, .6), (s * .17, 0, .76)], .018, 5), (.45, 1.0, .4))
        m.add(sphere(.042, 8, 6), (1.8, 1.6, .4), smooth=True, loc=(s * .17, 0, .76))
    m.add(torus(.43, .035, 28, 6), (.5, 1.7, 1.5), smooth=True, loc=(0, 0, .32))
    m.add(tube([(.43 * math.cos(t), 0, .32 + .55 * math.sin(t)) for t in [i * math.pi / 14 for i in range(15)]], .022, 5), (.5, 1.7, 1.5), smooth=True)
    m.add(cyl(.3, .38, .14, 20, .02), (.5, 1.6, 1.3), loc=(0, 0, -.22))
    return pack(m)

def sponge():
    m = Model()
    m.add(box(1.15, .9, .8, .14, 2), (1.0, .82, .22), loc=(0, 0, .1))
    m.add(box(1.17, .92, .16, .05), (.32, .78, .45), loc=(0, 0, .52))
    for _ in range(11):
        side = random.choice((-1, 1))
        m.add(sphere(random.uniform(.035, .075), 8, 6), (.72, .55, .1), smooth=True, loc=(side * .565, random.uniform(-.3, .3), random.uniform(-.14, .32)), scale=(.35, 1, 1))
    for s in (-1, 1):
        m.add(sphere(.15, 14, 10), (1.0, 1.0, 1.0), smooth=True, loc=(s * .23, -.43, .2), scale=(1, .55, 1.1))
        m.add(sphere(.075, 10, 8), (.06, .03, .12), smooth=True, loc=(s * .23, -.51, .18), scale=(1, .5, 1.1))
        m.add(sphere(.022, 6, 4), (1.6, 1.6, 1.6), loc=(s * .25, -.548, .22))
        m.add(cyl(.22, .22, .2, 18, .04), (.26, .23, .42), loc=(s * .42, 0, -.36), rot=(0, math.pi / 2, 0))
        m.add(cyl(.09, .09, .22, 12), (1.0, .75, .3), loc=(s * .43, 0, -.36), rot=(0, math.pi / 2, 0))
    m.add(tube([(-.13, -.458, -.02), (-.06, -.465, -.1), (.06, -.465, -.1), (.13, -.458, -.02)], .022, 6), (.45, .1, .12), smooth=True)
    m.add(tube([(0, 0, .6), (.03, 0, .78)], .022, 6), (.5, .5, .65))
    m.add(sphere(.095, 12, 8), (1.9, .4, .4), smooth=True, loc=(.03, 0, .82))
    return pack(m)

def portal():
    m = Model()
    up = (math.pi / 2, 0, 0)
    m.add(torus(.86, .11, 36, 10), (1.2, .4, 1.85), smooth=True, rot=up)
    m.add(torus(.62, .06, 30, 8), (.4, 1.05, 1.85), smooth=True, rot=up)
    for i in range(8):
        a = i * math.tau / 8
        m.add(box(.13, .2, .2, .03), (.36, .26, .62), loc=(.9 * math.cos(a), 0, .9 * math.sin(a)), rot=(0, -a, 0))
    for arm in range(3):
        pts = []
        for i in range(16):
            t = i / 15
            a = arm * math.tau / 3 + t * 4
            pts.append(((.06 + .5 * t) * math.cos(a), 0, (.06 + .5 * t) * math.sin(a)))
        m.add(tube(pts, lambda t: .015 + .055 * t, 6), (1.1, .65, 1.9), smooth=True)
    m.add(sphere(.13, 12, 10), (1.9, 1.7, 1.9), smooth=True)
    return pack(m)

def island():
    m = Model()
    m.add(box(17.3, 17.3, .5, .2, 2), (1.0, 1.0, 1.0), mask=1, loc=(0, 0, -.45))
    m.add(box(16.9, 16.9, .45, .12), (.7, .7, .74), mask=1, loc=(0, 0, -.9))
    bm = cyl(1.2, 11.6, 6.2, 24, 0, True)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 1], cuts=4)
    for v in bm.verts:
        if v.co.z < 3:
            v.co.x *= 1 + random.uniform(-.12, .1)
            v.co.y *= 1 + random.uniform(-.12, .1)
            v.co.z += random.uniform(-.5, .4)
    m.add(bm, lambda p: (.5, .48, .6) if p.z > -2.6 else (.34, .32, .46), mask=1, loc=(0, 0, -4.1))
    for _ in range(46):
        side = random.randrange(4)
        t = random.uniform(-8, 8)
        x, y = [(t, -8.3), (t, 8.3), (-8.3, t), (8.3, t)][side]
        m.add(rock(random.uniform(.25, .7), 1, .3), (.62, .6, .72), mask=1, loc=(x, y, random.uniform(-1.6, -.9)))
    for _ in range(14):
        a = random.uniform(0, math.tau)
        r = random.uniform(2, 7)
        m.add(cyl(.02, random.uniform(.2, .5), random.uniform(1, 2.6), 6), (.45, 1.1, 1.45), loc=(r * math.cos(a), r * math.sin(a), random.uniform(-4.4, -2.6)), rot=(math.pi + random.uniform(-.2, .2), 0, 0))
    return pack(m, dist=1.2, strength=.6, rays=16)

def islet(kind):
    m = Model()
    m.add(cyl(1.7, 1.55, .35, 14, .1), (.38, .82, .5), loc=(0, 0, 0))
    bm = cyl(.1, 1.55, 1.7, 12)
    for v in bm.verts:
        v.co.x *= 1 + random.uniform(-.15, .12)
        v.co.y *= 1 + random.uniform(-.15, .12)
    m.add(bm, (.42, .34, .52), loc=(0, 0, -1.0), rot=(math.pi, 0, 0))
    if kind == 0:
        for x, y, s in ((-.6, .2, 1.0), (.55, -.3, .78), (.35, .75, .6)):
            m.add(cyl(.11 * s, .09 * s, .75 * s, 8), (.6, .36, .24), loc=(x, y, .15 + .37 * s))
            m.add(rock(.55 * s, 2, .1), (1.0, .55, .72), loc=(x, y, .15 + 1.0 * s))
            m.add(rock(.36 * s, 2, .1), (1.0, .68, .8), loc=(x + .25 * s, y - .1, .15 + 1.35 * s))
    elif kind == 1:
        m.add(cyl(.55, .42, 2.0, 12, .04), (.93, .93, .97), loc=(0, 0, 1.15))
        for z in (.75, 1.45):
            m.add(cyl(.56 - z * .05, .53 - z * .05, .28, 12), (1.0, .3, .36), loc=(0, 0, z))
        m.add(cyl(.34, .34, .42, 10), (1.9, 1.6, .55), loc=(0, 0, 2.37))
        m.add(cyl(.52, .02, .5, 12), (.95, .28, .34), loc=(0, 0, 2.83))
        m.add(rock(.3, 1, .2), (.62, .6, .72), loc=(.95, -.3, .35))
    else:
        m.add(box(1.0, .95, .8, .07), (1.0, .85, .55), loc=(-.2, 0, .55))
        m.add(cyl(.82, .04, .65, 4), (.96, .35, .4), loc=(-.2, 0, 1.27), rot=(0, 0, math.pi / 4))
        for x in (-.42, .02):
            m.add(box(.22, .04, .24, .02), (1.7, 1.45, .6), loc=(x, -.49, .62))
        m.add(cyl(.07, .06, .5, 7), (.6, .36, .24), loc=(.85, -.2, .4))
        for i, z in enumerate((.82, 1.12, 1.4)):
            m.add(cyl(.45 - i * .1, .02, .45, 9), (.3, .72, .45), loc=(.85, -.2, z))
    return pack(m, dist=.6, strength=.55, rays=16)

def cloud():
    m = Model()
    for x, y, z, r in ((0, 0, 0, 1.0), (1.05, .1, -.15, .72), (-1.0, -.05, -.2, .68), (.35, -.2, .5, .68), (-.4, .25, .35, .6), (1.75, 0, -.35, .42), (-1.7, .1, -.4, .38)):
        s = ico(r, 2)
        m.add(s, (.9, .9, 1.02), mask=1, smooth=True, loc=(x, y, z), scale=(1, .8, .78))
    return pack(m, dist=.8, strength=.35, rays=16)

M['block'] = block()
M.update(bomb_shapes())
M['bombcap'] = bombcap()
M['balloon'], M['balloonknot'] = balloon()
M['barrel'] = barrel()
M['gift'] = gift()
M['prism'] = prism()
M['ufo'] = ufo()
M['sponge'] = sponge()
M['portal'] = portal()
M['island'] = island()
for i in range(3):
    M['islet%d' % i] = islet(i)
M['cloud'] = cloud()
for k, v in M.items():
    print(k, 'verts', v[1], 'tris', v[2], 'b64', len(v[0]), file=sys.stderr)
print('total', sum(len(v[0]) for v in M.values()), file=sys.stderr)
out = sys.argv[-1]
open(out, 'w').write('const MDL={' + ','.join('%s:"%s"' % (k, v[0]) for k, v in M.items()) + '};')
