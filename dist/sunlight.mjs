// Project light from the same direction in the native and software paths.
// A higher sun shortens the shadow cast by the gate over the garden steps.
export const sunVector = [-1.06,1,.68]

// A stationary light atlas for the low-power renderer. Draw the actual
// triangles from the sun's direction once, then filter it as the viewer moves.
// The depth is world height, so the same map works over inclined roads.
export function castSun(vertices,indices,objects,mode){
 if(mode!==0&&mode!==1)return null
 const [sx,,sz]=sunVector
 const n=mode===0?1280:1792,scale=mode===0?10:7.6
 const left=n*.5,top=mode===0?n*.33:n*.15
 const zbuf=new Float32Array(n*n).fill(-100)
 const p=new Float32Array(vertices.length)
 for(let j=0;j<vertices.length;j+=4){
   let h=vertices[j+1]
   p[j]=left+(vertices[j]-sx*h)*scale
   p[j+1]=top+(vertices[j+2]-sz*h)*scale
   p[j+2]=h
 }
 for(let m=0;m<objects.length;m+=10){
   if(!(objects[m+9]&1)||objects[m+3]>80)continue
   const radius=objects[m+3]*scale*1.6
   const x=left+(objects[m]-sx*objects[m+1])*scale
   const y=top+(objects[m+2]-sz*objects[m+1])*scale
   if(x < -radius||x>=n+radius||y < -radius||y>=n+radius)continue
   for(let j=objects[m+6],limit=objects[m+7];j<limit;j+=3){
     let a=indices[j],b=indices[j+1],c=indices[j+2]
     const x0=p[a],y0=p[a+1],z0=p[a+2],x1=p[b],y1=p[b+1],x2=p[c],y2=p[c+1]
     const ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-bx*ay
     if(Math.abs(det)<.075)continue
     const minX=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),maxX=Math.min(n-1,Math.floor(Math.max(x0,x1,x2)))
     const minY=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),maxY=Math.min(n-1,Math.floor(Math.max(y0,y1,y2)))
     const du=by/det,dv=-ay/det,dh=p[b+2]-z0,dk=p[c+2]-z0
     for(let r=minY;r<=maxY;r++){
       let u=((minX-x0)*by-(r-y0)*bx)/det,v=((r-y0)*ax-(minX-x0)*ay)/det
       for(let s=r*n+minX,end=r*n+maxX;s<=end;s++,u+=du,v+=dv){
         if(u<0||v<0||u+v>1)continue
         let h=z0+u*dh+v*dk
         if(h>zbuf[s])zbuf[s]=h
       }
     }
   }
 }
 return function occlusion(x,y,z){
   let a=left+(x-sx*y)*scale,b=top+(z-sz*y)*scale
   if(a<1||b<1||a>n-2||b>n-2)return 0
   const i=(a|0)+n*(b|0),u=a-(a|0),v=b-(b|0),h=y+.165
   return ((zbuf[i]>h?1-u:0)+(zbuf[i+1]>h?u:0))*(1-v)
         +((zbuf[i+n]>h?1-u:0)+(zbuf[i+n+1]>h?u:0))*v
 }
}

// The red channel stores the falloff of real lantern positions, the green
// channel stores ambient occlusion around the bases of trees and shrubs.
export function bakeGarden(T,groups,leaf,mode){
 const n=mode===2||mode===3?256:640
 const r=mode===0?48:mode===1?121:12,s=n/(2*r),z0=mode===0?26:mode===1?90:0
 const data=new Uint8Array(n*n*4)
 function splat(x,z,radius,intensity,channel){
   const cx=(n-1)*.5+x*s,cy=(n-1)*.5+(z-z0)*s,k=radius*s
   if(cx< -k||cy< -k||cx>=n+k||cy>=n+k||k<.75)return
   const inv=1/(k*k),x0=Math.max(0,Math.ceil(cx-k)),x1=Math.min(n-1,Math.floor(cx+k))
   const y0=Math.max(0,Math.ceil(cy-k)),y1=Math.min(n-1,Math.floor(cy+k))
   for(let j=y0;j<=y1;j++){
     const dy=1-(cy-j)*(cy-j)*inv
     for(let i=x0;i<=x1;i++){
       const f=dy-(cx-i)*(cx-i)*inv
       if(f<=0)continue
       const off=4*(i+j*n)+channel
       data[off]+=(255-data[off])*f*f*intensity
     }
   }
 }
 for(let {g,items,glow} of Object.values(groups)){
   if(!glow&&g!==leaf)continue
   for(const [mat] of items){
     const e=mat.elements,x=e[12],y=e[13],z=e[14]
     if(Math.abs(x)>r||Math.abs(z-z0)>r)continue
     const w=Math.hypot(e[0],e[1],e[2])
     if(glow){
       if(mode===1&&z>33)splat(x,z,z>45?7.3:4.8,.91,0)
       else if(mode===0&&z>14)splat(x,z,2.15,.9,0)
       else if(mode===3&&y<2.55&&w>.25)splat(x,z,2.35,.65,0)
       else if(mode===1&&z>18&&w>.17)splat(x,z,4.45,.24,0)
     }else if((mode===1&&z>33||mode===0)&&w>.48&&w<16){
        splat(x,z,w*.79,.29,1)
     }
   }
 }
 if(mode===1){
   for(const x of [-6.7,6.7,-11.44,11.44])splat(2.2+x,156.65,5.2,.83,0)
   for(const x of [-5.3,5.3])for(const z of [20,25.3])splat(x,z,5.4,.39,0)
 }
 const texture=new T.DataTexture(data,n,n)
 texture.minFilter=texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return {texture,data,n,s,z0,r}
}

// Scalar canopy detail. Each small ellipse has a shaded half and a lit half.
// Repeating in two oblique world projections avoids camera-facing leaf cards.
let canopyDetail
export function leafDetail(T){
 if(canopyDetail)return canopyDetail
 let seed=9643
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const data=new Uint8Array(256*256).fill(114)
 for(let s=0;s<3;s++){
   for(let j=0;j<320*4**s;j++){
     const size=16/(1<<s),r=(.44+.65*rnd())*size,a=rnd()*Math.PI
     const x=rnd()*256,y=rnd()*256,co=Math.cos(a),si=Math.sin(a)
     const shade=48+133*rnd(),alpha=.83-.16*s
     for(let u=Math.floor(x-r);u<=x+r;u++)for(let v=Math.floor(y-r);v<=y+r;v++){
       const t=((u-x)*co+(v-y)*si)/r,q=((v-y)*co-(u-x)*si)*2.46/r
       if(t*t+q*q>=1)continue
       const idx=(u&255)+((v&255)<<8)
       const k=alpha*Math.min(1,4*(1-t*t-q*q))
       data[idx]=data[idx]*(1-k)+(shade+(q>0?38:-5)+19*t)*k
     }
   }
 }
 const texture=new T.DataTexture(data,256,256,T.RedFormat)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.generateMipmaps=true;texture.needsUpdate=true
 canopyDetail={data,texture}
 return canopyDetail
}
