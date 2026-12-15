// Locally projected road centre lines, metres relative to the drop-off.
// © OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright
// Origin 121.526110°, 25.078196°. X parallel to the hotel front, Z down the hill.
// Elevations and widths in the model are artistic estimates, not OSM attributes.
export const ways = {
  25202648:[[152.4,345.8],[157.7,334.9],[161.8,320.3],[161.7,310.1],[159.2,295.1],[142.5,254.8],[127.1,227.8],[64.9,190.1],[36.7,177.3],[29.6,175.2],[28.4,174.6],[20.3,168.7]],
  98716129:[[20.3,168.7],[13.8,159.5],[6.8,140.3],[7.0,127.7]],
  1517673360:[[7.0,127.7],[7.0,125.7]],
  1517673363:[[7.0,125.7],[7.3,119.7]],
  98716130:[[7.3,119.7],[9.3,108.1],[12.8,99.1],[17.0,90.6]],
  82994336:[[17.0,90.6],[22.0,86.6],[31.5,73.8],[34.8,58.6],[37.5,38.8],[41.8,20.9],[46.8,8.7],[42.9,2.3],[37.6,0],[11.8,0],[-11.7,0],[-31.4,0],[-37.8,1.3],[-49.5,7.9],[-44.0,18.2],[-40.9,26.0],[-36.8,56.1],[-34.2,67.6],[-28.6,80.6],[-19.6,89.3],[-12.0,93.9]],
  82994331:[[-12.0,93.9],[-8.0,101.8],[-4.5,111.5],[-2.9,120.2]],
  1517673362:[[-2.9,120.2],[-2.7,125.5]],
  1517673361:[[-2.7,125.5],[-2.6,127.5]],
  98716131:[[-2.6,127.5],[3.2,158.5],[8.4,174.6]],
  98716132:[[8.4,174.6],[15.5,190.1],[51.0,243.2],[101.0,312.2],[106.5,348.9]],
  1458672857:[[-12.0,93.9],[-3.4,96.0],[5.7,94.9],[12.0,92.5],[17.0,90.6]],
  532701947:[[-22.1,-13.0],[-36.1,-13.0],[-45.7,-9.6],[-56.1,-3.4]],
  532701948:[[20.6,-13.0],[-22.1,-13.0]],
  25202658:[[46.8,8.7],[50.6,-0.6],[43.2,-10.7],[36.8,-13.0],[20.6,-13.0]],
  533223257:[[50.6,-0.6],[59.6,-18.1],[58.6,-121.1]],
  533223251:[[34.8,58.6],[40.6,50.9],[43.4,38.5],[64.4,-7.0],[64.1,-13.3],[67.1,-28.6],[68.7,-50.2],[69.7,-57.3],[77.1,-76.0],[88.7,-112.6],[78.5,-165.5],[77.0,-194.0],[74.7,-208.1],[79.3,-288.7]],
  532701954:[[16.1,98.5],[40.5,66.5],[41.7,114.9],[16.7,115.6],[16.1,98.5]],
  532701953:[[22.0,86.6],[27.1,93.8],[38.2,94.6]],
  532701952:[[-28.6,80.6],[-33.5,87.9],[-20.5,106.8],[-17.0,107.0]],
  241536929:[[-5.5,198.6],[39.8,251.6],[62.2,280.1],[77.0,298.2],[88.0,312.7],[93.9,321.4],[101.8,338.1],[106.5,348.9]],
  25202613:[[11.8,23.8],[11.8,0]],
  25202617:[[-11.8,24.0],[-11.7,0]],
  827387185:[[12.0,92.5],[11.8,23.8]],
  827387186:[[-12.0,93.9],[-11.8,24.0]],
  533223270:[[-7.4,127.4],[-2.6,127.5],[7.0,127.7],[24.3,128.0],[24.2,125.9],[7.0,125.7],[-2.7,125.5],[-7.3,125.5],[-7.4,127.4]],
}

const join=(...legs)=>legs.flatMap((p,i)=>(i?p.slice(1):p))
const drive=join(ways[25202648],ways[98716129],ways[1517673360],ways[1517673363],ways[98716130],ways[82994336],ways[82994331],ways[1517673362],ways[1517673361],ways[98716131],ways[98716132])
export const arch=[(ways[533223270][1][0]+ways[533223270][2][0])/2,126.65]
export const ground=z=>z<=5?0:z<24?-(z-5)*4.6/19:z<94?-4.6-(z-24)*.12:z<127?-13-(z-94)/11:z<196?-16-(z-127)*.029:z<322?-18.001-(z-196)*.032:-22.033
export function surface(x,z){
 const t=Math.max(0,Math.min(1,(Math.abs(x)-16)/11))
 return z<94?ground(z)*(1-t)-Math.max(0,z)*13/94*t:ground(z)
}
// Short quadratic fillets tangent to both adjacent mapped segments.
function round(p){
 const path=[p[0]]
 for(let k=1;k<p.length-1;k++){
   const b=p[k],a=p[k-1],c=p[k+1],side=q=>Math.hypot(q[0]-b[0],q[1]-b[1])
   const r=Math.min(6,.48*side(a),.48*side(c))
   for(let j=0;j<=6;j++){
     const t=j/6,m=r*(1-t)**2/side(a),n=r*t*t/side(c)
     path.push(b.map((v,i)=>v+(a[i]-v)*m+(c[i]-v)*n))
   }
 }
 path.push(p.at(-1))
 const line=[]
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/2.25)
   for(let k=0;k<n;k++){
     const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n
     if(!line.length||Math.hypot(line.at(-1)[0]-x,line.at(-1)[1]-z)>.22)line.push([x,z])
   }
 }
 line.push(path.at(-1))
 return line
}
// A short taper at the paifang. Each one-way carriageway becomes one
// lane through its stone piers. Keep the original map vertices above.
const taper=z=>{
 const s=Math.max(0,Math.min(1,(16-Math.abs(z-arch[1]))/13))
 return s*s*(3-2*s)
}
export const roadHalfWidth=z=>4.05-1.83*taper(z)
export const mainRoad=round(drive).map(([x,z])=>{
 const c=taper(z),mid=arch[0]+(z-arch[1])*.018
 return [x+(mid+Math.sign(x-mid)*3.46-x)*c,z]
})
export const roadways=[
 [mainRoad,4.05],
 [round(ways[1458672857]),2.92],
 [round(ways[532701953]),2.55],
 [round(ways[532701952]),2.3],
 [round(ways[533223251].slice(0,10)),2.9],
 [round(ways[241536929]),5.3],
 [round(ways[533223257]),2.9]
]
const turnoff=mainRoad.findIndex(([x,z])=>z<1&&x>18)
const start=mainRoad.findIndex(([x,z])=>z<158)
export const approachPath=[...mainRoad.slice(start,turnoff+1),[23,0],[12,0],[0,0]]
// Rasterise only the walkable mask. Geometry stays in road coordinates.
const walkable=new Set()
const key=(x,z)=>Math.round(x*2)+Math.round(z*2)*1024
for(const [line,width] of roadways.slice(0,2)){
 for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i]
   if(Math.min(v,z)>165)continue
   for(let j=0;j<=7;j++){
     const cx=x+(u-x)*j/7,cz=z+(v-z)*j/7
     for(let a=-width+.32;a<width-.24;a+=.5)for(let b=-width+.32;b<width-.24;b+=.5){
       if(a*a+b*b<((line===mainRoad?roadHalfWidth(cz):width)-.42)**2)walkable.add(key(cx+a,cz+b))
     }
   }
 }
}
export function canWalk(x,z){
 if(z>160||z< -4.2||Math.abs(x)>54)return false
 if(z<=5.05&&Math.abs(x)<32)return true
 if(z>4.2&&z<95&&Math.abs(Math.abs(x)-11.8)<1.77)return true
 if(z>89&&z<98&&Math.abs(x)<15)return true
 if(z>124.5&&z<128.8&&Math.abs(Math.abs(x-arch[0])-6.7)<.96)return false
 return walkable.has(key(x,z))
}
