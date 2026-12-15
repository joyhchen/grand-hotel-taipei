import {tile as glazedTile} from './carvings.mjs'
// Local metres. The central opening spans the two lanes of the front drive.
// References: Taipei Travel attraction 599 and Wikimedia Commons FRD 7615.
export function paifang({B,C,rod,put,T,light,high,leaf}){
  const red=0xb02b20,ox=0x71211a,blue=0x153d55,green=0x1d7866,gold=0xeab355
  const stone=0xd5ccb8,ash=0x8b8377,tile=0xc16c21,ridge=0xef9f31
  const sides=[-1,1],panels=new Map()
  function quad(c,a,b,d,e,n){
    let p=panels.get(c)
    if(!p)panels.set(c,p=[])
    let u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
    let f=d[0]-a[0],g=d[1]-a[1],h=d[2]-a[2]
    const single=a[0]===e[0]&&a[1]===e[1]&&a[2]===e[2]
    if((v*h-g*w)*n[0]+(w*f-u*h)*n[1]+(u*g-v*f)*n[2]<0){
      p.push(...a,...d,...b)
      if(!single)p.push(...a,...e,...d)
    }else{
      p.push(...a,...b,...d)
      if(!single)p.push(...a,...d,...e)
    }
  }
  const top=[0,1,0],down=[0,-1,0]
  // Hipped tile roofs. Profile curves ease into the raised corner ridges.
  function roof(x,y,width,depth,rise){
    const half=width*.5,r=half-.41*depth
    const steps=high?5:3,n=Math.ceil(half*(high?4.2:1.45))*2
    const offset=(pt,h)=>[pt[0],pt[1]+h,pt[2]]
    for(let s of sides){
      const front=[0,0,s],side=[s,0,0]
      function at(t,u){
        return [x+t*(r+.41*depth*u),y+rise*((1-u)**1.78+.46*t**6*u**2.5),s*u*depth*.5]
      }
      for(let i=0;i<n;i++){
        let t=2*i/n-1,v=2*(i+1)/n-1
        for(let j=0;j<steps;j++){
          let u=j/steps,w=(j+1)/steps
          const a=at(t,u),b=at(v,u),c=at(v,w),d=at(t,w)
          quad(i%2?tile:0xe18726,a,b,c,d,top)
          if(i===0||i===n-1){
            const A=i===0?a:b,D=i===0?d:c
            rod(gold,offset(A,.045),offset(D,.045),rise*.075)
          }
        }
        let a=at(t,1),b=at(v,1)
        quad(ridge,a,b,offset(b,-.137),offset(a,-.137),front)
        quad(ox,offset(a,-.137),offset(b,-.137),[b[0],y-.21,0],[a[0],y-.21,0],down)
        if(high&&!(i%2))quad(gold,[a[0],a[1]-.03,a[2]+s*.007],[a[0]+.07,a[1]-.03,a[2]+s*.007],[a[0]+.069,a[1]-.11,a[2]+s*.007],[a[0],a[1]-.11,a[2]+s*.007],front)
      }
      // Seal triangular hip at each end and finish ridge ends with finials.
      for(let j=0;j<steps;j++){
        let u=j/steps,w=(j+1)/steps,a=at(s,u),b=at(s,w)
        quad(0xd68126,a,b,[b[0],b[1],-b[2]],[a[0],a[1],-a[2]],top)
        if(j===steps-1){
          const base=[b[0],b[1],-b[2]]
          quad(ridge,b,base,offset(base,-.137),offset(b,-.137),side)
          quad(ox,offset(b,-.137),offset(base,-.137),[b[0],y-.21,0],[b[0],y-.21,.001],side)
        }
      }
      let h=y+rise
      rod(ridge,[x+s*(r-.094),h,0],[x+s*(r+.23),h+.354,0],.172)
      {
        put(leaf,gold,x+s*(r+.2),h+.33,0,.32,.51,.26,0,-s*.48)
        for(let f of sides){
          const end=at(f,1)
          rod(gold,end,[end[0]+f*.157,end[1]+.222,end[2]+s*.04],.084)
        }
      }
    }
    B(ridge,x,y+rise,0,r*2,.21,.225)
    B(ox,x,y-.239,0,width*.841,.238,depth*.717)
    B(green,x,y-.399,0,width*.789,.146,depth*.594)
  }
  // A gilt line is an oriented ribbon built into each carved face.
  function line(color,z,x,y,X,Y,t){
    let r=t/(2*Math.hypot(X-x,Y-y)),a=(Y-y)*r,b=(x-X)*r
    quad(color,[x+a+b,y+b-a,z],[X+a-b,Y+b+a,z],[X-a-b,Y-b+a,z],[x-a+b,y-b-a,z],[0,0,Math.sign(z)])
  }
  function beam(x,y,w,h,d){
    B(blue,x,y,0,w,h,d)
    for(let s of sides){
      B(gold,x,y+s*(h*.5-.044),0,w+.07,.08,d+.08)
      B(ox,x,y+s*(h*.5+.093),0,w+.13,.146,d+.057)
      const n=2*Math.floor(w/2.5)+1,t=w/n
      for(let i=-(n>>1);i<=(n>>1);i++){
        let cx=x+t*i,z=s*(d*.5+.01)
        for(let k of sides){
          line(gold,z,cx,y+k*h*.286,cx+t*.311,y,.05)
          line(gold,z,cx,y+k*h*.286,cx-t*.311,y,.05)
        }
        if(high)B(green,cx,y,0,.239,.239,d+.058,0,Math.PI/4)
      }
    }
  }
  const post=new T.CylinderGeometry(.5,.5,1,high?20:10)
  function pillar(x,h,k){
    put(post,red,x,h*.5,0,k,h,k)
    B(ash,x,.14,0,k*1.35,.28,k*1.52)
    B(stone,x,.604,0,k*1.24,.675,k*1.33)
    B(ash,x,.978,0,k*1.327,.126,k*1.4)
    for(let p of [1.11,h-.79])put(post,gold,x,p,0,k*1.089,.139,k*1.089)
    for(let i=0;i<3;i++){
      let w=k*(1.21+i*.49),y=h-.585+i*.235
      B([green,ox,blue][i],x,y,0,w,.235,k*1.25)
      if(high)B(gold,x,y+.021,0,w+.035,.041,k*1.327)
    }
  }
  for(let s of sides){
    pillar(s*6.7,10.63,1.02)
    pillar(s*11.44,7.44,.858)
    beam(s*9.066,6.25,5.1,.85,1.042)
    roof(s*9.994,7.57,9.615,3.621,1.466)
    roof(s*6.70,9.309,5.106,3.912,1.055)
    B(red,s*6.7,8.367,0,1.507,1.033,1.341)
    pillar(s*14.024,5.536,.614)
    beam(s*12.697,5.346,2.993,.612,.843)
    roof(s*13.297,5.966,4.12,2.331,.859)
  }
  beam(0,7.089,13.438,1.119,1.342)
  B(green,0,9.051,0,13.102,2.524,1.097)
  B(blue,0,8.91,0,12.81,1.907,1.52)
  roof(0,10.706,16.473,5.628,2.062)
  for(let j=-28;j<=28;j++){
    const x=j*.289,u=x/8.237,roll=Math.atan(.691*Math.abs(u)**5)*Math.sign(u)
    glazedTile(put,x,10.728+.9485*u**6,2.847,.29/Math.cos(roll),roll)
  }
  for(let i=-6;i<=6;i++){
    B(ox,i*.988,10.09,0,.319,.429,2.464)
    if(high){
      B(gold,i*.988,10.052,0,.141,.142,2.491,0,Math.PI/4)
      B(blue,i*.988,10.285,0,.575,.155,2.871)
    }
  }
  // Hand drawn, right-to-left 圓山大飯店. Each set of coordinates describes
  // connected strokes in a ten-unit square. Reverse the order on the far face.
  B(gold,0,8.91,0,8.03,1.836,1.665)
  B(0x163548,0,8.91,0,7.847,1.668,1.702)
  const glyphs=[
    [[.65,.48,.65,9.74],[.65,.55,9.38,.55,9.38,9.73],[.68,9.37,9.38,9.37],[3.18,1.61,6.81,1.61,6.81,2.93,3.18,2.93,3.18,1.61],[2.61,3.96,7.39,3.96,7.39,7.313,2.61,7.313,2.61,3.96],[2.67,5.05,7.3,5.05],[2.67,6.151,7.3,6.151],[3.98,7.44,2.39,8.41],[6.01,7.47,7.71,8.37]],
    [[5,.41,5,8.624],[1.24,3.6,1.24,8.817,8.783,8.817],[8.783,3.461,8.783,9.337]],
    [[.73,3.741,9.282,3.548],[5.152,.429,4.853,4.02,4.123,6.334,2.84,7.924,.65,9.397],[5.06,4.24,6.22,6.507,7.612,8.167,9.439,9.301]],
    [[.315,3.225,2.526,.506,4.408,2.419],[2.31,2.251,2.698,3.069],[1.194,3.684,3.978,3.684,3.978,6.558,1.193,6.558],[1.193,5.086,3.902,5.086],[1.193,3.684,1.193,9.305,3.4,8.262],[2.991,7.315,4.266,8.985],[9.344,.776,5.448,1.418,5.448,5.751,5.135,7.983,4.338,9.532],[5.592,3.8,8.979,3.8,8.083,6.687,6.966,8.241,5.933,9.461],[6.109,4.103,6.649,6.346,7.856,8.035,9.541,9.451]],
    [[4.896,.339,5.673,1.698],[9.279,1.937,1.843,1.937,1.843,5.07,1.482,7.79,.567,9.309],[5.565,2.572,5.565,6.128],[5.737,4.104,9.195,4.104],[3.329,9.474,3.329,6.214,8.456,6.214,8.456,9.465],[3.38,9.166,8.388,9.166]]
  ]
  for(let s of sides){
    for(let i=0;i<5;i++){
      const x=(2-i)*1.508
      for(let stroke of glyphs[i]){
        for(let j=2;j<stroke.length;j+=2){
          const pt=k=>[s*(x+(stroke[k]-5)*.128),8.91+(5-stroke[k+1])*.132]
          line(0xffd783,s*.869,...pt(j-2),...pt(j),i===0?.061:i===1||i===2?.114:.078)
        }
      }
    }
  }
  for(let s of sides){
    let x=s*5.106
    B(gold,x,8.883,0,.875,.875,1.572,0,Math.PI/4)
    B(green,x,8.883,0,.651,.651,1.59,0,Math.PI/4)
    B(gold,x,8.883,0,.289,.289,1.626,0,Math.PI/4)
    if(high)for(let r of sides){
      B(ox,x+r*.879,8.914,0,.113,2.07,1.634)
      B(gold,x+r*.879,8.914,0,.048,2.02,1.652)
    }
  }
  for(let [color,data] of panels){
    let g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data,3))
    g.computeVertexNormals()
    put(g,color,0,0,0,1,1,1)
  }
}
