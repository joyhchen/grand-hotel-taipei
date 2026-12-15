// A periodic octave field serves both the lower cloud deck and finer wisps.
// Only the scalar density is cached. Perspective and lighting follow the camera.
let field
function noiseField(){
  const a=new Float32Array(65536),grid=new Float32Array(65536)
  let seed=78361,gain=.395
  for(let n=8;n<=256;n*=2){
    for(let i=0;i<n*n;i++)grid[i]=((seed=seed*16807%2147483647)/2147483647-.5)*gain
    for(let y=0;y<256;y++){
      let v=y*n/256,j=Math.floor(v),q=j*n,t=((j+1)%n)*n
      v-=j;v*=v*(3-2*v)
      for(let x=0;x<256;x++){
        let u=x*n/256,i=Math.floor(u),k=(i+1)%n
        u-=i;u*=u*(3-2*u)
        a[y*256+x]+=(1-v)*(grid[q+i]*(1-u)+grid[q+k]*u)+v*(grid[t+i]*(1-u)+grid[t+k]*u)
      }
    }
    gain*=.615
  }
  return a
}
function sample(x,y){
  let i=Math.floor(x),j=Math.floor(y),a=i&255,b=(i+1)&255,c=(j&255)<<8,d=((j+1)&255)<<8
  let u=x-i,v=y-j
  return (1-v)*(field[c+a]*(1-u)+field[c+b]*u)+v*(field[d+a]*(1-u)+field[d+b]*u)
}
function ramp(v){
  v=v<0?0:v>1?1:v
  return v*v*(3-2*v)
}
const states=new WeakMap()
const length=1/Math.hypot(-1.06,1,.68)
export function paintSky(canvas,cam,dark,mode,moving){
  const p=cam.projectionMatrix.elements,m=cam.matrixWorld.elements
  const dir=mode===3?-1:1,sx=-1.06*length*dir,sy=length,sz=.68*length*dir
  let state=states.get(canvas)
  if(!state){
    state={ctx:canvas.getContext('2d'),buffers:[]}
    states.set(canvas,state)
  }
  const ctx=state.ctx,level=moving?0:1
  const scale=Math.min(1,(moving?300:850)/Math.max(innerWidth,innerHeight))
  const w=Math.max(1,Math.round(innerWidth*scale)),h=Math.max(1,Math.round(innerHeight*scale))
  // Position alone never changes a sky ray. Keep the sharp frame while walking.
  const key=[innerWidth,innerHeight,dir,dark,p[0],p[5],m[8],m[9],m[10],m[1]].join('/')
  if(state.key===key&&state.level>=level)return
  state.key=key;state.level=level
  let image=state.buffers[level]
  if(!image||image.width!==w||image.height!==h){
    image=ctx.createImageData(w,h)
    if(!image?.data)return // Non-rasterizing shader validation context.
    state.buffers[level]=image
  }
  if(canvas.width!==w)canvas.width=w
  if(canvas.height!==h)canvas.height=h
  field??=noiseField()
  const buf=image.data,dx=2/(w*p[0]),dy=2/(h*p[5])
  let k=0
  for(let j=0;j<h;j++){
    const v=(h*.5-j-.5)*dy
    const rx=m[4]*v-m[8],ry=m[5]*v-m[9],rz=m[6]*v-m[10]
    for(let i=0,u=(.5-w*.5)*dx;i<w;i++,u+=dx){
      const d=1/Math.sqrt(1+u*u+v*v)
      const x=(rx+m[0]*u)*d,y=(ry+m[1]*u)*d,z=(rz+m[2]*u)*d
      let r,g,b
      if(y<=0){
        let f=ramp(-y*5)
        r=dark?128-96*f:242-59*f;g=dark?94-56*f:224-19*f;b=dark?113-51*f:208+9*f
      }else{
        const dot=sx*x+sy*y+sz*z,a=Math.max(0,1-dot),haze=1/(1+9*y*y)
        const skyWeight=Math.min(1,y*12),sunward=skyWeight/(1+a*3.2),limb=1/(1+132*y*y)
        const glow=skyWeight/(1+36*a)
        if(dark){
          r=7+40*haze+81*limb+11*sunward
          g=15+43*haze+36*limb+8*sunward
          b=37+57*haze+19*limb+18*sunward
        }else{
          r=25+122*haze+95*limb+27*sunward
          g=87+109*haze+28*limb+13*sunward
          b=148+84*haze-24*limb+4*sunward
        }
        if(y>.023&&y<.886){
          const f=78/(y+.105),a=x*f*dir,bz=z*f*dir
          const body=sample(a+66,bz+32)
          const curl=sample(.88*a-1.55*bz,1.55*a+.88*bz)
          const cloud=body+.41*curl
          const mask=ramp((y-.025)*7.8)*ramp((.883-y)*2.36)
          const thin=ramp((curl+body*.17-.041)*5.4)*.26
          let alpha=mask*(.89*ramp((cloud-.071)*6.7)+thin)
          if(alpha>0){
            const edge=ramp((.324-cloud+.38*curl)*5.4),warm=1/(1+16*y*y)
            alpha=Math.min(.95,alpha)
            const cr=dark?38+122*warm+36*edge:189+62*edge+28*sunward+9*warm
            const cg=dark?45+57*warm+22*edge:201+43*edge+13*sunward-4*warm
            const cb=dark?81+24*warm+16*edge:225+19*edge-24*warm-9*sunward
            r+=(cr-r)*alpha;g+=(cg-g)*alpha;b+=(cb-b)*alpha
          }
        }
        const aureole=skyWeight/(1+990*a)
        if(dark){r+=19*glow+60*aureole;g+=21*glow+61*aureole;b+=27*glow+69*aureole}
        else{r+=156*glow+89*aureole;g+=92*glow+85*aureole;b+=35*glow+78*aureole}
      }
      buf[k++]=r;buf[k++]=g;buf[k++]=b;buf[k++]=255
    }
  }
  ctx.putImageData(image,0,0)
  const f=-(m[8]*sx+m[9]*sy+m[10]*sz)
  if(f>0){
    const x=.5*w*(1+p[0]*(m[0]*sx+m[1]*sy+m[2]*sz)/f)
    const y=.5*h*(1-p[5]*(m[4]*sx+m[5]*sy+m[6]*sz)/f)
    const radius=.5*h*p[5]*(dark?.012:.009)/f
    ctx.fillStyle=dark?'#fff8e4':'#fffef7'
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()
  }
}
