// Local ground coordinates run southeast towards the business district.
// The two floors look out over the same river from different elevations.
export function city({T, scene, mode, render, B:rawBox, put:rawPut, leaf, light, pi, sin, cos}) {
  const gpu = render.isWebGLRenderer, balcony=mode===3, sign=balcony?-1:1
  const eyeZ=balcony?-7:20, angle=balcony?pi:0, ground=balcony?-28:-18
  const depth=7.5,vertical=5.08,bankY=balcony?-43.3:-33.3
  const pos=(x,y,z)=>[x*depth,bankY+(y-ground)*vertical,eyeZ+(z-eyeZ)*depth]
  function put(geo,c,x,y,z,w,h,l,a=0,b=0,r=0){
    const flat=Math.abs(r)>1.5
    rawPut(geo,c,...pos(x,y,z),w*depth,h*(flat?depth:vertical),l*(flat?vertical:depth),a,b,r)
  }
  const B=(c,x,y,z,w,h,l,...rest)=>rawBox(c,...pos(x,y,z),w*depth,h*vertical,l*depth,...rest)
  const X=x=>sign*x, Z=d=>eyeZ+sign*d
  let seed=30483
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const pick=a=>a[Math.floor(random()*a.length)]
  const box=(c,x,y,d,w,h,l,a=0)=>B(c,X(x),y,Z(d),w,h,l,angle+a)
  const panel=new T.PlaneGeometry(1,1)
  function face(c,x,y,d,w,h,a=0){
    put(panel,c,X(x),y,Z(d),w,h,1,angle+pi+a)
  }
  function flat(c,x,y,d,w,l,a=0){
    put(panel,c,X(x),y,Z(d),w,l,1,angle+a,0,-pi/2)
  }
  // Long multilayered ridges. Each layer has an independent silhouette and
  // folded foothills, so the crests retain depth while the observer walks.
  function ribbon(c,rows){
    const positions=[],indices=[]
    for(let i=0;i<rows.length;i++){
      for(let [x,y,d] of rows[i])positions.push(...pos(X(x),y,Z(d)))
      let k=i*2
      if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setIndex(indices);g.computeVertexNormals()
    const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.98}))
    m.receiveShadow=false;scene.add(m)
  }
  const crestColors=[0xb5c7d7,0x819db2,0x526f86]
  for(let l=0;l<3;l++){
    let row=[],low=[],n=gpu?520:304
    for(let i=0;i<=n;i++){
      let t=i/n*2-1, a=t*1.53, q=a+l*2.567
      let distance=489-68*l+sin(5*q)*12+cos(13*q)*4
      let ridge=48-12*l+12*sin(4*q+2)+6*cos(16*q)+2.5*sin(37*q)+1.53*cos(71*q)+1.6*random()
      let x=sin(a),z=cos(a)
      let point=(r,y)=>[r*x,ground+18+y,Math.max(35,r*z)]
      let top=point(distance,ridge)
      let fold=point(distance-10-10*sin(q*8),ridge-10-7*cos(q*22)-random()*3)
      row.push([top,fold])
      low.push([fold,point(distance-30-14*sin(q*13),-29)])
    }
    ribbon(crestColors[l],row)
    ribbon([0x9fb6cc,0x748ea3,0x496978][l],low)
  }
  const bank=d=>63+5*sin(d*.035)+2.1*sin(d*.059)
  // Parks, sloped flood walls and water. Don't cap the river with a single
  // horizon-wide rectangle; carry the curve along both banks.
  flat(0x8c9381,0,ground-.32,192.5,694,315)
  const water=[],grass=[],grassFar=[],edge=[],edgeFar=[]
  for(let i=-96;i<=96;i++){
    const x=i*2.4,b=bank(x)
    const p=(dz,dy)=>[x,ground+dy,b+dz]
    water.push([p(-9,0),p(9,0)])
    grass.push([p(35-b,.14),p(-10,.14)])
    grassFar.push([p(10,.16),p(19,.16)])
    edge.push([p(-10,.15),p(-9,0)])
    edgeFar.push([p(9,0),p(10,.18)])
  }
  ribbon(0x79aabc,water);ribbon(0x69905a,grass);ribbon(0x79a350,grassFar)
  ribbon(0xd7ccb2,edge);ribbon(0xabb5b1,edgeFar)
  for(let i=0;i<(gpu?700:166);i++){
    let x=random()*208-104
    flat(pick([0x9fbfc3,0x92b5bc,0x93bbd2,0x7096aa,0xc1d1c6]),x,ground+.018,bank(x)+random()*16-8,.45+random()*3,.05+random()*.11)
  }
  for(let i=0;i<(gpu?450:96);i++){
    let x=random()*244-122,d=bank(x)+(random()<.46?-1:1)*(11+random()*5)
    let a=.74+random()*1.45
    put(leaf,pick([0x41633e,0x507347,0x658547,0x598056,0x8b994f]),X(x),ground+.4,Z(d),a*1.88,a,a*1.07,random()*pi)
  }
  // Concrete spans carrying two narrow traffic lanes. The primary span's
  // paired steel arches and hanger rods break up the silhouette of the river.
  function bridge(x,skew,arch){
    let d=bank(x), h=ground+3.05, a=skew
    function loc(u,v){return [x+u*cos(a)+v*sin(a),d+v*cos(a)-u*sin(a)]}
    function slab(c,u,y,v,w,height,length,rx=0){
      const [xx,dd]=loc(u,v)
      put(beam,c,X(xx),y,Z(dd),w,height,length,angle+a,0,rx)
    }
    slab(0xb5bbb7,0,h,0,3.2,.55,44)
    slab(0x737d83,0,h+.29,0,2.94,.08,44)
    for(let s of [-1,1]){
      slab(0xf1e7c7,1.51*s,h+.42,0,.15,.22,44)
      for(let i=-2;i<=2;i++)slab(0xa5a99f,s*.85,ground+1.48,i*8,.57,3,.95)
      if(!arch)continue
      let n=gpu?38:20
      const y=v=>h+.36+4.6*(1-v*v/169)
      for(let i=0;i<n;i++){
        let v=26*(i/n-.5),l=26/n,dy=y(v+l)-y(v)
        slab(0xffefcf,s*1.4,(y(v)+y(v+l))*.5,v+l/2,.24,.27,Math.hypot(l,dy)+.05,-Math.atan2(dy,l))
        if(i&&i%2===0)slab(0xe6ddc3,s*1.4,(h+y(v))*.5,v,.067,y(v)-h,.067)
      }
    }
    for(let t=0;t<(gpu?17:7);t++){
      let v=random()*40-20,s=random()<.5?-.61:.61
      slab(pick([0xe4c163,0xfff8e3,0x516078,0xe9e5d8]),s,h+.54,v,.46,.31,1.1)
    }
  }
  const beam=new T.BoxGeometry(1,1,1)
  bridge(-18,.45,true);bridge(46,-.22,false)
  // Alternating residential blocks and commercial streets. Use recessed
  // window bands in the distance and individual panes in the foreground.
  const facades=[0xd9cdbf,0xe1d9c9,0xd6c4ad,0xcbbba9,0xb9afa4,0xd5d2c9,0xaab5b7,0xd6d3bf,0xc79982,0xbdaba8]
  const offices=[0x79a0aa,0x89a4b2,0x719196,0x98b1bb,0x7694ac]
  const glass=[0x667a86,0x547787,0x7b8e96,0x516775,0x4c626a]
  // Distant business towers, construction cores and rooftop mechanical decks.
  // The taller groups flank the Xinyi silhouette and keep the spire in view.
  const tx=64,td=207
  function tower(x,d,w,l,h){
    let y=ground+h, glassTint=pick(offices)
    box(glassTint,x,ground+h*.5,d,w,h,l)
    box(0x94a5a6,x,y+.65,d,w*.72,1.3,l*.7)
    box(0x5a717b,x-w*.12,y+1.62,d+.5,w*.38,.78,l*.47)
    if(random()>.45)box(0x737772,x-w*.14,y+2.9,d,.17,2.1,.17)
    let z=d-l*.5-.18
    for(let s of [-1,1])face(0xb8c7c2,x+w*.436*s,y-h*.46,z,.19,h*.92)
    for(let i=0;i<16;i++){
      face(i%4===0?0xbac4b7:0x547685,x,y-.6-i*h/16,z,w*.79,.28)
      if(gpu&&i%3===0)face(light,x+w*(random()-.5)*.61,y-i*h/16,z,.48,.33)
    }
  }
  for(let i=0;i<25;i++){
    let d=235+random()*54,x=(i-12)*15.5+random()*4.5
    if(Math.abs(x/d-tx/td)<.047)continue
    tower(x,d,5+random()*4,8.1,19+random()*10)
  }
  for(let [x,d,h] of [[35,185,24],[88,193,25],[-22,188,22],[-52,179,25]])tower(x,d,5.5,6,h)
  // Stepped river embankment, tree-lined park path and reflected highlights.
  let path=[],wall=[]
  for(let i=-78;i<=78;i++){
    let x=i*1.8,d=bank(x)
    path.push([[x,ground+.24,d+11],[x,ground+.24,d+12.2]])
    wall.push([[x,ground+.23,d-9.89],[x,ground+.23,d-9.49]])
  }
  ribbon(0xddc89d,path);ribbon(0xe7decd,wall)
  let remaining=gpu?30000:8000
  function block(x,d,w,l,h,office){
    let c=pick(office?offices:facades)
    let front=d-l*.5-.135, yy=ground+h
    box(c,x,ground+h*.5,d,w,h,l)
    if(gpu&&d<180&&h>6){
      box(0xc4bcb0,x,yy,d,w+.24,.32,l+.24)
      if(random()>.48)box(0xaab9c2,x-w*.23,yy+.53,d-.78,.83,.91,.86)
    }
    if(random()<.58){
      box(pick([0x9cacaf,0xb7b1a6,0xf2e5cd]),x+w*.12,yy+.33,d+.2,w*.59,.67,l*.62)
    }
    let levels=Math.min(gpu?13:6,Math.floor(h/1.65))
    let step=(h-.87)/levels
    const pane=pick(glass)
    for(let j=0;j<levels&&remaining>0;j++){
      const y=yy-.78-(j+.42)*step
      let strips=d<185&&Math.abs(x)<125?(gpu?5:4):(gpu?3:1)
      for(let k=0;k<strips;k++){
        let ww=(w-.6)/strips
        face(random()<(gpu?.105:.072)?light:pane,x+(k-(strips-1)*.5)*ww,y,front,ww*.85,step*(office?.72:.42))
        remaining--
      }
      if(gpu&&j%2===0)face(pane,x-Math.sign(x)*(w*.5+.13),y,d,l*.8,step*.45,Math.sign(x)*pi/2)
    }
    if(office){
      face(0xcdd7d4,x,yy-.26,front,w+.07,.37)
      for(let s of [-1,1])face(0xced8db,x+w*.405*s,yy-h*.5,front-.15,.16,h)
    }
  }
  const rows=gpu?18:12,cols=gpu?61:47
  for(let row=0;row<rows;row++){
    let d=90+row*(gpu?11:15),spacing=gpu?8.26:10.55
    flat(0x878989,0,ground-.16,d-5.1,480,1.8)
    for(let col=0;col<cols;col++){
      let x=(col-(cols-1)/2)*spacing+random()*2.4-1.2
      let z=d+random()*3-1.5
      if(Math.abs(x-tx)<8&&Math.abs(z-td)<9)continue
      let district=Math.exp(-Math.pow((x-56)/46,2)-Math.pow((z-181)/42,2))
      let office=random()<.12+district*.42
      let h=4.6+random()**1.6*11.2+(office?random()*7:0)+district*(4.7+random()*7.2)
      if(row<2)h*=.74
      if(Math.abs(x/z-tx/td)<.038&&z<td)h=Math.min(h,13.5)
      block(x,z,spacing*(.53+random()*.34),4.9+random()*2.8,h,office)
    }
  }
  // Characteristic eight ascending bamboo modules, a broader tapering base,
  // projecting collars, corner fins, crown and tiered mast. Rotate the tower
  // enough to distinguish two faces even when centred in the view.
  const yaw=.17,top=33,base=ground+15.6,head=top-8.7
  const unit=new T.BoxGeometry(1,1,1)
  function detail(c,u,y,v,w,h,d){
    put(unit,c,X(tx+u*cos(yaw)+v*sin(yaw)),y,Z(td+v*cos(yaw)-u*sin(yaw)),w,h,d,angle+yaw)
  }
  function taper(c,y0,y1,w0,w1){
    let geo=new T.CylinderGeometry(w1*.70711,w0*.70711,y1-y0,4,1,false,pi/4)
    put(geo,c,X(tx),(y0+y1)*.5,Z(td),1,1,1,angle+yaw)
  }
  taper(0x227783,ground,base,8,4.2)
  const step=(head-base)/8
  for(let i=0;i<8;i++){
    let y=base+i*step
    taper(i%2?0x227881:0x22717c,y,y+step,4.05,5.32)
    detail(0x7eb3af,0,y+step-.14,0,5.47,.23,5.47)
    for(let f=0;f<5;f++)detail(light,(f-2)*.94,y+step-.274,-2.69,.27,.125,.055)

    detail(0x19505e,0,y+step-.34,0,5.33,.16,5.33)
    for(let k=1;k<5;k++){
      let w=4.12+1.27*k/5
      detail(0x448e94,0,y+step*k/5,0,w,.045,w)
    }
    for(let s of [-1,1]){
      detail(0xe4be66,s*2.55,y+step-.06,-2.54,.31,.41,.37)
      detail(0x8abcd0,s*1.21,y+step*.46,-2.39,.099,step*.74,.11)
    }
  }
  detail(0x235a6b,0,head+1,0,3.45,2.03,3.45)
  taper(0x6399a4,head+2,head+3.65,3.45,1.06)
  for(let [dy,w,h,c] of [[3.68,1.32,.55,0xb5cbc5],[4.27,.79,1.25,0x45657a],[6.7,.24,4,0x73929e],[8.24,.19,.68,0xd8cfc7],[8.7,.34,.21,light]])detail(c,0,head+dy,0,w,h,w)
}
