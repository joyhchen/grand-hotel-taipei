"""One 290 mm pitch of the glazed eaves. Run with blender -b -t 2 -P models/eave.py."""
import bpy
from math import cos, sin, pi, tan

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.length_unit = 'METERS'
slope = tan(.245)
half, length = .145, 2.2
verts, polys, attrs = [], [], []

def glaze(name, color, roughness=.32):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.roughness = roughness
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Coat Weight'].default_value = .26
    return mat

materials = [
    glaze('Amber glaze', (.825,.283,.021)),
    glaze('Apricot glaze', (.935,.38,.026)),
    glaze('Honey rim', (1.,.537,.088), .24),
    glaze('Burnished ochre', (.596,.156,.012)),
    glaze('Recessed terracotta', (.312,.060,.009),.52),
    glaze('Golden relief', (1.,.695,.204),.26),
]
AMBER, LIGHT, HONEY, OCHRE, DARK, GOLD = range(len(materials))

def pts(values):
    indices=[]
    for xyz in values:
        indices.append(len(verts))
        verts.append(xyz)
    return indices

def face(loop, mat, smooth=False):
    polys.append(loop)
    attrs.append((mat,smooth))

def strip(a,b,mat,closed=False,smooth=True):
    for j in range(len(a) if closed else len(a)-1):
        k=(j+1)%len(a)
        face([a[j],a[k],b[k],b[j]],mat,smooth)

# Six courses. The leading bead of each barrel overlaps the tapered
# neck below it. Only the rounded crown shares normals across segments.
angles=[pi*(1-i/8) for i in range(9)]
def barrel(y,r):
    return pts((r*cos(a),y,y*slope+.038+r*sin(a)) for a in angles)

def trough(y, lift):
    # Each outside edge is a valley axis, flat tangent to the next copy.
    return pts((x, y, slope*y + .012 + lift + .040*((half-abs(x))/.093)**2)
               for x in [-.145,-.114,-.083,-.052,.052,.083,.114,.145])

# Behind the cap a broad lead-in prevents visible light leaks below.
start=.008
for j in range(6):
    a=start+(length-start)*j/6
    b=start+(length-start)*(j+1)/6
    if j:
        strip(barrel(a-.003,.061), barrel(a,.069), OCHRE)
        strip(barrel(a,.069),barrel(a+.013,.070),HONEY)
    else:
        strip(barrel(a,.069),barrel(a+.013,.070),LIGHT)
    strip(barrel(a+.013,.070),barrel(b-.003 if j<5 else b,.061),
          [LIGHT,AMBER,AMBER,LIGHT,AMBER,LIGHT][j])
    # Downhill edge of the upper pan projects over its neighbour.
    strip(trough(a,.005),trough(b,0),[AMBER,OCHRE,AMBER,AMBER,OCHRE,AMBER][j])
    if j:
        strip(trough(a-.002,0),trough(a,.005),DARK)

# Splayed eave underside and the shallow front arris.
under=lambda y: pts([(-half,y,slope*y),(half,y,slope*y)])
strip(under(length),under(.004),DARK,smooth=False)
strip(under(.004),pts([(-half,.005,.014),(half,.005,.014)]),OCHRE,smooth=False)
strip(trough(.005,.002),trough(start,.005),LIGHT)

# Circular wadang. Winding is counter-clockwise in the XZ plane, looking
# uphill from below the roof. The backing seals the pendant's lower arc.
def ring(r,y,n=18,z=.038):
    return pts((r*cos(i*2*pi/n),y,z+r*sin(i*2*pi/n)) for i in range(n))

def disc(border, center, mat, reverse=False, smooth=True):
    p=pts([center])[0]
    for j in range(len(border)):
        q=[border[j-1],border[j],p]
        face(q[::-1] if reverse else q,mat,smooth)

back=ring(.068,.014)
disc(back,(0,.014,.038),OCHRE,reverse=True)
strip(back,ring(.073,-.013),AMBER,True)
strip(ring(.073,-.013),ring(.069,-.022),HONEY,True)
strip(ring(.069,-.022),ring(.059,-.022),LIGHT,True)
strip(ring(.059,-.022),ring(.054,-.016),OCHRE,True)
disc(ring(.054,-.016),(0,-.017,.038),AMBER)

# The relief has eight pointed lotus petals, raised midribs and a seed pearl.
for i in range(8):
    a=pi*(i+.5)/4
    def local(r,t,y):
        return (r*cos(a)-t*sin(a),y,.038+r*sin(a)+t*cos(a))
    petal=pts(local(r,t,-.0164) for r,t in
              [(.009,0),(.025,-.010),(.038,-.0115),(.051,0),(.038,.0115),(.025,.010)])
    disc(petal,local(.032,0,-.029),GOLD if i%2 else HONEY)
strip(ring(.015,-.017,8),ring(.012,-.029,8),HONEY,True)
disc(ring(.012,-.029,8),(0,-.034,.038),GOLD)

# The two half pendants meet precisely on the centreline of each channel.
# The lowered point and smaller lobes shed water clear of the fascia.
profile=[(.049,.018),(.069,-.009),(.086,-.017),(.098,-.015),
         (.107,-.030),(.121,-.036),(.130,-.033),(.145,-.062)]
for sign in (-1,1):
    def pendant(y,dz=0,top=False):
        row=profile if sign==1 else profile[::-1]
        return pts((sign*x,y,(.018+.039*((half-x)/.093)**2 if top else z+dz)) for x,z in row)
    strip(pendant(.012),pendant(-.009),OCHRE)
    strip(pendant(-.009),pendant(-.014,.004),HONEY)
    strip(pendant(-.014,.004),pendant(-.014,.010),LIGHT)
    strip(pendant(-.014,.010),pendant(-.008,.014),OCHRE)
    strip(pendant(-.008,.014),pendant(-.008,top=True),AMBER)
    strip(pendant(-.008,top=True),pendant(.012,top=True),HONEY)
    strip(pendant(.012,top=True),pendant(.012),OCHRE)
    # One raised leaf on each half, pointed towards the waterdrop.
    pts2=[(.082,.016),(.105,.012),(.132,-.018),(.109,-.009)]
    if sign==1: pts2.reverse()
    disc(pts((x*sign,-.0082,z) for x,z in pts2),(.105*sign,-.019,.004),HONEY)

mesh=bpy.data.meshes.new('Glazed eave module')
mesh.from_pydata(verts,[],polys)
mesh.update()
assert not mesh.validate(verbose=True)
for material in materials:
    mesh.materials.append(material)
for polygon,(material,smooth) in zip(mesh.polygons,attrs):
    polygon.material_index=material
    polygon.use_smooth=smooth

model=bpy.data.objects.new('Yuanshan | Barrel, lotus roundel and drip tiles',mesh)
scene.collection.objects.link(model)
bpy.context.view_layer.objects.active=model
model.select_set(True)
bpy.context.view_layer.update()
mesh.calc_loop_triangles()
print('EAVE',len(mesh.loop_triangles),'triangles, bounds:',model.bound_box[0][:],model.bound_box[6][:])
assert abs(model.dimensions.x-.29)<1e-6
assert len(mesh.loop_triangles)<=900
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath='/tmp/eave.blend',compress=True)
