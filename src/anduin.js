import {STONE,TILE,METAL,LAMP,TIMBER,ROCK,WATER,FALL,JET,tau,lerp,smoothstep,
  dice,noise,ridges,summit,curve,near,table,blend,shapes} from './shapes.js'
import {builders} from './elderdays.js'
import {blackTowers} from './fortresses.js'

// Four places along the Great River and its mountains, at believable scale:
// Khazad-dum, Lothlorien, Osgiliath and Dol Guldur. Each front faces +Z. Their
// light versions double as symbols, so they show a few buildings enlarged.

// What time leaves of a building: walls broken off at different heights, with
// rubble at the foot and green things growing in between.
export function ruins({detail,at,block,drum,pane,crown},rand,tones) {
  const tone=()=>tones[Math.floor(rand()*tones.length)], green=[0x5a6f3c,0x4c6134,0x68794a]
  function rubble(r,n) {
    for (let k=0;k<n;k++) { const a=rand()*tau, d=r*Math.sqrt(rand()), s=.0022+.0034*rand(); at(Math.sin(a)*d,-.001,Math.cos(a)*d,rand()*tau,1,()=>block(0,0,0,s*1.5,s*.8,s,tone(),STONE,.8)) }
  }
  function shell(w,d,h) {
    // One corner still stands nearly whole, and the walls sink away from it.
    const c=tone(), t=.0026, high=rand()*tau, keep=.45+.5*rand()
    for (const [x,z,yaw,l] of [[0,d/2,0,w],[0,-d/2,Math.PI,w],[w/2,0,tau/4,d],[-w/2,0,-tau/4,d]]) at(x,0,z,yaw,1,()=>{
      const n=detail?3:2
      for (let k=0;k<n;k++) {
        const u=(k+.5)/n*l-l/2, a=Math.atan2(x+Math.cos(yaw)*u,z-Math.sin(yaw)*u)
        const top=h*(.16+keep*smoothstep(Math.cos(a-high),-.55,.85)+.16*rand())
        block(u,-.012,0,l/n*1.02,top+.012,t,c)
        if (detail && top>h*.55) pane(u,top*.35,t/2+.0004,.0028,.0062,0x3a3833,0,true)
      }
    })
    if (detail) { rubble(w*.8,4); if (rand()<.4) crown((rand()-.5)*w,.002,(rand()-.5)*d,.005,.0055,green[Math.floor(rand()*3)],false) }
  }
  // A round tower, snapped off with a jagged edge.
  function stump(r,h) {
    const c=tone(), n=detail?10:6
    drum(0,-.015,0,r*1.12,r,h*.7+.015,c,STONE,n)
    for (let k=0;k<n;k++) at(0,h*.7,0,(k+.5)*tau/n,1,()=>block(0,-.001,r*.88,r*.66,h*(.04+.5*rand()**2),r*.24,c))
    if (detail) rubble(r*2.4,5)
  }
  return {rubble,shell,stump}
}

// Khazad-dum. One unit is about a kilometre and a half. The Great Gates look
// east over Dimrill Dale and the Mirrormere, under the three peaks of Moria. On
// the far side of the mountains the Doors of Durin open on Hollin.
export function moria(kit,age) {
  const {detail,at,quad,face,block,drum,pane,conifer,broadleaf,ribbon,land,curtain}=shapes(kit)
  const rand=dice(1980), oct=detail?6:3, living=age==='first' || age==='second' || age==='downfall'
  const stone=0x8c877e, pale=0xa8a398, slate=0x4d5a66, dusk=0x121518, inlay=0xb9e4f2, silver=0xaab6bd, lamp=0xffcf86
  // Caradhras to the north, then Celebdil and Fanuidhol.
  const peaks=[[.84,-.72,1.42,.98],[-.28,-.92,1.5,1.0],[-1.0,-.42,1.2,.9],[1.3,.05,.55,.75],[-1.42,.4,.42,.7],[1.42,.75,.28,.6]]
  const flat=age==='first' || age==='second'
  const floor=z=>.105*(1-smoothstep(z,-.35,1.25))+.02, head=-.3
  const middle=z=>table([[-.4,.0],[.1,.08],[.6,.1],[1.4,.4]],z), width=z=>table([[-.35,.13],[-.1,.26],[.25,.42],[.7,.55],[1.3,.95]],z)
  const mere=[.42,.2], silverlode=curve(flat ? [[.17,.34],[.24,.44],[.32,.6],[.47,.8],[.65,1.0],[.74,1.18],[.6,1.38],[.67,1.62]] : [[.17,.34],[.12,.44],[.19,.6],[.22,.8],[.26,1.0],[.39,1.2],[.44,1.4],[.55,1.64]],.03)
  // The Dimrill Stair, where a torrent leaps down from the pass.
  const stair=curve([[1.08,-.36],[.98,-.29],[.95,-.2],[.86,-.13],[.83,-.04],[.74,.02],[.68,.09]],.012)
  // A spear-head of dark water, thrust into the northern glen.
  const pool=(x,z)=>{ const u=(x-mere[0])*.93-(z-mere[1])*.37, v=(x-mere[0])*.37+(z-mere[1])*.93; return Math.hypot(u/.27,v/(.088*(1-.55*Math.max(-1,Math.min(1,u/.27))))) }
  const calm=floor(mere[1]+.12)-.004, west=-1.44, tarn=(x,z)=>Math.hypot(x/.2,(z-west+.2)/.1)
  const ground=(x,z)=>{
    const rough=ridges(x*3,z*3,oct), mass=summit(peaks,x+.08*noise(x*2.6,z*2.6),z+.08*noise(z*2.6+5,x*2.6))
    // The land falls away to the map around it.
    const edge=1-smoothstep(Math.hypot(x*.94,z+.12),1.0,1.52), top=Math.max(floor(z)*(.12+.88*edge),0)+(mass+rough*(.02+.24*mass))*edge
    const out=Math.max(Math.abs(x-middle(z))-width(z)+.05*noise(z*6,x*2),(head-z)*(1.2+3.4*Math.exp(-((x/.19)**2))))
    let h=z>-.75 ? blend(top,floor(z)+.004*noise(x*9,z*9)+Math.max(0,out)*(2.6+rough),.05) : top
    // The Walls of Moria fall sheer to the west.
    if (z<-1.05) h=blend(h,.02+Math.max(0,z-west+.03*noise(x*7,3))*7,.03)
    { const p=pool(x,z); h=lerp(h,Math.min(h,calm+.008),1-smoothstep(p,1.15,1.7)); h=lerp(h,calm-.02,1-smoothstep(p,.9,1.12)) }
    if (x>.55 && z<.2) h-=.02*Math.exp(-((near(stair,x,z)/.03)**2))
    if (z<west+.05) h=Math.min(h,lerp(-.006,.4,smoothstep(tarn(x,z),.9,1.2)))
    if (z>.3) h=lerp(h,Math.min(h,floor(z)-.006),Math.exp(-((near(silverlode,x,z)/.035)**2)))
    return Math.max(h,z>.6||z<west?.012:-1)-.3*smoothstep(Math.hypot(x*.94,z+.12),1.4,1.95)
  }
  if (!detail) {
    land([-1.25,1.25,-1.5,.95],46,46,(x,z)=>ground(x,z)*.8-.7*smoothstep(Math.hypot(x,z+.25),.8,1.15),(x,y)=>1+.8*(y>.62),-.02)
    face(Array.from({length:12},(_,k)=>[k*tau/12,(k+1)*tau/12]).flatMap(([a,b])=>[[.42,.11,.24],[.42+Math.sin(a)*.26,.11,.24+Math.cos(a)*.1],[.42+Math.sin(b)*.26,.11,.24+Math.cos(b)*.1]]),0x1d3a5c)
  } else land([-1.95,1.95,-2.0,1.75],194,188,ground,(x,y,z)=>[1+1.7*smoothstep(y+.11*noise(x*5,z*5)+.05*noise(x*17,z*17),.72,.9),y<.14&&z>-.3?-.6:.7*smoothstep(y,.18,.4)],-.45)

  // The Great Gates: a deep arch between octagonal piers, above a broad stair.
  const sill=floor(head)-.004
  at(0,sill,head+(detail?.02:.3),0,detail?1:2.7,()=>{
    // The symbol needs only the front of the gate, with the peaks behind it.
    const deep=detail?.2:.05
    block(0,-.03,-deep/2,.25,.23,deep,stone,STONE,.93); block(0,.198,-deep*.49,.236,.007,deep*.98,pale)
    for (const s of [-1,1]) {
      drum(s*.112,-.03,.0,.021,.017,.265,stone,STONE,8,false); drum(s*.112,.235,.0,.017,.023,.009,pale,STONE,8,false)
      if (living) drum(s*.112,.244,.0,.021,0,.032,slate,TILE,8,false); else for (let k=0;k<4;k++) at(s*.112,.243,0,k*1.6,1,()=>block(0,0,.013,.012,.006+.02*rand(),.007,stone))
      for (let k=0;k<3;k++) {
        // Half columns step inward, banded with blue stone and silver.
        const x=s*(.082-k*.0155), z=.004-k*.006
        drum(x,-.01,z,.0088,.0072,.142-k*.01,k%2?slate:pale,STONE,8,false); drum(x,.128-k*.01,z,.0076,.0112,.009,pale,STONE,8,false)
        for (const y of [.03,.075]) drum(x,y-k*.004,z,.0089,.0089,.0036,silver,METAL,8,false)
      }
    }
    for (const [w,h,z,tone] of [[.098,.158,.0012,pale],[.086,.146,.0026,slate],[.074,.134,.004,dusk]]) pane(0,-.004,z,w,h,tone,tone===dusk?0:STONE,true)
    if (living) { pane(0,-.004,.0052,.062,.116,0x55606a,METAL,true); if (detail) { block(0,-.004,.0056,.0014,.112,.0008,inlay,LAMP); for (const s of [-1,1]) for (let k=0;k<5;k++) block(s*.0155,.012+k*.02,.0056,.022,.001,.0007,silver,METAL) } }
    else {
      // The gates were cast down when the Balrog's enemies fled.
      pane(-.012,-.004,.0052,.03,.095,0x4a443c,METAL); if (detail) for (let k=0;k<26;k++) at((rand()-.5)*.2,-.006,.02+.09*rand(),rand()*tau,1,()=>block(0,0,0,.006+.016*rand(),.004+.008*rand(),.005+.008*rand(),k%3?stone:pale,STONE,.85))
    }
    // An anvil and seven stars over the arch, and lit galleries above.
    if (detail) {
      for (let k=-3;k<=3;k++) drum(k*.0088,.158+.01*Math.cos(k*.45),.0,.0015,.0005,.0028,living?inlay:silver,living?LAMP:METAL,5,false)
      block(0,.144,.001,.012,.0025,.004,silver,METAL); block(0,.1465,.001,.018,.0032,.0046,silver,METAL)
      for (let k=-5;k<=5;k++) if (Math.abs(k)>1) pane(k*.0165,.176,.0018,.0052,.0135,living&&k%3?lamp:dusk,living&&k%3?LAMP:0,true)
      curtain([[-.104,.0],[-.05,.002],[0,.003],[.05,.002],[.104,.0]],{foot:()=>.19,crest:()=>.216,thick:.008,tone:pale,merlon:.0098,outer:-1})
      for (let k=0;k<14;k++) block(0,-.05,.006+(k+.5)*.0075,.12+.0016*k,.05-.0032*k,.0078,k%2?pale:stone)
    } else for (let k=0;k<5;k++) block(0,-.05,.01+k*.02,.12,.05-.008*k,.021,pale)
  })
  if (!detail) return
  // Windows light the upper halls, and a tower stands on the tip of Celebdil.
  for (let k=0;k<54;k++) {
    const row=Math.floor(k/11), x=(rand()-.5)*(.3-.03*row), y=.375+.038*row+.005*rand()
    let z=head
    while (z>head-.5 && ground(x,z)<y) z-=.002
    at(x,y,z+.003,0,1,()=>{ block(0,-.0025,-.004,.0066,.0145,.0068,0x77716a,ROCK); const lit=living&&rand()<.6; pane(0,0,-.0004,.0038,.0092,lit?lamp:dusk,lit?LAMP:0,true) })
  }
  { let best=[0,0,-1]; for (let x=-.42;x<-.1;x+=.008) for (let z=-1.08;z<-.76;z+=.008) { const y=ground(x,z); if (y>best[2]) best=[x,z,y] }
    at(best[0],best[2]-.03,best[1],0,1,()=>{ drum(0,0,0,.017,.013,.06,pale,STONE,8); if (living) { drum(0,.06,0,.0145,.0165,.004,pale,STONE,8); drum(0,.064,0,.015,0,.034,slate,TILE,8) } else for (let k=0;k<5;k++) at(0,.058,0,k*1.3,1,()=>block(0,0,.0108,.007,.004+.014*rand(),.004,pale)) }) }
  // The Mirrormere, which shows the stars by day, and Durin's Stone beside it.
  const shore=k=>{ const a=k*tau/60; let r=.02; const dx=Math.sin(a), dz=Math.cos(a); while (r<.4 && pool(mere[0]+dx*r,mere[1]+dz*r)<1.07) r+=.002; return [mere[0]+dx*r,calm,mere[1]+dz*r] }
  for (let k=0;k<60;k++) face([[mere[0],calm,mere[1]],shore(k),shore(k+1)],0x0e2440,WATER,Array(3).fill([0,1,0]))
  at(.2,ground(.2,.36)-.004,.36,.2,1,()=>{ drum(0,0,0,.0052,.0044,.03,pale,STONE,8); if (living) drum(0,.03,0,.0056,.001,.0065,pale,STONE,8) })
  ribbon(silverlode,t=>.02+.03*t,0x2a5560,WATER,(x,z)=>Math.max(.004,ground(x,z)),.003,true)
  ribbon(stair,t=>.012+.01*t,0xe3ebea,FALL,ground,.0015)
  const road=curve([[0,head+.13],[.01,-.05],[-.04,.12],[.02,.32],[.06,.52],[-.02,.8],[.12,1.1],[.2,1.5]],.025)
  ribbon(road,.026,0x9a9488,STONE,(x,z)=>Math.max(0,ground(x,z)),.003)
  if (!living) for (let k=0;k<60;k++) { const [x,z]=road[Math.floor(rand()*road.length)]; at(x+(rand()-.5)*.05,ground(x,z)+.002,z,rand()*tau,1,()=>block(0,-.002,0,.004+.006*rand(),.003+.003*rand(),.004,stone,STONE,.8)) }
  else for (let k=3;k<road.length-2;k+=4) for (const s of [-1,1]) { const [x,z]=road[k]; drum(x+s*.019,ground(x,z)-.003,z,.0021,.0016,.02,pale,STONE,6); drum(x+s*.019,ground(x,z)+.017,z,.0024,.001,.005,lamp,LAMP,6,false) }

  // On the west, the Doors of Durin stand between two great holly trees.
  const lake=k=>{ const a=k*tau/32; return [Math.sin(a)*.196,.004,west-.2+Math.cos(a)*.098] }
  for (let k=0;k<32;k++) face([[0,.004,west-.2],lake(k),lake(k+1)],living?0x2c5560:0x15211f,WATER,Array(3).fill([0,1,0]))
  at(0,.014,west-.028,Math.PI,1,()=>{
    block(0,-.03,-.03,.13,.17,.06,0x7d7a75,ROCK,.88); pane(0,0,.0015,.058,.078,0x6b6f73,STONE,true)
    const ring=(r,y,z)=>Array.from({length:13},(_,k)=>[r*Math.cos(k*Math.PI/12),y+r*Math.sin(k*Math.PI/12),z])
    const line=(p,q,w=.0009)=>{ const dx=q[0]-p[0], dy=q[1]-p[1], n=Math.hypot(dx,dy)||1, u=-dy/n*w/2, v=dx/n*w/2; quad([p[0]-u,p[1]-v,p[2]],[q[0]-u,q[1]-v,q[2]],[q[0]+u,q[1]+v,q[2]],[p[0]+u,p[1]+v,p[2]],inlay,LAMP); quad([p[0]+u,p[1]+v,p[2]],[q[0]+u,q[1]+v,q[2]],[q[0]-u,q[1]-v,q[2]],[p[0]-u,p[1]-v,p[2]],inlay,LAMP) }
    const arch=ring(.0255,.047,.0022); for (let k=1;k<arch.length;k++) line(arch[k-1],arch[k])
    for (const s of [-1,1]) {
      line([s*.0255,.001,.0022],[s*.0255,.047,.0022]); line([s*.0155,.001,.0022],[s*.0155,.042,.0022])
      for (let j=0;j<5;j++) { line([s*.0155,.018+j*.0055,.0022],[s*(.0095+.001*j),.024+j*.0055,.0022],.0006); line([s*.0155,.018+j*.0055,.0022],[s*(.0215-.001*j),.024+j*.0055,.0022],.0006) }
    }
    line([0,.001,.0022],[0,.07,.0022],.0005); for (let k=-3;k<=3;k++) line([k*.0046-.0007,.062-.0008*k*k,.0022],[k*.0046+.0007,.062-.0008*k*k,.0022],.0014)
    for (const s of [-1,1]) { drum(s*.05,-.01,.02,.0052,.0034,.05,0x6a5a48,TIMBER,8); for (let j=0;j<6;j++) broadleaf(s*.05+.012*Math.sin(j*1.1),.018+.009*(j%3),.02+.012*Math.cos(j*1.1),.052,[0x274a34,0x325a3c][j%2]) }
  })
  for (let k=0;k<3600;k++) {
    const x=(rand()-.5)*3.0, z=-1.75+rand()*3.2, y=ground(x,z), e=.012
    if (Math.hypot(x*.94,z+.12)>1.32+.1*rand() || y<.01 || y>.5 || pool(x,z)<1.35 || tarn(x,z)<1.3 || near(road,x,z)<.03 || z>.4&&near(silverlode,x,z)<.03 || Math.abs(x)<.15&&z<-.1&&z>-.4) continue
    if (noise(x*4+2,z*4)<(z<-1.2?-.2:.02)+.3*smoothstep(y,.2,.5)) continue
    const steep=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
    if (steep>1.15) continue
    if (z<-1.2) broadleaf(x,y-.003,z,.026+.016*rand(),[0x2f5238,0x3b5f3e,0x9b4a38][Math.floor(rand()*2.2)])
    else conifer(x,y-.004,z,.028+.026*rand(),[0x2b402f,0x34482f,0x263a2a][k%3])
  }
}

// Lothlorien. One unit is about 300 metres. Caras Galadhon stands on a green
// hill inside a fosse and a green wall, crowded with mallorn trees whose houses
// hang among the boughs. The golden wood closes round it on every side.
export function lorien(kit) {
  const tools=shapes(kit), {detail,at,block,drum,pane,crown,broadleaf,ribbon,land}=tools
  const rand=dice(2509)
  const gold=[0xcbb24e,0xd8c264,0xc2a746,0xd2b955,0x9fa552], bark=0xb4b1a6, white=0xe6e2d6, timber=0xb79f78, lamp=0xfff0c4
  // A mallorn: a smooth grey stem that divides near the top under a golden crown.
  function mallorn(x,y,z,h,r,fine) {
    drum(x,y-.01,z,r*1.35,r*.92,h*.3+.01,bark,TIMBER,fine?7:4); drum(x,y+h*.3,z,r*.92,r*.5,h*.45,bark,TIMBER,fine?7:4)
    const n=fine?7:Math.hypot(x,z)>1.05?2:3
    for (let k=0;k<n;k++) {
      const a=k*2.4+x*40, d=h*(fine?.075+.12*Math.sqrt(k/n):.09), top=h*(.93-.34*(k/n))
      crown(x+Math.sin(a)*d,y+top,z+Math.cos(a)*d,h*(fine?.12:.17),h*(fine?.092:.125),gold[Math.floor(rand()*5)],fine)
    }
  }
  // A flet, the Elves' platform in the trees, with a light pavilion on it.
  function flet(x,y,z,r,hall) {
    drum(x,y-.0042,z,r*.55,r,.0036,timber,TIMBER,detail?12:7); drum(x,y-.0006,z,r,r,.0016,white,TIMBER,detail?12:7)
    if (!detail) return
    for (let k=0;k<10;k++) { const a=k*tau/10; drum(x+Math.sin(a)*r*.96,y+.001,z+Math.cos(a)*r*.96,.0006,.0005,.0052,white,TIMBER,4,false) }
    drum(x,y+.0058,z,r*.985,r*.985,.0008,white,TIMBER,12)
    if (hall) at(x,y+.001,z,0,1,()=>{ for (let k=0;k<6;k++) { const a=k*tau/6; drum(Math.sin(a)*r*.62,0,Math.cos(a)*r*.62,.0009,.0007,.0115,white,TIMBER,5) } drum(0,.0115,0,r*.82,r*.36,.0052,0x8fa58c,TILE,10); drum(0,.0167,0,r*.36,0,.0085,0x8fa58c,TILE,10); drum(0,.0012,0,r*.3,r*.3,.0092,lamp,LAMP,7,false) })
    else { drum(x+r*.7,y-.011,z,.0009,.0016,.0046,lamp,LAMP,5,false) }
  }
  const wall=.6, lawn=(x,z)=>Math.hypot(x-.05,z-.2)<.13, hill=(x,z)=>{
    const r=Math.hypot(x,z), a=Math.atan2(x,z)
    let h=.012+.008*noise(x*3,z*3)+.125*(1-smoothstep(r,.08,.56))+.006*noise(x*9,z*9)*(1-smoothstep(r,.4,.6))
    // The green wall, and the deep fosse before it.
    const gate=smoothstep(Math.abs(a)*r,.03,.055)
    h+=gate*(.034*Math.exp(-(((r-wall)/.02)**2))-.026*Math.exp(-(((r-wall-.06)/.024)**2)))
    // Cerin Amroth rises in the wood to the north.
    h+=.055*Math.exp(-(((x+.88)**2+(z+.74)**2)/.022))
    return lerp(h,.001,smoothstep(r,1.12,1.5))-.12*smoothstep(r,1.5,1.8)
  }
  if (!detail) {
    land([-.95,.95,-.95,.95],30,30,(x,z)=>.12*(1-smoothstep(Math.hypot(x,z),.2,.9))-.1*smoothstep(Math.hypot(x,z),.8,.95),()=>1.05,-.02)
    mallorn(0,.1,0,1.25,.085,false); flet(0,.62,0,.24)
    for (let k=0;k<9;k++) { const a=k*tau/9+.3, r=.52+.12*(k%2); mallorn(Math.sin(a)*r,.05,Math.cos(a)*r,.72+.16*(k%3),.045,false); if (k%3===0) flet(Math.sin(a)*r,.38,Math.cos(a)*r,.13) }
    return
  }
  land([-1.8,1.8,-1.8,1.8],150,150,hill,(x,y,z)=>[Math.hypot(x,z)<.72?1.16:1.02,-4],-.3)
  const level=(x,z)=>Math.max(0,hill(x,z))
  // White paths and stairs wind up from the gate to the great tree.
  const way=curve([[0,1.5],[.05,1.2],[-.03,.95],[0,.72],[0,.55],[.1,.44],[.24,.34],[.28,.18],[.16,.08],[.05,.12]],.025), round=curve([[0,.5],[-.2,.46],[-.42,.27],[-.47,.0],[-.38,-.28],[-.12,-.46],[.2,-.43],[.42,-.22],[.46,.06],[.28,.34]],.03)
  ribbon(way,.016,0xd9d4c4,STONE,level,.0025); ribbon(round,.011,0xd9d4c4,STONE,level,.0025)
  at(0,hill(0,.66)-.002,.66,0,1,()=>{
    block(0,-.03,0,.026,.036,.115,white)
    for (const s of [-1,1]) { block(s*.0125,.006,0,.0018,.0045,.115,white); at(s*.03,.0,-.066,0,1,()=>{ drum(0,-.03,0,.0125,.0105,.085,white,STONE,10); drum(0,.055,0,.0105,.0135,.004,white,STONE,10); drum(0,.059,0,.0062,.0062,.0095,lamp,LAMP,8,false); drum(0,.0685,0,.0118,0,.018,0x8fa58c,TILE,10) }) }
  })
  // The lawn with its fountain, and in a green hollow the Mirror of Galadriel.
  at(.12,hill(.12,.3),.3,0,1,()=>{ drum(0,-.002,0,.0165,.0165,.0042,white,STONE,16); drum(0,.0022,0,.0145,.0145,.0006,0x5f8f9a,WATER,16); drum(0,.002,0,.0014,.0005,.0165,0xeaf4f6,FALL,5) })
  at(.36,hill(.36,.22),.22,0,1,()=>{ drum(0,-.002,0,.0036,.003,.0095,white,STONE,8); drum(0,.0075,0,.0032,.0074,.0036,0xc7d0d4,METAL,10); drum(0,.0111,0,.0066,.0066,.0003,0x9cc3d6,WATER,10) })
  // The tree of Celeborn and Galadriel, tallest of all.
  { const y=hill(0,0)
    drum(0,y-.01,0,.042,.029,.2,bark,TIMBER,12); drum(0,y+.19,0,.029,.02,.3,bark,TIMBER,12)
    for (let k=0;k<52;k++) { const t=(k+.5)/52, a=k*2.4, d=.15*Math.sin(Math.PI*(.12+.8*t))**.8*Math.sqrt(.25+.75*rand()); crown(Math.sin(a)*d,y+.4+.2*t,Math.cos(a)*d,.036+.012*rand(),.026+.008*rand(),gold[Math.floor(rand()*5)],true) } }
  { const y=hill(0,0)+.262
    flet(0,y,0,.078)
    for (let k=0;k<12;k++) { const a=k*tau/12; drum(Math.sin(a)*.056,y+.001,Math.cos(a)*.056,.0014,.0011,.021,white,TIMBER,6) }
    drum(0,y+.022,0,.066,.04,.0125,0x8fa58c,TILE,16); drum(0,y+.0345,0,.04,.028,.006,0xc9a850,TILE,16); drum(0,y+.001,0,.047,.047,.0175,0xe9e2c8,STONE,14)
    for (let k=0;k<9;k++) at(0,y+.004,0,k*tau/9,1,()=>pane(0,0,.0472,.0062,.0115,lamp,LAMP,true))
    for (let k=0;k<70;k++) { const t=k/70, a=t*tau*3.2, h=hill(0,0)+t*.258; at(Math.sin(a)*(.036-.006*t),h,Math.cos(a)*(.036-.006*t),a,1,()=>block(0,0,0,.0075,.0013,.0085,white,TIMBER)) }
    for (const [h,r] of [[.12,.046],[.19,.05]]) flet(0,hill(0,0)+h,0,r) }
  const trees=[]
  for (let k=0;k<4000 && trees.length<112;k++) {
    const r=.085+.45*Math.sqrt(rand()), a=rand()*tau, x=Math.sin(a)*r, z=Math.cos(a)*r
    if (near(way,x,z)<.026 || near(round,x,z)<.02 || lawn(x,z) || Math.hypot(x-.12,z-.3)<.05 || Math.hypot(x-.36,z-.22)<.03 || trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<.066)) continue
    const h=.17+.13*rand()
    trees.push([x,z])
    mallorn(x,hill(x,z)-.004,z,h,h*.052,true)
    // Houses hang on the outer side of the boughs, where the light reaches them.
    const a2=rand()*tau, s=h*.17
    if (rand()<.6) flet(x+Math.sin(a2)*s*.35,hill(x,z)+h*(.44+.16*rand()),z+Math.cos(a2)*s*.35,h*.15,rand()<.75)
    if (rand()<.35) flet(x,hill(x,z)+h*.28,z,h*.1)
  }
  // Two rings of trees crown Cerin Amroth, white outside and golden within.
  for (const [n,r] of [[16,.108],[10,.062]]) for (let k=0;k<n;k++) {
    const a=k*tau/n, x=-.88+Math.sin(a)*r, z=-.74+Math.cos(a)*r, y=hill(x,z)
    if (n===16) { drum(x,y-.004,z,.0026,.0008,.07,0xeae7dd,TIMBER,5); for (let j=0;j<4;j++) crown(x+.006*Math.sin(j*1.6),y+.052+.005*j,z+.006*Math.cos(j*1.6),.0072,.0072,0xe9e6dc,false) }
    else mallorn(x,y-.004,z,.115,.0052,false)
  }
  mallorn(-.88,hill(-.88,-.74)-.004,-.74,.22,.013,true); flet(-.88,hill(-.88,-.74)+.12,-.74,.028,true)
  // The golden wood, with smaller trees of other kinds towards its edge.
  for (let k=0;k<7000;k++) {
    const x=(rand()-.5)*3.1, z=(rand()-.5)*3.1, r=Math.hypot(x,z)
    if (r<.75 || r>1.5 || near(way,x,z)<.03 || Math.hypot(x+.88,z+.74)<.15 || rand()<.3+.66*smoothstep(r,1.0,1.5) || noise(x*4,z*4)<-.55) continue
    if (rand()<.9-.6*smoothstep(r,1.05,1.45)) mallorn(x,hill(x,z)-.004,z,.105+.055*rand(),.0055,false)
    else broadleaf(x,hill(x,z)-.003,z,.05+.03*rand(),[0x6f7f42,0x5a7038,0x8a8a45][k%3])
  }
}

// Osgiliath. One unit is about 700 metres. Gondor's first capital lies on both
// banks of the Anduin, joined by a bridge that carries towers and houses. By the
// end of the Third Age its span is broken and most of the city is in ruins.
export function osgiliath(kit,age) {
  const tools=shapes(kit), {detail,at,block,drum,pane,broadleaf,ribbon,land}=tools
  const rand=dice(1437), fallen=age==='third'
  const pale=0xcfc8b8, coping=0xdfd9cb, dusk=0x3a4046, paving=0xa9a08f
  const {house,spire,hall,dome}=builders(tools,rand,{walls:[0xd3ccbc,0xc8c0ae,0xdcd6c8,0xbeb5a2],roofs:[0x636b71,0x727779,0x7d756a,0x586067],
    trim:coping,dusk,lamp:0xffcf86,leading:0x7f8f98,steep:.55,domed:.05,flat:.14})
  const {rubble,shell,stump}=ruins(tools,rand,[0xb9b1a0,0xaaa291,0xc6bfae,0x9d9585])
  const river=curve([[1.3,-2.25],[1.06,-1.8],[.98,-1.6],[.88,-1.38],[.71,-1.17],[.57,-.97],[.38,-.78],[.18,-.6],[.09,-.38],[.0,-.1],[-.08,.2],[-.23,.42],[-.36,.68],[-.5,.98],[-.65,1.2],[-.86,1.42],[-1.0,1.62],[-1.08,1.85],[-1.09,2.2]],.05)
  const half=.135, off=(x,z)=>near(river,x,z)
  const ground=(x,z)=>{
    const d=off(x,z), r=Math.hypot(x,z), town=1-smoothstep(r,.86,1.0)
    let h=lerp(.018+.012*noise(x*2.5,z*2.5)+.012*smoothstep(d,.2,.6),.03+.012*smoothstep(d,.3,.34),town)
    h=lerp(-.02,h,town>.5?smoothstep(d,half-.008,half):smoothstep(d,half-.03-.05*smoothstep(r,1.0,1.5),half+.04-.05*smoothstep(r,1.0,1.5)))
    return lerp(h,d<half?-.02:.001,smoothstep(r,1.12,1.45))-.1*smoothstep(r,1.5,1.8)
  }
  const [bx,bz]=[.02,-.03], yaw=1.33, across=[Math.sin(yaw),Math.cos(yaw)], span=.36
  // Piers, arches and roadway, with a gap where the enemy's fire broke it.
  function bridge(scale=1) {
    at(bx,0,bz,yaw,scale,()=>{
      const n=8
      for (let k=0;k<=n;k++) {
        const z=(k/n-.5)*span, lost=fallen && (k===4 || k===5)
        block(0,-.03,z,.056,lost?.045:.075,.0145,0xb6ae9d,STONE,.93); if (lost) { at(0,.014,z,0,1,()=>{ if (detail) rubble(.02,5) }); continue }
        if (k===n || fallen && k===3) continue
        for (let j=0;j<(detail?7:3);j++) {
          const m=detail?7:3, t=(j+.5)/m-.5, zz=z+span/n*(t+.5), low=.018+.026*Math.sqrt(Math.max(0,1-(2*t/.92)**2))
          block(0,low,zz,.05,.05-low,span/n/m*1.05,0xc2baa9)
        }
        block(0,.0495,z+span/n/2,.054,.0035,span/n,paving)
        for (const s of [-1,1]) block(s*.0262,.053,z+span/n/2,.0022,.0062,span/n,coping)
      }
      // Houses and towers stand over the piers.
      for (const [k,s] of [[1,1],[1,-1],[2,1],[2,-1],[6,1],[6,-1],[7,1],[7,-1]]) at(s*.0175,.053,(k/n-.5)*span,s*tau/4,1,()=>{ fallen ? k===7||s>0 ? shell(.02,.013,.02) : stump(.006,.03) : k%2 ? house(.022,.0135,.022) : spire(0,0,0,.0072,.062) })
    })
    // The Dome of Stars stands on its own island pier, beside the middle span.
    at(bx-across[1]*.062*scale,0,bz+across[0]*.062*scale,yaw,scale,()=>{
      const m=detail?18:10
      drum(0,-.03,0,.054,.049,.078,0xb6ae9d,STONE,m); drum(0,.048,0,.05,.05,.0035,coping,STONE,m)
      if (fallen) { at(0,.05,0,0,1,()=>{ stump(.036,.052); rubble(.045,14) }); return }
      drum(0,.0515,0,.038,.037,.05,pale,STONE,m); drum(0,.1015,0,.0395,.0415,.0045,coping,STONE,m); drum(0,.106,0,.034,.033,.014,pale,STONE,m); dome(0,.12,0,.0338,0x54728a,m)
      if (detail) for (let k=0;k<12;k++) at(0,0,0,k*tau/12,1,()=>{ pane(0,.056,.0382,.0066,.036,dusk,0,true); drum(0,.0515,.0425,.0019,.0016,.0495,coping,STONE,6); pane(0,.108,.0342,.0042,.0095,0xffcf86,LAMP,true) })
    })
  }
  if (!detail) {
    drum(0,-.03,0,.9,.86,.05,0x8f8a72,0,24,false)
    ribbon(curve([[.42,-.78],[.12,-.35],[.0,.05],[-.18,.45],[-.42,.8]],.1),.34,0x3f7786,0,()=>.02,.004)
    bridge(1.9)
    for (let k=0;k<16;k++) { const a=k*tau/16+.1, r=.5+.18*(k%2), x=Math.sin(a)*r, z=Math.cos(a)*r; if (off(x,z)<.24) continue; at(x,.02,z,a,4.6,()=>{ if (fallen) k%3 ? shell(.05,.035,.035) : stump(.014,.05); else k%3 ? house(.05,.035,.03) : spire(0,0,0,.014,.095) }) }
    return
  }
  land([-1.75,1.75,-1.75,1.75],170,170,ground,(x,y,z)=>{ const town=1-smoothstep(Math.hypot(x,z)+.05*noise(x*5,z*5),.84,.98); return [1.08-.06*town,-4,town*(fallen?.55+.35*noise(x*9,z*9):.92)] },-.3)
  ribbon(river.filter(([x,z])=>Math.hypot(x,z)<1.62),t=>lerp(.24,2*half+.03,smoothstep(Math.min(t,1-t),.02,.2)),0x2b5561,WATER,()=>.004,.002,true)
  // Embankments along both shores, broken away in places.
  for (const s of [-1,1]) for (let k=2;k<river.length-2;k++) {
    const [ax,az]=river[k-1], [cx,cz]=river[k+1], [x,z]=river[k], n=Math.hypot(cx-ax,cz-az), u=x+s*(cz-az)/n*(half-.002), v=z-s*(cx-ax)/n*(half-.002)
    if (Math.hypot(u,v)>.86 || fallen&&noise(k*.6,s*5)>.12) continue
    at(u,0,v,Math.atan2(cx-ax,cz-az),1,()=>{ block(0,-.03,0,.012,.0655,n*.56,0xb6ae9d); block(0,.0355,0,.014,.0022,n*.56,coping) })
  }
  bridge()
  // Streets run square to the bridge, with the high road through the middle.
  const lane=(x,z)=>[(x-bx)*across[0]+(z-bz)*across[1],-(x-bx)*across[1]+(z-bz)*across[0]]
  const square=[[-.42,.0],[.46,.02]]
  for (const [u] of square) at(bx+across[0]*u,.0425,bz+across[1]*u,yaw,1,()=>{
    block(0,-.004,0,.14,.0048,.13,paving)
    if (fallen) { stump(.022,.05); at(.045,0,-.03,.3,1,()=>shell(.034,.05,.032)); at(-.045,0,.02,-.2,1,()=>shell(.034,.045,.026)) }
    else { hall(.05,.07,.026,{crown:u<0?.0155:0,rise:.018}); for (const s of [-1,1]) spire(s*.046,0,.03,.0088,.105) }
  })
  for (let i=-24;i<=24;i++) for (let j=-26;j<=26;j++) {
    const a=(i+.5)*.0375+(Math.abs(i)%4===3?.008:0), b=(j+.5)*.0335, x=bx+across[0]*a-across[1]*b, z=bz+across[1]*a+across[0]*b, r=Math.hypot(x,z), t=rand()
    if (r>.86+.04*noise(x*6,z*6) || off(x,z)<half+.03 || Math.abs(b)<.026 || Math.abs(i)%5===2&&Math.abs(j)%6===0) continue
    if (square.some(([u])=>Math.hypot(a-u,b)<.09) || t<.06) { if (t<.04) broadleaf(x,ground(x,z)-.002,z,.024+.014*rand(),0x647a45); continue }
    const y=ground(x,z), w=.022+.008*rand(), d=.018+.006*rand(), h=.015+.018*rand()**1.4
    at(x,y,z,yaw+(rand()<.5?0:tau/4)+(rand()-.5)*.08,1,()=>{
      if (!fallen) return t<.1 ? spire(0,0,0,.0075,.062+.04*rand()) : house(w,d,h)
      // The west bank is still held by a garrison, under patched roofs.
      if (a<-.18 && a>-.4 && Math.abs(b)<.3 && t<.24) return house(w,d,h)
      if (t<.12) stump(.0068+.003*rand(),.03+.035*rand()); else if (t<.7) shell(w,d,h*1.15); else rubble(.013,5)
    })
  }
  // The city wall, whole or in lengths.
  for (let k=0;k<110;k++) {
    const a=k*tau/110, r=.9+.03*Math.sin(3*a+1), x=Math.sin(a)*r, z=Math.cos(a)*r
    if (off(x,z)<half+.02 || Math.abs(lane(x,z)[1])<.03 || fallen&&noise(k*.35,7)>-.02) continue
    at(x,ground(x,z),z,a,1,()=>{
      block(0,-.03,0,r*tau/110*1.04,.0655+(fallen?-.02*rand():0),.0125,0xbcb4a3); if (!fallen) for (const s of [-1,1]) block(s*.0125,.0355,.004,.0125,.0062,.004,coping)
      if (k%8===0) fallen ? stump(.0135,.055) : (drum(0,-.03,0,.0165,.0145,.095,0xbcb4a3,STONE,10),drum(0,.065,0,.0145,.0172,.005,coping,STONE,10),drum(0,.07,0,.0172,.0172,.004,coping,STONE,10))
    })
  }
  const level=(x,z)=>Math.max(0,ground(x,z))
  for (const s of [-1,1]) ribbon(curve([[bx+across[0]*s*.19,bz+across[1]*s*.19],[bx+across[0]*s*.6,bz+across[1]*s*.6],[bx+across[0]*s*1.0+.03*s,bz+across[1]*s*1.0],[s*1.6,s>0?.42:-.3]],.04),.026,0xa9a08f,STONE,level,.0035)
  for (let k=0;k<2600;k++) {
    const x=(rand()-.5)*2.9, z=(rand()-.5)*2.9, r=Math.hypot(x,z), wild=fallen&&r<.86
    if (r>1.4 || off(x,z)<half+.03 || !wild&&r<.97 || Math.abs(lane(x,z)[1])<.035 || noise(x*4,z*4)<(wild?.22:.05) || rand()<(wild?.72:.3)) continue
    broadleaf(x,ground(x,z)-.002,z,.03+.024*rand(),[0x5c7140,0x6c8048,0x4e6337][k%3])
  }
}

// Dol Guldur. One unit is about 300 metres. The fortress of the Necromancer
// covers a bare hill of stone in the south of Mirkwood. Nothing grows near it,
// and beyond the dead trees the forest stands black on every side.
export function dolGuldur(kit) {
  const tools=shapes(kit), {detail,at,face,quad,block,drum,pane,conifer,crown,ribbon,land,loft,curtain}=tools
  const rand=dice(2851), oct=detail?5:3
  const black=detail?0x232421:0x34352f, iron=detail?0x31322d:0x4c4d45, pit=0x0b0c0a, ember=0x9fbf72, blaze=0xd8e6a8
  const shaft=blackTowers({detail,at,face,drum,pane,loft},rand,{black,iron,pit,ember,blaze})
  const reach=(x,z)=>Math.hypot(x,z)*(1+.08*Math.sin(3*Math.atan2(x,z)+.5)+.05*Math.sin(5*Math.atan2(x,z)+2)), top=.36
  const road=curve([[-.12,1.5],[-.02,1.2],[.06,.95],[-.04,.78],[-.22,.66],[-.4,.44],[-.42,.16],[-.28,.02],[-.18,.2],[-.02,.315]],.02)
  const climb=t=>table([[0,.004],[.36,.03],[.55,.1],[.75,.21],[.88,.29],[1,top]],t)
  const ground=(x,z)=>{
    const r=reach(x,z), rough=ridges(x*3.6,z*3.6,oct)
    let h=.02+.014*noise(x*3,z*3)+(top-.02)*(1-smoothstep(r,.27,.66))+(rough*.1+.03*ridges(x*11,z*11,2))*smoothstep(r,.27,.36)*(1-smoothstep(r,.5,.74))
    if (r<.27) h=top
    // The road is cut into the hillside as it climbs.
    if (r<.95) { let d=1, t=0; for (let k=0;k<road.length;k++) { const q=Math.hypot(road[k][0]-x,road[k][1]-z); if (q<d) { d=q; t=k/(road.length-1) } } if (d<.06) h=lerp(climb(t),h,smoothstep(d,.018,.055)) }
    const far=Math.hypot(x,z)
    return lerp(h,.001,smoothstep(far,1.0,1.36))-.12*smoothstep(far,1.36,1.7)
  }
  if (!detail) land([-.95,.95,-.95,.95],38,38,(x,z)=>ground(x,z)*.9-.4*smoothstep(Math.hypot(x,z),.72,.92),()=>1.15,-.02)
  else land([-1.7,1.7,-1.7,1.7],170,170,ground,(x,y,z)=>{ const r=reach(x,z), bare=1-smoothstep(r,.72,.9); return [lerp(lerp(.62,1,smoothstep(Math.hypot(x,z)+.12*noise(x*3+4,z*3),1.0,1.4)),.6,bare),lerp(-1,.9,bare),bare*.75] },-.3)

  at(0,detail?0:-.02,0,0,1,()=>{
    // A broken ring of wall on the brow, and the keep crowding up behind it.
    const n=detail?46:14, rim=k=>{ const a=-k*tau/n; let r=.1; while (reach(Math.sin(a)*r,Math.cos(a)*r)<.262) r+=.002; return [Math.sin(a)*r,Math.cos(a)*r] }
    const loop=Array.from({length:n+1},(_,k)=>rim(k%n))
    curtain(loop,{foot:()=>top-.06,crest:(x,z)=>top+.055+(detail?.018*noise(x*22,z*22)-.03*(noise(x*9+4,z*9)>.3):0),thick:.017,tone:black,lip:iron,merlon:.013,finish:JET,skip:(x,z)=>Math.hypot(x+.02,z-.3)<.035})
    for (let k=0;k<n;k+=detail?6:3) { const [x,z]=loop[k]; if (Math.hypot(x+.02,z-.3)>.05) shaft(x,z,detail?.0165:.03,top-.07,top+.085+.05*rand(),k,{sides:k%4?6:4,lit:.12}) }
    for (const s of [-1,1]) shaft(-.02+s*.034,.292,detail?.0155:.026,top-.07,top+.135,0,{sides:4,lit:.2})
    block(-.02,top-.02,.29,.05,.082,.022,iron,JET); pane(-.02,top-.002,.3015,.03,.052,pit,0,true)
    if (detail) for (let k=-2;k<=2;k++) block(-.02+k*.0052,top-.002,.3022,.0011,.042-.0022*k*k,.0011,0x4a4b44,METAL)
    const tiers=detail?[[.185,15,.0155,.1],[.13,11,.0175,.2],[.078,7,.019,.33]]:[[.24,8,.045,.16],[.125,5,.05,.36]]
    for (const [i,[radius,count,r,h]] of tiers.entries()) {
      const base=i ? top+tiers[i-1][3]*.6 : top-.01
      drum(0,top-.04,-.02,radius*1.05,radius*.97,base-top+.04+h*.28,i%2?black:iron,JET,detail?count*2:count,false)
      for (let k=0;k<count;k++) {
        const a=(k+.4*(rand()-.5)+(i%2)*.5)*tau/count, d=radius*(1+.08*(rand()-.5)), x=Math.sin(a)*d, z=Math.cos(a)*d-.02
        // Some towers have lost their crowns and stand open to the sky.
        if (detail && rand()<.28) { const high=base+h*(.35+.3*rand()); drum(x,top-.04,z,r*1.1,r*.86,high-top+.04,black,JET,6,false); for (let j=0;j<6;j++) at(x,high,z,j*tau/6,1,()=>block(0,-.002,r*.76,r*.66,.004+.026*rand()**2,r*.2,black,JET)) }
        else shaft(x,z,r*(.85+.35*rand()),top-.04,base+h*(.75+.5*rand()),a,{sides:k%3?6:4,lit:.12})
      }
    }
    shaft(0,-.03,detail?.036:.075,top-.04,top+(detail?.56:.72),0,{sides:8,crown:1.25,lit:.16})
    // Sickly light in the high chamber.
    pane(0,top+.49,.0045,.0085,.03,blaze,LAMP,true)
  })
  if (!detail) { for (let k=0;k<16;k++) { const a=k*tau/16, r=.8+.06*(k%3); conifer(Math.sin(a)*r,-.0,Math.cos(a)*r,.3+.07*(k%3),[0x22352a,0x2b3f2d][k%2]) } return }
  ribbon(road,.026,0x4a463c,ROCK,(x,z)=>Math.max(0,ground(x,z)),.004)
  // Dead trees stand on the blasted ground, black and leafless.
  const bough=(x,y,z,dx,dy,dz,w,tone)=>{ const n=Math.hypot(dx,dz)||1, u=dz/n*w, v=-dx/n*w; for (const f of [1,-1]) { quad([x-u*f,y,z-v*f],[x+u*f,y,z+v*f],[x+dx+u*f*.3,y+dy,z+dz+v*f*.3],[x+dx-u*f*.3,y+dy,z+dz-v*f*.3],tone,TIMBER) } }
  for (let k=0;k<900;k++) {
    const x=(rand()-.5)*2, z=(rand()-.5)*2, r=reach(x,z), y=ground(x,z)
    if (r<.42 || r>.9 || near(road,x,z)<.03 || rand()<.55 || y>.24) continue
    const h=.045+.04*rand(), lean=.012*(rand()-.5), tone=[0x3b362e,0x4a443a,0x2e2b26][k%3]
    drum(x,y-.004,z,h*.045,h*.014,h,tone,TIMBER,4,false)
    for (let j=0;j<4;j++) { const a=rand()*tau, t=.4+.14*j; bough(x,y+h*t,z,Math.sin(a)*h*.36+lean,h*(.2+.14*rand()),Math.cos(a)*h*.36,.0017,tone) }
  }
  // Pits, cages and palisades below the gate.
  for (let k=0;k<70;k++) {
    const a=(rand()-.5)*2.6, r=.62+.24*rand(), x=Math.sin(a)*r, z=Math.cos(a)*r, y=ground(x,z)
    if (near(road,x,z)<.04 || y>.1) continue
    at(x,y-.002,z,rand()*tau,1,()=>{
      if (k%3===0) { drum(0,0,0,.018,.0155,.0052,0x4a463c,ROCK,9,false); drum(0,.005,0,.012,.012,.0005,pit,0,9,false) }
      else if (k%3===1) for (let j=0;j<7;j++) drum((j-3)*.0062,0,0,.0016,.0002,.017+.005*rand(),0x4b4236,TIMBER,4,false)
      else { block(0,0,0,.024,.011,.017,0x35352f,ROCK); tools.pitch(0,.011,0,.027,.008,.018,0x2a2a26,TILE,{gable:0x35352f}); pane(0,0,.0087,.006,.007,k%2?ember:pit,k%2?LAMP:0) }
    })
  }
  // The forest: dense, dark, and older than the shadow that lies on it.
  for (let k=0;k<8600;k++) {
    const x=(rand()-.5)*2.9, z=(rand()-.5)*2.9, r=reach(x,z), far=Math.hypot(x,z)
    if (r<.84+.08*noise(x*5,z*5) || far>1.44 || near(road,x,z)<.03 || rand()<smoothstep(far+.14*noise(x*3+4,z*3),.98,1.46)) continue
    const y=ground(x,z), h=.062+.045*rand()
    if (rand()<.6) conifer(x,y-.005,z,h*1.15,[0x1f3026,0x26382a,0x1a2a22][k%3])
    else { drum(x,y-.004,z,h*.05,h*.03,h*.5,0x3b342a,TIMBER,4,false); crown(x,y+h*.62,z,h*.36,h*.34,[0x28382a,0x31402c,0x233227][k%3],false) }
  }
}
