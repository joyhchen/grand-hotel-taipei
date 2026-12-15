import {roadways,mainRoad,surface} from './roads.mjs'

// Tree locations use the same metre grid as the drive. Shapes are shared by
// species and instanced, including the negative spaces between palm leaflets.
export function foliage({T,high,small,put,face,xs,zs}){
  const {sin,cos,hypot,atan2,min,max,abs,PI}=Math,tau=2*PI
  let seed=43511
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const shade=[0x20462e,0x214738,0x2c542e,0x25442e,0x325638,0x2b4d2c]
  const middle=[0x396330,0x416935,0x406733,0x45753e,0x4b712d,0x526d33,0x497443]
  const lime=[0x7d9c3f,0x95a945,0x729440,0x608535,0x768f32,0x749946,0x5f8531]
  function makeGeometry(build) {
    const vertices=[],indices=[]
    const vertex=(...coords)=>{vertices.push(...coords);return vertices.length/3-1}
    const tri=(i,j,k,both=false)=>{indices.push(i,j,k);if(both)indices.push(k,j,i)}
    build(vertex,tri)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setIndex(indices);g.computeVertexNormals()
    // Doubled blades cancel their normals. Give each a varied upward tilt.
    const n=g.attributes.normal
    for(let j=0;j<n.count;j++){
      if(n.getX(j)!==0||n.getY(j)!==0||n.getZ(j)!==0)continue
      const x=.7*sin(j*1.26),z=.39*cos(j*1.752),k=1/hypot(x,1,z)
      n.setXYZ(j,x*k,k,z*k)
    }
    return g
  }
  // Uneven whorls of overlapping flattened leaf clusters. Finer sprays
  // interleave with the denser inner silhouette rather than a sphere.
  // Irregular overlapping horizontal whorls give the crown a rounded
  // profile. Alternate the ring offset to avoid vertical facets.
  const savedSeed=seed
  const canopy=makeGeometry((v,t)=>{
    const top=v(.037,.478,.016),bottom=v(-.04,-.44,-.07),n=high?10:8
    for(let j=0;j<3;j++){
      for(let i=0;i<n;i++){
        let a=tau*(i+(j%2)*.5)/n,r=(j===1?.48:j?.389:.336)*(.84+.332*rnd())
        v(r*cos(a),(.305-.283*j)+rnd()*.143-.066,r*sin(a))
      }
      for(let i=0;i<n;i++){
        const l=2+i+j*n,r=2+(i+1)%n+j*n
        if(j===0)t(top,r,l)
        if(j===2)t(bottom,l,r)
        if(j){
          if(j%2){t(l-n,r-n,l);t(l,r-n,r)}
          else {t(l-n,r-n,r);t(l,l-n,r)}
        }
      }
    }
  })
  // Short fans of leaves cover the crown, including its silhouette. They
  // are separate tapered surfaces, with air gaps between their tips.
  const spray=makeGeometry((v,t)=>{
    const n=small?9:high?27:19
    for(let i=0;i<n;i++){
      const a=i*2.4,lat=(rnd()-.48)*2.41,y=.394*sin(lat),r=.449*cos(lat)
      const u=cos(a),z=sin(a),w=.018+.027*rnd()
      const cx=r*u,cz=r*z
      const p=v(cx,y,cz)
      for(let j=-1;j<=1;j+=2){
        const k=a+j*.5,b=.086+rnd()*.078,dx=b*cos(k),dz=b*sin(k)
        const dy=.081*sin(lat)+rnd()*.132-.088
        const q=v(cx+.47*dx-w*z,y+dy*.56+.028,cz+.47*dz+w*u)
        const tip=v(cx+dx,y+dy,cz+dz)
        const l=v(cx+.47*dx+w*z,y+dy*.56+.01,cz+.47*dz-w*u)
        t(p,q,tip,true);t(p,tip,l,true)
      }
    }
  })
  canopy.userData.foliage=spray.userData.foliage=true
  spray.userData.tips=true
  seed=savedSeed
  for(let k=0;k<2*(high?13:10)+5*(high?14:9);k++)rnd()
  // A swept midrib and alternating, tapered pinnae with drooping tips.
  const frond=makeGeometry((v,t)=>{
    const n=high?12:8
    const curve=f=>.87*f-1.145*f*f
    let left,right
    for(let j=0;j<=n;j++){
      const f=j/n,b=.017*(1-.6*f),l=v(-b,curve(f),f),r=v(b,curve(f),f)
      if(j){
        t(left,l,r,true);t(left,r,right,true)
        for(let s of [-1,1]){
          const u=f-.44/n,width=.045+.127*Math.sin(u*PI)**.72
          let tip=v(width*s,curve(u)-width*(.5+.53*rnd()),u+.065)
          if(high){
            let ridge=v(width*.68*s,curve(u)-.023,u+.108)
            t(s<0?left:right,ridge,tip,true)
            t(s<0?left:right,s<0?l:r,ridge,true)
          }else t(s<0?left:right,s<0?l:r,tip,true)
        }
      }
      left=l;right=r
    }
  })
  const stalk=new T.CylinderGeometry(.27,.5,1,high?7:4,1,true)
  const palmTrunk=makeGeometry((v,t)=>{
    const n=high?8:6,heights=high?[0,.08,.24,.51,.7,.87,.93,1]:[0,.16,.58,.89,1]
    for(let j=0;j<heights.length;j++){
      let y=heights[j],r=(.031-.014*y+.018*Math.exp(-16*y))
      for(let i=0;i<n;i++){
        let a=tau*i/n
        v(r*cos(a),y,r*sin(a)+.094*y*y)
        if(!j)continue
        const q=j*n+i,b=j*n+(i+1)%n
        t(q-n,q,b);t(q-n,b,b-n)
      }
    }
  })
  const joint=new T.CylinderGeometry(.5,.5,1,high?8:5,1,true)
  const branch=(c,x,y,z,X,Y,Z,w)=>{
    put(stalk,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,hypot(X-x,Y-y,Z-z),w,atan2(X-x,Z-z),0,atan2(hypot(X-x,Z-z),Y-y))
  }
  // Use the triangulated terrain's exact slope for the two-toned patches
  // beneath the canopy, even where the stair and road gradients meet.
  function land(x,z,offset=.018){
    if(z< -4.02)return [x,-.17+offset,z]
    let i=1,j=1
    while(i<xs.length-1&&x>xs[i])i++
    while(j<zs.length-1&&z>zs[j])j++
    const a=xs[i-1],b=xs[i],p=zs[j-1],q=zs[j],u=(x-a)/(b-a),v=(z-p)/(q-p)
    const y=(1-max(u,v))*surface(a,p)+min(u,v)*surface(b,q)+(v>u?(v-u)*surface(a,q):(u-v)*surface(b,p))
    return [x,y-.165+offset,z]
  }
  function shadow(x,z,r){
    const a=x+.23*r,b=z-.34*r,base=land(x,z,.035),n=high?12:8
    let l,o,start,outer
    for(let i=0;i<=n;i++){
      const A=tau*i/n,d=r*(.69+rnd()*.29),u=cos(A)*d,v=sin(A)*d
      const p=i===n?start:land(x+u*.42,z+v*.42,.027)
      const q=i===n?outer:land(a+u,b+v,.01)
      if(i===0){start=p;outer=q}
      else{
        face(0x384f2a,base,p,l)
        face(0x4c6331,l,p,q,o)
        const f=.72+rnd()*.46
        face(0x425628,land(a+u*f,b+v*f,.034),land(a+u*1.22,b+v*1.22,.03),land(a+u*1.08+.13*r,b+v*1.08+.177*r,.033))
      }
      l=p;o=q
    }
  }
  function palm(x,z,h){
    const y=surface(x,z)-.23,a=tau*rnd(),r=.094*h
    put(palmTrunk,pick([0xa89973,0x8a8061,0x7f7157]),x,y,z,h,h,h,a)
    const u=x+r*sin(a),v=z+r*cos(a)
    put(joint,0x788246,u,y+h*.968,v,.047*h,.153*h,.047*h,a,0,.141)
    const count=high?14:11
    for(let j=0;j<count;j++){
      let k=j/(count-1),A=a+j*2.39996,L=h*(.371-.114*k)*(.91+rnd()*.21)
      put(frond,pick(k<.27?shade:k<.77?middle:lime),u,y+h*(.996+k*.038),v,L,L,L,A,0,.54-1.45*k)
    }
    // Pale horizontal scars in the bark where older fronds detached.
    for(let j=0,n=high?10:4;j<n;j++){
      const t=.12+.742*(j+.5)/n,d=(.065-.028*t+.036*Math.exp(-16*t))*h
      put(joint,0x665941,x+r*t*t*sin(a),y+h*t,z+r*t*t*cos(a),d,.035,d,a,0,.188*t)
    }
    shadow(x,z,h*.253)
  }
  function broad(x,z,h){
    const y=surface(x,z)-.3,a=rnd()*tau,bark=pick([0x665141,0x66543b,0x483c2c,0x585045]),trunk=h*.078
    let X=x+.072*h*cos(a),Z=z+.079*h*sin(a),Y=y+h*.39
    branch(bark,x,y,z,X,Y,Z,trunk)
    branch(bark,X,Y,Z,x,y+.871*h,z,trunk*.68)
    const count=high?8:6
    for(let i=0;i<count;i++){
      const f=i/(count-1),A=a+i*2.39996,d=h*(.32-.261*f),u=x+d*cos(A),v=z+d*sin(A),b=y+h*(.553+.383*f)
      let midX=(X+u)*.5,midZ=(Z+v)*.5,midY=Y+(b-Y)*.308
      branch(bark,X,Y,Z,midX,midY,midZ,trunk*.533)
      branch(bark,midX,midY,midZ,u,b,v,trunk*.302)
      const L=h*(.378+rnd()*.132)
      put(canopy,pick(f<.46?shade:middle),u,b,v,L,L*.79,L*1.12,A,.21*cos(A))
      put(spray,pick(f<.5?middle:lime),u,b+.057*h,v,L*1.11,L*.915,L*1.244,A)
      if(i%2===0){
        let U=u+.144*h*cos(A),V=v+.144*h*sin(A)
        put(canopy,pick(f<.3?shade:middle),U,b-.031*h,V,.68*L,L*.473,L*.78,A+.231)
        if(high)put(spray,pick(lime),U,b+.008*h,V,.83*L,L*.582,L*.91,A+.171)
      }
    }
    shadow(x,z,h*.33)
  }
  function shrub(x,z,r,flower=false){
    const prior=seed
    const y=surface(x,z),a=rnd()*tau
    put(canopy,pick(middle),x,y+.229*r,z,r,r*.88,r*1.17,a)
    put(spray,pick(lime),x,y+.35*r,z,r*1.074,r*.788,r*1.21,a+.72)
    if(flower)for(let j=0;j<(high?10:6);j++){
      const dot=(.11+.19*rnd())*r,ang=a+j*2.4
      put(canopy,pick([0xca375a,0xfcaba1,0xea6188,0xbd144b]),x+dot*cos(ang),y+(.69-.9*(dot/r)**2)*r,z+dot*sin(ang),r*.114,r*.124,r*.136,ang)
    }
    seed=prior
  }
  // Binned centreline segments keep the check against curved roads cheap.
  const bins=new Map(),bin=(x,z)=>Math.floor(x/16)+Math.floor(z/16)*128
  for(const [line,w] of roadways)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],segment=[x,z,u-x,v-z,w]
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){
      const k=bin(x,z)+a+128*b
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(segment)
    }
  }
  function safe(x,z,r){
    const u=abs(x)
    if(z<5.08+r&&u<(small?62:44)+r)return false
    if(z<90+r&&u<15.88+r)return false
    if(z<139+r&&z>84-r&&u<17.4+r)return false
    if(z>69-r&&z<118+r&&x>12-r&&x<45+r)return false
    if(z>119-r&&z<135+r&&x> -12-r&&x<29+r)return false
    for(let [p,q,a,b,w] of bins.get(bin(x,z))||[]){
      const t=min(1,max(0,((x-p)*a+(z-q)*b)/(a*a+b*b||1)))
      if((x-p-t*a)**2+(z-q-t*b)**2<(w+r+.41)**2)return false
    }
    return true
  }
  // Keep taller branches clear of the view from the canopy and drive.
  seed=45147
  function plant(x,z,h,pinnate=false){
    let r=h*(pinnate?.32:.48)
    if(x>0&&z>0&&abs(x-.316*(z+12))<r+5)h=min(h,.51-surface(x,z))
    if(h<2.45||!safe(x,z,h*(pinnate?.19:.32)))return
    const prior=seed
    if(pinnate)palm(x,z,h)
    else broad(x,z,h)
    seed=prior
  }
  for(let s of [-1,1]){
    // Frame the staircase and the upper corners of the turning circle.
    for(let [x,z,h] of [[19.1,9.3,8.1],[26.3,8.64,7.03],[34,11.85,8.94],[21.55,23,7.86],[23.54,49,6.53],[20.85,68,7.21],[18.7,145,8.04]]){
      plant(s*x,z,h+rnd()*.79,true)
    }
    for(let [x,z] of [[22.5,13.78],[29.9,11.8],[32.7,18.4],[20.15,17.25],[25,28.5],[28,37],[20,41.8],[22.8,56.2],[22.15,63.2],[24.41,77.3]])
      plant(s*x,z,4.63+rnd()*2.27)
    for(let i=0;i<16;i++){
      let x=s*(16.8+i*1.336),z=6.56+1.23*sin(i*.231)
      if(safe(x,z,.84))shrub(x,z,1.865,i%5<3)
    }
    // Background groves continue behind each wing past the first bend.
    for(let i=0;i<10;i++){
      let x=s*((small?69:48)+rnd()*7.34),z=-3.5-i*5.6
      plant(x,z,7.7+rnd()*6.12,i%4===0)
    }
  }
  let dist=0,lastTree=[0,0],lastBush=[0,0]
  for(let i=1;i<mainRoad.length;i++){
    const [x,z]=mainRoad[i],[p,q]=mainRoad[i-1],length=hypot(x-p,z-q)
    dist+=length
    if(z>181||z<7.5||length<.01)continue
    for(let k=0;k<2;k++){
      const u=(k?1:-1)*(z-q)/length,v=(k?-1:1)*(x-p)/length
      if(dist-lastTree[k]>9.06){
        const d=7.36+rnd()*1.74
        plant(x+u*d,z+v*d,5.34+rnd()*3.68,rnd()<.24)
        lastTree[k]=dist
      }
      if(dist-lastBush[k]>1.36){
        const d=5.68+rnd()*.37,X=x+u*d,Z=z+v*d
        if(safe(X,Z,1.13))shrub(X,Z,1.62+rnd()*.516,rnd()<.27)
        lastBush[k]=dist
      }
    }
  }
  // Dense woodland beyond the drive. Smaller lobes break the skyline while
  // most of the canopy volume comes from a single low-cost indexed hull.
  for(let j=0;j<(small?1160:823);j++){
    const x=(rnd()-.5)*264,z=rnd()*285-69,r=2.53+rnd()*5.8
    if(!safe(x,z,r*.81)||abs(x)<36&&z<94)continue
    let h=r*(1.33+rnd()*.69)
    if(z>0&&abs(x-.31*(z+12))<r+5)h=min(h,.73-surface(x,z))
    if(h<1)continue
    const y=surface(x,z),a=tau*rnd()
    const prior=seed
    put(canopy,pick(shade),x,y+h*.34,z,r*1.82,h*1.214,r*1.74,a)
    for(let k=0;k<(high?3:2);k++){
      const b=a+k*2.4
      put(canopy,pick(middle),x+.41*r*cos(b),y+h*(.68+.11*rnd()),z+.41*r*sin(b),r*1.17,h*.61,r*1.158,b)
      if(!small&&abs(x)<50&&z<165&&k===0)put(spray,pick(lime),x+.41*r*cos(b),y+h*.775,z+.41*r*sin(b),r*1.21,h*.63,r*1.21,b)
    }
    seed=prior
  }
  // A second line of trees continues behind both ends of the hotel.
  // Keep both service roads open where they pass behind the eastern wing.
  if(!small)for(let side of [-1,1]){
    for(let i=0;i<96;i++){
      const x=side*(29+52*rnd()),z=-63-38*rnd(),r=3.7+4.4*rnd()
      if(!safe(x,z,r*.65)&&abs(x)>42)continue
      put(canopy,pick(shade),x,r*.49,z,1.9*r,1.82*r,1.82*r,i*.71)
      put(canopy,pick(middle),x+.34*r,r*1.135,z,1.45*r,.91*r,1.41*r,i*.67)
    }
  }
}
