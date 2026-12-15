import {baths,enSuites,coords,inBath} from './baths.mjs'
import {stoneGuardian,hangingLantern,tile} from './carvings.mjs'
import {sunVector,castSun,bakeGarden,leafDetail} from './sunlight.mjs'
import {paintSky} from './atmosphere.mjs'
import {ground,surface,canWalk,approachPath} from './roads.mjs'
import {frontage} from './frontage.mjs'
import {makeRenderer} from './lighting.mjs'
import {city} from './city.mjs'
import {gardens} from './gardens.mjs'
import * as T from './three.js'
const $=q=>document.querySelector(q),buttons=[...document.querySelectorAll('button')],nav=buttons.slice(3,6),pin=$('#pin'),panel=$('article')
const paths=['M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z','M12 3a9 9 0 1 0 .01 0M12 11v5M12 8h.01','','M2 9Q8 9 12 3Q16 9 22 9L19 11H5ZM6 11v8m4-8v8m4-8v8m4-8v8M3 20h18','M4 21V4h16v17M2 21h20M8 21V8h8v13M12 8v13','M2 11h20q-2 9-10 9T2 11M8 8q-2-2 0-4m5 4q-2-2 0-4m5 4q-2-2 0-4','M5 12h14M12 5v14','M5 12h14','M4 10a8 8 0 1 1 2 8M4 4v6h6','M6 6l12 12M6 18 18 6','M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M12 7a5 5 0 1 0 .01 0']
const icon=i=>'<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'
buttons.slice(0,10).forEach((b,i)=>b.innerHTML=icon(i)+b.textContent)
let render
try{render=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){render=software()}
$('#renderer').textContent='Renderer · '+(render.isWebGLRenderer?'Three.js / WebGL 2':'Three.js / Software 3D · WebGL 2 unavailable')
const compose=makeRenderer(T,render)
const el=render.domElement;$('main').append(el)
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;render.shadowMap.autoUpdate=false
let scene,cam=new T.PerspectiveCamera(44,1,.065,5000),sun,hemi,mode=0,dark=false,seed=51,groups,lit
const pi=Math.PI,cos=Math.cos,sin=Math.sin,rnd=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rnd()*a.length)],red=0xbe3324,gold=0xf9b843,teal=0x197471,wood=0x66291e,stone=0xffe3b9,ink=0x392328,light=0xffdb85
let glowList=[],baked,lampMap,outdoorBatch=false
const rib=new T.CylinderGeometry(.5,.5,1,5),cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,render.isWebGLRenderer?28:12),sphere=new T.SphereGeometry(.5,render.isWebGLRenderer?15:8,render.isWebGLRenderer?10:6),leaf=new T.IcosahedronGeometry(.5,0),disc=new T.CylinderGeometry(.5,.5,1,render.isWebGLRenderer?32:14),obj=new T.Object3D()
const ornament=new T.SphereGeometry(.5,render.isWebGLRenderer?10:6,render.isWebGLRenderer?7:4),ring=new T.CylinderGeometry(.5,.5,1,render.isWebGLRenderer?18:9)
function put(g,c,x,y,z,w,h,d,ry=0,rz=0,rx=0){
if(g===sphere&&Math.max(w,h,d)<.48)g=ornament
if((g===disc||g===pole)&&Math.max(w,d)<.8)g=ring
const far=Math.abs(z)>38||Math.abs(x)>38
const road=far&&mode===1&&z<225&&z> -32&&Math.abs(x)<105
const sector=g.userData.tips&&mode!==0?Math.floor(x/42)+'_'+Math.floor(z/37)+'_':''
let k=(outdoorBatch?'o':'i')+sector+g.id+'-'+(c===light?'l':'m')+(road?'-drive':far?'-d':'-'+Math.floor((z+5)/12))
if(!groups[k])groups[k]={g,items:[],glow:c===light,distant:k.endsWith('-d'),road,outdoorBatch}
obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();groups[k].items.push([obj.matrix.clone(),new T.Color(c)])}
const B=(...a)=>put(cube,...a),C=(...a)=>put(pole,...a),S=(...a)=>put(sphere,...a),D=(...a)=>put(disc,...a)
function rod(c,a,b,r){let v=new T.Vector3(...a),u=new T.Vector3(...b).sub(v);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.clone().normalize());let {x,y,z}=v.addScaledVector(u,.5);let e=obj.rotation;put(rib,c,x,y,z,r,u.length(),r,e.y,e.z,e.x)}
// Share a top-down light map between Three and the software renderer.
function bakeSurfaces(){
baked?.texture.dispose()
let canvas=document.createElement('canvas'),n=1024
canvas.width=canvas.height=n
let g=canvas.getContext('2d'),r=mode===1?34:mode===0?35:11,sc=n/(2*r)
g.translate(n/2,n/2);g.scale(sc,sc)
g.fillStyle='#dedede';g.fillRect(-r,-r,2*r,2*r)
function gradient(x,z,w,d,c){
g.save();g.translate(x,z);g.scale(w,d)
let ramp=g.createRadialGradient(0,0,0,.02,.02,1)
ramp.addColorStop(0,c);ramp.addColorStop(1,'rgba(0,0,0,0)')
g.fillStyle=ramp;g.fillRect(-1,-1,2,2);g.restore()}
if(mode===3){
for(let [x,z] of [[-8.3,2.96],[-8.3,6],[-8.3,-4.75],[8.25,-3.18],[8.25,-6.28]])gradient(x,z,2.3,2.3,'#ffffffbf')
for(let x of [-4.8,3.8]){
gradient(x,-7.5,5.8,5.1,'#ffffffe6')
g.fillStyle='#25201535'
for(let s of [-1,1]){
g.beginPath();g.moveTo(x+s*1.34,-8.5);g.lineTo(x+s*1.48,-8.5);g.lineTo(x+s*1.48-2,-4.5);g.lineTo(x+s*1.34-2,-4.5);g.fill()}}
for(let x=-8.85;x<=8.85;x+=.21)for(let z=-8.22;z<7.1;z+=.21){
g.strokeStyle='#532e1b24';g.lineWidth=.011;g.beginPath()
g.moveTo(x-.083,z);g.lineTo(x,z+.083);g.lineTo(x+.083,z);g.lineTo(x,z-.083);g.closePath();g.stroke()}
}
if(mode===1||mode===2){
let l=mode===1?18:9
g.fillStyle='#f3f3f3';g.fillRect(-l,18,36,8)
for(let x=-l;x<l;x++)for(let z=-l;z<26;z++){
g.fillStyle='rgba(45,36,25,'+rnd()*.061+')';g.fillRect(x,z,1,1)
g.strokeStyle='#110d093b';g.lineWidth=.016;g.strokeRect(x,z,1,1)
g.strokeStyle='#fff8e891';g.lineWidth=.012;g.strokeRect(x+.018,z+.018,.965,.965)}
for(let x of [-7,7])for(let z of [-12,-4,4,12])gradient(x,z-1,1.5,4.2,'#30170753')
gradient(0,18,6,10,'#ffffffde')
gradient(17,31,5.5,3,'#271e1277');gradient(-9,31,5.3,2.95,'#271e1277')
for(let side of [-1,1]){
  gradient(4.3*side,25.32,1.6,1.1,'#271612b8')
  gradient(2.1*side,17.96,1.7,2.9,'#130d0b65')
  gradient(4.32*side,22.4,2.2,3.6,'#31160f68')
  gradient(13*side,1,4.9,22,'#190d0980')
}
for(let x of [-5.4,5.4])for(let z of [20.65,25.39]){
g.save();g.translate(x,z);g.rotate(.36);gradient(0,-2,.77,3,'#2a150d86');g.restore()}
}
if(mode===0)gradient(0,-2,22,14,'#321b12b8')
for(let [x1,x2,z1,z2] of blocks){
let x=(x1+x2)*.5,z=(z1+z2)*.5,w=x2-x1,d=z2-z1
gradient(x,z,w*.83+.3,d*.83+.3,'#23181091')
g.fillStyle='#23181040';g.fillRect(x1+.2,z1+.2,w-.4,d-.4)}
let data=g.getImageData(0,0,n,n),pixels=data.data
for(let i=0;i<pixels.length;i+=4){
let f=Math.min(255,Math.max(0,pixels[i]+(rnd()-.5)*12))
pixels[i]=pixels[i+1]=pixels[i+2]=f}
g.putImageData(data,0,0)
let texture=new T.CanvasTexture(canvas);texture.flipY=false
baked={texture,r,n,sc,pixels}}
function batch(){
bakeSurfaces()
lampMap?.texture.dispose()
lampMap=bakeGarden(T,groups,leaf,mode)
scene.userData.lampMap=lampMap
scene.userData.leaves=leafDetail(T)
for(let {g,items,glow,distant,road,outdoorBatch} of Object.values(groups)){
let m=new T.MeshStandardMaterial({roughness:g===pole?.31:g===sphere?.55:.67,flatShading:g===leaf,vertexColors:!!g.attributes.color})
if(glow){m.userData.distant=distant;glowList.push(m)}
else if(render.isWebGLRenderer&&!distant&&!road){
m.onBeforeCompile=shader=>{
shader.uniforms.roomFloor={value:baked.texture}
shader.uniforms.roomRadius={value:baked.r}
shader.vertexShader='varying vec3 roomPosition;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nroomPosition=(instanceMatrix*vec4(transformed,1.)).xyz;')
shader.fragmentShader=`
uniform sampler2D roomFloor;
uniform float roomRadius;
varying vec3 roomPosition;
float stoneNoise(vec3 pos){
  vec3 p3=fract(pos*.1031);
  p3+=dot(p3,p3.zyx+31.32);
  return fract((p3.x+p3.y)*p3.z);
}
`+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
vec3 p=roomPosition;
vec3 pigment=diffuseColor.rgb;
float fleck=stoneNoise(floor(p*172.))-.5;
float grain=sin(104.*p.y+5.*sin(p.x*7.+p.z*3.)+4.*sin(11.*p.y));
bool brass=pigment.r>.36 && pigment.g>pigment.r*.30 && pigment.b<pigment.g*.52;
bool lacquer=pigment.r>pigment.g*2.4 && pigment.b<pigment.r*.54;
float inside=1.-smoothstep(17.,24.,p.z);
if(abs(p.y)<.13){
 float shade=texture2D(roomFloor,p.xz/(2.*roomRadius)+.5).r;
 diffuseColor.rgb*=shade*shade*1.19;
 if(lacquer){
   vec2 weave=sin(p.xz*460.);
   diffuseColor.rgb*=1.+.14*fleck+.032*(weave.x+weave.y);
 }else{
   float veins=sin(dot(p.xz,vec2(5.,8.))+2.*sin(7.*p.x+2.*p.z)+.65*sin(16.*p.z+p.x));
   diffuseColor.rgb*=.98+.09*fleck+.028*veins-.062*pow(max(0.,veins),16.);
 }
}else{
 diffuseColor.rgb*=1.+fleck*(lacquer?.042:.092);
 if(lacquer)diffuseColor.rgb*=.985+grain*.032;
 if(p.y>0.&&p.y<.65)diffuseColor.rgb*=.67+.33*smoothstep(0.,.6,p.y);
 if(p.y>0.&&p.y<3.45&&roomRadius<12.) {
   float glow=1.-smoothstep(.04,.82,3.46-p.y);
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.19,1.08,.90),glow);
 }
}
`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=brass?.29:((lacquer&&p.y>.15)?.30:roughnessFactor);
roughnessFactor+=fleck*.03;
`).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
metalnessFactor=brass?.33:metalnessFactor;
`).replace('#include <opaque_fragment>',`
if((brass||lacquer)&&p.y>.15){
  vec3 r=reflect(-normalize(vViewPosition),normal);
  float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
  float shine=pow(abs(r.x),24.)*.16+pow(max(0.,r.y),16.)*.06+edge*.17;
  outgoingLight+=shine*(brass?vec3(1.,.72,.28):vec3(.47,.34,.28));
}
#include <opaque_fragment>
`)
}}
let mesh=new T.InstancedMesh(g,m,items.length);items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});mesh.castShadow=mesh.receiveShadow=!distant&&!glow;mesh.computeBoundingSphere()
mesh.userData.exterior=outdoorBatch
scene.add(mesh)}groups=null}
function roof(x,y,z,w,d,h){
let ridge=(w-d)*.49
for(let side=0;side<4;side++){
let wide=side%2===0,sign=side<2?1:-1,n=Math.ceil((wide?w:d)*4),pts=[],idx=[]
function pos(t,f){let a=wide?t*(ridge+(w/2-ridge)*f):sign*(ridge+(w/2-ridge)*f),b=wide?sign*d/2*f:t*d/2*f
return [x+a,y+h*(1-f)**1.7+.28*h*f**3*Math.abs(t)**5,z+b]}
for(let i=0;i<=n;i++){let t=i*2/n-1
for(let j=0;j<=8;j++){let p=pos(t,j/8),k=pts.length/3;pts.push(...p)
if(j&&i)idx.push(k-10,k-9,k,k,k-1,k-10)
if(j&&(i===0||i===n||wide||j>3))rod(i===0||i===n?gold:0xf19a26,p,pos(t,(j-1)/8),i===0||i===n?.15:.055)
if(j===8&&i){rod(gold,p,pos(t-2/n,1),.15);S(0xffbc45,...p,.13,.13,.13)}
}}
let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();let mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0xe67b18,side:T.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
C(gold,x,y+h,z,.3,ridge*2+.4,.3,0,pi/2)
for(let s of [-1,1])for(let i=0;i<6;i++)S(gold,x+s*(ridge+.1*i),y+h+.025*i*i,z,.48-i*.045,.5-i*.04,.4)
B(wood,x,y-.12,z,w*.94,.3,d*.9);B(teal,x,y-.35,z,w*.9,.28,d*.84)
}
function lantern(x,y,z,s){
  // Suspended from the existing beam. The body and silk pendants share
  // the original scale so their position agrees with the light field.
  C(0x572515,x,y+s*1.173,z,.039*s,.81*s,.039*s)
  hangingLantern(put,x,y,z,s)
}
function rail(x,y,z,len,rot=0,c=stone){for(let a of [.12,.65])B(c,x,y+a,z,len,.09,.1,rot)
for(let i=0;i<=Math.ceil(len/.6);i++){let t=len*(i/Math.ceil(len/.6)-.5);C(c,x+t*cos(rot),y+.35,z-t*sin(rot),.105,.7,.105)}}
function outside(){
landscape()
const detail=render.isWebGLRenderer,ruby=0xad3024,lacquer=0x76251e,pine=0x17554f,bronze=0x986736,ochre=0xe4a949,ivory=0xe1d6c0
const bead=(c,x,y,z,d,h=d,w=d)=>put(leaf,c,x,y,z,d,h,w)
// The old oval footprint obscured both upper turns and the top of the stairs.
B(0x917563,0,-.55,-1.91,35.7,1.15,26.90)
B(0xc7b9a5,0,.04,-1.91,35.65,.15,26.92)
B(wood,0,8,-2,29,16,15)
// Recessed glazing, cantilevered balcony slabs and deep-red lattice balustrades.
for(let side=0;side<4;side++){
let a=side*pi/2,l=side%2?17:31,r=side%2?15.5:8.5,n=side%2?7:13
function box(c,t,y,f,w,h,d,angle=0){B(c,t*cos(a)+f*sin(a),y,-2-t*sin(a)+f*cos(a),w,h,d,a,angle)}
for(let i=0;i<10;i++){
let y=3+1.32*i
box(lacquer,0,y,r-.42,l,.17,1.55)
box(0xc65434,0,y+.075,r+.34,l,.038,.09)
box(0x511e1e,0,y-.096,r+.28,l,.036,.13)
box(ruby,0,y+.555,r+.23,l,.071,.105)
box(0x92281f,0,y+.395,r+.216,l,.042,.065)
for(let j=0;j<n;j++){let t=l*((j+.5)/n-.5)
let pane=pick([0x3e3634,0x483934,0x364447,0x534b46,0x72513f,0x394247,0x362b2d,light])
box(pane,t,y+.7,r-.94,l/n-.22,1.14,.09)
box(0x472521,t,y+.7,r-.86,.069,1.14,.1)
box(0xbd412d,t,y+.245,r+.255,.22,.22,.075,pi/4)
box(ochre,t,y+.25,r+.302,.094,.094,.028,pi/4)
for(let s of [-1,1]){
box(red,t+s*.197,y+.247,r+.222,.055,.31,.059)
box(red,t+s*.59,y+.31,r+.222,.067,.46,.069)
box(red,t+s*.59,y+.229,r+.222,.75,.047,.058)
if(detail){
box(0xb62d1f,t+s*.398,y+.322,r+.222,.042,.17,.049)
box(0xb62d1f,t+s*.79,y+.15,r+.222,.042,.17,.049)
box(bronze,t+s*.59,y+.587,r+.232,.072,.036,.095)
box(lacquer,t+s*.92,y+.685,r-.76,.142,1.18,.35)
box(0x42231e,t+s*.32,y+.776,r-.862,.043,.94,.039)
box(0xaa2c20,t+s*.81,y+1.135,r+.064,.5,.105,.13,-s*.45)
}}}}
for(let j=0;j<=n;j++){let t=l*(j/n-.5),x=t*cos(a)+(r+.34)*sin(a),z=-2-t*sin(a)+(r+.34)*cos(a)
C(red,x,8.45,z,.49,16.8,.49);C(0x50433b,x,.39,z,.69,.62,.69)
put(rib,ochre,x,.738,z,.6,.08,.6)
for(let k=0;k<4;k++)box([ochre,pine,ruby,teal][k],t,16.23+k*.25,r+.42,.72+k*.42,.22,.95+k*.34)
if(j<n){
let m=t+l/n/2
box(0x14464c,m,16.47,r+.46,l/n,.76,.38)
box(ochre,m,16.48,r+.68,.38,.38,.1,pi/4)
box(pine,m,16.48,r+.74,.27,.27,.1,pi/4)
for(let s of [-1,1]){
box(ochre,m+s*.504,16.48,r+.71,.48,.036,.067,s*.37)
if(detail){box(gold,m+s*.51,16.43,r+.71,.48,.03,.04,-s*.37);box(pine,m+s*.66,16.76,r+.83,.26,.29,.37)}
}
if(side||Math.abs(m)>4.6){
box(0x354244,m,1.53,r-.91,l/n-.15,2.51,.21)
for(let u of [-1,0,1])box(bronze,m+u*.54,1.53,r-.77,.045,2.45,.085)
box(ochre,m,2.15,r-.76,l/n,.049,.091)
}}}
box(ochre,0,16,r+.45,l+.8,.092,.28);box(pine,0,2.8,r+.5,l+.8,.32,.34)
for(let y of [2.61,2.99,16.91])box(ochre,0,y,r+.62,l+.75,.047,.17)
}
roof(0,17.5,-2,36,22,4.8)
// Paired ridge ends, gilded beast silhouettes and ceramic hip crests.
for(let s of [-1,1]){
bead(0xc97c1c,s*7.08,22.69,-2,.76,1.05,.6)
bead(gold,s*7.28,23.03,-2,.38,.55,.37)
for(let q of [-1,1]){
for(let j=0;j<9;j++){
let f=.91-j*.027,x=s*(6.86+11.14*f),z=-2+q*11*f,y=17.5+4.8*(1-f)**1.7+1.344*f**3
bead(0xce801d,x,y+.165,z,.29,.415,.27)
bead(gold,x+s*.052,y+.374,z+q*.055,.19,.22,.19)}
rod(0xffba3f,[s*17.87,18.86,-2+q*10.87],[s*18.12,19.41,-2+q*11.12],.135)
}}
// Brass-framed entrance, drive-through canopy and painted brackets.
B(0x392b29,0,1.53,5.56,9.28,2.97,.17)
for(let i=-2;i<=2;i++){
let x=i*1.73
B(i===0?light:0x554438,x,1.55,5.68,1.61,2.72,.12)
for(let j of [-.826,0,.826])B(bronze,x+j,1.57,5.81,.068,2.76,.12)
for(let y of [1.28,2.43])B(ochre,x,y,5.84,1.7,.046,.067)}
for(let s of [-1,1]){
for(let z of [7.5,10.34]){
let x=s*4.75
C(red,x,2.06,z,.49,4.12,.49);C(0x423937,x,.41,z,.69,.6,.69)
for(let y of [.73,3.44,3.6])put(rib,gold,x,y,z,.59,.088,.59)
lantern(s*4.05,3,z,.64)}
for(let j=0;j<3;j++){let x=s*(6.56+j*2.29)
put(rib,0x8c6753,x,.455,11.86,.64,.71,.64)
for(let k=0;k<7;k++)bead(k%2?0x426334:0x5b7d40,x+.34*sin(k*2.4),1.15+.25*sin(k*.82),11.86+.3*cos(k*2.4),.83,.93,.82)}
}
roof(0,4.5,8.7,12,6,1.85)
B(pine,0,3.845,10.655,10.49,.43,.54)
for(let j=-7;j<=7;j++){
let x=j*.708
B(ochre,x,3.88,10.96,.18,.18,.09,0,pi/4)
for(let s of [-1,1])B(teal,x+s*.129,4.04,11.1,.41,.115,.49,0,s*.46)}
for(let y of [3.63,4.07])B(gold,0,y,10.98,10.52,.056,.095)
B(0x987965,0,.144,8.34,9.31,.06,5.84)
B(0x872220,0,.187,8.43,3.64,.039,6)
for(let s of [-1,1]){
B(ochre,s*1.73,.21,8.41,.04,.021,5.96)

for(let j=0;j<16;j++){
let x=s*17.1,z=7-j*1.02;B(ivory,x,.45,z,.156,.7,.158)
B(ivory,x,.803,z,.185,.119,1.035)}
}
// Arrival lane: yellow city taxi and cream hotel minibus.
function vehicle(x,z,coach){
let w=coach?3.87:2.23,d=coach?1.03:.83,c=coach?0xf2e9d8:0xeaae1a,glazing=0x263338
B(0x3f3933,x,.161,z,w*.956,.014,d*.91)
B(c,x,.468,z,w,.39,d)
B(0x322e28,x,.31,z,w+.023,.09,d*.96)
if(coach){
B(c,x,.894,z,w-.06,.714,d-.04)
B(glazing,x,.948,z,w-.027,.433,d-.026)
for(let j=-3;j<=3;j++)B(0x403d39,x+.535*j,.945,z,.071,.469,d-.01)
B(ruby,x,.576,z,w+.018,.12,d+.012);B(ivory,x,1.304,z,2.54,.12,.86)
}else{
B(glazing,x+.04,.724,z,1.28,.225,.759);B(c,x+.042,.865,z,1.09,.097,.732)
B(light,x+.09,.956,z,.286,.098,.235)
for(let s of [-1,1]){
B(glazing,x+.04+s*.64,.729,z,.27,.058,.724,0,-s*.84)
B(c,x+s*.58,.736,z,.079,.311,.774,0,s*.48)}
B(0x211d1b,x+.028,.731,z,.051,.239,.776)}
for(let t of [-1,1]){
for(let s of [-1,1]){
let u=x+w*.324*s,v=z+d*.48*t
put(rib,0x251f1e,u,.342,v,.357,.122,.357,0,0,pi/2)
put(rib,0xb3ada1,u,.342,v+.07*t,.176,.017,.176,0,0,pi/2)}
B(light,x-w*.5,.539,z+t*d*.34,.038,.094,.158);B(red,x+w*.5,.539,z+t*d*.34,.038,.094,.158)}}
vehicle(3.92,12.39,false);vehicle(-7.08,12.44,true)
for(let i=0;i<14;i++){
let x=(rnd()-.5)*16,z=8+rnd()*2.5
B(0x302930,x,.32,z,.152,.39,.116)
B(pick([teal,red,wood,ink,ivory]),x,.615,z,.236,.318,.16)
bead(0xd49b7c,x,.86,z,.17,.21,.17);bead(0x362629,x,.93,z,.187,.115,.193)}
}
function interior(){
let lobby=mode===1,L=lobby?18:9,H=lobby?13:7
B(0xe8c59a,0,-.18,0,L*2,.36,L*2);B(wood,0,H+.15,0,L*2,.3,L*2)
for(let i=-L;i<=L;i+=2){
B(0xb49272,i,.005,0,.022,.01,L*2);B(0xb49272,0,.005,i,L*2,.01,.022)
B(teal,i,H-.12,0,.16,.26,L*2);B(gold,0,H-.14,i,L*2,.2,.13)
for(let j=-L;j<L;j+=2){B(red,i+1,H-.06,j+1,1.65,.16,1.65);B(gold,i+1,H-.15,j+1,1,.05,1,pi/4);D(teal,i+1,H-.2,j+1,.74,.1,.74);D(gold,i+1,H-.28,j+1,.36,.1,.36)}
}
for(let s=0;s<4;s++){
let a=s*pi/2
function wall(c,u,y,r,w,h,d){B(c,u*cos(a)+r*sin(a),y,r*cos(a)-u*sin(a),w,h,d,a)}
if(lobby&&!s){
for(let v of [-1,1]){
wall(wood,v*10.5,H/2,L,15,H,.3)
block(v*10.5,L,15,.3)}
wall(wood,0,8.6,L,6,8.8,.3)
}else wall(wood,0,H/2,L,L*2,H,.3)
for(let j=-L+1.5;j<L;j+=3){
if(lobby&&!s&&Math.abs(j)<3)continue
wall(light,j,H*.49,L-.2,2.65,H*.62,.15)
for(let i=-3;i<=3;i++)wall(wood,j+i*.37,H*.49,L-.31,.06,H*.63,.1)
for(let i=0;i<=8;i++)wall(wood,j,H*(.18+.077*i),L-.32,2.7,.055,.1)
wall(red,j,1,L-.22,2.52,1.4,.13)
}
for(let j=-L+3;j<L;j+=6){
if(lobby&&!s&&Math.abs(j)<=3)continue
let x=j*cos(a)+(L-1)*sin(a),z=(L-1)*cos(a)-j*sin(a)
C(red,x,H/2,z,.75,H,.75);C(gold,x,H-.7,z,.9,.3,.9)
lantern(x-sin(a),H-1.7,z-cos(a),1.1)}
}
if(lobby){
entrance()
for(let s of [-1,1])for(let z of [-12,-4,4,12]){
let x=s*7;C(red,x,6.5,z,1.18,13,1.18);C(stone,x,.45,z,1.6,.9,1.6)
for(let i=0;i<5;i++)B([gold,teal,red,gold,teal][i],x,11.6+i*.26,z,1.45+i*.39,.27,1.45+i*.39)
lantern(s*5,9.8,z,1.38)}
B(red,0,.035,6,7,.06,23)
for(let s of [-1,1]){B(gold,s*3.3,.08,6,.1,.03,23);B(wood,s*13,4,0,7,.5,36);rail(s*9.6,4.23,0,35,pi/2)}
for(let i=0;i<21;i++){let z=-4-i*.44,y=.2*i;B(stone,0,y,z,11,.39,.5);B(red,0,y+.03,z,9.5,.39,.52);for(let s of [-1,1]){C(stone,s*5.25,y+.6,z,.24,1.2,.24);S(gold,s*5.25,y+1.25,z,.3,.3,.3)}}
B(wood,0,4,-15.5,36,.4,5);B(0xa32321,0,4.206,-15.5,9.56,.016,5.01)
for(let s of [-1,1])rail(7.45*s,4.21,-13.16,4.37)
for(let i=0;i<21;i++){
 let z=-3.733-.44*i,y=.2*i
 B(0x711615,0,y+.025,z,9.43,.176,.019)
 B(0xd7a056,0,y+.225,z,9.47,.015,.018)
 for(let s of [-1,1])B(gold,4.46*s,y+.227,z-.25,.052,.025,.48)
}
for(let s of [-1,1]){
 for(let x of [3.04,3.17])B(0xe5b969,s*x,.079,6,.035,.006,23)
 for(let j=-5;j<=16;j++){
   B(0xc08447,s*3.1,.085,j,.143,.009,.143,pi/4)
   B(0x921f1b,s*3.1,.091,j,.094,.007,.094,pi/4)
 }
}

for(let i=0;i<5;i++){let a=i*pi*.4,x=cos(a)*2.3,z=sin(a)*2.3
for(let j=0;j<5;j++)D([gold,teal,gold,red,gold][j],x,12.48-j*.09,z,4.4-j*.55,.11,4.4-j*.55)
for(let j=0;j<16;j++)S(light,x+1.65*cos(j*pi/8),12.15,z+1.65*sin(j*pi/8),.22,.22,.22)}
D(teal,0,12,0,4,.2,4);D(gold,0,11.84,0,3.5,.2,3.5);S(light,0,11.7,0,1.6,1,1.6)
for(let y of [.11,.2,.83,.92])D(0x754120,0,y,1,2.4,.053,2.4)
for(let y of [.145,.855])D(0xddaf6e,0,y,1,2.415,.037,2.415)
D(wood,0,.5,1,2.3,1,2.3);D(gold,0,1,1,2.6,.1,2.6);S(teal,0,1.65,1,1.55,1.6,1.55)
for(let i=0;i<12;i++){
 let a=i*pi/6
 B(0x955537,1.15*cos(a),.49,1+1.15*sin(a),.079,.61,.115,-a)
}
for(let [r,y] of [[1.07,1.09],[1.52,1.46],[1.57,1.62],[.9,2.25],[.94,2.32]]) D(gold,0,y,1,r,.038,r)
for(let i=0;i<54;i++){
 let a=i*2.4,x=cos(a)*(.53+rnd()),z=1+sin(a)*(.53+rnd())
 put(leaf,pick([0x3e7034,0x1b4b29,0x54693c]),x,2.14+rnd()*.68,z,.52,.09,.24,-a,.32)
}
for(let i=0;i<(render.isWebGLRenderer?93:53);i++){let x=rnd()*3-1.5,z=rnd()*3-.5,y=3.8-rnd()-.3*(x*x+(z-1)**2);rod(0x356742,[0,2,1],[x,y,z],.04);for(let t=0;t<5;t++)S(pick([0xff86a4,0xc93068,0xffcfbf]),x+.09*cos(t*1.257),y+.09*sin(t*1.257),z,.16,.17,.08);S(gold,x,y,z+.045,.064,.055,.06)}
}else dining()
}
function dining(){
const ivory=0xfff3dc,blue=0x294b82
D(red,0,.03,0,12,.05,12);D(gold,0,.06,0,11,.02,11);D(0x98231a,0,.08,0,10.8,.02,10.8)
D(wood,0,1,0,2,2,2);D(ivory,0,1.9,0,6,.55,6);D(gold,0,1.67,0,6.02,.06,6.02);D(0x98b7a4,0,2.2,0,3.95,.1,3.95)
function plate(x,z,r,y){D(blue,x,y,z,r,.05,r);D(ivory,x,y+.03,z,r*.94,.05,r*.94);D(blue,x,y+.06,z,r*.74,.02,r*.74);D(ivory,x,y+.08,z,r*.7,.03,r*.7)}
for(let i=0;i<8;i++){let a=i*pi/4,x=sin(a),z=cos(a)
B(wood,x*3.55,1,z*3.55,1.45,.19,1.3,a);B(red,x*3.55,1.14,z*3.55,1.36,.18,1.22,a)
for(let s of [-.58,.58])for(let r of [3.05,4.06]){let h=r>4?2.76:1;C(wood,x*r+z*s,h/2,z*r-x*s,.1,h,.1)}
for(let j=0;j<3;j++)B(wood,x*4.06,1.5+j*.55,z*4.06,1.33,.12,.12,a)
B(gold,x*4.06,2.05,z*4.06,.36,.43,.15,a)
plate(x*2.52,z*2.52,.69,2.2)
for(let j of [.43,.5])B(ink,x*2.49+z*j,2.24,z*2.49-x*j,.035,.04,.82,a)
let u=x*2.29-z*.53,v=z*2.29+x*.53
D(ivory,u,2.34,v,.34,.3,.34);D(blue,u,2.44,v,.35,.035,.35);D(0xbb611c,u,2.495,v,.29,.012,.29)}
for(let j of [-1,1]){let x=j*.91,z=j*.54;D(0xba6326,x,2.43,z,1.58,.36,1.58);D(0xf3be69,x,2.61,z,1.59,.06,1.59);D(0xac6c38,x,2.65,z,1.46,.02,1.46)
for(let i=0;i<6;i++){let a=i*pi/3,u=x+.47*cos(a),v=z+.47*sin(a)
if(j>0){B(stone,u,2.79,v,.385,.28,.385,-a);for(let k=0;k<8;k++)S(0x792e22,u+.25*(rnd()-.5),2.93,v+.25*(rnd()-.5),.068,.05,.073)}
else{S(ivory,u,2.78,v,.45,.34,.45);for(let k=0;k<9;k++)S(stone,u+.09*cos(k*.7),2.9,v+.09*sin(k*.7),.095,.17,.095)}}}
plate(.7,-.75,1.35,2.3);for(let j=0;j<35;j++)S(pick([0x538132,0x91b336,0x345726]),.7+rnd()*.67-.34,2.42+rnd()*.14,-1.3+rnd()*.7,.17,.14,.53,rnd()*pi)
S(ivory,-.82,2.65,1,.94,.8,.94);for(let y of [2.46,2.79,3])D(blue,-.82,y,1,y===3?.58:.91,.055,y===3?.58:.91);S(blue,-.82,3.1,1,.18,.17,.18);rod(ivory,[-.6,2.52,1],[-.09,2.94,1],.16)
for(let j=0;j<16;j++)S(blue,-1.27+.26*cos(j*.39),2.69+.26*sin(j*.39),1,.13,.13,.13)
}
function software(){
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
let previous, vertices, indices, objects, projected, image, colorBuffer, depth, shadowAt
let width,height,moving,mirrorDepth
const matrix=new T.Matrix4(),frustum=new T.Frustum()
const clip=new Float64Array(16)
// Store transformed vertices once per instance, retaining the shared indices.
// Every record is a bounding sphere, vertex range, index range, tint and flags.
function prepare(sc){
  const meshes=sc.children.filter(m=>m.isMesh&&m.geometry?.attributes.position)
  let nv=0,ni=0,no=0
  for(const m of meshes){
    const g=m.geometry,n=m.count||1
    no+=n;nv+=g.attributes.position.count*n;ni+=(g.index?.count??g.attributes.position.count)*n
  }
  vertices=new Float32Array(nv*4);indices=new Uint32Array(ni)
  objects=new Float32Array(no*10);projected=new Float32Array(nv*4)
  const mat=new T.Matrix4(),normalMat=new T.Matrix3(),tint=new T.Color()
  const center=new T.Vector3(),v=new T.Vector3(),normal=new T.Vector3(),sunward=sun.position.clone().sub(sun.target.position).normalize()
  nv=ni=no=0
  for(const m of meshes){
    const g=m.geometry,idx=g.index?.array,p=g.attributes.position,n=g.attributes.normal
    if(!g.boundingSphere)g.computeBoundingSphere()
    const rounded=g.type==='CylinderGeometry'||g.type==='SphereGeometry'||g.type==='TorusGeometry'
    for(let j=0;j<(m.count||1);j++){
      if(m.isInstancedMesh){m.getMatrixAt(j,mat);m.getColorAt(j,tint)}
      else{mat.copy(m.matrixWorld);tint.copy(m.material.color)}
      normalMat.getNormalMatrix(mat)
      center.copy(g.boundingSphere.center).applyMatrix4(mat)
      let radius=0,rgb=tint.getHex(),distance=Math.hypot(center.x,center.z-(mode===1?18:mode===3?-8:0))
      const distant=distance>37,glow=rgb===light
      const fog=mode===0?Math.min(.86,Math.max(0,(distance-49)/137)):Math.min(.83,Math.max(0,(distance-125)*.000214))
      if(fog>0&&!glow)rgb=(Math.round((rgb>>16)*(1-fog)+187*fog)<<16)|(Math.round(((rgb>>8)&255)*(1-fog)+205*fog)<<8)|Math.round((rgb&255)*(1-fog)+229*fog)
      let start=nv
      for(let k=0;k<p.count;k++){
        v.fromBufferAttribute(p,k).applyMatrix4(mat)
        radius=Math.max(radius,center.distanceToSquared(v))
        if(n)normal.fromBufferAttribute(n,k).applyNormalMatrix(normalMat)
        else normal.set(0,1,0)
        let N=normal.dot(sunward)
        if(!m.isInstancedMesh)N=Math.abs(N)
        let shade=distant&&mode!==0?.69+.14*normal.y+.48*Math.max(0,N):.575+.164*normal.y+.59*Math.max(0,N)
        if(rounded&&!distant){
          const spec=Math.max(0,-.48*normal.x+.18*normal.y+.858*normal.z)
          const s2=spec*spec,s4=s2*s2,s8=s4*s4
          shade+=.31*s8*s8+.055
        }
        if(mode===0)shade+=.046
        if(mode===3&&Math.abs(center.z)>1.58&&Math.abs(center.z)<4.93&&center.x>-3.9&&center.x<2.7){
          // Diffuse downlights give the porcelain softer highlights than direct sun.
          shade=.82+.136*normal.y+.074*normal.x+.065*N+Math.min(.115,shade*.081)
          if(rounded)shade+=.052
        }
        let loc=nv*4
        vertices[loc]=v.x;vertices[loc+1]=v.y;vertices[loc+2]=v.z
        if(g.userData.carved)shade*=Math.sqrt(g.attributes.color.getX(k))
        vertices[loc+3]=glow?1:shade*(1-fog)+fog
        nv++
      }
      const first=ni,total=idx?idx.length:p.count
      for(let k=0;k<total;k++)indices[ni++]=4*(start+(idx?idx[k]:k))
      let o=no++*10
      objects[o]=center.x;objects[o+1]=center.y;objects[o+2]=center.z;objects[o+3]=Math.sqrt(radius)
      objects[o+4]=4*start;objects[o+5]=4*nv;objects[o+6]=first;objects[o+7]=ni
      objects[o+8]=rgb;objects[o+9]=(m.isInstancedMesh?1:0)+(g.userData.tips?4:0)+((rounded&&!distant||g.type==='BufferGeometry'&&m.isInstancedMesh)&&!glow?2:0)
    }
  }
  shadowAt=castSun(vertices,indices,objects,mode)
  previous=sc
}
function raster(x,y,z,l,x1,y1,z1,l1,x2,y2,z2,l2,rgb,flags){
  const u=x1-x,v=y1-y,s=x2-x,t=y2-y,det=u*t-v*s
  if(Math.abs(det)<.018||(flags&1)&&det>0)return
  let xMin=Math.max(0,Math.ceil(Math.min(x,x1,x2))),xMax=Math.min(width-1,Math.max(x,x1,x2)|0)
  let yMin=Math.max(0,Math.ceil(Math.min(y,y1,y2))),yMax=Math.min(height-1,Math.max(y,y1,y2)|0)
  if(xMin>xMax||yMin>yMax||Math.max(x,x1,x2)<0||Math.max(y,y1,y2)<0)return
  const glow=rgb===light, k=dark&&!glow?(mode===2?.73:mode===3?.68:.49):1
  const R=(rgb>>16)*k*(dark&&!glow?.88:1.045),G=((rgb>>8)&255)*k,B=(rgb&255)*k*(dark&&!glow?1.41:.932)
  const zX=((z1-z)*t-(z2-z)*v)/det, zY=((z2-z)*u-(z1-z)*s)/det
  const smooth=!!(flags&2), lX=smooth?((l1-l)*t-(l2-l)*v)/det:0,lY=smooth?((l2-l)*u-(l1-l)*s)/det:0
  const shade=(l+l1+l2)/3,col=rgb===0xa6b7b9?0xfea9b4ad:0xff000000|(Math.min(255,B*shade)<<16)|(Math.min(255,G*shade)<<8)|Math.min(255,R*shade)
  // Intersect each row with the three edges. This avoids scanning huge empty
  // bounding boxes for clipped walls, narrow rails and oblique trim.
  const edge1=u/v,edge2=s/t,edge3=(x2-x1)/(y2-y1)
  for(let yy=yMin;yy<=yMax;yy++){
    let low=Infinity,high=-Infinity
    if(v&&((yy>=y&&yy<=y1)||(yy>=y1&&yy<=y)))low=high=x+(yy-y)*edge1
    if(t&&((yy>=y&&yy<=y2)||(yy>=y2&&yy<=y))){
      let e=x+(yy-y)*edge2;low=Math.min(e,low);high=Math.max(e,high)}
    if(y2!==y1&&((yy>=y1&&yy<=y2)||(yy>=y2&&yy<=y1))){
      let e=x1+(yy-y1)*edge3;low=Math.min(e,low);high=Math.max(e,high)}
    const left=Math.max(xMin,Math.ceil(low-1e-4)),right=Math.min(xMax,Math.floor(high+1e-4))
    let d=z+zX*(left-x)+zY*(yy-y),lit=l+lX*(left-x)+lY*(yy-y)
    for(let p=yy*width+left,end=yy*width+right;p<=end;p++,d+=zX,lit+=lX){
      if(d<=depth[p])continue
      depth[p]=d
      colorBuffer[p]=smooth?0xff000000|(Math.min(255,B*lit)<<16)|(Math.min(255,G*lit)<<8)|Math.min(255,R*lit):col
    }
  }
}
function triangle(a,b,c,rgb,flags){
  const q=projected
  if(q[a+2]>=.05&&q[b+2]>=.05&&q[c+2]>=.05){
    raster(q[a],q[a+1],1/q[a+2],q[a+3],q[b],q[b+1],1/q[b+2],q[b+3],q[c],q[c+1],1/q[c+2],q[c+3],rgb,flags)
    return
  }
  if(q[a+2]<.05&&q[b+2]<.05&&q[c+2]<.05)return
  let end=0
  for(let j=0;j<3;j++){
    let i=j===0?a:j===1?b:c,k=j===0?b:j===1?c:a
    let d=q[i+2],next=q[k+2]
    if(d>=.05){clip[end++]=q[i];clip[end++]=q[i+1];clip[end++]=1/d;clip[end++]=q[i+3]}
    if((d>=.05)!==(next>=.05)){
      const f=(.05-d)/(next-d),A=(1-f)*d*20,B=f*next*20
      clip[end++]=q[i]*A+q[k]*B;clip[end++]=q[i+1]*A+q[k+1]*B;clip[end++]=20
      clip[end++]=q[i+3]+f*(q[k+3]-q[i+3])
    }
  }
  for(let i=8;i<end;i+=4)raster(clip[0],clip[1],clip[2],clip[3],clip[i-4],clip[i-3],clip[i-2],clip[i-1],clip[i],clip[i+1],clip[i+2],clip[i+3],rgb,flags)
}
// Only shade visible mirror pixels. The temporary depth buffer protects the
// frame, faucet and any object between the eye and the glass.
function vanityReflection(camera,mirrors){
  if(!colorBuffer.includes(0xfea9b4ad))return
  const eye=camera.position
  const mirror=mirrors.find(m=>m.sign*(eye.z-m.z)>0&&Math.abs(eye.x-m.x)<3.55)
  if(!mirror)return
  const {z,sign}=mirror,e=matrix.elements,t=vertices,q=projected,o=objects
  if(mirrorDepth?.length!==depth.length)mirrorDepth=new Float32Array(depth.length)
  for(let i=0;i<depth.length;i++)mirrorDepth[i]=colorBuffer[i]===0xfea9b4ad?0:Infinity
  const surfaceDepth=depth
  depth=mirrorDepth
  for(let i=0;i<o.length;i+=10){
    const dist=(o[i+2]-z)*sign
    if(dist<=.007||dist>7||Math.abs(o[i]-mirror.x)>6.3||o[i+8]===0xa6b7b9)continue
    for(let j=o[i+4];j<o[i+5];j+=4){
      const a=t[j],b=t[j+1],c=2*z-t[j+2],d=e[3]*a+e[7]*b+e[11]*c+e[15]||1e-8
      q[j]=width*.5*(1+(e[0]*a+e[4]*b+e[8]*c+e[12])/d)
      q[j+1]=height*.5*(1-(e[1]*a+e[5]*b+e[9]*c+e[13])/d)
      q[j+2]=d;q[j+3]=t[j+3]*.82
    }
    for(let j=o[i+6];j<o[i+7];j+=3)triangle(indices[j],indices[j+2],indices[j+1],o[i+8],o[i+9])
  }
  depth=surfaceDepth
}
function surfaces(camera){
  if(!baked)return
  const {pixels,sc,n}=baked,mat=camera.matrixWorld.elements,proj=camera.projectionMatrix.elements
  const dx=2/width/proj[0],dy=2/height/proj[5],rx=dx*mat[0],ry=dx*mat[1],rz=dx*mat[2]
  const cx=mat[12],cy=mat[13],cz=mat[14],data=image.data
  const inside=mode!==0
  const {data:lamp,n:side,s:ls,z0}=lampMap,leaves=leafDetail(T).data
  const outdoors=mode===1||mode===0
  const mayShade=outdoors&&!dark&&shadowAt
  const maxDepth=outdoors?.0036:.022
  const offsets=[2,2*width,4*width+4,4*width-4,10,10*width,14*width+14,14*width-14]
  for(let y=0;y<height;y++){
    let v=(height*.5-y)*dy
    let X=v*mat[4]-mat[8]-rx*width*.5,Y=v*mat[5]-mat[9]-ry*width*.5,Z=v*mat[6]-mat[10]-rz*width*.5
    for(let x=0,p=y*width;x<width;x++,p++){
      let d=depth[p]
      if(d<(mode===0?.00055:maxDepth))continue
      let wx=cx+(X+x*rx)/d,wy=cy+(Y+x*ry)/d,wz=cz+(Z+x*rz)/d
      let gain=1,warm=0,lightPool=0
      const lobby=mode===1&&wz>=-18&&wz<18.25&&wy<13.1&&Math.abs(wx)<18
      const portico=mode===1&&wz>=18&&wz<27.4&&Math.abs(wx)<7.68&&wy<5.7
      const emitter=(colorBuffer[p]&0xffffff)===0x7cdbff
      const exterior=outdoors&&!lobby
      if(exterior&&!emitter){
        if(mayShade){
          const shade=shadowAt(wx,wy,wz)
          gain*=1.025-.321*shade
          warm+=.012-.093*shade
          if(portico)gain*=1.06
        }
        const i=(Math.floor(wx*ls+side*.5)),j=Math.floor((wz-z0)*ls+side*.5)
        if(i>=0&&i<side&&j>=0&&j<side){
           const off=(i+j*side)*4
           if(dark){
             const ix=wx*ls+side*.5-i,iz=(wz-z0)*ls+side*.5-j
             const u=off+(i+1<side?4:0),v=off+(j+1<side?4*side:0)
             lightPool=((lamp[off]*(1-ix)+lamp[u]*ix)*(1-iz)+(lamp[v]*(1-ix)+lamp[v+u-off]*ix)*iz)/255
             if(wy>6)lightPool*=.08
           }
           if(wy<.51)gain*=1-lamp[off+1]*.00094
        }
        if(dark){
          // Architectural uplights at the tiled gate and the facade balconies.
          const gate=mode===1?156.65:50.755,sc=mode===1?1:.30
          const gateDepth=(wz-gate)/sc,faceDepth=mode===1?wz-19.68:(wz-6.72)/.30
          if(Math.abs(gateDepth)<3&&Math.abs(wx/sc-2.2)<16)lightPool+=.75/(1+.28*gateDepth*gateDepth)
          if(Math.abs(faceDepth)<6&&wy>0)lightPool+=1.01/(1+.23*faceDepth*faceDepth)
          if(portico)lightPool+=.27
          lightPool=1.22*lightPool/(1+.36*lightPool)
        }
        if(data[p*4+1]>data[p*4]*1.09&&data[p*4+1]>data[p*4+2]*1.1){
          const s=mode===0?3.333:1
          const a=(wx+.491*wz-.251*wy)*s,b=(wz+.733*wy-.312*wx)*s
          const low=leaves[(Math.floor(a*12)&255)+((Math.floor(b*14)&255)<<8)]
          const high=leaves[(Math.floor((wz-.63*wy)*s*58)&255)+((Math.floor((wx+.57*wy)*s*62)&255)<<8)]
          const close=Math.min(1,d*(mode===0?46:35))
          gain*=1+((low-125)*.0029+(high-125)*.0044*close)*(mode===0?.45:1)
          warm+=(low-124)*.00083
        }
        if(!moving&&d>.014&&wy<.3&&wz>26&&mode===1){
          // Fine asphalt variation anchored to world coordinates.
          let noise=Math.imul((wx*48|0)^Math.imul(wz*48|0,776531),197342969)
          gain*=.961+((noise^(noise>>>15))&255)*.000301
        }
      }
      if(Math.abs(wy)<.13&&(!outdoors||wz<34)){
        let u=Math.floor(n*.5+wx*sc),q=Math.floor(n*.5+wz*sc)
        if(u>=0&&q>=0&&u<n&&q<n)gain=pixels[(u+q*n)*4]/225
      }
      if(!emitter){
        if(lobby){
          const wall=Math.min(18-Math.abs(wx),18-Math.abs(wz))
          const centre=1/(1+.019*(wx*wx+(wz-1)*(wz-1)))
          const bounce=1/(1+.06*wall*wall)
          const threshold=1/(1+.051*(wx*wx+(wz-18)*(wz-18)))
          gain*=(dark?1.28:.71)+centre*(dark?.86:.31)+bounce*(dark?.46:.23)+threshold*.29
          warm+=(dark?.163:.055)+bounce*.035
        }else if(mode===2||mode===3){
          if(dark)warm+=.102
          if(mode===2){
            gain*=.87+.36/(1+.08*(wx*wx+wz*wz))
            warm+=.063
          }
        }
      }
      if(mode===3&&wx>-3.82&&wx<2.64&&Math.abs(wz)>1.6&&Math.abs(wz)<4.79&&(wz<0||wx< -1.075)&&!emitter){
        const near=1/(1+1.5*(Math.abs(wz)-1.97)**2+1.6*(wy-1.83)**2)
        gain*=(dark?1.22:.923)+.21*near
        if(Math.abs(wy-.065)<.002)gain*=1.3
        if(wy>.1&&wy<2.65&&data[p*4]>130&&Math.abs(wx+1)>.07){
          const a=wx*8+wy*4+wz*6+1.3*sin(wy*13+wx*3)+.31*sin(wz*17+wy*21+wx*9)
          gain*=1+.018*sin(a)-.063*Math.max(0,1-7*Math.abs(sin(a*.45)))
        }
      }
      if(!moving&&d>.009&&!emitter){
        if(inside&&wy>=0&&wz<25.85&&wz>=-18&&(mode!==1||lobby||portico)){
          const atFloor=1/(1+wy*wy*10)
          const roofY=(mode===1?(wz<18?13:5.3):mode===2?7:3.4)-wy
          const atCeiling=1/(1+roofY*roofY*5)
          gain*=1-.14*atFloor-.11*atCeiling
          if(mode===3){
            let lampZ=wz>1.5?Math.min(Math.abs(wz-2.96),Math.abs(wz-5.99)):wx<0?Math.abs(wz+4.75):Math.min(Math.abs(wz+3.18),Math.abs(wz+6.28))
            let lampX=Math.abs(wx)-8.3,dy=wy-1.34
            let lamplight=1/(1+lampX*lampX+dy*dy+lampZ*lampZ)
            gain*=.92+.17*Math.min(1,Math.max(0,-wz*.123))+.38*lamplight
            warm=lamplight*.12
            if(wy>2.28){
              let gap=wz>0?Math.abs(wz-4):Math.min(Math.abs(wz+4),Math.abs(wz+7))
              let bx=Math.min(Math.abs(wx+5),Math.abs(wx-2),Math.abs(wx-7))
              if(Math.abs(wz)<1.45){gap=Math.abs(wz);bx=Math.abs(wx-2*Math.round(wx*.5))}
              gain+=.38/(1+10*(gap*gap+bx*bx))
            }
          }else if(mode===1){
            let front=wz-18
            gain*=.98+.08/(1+.06*(wx*wx+front*front))
            warm+=.012
          }
        }
        // Symmetric inverse-depth differences cancel linear perspective ramps.
        // Rounded cutoff rejects silhouettes and keeps the effect at contacts.
        if(x>14&&x<width-15&&y>14&&y<height-15){
          let occlusion=0
          for(let k=0;k<8;k++){
            let off=offsets[k],a=depth[p-off]-d,b=depth[p+off]-d
            const r=k<2?2:k<4?6:k<6?10:19
            let span=d*r*dy,delta=(a+b)/span
            if(delta>.13){
              let falloff=1-(Math.abs(a)+Math.abs(b))/(span*7.5)
              if(falloff>0)occlusion+=Math.min(1,delta*.92)*falloff
            }
          }
          gain*=1-Math.min(.41,occlusion*.122)
        }
        let grain=(Math.imul(p+1,747796405)>>>0)
        gain*=.978+((Math.imul(grain^(grain>>>12),2246822519)>>>24)*.000173)
      }
      let i=p*4
      if(!emitter){
        data[i]=data[i]*gain*(1+warm+lightPool*1.53)+lightPool*14
        data[i+1]=data[i+1]*gain*(1+lightPool*.84)+lightPool*8
        data[i+2]=data[i+2]*gain*(1-warm+lightPool*.12)
        if(mode===0&&d<.0095){
          const haze=Math.max(0,Math.min(.998,(1/d-Math.max(106,Math.min(145,58/camera.aspect)+6))*.0122))
          data[i]+=( (dark?32:180)-data[i])*haze
          data[i+1]+=((dark?43:201)-data[i+1])*haze
          data[i+2]+=((dark?70:218)-data[i+2])*haze
        }
      }
    }
  }
}
return {domElement:canvas,shadowMap:{},setPixelRatio(){},setSize(){},render(sc,camera){
  if(previous!==sc)prepare(sc)
  moving=!!(target||Object.keys(keys).length||points.size)
  let size=moving?780:1540,scale=Math.min(1.5,size/Math.max(innerHeight,innerWidth))
  let w=Math.floor(innerWidth*scale),h=Math.floor(innerHeight*scale)
  if(w!==width||h!==height){
    canvas.width=width=w;canvas.height=height=h
    image=ctx.createImageData(w,h);colorBuffer=new Uint32Array(image.data.buffer);depth=new Float32Array(w*h)
  }else{colorBuffer.fill(0);depth.fill(0)}
  matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const e=matrix.elements,t=vertices,q=projected,o=objects,planes=frustum.setFromProjectionMatrix(matrix).planes
  next:for(let i=0;i<o.length;i+=10){
    const x=o[i],y=o[i+1],z=o[i+2],r=o[i+3]
    for(let j=0;j<6;j++){
      let plane=planes[j],n=plane.normal
      if(n.x*x+n.y*y+n.z*z+plane.constant < -r)continue next
    }
    const range=e[3]*x+e[7]*y+e[11]*z+e[15]
    if(r*h*camera.projectionMatrix.elements[5]<range*(moving?.75:.22))continue
    if((o[i+9]&4)&&range>(mode===0?75:moving?28:53))continue
    for(let j=o[i+4];j<o[i+5];j+=4){
      const a=t[j],b=t[j+1],c=t[j+2],d=e[3]*a+e[7]*b+e[11]*c+e[15]||1e-8
      q[j]=w*.5*(1+(e[0]*a+e[4]*b+e[8]*c+e[12])/d)
      q[j+1]=h*.5*(1-(e[1]*a+e[5]*b+e[9]*c+e[13])/d)
      q[j+2]=d;q[j+3]=t[j+3]
    }
    for(let j=o[i+6];j<o[i+7];j+=3)triangle(indices[j],indices[j+1],indices[j+2],o[i+8],o[i+9])
  }
  if(mode===3&&sc.userData.mirrors)vanityReflection(camera,sc.userData.mirrors)
  surfaces(camera)
  ctx.putImageData(image,0,0)
}}
}
function sky(){
 paintSky($('#sky'),cam,dark,mode,!!target||points.size>0||Object.keys(keys).length>0)
}
function landscape(){
B(0x74917a,0,-20,0,1580,1,1580)
let h=(x,z)=>Math.max(-19,Math.min(-.24,-.42*(Math.hypot(x,z)-17)))+.2*sin(x*.2)*sin(z*.3)
let geo=new T.PlaneGeometry(156,156,72,72);geo.rotateX(-pi/2);let pos=geo.attributes.position
for(let i=0;i<pos.count;i++)pos.setY(i,pos.getZ(i)>11?-19.45:h(pos.getX(i),pos.getZ(i)))
geo.computeVertexNormals();scene.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:0x43633b,side:T.DoubleSide})))
for(let i=0;i<2400;i++){
let a=rnd()*pi*2,d=18+rnd()*58,x=d*cos(a),z=d*sin(a)
if(z>9.8||Math.abs(x)<19.8&&Math.abs(z)<16.8||(x>13&&x<24&&z>-24))continue
let r=2+rnd()*4.5,y=h(x,z),c=pick([0x1e4936,0x385f36,0x456732,0x2a5837,0x3c7041,0x537133,0x587e45])
put(leaf,c,x,y+.5,z,r,r*1.3,r,a)
if(d<46)for(let j=0;j<3;j++)put(leaf,pick([0x467637,0x5b813e,0x326445,0x759046]),x+r*.24*sin(j*2),y+r*.46,z+r*.24*cos(j*2),r*.66,r*.66,r*.62,j)}
B(0x6696a2,0,-19.2,142,420,.4,25)
for(let x of [-56,26,100]){B(0xbeb7a7,x,-15,141,5,.7,54);for(let z=120;z<164;z+=7)C(stone,x,-17,z,1,4,1)}
// The wooded ridgeline behind the hotel blends into the valley haze.
let hillSeed=5632
const roll=()=>((hillSeed=hillSeed*16807%2147483647)/2147483647)
const crowns=new T.IcosahedronGeometry(.5,0)
const ridge=(x,z)=>4-3*cos(x*.079)+2.4*sin(.18*z+.21*x)-.0025*(z+76)**2
const belt=new T.PlaneGeometry(285,125,136,86)
belt.rotateX(-pi/2);belt.translate(0,0,-87.5)
const points=belt.attributes.position
for(let i=0;i<points.count;i++){
  const x=points.getX(i),z=points.getZ(i)
  const y=ridge(x,z)+roll()*2
  points.setY(i,y-4.1-13*Math.max(0,1-(-25-z)/13))
}
belt.computeVertexNormals()
scene.add(new T.Mesh(belt,new T.MeshStandardMaterial({color:0x395940})))
for(let i=0;i<1730;i++){
  const s=roll()>.5?1:-1,x=s*(34+roll()*55),z=roll()*87
  let y=z<11?Math.max(-16,1-(11-z)*.63):.14+.3*ground((z-12.76)/.3)
  const d=3.6+roll()*5.7
  put(crowns,[0x244b35,0x365834,0x4a6834,0x576b30][Math.floor(roll()*4)],x,y+.46,z,d,d*.77,d*1.25,roll()*pi)
}
for(let i=0;i<2530;i++){
  const x=roll()*270-135,z=-22-roll()*126
  const y=ridge(x,z)
  if(y< -15||Math.hypot(x,z)<31)continue
  const d=3+5*roll()
  put(crowns,[0x36573b,0x35543a,0x345937,0x486337,0x506e42][Math.floor(roll()*5)],x,y-2.79,z,d,d*.81,d*1.15,roll()*pi)
}
for(let i=0;i<1350;i++){
let x=rnd()*360-180,z=rnd()*330-160;if(Math.hypot(x,z)<85||z>10&&z<157||z< -49&&Math.abs(x)<123)continue
let y=3+rnd()**3*13;B(pick([0xb1b7b1,0xcab8a3,0x91a4aa,0xb5a99d,0x87999b]),x,-19+y/2,z,3+rnd()*5,y,8)
B(0x818789,x,y-18.7,z,2,.8,2)
if(z<0&&y>6)for(let u=2;u<y;u+=2)B(0x687e8b,x,u-19,z+4.03,2.8,.46,.12)}
for(let i=0;i<8;i++){B(0x37717a,64,-11+i*4,162,6,4,6);B(0x629298,64,-9+i*4,162,6.8,.5,6.8)}
C(0x60787c,64,23,162,.9,10,.9)

}
let blocks=[],px=0,pz=0,walking=false,here=0
function block(x,z,w,d){blocks.push([x-w/2-.23,x+w/2+.23,z-d/2-.23,z+d/2+.23])}
function wall(x,z,w,d){B(0xecd5b4,x,1.7,z,w,3.4,d);block(x,z,w,d)
for(let [y,h,e,c] of [[.08,.16,.065,0x492622],[.17,.022,.075,0xbd8f53],[3.12,.12,.08,0x623029],[3.19,.025,.13,0xcb9a5d],[3.26,.09,.22,0x733d30],[3.32,.08,.31,0xa6623f]])B(c,x,y,z,w+e,h,d+e)}
function guest(){
const cream=0xfff4de,brass=0xc3924c,linen=0xe1c594,wine=0x80283b
const walnut=0x46241e,oat=0xdac8a7,jade=0x446156,silk=0xfffcf4,high=render.isWebGLRenderer
// Shared beveled meshes keep upholstery soft at eye level and inside one draw per profile.
function upholstery(r,loft){
let n=high?7:3,g=new T.BoxGeometry(1,1,1,n,n,n),p=g.attributes.position
for(let i=0;i<p.count;i++){
let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
let v=new T.Vector3(x,y,z),base=v.clone().clampScalar(r-.5,.5-r)
v.sub(base).normalize().multiplyScalar(r).add(base)
let fullness=Math.cos(v.x*pi)*Math.cos(v.z*pi)
p.setXYZ(i,v.x,v.y*(1+loft*fullness),v.z)}
g.computeVertexNormals()
return g}
const cushion=upholstery(.23,.32),duvet=upholstery(.075,.19)
const cushionAt=(...a)=>put(cushion,...a),quiltAt=(...a)=>put(duvet,...a)
const shade=new T.CylinderGeometry(.175,.266,.32,high?28:12),planter=new T.CylinderGeometry(.24,.16,.52,high?24:10)
const ring=new T.CylinderGeometry(.5,.5,1,high?32:12)
function trim(...args){put(ring,...args)}
function numberPlate(x,z,room){
let sign=-Math.sign(z),p=x-sign*1.16,r=z+sign*.128
B(walnut,p,1.55,r,.55,.325,.061);B(brass,p,1.55,r+.034*sign,.499,.278,.017);B(0x462526,p,1.55,r+.045*sign,.48,.26,.012)
const segments={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',6:'acdefg'}
for(let j=0;j<3;j++){
let bx=p+sign*(j-1)*.132
for(let [key,u,v] of [['a',0,1],['b',1,.5],['c',1,-.5],['d',0,-1],['e',-1,-.5],['f',-1,.5],['g',0,0]]){
if(segments[room[j]].includes(key))B(0xffde91,bx+sign*u*.041,1.55+v*.084,r+.056*sign,u?.017:.08,u?.079:.017,.014)}}}
B(0xb89972,0,-.09,-1.5,18,.18,18);B(cream,0,3.48,-1.5,18,.18,18)
for(let [x,z,w,d] of [[-8.9,-1.5,.18,18],[8.9,-1.5,.18,18],[0,7.35,18,.2],[-1,-5.25,.16,7.5],[-1,4.45,.16,6], [4,4.5,10,6]])wall(x,z,w,d)
function doors(z,positions){
let l=-8.9
for(let x of positions){
wall((l+x-.78)/2,z,x-.78-l,.18);l=x+.78
for(let s of [-1,1]){B(wood,x+s*.77,1.28,z,.11,2.56,.27);B(brass,x+s*.69,1.28,z,.025,2.56,.28)}
B(wood,x,2.94,z,1.6,.92,.24);B(brass,x,2.63,z,1.5,.04,.26)
let dz=Math.sign(z),mid=z+dz*.72
numberPlate(x,z,z>0?'603':x<0?'601':'602')
B(walnut,x+.83,1.22,mid,.09,2.44,1.45);block(x+.83,mid,.09,1.45)
for(let [h,t] of [[.53,.78],[1.63,1.22]]){
B(0x985e3c,x+.83,h,mid,.109,t,1.22);B(wood,x+.83,h,mid,.13,t-.088,1.135)}
for(let s of [-1,1]){
B(brass,x+.83+s*.069,1.08,z+dz*1.31,.048,.28,.09)
B(brass,x+.83+s*.138,1.05,z+dz*1.235,.052,.039,.215)}
B(brass,x,.016,z,1.48,.026,.29)}
if(l<8.9)wall((l+8.9)/2,z,8.9-l,.18)}
doors(-1.5,[-4.8,3.8]);doors(1.5,[-4.8])
for(let s of [-1,1]){B(0x95754a,3.8+s*.52,1.25,1.37,1.02,2.5,.08);B(wood,3.8+s*1.12,1.32,1.34,.16,2.65,.15)}
B(wood,3.8,2.6,1.33,2.35,.16,.15);B(walnut,5.21,1.32,1.32,.15,.44,.1)
for(let y of [1.24,1.4])B(light,5.21,y,1.258,.066,.066,.029,0,pi/4)
for(let x of [3.8,2.8,4.8])B(walnut,x,1.25,1.307,.022,2.48,.024)
for(let s of [-1,1]){
let xx=8.77*s
B(walnut,xx,1.589,0,.12,1.993,1.325)
B(brass,xx-s*.068,1.589,0,.035,1.885,1.238)
B(0xd4bc98,xx-s*.102,1.589,0,.047,1.81,1.171)
for(let j=0;j<3;j++)trim(j===1?jade:0xab4834,xx-s*.145,1.136+j*.456,0,.392,.037,.392,0,pi/2)
}
B(wine,0,.01,0,17.7,.02,1.92)
for(let s of [-1,1])for(let r of [.68,.78,.86])B(brass,0,.025,s*r,17.7,.01,.026)
for(let x=-8.5;x<=8.5;x+=.5)for(let s of [-1,1])B(x%1?0xc29963:0xac4851,x,.028,s*.52,.113,.01,.113,pi/4)
for(let s of [-1,1]){
B(walnut,0,3.24,s*1,17.68,.26,.44);B(light,0,3.145,s*.77,17.68,.035,.033)
B(brass,0,3.09,s*.99,17.68,.045,.48)}
for(let x=-8;x<=8;x+=2){
B(wood,x,3.284,0,.08,.18,1.6)
for(let q of [.72,.78])B(q>.75?brass:wood,x,3.218,0,q,.027,q,pi/4)
trim(light,x,3.18,0,.315,.056,.315)}
for(let x=-8;x<9;x+=2){B(brass,x,.026,0,.54,.01,.54,pi/4);B(wine,x,.033,0,.46,.01,.46,pi/4)}
for(let x of [-4.85,4]){
let w=x<0?7.8:9.8
B(wood,x,3.15,-8.48,w,.5,.25)
for(let [h,t,c] of [[2.87,.05,brass],[2.95,.09,walnut],[3.17,.028,brass]])B(c,x,h,-8.29,w,t,.18)
B(brass,x,.016,-8.49,w,.025,.22)
for(let q=0;q<9;q++)B(0x71504b,x,.012,-8.59-q*.22,w,.016,.013)
for(let s of [-1,1]){
let u=x+s*(w/2-.25)
block(x+s*(w*.25+.67),-8.49,w*.5-1.34,.16)
C(red,u,1.7,-9.9,.52,3.4,.52)
for(let j=0;j<13;j++){
let c=j>8?j%2?oat:cream:j%2?0xb18958:0xcdad79
trim(c,u-s*j*.116,1.51,-8.22+.055*sin(j*1.9),.197,2.955,.23)}
for(let h of [.17,.31,2.89])trim(brass,u,h,-9.9,.56,.055,.56)
for(let u of [1.34,w*.5-1.45])B(wood,x+s*u,1.5,-8.5,.09,3,.12)
B(brass,x+s*1.34,1.12,-8.41,.045,.32,.09)
B(wood,x+s*(w*.25+.68),.17,-8.5,w*.5-1.35,.126,.12)
B(wood,x+s*(w*.25+.68),2.59,-8.5,w*.5-1.35,.095,.12)}
rail(x,.35,-10.34,w,0,red);B(red,x,.22,-10.34,w,.44,.15)
for(let i=-3;i<=3;i++){B(red,x+i, .68,-10.34,.39,.39,.075,0,pi/4);S(gold,x+i,1.08,-10.34,.105,.12,.105)}
block(x,-10.4,w,.1)}
for(let x of [-8.9,-1,8.9]){B(red,x,.58,-9.65,.15,1.16,1.8);block(x,-9.65,.15,1.8)}
function lamp(x,z){
let s=x>0?-1:1
B(walnut,x,.32,z,.63,.53,.67);block(x,z,.63,.67)
B(0xb59168,x,.607,z,.673,.048,.7)
for(let y of [.195,.441]){
B(0x7a3926,x+.318*s,y,z,.04,.222,.616)
B(brass,x+.359*s,y,z,.062,.033,.136)}
trim(brass,x,.66,z,.289,.053,.289)
S(0x446160,x,.864,z,.254,.413,.254)
for(let y of [.732,.986])trim(brass,x,y,z,.217,.013,.217)
trim(brass,x,1.015,z,.065,.668,.065)
put(shade,light,x,1.23,z,1,1,1)
for(let y of [1.07,1.39])trim(brass,x,y,z,y>1.1?.357:.539,.019,y>1.1?.357:.539)
if(high){let bulb=new T.PointLight(0xffbc69,4.5,3.7);bulb.position.set(x+.31*s,1.131,z);scene.add(bulb)}}
// The landscape and plum blossom branches above each bed are relief geometry.
function panelArt(x,z,w,s){
B(walnut,x,2.17,z,.08,1.06,w)
B(brass,x+.041*s,2.17,z,.015,.987,w-.07)
B(cream,x+.053*s,2.17,z,.015,.934,w-.12)
trim(0xbe5e3c,x+.064*s,2.348,z+s*w*.18,.267,.026,.267,0,pi/2)
for(let j=-6;j<=6;j++){
let h=.28+.124*sin(j*.83)+rnd()*.127
put(leaf,pick([0x788c7b,0x889a8b,0x526962]),x+.078*s,1.899,z+j*w*.059,.037,h,w*.224)
}
for(let j=0;j<5;j++){
let a=[x+.106*s,1.936+j*.093,z+s*w*(-.406+j*.108)],b=[a[0],a[1]+.094,a[2]+s*w*.108]
rod(walnut,a,b,.024)
let v=[a[0],a[1]+.159,b[2]-.144*s]
rod(wood,a,v,.012)
for(let q=0;q<5;q++)put(leaf,q?0xc54e4a:brass,v[0]+.017*s,v[1]+.034*cos(q*1.256),v[2]+.034*sin(q*1.256),.039,.055,.055)
}}
function bed(x,z,w,s){
block(x,z,2.24,w)
B(walnut,x-s*1.032,.741,z,.175,1.482,w+.145)
B(brass,x-s*.94,.938,z,.036,.918,w+.013)
for(let j=-2;j<=2;j++)quiltAt(oat,x-s*.909,.936,z+j*w*.192,.134,.863,w*.194)
B(walnut,x,.125,z,1.946,.236,w-.146)
quiltAt(0x804334,x,.26,z,2.235,.212,w)
quiltAt(cream,x,.493,z,2.21,.359,w+.018)
quiltAt(silk,x+s*.25,.707,z,1.791,.178,w+.103)
quiltAt(cream,x-s*.36,.784,z,.317,.1,w+.111)
for(let f of [-1,1]){
quiltAt(silk,x+s*.243,.53,z+f*(w*.5+.021),1.806,.448,.093)
quiltAt(0x9c573b,x+s*.69,.549,z+f*(w*.5+.065),.504,.492,.045)
cushionAt(cream,x-s*.682,.932,z+f*w*.228,.293,.633,w*.492,0,-s*.252)
cushionAt(silk,x-s*.492,.87,z+f*w*.228,.255,.465,w*.472,0,-s*.51)
cushionAt(wine,x-s*.294,.929,z+f*w*.189,.198,.405,.422,0,-s*.375,f*.074)
B(brass,x+s*(.69+f*.202),.839,z,.019,.011,w+.151)}
quiltAt(0xa45d41,x+s*.69,.807,z,.508,.049,w+.174)
for(let j=-3;j<=3;j++){
B(0xd6ae69,x+s*.69,.844,z+j*w*.125,.128,.012,.128,pi/4)
B(0x934537,x+s*.69,.852,z+j*w*.125,.086,.009,.086,pi/4)}
panelArt(x-1.105*s,z,w*.934,s)}
bed(-7.62,-3.49,1.54,1);bed(-7.62,-6,1.54,1);lamp(-8.3,-4.75)
bed(-7.62,4.47,2,1);lamp(-8.27,2.96);lamp(-8.27,5.99)
bed(7.62,-4.75,2.08,-1);lamp(8.25,-3.18);lamp(8.25,-6.28)
enSuites({T,scene,render,put,B,C,S,block,light,wall,rod,duvet})
// Media cabinets sit beyond the wet wall, facing the beds.
for(const z of [-6.12,5.92]){
 B(wood,-1.53,.43,z,.84,.86,1.91);block(-1.53,z,.84,1.91)
 B(ink,-1.24,1.68,z,.14,1.06,1.85);B(0x25303a,-1.32,1.68,z,.06,.94,1.73)
}
wall(5.1,-3.4,.14,3.8);wall(5.1,-7.59,.14,1.9)
for(const [r,c] of [[3.7,wine],[3.52,brass],[3.44,wine],[3.09,linen]])B(c,1.28,.06-r*.009,-6.54,r,.015,r*.81)
B(walnut,1.11,.226,-5.51,2.74,.35,1);block(1.11,-5.51,2.74,1)
quiltAt(oat,1.11,.678,-5.073,2.74,1.04,.294)
for(let i=-1;i<=1;i++){
 const x=1.11+.8*i
 quiltAt(cream,x,.479,-5.583,.802,.205,.906)
 cushionAt(cream,x,.817,-5.246,.81,.687,.263,0,0,.17)
 cushionAt(i?wine:jade,x,.76,-5.43,.461,.418,.203,i*.13,0,.25)
}
for(const x of [-.174,2.394])quiltAt(oat,x,.528,-5.53,.21,.473,.926)
B(wood,1.11,.46,-6.822,1.759,.11,.812);block(1.11,-6.822,1.759,.812)
for(const a of [-1,1])for(const b of [-1,1])C(wood,1.11+a*.767,.25,-6.822+b*.32,.08,.46,.08)
S(teal,1.11,.73,-6.82,.32,.49,.32)
for(let i=0;i<22;i++){let end=[1.11+rnd()*.48-.24,1+rnd()*.36,-6.82+rnd()*.52-.26];rod(0x395b32,[1.11,.8,-6.82],end,.014);S(0xd14781,...end,.14,.1,.14)}
for(let x of [-4.86,3.9]){
for(let i=0;i<3;i++)for(let s of [-1,1])B(0xf3ce98,x+s*(1.12+i*.065),.018,-5.37,.023,.01,5.62)
for(let j=0;j<12;j++)B(0xcea878,x,.012,-7.9+j*.45,.29,.01,.29,pi/4)}
for(let [x,z,w,d] of [[-4.88,-5,7.6,6.65],[-4.88,4.4,7.6,5.4],[2.07,-5,5.82,6.65],[6.95,-5,3.4,6.65]]){
for(let f of [-1,1]){
B(0xb98b5b,x+f*(w*.5-.39),3.337,z,.45,.085,d-.33)
B(light,x+f*(w*.5-.62),3.309,z,.039,.054,d-.33)
B(0xb98b5b,x,3.337,z+f*(d*.5-.39),w-1.2,.085,.45)
B(light,x,3.309,z+f*(d*.5-.62),w-1.2,.054,.039)
for(let v of [-1,1]){
trim(brass,x+f*(w*.5-.98),3.35,z+v*(d*.5-.939),.19,.064,.19)
trim(light,x+f*(w*.5-.98),3.31,z+v*(d*.5-.939),.147,.03,.147)}}
for(let [y,u,t,c] of [[3.344,1.38,.073,walnut],[3.291,1.24,.05,brass],[3.201,1.14,.16,light],[3.109,1.196,.045,brass],[3.081,1.02,.024,light],[3.04,.199,.06,brass]])trim(c,x,y,z,u,t,u)
for(let i=0;i<16;i++)trim(walnut,x+.564*cos(i*pi/8),3.201,z+.564*sin(i*pi/8),.024,.157,.024)
}
for(let z of [-6.12,5.92]){
for(let j of [-1,1]){
B(0x864529,-1.956,.441,z+j*.471,.045,.684,.902)
B(brass,-1.996,.662,z+j*.471,.048,.033,.225)}
B(0xc5a581,-1.54,.888,z,.91,.056,1.964)
B(walnut,-1.632,.94,z+.454,.534,.044,.77)
for(let t of [-.157,.157]){trim(cream,-1.724,1.028,z+.45+t,.149,.149,.149);trim(walnut,-1.724,1.105,z+.45+t,.124,.005,.124)}
for(let j=0;j<3;j++)B([wine,oat,jade][j],-1.716,.94+j*.055,z-.46,.327,.047,.517,j*.065)
}
function plant(x,z){
block(x,z,.44,.44)
put(planter,jade,x,.274,z,1,1,1)
trim(brass,x,.521,z,.494,.034,.494)
trim(0x3a3022,x,.548,z,.452,.017,.452)
for(let i=0;i<(high?32:15);i++){
let a=i*2.4,u=.084+.28*rnd(),h=1.74-u*2+rnd()*.26
let p=[x+u*cos(a),h,z+u*sin(a)]
rod(0x5b6c32,[x,.524,z],p,.016)
put(leaf,pick([0x3d5c35,0x355534,0x677b42,0x526841]),...p,.172,.51,.079,-a,-.74)}
}
for(let [x,z] of [[-8.28,-7.51],[-8.2,6.85],[-2.55,6.7],[-.45,-7.53],[8.15,-7.61],[-8.43,1],[8.32,-.87]])plant(x,z)
for(let z of [-4.71,4.48]){
for(let [c,w,d,y] of [[0x86533a,3.247,4.975,.014],[brass,3.13,4.866,.023],[0x863e36,3.041,4.773,.03],[0xc69963,2.936,4.665,.037]])B(c,-7.069,y,z,w,.011,d)
for(let i=0;i<16;i++)for(let x of [-5.69,-5.88])B(wine,x,.049,z-2.096+i*.279,.083,.009,.083,pi/4)
}
panelArt(-.838,-6.30,2.22,1)
for(let i=-2;i<=2;i++){
let x=-4.88+i*.71
B(wood,x,1.326,7.054,.701,2.652,.39);block(x,7.054,.701,.39)
B(0x975436,x,1.296,6.846,.609,2.459,.055)
B(0x75412e,x,1.296,6.814,.557,2.405,.031)
B(brass,x+.19,1.161,6.762,.034,.292,.084)}
for(let z of [-1.5,1.5])for(let x of [-7.3,-2.27,1.7,6.8]){B(wood,x,1.63,z*.913,.62,1.1,.07);B(light,x,1.63,z*.88,.48,.96,.05);for(let t of [-.32,0,.32])B(brass,x,1.63+t,z*.85,.45,.025,.055)}
}
// The walk from the lobby to the canopy stays in one coordinate frame.
function entrance(){
  const gpu=!!render.isWebGLRenderer,bronze=0x885531,gilt=0xeab963,cream=0xe2d6c1
  const lacquer=0x9d2117,indigo=0x162b41,jade=0x196762
  const medallion=new T.CylinderGeometry(.5,.5,1,gpu?16:8)
  const seal=(...args)=>put(medallion,...args)
  B(0xc2b7ab,0,-.098,22,37,.2,8.2)
  B(0x3d2020,0,.018,18.9,5.65,.028,2.1)
  B(0x8e1416,0,.034,18.9,5.47,.016,1.98)
  B(gilt,0,.027,18.025,5.78,.038,.068)
  for(let v of [-1,1]){
    B(gilt,2.59*v,.045,18.94,.025,.009,1.87)
    // Recessed bronze door tracks and a gilded openwork lattice on the sidelights.
    for(let x of [2.91,3.16,4.15]){
      B(bronze,x*v,2.09,18,.15,4.21,.43)
      for(let q of [-1,1]){
        B(gilt,x*v,2.08,18+.236*q,.068,4.14,.061)
        B(0x492114,(x+.058)*v,2.08,18+.225*q,.024,4.14,.064)
      }
    }
    for(let q of [-1,1]){
      B(0x344247,v*3.65,2.08,18+.234*q,.889,4.09,.035)
      for(let r of [.14,1.05,1.12,3.42,3.52,4.0])B(gilt,v*3.65,r,18+.265*q,.91,.032,.044)
      for(let h of [.59,1.56,2.27,2.98,3.77])for(let j of [-1,1])for(let k of [-1,1]){
        let m=h===3.77?.1:.163
        B(0xd9a046,v*(3.65+j*m),h+k*m,18+.263*q,.021,m*2.87,.029,0,j*k*pi/4)
      }
      for(let dy of [1.25,1.97])B(bronze,v*3.08,dy,18+.33*q,.067,.059,.18)
      C(gilt,v*3.08,1.61,18+.421*q,.049,.85,.049)
      for(let i=0;i<4;i++)B(gilt,v*(3.32+i*.216),2.27,18+.26*q,.019,2.3,.028)
    }
    B(0x452120,10.6*v,5.9,18.29,12.8,11.8,.19)
    for(let x=5.42;x<17;x+=2.3){
      B(0x374345,v*x,2.2,18.49,2.03,4,.18)
      for(let i of [-.65,0,.65])B(bronze,v*(x+i),2.2,18.6,.045,4.04,.06)
      for(let y of [.36,1.36,3.4,4.11])B(gilt,v*x,y,18.606,2.05,.03,.04)
      C(lacquer,v*(x-1.12),6.28,18.8,.66,12.56,.66)
      C(0x3a3030,v*(x-1.12),.31,18.8,.87,.62,.87)
      for(let y of [4.58,7.5,10.42]){
        B(ink,v*x,y+1.17,18.43,2.06,2.24,.25)
        B(red,v*x,y,18.95,2.3,.26,1.6)
        rail(v*x,y+.12,19.7,2.3,0,red)
      }
    }
    for(let z of [20.65,25.39]){
      let x=5.4*v
      C(lacquer,x,2.87,z,.69,5.74,.69)
      block(x,z,.87,.87)
      B(0x534b43,x,.087,z,.996,.167,.996)
      for(let [h,d,c,t] of [[.186,.98,0x786d60,.065],[.255,.91,0xb09e84,.08],[.37,.85,0xd4c4a9,.16],[.49,.94,0xb5a087,.084],[.56,.86,bronze,.066],[.611,.75,gilt,.037],[.67,.714,0x631714,.074],[4.13,.72,gilt,.045],[4.225,.77,bronze,.145],[4.32,.84,gilt,.047],[4.405,.91,jade,.115]])C(c,x,h,z,d,t,d)
      for(let i=0;i<16;i++){
        let a=i*pi/8
        put(leaf,0xefe1ce,x+.414*sin(a),.374,z+.414*cos(a),.13,.156,.063,a)
      }
      // Interlocking brackets support the transverse painted beams.
      for(let j=0;j<3;j++){
        let h=4.51+j*.216,len=1.04+j*.506
        B([lacquer,jade,indigo][j],x,h,z,len,.156,.51)
        B([indigo,lacquer,jade][j],x,h+.076,z,.45,.151,len)
        for(let s of [-1,1]){
          B(gilt,x+s*(len/2-.12),h+.041,z,.088,.186,.532)
          B(gilt,x,h+.111,z+s*(len/2-.12),.478,.178,.077)
          B(0x712416,x+s*(len/2-.104),h+.14,z,.341,.135,.568)
          B(0x712416,x,h+.189,z+s*(len/2-.104),.513,.129,.311)
        }
      }
      lantern((z<23?3.84:4.03)*v,3.87,z,.742)
    }
    for(let z of [20.28,24.81]){
      let x=7.45*v
      block(x,z,1.52,1.52)
      C(0x987d61,x,.49,z,1.42,.98,1.42)
      for(let t of [.12,.88,.96])C(cream,x,t,z,1.51,.072,1.51)
      for(let j=0;j<(gpu?67:42);j++){
        let a=j*2.4,f=Math.sqrt(j/(gpu?67:42))
        put(leaf,pick([0x294c28,0x49683a,0x62803b,0x374d26]),x+.8*f*cos(a),1.7-.51*f*f,z+.8*f*sin(a),.47,.51,.49,a)
        if(j%3===0)put(leaf,pick([0xd43966,0xee7b9f]),x+.79*f*cos(a),1.94-.51*f*f,z+.8*f*sin(a),.13,.14,.13)
      }
    }
    for(let i=0;i<6;i++){
      let x=v*(9+1.56*i)
      C(lacquer,x,2.8,22,.39,5.6,.39)
      B(0x435646,x,1.1,23.82,1.55,2.17,1.1)
    }
    guardian(v)
  }
  function guardian(v){
    const x=4.30*v,z=25.35,c=0xbfb4a5,pale=0xe3d8c7,slate=0x807970
    block(x,z,1.15,1.33)
    for(let [h,w,t,col] of [[.064,1.15,.124,slate],[.16,1.075,.068,c],[.352,.97,.32,0x91877b],[.54,1.044,.073,c],[.62,1.139,.099,pale],[.684,1.079,.029,slate]])B(col,x,h,z,w,t,w+.18)
    for(let s of [-1,1])for(let u of [-.28,0,.28]){
      B(c,x+u,.345,z+.579*s,.163,.163,.047,0,pi/4)
      B(c,x+.489*s,.345,z+u,.047,.163,.163,0,0,pi/4)
    }
    stoneGuardian(put,x,.697,z,-v*.055,v<0)
  }
  // Glazed cover tiles are instanced across the swept edge of the portico.
  for(let i=-28;i<=28;i++){
    const x=i*.29,u=x/8.25,roll=Math.atan(.649*u**6)*Math.sign(u)
    tile(put,x,6.537+.765*Math.abs(u)**7,27.585,.291/cos(roll),roll)
  }
  // Painted lintel and two exposed, gilt-edged tie beams.
  for(let [z,width,h] of [[18,8.5,4.05],[20.65,14.9,4.57],[25.39,14.9,4.57]]){
    B(z===18?lacquer:indigo,0,h+.279,z,width,.554,.578)
    for(let [dy,col,t] of [[.027,gilt,.055],[.109,wood,.109],[.186,gilt,.023],[.482,gilt,.026],[.55,jade,.1]])B(col,0,h+dy,z,width+.023,t,.625)
    for(let i=-6;i<=6;i++){
      let x=i*.874
      if(Math.abs(x)>width/2-.37)continue
      B(gilt,x,h+.334,z,.184,.184,.605,0,pi/4)
      B(jade,x,h+.334,z,.128,.128,.616,0,pi/4)
      for(let s of [-1,1]){
        B(0xd19b4b,x+s*.263,h+.333,z,.266,.035,.605,0,s*.174)
        B(0xad3c23,x+s*.341,h+.35,z,.072,.073,.616,0,pi/4)
      }
    }
  }
  B(wood,0,5.76,22,15.2,.65,10.1)
  for(let i=-5;i<=5;i++)for(let j=0;j<7;j++){
    let x=i*1.34,z=18.44+j*1.305
    B(0x273c42,x,5.36,z,1.29,.18,1.26)
    B(0xbd8938,x,5.25,z,1.13,.06,1.1)
    B(wood,x,5.2,z,1.05,.05,1.02)
    B(jade,x,5.16,z,.67,.06,.67,pi/4)
    seal(gilt,x,5.1,z,.44,.075,.44)
    seal((i%3===0&&j%2===0)?light:wood,x,5.05,z,.29,.065,.29)
    if(gpu)for(let k=0;k<8;k++){
      let a=k*pi/4
      put(leaf,gilt,x+.276*sin(a),5.119,z+.276*cos(a),.106,.061,.187,a)
    }
  }
  for(let s of [-1,1])for(let x=0;x<10;x++)B(0xd2c8b5,s*(11+x*2.1),.06,26.04,2.08,.12,.36)
}
let az=0,tilt=0,zoom=1,focus=0,target=null,frame=0,keys={},pointer=null,last=0
const labels=['Hillside','Lobby','Yuan Yuan','Horizon twin','Corner suite','Balcony','Economy double','Guest floor','Front entrance','Ceremonial gate']
const $map=$('#map'),marker=$('#marker'),selector=$('#places')
const bathButton=document.createElement('button')
bathButton.id='bath';bathButton.hidden=true
bathButton.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 12h20m-19 0 1.3 5A3 3 0 0 0 7 19h10a3 3 0 0 0 2.7-2l1.3-5M6 19l-1 2m13-2 1 2M5 12V5a2.5 2.5 0 0 1 4.7-1L11 6M9 8l4-3"/></svg>Bathroom'
$('#tools').after(bathButton)
const bathOf=room=>baths.find(b=>b.room===room)
function bathView(b){
 const [x,z]=coords(b,.39,1.92)
 return [x,z,Math.atan2(b.s*1.55,b.t*1.035)]
}
bathButton.onclick=()=>{
 const b=bathOf(here)
 panel.hidden=true
 if(!b)return
 const [x,z,angle]=bathView(b)
 guide(x,z,angle)
}
const route=document.createElement('button')
route.id='route';$('#tools').after(route)
let stops=[]
// Parameterise by metres for an even pace across sparse and dense map sections.
const climbPoints=approachPath.map(([x,z])=>new T.Vector3(x,0,z+30))
const climb=new T.CatmullRomCurve3(climbPoints)
climb.arcLengthDivisions=1350
const length=climb.getLength()
function locationOnClimb(r){return climb.getPointAt(T.MathUtils.clamp(r/length,0,1))}
function startClimb(){
  stops=[];zoom=1;last=0;keys={};panel.hidden=true
  let near=Infinity,offset=0
  for(let m=0;m<length;m+=.5){
    let p=locationOnClimb(m),d=Math.hypot(px-p.x,pz-p.z)
    if(d<near){near=d;offset=m}
  }
  if(near>3.2||offset>length-14){offset=0;[px,pz]=starts[9]}
  target={drive:true,offset,initialAz:az,initialTilt:tilt,begin:offset}
  ui();start()
}
function advanceClimb(dt){
  const stop=length-1.6
  let t=target.offset
  const bend=1-T.MathUtils.smoothstep(Math.abs(t-(length-47)),4,24)
  const rate=Math.min(8.8-3.9*bend,3.5+Math.max(t,0)*.4,2.2+Math.max(0,stop-t)*.29)
  t=target.offset=Math.min(stop,t+dt*rate)
  const pos=locationOnClimb(t),look=locationOnClimb(t+8)
  px=pos.x;pz=pos.z
  const f=T.MathUtils.smoothstep(t,stop-23,stop)
  const roadAngle=Math.atan2(look.x-px,pz-look.z)
  // Look through the bend towards the corner balconies before the car
  // straightens out beneath the portico.
  const corner=T.MathUtils.smoothstep(t,length-95,length-60)*(1-T.MathUtils.smoothstep(t,length-51,length-32))
  const angleIn=innerWidth<innerHeight?.78:.58
  const around=roadAngle*(1-angleIn*corner)+angleIn*corner*Math.atan2(29-px,pz-13)
  const turn=around*(1-f)+Math.atan2(-px,pz-18)*f
  const ease=T.MathUtils.smoothstep(t-target.begin,0,6)
  const delta=turn-target.initialAz
  az=target.initialAz+Math.atan2(sin(delta),cos(delta))*ease
  tilt=target.initialTilt*(1-ease)+(-.16+.05*f-.16*corner)*ease
  if(t>=stop){target=null;ui()}
}

function entranceHeading(){return pi-(innerWidth<innerHeight?.135:.025)}
function faceTower(){
  az=mode===1?Math.atan2(64*7.5-px,pz-20-207*7.5):Math.atan2(-64*7.5-px,pz+7+207*7.5)
  tilt=-.037
}
// Plan against the same expanded walls, furniture and railings as free movement.
// A direct ray handles normal taps. A short grid search handles hidden corners.
function lineOpen(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/.095)
  for(let j=1;j<=n;j++)if(!clearPath(a[0]+dx*j/n,a[1]+dz*j/n))return false
  return true
}
function pathTo(goal){
 const origin=[px,pz]
 if(lineOpen(origin,goal))return [goal]
 const spacing=.25,N=449,H=1000,center=224
 const id=(x,z)=>Math.round(x/spacing)+center+(Math.round(z/spacing)+center)*N
 const xy=idx=>[(idx%N-center)*spacing,(Math.floor(idx/N)-center)*spacing]
 const from=new Int32Array(N*H).fill(-1),queue=new Int32Array(N*H)
 let head=0,tail=1,best=id(...origin),minimum=Infinity
 from[best]=-2;queue[0]=best
 while(head<tail){
   let current=queue[head++],q=xy(current)
   let d=(q[0]-goal[0])**2+(q[1]-goal[1])**2
   if(d<minimum){minimum=d;best=current;if(d<=.04)break}
   for(let inc of [1,-1,N,-N]){
     let j=current+inc
     if(from[j]!==-1)continue
     let at=xy(j)
     if(!clearPath(...at))continue
     queue[tail++]=j;from[j]=current
   }
 }
 const reversed=[]
 if(lineOpen(xy(best),goal))reversed.push(goal)
 for(let k=best;from[k]>=0;k=from[k])reversed.push(xy(k))
 let waypoints=[],at=origin
 while(reversed.length){
   let k=reversed.findIndex(dest=>lineOpen(at,dest))
   if(k<0)break
   at=reversed[k];waypoints.push(at);reversed.length=k
 }
 return waypoints
}
function walkRoute(points,manual=false){
  stops=points.filter(p=>p.length===1||Math.hypot(px-p[0],pz-p[1])>.035)
  if(!manual)zoom=1
  nextStop(manual);last=0;start()
}
function nextStop(manual=false){
 let pt=stops.shift()
 if(!pt){target=null;return}
 if(pt.length===1){az=pt[0];tilt=mode===1?-.025:mode===3&&inBath(bathOf(here),px,pz)?.249:.04;target=null;return}
 target={x:pt[0],z:pt[1],manual}
 if(!manual){
   az=Math.atan2(target.x-px,pz-target.z)
   tilt=mode===1?(floorAt(px,pz)>0?.28:-.01):.10
 }
}
function guide(x,z,angle){walkRoute([...pathTo([x,z]),[angle]])}
route.onclick=()=>{
 if(target?.drive){target=null;ui();draw();return}
 const b=mode===3&&bathOf(here)
 if(b&&inBath(b,px,pz)){
   const [x,z]=coords(b,-1.05,2.04)
   guide(x,z,here===6?-2.48:here===4?-.45:-.65);return
 }
 if(here===0){load(9);return}
 if(here===9){startClimb();return}

 if(here===1||here===8&&pz<=18.1){guide(0,31,pi-.194);return}
 if(here===5||here===8){target=null;stops=[];faceTower();zoom=1.32;draw();return}
 guide(here===4||here===7&&px>0?3.8:-4.8,-9.4,-.284)
}
$map.onclick=e=>{let r=$map.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
for(const b of baths){
 const [u,v]=coords(b,b.w/2,b.d/2)
 if(Math.abs(x*380-190-20*u)<b.w*10&&Math.abs(y*370-218-20*v)<b.d*10){openBath(b);return}
}
load(y<.12?5:y<.51?(x<.45?3:4):y<.68?7:x<.45?6:1)}
const starts=[[0,0,0],[0,12,0],[.9,5.8,.15],[-4.78,-2.23,-.51],[3.65,-2.1,.055],[-4.8,-9.25,-.284],[-4.76,2.23,-2.36],[3.8,.7,-1.57],[0,14.3,pi],[climbPoints[0].x,climbPoints[0].z,-.20]]
function currentPlace(){
if(mode===1&&pz>35)return 9
if(mode===1)return pz>18.1||(Math.abs(px)<3.5&&pz>11.2&&cos(az)<-.66)?8:1
if(mode!==3)return here
if(pz< -8.5)return 5
if(pz< -1.5)return px< -1?3:4
return pz>1.5?6:7}
function map(){
let ctx=$map.getContext('2d');ctx.clearRect(0,0,380,370)
ctx.fillStyle='#f1dec0';ctx.strokeStyle='#654236';ctx.lineWidth=3
for(let [x,y,w,h,i,name] of [[12,12,156,176,3,'Twin'],[169,12,198,176,4,'Suite'],[12,188,355,60,7,'Hall'],[12,248,156,110,6,'Economy'],[211,248,66,54,1,'Lift']]){
ctx.fillStyle=here===i?'#edba85':'#f2dfc2';ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);ctx.fillStyle='#603d2f';ctx.font='bold 26px system-ui';ctx.textAlign='center';ctx.fillText(name,x+w/2-(i===6?28:0),y+h/2+8,w-(i===6?66:8))}
ctx.fillStyle='#8eb4ac';ctx.fillRect(14,14,351,32);ctx.fillStyle='#fff';for(let [x,y] of [[94,188],[266,188],[94,248]])ctx.fillRect(x-14,y-3,28,6)
for(const b of baths){
 const [x,z]=coords(b,b.w/2,b.d/2),mx=190+20*x,my=218+20*z
 ctx.fillStyle=inBath(b,px,pz)?'#266158':'#72a599'
 ctx.fillRect(mx-b.w*10,my-b.d*10,b.w*20,b.d*20)
 ctx.fillStyle='#fff';ctx.font='bold 20px system-ui';ctx.fillText('Bath',mx,my+7,b.w*20-6)
}
ctx.save();ctx.translate(190+20*px,218+20*pz);ctx.rotate(az);ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(12,11);ctx.lineTo(0,6);ctx.lineTo(-12,11);ctx.closePath();ctx.fillStyle='#ab2219';ctx.strokeStyle='white';ctx.stroke();ctx.fill();ctx.restore()}
function reset(){
stopDrive();target=null;stops=[];zoom=1;focus=0
if(walking){[px,pz,az]=starts[here];if(here===8)az=entranceHeading();tilt=here===9?-.17:mode===1?(cos(az)<0?-.054:-.165):mode===2?.32:here===5?.01:.07}
else{az=.27;tilt=.585}
draw()}
let redrawPending=false
function requestDraw(){if(!redrawPending){redrawPending=true;requestAnimationFrame(()=>{redrawPending=false;draw()})}}
const doorBox=new T.Box3(new T.Vector3(-3.1,-.05,17.55),new T.Vector3(3.1,4.43,18.46))
const visibility=new T.Frustum(),clipMatrix=new T.Matrix4()
function selectDetail(){
 if(!render.isWebGLRenderer||mode===2||mode===0)return
 const matrix=clipMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 visibility.setFromProjectionMatrix(matrix)
 const closed=mode===1 ? pz<17.45&&!visibility.intersectsBox(doorBox) : pz>1.5&&Math.cos(az)<-.45
 for(let m of scene.children){
   if(!m.userData.exterior)continue
   m.visible=!closed
   if(m.visible&&m.geometry?.userData.tips){
     let bound=m.boundingSphere
     m.visible=bound.center.distanceTo(cam.position)-bound.radius<54
   }
 }
}
function draw(){
if(!scene)return
let a=cam.aspect,dist=Math.max(96,Math.min(145,58/a)),y=2.8+focus
cam.near=!walking?.55:mode===1&&pz>35?.19:.065
cam.fov=walking?(a<.8?83:mode===1?61:70):Math.max(46,2*Math.atan(28/(dist*a))*180/pi);cam.zoom=zoom;cam.updateProjectionMatrix()
if(walking){
let eye=mode===1?1.69+floorAt(px,pz):mode===2?3.66:1.64
cam.position.set(px,eye,pz);cam.rotation.set(-tilt,-az,0,'YXZ')
let id=currentPlace();if(id!==here||here===8&&!target?.drive&&(pz<=18.1)!==(route.textContent==='Walk outside')){here=id;panel.hidden=true;ui()}
if(mode===3){map();refreshBath()}}
else{cam.position.set(dist*sin(az)*cos(tilt),y+dist*sin(tilt),23+dist*cos(az)*cos(tilt));cam.lookAt(0,y,23)}
if(mode===1&&render.isWebGLRenderer){
 const drive=sun.userData.drive
 if(drive&&pz<38||!drive&&pz>47)setShadowFocus(!drive)
}
cam.updateMatrixWorld();selectDetail();sky();compose(scene,cam,mode,dark,!!target||points.size>0||Object.keys(keys).length>0)
let pos=here===9?[0,3,18]:here===8?[0,2,18]:mode===0?[0,2.6,11]:mode===1?[16.1,2,6.2]:mode===2?[.91,3,.54]:mode===4?[0,2,6.5]:[3.8,1.48,1.24]
let p=new T.Vector3(...pos).project(cam)
pin.hidden=here===9||!!target?.drive||here===8&&pz<19.1||!panel.hidden||Math.abs(p.x)>.74||Math.abs(p.y)>.67||p.z>1||p.z<0||(!mode&&cos(az)<.43)||mode===1&&here===1&&cos(az)<-.12||mode===3&&here!==7
pin.style.left=(50+p.x*50)+'%';pin.style.top='calc('+(50-p.y*50)+'% - 22px)'
}
function refreshBath(){
 const b=mode===3&&bathOf(here),inside=b&&inBath(b,px,pz)
 bathButton.hidden=!b||!!inside
 if(!b)return
 const text=inside?'Back to room':'Walk to balcony'
 if(route.textContent!==text)route.textContent=text
 if(!panel.hidden){
   $('h2').textContent=inside?labels[here]+' · Bath':labels[here]
   if(inside)$('article p').textContent=here===4?'Two basins share a stone vanity across from the towel rack. The bath and walk-in shower are separate.':'A stone vanity, soaking tub and walk-in shower sit just off the room entrance.'
 }
}
function ui(){
let names=['Yuanshan · 圓山','The grand lobby','Yuan Yuan · 圓苑','Horizon twin','Corner suite','South balcony','Economy double','Guest corridor','Front entrance','Ceremonial gate · 牌樓']
let copy=['The Grand Hotel stands on Yuanshan hill facing the Keelung River. Orbit the building to look across the river toward Taipei.','Five golden dragons surround a pearl in the hotel’s plum blossom ceiling. Walk around the flowers and climb the staircase, or use the lift on the right to reach the guest floor.','Yuan Yuan serves Jiangzhe dishes. Its steamed red bean rice cake was a favorite of Madame Chiang Kai-shek.','The bathroom is on the right as you enter. Walk between the curtains to step out onto the balcony.','The suite has a double vanity to the left of the entry. Walk through the opening on the right toward the bedroom.','Look across the Keelung River toward the Taipei skyline. Turn around to head back inside.','This interior double has no windows. Its private bathroom opens on the left as you enter.','Two doors on the river side lead to the twin room and suite. Across the corridor are the lift and the windowless Economy room.','Step out beneath the canopy and look over the drive toward central Taipei. Turn around outside to see the façade and walk back through the doors.','The approach passes under the ceremonial arch, curves around the central gardens and crosses the covered drop-off. The return lane descends on the opposite side. Use Follow driveway to ride uphill, or walk along the two paths beside the gardens.']
$('h2').textContent=names[here];$('article p').textContent=copy[here]
$('article a').href='https://www.grand-hotel.org/EN/official/'+(['main.aspx?gh=TP','about-floor.aspx?gh=TP','restaurant-detail.aspx?gh=TP&serno=3','room-detail.aspx?gh=TP&id=10&pid=10','room-detail.aspx?gh=TP&id=8&pid=8','main.aspx?gh=TP','room-detail.aspx?gh=TP&id=1&pid=1','room.aspx','main.aspx?gh=TP','about-traffic.aspx?gh=TP'][here])
route.hidden=here===2
$('#attribution').hidden=mode===2
route.textContent=target?.drive?'Stop here':here===9?'Follow driveway':here===0?'Start at gate':here===1||here===8&&pz<=18.1?'Walk outside':here===8||here===5?'Face Taipei 101':'Walk to balcony'
selector.value=here;nav.forEach((b,i)=>b.classList.toggle('active',i===4?here>=8:i===here||i===3&&here>=3&&here<8))
$map.hidden=mode!==3;$('#pad').hidden=$('#turn').hidden=!walking
$('footer').textContent=walking?'Tap the floor to walk · Drag to look · WASD':'Drag to orbit · Scroll to zoom'
pin.textContent=here===8?'Enter lobby':['Enter lobby','Lift to rooms','Red bean rice cake','Ground floor','Enter lobby'][mode]
refreshBath()
document.body.className=(dark?'dark ':'')+(mode?'inside':'hillside')
}
function lighting(redraw=true){
sun.color.setHex(dark?0xa6c4ff:0xffe3bc)
hemi.color.setHex(dark?0x95b1ef:0xe1eeff)
hemi.groundColor.setHex(dark?0x99777b:0xffcf9e)
const openAir=mode===0||mode===1
sun.intensity=dark?(openAir?.48:.64):openAir?3.04:1.66
hemi.intensity=dark?(openAir?.85:1.32):openAir?1.62:2.18
for(let material of glowList){
material.emissive.setHex(dark?0xff9829:material.userData.distant?0x070905:mode?0x795330:0x221701)
if(material.userData.distant)material.color.setHex(dark?0xffedad:0xbac7d2)
}
scene.fog=new T.FogExp2(dark?0x313653:0xc1d3e3,mode===1||mode===3?.00041:mode===0?.00325:.0068)
buttons[0].innerHTML=icon(dark?10:0);ui();if(redraw)draw()}
// Refit the static shadow camera only when crossing between the close
// interior and the long hillside. Never regenerate per animation frame.
function setShadowFocus(drive){
 const size=mode===0?66:drive?114:47
 sun.userData.drive=drive
 const y=drive?-6:0,z=mode===0?18:drive?100:18
 sun.position.sub(sun.target.position)
 sun.target.position.set(0,y,z)
 sun.position.add(sun.target.position)
 sun.target.updateMatrixWorld()
 Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,far:410})
 sun.shadow.camera.updateProjectionMatrix()
 render.shadowMap.needsUpdate=true
}
function load(i){
panel.hidden=true;target=null;marker.hidden=true;keys={}
here=i;let m=i>=8?1:Math.min(i,3);walking=m!==0
if(scene&&mode===m){ui();reset();return}
if(scene){scene.traverse(m=>{if(m.isMesh){m.material.dispose();m.geometry.dispose();m.dispose?.()}});sun.shadow.dispose()}
mode=m;glowList=[];groups={};blocks=[];seed=12;scene=new T.Scene();sun=new T.DirectionalLight(0xffead0);const direction=mode===3?-1:1
sun.position.set(sunVector[0]*direction,1,sunVector[2]*direction).multiplyScalar(145)
sun.castShadow=mode===0||mode===1
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.000097;sun.shadow.normalBias=.031
setShadowFocus(mode===1&&i===9)
render.shadowMap.needsUpdate=true
hemi=new T.HemisphereLight(0xfff6ef,0xe3bb9c);scene.add(sun,hemi)
if(mode===3)guest()
else if(mode){interior();let lamp=new T.PointLight(0xffcf91,mode===1?109:33);lamp.position.set(0,mode===1?9:5,1);scene.add(lamp)
if(mode===1){if(render.isWebGLRenderer){let frontLight=new T.PointLight(0xffebc2,52,14);frontLight.position.set(0,3.3,17.7);scene.add(frontLight)}
block(0,1,2.4,2.4);for(let s of [-1,1]){
block(5.3*s,-10.8,.68,13.8)
rod(wood,[s*5.25,1.36,-4],[s*5.25,5.36,-12.8],.129)
rail(5.25*s,4.2,-15.38,4.86,pi/2,stone)
}
for(let x of [-7,7])for(let z of [-12,-4,4,12])block(x,z,1.2,1.2)
// Recess the lift bank in the side wall instead of leaving a freestanding panel.
let ex=16.69,ez=6.2
B(wood,ex,2.1,ez,.6,4.2,4.4)
for(let side of [-1,1]){
 B(0xaa7741,ex-.33,1.77,ez+side*.82,.1,3.54,1.621)
 B(0xe5b265,ex-.43,1.79,ez+side*1.71,.13,3.58,.107)
 B(0xa6723f,ex-.42,3.71,ez+side*.055,.095,.118,.118,0,0,pi/4)
}
B(0xf5c072,ex-.41,3.55,ez,.08,.06,3.49)
B(ink,ex-.43,1.36,ez+1.91,.093,.52,.184)
for(let i of [-1,1])C(light,ex-.51,1.36+i*.114,ez+1.91,.08,.04,.08,0,pi/2)
block(ex,ez,.94,4.4)}
else block(0,0,7.9,7.9)}
else outside()
if(mode!==2){
const shared={T,scene,mode,render,B,C,S,D,put,rod,leaf,light,pi,sin,cos,rnd,pick,red,wood,gold,teal,stone,block}
outdoorBatch=mode!==0
const first=scene.children.length
if(mode!==0)city(shared)
gardens(shared)
if(mode===1)frontage(shared)
for(let k=first;k<scene.children.length;k++)scene.children[k].userData.exterior=outdoorBatch
outdoorBatch=false
}
batch();lighting(false);reset()}
function scale(f){zoom=T.MathUtils.clamp(zoom*f,walking?.85:.77,4);draw()}
function info(){panel.hidden=!panel.hidden;ui();draw()}
buttons[0].onclick=()=>{dark=!dark;lighting()};buttons[1].onclick=buttons[9].onclick=info;pin.onclick=()=>here===8?guide(0,12,0):mode===2?info():load(mode===1?7:1)
let rooms=document.createElement('button');rooms.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 19V5m0 10h18v4m-18-8h18v4M6 11V8h5v3"/></svg>Rooms';$('nav').append(rooms);nav.push(rooms)
let patio=document.createElement('button');patio.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V4h14v17M9 21V6l7-2v17M11 13v1"/></svg>Entrance';$('nav').append(patio);nav.push(patio)
nav.forEach((b,i)=>b.onclick=()=>load(i===3?7:i===4?8:i));buttons[6].onclick=()=>scale(1.25);buttons[7].onclick=()=>scale(.8);buttons[8].onclick=reset
labels.forEach((name,i)=>selector.add(new Option(name,i)));selector.onchange=()=>{load(+selector.value);selector.blur()}
$('#turn').onclick=()=>{stopDrive();target=null;stops=[];az+=pi;tilt=.01;zoom=1;draw()}
function floorAt(x,z){
  if(mode===1&&z>=26)return surface(x,z-30)
  if(mode!==1||Math.abs(x)>5.35)return 0
  return Math.min(4.215,Math.max(0,(-z-3.52)*.455))
}
function clearPath(x,z){
let lim=mode===1?16.2:mode===2?7.4:10.4
if(mode===1&&Math.abs(x)>5.34&&z< -12.61)return false
if(mode===1&&z>=26.01)return canWalk(x,z-30)&&(z>26.3||!blocks.some(([l,r,t,b])=>x>l&&x<r&&z>t&&z<b))
if(mode===1&&z>15.7){if(z<19&&Math.abs(x)>2.52)return false;return Math.abs(x)<(z>25.8?14:7.6)&&z<33.58&&!blocks.some(([l,r,t,b])=>x>l&&x<r&&z>t&&z<b)}
return Math.abs(x)<lim&&Math.abs(z)<lim&&!blocks.some(([l,r,t,b])=>x>l&&x<r&&z>t&&z<b)}
function step(dx,dz){
let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08))
for(let i=0;i<n;i++){if(clearPath(px+dx/n,pz))px+=dx/n;if(clearPath(px,pz+dz/n))pz+=dz/n}
}
function tick(t){
frame=0;let dt=last?Math.min(.10,(t-last)*.001||.02):.02;last=t
if(!walking)return
let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),r=(keys.d?1:0)-(keys.a?1:0),turn=(keys.arrowright?1:0)-(keys.arrowleft?1:0)
if(f||r||turn){stopDrive();target=null;stops=[];az+=turn*dt*1.7
let distance=dt*(floorAt(px,pz)>0?1.9:2.66)/Math.max(1,Math.hypot(f,r))
step((f*sin(az)+r*cos(az))*distance,(-f*cos(az)+r*sin(az))*distance)}
else if(target?.drive)advanceClimb(dt)
else if(target){let x=target.x-px,z=target.z-pz,d=Math.hypot(x,z),u=Math.min(1,dt*4.6/d),a=px,b=pz
if(d>.04)step(x*u,z*u)
if(d<.06)nextStop(target.manual);else if(Math.hypot(px-a,pz-b)<.001)target=null}
else{last=0;draw();return}
draw();start()}
function stopDrive(){if(target?.drive){target=null;ui()}}
function start(){if(!frame)frame=requestAnimationFrame(tick)}
let points=new Map()
function span(){let [a,b]=points.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1}
{
const layer=el
layer.onpointerdown=e=>{stopDrive();layer.setPointerCapture(e.pointerId);points.set(e.pointerId,e);pointer=points.size===1?[e.clientX,e.clientY]:null;panel.hidden=true;target=null}
layer.onpointermove=e=>{
let old=points.get(e.pointerId);if(!old)return
if(points.size===2){let d=span();points.set(e.pointerId,e);scale(span()/d);return}
let dx=e.clientX-old.clientX,dy=e.clientY-old.clientY;points.set(e.pointerId,e)
if(pointer&&Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])>5)pointer=null
if(walking){az-=dx*.006/zoom;az=Math.atan2(sin(az),cos(az));tilt=T.MathUtils.clamp(tilt-dy*.005/zoom,-1.45,1.45)}
else{az-=dx*.006/zoom;if(zoom>1.45)focus=T.MathUtils.clamp(focus+dy*.04/zoom,-9,14);else tilt=T.MathUtils.clamp(tilt+dy*.005/zoom,.025,1.4)}
requestDraw()}
layer.onpointerup=e=>{points.delete(e.pointerId);requestDraw()
if(!pointer||!walking)return
let ray=new T.Raycaster();ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
let hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
if(mode===1){
 if(cam.position.z>24){
   // Ray-march only the continuous ground profile, not individual plants.
   hit=null
   let v=new T.Vector3()
   for(let n=.12;n<63;n+=.095){
     ray.ray.at(n,v)
     if(v.y<=floorAt(v.x,v.z)){hit=v;break}
   }
 }
 const steps=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,.455),3.52*.455),new T.Vector3())
 if(pz<19&&steps&&Math.abs(steps.x)<5&&steps.z< -3.52&&steps.z> -13)hit=steps
 const landing=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-4.215),new T.Vector3())
 if(pz<19&&landing&&Math.abs(landing.x)<5&&landing.z<=-12.78&&landing.z> -17.3)hit=landing
}
if(!hit||Math.hypot(px-hit.x,pz-hit.z)>48)return
// A tap on furniture only goes as far as its near edge.
let goal=[hit.x,hit.z]
if(!clearPath(...goal)){
  let d=Math.hypot(hit.x-px,hit.z-pz)
  for(let t=0;t<d;t+=.09){
    const x=px+(hit.x-px)*t/d,z=pz+(hit.z-pz)*t/d
    if(!clearPath(x,z))break
    goal=[x,z]
  }
}
walkRoute(pathTo(goal),true)
marker.hidden=false;marker.style.left=e.clientX+'px';marker.style.top=e.clientY+'px';setTimeout(()=>marker.hidden=true,490);start()}
layer.onpointercancel=e=>{points.delete(e.pointerId);pointer=null;requestDraw()}
layer.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))}}
onkeydown=e=>{if(e.target===selector)return
let k=e.key.toLowerCase();if(k==='escape'){stopDrive();target=null;stops=[];panel.hidden=true;draw()}
if(walking&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault?.();keys[k]=1;start()}else if(k==='arrowleft'||k==='arrowright'){az+=k==='arrowleft'?.12:-.12;draw()}
if(k==='+'||k==='-')scale(k==='+'?1.2:1/1.2)}
onkeyup=e=>delete keys[e.key.toLowerCase()];onblur=()=>keys={}
for(let b of document.querySelectorAll('#pad button')){
b.innerHTML='<svg viewBox="0 0 24 24"><path d="m6 14 6-6 6 6" stroke-width="2"/></svg>'
b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.key]=1;start()}
b.onlostpointercapture=()=>delete keys[b.dataset.key]
b.onclick=e=>{if(e.detail===0){let k=b.dataset.key;keys[k]=1;start();setTimeout(()=>delete keys[k],220)}}}
function resize(){cam.aspect=innerWidth/innerHeight;render.setPixelRatio(Math.min(devicePixelRatio,2));render.setSize(innerWidth,innerHeight,false);if(scene)draw()}
function openBath(b){
 load(b.room)
 ;[px,pz,az]=bathView(b)
 tilt=.249;draw()
}
function visitHash(){
 const b=baths.find(b=>location.hash==='#'+b.slug)
 if(b)openBath(b)
 else load(locationHash())
}
onresize=resize;resize();visitHash()
function locationHash(){return ({'#exterior':0,'#approach':9,'#gate':9,'#entrance':8,'#door':8,'#terrace':8,'#lobby':1,'#rooms':7,'#twin':3,'#suite':4,'#balcony':5,'#economy':6,'#dining':2})[window.location.hash]??8}
window.onhashchange=visitHash
