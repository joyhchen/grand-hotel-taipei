// Synchronously import the three small payloads alongside the Three module,
// decompress in parallel and reuse each mesh for all of its instances.
import * as T from './three.js'
import guardian from './guardian-mesh.mjs'
import lantern from './lantern-mesh.mjs'
import eave from './eave-mesh.mjs'

async function unpack(bytes){
 const base=atob(bytes),data=new Uint8Array(base.length)
 for(let i=0;i<data.length;i++)data[i]=base.charCodeAt(i)
 const source=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
 const bin=new DataView(await new Response(source).arrayBuffer())
 const origin=[0,4,8].map(i=>bin.getFloat32(i,true))
 const scale=[12,16,20].map(i=>bin.getFloat32(i,true)/65535)
 let k=26
 const pieces=[]
 for(let n=bin.getUint16(24,true);n>0;n--){
   const tint=bin.getUint8(k)*65536+bin.getUint8(k+1)*256+bin.getUint8(k+2)
   const count=bin.getUint16(k+3,true),size=bin.getUint32(k+5,true)
   k+=9
   const p=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Float32Array(count*3)
   for(let i=0;i<count;i++,k+=10){
     const ao=bin.getUint8(k+9)/255
     for(let j=0;j<3;j++){
       p[i*3+j]=origin[j]+scale[j]*bin.getUint16(k+j*2,true)
       normal[i*3+j]=bin.getInt8(k+6+j)/127
       color[i*3+j]=ao*ao
     }
   }
   const indices=new Uint16Array(size)
   for(let i=0;i<size;i++,k+=2)indices[i]=bin.getUint16(k,true)
   const g=new T.BufferGeometry()
   for(let [key,value] of [['position',p],['normal',normal],['color',color]])g.setAttribute(key,new T.BufferAttribute(value,3))
   g.setIndex(new T.BufferAttribute(indices,1))
   g.userData.carved=true
   pieces.push([g,tint])
 }
 if(k!==bin.byteLength)throw Error('Unexpected model length')
 return pieces
}
const [stone,silk,ceramic]=await Promise.all([guardian,lantern,eave].map(unpack))
const reflected=stone.map(([g,c])=>{
 const mirror=g.clone().scale(-1,1,1)
 const index=mirror.index.array
 for(let i=0;i<index.length;i+=3){
   const k=index[i];index[i]=index[i+2];index[i+2]=k
 }
 return [mirror,c]
})
export function stoneGuardian(put,x,y,z,yaw,reverse){
 for(let [g,c] of reverse?reflected:stone)put(g,c,x,y,z,1,1,1,yaw)
}
export function hangingLantern(put,x,y,z,s){
 for(let [g,c] of silk)put(g,c,x,y,z,s,s,s)
}
export function tile(put,x,y,z,width,roll,s=1,yaw=0){
 for(let [g,c] of ceramic)put(g,c,x,y,z,width/.29,s,s,yaw,roll)
}
