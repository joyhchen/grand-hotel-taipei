// The marble floor and bathroom mirrors share one reflected camera and target.
// No environment panoramas or camera-aligned texture cards are used.
export function makeRenderer(T,renderer){
 if(!renderer.isWebGLRenderer)return (scene,camera)=>renderer.render(scene,camera)
 const size=new T.Vector2(),view=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 // Retain highlights above display white for gentle rolloff and light spill.
 const hdr=!!renderer.extensions.has('EXT_color_buffer_float')
 if(hdr)view.texture.type=T.HalfFloatType
 const mirror=new T.WebGLRenderTarget(1,1)
 const mirrorCam=new T.PerspectiveCamera()
 const quadScene=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const floorCut=[new T.Plane(new T.Vector3(0,1,0),-.115)]
 const bounds=new T.Box3(),frustum=new T.Frustum(),vp=new T.Matrix4()
 const vanities=Array.from({length:4},()=>new T.Vector4())
 const uniforms={
   leafField:{value:null},lampField:{value:null},fieldBounds:{value:new T.Vector2()},area:{value:0},
   mainColor:{value:view.texture},mainDepth:{value:view.depthTexture},reflection:{value:mirror.texture},
   glassCount:{value:0},glass:{value:vanities},glassZ:{value:0},glassUV:{value:new T.Vector4()},glassEye:{value:new T.Vector3()},
   inverseView:{value:new T.Matrix4()},clipZ:{value:new T.Vector2()},texel:{value:new T.Vector2()},
   walking:{value:false},night:{value:0},useMirror:{value:false},focal:{value:1}
 }
 const fx=new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 vScreen;
   void main(){vScreen=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 vScreen;
   uniform sampler2D mainColor,mainDepth,reflection,lampField,leafField;
   uniform float area;
   uniform vec2 fieldBounds;
   uniform mat4 inverseView;
   uniform vec2 clipZ,texel;
   uniform float night,focal;
   uniform bool walking;
   uniform bool useMirror;
   uniform int glassCount;
   uniform vec4 glass[4],glassUV;
   uniform vec3 glassEye;
   uniform float glassZ;
   float depthAt(vec2 uv){
     float z=texture2D(mainDepth,uv).r;
     return clipZ.x/(clipZ.y-z);
   }
   float hash(vec2 q) {
     vec3 p=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
     p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
   }
   vec3 reflectFloor(vec2 pos){
     vec4 r=texture2D(reflection,pos);
     return mix(mix(vec3(.47,.61,.76),vec3(.068,.077,.16),night),r.rgb,r.a);
   }
   void main(){
     vec2 uv=vScreen;
     vec4 col=texture2D(mainColor,uv);
     if(col.a<.01){gl_FragColor=vec4(0.);return;}
     vec3 c=col.rgb;
     float raw=texture2D(mainDepth,uv).r;
     float d=clipZ.x/(clipZ.y-raw);
     float grain=hash(gl_FragCoord.xy);
     vec4 wp=inverseView*vec4(uv*2.-1.,raw*2.-1.,1.);
     vec3 p=wp.xyz/wp.w;
     // Reconstruct local coordinates from actual depth. Warm spill is fixed to
     // the fixtures, independent of screen position and camera orientation.
     vec2 uvLight=(p.xz-vec2(0.,fieldBounds.y))/(2.*fieldBounds.x)+.5;
     vec2 pool=vec2(0.);
     if(all(lessThan(abs(uvLight-.5),vec2(.5))))pool=texture2D(lampField,uvLight).rg;
     bool lobby=area==1.&&abs(p.x)<18.&&p.z<18.25&&p.z>-18.&&p.y<13.15;
     if(lobby){
       float wall=min(18.-abs(p.x),18.-abs(p.z));
       float wallSpill=1./(1.+.065*wall*wall);
       float entrance=1./(1.+.061*dot(p.xz-vec2(0.,18.),p.xz-vec2(0.,18.)));
       float bounce=.24*wallSpill+.23*entrance;
       c*=mix(vec3(1.09,1.02,.93),vec3(1.59,1.23,.91),night)+vec3(1.22,.82,.49)*bounce;
       c+=vec3(.029,.017,.008)*bounce;
     }else if(area<1.5){
       float height=area<.5?.30:1.;
       float atGate=(p.z-(area<.5?50.755:156.65))/height;
       float front=(p.z-(area<.5?6.72:19.68))/height;
       float glow=pool.r*(1.-smoothstep(5.,9.,p.y));
       if(abs(p.x/height-2.2)<16.&&abs(atGate)<4.)glow+=1.2/(1.+.18*atGate*atGate);
       if(abs(front)<6.&&p.y>0.&&abs(p.x)<(area<.5?17.:40.))glow+=1.13/(1.+.19*front*front);
       c*=1.-.36*pool.g*(1.-smoothstep(.3,1.6,p.y));
       glow=glow/(1.+.33*glow);
       c+=night*glow*(vec3(.064,.032,.009)+c*vec3(3.77,1.84,.51));
       float greenery=smoothstep(.008,.036,c.g-max(c.r*.93,c.b*1.23));
       if(greenery>0.){
         vec2 uvLeaf=vec2(p.x+.491*p.z-.251*p.y,p.z+.733*p.y-.312*p.x)/height;
         float broad=texture2D(leafField,uvLeaf*.052).r-.49;
         float fine=texture2D(leafField,uvLeaf.yx*.245).r-.49;
         c*=1.+greenery*(broad*vec3(2.55,2.,1.6)+fine*vec3(1.66,1.97,1.64));
       }
       if(area==1.&&p.y<.4&&p.z>26.&&d<80.){
         float grit=hash(floor(p.xz*63.))-.5;
         float fine=hash(floor(p.xz*161.))-.5;
         c*=1.+(.23*grit+.155*fine)*(1.-smoothstep(18.,80.,d));
       }
     }else if(area==3.){
       // Match only the visible silver surface. A tap, frame or wall in
       // front of the mirror keeps its own depth and material.
       if(glassCount>0 && abs(p.z-glassZ)<.003){
         float edge=-1.;
         for(int i=0;i<4;i++){
           if(i>=glassCount)break;
           vec2 gap=glass[i].zw-abs(p.xy-glass[i].xy);
           edge=max(edge,min(gap.x,gap.y));
         }
         if(edge>0.){
           vec2 mirrorUV=.5+(p.xy-glassUV.xy)*glassUV.zw;
           vec3 sceneColor=reflectFloor(mirrorUV);
           float silver=.94*smoothstep(0.,.006,edge)*(1.-smoothstep(3.8,5.2,distance(p,glassEye)));
           c=mix(c,sceneColor*vec3(.96,.99,1.)+vec3(.003,.004,.005),silver);
         }
       }
       c+=pool.r*(c*vec3(.63,.29,.09)+vec3(.044,.02,.006))*(1.+.86*night);
       if(p.z>-8.3)c*=vec3(1.07,1.,.94)+vec3(.24,.11,.03)*night;
     }else if(area==2.){
       c*=vec3(.93,.87,.82)+vec3(.45,.32,.23)/(1.+.082*dot(p.xz,p.xz));
     }
     if(d<56.){
       // Opposed sample pairs cancel depth change across a smooth slope.
       float footprint=clamp(focal*.24/d,3.,40.);
       vec2 axis=vec2(.992,.126);
       float occ=0.;
       vec3 bloom=vec3(0.);
       for(int i=0;i<7;i++){
         if(walking&&i==4)break;
         float f=(float(i)+.65)/(walking?4.:7.);
         vec2 delta=axis*texel*(1.2+footprint*f*f);
         float da=d-depthAt(uv+delta),db=d-depthAt(uv-delta);
         float edge=1.-smoothstep(.17,.68,max(abs(da),abs(db)));
         occ+=smoothstep(.007,.073,da+db)*edge;
         vec3 a=texture2D(mainColor,uv+axis*texel*(1.5+16.*f*f)).rgb;
         vec3 b=texture2D(mainColor,uv-axis*texel*(1.5+16.*f*f)).rgb;
         bloom+=max(vec3(0.),a-.73)+max(vec3(0.),b-.73);
         axis=mat2(-.737,.676,-.676,-.737)*axis;
       }
       c*=1.-(walking?.104:.071)*occ;
       c+=bloom*vec3(.035,.032,.026)*(1.+night);
       if(useMirror && abs(p.y)<.032 && p.z<26.08 && p.z> -17.9 && abs(p.x)<17.98){
         float tile=smoothstep(.13,.26,c.g+.06);
         vec2 center=vec2(uv.x,1.-uv.y);
         vec2 delta=texel*vec2(1.5,3.)*clamp(d*.23,.6,4.);
         vec3 ref=reflectFloor(center)*.3;
         ref+=.175*(reflectFloor(center+delta)+reflectFloor(center-delta));
         delta.x=-delta.x;
         ref+=.175*(reflectFloor(center+delta)+reflectFloor(center-delta));
         float fresnel=.10+.23*smoothstep(1.7,14.,d);
         c=mix(c,ref,tile*fresnel);
       }
     }
     // Gentle highlight rolloff, warm specular highlights and cool shadow fill.
     c=max(vec3(.0),c);
     vec3 compressed=max(c-.64,vec3(.0));
     c=min(c,vec3(.64))+.355*(1.-exp(-compressed*2.83));
     c=pow(c,vec3(1.014,1.012,1.005))*vec3(1.035,1.016,1.0);
     c+=vec3(.002,.003,.005)*(1.-smoothstep(.01,.36,c.g));
     c*=1.-.17*dot(uv-.5,uv-.5);
     c+=.009*(grain-.5)*sqrt(c);
     gl_FragColor=vec4(max(c,vec3(0.)),1.);
     #include <colorspace_fragment>
   }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),fx)
 quad.frustumCulled=false;quadScene.add(quad)
 function reflectVanities(scene,camera,moving){
   const surfaces=scene.userData.mirrors
   if(!surfaces?.length)return
   const eye=camera.position
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   let count=0,z,normal,left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
   for(const m of surfaces){
     const dz=(eye.z-m.z)*m.sign
     if(dz<.025||dz>=5.2)continue
     const bath=m.bath
     if(bath){
       const u=(eye.x-bath.x)*bath.s
       if(dz>bath.d||u>bath.w)continue
       if(u<0){
         // From the bedroom, both limits of the glass can fall behind
         // a solid section of the side wall. Test the opening with a
         // little clearance around its jambs, measured from the glass.
         const mid=(m.x-bath.x)*bath.s,lo=mid-m.w*.5,hi=mid+m.w*.5
         if(dz*hi/(hi-u)<1.15||dz*lo/(lo-u)>2.55)continue
       }
     }
     const l=m.x-m.w*.5,r=m.x+m.w*.5,b=m.y-m.h*.5,t=m.y+m.h*.5
     bounds.min.set(l,b,m.z-.003)
     bounds.max.set(r,t,m.z+.003)
     if(bounds.distanceToPoint(eye)>=5.2||!frustum.intersectsBox(bounds))continue
     if(count&&(Math.abs(z-m.z)>.003||normal!==m.sign))continue
     z=m.z;normal=m.sign
     left=Math.min(left,l);right=Math.max(right,r)
     top=Math.max(top,t);bottom=Math.min(bottom,b)
     vanities[count++].set(m.x,m.y,m.w*.5,m.h*.5)
     if(count===vanities.length)break
   }
   if(!count)return
   // Look straight through the glass from the reflected eye. An off-axis
   // frustum through the four edges remains correct even at grazing angles.
   // Its near plane clips the glass and the wall behind it in one pass.
   const width=right-left,height=top-bottom,cx=(left+right)*.5
   const depth=(eye.z-z)*normal,near=depth+.006,k=near/depth
   const offset=(eye.x-cx)*normal
   mirrorCam.position.set(eye.x,eye.y,2*z-eye.z)
   mirrorCam.rotation.set(0,normal>0?Math.PI:0,0,'YXZ')
   mirrorCam.near=near;mirrorCam.far=camera.far
   mirrorCam.projectionMatrix.makePerspective(
     (offset-width*.5)*k,(offset+width*.5)*k,(top-eye.y)*k,(bottom-eye.y)*k,near,camera.far)
   mirrorCam.projectionMatrixInverse.copy(mirrorCam.projectionMatrix).invert()
   mirrorCam.updateMatrixWorld()
   uniforms.glassCount.value=count
   uniforms.glassZ.value=z
   uniforms.glassEye.value.copy(eye)
   uniforms.glassUV.value.set(cx,(top+bottom)*.5,-normal/width,1/height)
   // Fixed resolution per mirror and quality level avoids reallocating the
   // render target on every step. The camera only covers the glass itself.
   const scale=Math.min((moving?640:1024)/Math.max(width,height),Math.sqrt((moving?220000:560000)/(width*height)))
   mirror.setSize(Math.max(2,Math.ceil(width*scale)),Math.max(2,Math.ceil(height*scale)))
   renderer.setRenderTarget(mirror)
   renderer.render(scene,mirrorCam)
 }
 let enabled=true
 return function compose(scene,camera,mode,dark,moving){
   if(!enabled)return renderer.render(scene,camera)
   try{
     const quality=Math.min(Math.max(devicePixelRatio,moving?1:1.3), moving?1.35:2,Math.sqrt((moving?1450000:3000000)/(innerWidth*innerHeight)))
     if(renderer.getPixelRatio()!==quality)renderer.setPixelRatio(quality)
     renderer.getDrawingBufferSize(size)
     const w=size.x,h=size.y
     view.setSize(w,h)
     uniforms.texel.value.set(1/w,1/h)
     uniforms.focal.value=h*.5*camera.projectionMatrix.elements[5]
     uniforms.clipZ.value.set(camera.near*camera.far/(camera.far-camera.near),camera.far/(camera.far-camera.near))
     uniforms.inverseView.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
     const field=scene.userData.lampMap
     uniforms.lampField.value=field.texture
     uniforms.leafField.value=scene.userData.leaves.texture
     uniforms.fieldBounds.value.set(field.r,field.z0)
     uniforms.area.value=mode
     uniforms.night.value=dark?1:0
     uniforms.walking.value=moving
     // Keep static shadows, then render a clipped view from under the marble.
     renderer.setRenderTarget(view)
     renderer.render(scene,camera)
     const reflect=mode===1&&camera.position.z<29&&camera.rotation.x<.62&&(!moving||innerWidth>975)
     uniforms.useMirror.value=reflect
     uniforms.glassCount.value=0
     if(mode===3)reflectVanities(scene,camera,moving)
     if(reflect){
       mirror.setSize(Math.max(2,Math.floor(w*.34)),Math.max(2,Math.floor(h*.34)))
       mirrorCam.copy(camera)
       mirrorCam.position.y*=-1
       mirrorCam.rotation.order='YXZ'
       mirrorCam.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
       mirrorCam.updateMatrixWorld()
       renderer.clippingPlanes=floorCut
       renderer.setRenderTarget(mirror)
       renderer.render(scene,mirrorCam)
       renderer.clippingPlanes=[]
     }
     renderer.setRenderTarget(null)
     renderer.render(quadScene,quadCam)
   }catch(err){
     renderer.clippingPlanes=[];renderer.setRenderTarget(null)
     enabled=false
     console.warn('Switching to direct WebGL rendering',err)
     renderer.render(scene,camera)
   }
 }
}
