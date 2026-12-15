// Upper facade seen from the entrance drive. Z increases towards the river.
// These meshes receive light independently of the existing ground-floor shell.
export function frontage({T,scene,render,light,pi,sin,cos,red,gold,teal,wood}) {
  const gpu=!!render.isWebGLRenderer
  const vermilion=0xa4231a, maroon=0x701e19, gilt=0xe5a946, jade=0x155651, blue=0x172f42
  const parts=new Map(), transform=new T.Object3D()
  const slab=new T.BoxGeometry(), panel=new T.PlaneGeometry()
  const shaft=new T.CylinderGeometry(.5,.5,1,gpu?24:9)
  function place(geometry,c,x,y,z,w,h,d,ang=0,pitch=0,yaw=0){
    if(!parts.has(geometry))parts.set(geometry,[])
    transform.position.set(x,y,z);transform.scale.set(w,h,d)
    transform.rotation.set(pitch,yaw,ang,yaw?'YXZ':'ZXY');transform.updateMatrix()
    parts.get(geometry).push([transform.matrix.clone(),new T.Color(c)])
  }
  const box=(...args)=>place(slab,...args)
  const face=(c,x,y,z,w,h,a=0)=>place(gpu?slab:panel,c,x,y,z,w,h,.046,a)
  const column=(c,x,y,z,d,h)=>place(shaft,c,x,y,z,d,h,d)
  const glass=[0x353337,0x414245,0x3f3e3a,0x42352e,0x7c6244,0x463733,0x47383a,0x2d3a3d,0xdfb57b]
  const bays=[]
  for(let s of [-1,1]){
    // The center of the existing canopy remains open and walkable.
    box(wood,s*28.52,6.66,17.83,21.46,13.32,1.02)
    box(0x95816b,s*28.52,-.147,22.3,21.65,.25,8.4)
    for(let i=0;i<15;i++){
      let x=s*(5.45+i*2.3)
      bays.push([x,2.3,i<6])
      if(i<6)continue
      box(0x343937,x,2.22,18.48,2.16,4.32,.19)
      for(let k of [-.66,0,.66])box(0x956438,x+k,2.2,18.61,.055,4.23,.07)
      for(let y of [.34,1.28,3.56,4.2])box(gilt,x,y,18.61,2.16,.05,.08)
      box(jade,x,4.35,19.04,2.3,.285,1.4)
      face(gilt,x,4.35,19.766,.192,.192,pi/4)
    }
    bays.push([s*2.15,4.3,false])
  }
  box(maroon,0,23.55,17.8,78.5,20.68,1.08)
  box(wood,0,9.67,18.39,8.6,7.21,.38)
  for(let row=0;row<10;row++){
    const y=4.58+row*2.92
    const spans=row<3?[[-28.41,21.68],[28.41,21.68],[0,8.56]]:[[0,78.4]]
    for(let [x,width] of spans){
      if(x===0&&row===0)continue
      box(maroon,x,y,18.95,width,.26,1.65)
      box(0xbc4530,x,y+.07,19.785,width,.095,.085)
      box(0x4d1918,x,y-.107,19.736,width,.064,.13)
      box(vermilion,x,y+.995,19.703,width,.113,.15)
      box(red,x,y+.739,19.716,width,.064,.083)
      face(vermilion,x,y+.249,19.75,width,.102)
    }
    for(let j=0;j<bays.length;j++){
      const [x,w,existing]=bays[j]
      if(row<3&&(existing||row===0&&w>3))continue
      let color=glass[(j*5+row*3+row*j*2)%glass.length]
      face(color,x,y+1.46,18.605,w-.18,2.49)
      face(0x2c2322,x,y+1.46,18.651,.082,2.49)
      face(0x8b241c,x,y+.535,19.771,.405,.405,pi/4)
      face(gilt,x,y+.535,19.806,.153,.153,pi/4)
      for(let s of [-1,1]){
        face(red,x+s*w*.324,y+.572,19.751,.08,.844)
        face(red,x+s*w*.134,y+.507,19.761,.062,.502)
        face(vermilion,x+s*w*.282,y+.505,19.765,w*.27,.07)
        if(gpu){
          box(0x632019,x+s*(w*.5-.092),y+1.51,18.77,.118,2.82,.77)
          face(0x392725,x+s*w*.282,y+1.42,18.637,.048,2.56)
          face(0x321515,x+s*w*.43,y+2.481,19.461,.71,.125,-s*.53)
          face(red,x+s*w*.241,y+.619,19.773,.05,.229)
          face(gilt,x+s*w*.324,y+.998,19.78,.065,.065)
        }
      }
    }
  }
  // Full-height vermilion shafts and the stepped dougong beneath the main eaves.
  const pillars=[0]
  for(let i=0;i<=15;i++)for(let s of [-1,1])pillars.push(s*(4.3+i*2.3))
  for(let x of pillars){
    let bottom=x===0?6.11:Math.abs(x)<17?12.53:0
    column(vermilion,x,(bottom+33.83)/2,18.8,.66,33.83-bottom)
    if(bottom===0){
      column(0x4a4037,x,.335,18.8,.914,.67)
      face(gilt,x,.684,19.19,.705,.062)
    }
    for(let i=0;i<4;i++){
      let height=33.52+i*.347,w=1.01+i*.377,z=19.15+i*.27
      const tint=[maroon,teal,blue,jade][i]
      box(tint,x,height,z,w,.28,1.65+i*.54)
      face(gilt,x,height,z+.84+i*.27,w*.76,.067)
      if(gpu)for(let s of [-1,1]){
        box(gilt,x+s*w*.391,height,z,.086,.31,1.73+i*.54)
        box(vermilion,x+s*w*.36,height+.133,z,.35,.174,1.55+i*.54)
      }
    }
  }
  for(let [y,c] of [[33.61,maroon],[34.23,blue],[34.8,teal]])box(c,0,y,19.24,79.52,.635,1.64)
  // Hip roof. From pavement level it is the layered soffit and gold tile ends
  // that stand out, especially where they sweep above the corner brackets.
  const count=gpu?150:68,dx=86/count
  for(let j=0;j<count;j++){
    let x=-43+dx*(j+.5),q=Math.abs(x/43),rise=3.37*q**9
    let a=Math.atan(3.37*9*q**8/43)*Math.sign(x)
    let w=dx/cos(a)+.022
    box(wood,x,35.52+rise,20.34,w,1.06,5.64,a)
    box(blue,x,35.084+rise,21.75,w,.28,2.75,a)
    box(teal,x,35.37+rise,23.16,w,.413,.263,a)
    box(gilt,x,35.814+rise,23.231,w,.457,.37,a)
    box(0xc47020,x,36.71+rise,21.12,w,.494,4.7,a,.414)
    face(0x9b5621,x,35.77+rise,23.431,.271,.271,pi/4)
    box(jade,x,35.006+rise,21.63,.186,.312,2.95,a)
    if(gpu){
      face(gold,x,35.77+rise,23.467,.159,.159,pi/4)
      box(gilt,x,34.814+rise,21.62,.128,.06,2.95,a)
      box(0xf5a736,x,36.87+rise,21.29,.144,.34,4.85,a,.414)
    }
  }
  // Glazed canopy tiles seated above the entrance's existing coffered soffit.
  const tiles=gpu?74:40
  for(let i=0;i<tiles;i++){
    const x=(i+.5)*16.5/tiles-8.25, q=Math.abs(x/8.25)
    const a=Math.atan(.65*q**6)*Math.sign(x), lift=.765*q**7
    const w=16.5/tiles/cos(a)+.009
    box(0x482116,x,6.16+lift,26.1,w,.47,2.47,a)
    box(jade,x,6.111+lift,27.328,w,.278,.185,a)
    box(gilt,x,6.342+lift,27.421,w,.17,.195,a)
    box(0xba6120,x,6.667+lift,26.357,w,.194,2.274,a,.245)
    box(0xad5318,x,7.361+lift,24.245,w,.201,2.45,a,.382)
    box(0xdd8423,x,8.574+lift,21.82,w,.208,3.04,a,.528)
    box(0x701d17,x,6.041+lift,26.263,.094,.3,2.09,a)
    face(0xffc659,x,6.344+lift,27.524,.114,.114,pi/4)
    if(gpu){
      box(0xd98629,x,6.766+lift,26.371,.09,.124,2.266,a,.245)
      box(0xe49922,x,7.47+lift,24.245,.093,.128,2.45,a,.382)
      box(0xd98629,x,8.672+lift,21.86,.099,.137,3.04,a,.528)
    }
  }
  // The roof footprint has a depth just over half its width. Give the
  // eye-level model the same proportions, leaving the lobby void untouched.
  const front=19.82,back=-22.48,midZ=(front+back)*.5,depth=front-back
  box(maroon,0,23.99,-2.05,75.76,21.16,38.5)
  box(wood,0,6.68,-19.59,75.76,13.46,2.46)
  box(wood,0,34.72,midZ,78.72,1.42,depth)
  for(const s of [-1,1]){
    // Solid returns, recessed glazing and projecting decks down both flanks.
    box(wood,s*28.04,6.67,-1.73,19.68,13.41,38.11)
    box(0x867966,s*32.35,-.19,-1,29,.35,51.6)
    const side=(c,d,y,z,w,h,l,roll=0)=>place(slab,c,s*d,y,z,w,h,l,roll,0,s*pi*.5)
    const flat=(c,d,y,z,w,h,roll=0)=>place(panel,c,s*d,y,z,w,h,1,roll,0,s*pi*.5)
    const n=17,pitch=depth/n
    for(let i=0;i<=n;i++){
      const z=front-i*pitch
      column(vermilion,s*39.04,16.94,z-.28,.62,33.88)
      column(0x46332f,s*39.04,.37,z-.28,.86,.74)
      column(gilt,s*39.04,.766,z-.28,.78,.057)
      for(let k=0;k<4;k++){
        const y=33.66+k*.35
        side([maroon,teal,blue,jade][k],39.13+k*.27,y,z,1.02+k*.38,.295,1.67+.52*k)
        side(gilt,39.98+k*.53,y+.096,z,1.02+k*.38,.037,.056)
      }
      if(i===n)break
      const centre=z-.5*pitch
      side(0x273435,38.03,2.17,centre,pitch-.11,4.32,.12)
      for(let t of [-.66,0,.66])side(0xa76a31,38.17,2.18,centre+t,.046,4.35,.092)
      for(let h of [.31,1.36,3.67,4.18])side(gilt,38.22,h,centre,pitch,.046,.064)
      for(let row=0;row<10;row++){
        const y=4.58+row*2.92
        const pane=glass[(i*5+row*7+(s>0?1:0)+i*row)%glass.length]
        flat(pane,37.927,y+1.42,centre,pitch-.164,2.58)
        side(0x46261c,38.02,y+1.42,centre,.057,2.61,.137)
        side(0x6b1613,38.43,y+1.49,z,.135,2.73,1.083)
        flat(0x891e17,39.398,y+.54,centre,.415,.415,pi/4)
        flat(gilt,39.418,y+.54,centre,.174,.174,pi/4)
        for(let k of [-1,1]){
          side(red,39.38,y+.563,centre+k*.79,.074,.803,.083)
          flat(red,39.405,y+.526,centre+k*.327,.054,.5)
          flat(vermilion,39.406,y+.513,centre+k*.707,.658,.062)
        }
      }
    }
    for(let row=0;row<10;row++){
      const y=4.58+row*2.92
      side(maroon,38.62,y,midZ,depth+.12,.26,1.68)
      side(0xc1452b,39.47,y+.082,midZ,depth+.12,.076,.084)
      side(0x4d1918,39.38,y-.108,midZ,depth+.11,.064,.124)
      for(let h of [.245,.74,.994])side(vermilion,39.371,y+h,midZ,depth+.06,h>.9?.117:.073,.102)
    }
    for(let [y,c] of [[33.61,maroon],[34.23,blue],[34.8,teal]])side(c,39.09,y,midZ,depth+.72,.635,1.64)
    // Sloping side returns and soffits run continuously into the front eaves.
    for(let i=0;i<72;i++){
      const u=(i+.5)/36-1,z=midZ+u*24.59,rise=3.37*u** 8
      const roll=-s*Math.atan(3.37*8*u**7/24.59),w=.689/cos(roll)+.012
      side(wood,40.71,35.52+rise,z,w,1.065,4.58,roll)
      side(blue,41.76,35.073+rise,z,w,.228,2.51,roll)
      side(teal,43.025,35.4+rise,z,w,.41,.21,roll)
      side(gilt,43.054,35.808+rise,z,w,.411,.32,roll)
      flat(maroon,43.23,35.81+rise,z,.204,.204,pi/4)
      side(jade,41.86,34.986+rise,z,.184,.259,2.5,roll)
    }
    // Close the deep entrance canopy at each end. A solid sloping gable
    // replaces the open space between the pitched tiles and coffered ceiling.
    for(let i=0;i<46;i++){
      const z=18.78+(i+.5)*.18,q=27.06-z
      const y=6.11+.2*q+.022*q*q
      side(0x81241b,7.47,(y+5.59)*.5,z,.19,y-5.59,.41)
      side(0x184b4b,7.719,y-.096,z,.205,.25,.124,-s*(.2+.044*q))
      side(gilt,7.804,y-.153,z,.209,.041,.045,-s*(.2+.044*q))
      if(i%3===0)side(0x572218,7.71,(y+5.51)*.5,z,.083,y-5.51,.112)
    }
    side(blue,7.612,5.53,22.87,8.68,.41,.54)
    for(let h of [5.36,5.66])side(gilt,7.899,h,22.87,8.73,.061,.066)
    for(let j=0;j<11;j++)flat(gilt,7.921,5.521,19.017+j*.742,.159,.159,pi/4)
  }
  // Closed hip roof, with a continuous upturn over the mitred corners.
  const coords=[],polys=[]
  const cap=(d,h,s)=>[s*(18.41+24.59*d),36.08+10.37*(1-d)**1.7+3.37*d**3*Math.abs(h)**8,midZ+24.59*h*d]
  for(let s of [-1,1])for(let long of [false,true]){
    const n=long?105:72
    for(let j=0;j<=n;j++)for(let k=0;k<=13;k++){
      const u=j*2/n-1,d=k/13
      const v=cap(d,u,long?u:s)
      if(long)v[2]=midZ+s*24.59*d
      const l=coords.length/3
      coords.push(...v)
      if(j*k)polys.push(l-15,l-14,l,l,l-1,l-15)
    }
  }
  const shell=new T.BufferGeometry()
  shell.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  shell.setIndex(polys);shell.computeVertexNormals()
  const roof=new T.Mesh(shell,new T.MeshStandardMaterial({color:0xd07a22,roughness:.52,side:T.DoubleSide}))
  roof.castShadow=roof.receiveShadow=true;scene.add(roof)
  box(gilt,0,46.47,midZ,37.94,.47,.57)
  for(let s of [-1,1])for(let i=0;i<6;i++)box(0xe59825,s*(18.45+.211*i),46.65+.046*i*i,midZ,1.01-.096*i,.681,.664)

  for(let [geometry,items] of parts){
    const material=new T.MeshStandardMaterial({roughness:geometry===shaft?.38:.61})
    const m=new T.InstancedMesh(geometry,material,items.length)
    items.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)})
    m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m)
  }
}
