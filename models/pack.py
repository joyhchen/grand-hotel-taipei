"""blender -b /tmp/<name>.blend -t 2 -P models/pack.py -- <name>
Build a compact, indexed mesh with ambient occlusion baked at the vertices.
Blender X/Y/Z -> Three X/Z/-Y. One stream per material.
"""
import bpy, sys, math, struct, gzip, base64, pathlib, collections
from mathutils import Vector
from mathutils.bvhtree import BVHTree
name = sys.argv[-1]
bundle = pathlib.Path(__file__).resolve().parents[1]/'dist'/(name+'-mesh.mjs')
graph = bpy.context.evaluated_depsgraph_get()
parts = collections.defaultdict(lambda: ({}, []))
pos, facets = [], []
def xyz(v): return v.x, v.z, -v.y
def srgb(v):
    return min(255,max(0,round(255*(12.92*v if v < .0031308 else 1.055*v**(1/2.4)-.055))))
def packing(mat):
    if mat and mat.name.startswith("SilkGlow"): return (255,219,133)
    return tuple(srgb(c) for c in (mat.diffuse_color[:3] if mat else (.6,.5,.37)))
for item in graph.object_instances:
    o=item.object
    if o.type not in {'MESH','CURVE','SURFACE','FONT'} or o.hide_render: continue
    mw=item.matrix_world.copy()
    nm=mw.to_3x3().inverted_safe().transposed()
    mirror=mw.to_3x3().determinant()<0
    mesh=o.to_mesh()
    mesh.calc_loop_triangles()
    off=len(pos)
    pos.extend(xyz(mw@v.co) for v in mesh.vertices)
    for tri in mesh.loop_triangles:
        color=packing(mesh.materials[tri.material_index] if tri.material_index<len(mesh.materials) else None)
        verts,indices=parts[color]
        face=[]
        for i in (list(tri.loops)[::-1] if mirror else tri.loops):
            j=mesh.loops[i].vertex_index+off
            face.append(j)
            normal=xyz((nm@mesh.corner_normals[i].vector).normalized())
            key=pos[j]+tuple(round(q,4) for q in normal)
            indices.append(verts.setdefault(key,len(verts)))
        facets.append(face)
    o.to_mesh_clear()
assert pos and parts
bvh=BVHTree.FromPolygons(pos,facets,all_triangles=True)
lo=list(map(min,zip(*pos)))
hi=list(map(max,zip(*pos)))
span=[max(b-a,.00001) for a,b in zip(lo,hi)]
r={'guardian':.2,'eave':.068,'lantern':.114}[name]
samples=20
rays=[]
for j in range(samples):
    z=math.sqrt((j+.5)/samples)
    a=j*2.399963
    rays.append((math.cos(a)*math.sqrt(1-z*z),math.sin(a)*math.sqrt(1-z*z),z))
def occlude(p,n):
    t=n.orthogonal().normalized()
    b=n.cross(t).normalized()
    base=p+n*.0018
    occ=0.
    for x,y,z in rays:
        hit=bvh.ray_cast(base,t*x+b*y+n*z,r)[3]
        if hit is not None: occ+=1-(hit/r)**.67
    return round(255*(1-.66*min(1,occ*1.48/samples)))
pack=struct.pack
raw=bytearray(pack('<6fH',*lo,*span,len(parts)))
for rgb,(verts,indices) in parts.items():
    assert len(verts)<65536
    raw.extend(pack('<3BHI',*rgb,len(verts),len(indices)))
    for v in verts:
        p=tuple(round((v[j]-lo[j])/span[j]*65535) for j in range(3))
        n=Vector(v[3:]).normalized()
        ao=255 if rgb==(255,219,133) else occlude(Vector(v[:3]),n)
        raw.extend(pack('<3H3bB',*p,*(round(f*127) for f in n),ao))
    raw.extend(pack('<%dH'%len(indices),*indices))
packed=gzip.compress(raw,compresslevel=9,mtime=0)
bundle.write_text('// Blender mesh with vertex occlusion. Rebuild via models/pack.py.\nexport default "'+base64.b64encode(packed).decode()+'"\n')
print(name,'bounds',lo,hi,'triangles',len(facets),'compressed',len(packed),'materials',len(parts))
