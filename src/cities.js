import {STONE,TILE,METAL,LAMP,TIMBER,ROCK,LEAF,WATER,FALL,JET,tau,lerp,smoothstep,
  dice,noise,ridges,summit,curve,along,near,table,shapes} from './shapes.js'
import {builders} from './elderdays.js'
import {ruins} from './anduin.js'

// Four cities by the water and under the mountains, at believable scale: Umbar,
// Annuminas, Valmar and Ost-in-Edhil in Eregion. Each front faces +Z. Their light
// versions double as symbols, so they show a few buildings enlarged.

// Umbar. One unit is about a kilometre. The haven lies inside a long cape, on
// the southern side of the firth. Its harbour looks north-west.
export function umbar(kit,age) {
  const tools=shapes(kit), {detail,at,face,quad,block,drum,pane,broadleaf,ribbon,land,curtain}=tools
  const rand=dice(1050), flat=age==='second', kept=age==='downfall'
  const sand=0xcdb389, pale=0xe0cfae, coping=0xe8dabd, dusk=0x3d332b, lamp=0xffc777, hull=flat?0x8d6a45:0x2f2927, cloth=flat?[0xf0e8d2,0xe6c67c]:kept?[0xe9e2d0,0x39495c]:[0x26242a,0x7c2a26]
  const {house,spire,hall,dome}=builders(tools,rand,{walls:[0xd8c29b,0xcbb088,0xe3d3b2,0xbf9f78,0xddc6a4],roofs:[0xa9623f,0x9a5a3e,0xb57850,0x8d6a4e],
    trim:coping,dusk,lamp,leading:flat?0x7f97a0:0x5f9089,steep:.4,domed:.13,flat:.58})
  // The harbour is the same in every age, but the map around it is not.
  const coast=curve([...(flat ? [[-2.4,-.75],[-1.9,-.62],[-1.5,-.3],[-1.22,-.04]] : [[-2.4,-1.0],[-1.9,-.68],[-1.5,-.42],[-1.22,-.27]]),
    [-1.0,-.13],[-.8,-.1],[-.45,-.1],[-.14,-.04],[.04,.2],[.3,.42],[.62,.5],[.92,.4],
    ...(flat ? [[1.06,.05],[1.16,-.35],[1.32,-.78],[1.5,-1.15],[2.0,-1.38],[2.5,-1.55]] : [[1.12,.08],[1.3,-.35],[1.46,-.75],[1.62,-1.2],[2.0,-1.2],[2.5,-1.0]])],.07)
  const inland=(x,z)=>{ const {d,side}=along(coast,x,z); return d*side }
  const town=(x,z)=>Math.hypot((x+.27)/.86,(z+.32)/.6), cape=[.6,.14]
  const heights=[[-.74,-1.28,.38,.56],[.46,-1.4,.5,.64],[-1.3,-1.05,.26,.5],[1.0,-1.0,.2,.45]]
  const ground=(x,z)=>{
    const d=inland(x,z), rough=ridges(x*3.4,z*3.4,detail?4:2), r=Math.hypot(x,z)
    const mass=summit(heights,x+.06*noise(x*3,z*3),z+.06*noise(z*3+5,x*3))
    const head=.13*Math.exp(-(((x-cape[0])**2+(z-cape[1])**2)/.075))
    let h=.022+.06*smoothstep(d,.05,.6)+.012*noise(x*3.5,z*3.5)+head*(1+.25*rough)+mass+rough*(.006+.2*mass)
    const built=1-smoothstep(town(x,z),.95,1.08)
    h=lerp(h,.026+.12*smoothstep(d,.06,.72)+head*.5,built)
    h=lerp(h,.012,smoothstep(r,1.2,1.6)*(1-smoothstep(mass,.02,.2)))
    return lerp(-.06,h,built>.5||x>-1&&x<.05&&d<.05?smoothstep(d,-.012,-.003):smoothstep(d,-.035,.025))-.35*smoothstep(r,1.45,1.95)
  }
  // A dromund: a long low galley with a ram, two banks of oars and slanting sails.
  function galley(s,{sail=0,oars=1}={}) {
    at(0,0,0,0,s,()=>{
      const n=detail?12:6, beam=t=>.0082*(1-Math.abs(t)**3)+.0005, rail=t=>.0088+.0075*Math.max(0,-t)**4+.004*Math.max(0,t)**4
      const ring=k=>{ const t=2*k/n-1, z=t*.052, b=beam(t), y=-.003+.007*Math.abs(t)**4, r=rail(t); return [[-b,r,z],[-b*.78,lerp(y,r,.4),z],[0,y,z],[b*.78,lerp(y,r,.4),z],[b,r,z]] }
      for (let k=0;k<n;k++) {
        const a=ring(k), b=ring(k+1), low=p=>[p[0]*.9,p[1]-.002,p[2]]
        for (let j=0;j<4;j++) quad(a[j],a[j+1],b[j+1],b[j],hull,JET)
        quad(low(a[0]),low(b[0]),low(b[4]),low(a[4]),flat?0xc3a478:0x6a5846,JET)
      }
      block(0,.0016,.0555,.002,.0018,.013,0xa9834e,METAL); block(0,.0105,-.0445,.011,.0062,.0125,hull,JET); block(0,.0167,-.0445,.0122,.001,.0137,0xa9834e,METAL)
      if (oars && detail) for (const u of [-1,1]) for (let k=0;k<15;k++) {
        const z=-.03+k*.0041, x=u*.0078, a=[x,.0072,z], b=[x+u*.0165,.0012,z-.0035]
        for (const f of [1,-1]) quad([a[0],a[1],a[2]-.0004*f],[b[0],b[1],b[2]-.0004*f],[b[0],b[1],b[2]+.0004*f],[a[0],a[1],a[2]+.0004*f],0xb59a72,TIMBER)
      }
      for (const [z,h,c] of [[.012,.052,0],[-.022,.041,1]]) {
        drum(0,.004,z,.0011,.0006,h,0x6d573f,TIMBER,5)
        const lo=[0,h*.42,z+.027], hi=[0,h*1.17,z-.02]
        if (sail) for (const f of [0,1]) {
          // A lateen sail bellies out to leeward of its long yard.
          const rows=detail?5:2, edge=t=>[.0014,lerp(lo[1],hi[1],t),lerp(lo[2],hi[2],t)], foot=t=>[.0085*Math.sin(Math.PI*(.15+.7*t)),lerp(h*.4,h*1.17,t**1.5),lerp(z-.017,hi[2],t)]
          for (let k=0;k<rows;k++) { const c4=[edge(k/rows),edge((k+1)/rows),foot((k+1)/rows),foot(k/rows)]; quad(...(f?c4.reverse():c4),cloth[c],JET) }
        } else for (const f of [1,-1]) quad([.0011*f,lo[1],lo[2]],[.0011*f,hi[1],hi[2]],[-.0011*f,hi[1]+.001,hi[2]],[-.0011*f,lo[1]+.001,lo[2]],cloth[c],JET)
      }
    })
  }
  function palm(x,y,z,s) {
    const lean=.12*(rand()-.5)*s, top=[x+lean,y+s*.8,z+lean]
    drum(x,y-.002,z,s*.045,s*.03,s*.8,0x8c7452,TIMBER,5)
    for (let k=0;k<7;k++) {
      const a=k*tau/7+x*50, c=Math.sin(a), e=Math.cos(a), w=s*.07, m=[top[0]+c*s*.24,top[1]+s*.08,top[2]+e*s*.24], t=[top[0]+c*s*.44,top[1]-s*.12,top[2]+e*s*.44]
      for (const f of [1,-1]) { quad([top[0]-e*w*.3*f,top[1],top[2]+c*w*.3*f],[top[0]+e*w*.3*f,top[1],top[2]-c*w*.3*f],[m[0]+e*w*f,m[1],m[2]-c*w*f],[m[0]-e*w*f,m[1],m[2]+c*w*f],0x5f7a3c,LEAF); face([[m[0]-e*w*f,m[1],m[2]+c*w*f],[m[0]+e*w*f,m[1],m[2]-c*w*f],t],0x6d8844,LEAF) }
    }
  }
  if (!detail) {
    // The symbol: a galley under sail between the towers of the mole.
    drum(0,-.03,.2,.74,.7,.05,0x3f7786,0,22,false)
    block(0,-.02,-.42,1.4,.13,.5,sand); for (const s of [-1,1]) { block(s*.62,-.02,.08,.24,.1,.8,sand); drum(s*.6,.06,.42,.11,.09,.42,pale,STONE,8); drum(s*.6,.48,.42,.12,.12,.05,coping,STONE,8); dome(s*.6,.53,.42,.095) }
    for (const [x,z,s] of [[-.48,-.36,8],[-.2,-.42,9],[.16,-.4,8],[.5,-.38,9],[-.35,-.55,8],[.34,-.56,8]]) at(x,.1,z,x*.6,s,()=>house(.026,.02,.024))
    at(0,.1,-.56,0,5,()=>hall(.05,.07,.034,{crown:.018})); spire(-.3,.1,-.62,.06,.7,{cap:'dome'}); spire(.3,.1,-.62,.05,.56,{cap:'dome'})
    at(0,.02,.26,.5,9.5,()=>galley(1,{sail:1,oars:0}))
    return
  }
  land([-1.85,1.85,-1.85,1.1],188,150,ground,(x,y,z)=>{ const paved=1-smoothstep(town(x,z),.9,1.02); return [1.04-.04*paved,paved>.02?-4:-1.4*(1-smoothstep(y,.1,.26))+.7*smoothstep(y,.26,.46),paved*.8] },-.018)

  // Quays round the inner harbour, with bollards, stairs and lamps.
  const quay=coast.filter(([x,z])=>x>-1.0&&x<.06&&z<.22)
  for (let k=1;k<quay.length;k++) {
    const [ax,az]=quay[k-1], [bx,bz]=quay[k], n=Math.hypot(bx-ax,bz-az), x=(ax+bx)/2, z=(az+bz)/2
    at(x,0,z,Math.atan2(bx-ax,bz-az),1,()=>{ block(-.004,-.05,0,.016,.0765,n*1.05,sand); block(-.004,.0265,0,.018,.0022,n*1.05,coping)
      for (let j=0;j<3;j++) drum(.001,.0285,(j-1)*n*.32,.0018,.0015,.0036,0x4d4640,METAL,6,false)
      if (k%2) { drum(-.009,.0285,0,.0011,.0009,.0165,0x5d5148,METAL,5); drum(-.009,.045,0,.0024,.0019,.004,lamp,LAMP,6,false) } })
  }
  // Two moles reach out to their beacon towers, and a chain can close the gap.
  const arms=[curve([[-1.0,-.12],[-1.03,.08],[-.96,.3],[-.8,.45],[-.64,.5]],.03),curve([[.07,.25],[-.02,.38],[-.16,.48],[-.35,.53]],.03)]
  for (const [i,arm] of arms.entries()) {
    const o=i?1:-1
    for (let k=1;k<arm.length;k++) { const [ax,az]=arm[k-1], [bx,bz]=arm[k], n=Math.hypot(bx-ax,bz-az); at((ax+bx)/2,0,(az+bz)/2,Math.atan2(bx-ax,bz-az),1,()=>{ block(0,-.05,0,.034,.078,n*1.08,sand,STONE,.86); block(0,.028,0,.031,.0024,n*1.08,coping); block(o*.0125,.0304,0,.0045,.0088,n*1.08,pale); for (const t of [-.25,.25]) block(o*.0125,.0392,t*n,.0045,.0036,n*.28,pale) }) }
    const [x,z]=arm.at(-1)
    drum(x,-.05,z,.036,.032,.088,sand,STONE,14); drum(x,.038,z,.034,.034,.004,coping,STONE,14)
    drum(x,.042,z,.0215,.0165,.082,pale,STONE,12); drum(x,.124,z,.0165,.0225,.006,coping,STONE,12); drum(x,.13,z,.0225,.0225,.0035,coping,STONE,12)
    for (let k=0;k<8;k++) at(x,.1335,z,k*tau/8,1,()=>block(0,0,.0205,.0065,.0055,.0032,coping))
    drum(x,.1335,z,.0125,.0112,.022,pale,STONE,10); dome(x,.1555,z,.0122); drum(x,.1385,z,.0128,.0128,.0095,lamp,LAMP,7,false)
    for (let k=0;k<5;k++) at(x,0,z,k*tau/5,1,()=>{ for (const y of [.058,.085,.108]) pane(0,y,.0212-.055*(y-.042),.0034,.0098,dusk,0,true) })
  }
  { const [a,b]=arms.map(p=>p.at(-1)); for (let k=1;k<26;k++) { const t=k/26; at(lerp(a[0],b[0],t),.0245-.023*Math.sin(Math.PI*t),lerp(a[1],b[1],t),tau/4-.1,1,()=>block(0,0,0,.0028,.0028,.0062,0x4a4541,METAL)) } }
  // Jetties and berths. Most of the fleet is in; a few ships run out to sea.
  for (let k=0;k<6;k++) {
    const x=-.88+k*.128, z=(quay.reduce((a,p)=>Math.abs(p[0]-x)<Math.abs(a[0]-x)?p:a))[1], long=.105+.02*(k%2)
    block(x,.0185,z+long/2,.0125,.004,long,0x927a59,TIMBER)
    for (let j=0;j<=5;j++) for (const t of [-1,1]) drum(x+t*.005,-.03,z+.01+j*(long-.014)/5,.0016,.0014,.0505,0x6f5a42,TIMBER,5,false)
    for (const t of [-1,1]) if (rand()<.86) at(x+t*.0235,.002,z+long*.62,t>0?0:Math.PI,1.05,()=>galley(1,{sail:rand()<.12?1:0,oars:0}))
  }
  for (const [x,z,yaw,s] of [[-.55,.28,.4,1.15],[-.26,.34,-.9,1.1],[-.5,.66,-.05,1.25],[-.86,.82,-.5,1.2],[-.1,.98,.42,1.2]]) at(x,.002,z,yaw,1,()=>galley(s,{sail:1}))
  // Covered ship-sheds stand in a row beside the western mole.
  for (let k=0;k<6;k++) { const z=-.2-k*.043; at(-1.015,ground(-1.0,z)-.004,z,tau/4,1,()=>{ block(0,-.02,0,.034,.036,.098,sand); tools.pitch(0,.016,0,.038,.013,.102,0xa9623f,TILE,{gable:pale}); pane(0,-.004,.0497,.0235,.022,dusk,0,true) }) }

  // Streets climb from the water in rows, under flat roofs, domes and towers.
  const road=curve([[-.42,-.1],[-.4,-.3],[-.34,-.52],[-.28,-.74],[-.24,-.95],[-.13,-1.15],[-.15,-1.35],[-.08,-1.6]],.03), cross=curve([[-1.02,-.36],[-.7,-.34],[-.37,-.38],[0,-.3],[.3,-.12],[.5,.02]],.03)
  const squares=[[-.37,-.38,.075],[.06,-.1,.05]]
  for (let i=-30;i<=30;i++) for (let j=0;j<34;j++) {
    const x=-.27+i*.0315+(j%2)*.012, z=.3-j*.0345+.006*Math.sin(i*1.7), t=rand(), q=town(x,z)
    if (q>.93) continue
    const d=inland(x,z)
    if (d<.045 || near(road,x,z)<.024 || near(cross,x,z)<.021 || squares.some(([u,v,r])=>Math.hypot(x-u,z-v)<r) || x<-.93&&z>-.48 || Math.hypot(x-cape[0],z-cape[1])<.2 || i%6===3&&j%2) continue
    const y=ground(x,z)
    if (t<.07) { palm(x,y,z,.03+.014*rand()); palm(x+.009,y,z+.007,.026+.01*rand()); continue }
    at(x+.005*(rand()-.5),y,z,(rand()<.5?0:tau/4)+.12*(rand()-.5),1,()=>t<.13 ? spire(0,0,0,.0062+.002*rand(),.052+.034*rand(),{cap:'dome',tone:pale,sides:9}) : house(.021+.008*rand(),.0175+.006*rand(),.013+.015*rand()**1.3))
  }
  for (const [i,[u,v]] of squares.entries()) at(u,ground(u,v),v,.1,1,()=>{
    block(0,-.012,0,.1-.03*i,.0135,.1-.03*i,coping)
    if (i) { drum(0,0,0,.013,.013,.0048,pale,STONE,14); drum(0,.0046,0,.0112,.0112,.0006,0x4f8f98,WATER,14); return }
    hall(.046,.06,.028,{crown:.0165,rise:.012}); for (const a of [-1,1]) for (const b of [-1,1]) spire(a*.037,0,b*.037,.0058,.098,{cap:'dome',tone:pale,sides:9})
  })
  // The town wall on the landward side, and the citadel on the headland.
  const ring=Array.from({length:71},(_,k)=>{ const a=lerp(1.02,Math.PI*1.72,k/70); return [-.27+Math.sin(a)*.86*.985,-.32+Math.cos(a)*.6*.985] }).filter(([x,z])=>inland(x,z)>.02)
  curtain(ring,{foot:ground,crest:(x,z)=>ground(x,z)+.034,thick:.0135,tone:sand,lip:pale,merlon:.0125,outer:-1,skip:(x,z)=>near(road,x,z)<.016})
  for (let k=0;k<ring.length;k+=6) { const [x,z]=ring[k], y=ground(x,z); drum(x,y-.03,z,.0165,.0142,.078,sand,STONE,10); drum(x,y+.048,z,.0142,.0172,.0045,coping,STONE,10); drum(x,y+.0525,z,.0172,.0172,.004,coping,STONE,10); for (let j=0;j<6;j++) at(x,y+.0565,z,j*tau/6,1,()=>block(0,0,.0152,.0062,.0045,.0028,coping)) }
  at(cape[0]-.02,ground(...cape)-.004,cape[1]-.02,-.5,1,()=>{
    const s=.092, square=[[-s,-s],[-s,s],[s,s],[s,-s],[-s,-s]]
    for (let k=1;k<5;k++) curtain(curve([square[k-1],square[k]],.031),{foot:()=>-.035,crest:()=>.042,thick:.014,tone:sand,lip:pale,merlon:.0115,outer:-1})
    for (const a of [-1,1]) for (const b of [-1,1]) { drum(a*s,-.05,b*s,.022,.0185,.118,sand,STONE,12); drum(a*s,.068,b*s,.0185,.0225,.0055,coping,STONE,12); drum(a*s,.0735,b*s,.0225,.0225,.004,coping,STONE,12); dome(a*s,.0775,b*s,.0135) }
    block(0,-.03,0,.17,.034,.17,pale); hall(.066,.088,.036,{crown:.024,rise:.014}); spire(-.056,.004,-.056,.0115,.17,{cap:'dome',tone:pale})
  })
  // The white pillar that marked the landing of Ar-Pharazon, crowned with a ball
  // of crystal. It was thrown down before the end of the Third Age.
  if (!flat) at(.74,ground(.74,.31)-.003,.31,.3,1,()=>{
    for (let k=0;k<4;k++) block(0,-.02+k*.006,0,.07-k*.011,.026,.07-k*.011,0xe9e4d8)
    if (kept) { drum(0,.024,0,.0115,.0082,.215,0xf4f1e8,STONE,16); drum(0,.239,0,.0082,.0148,.008,0xf4f1e8,STONE,16); block(0,.247,0,.026,.004,.026,0xf4f1e8); tools.lathe(0,.2505,0,[[.004,0],[.0115,.0045],[.0145,.0125],[.0115,.0205],[.004,.025],[0,.026]],0xdcf2ff,LAMP,14) }
    else { drum(0,.024,0,.0115,.0112,.034,0xe4dfd2,STONE,14); for (let k=0;k<5;k++) at(.03+k*.021,.004-k*.004,.012+k*.007,.5+k*.14,1,()=>block(0,0,0,.0185,.0135,.0185,0xe0dacb,STONE,.86)) }
  })
  const level=(x,z)=>Math.max(0,ground(x,z))
  ribbon(road,.021,0xd3bd92,ROCK,level,.003); ribbon(cross,.017,0xd3bd92,ROCK,level,.003)
  // Beyond the wall: palm groves, tilled plots, and dry scrub on the hills.
  for (let k=0;k<3200;k++) {
    const x=(rand()-.5)*3.1, z=-1.55+rand()*2.1, d=inland(x,z), y=ground(x,z)
    if (d<.03 || Math.hypot(x,z)>1.45 || town(x,z)<1.06 || y<.01 || y>.34 || near(road,x,z)<.025 || Math.hypot(x-cape[0],z-cape[1])<.17) continue
    const grove=noise(x*3.4+2,z*3.4)
    if (grove>.22 && y<.13) palm(x,y,z,.034+.02*rand())
    else if (rand()<.16) broadleaf(x,y-.004,z,.016+.014*rand(),[0x7d7b48,0x6e7143,0x8c8455][k%3])
  }
}

// Annuminas. One unit is about 700 metres. Elendil's city stands on the southern
// shore of Lake Evendim, where the Baranduin begins. Its front looks north over
// the water. By the end of the Third Age it has long been empty.
export function annuminas(kit,age) {
  const tools=shapes(kit), {detail,at,face,block,drum,conifer,broadleaf,ribbon,land,curtain}=tools
  const rand=dice(3320), fallen=age==='third'
  const pale=0xc9c8c0, coping=0xdfded7, slate=0x5b6d7e, dusk=0x39424a, paving=0xaeaba0, lamp=0xffd28c
  const {house,spire,hall}=builders(tools,rand,{walls:[0xcfcdc4,0xc2c0b6,0xdad8d0,0xb5b3a8],roofs:[0x566878,0x64757f,0x4d5f70,0x707a7e],
    trim:coping,dusk,lamp,leading:slate,steep:.68,domed:.06,flat:.08})
  const {rubble,shell,stump}=ruins(tools,rand,[0xadaba0,0x9d9b90,0xbbb9af,0x918f84])
  const X=-.3
  // The lake reaches further south than on the map, right up to the quays.
  const middle=z=>table([[.2,X],[.7,-.33],[1.2,-.42],[1.7,-.49]],z), width=z=>table([[.2,.66],[.8,.62],[1.2,.52],[1.7,.56]],z)
  const shore=x=>.3+.3*((x-X)/.62)**2
  const away=(x,z)=>Math.max(shore(x)-z,Math.abs(x-middle(z))-width(z))
  const river=curve([[.2,.86],[.24,.66],[.36,.46],[.5,.22],[.55,.02],[.55,-.4],[.57,-.7],[.65,-1.0],[.8,-1.2],[.84,-1.4],[.8,-1.66]],.04)
  const town=(x,z)=>Math.hypot((x-X)/.68,(z-.32)/.86), heights=[[-1.25,-.1,.26,.7],[-.95,-1.05,.3,.75],[-1.35,.75,.2,.55],[1.15,.35,.22,.65],[1.15,-.65,.24,.6],[-.05,-1.4,.2,.6],[.75,1.15,.15,.5]]
  const ground=(x,z)=>{
    const d=away(x,z), r=Math.hypot(x,z), rough=ridges(x*2.6,z*2.6,detail?3:2)
    const mass=summit(heights,x+.08*noise(x*2.5,z*2.5),z+.08*noise(z*2.5+5,x*2.5))
    let h=.018+.03*smoothstep(d,.03,.5)+.01*noise(x*3,z*3)+(mass*.75+rough*(.004+.1*mass))*(1-smoothstep(r,1.0,1.5))
    // Broad steps climb from the quays to the king's terrace.
    const steps=.026+.032*smoothstep(d,.15,.157)+.032*smoothstep(d,.3,.307)+.036*smoothstep(d,.45,.457)
    h=lerp(h,steps,1-smoothstep(town(x,z),.93,1.06))
    h=lerp(h,Math.min(h,.004),1-smoothstep(near(river,x,z),.02,.05))
    h=lerp(h,.003,smoothstep(r,1.15,1.5))
    return lerp(-.03,h,town(x,z)<1?smoothstep(d,-.012,-.004):smoothstep(d,-.03,.03))-.1*smoothstep(r,1.52,1.85)
  }
  if (!detail) {
    drum(0,-.03,.42,.6,.56,.05,0x3f7786,0,22,false)
    for (const [k,z,w] of [[0,.0,1.5],[1,-.22,1.2],[2,-.42,.9]]) block(0,-.02,z-.2,w,.1+k*.075,.5,k%2?coping:pale)
    for (const s of [-1,1]) fallen ? at(s*.42,.24,-.5,.4*s,5,()=>shell(.05,.05,.05)) : spire(s*.4,.2,-.42,.07,.62)
    fallen ? at(0,.23,-.56,0,4.4,()=>{ stump(.03,.11) }) : at(0,.23,-.52,0,5.6,()=>hall(.056,.08,.032,{crown:.021}))
    for (let k=0;k<8;k++) at((k-3.5)*.18,k%2?.08:.155,k%2?-.02:-.26,0,6,()=>fallen ? shell(.024,.02,.024) : house(.024,.018,.017))
    if (fallen) for (let k=0;k<6;k++) broadleaf(-.6+k*.24,.08+.04*(k%2),-.1-.2*(k%3),.24,0x5a7040)
    return
  }
  land([-1.8,1.8,-1.8,1.8],176,176,ground,(x,y,z)=>{ const paved=1-smoothstep(town(x,z)+.04*noise(x*6,z*6),.9,1.0); return [1.05-.03*paved,paved>.05?-4:-1.5+2*smoothstep(y,.2,.34),paved*(fallen?.5+.4*noise(x*8,z*8):.94)] },-.1)
  // The lake deepens to the colour of the map and dips under its surface.
  const row=k=>{ const z=.22+k*.09, w=width(z)+.02-.15*smoothstep(z,1.1,1.6), y=lerp(.012,.002,smoothstep(z,.7,1.7)); return [[middle(z)-w,y,z],[middle(z)+w,y,z]] }
  for (let k=0;k<20;k++) {
    const [p,q]=row(k), [r,s]=row(k+1)
    face([p,r,s,p,s,q],[0x25606f,0x235d6d,0x215a6a,0x1f5767][Math.floor(k/5)],WATER,Array(6).fill([0,1,0]))
  }
  ribbon(river,t=>.055+.01*t,0x2a5560,WATER,(x,z)=>lerp(.004,.011,smoothstep(z,.3,.8)),.002,true)

  // Quays and terrace walls run the length of the city, with stairs between.
  const reach=.56, arc=(d,n)=>Array.from({length:n+1},(_,k)=>{ const x=X+lerp(-reach,reach,k/n), s=.6*(x-X)/.62**2; const l=Math.hypot(1,s); return [x+d*s/l,shore(x)-d/l] })
  for (const [i,[d,low,high]] of [[.004,-.045,.026],[.153,.026,.058],[.303,.058,.09],[.453,.09,.126]].entries()) {
    const path=arc(d,54)
    for (let k=1;k<path.length;k++) {
      const [ax,az]=path[k-1], [bx,bz]=path[k], x=(ax+bx)/2, z=(az+bz)/2, n=Math.hypot(bx-ax,bz-az)
      if (town(x,z)>.98 || Math.abs(x-X)<.034 && i || fallen && noise(k*.4+i*9,3)>.3) continue
      at(x,0,z,Math.atan2(bx-ax,bz-az)-tau/4,1,()=>{
        block(0,low-.012,0,n*1.05,high-low+.012,.0085,pale); block(0,high,0,n*1.05,.0022,.0105,coping); if (i) block(0,high+.0022,.002,n*1.05,.0055,.0028,coping)
        else if (k%4===0 && !fallen) { drum(0,.028,-.004,.0011,.0009,.0165,0x55606a,METAL,5); drum(0,.0445,-.004,.0024,.0018,.004,lamp,LAMP,6,false) }
        if (i && k%9===4) for (let j=0;j<8;j++) block(0,low-.01,.0052+j*.003,n*.7,.01+(high-low)*(1-j/8),.0032,coping)
      })
    }
  }
  // The King's Stair rises from the water to the great hall on its terrace.
  for (let k=0;k<44;k++) { const t=k/43, z=lerp(.292,-.175,t); at(X,0,z,0,1,()=>block(0,-.02,0,.05,.02+Math.max(ground(X,z)-.0,lerp(.022,.127,t)),.0115,k%2?coping:pale)) }
  for (const s of [-1,1]) for (let k=0;k<9;k++) { const z=.27-k*.054, y=Math.max(ground(X,z),lerp(.026,.127,k/8.2)); if (fallen && rand()<.6) at(X+s*.031,y-.004,z,rand()*3,1,()=>stump(.0032,.014)); else { block(X+s*.031,y-.02,z,.0085,.03,.0085,coping); drum(X+s*.031,y+.01,z,.0024,.0019,.017,coping,STONE,7); if (!fallen) drum(X+s*.031,y+.027,z,.0034,.0008,.0062,0xc3a45a,METAL,7) } }
  at(X,.126,-.245,0,1,()=>{
    // The hall of Elendil, with a domed chamber and the tower of the Stone.
    block(0,-.03,-.005,.25,.034,.17,paving)
    if (fallen) {
      stump(.034,.075); rubble(.07,26)
      for (const s of [-1,1]) for (let k=0;k<7;k++) if (rand()<.75) at(s*.036,.004,.062-k*.0185,0,1,()=>stump(.0042,.02+.022*rand()))
      at(.085,.003,-.02,.1,1,()=>shell(.05,.07,.045)); at(-.085,.003,-.02,-.1,1,()=>shell(.05,.07,.04)); at(-.05,.003,-.066,0,1,()=>stump(.0165,.13))
      return
    }
    at(0,.003,0,0,1,()=>hall(.078,.118,.04,{crown:.03,rise:.026}))
    for (const s of [-1,1]) { at(s*.085,.003,-.01,0,1,()=>hall(.038,.09,.028,{rise:.02})); spire(s*.052,.003,.058,.0088,.13) }
    spire(-.05,.003,-.066,.0165,.235,{sides:14}); tools.lathe(-.05,.003+.235*.94+.0165*2.95,-.066,[[.0008,0],[.0034,.0034],[.0008,.0068],[0,.0075]],0xf4f8ff,LAMP,8)
  })
  for (const s of [-1,1]) for (const [d,w] of [[.075,.036],[.225,.042]]) { const x=X+s*.26, z=shore(x)-d; at(x,ground(x,z),z,-s*.35,1,()=>{ block(0,-.012,0,.095,.0135,.09,paving); fallen ? shell(w,.052,.036) : hall(w,.054,.024,{crown:d<.1?.0135:0}) }) }

  const skip=(x,z)=>Math.abs(x-X)<.045 || [-1,1].some(s=>[.075,.225].some(d=>Math.hypot(x-X-s*.26,z-shore(X+s*.26)+d)<.066)) || Math.hypot(x-X,z+.245)<.16
  for (const d of [.045,.077,.108,.198,.23,.262,.347,.38,.413,.5,.533,.566]) for (let k=0;k<46;k++) {
    const x0=X+lerp(-.64,.64,(k+.5)/46), slope=.6*(x0-X)/.62**2, l=Math.hypot(1,slope), x=x0+d*slope/l, z=shore(x0)-d/l, t=rand()
    if (town(x,z)>.9 || skip(x,z) || k%8===3) continue
    at(x,ground(x,z),z,Math.atan(-slope)+(rand()<.3?tau/4:0),1,()=>{
      if (fallen) { if (t<.52) shell(.022+.006*rand(),.019,.021+.012*rand()); else if (t<.6) stump(.0068,.04+.03*rand()); else if (t<.78) rubble(.013,5); else broadleaf(0,-.002,0,.028+.022*rand(),[0x5d7440,0x4f6637,0x6d8349][k%3]); return }
      if (t<.09) broadleaf(0,-.002,0,.026+.012*rand(),0x67803f); else if (t<.16) spire(0,0,0,.0068,.066+.03*rand(),{sides:9}); else house(.021+.007*rand(),.0175+.004*rand(),.014+.012*rand())
    })
  }
  // The landward wall and its southern gate.
  const ring=Array.from({length:61},(_,k)=>{ const a=lerp(Math.PI*.6,Math.PI*1.4,k/60); return [X+Math.sin(a)*.68*.985,.32+Math.cos(a)*.86*.985] })
  curtain(ring,{foot:ground,crest:(x,z)=>ground(x,z)+.036-(fallen?.022*Math.max(0,noise(x*14,z*14)):0),thick:.0125,tone:pale,lip:coping,merlon:.0125,outer:-1,skip:(x,z)=>Math.abs(x-X)<.022 || fallen&&noise(x*5+3,z*5)>-.02})
  for (let k=0;k<ring.length;k+=6) { const [x,z]=ring[k]; if (Math.abs(x-X)<.02) continue; at(x,ground(x,z),z,0,1,()=>fallen ? stump(.0145,.055) : spire(0,-.01,0,.0135,.088,{sides:9})) }
  // Jetties with small lake boats, and an old road going south.
  for (const x0 of [-.68,-.5,-.1,.08]) {
    const z=shore(x0); if (fallen) { for (let j=0;j<6;j++) for (const s of [-1,1]) if (rand()<.6) drum(x0+s*.0045,-.03,z+.012+j*.015,.0014,.001,.036+.018*rand(),0x5c5145,TIMBER,5,false); continue }
    block(x0,.0145,z+.045,.0115,.0036,.095,0x8f8069,TIMBER); for (let j=0;j<5;j++) for (const s of [-1,1]) drum(x0+s*.0045,-.03,z+.012+j*.019,.0014,.0012,.046,0x6b5a45,TIMBER,5,false)
    for (const s of [-1,1]) at(x0+s*.015,.005,z+.055,0,1,()=>{ block(0,-.002,0,.0062,.0062,.024,0x8c7453,TIMBER,1.15); for (const e of [-1,1]) face([[-.0031,.004,e*.012],[.0031,.004,e*.012],[0,.0058,e*.019]].sort((a,b)=>e*(a[0]-b[0])),0x8c7453,TIMBER); if (s>0) { drum(0,.003,0,.0007,.0005,.03,0x6b5a45,TIMBER,4,false); for (const f of [1,-1]) face(f>0?[[.0004,.007,-.011],[.0004,.007,.001],[.0004,.031,0]]:[[-.0004,.031,0],[-.0004,.007,.001],[-.0004,.007,-.011]],0xe6e1d3,JET) } })
  }
  const level=(x,z)=>Math.max(0,ground(x,z)), road=curve([[X,-.5],[-.28,-.72],[-.2,-.95],[-.22,-1.2],[-.16,-1.6]],.03)
  ribbon(road,.017,0xa39d8d,STONE,level,.003)
  for (let k=0;k<6200;k++) {
    const x=(rand()-.5)*3, z=(rand()-.5)*3, r=Math.hypot(x,z), y=ground(x,z)
    if (r>1.46 || away(x,z)<.04 || town(x,z)<1.04 || near(river,x,z)<.055 || near(road,x,z)<.028 || y<.008) continue
    if (noise(x*3.2+4,z*3.2)<.12-.5*y+.5*smoothstep(r,1.15,1.46)) continue
    if (rand()<(y>.1?.55:.2)) conifer(x,y-.004,z,.036+.024*rand(),[0x33492d,0x2c4030,0x3c5433][k%3]); else broadleaf(x,y-.003,z,.034+.02*rand(),[0x5d7440,0x6d8349,0x4f6637][k%3])
  }
}

// Valmar. One unit is about a mile. The city of the Valar stands in the plain
// west of the Pelori, full of bells. Outside its western gate are the Ring of
// Doom and the green mound of Ezellohar, where the Two Trees grew.
export function valmar(kit,age) {
  const tools=shapes(kit), {detail,at,face,block,drum,lathe,pane,crown,conifer,broadleaf,ribbon,land,curtain}=tools
  const rand=dice(1495), lit=age==='trees'
  const white=0xf0ece2, coping=0xe6dcc4, gold=0xd9ab49, silver=0xc3ccd2, dusk=0x5b5a58, lamp=0xffdf9c, paving=0xd6cdb8
  const {house,spire,hall,dome}=builders(tools,rand,{walls:[0xf0ece2,0xe8e2d4,0xf5f2ea,0xe9ddc6],roofs:[0xc79b46,0xb8c1c6,0xd0a552,0xa9b7b9,0xbd9a5a],
    trim:coping,dusk,lamp,leading:gold,steep:.6,domed:.24,flat:.05,lit:.12})
  const C=-.16, R=.68, mound=[-.74,.68], doom=[.62,.92]
  const heights=[[-.9,-1.35,.42,.75],[-.1,-1.62,.6,.75],[.75,-1.45,.4,.7],[-1.5,-.75,.22,.5],[1.4,-.85,.2,.5]]
  const ground=(x,z)=>{
    const r=Math.hypot(x,z), c=Math.hypot(x,z-C), rough=ridges(x*3,z*3,detail?4:2)
    const mass=summit(heights,x+.06*noise(x*3,z*3),z+.06*noise(z*3+5,x*3))
    let h=.02+.01*noise(x*2.6,z*2.6)*smoothstep(c,.7,.85)+(mass+rough*.22*mass)*(1-smoothstep(r,1.25,1.62))+.05*(1-smoothstep(c,.12,.62))
    h+=.085*(1-smoothstep(Math.hypot(x-mound[0],z-mound[1]),.05,.24))
    return lerp(h,.003,smoothstep(r,1.15,1.5))-.1*smoothstep(r,1.52,1.85)
  }
  // A bell-tower, open at the top so the bell can be seen.
  function belfry(r,h,cap=gold,flare=1.22) {
    drum(0,-.02,0,r*1.15,r,h*.7+.02,white,STONE,detail?10:6); drum(0,h*.7,0,r,r*flare,h*.03,coping,STONE,detail?10:6)
    for (let k=0;k<4;k++) at(0,h*.73,0,(k+.5)*tau/4,1,()=>block(0,0,r*.86,r*.36,h*.17,r*.36,white))
    lathe(0,h*.75,0,[[r*.62,0],[r*.44,h*.03],[r*.34,h*.075],[r*.16,h*.105],[0,h*.11]],0xe0b254,METAL,detail?10:6)
    drum(0,h*.9,0,r*flare,r*flare,h*.02,coping,STONE,detail?10:6); dome(0,h*.92,0,r*1.02,cap)
    if (detail) for (let k=0;k<4;k++) at(0,0,0,k*tau/4,1,()=>{ for (const t of [.2,.42]) pane(0,h*t,r*(1.13-.2*t)+.0005,r*.42,h*.1,dusk,0,true) })
  }
  // The Two Trees. After Melkor and Ungoliant came they stood dark and dead.
  function tree(x,z,h,first) {
    const y=ground(x,z)-.006, bark=lit?(first?0xb9c3c8:0xa8853f):0x4b4641, wood=(p,q,r,s)=>{ const n=5, d=q.map((v,i)=>v-p[i]), l=Math.hypot(...d), u=Math.abs(d[1])>l*.9?[1,0,0]:[0,1,0]
      const a=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]], m=Math.hypot(...a), e=a.map(v=>v/m), f=[(d[1]*e[2]-d[2]*e[1])/l,(d[2]*e[0]-d[0]*e[2])/l,(d[0]*e[1]-d[1]*e[0])/l]
      const rim=(c,R0,k)=>{ const t=k*tau/n; return c.map((v,i)=>v+(e[i]*Math.cos(t)+f[i]*Math.sin(t))*R0) }
      for (let k=0;k<n;k++) { const A=rim(p,r,k), B=rim(p,r,k+1), D=rim(q,s,k), E=rim(q,s,k+1); face([A,B,E,A,E,D],bark,TIMBER) } }
    const lean=.02*(first?-1:1)
    drum(x,y-.01,z,h*.085,h*.05,h*.12,bark,TIMBER,detail?12:7); wood([x,y+h*.1,z],[x+lean,y+h*.42,z],h*.05,h*.036); wood([x+lean,y+h*.41,z],[x,y+h*.78,z],h*.036,h*.012)
    for (let k=0;k<6;k++) { const a=k*tau/6; wood([x+Math.sin(a)*h*.05,y+h*.05,z+Math.cos(a)*h*.05],[x+Math.sin(a)*h*.17,y-.012,z+Math.cos(a)*h*.17],h*.022,h*.006) }
    const n=detail?26:9
    for (let k=0;k<n;k++) {
      const t=(k+.5)/n, a=k*2.4+(first?0:1), reach=h*(.34*Math.sin(Math.PI*(.18+.72*t))+.03), root=h*(.3+.42*t), tip=[x+Math.sin(a)*reach,y+root+h*(.12+.08*Math.sin(k*3)),z+Math.cos(a)*reach]
      wood([x+lean*(1-Math.abs(t-.3)),y+root,z],tip,h*.014*(1.2-t),h*.004)
      if (!lit) { for (let j=0;j<3;j++) { const b=a+(j-1)*.8; wood(tip,[tip[0]+Math.sin(b)*h*.08,tip[1]+h*(.02+.05*j),tip[2]+Math.cos(b)*h*.08],h*.004,h*.0012) } continue }
      const leaf=first ? [0x53705f,0x8fa8a6,0xb9cbd0,0x3f5b4c] : [0xa9b24a,0xd9b13f,0xe6bf4e,0x8ea246]
      for (let j=0;j<(detail?5:2);j++) {
        const u=tip[0]+(rand()-.5)*h*.15, v=tip[1]+(rand()-.35)*h*.09, w=tip[2]+(rand()-.5)*h*.15
        crown(u,v,w,h*(detail?.062+.022*rand():.14),h*(detail?.045+.014*rand():.11),leaf[Math.floor(rand()*4)],detail&&j<2)
      }
      // Blossoms: showers of silver, and clusters like horns of gold.
      if (detail) for (let j=0;j<9;j++) { const u=tip[0]+(rand()-.5)*h*.25, w=tip[2]+(rand()-.5)*h*.25, v=tip[1]+(rand()-.55)*h*.12; drum(u,v-.007,w,.0008,.0024,.0075,first?0xe9f4ff:0xffd25c,LAMP,4,false) }
    }
  }
  function grove() {
    tree(mound[0]-.13,mound[1]+.02,detail?.56:.95,true); tree(mound[0]+.13,mound[1]-.01,detail?.54:.9,false)
  }
  if (!detail) {
    drum(0,-.03,0,.72,.68,.09,0xcdbf98,0,20,false); drum(0,.05,-.05,.46,.44,.12,white,STONE,14); drum(0,.17,-.05,.3,.29,.26,white,STONE,14); drum(0,.43,-.05,.31,.31,.03,coping,STONE,14); dome(0,.46,-.05,.27,gold,14)
    for (let k=0;k<6;k++) { const a=k*tau/6+tau/12; at(Math.sin(a)*.45,.06,-.05+Math.cos(a)*.45,a,1,()=>belfry(.062,.62,k%2?silver:gold)) }
    if (lit) { at(0,0,0,0,1,()=>{ tree(-.72,.5,.95,true); tree(.72,.5,.9,false) }) }
    return
  }
  land([-1.8,1.8,-1.8,1.8],176,176,ground,(x,y,z)=>{
    const c=Math.hypot(x,z-C), paved=1-smoothstep(c,R-.03,R+.01), glow=lit?1-smoothstep(Math.hypot(x-mound[0],z-mound[1]),.05,.7):0
    return [1.05+.2*glow,paved>.05?-4:-2+2.9*smoothstep(y,.14,.32)-3*glow,paved*.9+(1-paved)*.7*(1-smoothstep(Math.hypot(x-doom[0],z-doom[1]),.17,.2))]
  },-.2)
  grove()
  // The Ring of Doom: fourteen thrones in a circle, open to the sky.
  at(doom[0],ground(...doom),doom[1],0,1,()=>{
    drum(0,-.02,0,.19,.185,.0245,paving,STONE,36); drum(0,.0045,0,.1,.1,.0025,white,STONE,30); drum(0,.007,0,.03,.03,.0008,gold,METAL,20)
    for (let k=0;k<14;k++) at(0,.0045,0,k*tau/14+tau/28,1,()=>{
      block(0,0,.152,.034,.005,.032,coping); block(0,.005,.153,.021,.0085,.018,white); block(0,.005,.1635,.023,.05,.0055,white,STONE,.72); for (const s of [-1,1]) block(s*.0105,.005,.154,.0036,.0145,.018,white)
      drum(0,.055,.1635,.0036,0,.011,k%2?silver:gold,METAL,6,false)
    })
  })
  // The white wall with its golden gates.
  const wall=Array.from({length:97},(_,k)=>{ const a=k*tau/96; return [Math.sin(a)*R,C+Math.cos(a)*R] }), gates=[0,24,48,72]
  curtain(wall,{foot:()=>.018,crest:()=>.062,thick:.0125,tone:white,lip:coping,merlon:.0145,skip:(x,z)=>gates.some(g=>Math.hypot(x-wall[g][0],z-wall[g][1])<.034)})
  for (let k=0;k<96;k+=6) { if (gates.includes(k)) continue; const [x,z]=wall[k]; at(x,.02,z,k*tau/96,1,()=>belfry(.0125,.115,k%12?gold:silver)) }
  for (const g of gates) at(wall[g][0],.02,wall[g][1],g*tau/96,1,()=>{
    for (const s of [-1,1]) spire(s*.031,-.01,0,.0135,.15,{cap:'dome'}); block(0,.05,0,.05,.024,.0135,white); block(0,.074,0,.053,.0032,.0165,coping)
    for (const s of [-1,1]) { pane(s*.0085,-.004,.0045,.0165,.054,gold,METAL); at(s*.0085,-.004,-.0045,Math.PI,1,()=>pane(0,0,0,.0165,.054,gold,METAL)) }
    for (let k=0;k<5;k++) block(0,-.02,.012+k*.005,.045,.018-.0034*k,.0055,paving)
  })
  // Seven great houses of the Valar stand round the square of the bells.
  at(0,ground(0,C),C,0,1,()=>{ drum(0,-.012,0,.13,.128,.0145,paving,STONE,30); belfry(.021,.36,gold,1.04); for (let k=0;k<8;k++) at(0,.0025,0,k*tau/8,1,()=>{ drum(0,0,.088,.0085,.0085,.0036,white,STONE,10); drum(0,.0036,.088,.007,.007,.0005,0x7fb6c4,WATER,10); drum(0,.003,.088,.0009,.0003,.0125,0xeef7fb,FALL,4) }) })
  for (let k=0;k<7;k++) { const a=k*tau/7+tau/14, d=.255, x=Math.sin(a)*d, z=C+Math.cos(a)*d; at(x,ground(x,z),z,a+Math.PI,1,()=>{
    block(0,-.02,0,.115,.022,.13,paving); at(0,.002,0,0,1,()=>hall(.062,.094,.036,{crown:.0275,rise:.018,roof:k%2?silver:gold})); dome(0,.002+.036+.0225,0,.0282,k%2?silver:gold); for (const s of [-1,1]) at(s*.047,.002,.04,0,1,()=>belfry(.0095,.105,k%2?gold:silver)) }) }
  for (const [i,d] of [.115+.03,.375,.41,.462,.497,.55,.585,.625].entries()) { if (!i) continue; const n=Math.round(tau*d/.0385); for (let k=0;k<n;k++) {
    const a=(k+.5+.3*(i%2))*tau/n, x=Math.sin(a)*d, z=C+Math.cos(a)*d, t=rand()
    if (Math.min(Math.abs(Math.sin(a)*d),Math.abs(Math.cos(a)*d))<.024) continue
    at(x,ground(x,z),z,a+(i%2?0:Math.PI),1,()=>{ if (t<.13) broadleaf(0,-.002,0,.028+.014*rand(),[0x86a048,0x9cae52,0x748f44][k%3]); else if (t<.23) belfry(.0068,.07+.03*rand(),rand()<.5?silver:gold); else house(.024+.007*rand(),.019+.004*rand(),.015+.012*rand()) })
  } }
  const level=(x,z)=>Math.max(0,ground(x,z))
  for (const a of [0,1,2,3]) { const s=Math.sin(a*tau/4), c=Math.cos(a*tau/4); ribbon(curve([[s*.135,C+c*.135],[s*.4,C+c*.4],[s*.69,C+c*.69]],.04),.023,0xdcd3be,STONE,level,.0025) }
  const west=curve([[0,.53],[.0,.72],[.02,.95],[-.02,1.2],[.04,1.55]],.03)
  ribbon(west,.024,0xd8cfb8,STONE,level,.003)
  ribbon(curve([[.0,.7],[.16,.78],[.32,.85],[.44,.88]],.03),.016,0xd8cfb8,STONE,level,.003); ribbon(curve([[0,.66],[-.2,.72],[-.42,.74],[-.55,.71]],.03),.016,0xd8cfb8,STONE,level,.003)
  // Meadows and orchards of the Blessed Realm.
  for (let k=0;k<6400;k++) {
    const x=(rand()-.5)*3, z=(rand()-.5)*3, r=Math.hypot(x,z), y=ground(x,z), g=Math.hypot(x-mound[0],z-mound[1])
    if (r>1.46 || Math.hypot(x,z-C)<R+.04 || g<.35 || Math.hypot(x-doom[0],z-doom[1])<.23 || near(west,x,z)<.03 || y>.34 || y<.004 || Math.abs(z-.76)<.06&&x>-.6&&x<.5) continue
    if (noise(x*3.2+1,z*3.2)<.05+.6*smoothstep(r,1.15,1.46)) continue
    if (y>.12 && rand()<.6) conifer(x,y-.004,z,.036+.022*rand(),[0x375236,0x43603c,0x2f4a35][k%3]); else broadleaf(x,y-.003,z,.034+.022*rand(),[0x7d9a46,0x93a94e,0x6b8a40,0xb0a94e][k%4])
  }
}

// Eregion. One unit is about 600 metres. Ost-in-Edhil, the city of the Elven
// smiths, looks west from its hill among the hollies. The House of the Mirdain
// crowns the great stair, and the forges stand along the stream.
export function eregion(kit) {
  const tools=shapes(kit), {detail,at,face,block,drum,pane,conifer,broadleaf,ribbon,land,curtain}=tools
  const rand=dice(1590)
  const white=0xe2ded3, coping=0xefebe1, copper=0x5f9b92, dusk=0x3e4649, lamp=0xffd796, brass=0xc9a04e, ember=0xff8a3a, paving=0xbcb5a5
  const {house,spire,hall,dome}=builders(tools,rand,{walls:[0xe2ded3,0xd6d1c4,0xeae7de,0xcdc6b7],roofs:[0x5c8b86,0x6e9a92,0x52787c,0x7a8f8b],
    trim:coping,dusk,lamp,leading:copper,steep:.72,domed:.12,flat:.05,lit:.1})
  const top=.2, stream=curve([[.5,-1.7],[.42,-1.35],[.56,-1.0],[.78,-.7],[.87,-.32],[.8,.08],[.7,.42],[.4,.7],[.18,.82],[.0,.84],[-.22,.8],[-.46,.9],[-.68,1.04],[-.92,1.0],[-1.12,.94],[-1.32,1.06],[-1.5,1.2],[-1.74,1.2],[-1.95,1.12]],.04)
  const heights=[[-.6,-1.45,.36,.7],[.0,-1.7,.45,.65],[1.0,-1.35,.3,.6],[-1.4,-.8,.2,.55],[1.5,-.6,.14,.45]]
  const terraces=[.62,.46,.31,.175]
  const ground=(x,z)=>{
    const r=Math.hypot(x,z), mass=summit(heights,x+.07*noise(x*3,z*3),z+.07*noise(z*3+5,x*3)), rough=ridges(x*3,z*3,detail?4:2)
    let h=.024+.014*noise(x*2.8,z*2.8)+(mass+rough*(.02+.22*mass)*smoothstep(mass,0,.05))*(1-smoothstep(r,1.2,1.6))
    // Four terraces, each faced with stone.
    for (const [i,t] of terraces.entries()) h=lerp(h,.05+i*.05,1-smoothstep(r,t-.004,t+(i?.004:.1)))
    h=lerp(h,Math.min(h,.005),1-smoothstep(near(stream,x,z),.022,.06))
    return lerp(h,.003,smoothstep(r,1.15,1.5))-.1*smoothstep(r,1.52,1.85)
  }
  const mirdain=()=>{
    // The House of the Mirdain: a great rotunda, four forge-halls and a tower.
    const m=detail?28:12
    drum(0,-.02,0,.158,.155,.026,coping,STONE,m)
    for (let k=0;k<4;k++) at(0,.006,0,k*tau/4+tau/8,1,()=>at(0,0,.093,0,1,()=>{
      hall(.036,.07,.028,{rise:.022}); drum(.026,-.004,-.012,.0068,.0052,.072,white,STONE,detail?8:5); drum(.026,.066,-.012,.0052,.0072,.005,brass,METAL,detail?8:5); pane(0,.002,.0352,.013,.022,ember,LAMP,true)
    }))
    drum(0,.006,0,.074,.072,.006,paving,STONE,m); drum(0,.012,0,.06,.058,.056,white,STONE,m); drum(0,.068,0,.0665,.0665,.0055,coping,STONE,m); drum(0,.0735,0,.054,.0535,.022,white,STONE,m)
    dome(0,.0955,0,.0535,copper,m); drum(0,.0955+.053,0,.0125,.0115,.013,coping,STONE,10); drum(0,.0955+.055,0,.0118,.0118,.0085,lamp,LAMP,8,false); drum(0,.1615,0,.0135,0,.036,brass,METAL,10)
    if (detail) for (let k=0;k<20;k++) at(0,0,0,k*tau/20,1,()=>{
      drum(0,.012,.0665,.0026,.0021,.0555,coping,STONE,7); pane(0,.016,.0597,.0075,.04,k%2?dusk:lamp,k%2?0:LAMP,true); pane(0,.078,.0541,.0055,.0135,lamp,LAMP,true)
      // Gilded ribs on the dome.
      for (let j=0;j<5;j++) { const a=j*tau/24, b=(j+1)*tau/24, y=t=>.0955+.0535*1.04*Math.sin(t), d=t=>.0535*1.012*Math.cos(t)**.82+.0004; if (k%2) face([[-.0011,y(a),d(a)],[.0011,y(a),d(a)],[.0009,y(b),d(b)],[-.0011,y(a),d(a)],[.0009,y(b),d(b)],[-.0009,y(b),d(b)]],brass,METAL) }
    })
  }
  // A smithy: a low hall with a glowing door and a chimney.
  const smithy=()=>{ block(0,-.015,0,.036,.032,.026,white); tools.pitch(0,.017,0,.031,.014,.041,0x52787c,TILE,{hip:.008}); block(.012,-.01,-.008,.0075,.058,.0075,paving,STONE,.8); drum(.012,.048,-.008,.0042,.0048,.004,brass,METAL,6); pane(-.004,-.002,.0136,.0125,.0145,ember,LAMP,true) }
  if (!detail) {
    for (const [r,h] of [[.74,.0],[.55,.09],[.38,.18]]) drum(0,h-.05,0,r*1.03,r,.14,h?coping:0x7f8a56,h?STONE:0,18,false)
    at(0,.27,0,0,3.1,mirdain); for (let k=0;k<7;k++) { const a=k*tau/7+.45; at(Math.sin(a)*.6,.08,Math.cos(a)*.6,a,1,()=>k%2?at(0,0,0,0,6,()=>house(.026,.02,.02)):spire(0,0,0,.045,.46)) }
    for (let k=0;k<5;k++) block(0,.0,.72-k*.07,.17,.06+k*.05,.075,coping)
    return
  }
  land([-1.85,1.85,-1.85,1.85],180,180,ground,(x,y,z)=>{ const r=Math.hypot(x,z), paved=1-smoothstep(r,.6,.64); return [1.04,paved>.05?-4:-2+2.8*smoothstep(y,.12,.3),paved*.75] },-.2)
  ribbon(stream,t=>.044+.012*t,0x2f5f68,WATER,(x,z)=>Math.max(.003,ground(x,z)),.003,true)
  for (const [i,t] of terraces.entries()) curtain(Array.from({length:Math.round(t*130)+1},(_,k)=>{ const a=k*tau/Math.round(t*130); return [Math.sin(a)*t,Math.cos(a)*t] }),
    {foot:()=>i?.05*i-.01:.0,crest:()=>.05+i*.05+(i?.009:.03),thick:.0095,tone:white,lip:coping,merlon:i?.03:.0135,skip:(x,z)=>z>0&&Math.abs(x)<.032||!i&&z<0&&Math.abs(x)<.024})
  // The great stair climbs from the western gate, terrace by terrace.
  for (let k=0;k<52;k++) { const z=lerp(.7,.165,k/51); block(0,-.02,z,.056,.02+lerp(.022,top+.002,k/51),.0118,k%2?coping:white) }
  for (let k=0;k<11;k++) for (const s of [-1,1]) { const z=lerp(.68,.18,k/10), y=lerp(.03,top,k/10); block(s*.0325,y-.045,z,.0095,.06,.0095,coping); if (k%2) { drum(s*.0325,y+.015,z,.0016,.0012,.017,brass,METAL,6); drum(s*.0325,y+.032,z,.0034,.0028,.0055,lamp,LAMP,7,false) } else drum(s*.0325,y+.015,z,.0042,.0005,.011,brass,METAL,8) }
  at(0,top,0,0,1,mirdain)
  at(-.0,top,-.105,0,1,()=>spire(0,.004,-.022,.0145,.25,{sides:14}))
  for (const s of [-1,1]) { spire(s*.034,.03,.635,.0145,.14); spire(s*.26,.1,.19,.0115,.16,{cap:'dome'}); at(s*.375,.1,-.12,s*tau/4+Math.PI,1,()=>{ block(0,-.012,0,.08,.0135,.09,paving); hall(.044,.06,.027,{crown:.0145}) }) }
  for (const [i,d] of [.215,.252,.287,.35,.387,.43,.5,.54,.582].entries()) { const n=Math.round(tau*d/.0375), y=d<.3?.15:d<.45?.1:.05; for (let k=0;k<n;k++) {
    const a=(k+.5+.35*(i%2))*tau/n, x=Math.sin(a)*d, z=Math.cos(a)*d, t=rand()
    if (z>0&&Math.abs(x)<.048 || [-1,1].some(s=>Math.hypot(x-s*.375,z+.12)<.064||Math.hypot(x-s*.26,z-.19)<.026) || k%9===4) continue
    at(x,y,z,a+(rand()<.75?0:tau/4),1,()=>{ if (t<.2) broadleaf(0,-.002,0,.027+.014*rand(),[0x2f5a3a,0x3a6844,0x7f9a50][k%3]); else if (t<.27) spire(0,0,0,.0066,.066+.03*rand(),{sides:9,cap:rand()<.4?'dome':'cone'}); else house(.022+.007*rand(),.018+.004*rand(),.0145+.012*rand()) })
  } }
  // Forges and water-wheels along the stream, and the bridge before the gate.
  for (let k=6;k<stream.length-34;k+=3) {
    const [ax,az]=stream[k-1], [bx,bz]=stream[k+1], n=Math.hypot(bx-ax,bz-az), s=k%2?1:-1, x=stream[k][0]+s*(bz-az)/n*.066, z=stream[k][1]-s*(bx-ax)/n*.066
    if (Math.hypot(x,z)<.69 || Math.abs(x)<.06&&z>.7 || Math.hypot(x,z)>1.3 || ground(x,z)>.12) continue
    at(x,ground(x,z),z,Math.atan2(bx-ax,bz-az)+s*tau/4+Math.PI,1,()=>{ smithy(); if (k%4<2) at(0,.006,.0245,0,1,()=>{ for (let j=0;j<10;j++) { const a=j*tau/10; block(Math.sin(a)*.0115,Math.cos(a)*.0115,0,.0042,.0042,.0055,0x6f5a40,TIMBER) } }) })
  }
  at(0,0,.84,0,1,()=>{ for (let k=0;k<13;k++) { const t=(k+.5)/13*2-1, y=.014+.016*(1-t*t); block(0,y,t*.062,.034,.0062,.0105,coping); if (Math.abs(t)>.62) block(0,-.02,t*.062,.032,y+.02,.0105,white); for (const s of [-1,1]) block(s*.0158,y+.006,t*.062,.0026,.0062,.0105,coping) } })
  const level=(x,z)=>Math.max(0,ground(x,z)), road=curve([[0,.905],[.02,1.05],[-.05,1.25],[.02,1.6]],.03), doors=curve([[0,-.63],[.05,-.8],[.14,-1.0],[.1,-1.25],[.22,-1.6]],.03)
  ribbon(road,.021,0xc3bba8,STONE,level,.003); ribbon(curve([[0,.69],[0,.74],[0,.78]],.02),.026,0xc3bba8,STONE,level,.004); ribbon(doors,.017,0xc3bba8,STONE,level,.003)
  // Hollies, for which the land was named, line the roads and fill the hills.
  for (const [path,from] of [[road,1],[doors,2]]) for (let k=from;k<path.length-3;k+=2) for (const s of [-1,1]) { const [x,z]=path[k]; if (Math.hypot(x,z)<1.42) broadleaf(x+s*.032,ground(x+s*.032,z)-.003,z,.05+.01*rand(),k%4<2?0x2a4f36:0x335c3e) }
  for (let k=0;k<6000;k++) {
    const x=(rand()-.5)*3, z=(rand()-.5)*3, r=Math.hypot(x,z), y=ground(x,z)
    if (r>1.46 || r<.7 || near(stream,x,z)<.1 || near(road,x,z)<.045 || near(doors,x,z)<.045 || y>.3 || y<.004) continue
    if (noise(x*3.1+7,z*3.1)<.02+.6*smoothstep(r,1.15,1.46)) continue
    if (y>.14&&rand()<.55) conifer(x,y-.004,z,.036+.02*rand(),[0x33492d,0x2c4030][k%2]); else broadleaf(x,y-.003,z,.034+.022*rand(),[0x2f5a3a,0x3a6844,0x5d7a40,0x28492f][k%4])
  }
}
