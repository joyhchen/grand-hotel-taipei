// Garden axis. Coordinates in metres downhill from the main drop-off.
// The Taipei City Chronicles describe nine dragons at opposite ends of a
// basin. Their sculptural shapes, the plantings and the elevations are studies.
export function axis({T,high,B,C,rod,put,leaf,light,ground}){
  const {cos,sin,atan2,hypot,PI}=Math,tau=PI*2
  let seed=9211
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const choose=a=>a[Math.floor(rnd()*a.length)]
  const stone=0xd9d0be,edge=0xaea597,ivory=0xf4e8cf,patina=0x357164,
    brass=0xc59858,bronze=0x654832
  const leaves=[0x426532,0x507237,0x76953a,0x637e35,0x335a31]
  const azaleas=[0xf24573,0xf7848b,0xfbb4ad,0xd8275f,0xfe664d]
  const foliage=(c,...a)=>put(leaf,c,...a)
  function slope(c,x,a,b,w,h,offset){
    // Leave half the slab thickness inside each boundary after pitching.
    if(a===5)a+=.016
    if(b>=88.89)b-=.016
    const dy=ground(a)-ground(b)
    B(c,x,ground(a)-dy/2+offset,(a+b)/2,w,h,hypot(dy,b-a),0,0,atan2(dy,b-a))
  }
  slope(0x698742,0,5,24,31.3,.12,-.041)
  slope(0x5c7d37,0,24,88.9,31.3,.12,-.046)
  function lamp(x,z){
    let y=ground(z)
    B(edge,x,y+.15,z,.41,.38,.41)
    B(bronze,x,y+1.25,z,.123,1.98,.123)
    B(brass,x,y+2.15,z,.31,.12,.31,PI/4)
    B(light,x,y+2.49,z,.41,.6,.41,PI/4)
    for(let s of [-1,1]){
      B(bronze,x,y+2.49,z+s*.287,.054,.61,.054)
      if(high)B(bronze,x+s*.287,y+2.49,z,.054,.61,.054)
    }
    B(bronze,x,y+2.84,z,.58,.13,.58,PI/4)
    foliage(brass,x,y+2.95,z,.27,.27,.27)
  }
  // Three flights with level intermediate landings. Each tread starts
  // slightly above the smooth walking surface to cover the terrain.
  for(let side of [-1,1]){
    const x=side*11.8
    for(let k=0;k<3;k++){
      let a=5+k*19/3
      for(let j=0;j<=10;j++){
        let z=a+j*.53,d=j===10?19/3-5.3:.53,y=ground(z)+.06
        B(j===10?0xc0b7a6:j%2?0xd5cbb7:0xd9cdb7,x,y-.14,z+d*.5,5.03,.28,d)
        B(ivory,x,y-.012,z+d-.032,5.04,.035,.068)
        if(high){
          B(0x998b7b,x,y-.059,z+d+.006,5.01,.048,.019)
          for(let s of [-1,1])B(edge,x+s*1.16,y+.003,z+d/2,.012,.007,d-.056)
        }
      }
    }
    for(let s of [-1,1]){
      const u=x+s*2.51
      slope(edge,u,5.08,23.92,.304,.38,.122)
      slope(stone,u,5.08,23.92,.27,.127,.33)
      slope(ivory,u,5.1,23.9,.21,.133,.969)
      if(high)slope(brass,u,5.1,23.9,.069,.069,1.058)
      for(let i=0;i<=27;i++){
        let z=5.19+18.62*i/27,y=ground(z)
        if(i%3===0){
          B(stone,u,y+.57,z,.294,1.18,.294)
          B(edge,u,y+1.123,z,.36,.127,.36)
          foliage(ivory,u,y+1.222,z,.381,.31,.38,PI/4)
        }else{
          B(stone,u,y+.627,z,.125,.58,.132)
          if(high)B(ivory,u,y+.653,z,.174,.25,.25,0,0,PI/4)
        }
      }
    }
    for(let z of [6.49,22.68])lamp(14.85*side,z)
    slope(0xc8beaa,x,24,88.9,4.28,.149,-.025)
    for(let s of [-1,1]){
      slope(0x8c847a,x+s*2.03,24,88.9,.094,.025,.052)
      slope(stone,x+s*2.2,24,88.9,.19,.226,.039)
      if(high)slope(0x928575,x+s*.797,24,88.9,.011,.018,.045)
    }
    for(let z=24.71;z<88.88;z+=high?1.2:2.4)
      B(0x968e80,x,ground(z)+.054,z,4.017,.012,.022)
    for(let z of [30.4,47.2,64,80.8])lamp(side*9.01,z)
  }
  // Level pool on the hillside plinth, with an inset, panelled downhill wall.
  const water=-1.36,centre=14.87
  B(0x847a6f,0,-2.48,centre,15.42,1.94,8.66)
  B(0x489397,0,water-.095,centre,15.168,.19,8.45)
  for(let s of [-1,1]){
    for(let [y,w,c] of [[-.21,.38,edge],[.014,.297,stone],[.16,.44,ivory]]){
      B(c,7.467*s,water+y,centre,w,.201,8.525)
      B(c,0,water+y,centre+4.135*s,14.92,.201,w)
    }
    for(let i=0;i<5;i++){
      let x=(i+.5)*1.49*s
      B(edge,x,-2.308,19.25,1.409,1.41,.158)
      B(stone,x,-2.31,19.337,1.247,1.259,.046)
      B(0xa49d8d,x,-2.31,19.369,.573,.573,.065,0,PI/4)
      if(high)B(ivory,x,-2.31,19.408,.402,.402,.06,0,PI/4)
    }
    B(edge,0,-2.31+s*.854,19.274,15.42,.155,.324)
  }
  // One shared curved mesh per feature, repeated in the two opposing rows.
  const tube=(p,n,r,m)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),n,r,m,false)
  const spine=tube([[-.89,.14,-.3],[-.48,.45,-.05],[.03,.21,-.1],[.5,.39,-.22],[.31,.72,-.3],[.02,.89,-.21],[0,1.283,.07]],high?24:12,.19,high?9:5)
  const jet=tube(Array.from({length:9},(_,i)=>{const t=i/8;return [0,1.195+.95*t-2.204*t*t,.575+t*1.905]}),high?15:7,.029,high?6:3)
  const curl=tube([[.104,1.24,.549],[.33,1.28,.597],[.435,1.24,.436],[.544,1.382,.35],[.609,1.466,.411]],9,.012,4)
  const crest=new T.ConeGeometry(.5,1,high?8:4)
  const ripple=new T.RingGeometry(.423,.5,high?23:9).rotateX(-PI/2)
  function dragon(x,z,s){
    let a=s===1?0:PI
    function model(g,c,u,h,w,l=1,b=1,d=1,yaw=0,zr=0,xr=0){
      put(g,c,x+s*u,water+h,z+s*w,l,b,d,a+yaw,zr,xr)
    }
    const bead=(c,...v)=>model(leaf,c,...v)
    B(0x998c78,x,water+.082,z,1.75,.329,.923)
    B(stone,x,water+.238,z,1.832,.115,.991)
    model(spine,patina,0,0,0)
    bead(0x397766,0,1.319,.113,.631,.548,.613)
    bead(0x76906b,0,1.365,.39,.387,.221,.55)
    bead(0x263e36,0,1.199,.414,.333,.227,.351)
    bead(0x709381,0,1.109,.429,.352,.118,.505)
    for(let b of [-1,1]){
      bead(brass,.189*b,1.412,.307,.121,.137,.132)
      model(crest,brass,.22*b,1.666,-.099,.131,.654,.137,0,-.39*b,-.55)
      model(crest,patina,.277*b,1.264,-.102,.21,.61,.24,0,-b*.7,-1.315)
      bead(0x1b281c,.211*b,1.42,.342,.073,.081,.088)
      model(crest,brass,.287*b,1.722,-.084,.082,.322,.082,0,-.19*b,.24)
      if(high){
        model(curl,brass,0,0,b===1?0:1.05,1,1,1,b===1?0:PI)
        for(let t of [.277,.431,.54])model(crest,ivory,b*.109,1.236,t,.05,.131,.045,0,0,PI)
      }
    }
    if(high)for(let i=0;i<7;i++){
      const p=spine.parameters.path.getPointAt(.47+i*.069)
      model(crest,0xd0a85f,p.x,p.y+.187,p.z-.132,.125,.309,.145,0,0,-.883)
    }
    model(jet,0xb5e3e9,0,0,0)
    model(ripple,0x96d4cf,0,.011,2.47,.748,1,.59)
    model(ripple,0x68b8bc,0,.006,2.47,1.194,1,.83)
    if(high){
      for(let j=0;j<8;j++)bead(0xd9f0e5,.194*cos(j*2.4),.024,2.47+.146*sin(j*2.4),.071,.11*rnd()+.04,.071)
    }
  }
  for(let i=-2;i<=2;i++)dragon(i*3,11.327,1)
  for(let i=-1.5;i<=1.5;i++)dragon(i*3,18.399,-1)
  for(let i=0;i<(high?90:24);i++)
    B(choose([0x58a5a7,0x6db3b0,0x337e89]),(rnd()-.5)*14,water+.005,12.22+5.15*rnd(),.19+rnd()*.84,.007,.023+rnd()*.052,(rnd()-.5)*.27)

  // Low flowers along the forecourt, then clipped parterres and open
  // branching pines on the long descending approach to the gate.
  function bush(x,z,r,h,flowers=0){
    let y=ground(z)
    foliage(choose(leaves),x,y+h*.36,z,r,h,r*.94,rnd()*PI)
    if(z<8.5||high)for(let k=0;k<(high?4:2);k++){
      let a=k*2.4
      foliage(choose(leaves),x+r*.276*cos(a),y+h*.49,z+r*.273*sin(a),r*.574,h*.68,r*.55,a)
    }
    for(let i=0;i<flowers*(high?3:1);i++){
      const a=i*2.4+rnd()*.31,l=.335*Math.sqrt(rnd())
      foliage(choose(azaleas),x+r*l*cos(a),y+h*(.834-l*l*1.92),z+r*l*sin(a),.254,.196,.253,a)
    }
  }
  function tree(x,z,h){
    const y=ground(z),bark=0x523d2f,s=Math.sign(x)
    let A=[x,y-.21,z],M=[x-s*.119*h,y+.41*h,z-.074*h],P=[x+s*.012*h,y+.854*h,z]
    rod(bark,A,M,h*.066);rod(bark,M,P,h*.046)
    for(let i=0;i<5;i++){
      let a=i*2.399+s,u=x+h*.207*cos(a),v=z+h*.241*sin(a),b=y+h*(.563+i*.1)
      rod(bark,i<3?M:P,[u,b,v],h*.025)
      foliage(i<3?0x28472d:0x345837,u,b,v,h*.546,h*.231,.512*h,a)
      for(let j=0;j<(high?8:2);j++){
        let t=j*2.4+a
        foliage(choose(leaves),u+h*.181*cos(t),b+h*.041,v+h*.184*sin(t),h*.293,h*.169,h*.224,t)
      }
    }
  }
  // Five-lobed plum blossom flower beds within the three parterres.
  const pitch=Math.atan(.12),border=new T.CylinderGeometry(.5,.5,1,high?24:10)
  for(let z of [33.31,52.13,71]){
    put(border,0x38592b,0,ground(z)+.04,z,6.74,.13,6.74,0,0,pitch)
    for(let j=0;j<5;j++){
      const a=tau*j/5+.31,x=1.67*cos(a),v=z+1.67*sin(a)
      foliage(0x9c3049,x,ground(v)+.21,v,2.05,.58,2.05,0,0,pitch)
      for(let k=0;k<(high?12:4);k++){
        const b=2.4*k,r=.767*Math.sqrt((k+.5)/(high?12:4)),u=x+r*cos(b),t=v+r*sin(b)
        foliage(azaleas[(k+j)%5],u,ground(t)+.402,t,.75,.422,.721,b)
      }
    }
    foliage(0xe3af3e,0,ground(z)+.4,z,1.74,1.02,1.74,0,0,pitch)
  }
  for(let s of [-1,1]){
    // Keep the line to Taipei 101 clear above the eastern stairway.
    for(let i=0;i<10;i++)bush(s*(.435+i*.879),6.04+.384*cos(i*.742),1.082,.716,2)
    for(let z of [8.64,10.29,12.84,14.99,17.61,20.3,22.53])bush(8.412*s,z,1.47,1.138,1)
    for(let i=0;i<9;i++)bush(s*(.502+i*.993),21.73+1.11*cos(i*.645),1.24,.88,1)
    for(let z of [31,50.3,70.24,81.18])tree(s*(6.66+rnd()*.44),z,4.08+rnd()*.818)
    for(let z of [33.31,52.13,71]){
      slope(0x345a2a,s*7.633,z-6.973,z+6.973,.58,.57,.226)
      for(let i=0;i<4;i++)bush(s*7.115,z-4.51+i*3.211,1.33,1.22)
      for(let i=0;i<7;i++){
        let a=(i+.5)*PI/7
        bush(s*4.34*sin(a),z+6.51*cos(a),2.33,.91,i%2)
      }
    }
  }
}
