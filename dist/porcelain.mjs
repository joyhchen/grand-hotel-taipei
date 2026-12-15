// All dimensions are metres. The profiles run from the foot up the outside,
// over the bullnose and down the inside. Arc order gives an outward front face.
export function porcelain({T,put}){
  const china=0xf7f6f0, glaze=0xfffefa, resin=0xf1f1ec, shadow=0x837e75
  const pearl=0xd2d3d1, graphite=0x474b4d
  const spow=(v,e)=>Math.abs(v)<1e-9?0:Math.sign(v)*Math.abs(v)**e

  // Rings are [height, full width, full depth, v centre, oval exponent].
  // e=1 is an ellipse. Smaller exponents square the ends of the fixture.
  function profile(n,rows,{open=false,tilt=0,cy=0,cv=0}={}){
    const pos=[],index=[],nr=rows.length
    for(const [y,w,d,v=0,e=1] of rows){
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n
        pos.push(.5*w*spow(Math.sin(a),e),y,v+.5*d*spow(Math.cos(a),e))
      }
    }
    for(let i=0;i<(open?nr:nr-1);i++){
      const a=n*i,b=n*((i+1)%nr)
      for(let j=0;j<n;j++){
        const k=(j+1)%n
        index.push(a+j,a+k,b+k,a+j,b+k,b+j)
      }
    }
    if(!open){
      for(const i of [0,nr-1]){
        const mid=pos.length/3,a=i*n
        pos.push(0,rows[i][0],rows[i][3]||0)
        for(let j=0;j<n;j++){
          const k=(j+1)%n
          if(i===0)index.push(mid,a+k,a+j)
          else index.push(mid,a+j,a+k)
        }
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setIndex(index)
    if(tilt)g.rotateX(tilt)
    // Match the unit-sized primitives used in the rest of the room. Reuse
    // one indexed buffer per shape for every instance, including mirrored rooms.
    g.computeBoundingBox()
    const p=g.boundingBox.getCenter(new T.Vector3()),s=g.boundingBox.getSize(new T.Vector3())
    g.translate(-p.x,-p.y,-p.z)
    g.scale(1/s.x,1/s.y,1/s.z)
    g.computeVertexNormals()
    return (api,c,u,v)=>api.mesh(g,c,u+p.x,cy+p.y,v+cv+p.z,s.x,s.y,s.z)
  }

  const bath=profile(36,[
    [.065,.640,1.410,0,.53],[.065,.684,1.470,0,.52],
    [.076,.704,1.492,0,.51],[.114,.721,1.521,0,.50],
    [.290,.792,1.644,0,.48],[.474,.846,1.733,0,.46],
    [.567,.871,1.769,0,.445],[.590,.880,1.780,0,.44],
    [.603,.873,1.773,0,.44],[.610,.852,1.752,0,.44],
    [.610,.789,1.681,0,.46],[.605,.769,1.660,0,.47],
    [.589,.754,1.645,0,.48],[.521,.727,1.587,-.009,.49],
    [.386,.685,1.478,-.030,.50],[.249,.631,1.344,-.053,.55],
    [.201,.598,1.287,-.060,.58],[.172,.540,1.220,-.060,.615],
    [.162,.462,1.129,-.060,.655],[.161,.375,1.036,-.060,.67]
  ])
  const basin=profile(32,[
    [.852,.282,.154],[.852,.325,.198],[.857,.356,.224],
    [.880,.427,.273],[.912,.492,.324],[.946,.532,.354],
    [.958,.535,.360],[.965,.527,.352],[.965,.511,.336],
    [.959,.502,.327],[.928,.465,.298],[.900,.413,.253],
    [.881,.344,.194],[.869,.237,.126],[.866,.148,.088]
  ])
  const bowl=profile(28,[
    [.065,.270,.420,-.274,.55],[.065,.312,.466,-.276,.55],
    [.076,.327,.479,-.278,.55],[.106,.330,.486,-.279,.55],
    [.182,.318,.483,-.281,.56],[.225,.315,.498,-.294,.57],
    [.257,.325,.555,-.321,.60],[.287,.347,.604,-.345,.64],
    [.331,.384,.654,-.366,.68],[.381,.400,.687,-.372,.70],
    [.403,.400,.694,-.372,.72],[.412,.392,.687,-.374,.73],
    [.415,.367,.667,-.375,.76],[.415,.305,.455,-.459,.94],
    [.411,.283,.440,-.459,.94],[.399,.276,.433,-.459,.94],
    [.382,.286,.444,-.459,.94],[.325,.246,.355,-.444],
    [.288,.184,.250,-.412],[.270,.140,.172,-.391],[.264,.113,.142,-.389]
  ])
  // The seat is an annulus, not a flat disc. Its underside clears the rim
  // and meets the two small resting pads at the front.
  const seat=profile(32,[
    [.423,.346,.476,-.466,.86],[.424,.383,.504,-.466,.86],
    [.432,.397,.518,-.466,.86],[.445,.398,.519,-.466,.86],
    [.455,.386,.506,-.466,.87],[.462,.357,.477,-.466,.90],
    [.464,.309,.425,-.466,.94],[.461,.278,.391,-.466,.97],
    [.452,.258,.369,-.466],[.436,.253,.365,-.466],
    [.426,.257,.370,-.466],[.423,.271,.397,-.466]
  ],{open:true})
  const wash=profile(24,[
    [.410,.322,.186,-.126,.43],[.417,.367,.211,-.126,.43],
    [.433,.380,.219,-.126,.43],[.467,.378,.216,-.126,.43],
    [.493,.359,.202,-.125,.45],[.502,.328,.186,-.122,.47],
    [.505,.270,.139,-.116,.51]
  ])
  // The concave underside of the open lid faces the occupant. Its raised
  // perimeter catches a narrow line of light around the recessed panel.
  const lid=profile(32,[
    [-.009,.273,.356,0,.838],[-.011,.332,.417,0,.84],
    [-.019,.355,.447,0,.841],[-.020,.380,.472,0,.84],
    [-.016,.395,.488,0,.84],[-.005,.403,.496,0,.84],
    [.006,.399,.493,0,.84],[.013,.380,.471,0,.85],
    [.019,.330,.394,0,.87],[.023,.205,.244,0,.94]
  ],{tilt:Math.PI/2+.173,cy:.713,cv:-.163})
  const control=profile(16,[
    [.389,.040,.147,-.280,.45],[.394,.049,.158,-.280,.45],
    [.438,.049,.161,-.280,.45],[.445,.042,.149,-.280,.45]
  ])
  function tub(api,u,v){bath(api,china,u,v)}
  function sink(api,u,v){basin(api,glaze,u,v)}
  function wc(api,u,v){
    bowl(api,china,u,v)
    api.cyl(0x9faeaa,u,.268,v-.39,.123,.005,.151)
    wash(api,resin,u,v)
    for(const sign of [-1,1]){
      api.box(pearl,u+sign*.109,.419,v-.617,.032,.011,.041)
      api.box(shadow,u+sign*.116,.444,v-.226,.060,.019,.042)
      api.ball(resin,u+sign*.116,.466,v-.222,.075,.057,.059)
    }
    seat(api,glaze,u,v)
    lid(api,resin,u,v)
    control(api,pearl,u+.190,v)
    api.box(graphite,u+.214,.417,v-.280,.003,.029,.126)
    for(let i=-1;i<=1;i++)
      api.ball([0xaddee5,0xf5f3e9,0xedab97][i+1],u+.216,.417,v-.280+i*.034,.005,.013,.013)
    api.box(0x374546,u+.117,.503,v-.127,.051,.005,.013)
  }
  return {tub,sink,wc}
}
