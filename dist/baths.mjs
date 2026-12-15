import {porcelain} from './porcelain.mjs'

// Work from the bathroom door towards the plumbing wall. v increases away
// from the corridor. These bounds also drive the floor plan and guided walks.
export const baths=[
  {room:3,slug:'twin-bath',x:-3.79,w:2.71,d:3.04,s:1,t:-1},
  {room:4,slug:'suite-bath',x:2.60,w:3.52,d:3.15,s:-1,t:-1},
  {room:6,slug:'economy-bath',x:-3.79,w:2.71,d:3.04,s:1,t:1}
]
export const coords=(b,u,v)=>[b.x+b.s*u,b.t*(1.59+v)]
export const inBath=(b,x,z)=>b && (x-b.x)*b.s>.02 && (x-b.x)*b.s<b.w && z*b.t>1.59 && z*b.t<1.59+b.d

export function enSuites({T,scene,render,put,B,C,S,block,light,wall,rod,duvet}){
 const {tub,sink,wc}=porcelain({T,put})
 const silver=0xbac4c8,polished=0xeff2ef,black=0x443831,oak=0x6e3c29,brass=0xbb8949
 const walnut=0x492921,linen=0xfffaf1,bronze=0x826142,moss=0x47615a
 const inverses=new Map()
 // Three's InstancedMesh needs positive scales. Reverse winding once for
 // asymmetric profiles facing the other way across the hall.
 function flipped(g){
   if(inverses.has(g))return inverses.get(g)
   const other=g.clone().scale(-1,1,1)
   if(!other.index)other.setIndex(Array.from({length:other.attributes.position.count},(_,i)=>i))
   const a=other.index.array
   for(let i=0;i<a.length;i+=3){const j=a[i];a[i]=a[i+2];a[i+2]=j}
   inverses.set(g,other)
   return other
 }
 const mirrors=scene.userData.mirrors=[]
 for(const b of baths){
   const {w,d,s,t}=b,suite=b.room===4
   const X=u=>b.x+s*u,Z=v=>t*(1.59+v)
   const box=(c,u,y,v,a,h,l,ry=0)=>B(c,X(u),y,Z(v),a,h,l,ry*s*t)
   const cyl=(c,u,y,v,a,h,l,ry=0,rz=0,rx=0)=>C(c,X(u),y,Z(v),a,h,l,ry*s*t,rz*s,rx*t)
   const ball=(c,u,y,v,a,h,l)=>S(c,X(u),y,Z(v),a,h,l)
   const mesh=(g,c,u,y,v,a=1,h=1,l=1)=>put(s*t<0?flipped(g):g,c,X(u),y,Z(v),a,h,l,t<0?Math.PI:0)
   const api={box,cyl,ball,mesh}
   const bar=(c,u,y,v,p,q,r,g)=>rod(c,[X(u),y,Z(v)],[X(p),q,Z(r)],g)
   const solid=(u,v,a,l)=>block(X(u),Z(v),a,l)
   const towel=(u,y,v,a,h,l)=>{mesh(duvet,linen,u,y,v,a,h,l);box(0xd9c9ac,u,y+.003,v+l/2,a*.92,.009,.008)}
   const cap=(u,y,v,a,l)=>{cyl(silver,u,y,v,a,.009,l);cyl(black,u,y+.005,v,a*.7,.005,l*.7);cyl(polished,u,y+.009,v,a*.58,.006,l*.58)}
   // Closed partitions and an open sliding walnut pocket door.
   wall(X(w/2-.037),Z(d+.066),w+.074,.132)
   for(const [lo,hi] of [[0,1.37],[2.59,d]]){
     wall(X(-.058),Z((lo+hi)/2),.116,hi-lo)
     box(oak,-.126,1.32,(lo+hi)*.5,.023,2.59,hi-lo-.036)
     box(0x8a5336,-.144,1.32,(lo+hi)*.5,.016,2.43,hi-lo-.115)
     box(oak,-.157,1.32,(lo+hi)*.5,.015,2.39,hi-lo-.155)
   }
   box(walnut,-.045,2.94,1.98,.19,.90,1.31)
   box(brass,-.047,2.52,1.98,.211,.025,1.31)
   for(const v of [1.37,2.59]){
     box(walnut,-.064,1.25,v,.191,2.50,.094)
     box(brass,-.066,1.25,v,.205,2.50,.021)
   }
   box(0x926648,-.062,1.24,1.438,.062,2.425,.08)
   box(brass,-.064,1.104,1.487,.078,.186,.016)
   box(0xb69870,-.04,.04,1.98,.28,.074,1.13)
   // Warm limestone in running courses with a stepped border and drop ceiling.
   box(0xb3a58e,w/2,.027,d/2,w,.055,d)
   const nx=suite?6:5,nz=5
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
     box([0xe4d8c6,0xe9dfce,0xede3d2,0xe5dac8][(i*5+j*3+i*j)%4],w*(i+.5)/nx,.059,d*(j+.5)/nz,w/nx-.005,.012,d/nz-.005)
   box(linen,w/2,3.01,d/2,w,.74,d)
   const strips=(u1,u2,front,side=false)=>{
     const len=u2-u1,count=Math.max(1,Math.round(len/.74))
     const tile=(c,a,y,width,height,thick,offset=0)=>{
       const f=front+(front? -1:1)*(offset+thick/2)
       if(side)box(c,f,y,a,thick,height,width)
       else box(c,a,y,f,width,height,thick)
     }
     tile(0xb5a78f,(u1+u2)/2,1.34,len,2.63,.017)
     for(let j=0;j<7;j++)for(let i=0;i<count;i++){
       let c=[0xe8d9c6,0xefe1d0,0xe9dac8,0xeadcc9,0xe6d7c1][(i+j*2+count)%5]
       tile(c,u1+len*(i+.5)/count,.25+.37*j,len/count-.004,.366,.011,.017)
     }
     for(const [y,h,c] of [[.114,.102,0x93806b],[.176,.016,bronze],[1.16,.085,moss],[1.107,.015,brass],[1.217,.014,brass],[2.56,.11,oak],[2.503,.015,brass],[2.471,.018,light]]){
       tile(c,(u1+u2)/2,y,len,h,.018,.028)
     }
     for(let i=.053;i<len;i+=.159)tile(0xd6b26a,u1+i,1.16,.067,.035,.012,.046)
   }
   strips(0,w,0);strips(0,w,d);strips(0,d,w,true)
   strips(0,1.37,0,true);strips(2.59,d,0,true)
   for(let u of [.66,w-.64])for(let v of [.74,d-.68]){
     cyl(bronze,u,2.625,v,.20,.03,.20)
     cyl(light,u,2.602,v,.159,.02,.159)
   }
   for(let i=0;i<9;i++)box(0x978770,w/2-.14+i*.035,2.636,d-.39,.014,.012,.278)
   if(render.isWebGLRenderer){
     const bulb=new T.PointLight(0xffe0ba,5.1,2.95)
     bulb.position.set(X(w*.47),2.25,Z(1.22));scene.add(bulb)
   }
   // Marble vanity and recessed mirror, framed in walnut and lit on both sides.
   const width=w-1.115,mid=.092+width*.5
   box(walnut,mid,.48,.146,width,.656,.202)
   for(const sign of [-1,1])box(oak,mid+sign*(width*.5-.03),.48,.356,.057,.656,.584)
   box(0x251915,mid,.4,.265,width-.103,.344,.012)
   box(oak,mid,.214,.373,width-.065,.054,.602)
   box(oak,mid,.667,.475,width-.066,.19,.38)
   box(brass,mid,.716,.678,width*.48,.025,.055)
   box(0x9e8971,mid,.788,.353,width+.059,.065,.656)
   box(0xfaedd7,mid,.83,.36,width+.078,.044,.688)
   solid(mid,.34,width+.06,.68)
   for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)towel(mid+width*.302*i,.29+.098*j,.454,width*.267,.092,.368)
   box(walnut,mid,1.723,.073,width,1.422,.086)
   box(brass,mid,1.723,.123,width-.058,1.364,.017)
   const mw=width-.24
   box(0xa6b7b9,mid,1.723,.132,mw,1.305,.016)
   mirrors.push({bath:b,x:X(mid),y:1.723,z:Z(.14),w:mw,h:1.305,sign:t})
   for(let a of [-1,1])box(light,mid+a*(width/2-.078),1.723,.139,.047,1.304,.019)
   for(const u of suite?[mid-.52,mid+.52]:[mid]){
     sink(api,u,.419);cap(u,.869,.419,.05,.05)
     cyl(black,u,.862,.169,.094,.014,.094)
     cyl(silver,u,.982,.169,.058,.239,.058)
     box(silver,u,1.068,.267,.06,.045,.199)
     box(polished,u,1.092,.267,.055,.006,.194)
     cyl(black,u,1.045,.343,.041,.011,.041)
     box(silver,u,1.123,.192,.052,.034,.128)
   }
   function bottle(u,y,v,col,h,r){
     cyl(col,u,y+h*.415,v,r,h*.83,r)
     ball(col,u,y+h*.803,v,r,h*.168,r)
     cyl(brass,u,y+h*.895,v,r*.56,h*.103,r*.56)
     box(black,u,y+h*.978,v+.016,r*.255,.018,.071)
     box(linen,u,y+h*.45,v+.478*r,r*.64,h*.375,.009)
     box(moss,u,y+h*.45,v+.49*r+.006,r*.442,h*.083,.005)
   }
   for(let j=0;j<2;j++)bottle(.21+j*.119,.852,.28,j?moss:0x773e1c,.184+j*.044,.094)
   // Porcelain bud vase with a sprig of magenta orchids.
   const vase=mid+width/2-.145
   ball(moss,vase,.981,.233,.161,.266,.161)
   cyl(brass,vase,1.102,.233,.091,.041,.091)
   for(let n=0;n<2;n++){
     let a=vase,v=.23
     for(let j=0;j<6;j++){
       const p=a+(n?1:-1)*(.01+.006*j),q=v+.013
       bar(0x455231,a,1.11+j*.078,v,p,1.188+j*.078,q,.012);a=p;v=q
       if(j<2)continue
       for(let k=0;k<5;k++){
         const r=k*1.256
         ball(k%2?0xbf4273:0xe37095,p+Math.sin(r)*.036,1.188+j*.078+Math.cos(r)*.035,q,.054,.059,.021)
       }
       ball(0xffcb61,p,1.188+j*.078,q+.019,.031,.029,.023)
     }
   }
   // Bath, wall mixer and grab rail.
   const u=w-.504
   tub(api,u,.967);solid(u,.967,.902,1.803)
   cap(u,.164,.423,.076,.076)
   for(const a of [-1,1])cyl(silver,u+a*.125,.756,.095,.094,.132,.094,0,0,Math.PI/2)
   bar(silver,u-.167,.756,.161,u+.167,.756,.161,.056)
   box(silver,u,.74,.24,.074,.056,.194)
   box(polished,u,.771,.24,.066,.008,.194)
   box(black,u,.71,.312,.061,.01,.036)
   for(const j of [.64,1.38])bar(silver,w-.046,.91,j,w-.136,.91,j,.037)
   bar(polished,w-.136,.91,.64,w-.136,.91,1.38,.035)
   const edge=w-1.08,glass=1.897
   // A fixed glass splash panel separates the shower from the tub.
   box(0x837568,w-.564,.083,glass,1.066,.043,.062)
   solid(w-.564,glass,1.066,.062)
   for(const h of [.13,2.25])box(silver,w-.564,h,glass,1.067,.043,.035)
   for(const a of [edge,w-.061])box(silver,a,1.19,glass,.031,2.15,.031)
   if(render.isWebGLRenderer){
     const pane=new T.Mesh(new T.BoxGeometry(1.008,2.068,.012),new T.MeshPhysicalMaterial({color:0xa3d5cf,roughness:.11,transparent:true,opacity:.17,depthWrite:false}))
     pane.position.set(X(w-.57),1.19,Z(glass));scene.add(pane)
   }
   for(let i=0;i<3;i++)box(0xc6ded9,w-.56,1.246+i*.054,glass,1.008,.015,.015)
   const q=(glass+d)/2
   box(0x776553,w-.05,1.31,q,.036,2.39,.61)
   for(let i=0;i<8;i++)box(i%2?0x627872:0x506c65,w-.073,1.31,q-.258+i*.074,.015,2.38,.07)
   const railX=w-.149
   bar(silver,w-.06,2.23,q,railX,2.23,q,.045)
   bar(silver,railX,.993,q,railX,2.233,q,.033)
   bar(silver,railX,2.23,q,w-.528,2.23,q,.034)
   cyl(silver,w-.528,2.195,q,.281,.042,.281)
   cyl(black,w-.528,2.171,q,.24,.012,.24)
   for(let j=0;j<14;j++)cyl(polished,w-.528+.091*Math.cos(j*.45),2.163,q+.091*Math.sin(j*.45),.014,.007,.014)
   for(let i of [-.125,.125])bar(silver,w-.192,1.023,q+i,w-.074,1.023,q+i,.072)
   bar(polished,w-.192,1.023,q-.162,w-.192,1.023,q+.162,.074)
   // Flexible hand shower and handset.
   bar(silver,railX,1.55,q,w-.24,1.55,q+.116,.039)
   bar(silver,w-.197,1.43,q+.106,w-.291,1.73,q+.121,.049)
   cyl(polished,w-.303,1.747,q+.12,.126,.045,.126,0,1.17)
   let p=[w-.195,1.432,q+.106]
   for(let j=1;j<=16;j++){
     const f=j/16,next=[w-.193-.13*Math.sin(f*Math.PI),1.432-.407*f-.648*Math.sin(f*Math.PI),q+.106-.261*f]
     bar(silver,...p,...next,.017);p=next
   }
   box(silver,w-.63,.07,d-.118,.68,.01,.083)
   for(let j=0;j<18;j++)box(black,w-.922+j*.034,.076,d-.118,.021,.005,.043)
   box(bronze,w-.645,1.268,d-.129,.484,.035,.163)
   for(let j=0;j<3;j++)bottle(w-.81+.148*j,1.286,d-.133,[moss,0x955331,linen][j],.205,.099)
   // Toilet, paper holder, chrome towel rack, folded and hanging bath linen.
   wc(api,.696,d-.051);solid(.696,d-.43,.47,.77)
   cyl(polished,.202,.762,d-.142,.139,.136,.139,0,Math.PI*.5)
   box(silver,.202,.842,d-.148,.172,.019,.211)
   for(const a of [.202,1.233]){
     bar(silver,a,1.96,d-.056,a,1.96,d-.346,.031)
     bar(silver,a,1.77,d-.056,a,1.77,d-.27,.031)
   }
   for(let j=0;j<5;j++)bar(silver,.202,1.971,d-.113-j*.057,1.233,1.971,d-.113-j*.057,.023)
   bar(silver,.202,1.77,d-.268,1.233,1.77,d-.268,.027)
   for(const a of [.475,.972]){
     for(let j=0;j<2;j++)towel(a,2.031+j*.096,d-.222,.418,.091,.272)
     mesh(duvet,linen,a,1.456,d-.251,.399,.684,.089)
     for(let j of [0,.035])box(0xd2b995,a,1.166+j,d-.298,.384,.014,.006)
   }
   if(suite){
     box(oak,1.85,.35,d-.242,.83,.57,.399);solid(1.85,d-.242,.83,.399)
     box(linen,1.85,.67,d-.241,.863,.06,.428)
     for(const a of [1.676,2.02])for(let j=0;j<3;j++)towel(a,.749+.094*j,d-.24,.323,.09,.36)
     box(brass,1.85,1.58,d-.116,.918,1.13,.064)
     box(moss,1.85,1.58,d-.164,.862,1.066,.044)
     cyl(0xbb8c57,1.686,1.813,d-.19,.219,.013,.219,0,0,Math.PI/2)
     for(let i=0;i<4;i++)bar(0xd3b27e,1.671+i*.15,1.344+i*.119,d-.197,1.639+i*.131,1.505+i*.122,d-.197,.012)
     for(let j=0;j<9;j++){
       const a=1.54+.074*j+.014*Math.sin(j*2)
       bar(0xdbba78,a,1.234+j*.058,d-.196,a+.077,1.296+j*.058,d-.196,.013)
       for(let k=0;k<5;k++)ball(k%2?0xf2cb87:0xf8ebce,a+.029*Math.cos(k*1.256),1.282+j*.058+.036*Math.sin(j*1.7)+.029*Math.sin(k*1.256),d-.208,.042,.049,.016)
     }
   }
   const rug=w*.5-.236
   mesh(duvet,linen,rug,.079,1.375,.71,.022,.835)
   for(let k of [-1,1])box(0xccbc9c,rug,.092,1.375+k*.331,.66,.004,.022)
 }
}
