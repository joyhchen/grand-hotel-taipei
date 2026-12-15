import {foliage} from './foliage.mjs'
import {roadways,ways,mainRoad,ground,surface,arch,roadHalfWidth} from './roads.mjs'
import {paifang} from './paifang.mjs'
import {axis} from './axis.mjs'

// Use one set of coordinates for the miniature, front door and guest balcony.
export function gardens(ctx){
 const {T,scene,mode,render,leaf,light}=ctx
 const high=!!render.isWebGLRenderer,small=mode===0,balcony=mode===3
 const s=small?.30:1,dir=balcony?-1:1,angle=balcony?Math.PI:0
 const origin=small?12.76:balcony?-17:30,top=small?.14:balcony?-10:0
 const point=([x,y,z])=>[s*dir*x,top+s*y,origin+s*dir*z]
 const box=fn=>(c,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>fn(c,...point([x,y,z]),s*w,s*h,s*d,ry+angle,rz,rx)
 const B=box(ctx.B),C=box(ctx.C)
 const put=(g,c,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>ctx.put(g,c,...point([x,y,z]),s*w,s*h,s*d,ry+angle,rz,rx)
 const rod=(c,a,b,w)=>ctx.rod(c,point(a),point(b),w*s)
 const shared={B,C,put,rod,leaf,T,light,high,ground}
 let seed=67834
 const random=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(random()*a.length)]
 const panels=new Map()
 function face(c,a,b,d,e){
   if(!panels.has(c))panels.set(c,[])
   const ar=panels.get(c)
   ar.push(...point(a),...point(b),...point(d))
   if(e)ar.push(...point(a),...point(d),...point(e))
 }
 const level=(x,z,offset=0)=>[x,surface(x,z)+offset,z]
 // The surface is piecewise planar across the central stairs and more gently
 // graded on the side drives. Both meet at the bottom of the garden.
 const xs=[-490,-210,-90,-55,-27,-22,-19,-16,0,16,19,22,27,55,90,210,490]
 const zs=[-4.02,0,5,9,14,19,24,32,43,57,70,82,94,127,196,322,365,420]
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const x=xs[i-1],u=xs[i],z=zs[j-1],v=zs[j],q=(a,b)=>level(a,b,-.165)
    face(z<94?0x657a3d:0x465e33,q(x,z),q(x,v),q(u,v),q(u,z))
 }
 for(let side of [-1,1]){
   const x=side*95
   if(!small)B(0x586d3e,x,-.49,-61,156,.64,114)
   if(!small)B(0xc9bca8,side*29,-.15,-6.25,24,.22,4.76)
 }
 B(0xc9bdab,0,-.098,4.47,49,.19,1.09)
 B(0x514c48,0,-.136,0,69,.125,8.05)
 B(0xb8ad94,0,-.049,-3.89,68,.088,.17)
 if(balcony){
   B(0xb8a991,0,-.17,-7.9,40,.31,8.1)
   B(0x6a271d,0,2.61,-11.3,36,5.42,.64)
   B(0x813526,0,5.3,-8,15,.38,8.32)
   for(let i=-9;i<=9;i++)B(0xd57f27,0,6.3-.115*Math.abs(i),-8+.49*i,16.4,.32,.54,0,0,Math.sign(i)*.22)
 }
 // Continuous ribbons with separately graded edges, curbs and one-way arrows.
 const kerb=0xc0b7a5,road=0x565658
 function ribbon(line,w,idx){
   const at=(k,side,up)=>{
     const a=line[Math.max(0,k-1)],b=line[Math.min(k+1,line.length-1)]
     const f=Math.atan2(b[0]-a[0],b[1]-a[1])
     const dx=idx===0 ? side*roadHalfWidth(line[k][1])/w : side
     return level(line[k][0]+dx*Math.cos(f),line[k][1]-dx*Math.sin(f),up)
   }
   let dist=0,lastArrow=0,lastLight=0
   for(let i=1;i<line.length;i++){
     const [x,z]=line[i],[u,v]=line[i-1]
     const a=Math.atan2(x-u,z-v),dl=Math.hypot(x-u,z-v)
     const strip=(c,l,r,dy)=>face(c,at(i-1,l,dy),at(i,l,dy),at(i,r,dy),at(i-1,r,dy))
     const lift=-.019+idx*.004
     strip(idx?0x666561:road,-w,w,lift)
     dist+=dl
     if(idx>0||z<2.7||z>240){
       if(idx===5)strip(0xe9d398,-.075,.075,lift+.027)
       if(idx===1&&Math.abs(x)<9)strip(0xc9bfab,-w,-w+.16,.045)
       continue
     }
     const gap=z>85&&z<98||x>32&&z>49&&z<65||z>4&&z<14
     for(const side of [-1,1]){
       if(!gap){
         strip(kerb,side*(w-.05),side*(w+.33),.09)
         face(0x958872,at(i-1,side*(w-.05),.09),at(i,side*(w-.05),.09),at(i,side*(w-.05),-.078),at(i-1,side*(w-.05),-.078))
         strip(0xe7e0c7,side*(w-.53),side*(w-.39),.012)
       }
     }
     if(Math.floor(dist/4)%2===0&&z>10&&Math.abs(z-126)>15)strip(0xe0ddcf,-.065,.065,.018)
     if(dist-lastArrow>24&&!gap&&z<178&&Math.abs(z-126)>18){
       lastArrow=dist
       const coord=(dx,dz)=>level(x+dx*Math.cos(a)+dz*Math.sin(a),z+dz*Math.cos(a)-dx*Math.sin(a),.025)
       for(const dx of [-1.84,1.84]){
         face(0xe4dfc9,coord(dx-.17,-1.55),coord(dx+.17,-1.55),coord(dx+.17,.41),coord(dx-.17,.41))
         face(0xe4dfc9,coord(dx-.68,.39),coord(dx+.68,.39),coord(dx,1.65))
       }
     }
     if(dist-lastLight>19&&!gap&&z<176&&Math.abs(z-126)>10){
       lastLight=dist
       const [X,Y,Z]=at(i,-(w+.74),0)
       B(0xc8bba3,X,Y+.24,Z,.47,.67,.47)
       B(0x594536,X,Y+2.12,Z,.11,3.69,.11)
       B(light,X,Y+4.29,Z,.42,.76,.42)
       for(const k of [-1,1])B(0x553424,X,Y+4.29+.414*k,Z,.59,.086,.59)
       B(0x604124,X,Y+4.77,Z,.38,.126,.38)
     }
   }
 }
 roadways.forEach(([line,width],idx)=>ribbon(line,width,idx))
 // The paved crossing below the stairs and the mapped coach bay on the east.
 for(let i=0;i<8;i++){
   const x=-16+4*i
   face(0x928c7b,level(x,89,-.073),level(x,94,-.073),level(x+4,94,-.073),level(x+4,89,-.073))
 }
 const lot=ways[532701954]
 const corners=lot.slice(0,4).map(([x,z])=>level(x,z,-.05))
 face(0x737271,...corners)
 for(let i=0;i<6;i++){
   const x=19.52+i*3.63,z=106.8
   B(0xd1cbbb,x,surface(x,z)+.07,z,.108,.05,14,0,0,.09)
   if(i===1||i===3||i===5)continue
   const tone=[0x3b7d86,0,0xa2362c,0,0xa48857][i]
   const coach=(c,y,w,h,d)=>B(c,x+1.73,surface(x,z)+y,z,w,h,d,0,0,.09)
   coach(0xeee7da,1.54,2.48,2.67,10.18)
   coach(tone,.91,2.52,.7,10.26);coach(0x243b46,2.15,2.52,1.17,10.25)
   coach(0xcaccc9,3.03,1.92,.3,7.68)
   for(let k=-4;k<=4;k++)B(0x8e9a9c,x+1.73,surface(x,z+k)+2.15,z+k,2.56,1.2,.065)
 }
 // Set the arch astride the two mapped lane centre lines, not on the stairs.
 const [gx,gz]=arch,gy=ground(gz)
 const gatePoint=([x,y,z])=>[x+gx,y+gy,z+gz]
 function offset(fn){return (c,x,y,z,...args)=>fn(c,...gatePoint([x,y,z]),...args)}
 paifang({...shared,B:offset(B),C:offset(C),put:(geo,...a)=>offset((...q)=>put(geo,...q))(...a),rod:(c,a,b,r)=>rod(c,gatePoint(a),gatePoint(b),r)})
 axis(shared)
 foliage({T,high,small,put,face,xs,zs})
 for(let [c,vertices] of panels){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals()
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.95,side:T.DoubleSide}))
   m.receiveShadow=true;scene.add(m)
 }
}
