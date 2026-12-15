"""Blender 4.x, run with blender -b -t 6 -P models/guardian.py."""
import bpy
from math import pi,sin,cos,exp,sqrt
from mathutils import Vector as V
from collections import defaultdict
bpy.ops.wm.read_factory_settings(use_empty=True)
parts=defaultdict(lambda:[[],[]])
def material(name,rgba):
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgba,1);m.roughness=.93;return m
rock=material('Pale limestone',(.57,.49,.383))
bright=material('Polished edge',(.71,.616,.489))
patina=material('Weathered curl',(.436,.364,.276))
cut=material('Incised grooves',(.217,.177,.136))
deep=material('Deep recess',(.077,.056,.043))
X,Y,Z=V((1,0,0)),V((0,1,0)),V((0,0,1)); F=-Y
group='Carving'
def loft(rings,col,flip=False,closed=False):
    vs,fs=parts[group,col]
    b=len(vs);n=len(rings[0]);nr=len(rings)
    for row in rings: vs.extend(row)
    for i in range(nr if closed else nr-1):
        a=b+i*n;c=b+((i+1)%nr)*n
        for j in range(n):
            k=(j+1)%n;f=[a+j,a+k,c+k,c+j]
            fs.append(f[::-1] if flip else f)
    if not closed:
        fs.append(list(range(b,b+n))[::1 if flip else -1])
        fs.append(list(range(b+(nr-1)*n,b+nr*n))[::-1 if flip else 1])
def knob(p,r,col=rock,n=10,l=7,up=Z):
    P=V(p);U=V(up).normalized()
    A=X if abs(U.x)<.985 else Y
    B=U.cross(A).normalized();A=B.cross(U)
    rings=[]
    for i in range(l):
        t=pi*((i+.28)/(l-.44)-.5)
        rings.append([P+r[2]*sin(t)*U+cos(t)*(A*r[0]*cos(2*pi*j/n)+B*r[1]*sin(2*pi*j/n)) for j in range(n)])
    loft(rings,col)
def stem(pts,r,col=rock,n=7,loop=False):
    pts=[V(p) for p in pts]
    if isinstance(r,(float,int)):r=[r]*len(pts)
    rings=[];A=None
    for i,p in enumerate(pts):
        T=(pts[(i+1)%len(pts) if loop else min(i+1,len(pts)-1)]-pts[i-1 if i or loop else 0]).normalized()
        if A is None:A=Z if abs(T.z)<.96 else Y
        B=T.cross(A).normalized();A=B.cross(T)
        rings.append([p+r[i]*(cos(2*pi*j/n)*A+sin(2*pi*j/n)*B) for j in range(n)])
    loft(rings,col,closed=loop)
def bulk(data,c=rock,n=18):
    rings=[]
    for x,y,z,w,d in data:rings.append([V((x+w*cos(2*pi*j/n),y+d*sin(2*pi*j/n),z)) for j in range(n)])
    loft(rings,c)
def arch(p,a,b,r,col,n=20,k=6):
    stem([V(p)+a*cos(2*pi*i/n)+b*sin(2*pi*i/n) for i in range(n)],r,col,k,True)
def mane(p,u,r,sign=1):
    u=V(u).normalized();e=(X if abs(u.x)<.93 else Y).cross(u).normalized();v=u.cross(e);p=V(p)
    knob(p,(r,r,.78*r),patina,8,5,u)
    path=[];width=[]
    for j in range(14):
        t=j/13;a=sign*2.59*pi*t;d=1-.92*t
        path.append(p+r*(d*(e*cos(a)+v*sin(a))+u*(.12+.68*sqrt(1-d*d))))
        width.append(r*(.23-.117*t))
    stem(path,width,rock,5)

group='Chest and powerful haunches'
bulk([(0,.211,.006,.161,.211),(0,.214,.057,.229,.274),(0,.223,.21,.285,.299),
      (0,.184,.346,.302,.331),(0,.128,.469,.305,.348),(0,.053,.562,.32,.364),
      (0,-.01,.696,.328,.343),(0,-.033,.817,.323,.327),(0,-.043,.978,.271,.264),(0,-.044,1.131,.24,.236)])
for s in (-1,1):
    knob((.254*s,.216,.269),(.192,.22,.279),rock,16,9,(0,-.44,1))
    knob((.267*s,.31,.156),(.136,.163,.21),rock,12,8,(0,.42,1))
    knob((.289*s,.055,.079),(.136,.226,.075),rock,12,7)
    for j in [-1,0,1]:
        knob((s*.288+j*.075,-.106,.062),(.048,.112,.05),rock,8,5)
        knob((s*.288+j*.075,-.195,.048),(.028,.042,.028),bright,6,4)
    stem([(s*.337,.372,.276),(s*.407,.298,.29),(s*.43,.198,.294),(s*.429,.094,.334),(s*.365,.019,.398)],[.009,.024,.032,.026,.004],bright)
    lift=.309 if s<0 else 0
    x=.191*s
    bulk([(x,-.359,.076+lift,.104,.101),(x,-.331,.126+lift,.113,.128),
          (x,-.277,.2+.91*lift,.101,.11),(x,-.239,.303+.75*lift,.093,.1),
          (x,-.203,.409+.499*lift,.106,.128),(x,-.155,.53+.21*lift,.129,.136),
          (x,-.137,.655,.154,.174),(x,-.104,.757,.143,.178),(x,-.1,.836,.103,.104)],rock,14)
    knob((x,-.386,.106+lift),(.142,.155,.099),rock,12,7)
    for j in range(4):
        t=j-1.5;y=-.496+.019*t*t
        knob((x+t*.066,y,.082+lift),(.046,.081,.072),rock,8,6,(0,.24,1))
        stem([(x+t*.067,y-.047,.074+lift),(x+t*.064,y-.078,.055+lift),(x+t*.061,y-.095,.018+lift)],[.024,.023,.005],bright)
    for j in range(3):
        d=j*.044
        stem([(x+s*.041,-.186,.29+lift*.71+d),(x+s*.071,-.107,.36+lift*.46+d),(x+s*.086,-.058,.414+lift*.45+d),(x+s*.1,.001,.449+lift*.45+d)],[.04,.034,.023,.002],patina)
    mane((s*.313,-.131,.626),(s,-.28,0),.069,s)

group='Brocade ball'
o=V((-.193,-.401,.173))
knob(o,(.172,.172,.172),patina,18,11)
for a in [0,pi/3,2*pi/3]:
    arch(o,.17*Z,.17*(X*cos(a)+Y*sin(a)),.009,bright,18,5)
for a in [-.513,.513,0]:
    arch(o+.17*Z*sin(a),.17*X*cos(a),.17*Y*cos(a),.008,rock,16,5)
for i in range(6):
    a=i*pi/3+pi/6;U=cos(a)*X+sin(a)*Y;W=Z.cross(U)
    for j in range(6):
        b=j*pi/3;knob(o+.164*U+.035*(Z*sin(b)+W*cos(b)),(.018,.027,.014),bright,6,4,U)
    knob(o+.174*U,(.021,.021,.017),rock,6,4,U)
group='Plumed tail'
stem([(0,.412,.146),(.082,.52,.199),(.157,.528,.316),(.163,.51,.449),(.109,.423,.55),(.007,.387,.622)],[.118,.086,.074,.081,.119,.141],rock,10)
for s in [-1,0,1]:
    stem([(.091+s*.043,.517,.223),(.112+s*.056,.546,.35),(.081+s*.067,.505,.49),(.009+s*.083,.435,.607),(-.097+s*.086,.389,.717),(-.139+s*.062,.32,.793)], [.015,.047,.061,.066,.054,.007],rock,7)
mane((-.085,.454,.661),Y,.125)
group='Brocade collar and bell'
for z,r,c in [(.786,.037,patina),(.822,.018,bright),(.756,.017,bright)]:
    arch((0,-.042,z),.341*X,.328*Y-.043*F.z*Z+.032*Z,r,c,30,7)
for i in range(13):
    t=(i-6)*.339
    knob((.333*sin(t),-.042-.337*cos(t),.716-.04*cos(t)),(.032,.033,.04),bright,8,5)
arch((0,-.38,.677),.062*X,.062*Z,.017,patina,16)
knob((0,-.379,.568),(.104,.091,.104),rock,14,8)
arch((0,-.38,.57),.102*X,.092*Y,.012,bright,18)
stem([(-.061,-.444,.532),(0,-.468,.521),(.061,-.444,.532)],.009,cut)
group='Crown and jaw'
knob((0,-.077,1.138),(.337,.302,.316),rock,22,14)
knob((0,-.224,.928),(.244,.212,.136),rock,16,9)
knob((0,-.379,1.007),(.21,.088,.105),deep,18,9)
knob((0,-.435,.99),(.112,.042,.046),patina)
stem([(-.21,-.361,1.056),(-.175,-.405,.968),(-.103,-.458,.927),(0,-.474,.914),(.103,-.458,.927),(.175,-.405,.968),(.21,-.361,1.056)],[.036,.039,.042,.046,.042,.039,.036],rock,10)
for j in range(-3,4):
    knob((j*.04,-.461+.004*j*j,.948+.004*j*j),(.022,.024,.027),bright,8,5)
for j in range(-2,3):
    knob((j*.038,-.478+.004*j*j,1.044-.002*j*j),(.023,.033,.037),bright,8,5)
for j in range(-3,4):
    x=j*.05;y=-.402+.01*j*j
    stem([(x,y,.932),(x*.95,y-.017,.871),(x*.85,y-.02,.816),(x*.773,y,.771),(x*.642,y+.027,.734+.009*j*j)],[.026,.042,.037,.023,.002],rock,7)
group='Muzzle eyes and ruyi brows'
knob((0,-.365,1.185),(.096,.099,.153),rock,12,9)
for s in [-1,1]:
    knob((s*.219,-.254,1.105),(.117,.123,.17),rock,14,8,(s*.51,.23,1))
    knob((s*.102,-.412,1.122),(.113,.106,.078),rock,14,8,(s*.39,0,1))
    stem([(s*.008,-.518,1.106),(s*.071,-.513,1.075),(s*.133,-.479,1.079),(s*.194,-.437,1.113),(s*.252,-.363,1.134),(s*.285,-.308,1.163)],[.018,.022,.029,.034,.022,.004],bright)
    stem([(s*.134,-.446,1.081),(s*.131,-.466,1.023),(s*.114,-.466,.981)],[.028,.019,.002],bright,8)
    stem([(s*.173,-.42,.981),(s*.177,-.438,1.036)],[.017,.002],bright,7)
    for j in range(2):
        stem([(s*.145,-.393,.986+j*.043),(s*.24,-.371,1.01+j*.043),(s*.318,-.276,1.07+j*.044),(s*.332,-.207,1.14+j*.039)], [.009,.035,.036,.004],rock)
    # A heavy upper arc slants down over the eye toward the nose bridge.
    O=V((.147*s,-.353,1.233));U=V((.31*s,-.95,0));W=V((.95,.31*s,0))
    knob(O,(.103,.096,.095),cut,14,8)
    knob(O+.032*U,(.079,.081,.078),bright,14,9)
    knob(O+.097*U,(.044,.043,.023),patina,10,6,U)
    knob(O+.115*U,(.019,.02,.01),cut,8,5,U)
    stem([O+.049*U+.093*W*cos(pi*i/8)-.071*Z*sin(pi*i/8) for i in range(9)],.015,rock)
    for j in range(2):
        d=j*.051
        stem([(s*.03,-.422,1.237+d),(s*.088,-.432,1.273+d),(s*.145,-.423,1.292+d),(s*.217,-.378,1.328+d),(s*.267,-.331,1.356+d),(s*.317,-.256,1.332+d),(s*.33,-.211,1.294+d)], [.024,.032,.042,.049,.042,.025,.003],rock if j else bright,8)
    knob((s*.35,-.122,1.339),(.112,.05,.163),patina,14,8,(s*.68,.15,1))
    arch((s*.35,-.151,1.341),.097*X-.05*s*Z,.084*s*X+.115*Z,.029,rock,16)
    mane((s*.323,-.238,1.221),(s*.76,-.7,0),.067,s)
    for j in range(3):
        knob((s*(.062+.028*j),-.515+.006*j,1.126+.013*(j%2)),(.009,.007,.01),patina,6,4)
knob((0,-.483,1.179),(.112,.071,.06),patina,15,8)
for s in [-1,1]:
    knob((s*.065,-.536,1.178),(.029,.018,.018),cut,8,5)
    stem([(s*.014,-.542,1.148),(s*.044,-.551,1.194),(s*.084,-.532,1.202),(s*.123,-.501,1.172)], [.014,.015,.015,.006],rock)
stem([(0,-.548,1.16),(0,-.506,1.088)],[.02,.013],rock)
group='Spiral stone mane'
for j,(z,rx,ry,r,n,edge) in enumerate([
  (.878,.308,.31,.078,9,1.444),(.995,.348,.345,.09,11,1.221),(1.127,.381,.343,.091,10,1.253),
  (1.263,.368,.328,.091,10,1.278),(1.372,.284,.293,.086,10,1.047),(1.449,.18,.214,.081,8,.22),
  (1.497,.085,.108,.067,5,.32)]):
    for i in range(n):
        t=edge+(2*pi-2*edge)*i/(n-1)
        if i==n-1 and edge<.42:continue
        u=V((sin(t),-cos(t),(z-1.144)*3.93))
        mane((rx*sin(t),-.012-ry*cos(t),z),u,r,1 if t<pi else -1)
mane((0,-.037,1.496),Z,.084)
# Preserve exact extents on each side of the portal and place feet on stone.
allverts=[v for vs,fs in parts.values() for v in vs]
lo=V(tuple(min(v[i] for v in allverts) for i in range(3)))
hi=V(tuple(max(v[i] for v in allverts) for i in range(3)))
scale=V((min(1.055/(hi.x-lo.x),1.071),min(1.21/(hi.y-lo.y),1.069),1.56/(hi.z-lo.z)))
origin=V(((hi.x+lo.x)*.5,(hi.y+lo.y)*.5,lo.z))
count=0
for (name,col),(vs,fs) in parts.items():
    mesh=bpy.data.meshes.new(name); mesh.from_pydata([(v-origin)*scale for v in vs],[],fs)
    mesh.materials.append(col)
    for f in mesh.polygons:f.use_smooth=True
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    count+=sum(len(f)-2 for f in fs)
print('Triangle count',count,'extent',(hi-lo)*scale)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/guardian.blend')
