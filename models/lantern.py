"""Octagonal silk lantern. Run blender -b -t 2 --factory-startup -P models/lantern.py.

Units are metres. The hanging point is on the Z axis at 0.78 m, and the
paper drum is centred at the origin. The suspension rod belongs to the room.
"""
import bpy
from math import pi, sin, cos, hypot
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
bpy.context.preferences.filepaths.save_version = 0
materials = []
verts, faces, labels, shaded = [], [], [], []


def material(name, srgb, roughness, metal=0.0):
    """Convert sRGB artist swatches to linear values for bpy and export."""
    def linear(channel):
        c = channel / 255.0
        return c/12.92 if c <= .04045 else ((c + .055)/1.055)**2.4
    rgb = tuple(linear((srgb >> k) & 255) for k in (16, 8, 0))
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1.0)
    m.roughness, m.metallic = roughness, metal
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = m.diffuse_color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metal
    if name == 'SilkGlow':
        bsdf.inputs['Emission Color'].default_value = m.diffuse_color
        bsdf.inputs['Emission Strength'].default_value = 1.8
    materials.append(m)
    return len(materials) - 1


silk = material("SilkGlow", 0xFFE29F, .68)
timber = material("Rosewood", 0x562415, .29)
bronze = material("BurnishedBronze", 0xA36023, .35, .68)
gold = material("ChasedBrass", 0xECC16A, .265, .78)
cord = material("KnottedSilk", 0x991921, .55)
thread = material("VermilionSilk", 0xDE3926, .48)


def vertex(x, y, z):
    verts.append((x, y, z))
    return len(verts) - 1


def face(indices, mat, smooth=False):
    faces.append(tuple(indices))
    labels.append(mat)
    shaded.append(smooth)


def lathe(profile, sides=8, centre=(0, 0), start=pi/8, smooth=False,
          reverse=False, flutes=0, drift=0, caps=True, segment=None):
    """Closed, bevelled profile rings. Each row gives z, radius, surface below."""
    x, y = centre

    def poly(loop, material_id, soft):
        face(loop[::-1] if reverse else loop, material_id, soft)
    old = []
    for j, (z, radius, mat) in enumerate(profile):
        ring = []
        t = j/(len(profile)-1)
        for i in range(sides):
            a = start + 2*pi*i/sides + .119*flutes*t
            r = radius * (1 + flutes*(.092 if i%2 else -.092))
            ring.append(vertex(x + r*cos(a) + drift*(1-t)**2, y + r*sin(a), z))
        if j == 0:
            if caps:
                poly(ring[::-1], mat, False)
        else:
            for i in range(sides):
                k = (i+1)%sides
                m = segment(j, i, mat) if segment else mat
                poly([old[i], old[k], ring[k], ring[i]], m, smooth)
        old = ring
    if caps:
        poly(old, mat, False)


def radial(x, d, z, a):
    """A panel's embossed artwork in local right, outward, up coordinates."""
    return vertex(x*cos(a) + d*sin(a), x*sin(a) - d*cos(a), z)


def stroke(a, path, width, distance, mat):
    """Mitred, open fretwork, attached to the outside face of the silk."""
    normals = []
    for (x, z), (u, w) in zip(path, path[1:]):
        L = hypot(u-x, w-z)
        normals.append(Vector(((z-w)/L, (u-x)/L)))
    prev = None
    for j, (x, z) in enumerate(path):
        left, right = normals[max(0, j-1)], normals[min(j, len(normals)-1)]
        delta = (left+right) * (.5*width/(1+left.dot(right)))
        pair = [radial(x+s*delta.x, distance, z+s*delta.y, a) for s in (-1, 1)]
        if prev:
            face((prev[0], pair[0], pair[1], prev[1]), mat)
        prev = pair


def panel_ring(a, sides, r, inner, depth, material_id, phase=0):
    loops = [[radial(radius*cos(phase + i*2*pi/sides), depth,
                     radius*sin(phase + i*2*pi/sides), a)
              for i in range(sides)] for radius in (r, inner)]
    outer, hole = loops
    for i in range(sides):
        j = (i+1) % sides
        face((outer[i], outer[j], hole[j], hole[i]), material_id)


# Warm, unbroken silk behind all the openwork.
paper_radius = .380
paper_face = paper_radius*cos(pi/8)
lathe([(-.50, paper_radius, silk), (.50, paper_radius, silk)])

# Top, underside and mouldings use real profile cuts so the stepped lips
# remain visible in silhouette. Upturned eaves catch a narrow brass highlight.
for sign in (-1, 1):
    moulding = [
        (.464, .377, timber), (.479, .400, gold), (.519, .409, timber), (.526, .421, bronze),
        (.535, .425, gold), (.546, .422, gold),
        (.561, .368, timber), (.580, .343, timber), (.605, .288, timber),
        (.619, .265, bronze), (.631, .279, gold), (.643, .268, bronze),
        (.670, .193, timber), (.675, .185, gold),
    ]
    lathe([(sign*z, radius, color) for z, radius, color in moulding],
          reverse=sign < 0)
    # Thin mouldings framing the key-fret frieze.
    lathe([(sign*.338, .382, timber), (sign*.344, .388, gold),
           (sign*.355, .389, bronze), (sign*.365, .386, timber),
           (sign*.370, .382, gold)], reverse=sign < 0, caps=False)

# Smooth turned brass and wood finial, with a socket for the hanging rod.
lathe([(.667, .126, timber), (.683, .137, bronze), (.699, .109, gold),
       (.708, .077, timber), (.727, .064, timber), (.739, .071, gold),
       (.751, .068, bronze), (.759, .049, gold), (.780, .046, bronze)],
      sides=10, smooth=True)

for i in range(8):
    a = i*pi/4
    b = a + pi/8
    ux, uy = sin(b), -cos(b)
    x, y = .379*ux, .379*uy
    # Faceted hardwood posts and a polished bead on each arris.
    lathe([(-.493, .028, timber), (-.392, .026, timber),
           (-.360, .020, bronze), (.360, .020, timber),
           (.392, .026, bronze), (.493, .028, timber)],
          sides=5, centre=(x, y), start=b-pi/2, smooth=True, caps=False)
    stroke(b, [(0, -.354), (0, .354)], .006, .3994, gold)
    for sign in (-1, 1):
        # Repeated Chinese key fret, with a darker undercut and gold inlay.
        key = [(-.133, .415), (-.089, .415), (-.089, .452),
               (-.032, .452), (-.032, .390), (.032, .390),
               (.032, .452), (.089, .452), (.089, .415), (.133, .415)]
        key = [(u, sign*v) for u, v in key]
        if i%2 == 0:
            stroke(a, key, .021, paper_face+.001, timber)
        stroke(a, key, .009 if i%2 == 0 else .016, paper_face+.0025, gold)
        if i%2 == 0:
            # A small suspended lozenge at the ends of each panel.
            stroke(a, [(0, sign*.346), (0, sign*.292)], .008, paper_face+.003, bronze)
            face([radial(u, paper_face+.004, v+sign*.271, a)
                  for u, v in ((0, -.034), (.019, 0), (0, .034), (-.019, 0))], gold)

    # Eight auspicious medallions, one to a panel. A five-petalled plum
    # blossom sits inside an open brass octagon with a raised inner bevel.
    panel_ring(a, 8, .112, .092, paper_face+.002, bronze, pi/8)
    if i%2 == 0:
        panel_ring(a, 8, .109, .101, paper_face+.0035, gold, pi/8)
    for k in range(5):
        angle = pi/2 + k*2*pi/5
        def petal(t, v, h):
            return radial(t*cos(angle)-v*sin(angle), paper_face+h,
                          t*sin(angle)+v*cos(angle), a)
        root = petal(.009, 0, .004)
        tip = petal(.076, 0, .006)
        left = petal(.05, .024, .002)
        right = petal(.05, -.024, .002)
        face([root, right, tip], bronze)
        face([root, tip, left], gold)
    face([radial(.017*cos(k*pi/3), paper_face+.006, .017*sin(k*pi/3), a)
          for k in range(6)], bronze)

    # Small corner pendants. The brass cap overlaps the cord and tassel.
    if i%2 == 0:
        lathe([(-.935, .028, cord), (-.811, .017, thread),
               (-.792, .022, gold), (-.778, .022, bronze), (-.757, .013, gold),
               (-.739, .025, cord), (-.720, .026, thread),
               (-.705, .006, cord), (-.544, .006, bronze)],
              sides=4, centre=(.37*ux, .37*uy), smooth=True, drift=.009*ux)


# Double gourd knot, gilded ferrule, and a lightly twisted fluted silk skirt.
lathe([(-.886, .049, gold), (-.864, .058, bronze), (-.847, .060, gold),
       (-.837, .053, bronze), (-.816, .036, cord), (-.785, .071, cord),
       (-.751, .073, thread), (-.731, .045, cord), (-.716, .039, bronze),
       (-.701, .074, gold), (-.682, .078, bronze), (-.672, .047, gold)],
      sides=10, smooth=True)


def fibre(j, i, mat):
    return thread if (i//2)%3 else cord


lathe([(-1.230, .071, cord), (-1.213, .073, thread), (-1.066, .058, thread),
       (-.931, .045, cord), (-.884, .047, cord), (-.861, .045, cord)],
      sides=18, flutes=1, smooth=True, drift=.011, segment=fibre)

mesh = bpy.data.meshes.new('Yuanshan Palace Lantern')
mesh.from_pydata(verts, [], faces)
mesh.update()
assert not mesh.validate(verbose=True)
for m in materials:
    mesh.materials.append(m)
for p, mat, smooth in zip(mesh.polygons, labels, shaded):
    p.material_index, p.use_smooth = mat, smooth
mesh.calc_loop_triangles()
assert len(mesh.loop_triangles) < 4000
assert all(t.area > 1e-10 for t in mesh.loop_triangles)
lantern = bpy.data.objects.new("Palace Lantern", mesh)
scene.collection.objects.link(lantern)
lantern.select_set(True)
bpy.context.view_layer.objects.active = lantern
bpy.context.view_layer.update()
print("LANTERN", len(mesh.loop_triangles), tuple(lantern.dimensions), len(materials))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/lantern.blend', compress=True)
