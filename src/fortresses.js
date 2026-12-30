import {STONE,TILE,METAL,LAMP,TIMBER,ROCK,LAND,WATER,JET,tau,clamp,lerp,smoothstep,
  dice,noise,ridges,summit,curve,near,polygon,table,blend,shapes} from './shapes.js'

// Four strongholds of the Third Age, at believable scale like the realms. Each
// front faces +Z. Their light versions double as symbols on the globe.
// Helm's Deep. One unit is about 160 metres. The Deep winds back under the
// three horns of Thrihyrne. The Hornburg stands on its rock by the left cliff
// and the Deeping Wall closes the rest of the gap.
export function helmsDeep(kit) {
  const {detail,at,quad,face,block,drum,pane,pitch,conifer,broadleaf,ribbon,land,curtain}=shapes(kit)
  const rand=dice(2758), oct=detail?5:3
  const granite=0xa8a193, coping=0xbcb4a5, dusk=0x2d3134, slate=0x5b6165, timber=0x5f4835, amber=0xffbf66
  const middle=z=>table([[-1.35,.0],[-1.05,.1],[-.75,.0],[-.45,.13],[-.15,.1],[.1,.1],[.6,.02],[1.4,.0]],z)
  const width=z=>table([[-1.3,.02],[-1.05,.085],[-.7,.1],[-.4,.17],[-.12,.34],[.04,.42],[.3,.66],[.65,1.05],[1.1,1.5]],z)
  const slope=z=>.03+.05*smoothstep(-z,-.6,.05)+.06*smoothstep(-z,.05,1.1)
  const horns=[[-.52,-1.42,1.3,.95],[.1,-1.72,1.5,1.0],[.74,-1.36,1.24,.95],[-1.02,-.72,.82,.85],[1.08,-.7,.8,.85],[-1.3,.0,.4,.7],[1.36,.02,.4,.7]]
  const stream=curve([[.05,-1.25],[.1,-1.05],[.02,-.75],[.13,-.45],[.11,-.18],[.12,.02],[.09,.12],[.14,.22],[.1,.36],[.04,.52],[.08,.72],[.05,.92],[.08,1.15],[.05,1.5]],.05)
  const rock=[-.215,.05], top=.128
  const ledge=(x,z)=>{
    const a=Math.atan2(x-rock[0],z-rock[1])
    return Math.hypot((x-rock[0])/.152,(z-rock[1])/.128)*(1+.05*Math.sin(3*a+1)+.035*Math.sin(5*a))
  }
  const dike=x=>.95-.1*x*x
  const ground=(x,z)=>{
    const rough=ridges(x*3.2,z*3.2,oct), fine=noise(x*13,z*13)
    const base=slope(z)+.004*fine
    const out=Math.abs(x-middle(z))-width(z)+.035*noise(z*7,x*2)+.018*noise(z*17,x*3)
    // Broad shoulders wall in the gorge, and the horns stand behind them.
    const bluff=.40*(1-smoothstep(Math.hypot(x/1.12,(z+.5)/.72),.62,1.12))
    const mass=Math.max(summit(horns,x+.07*noise(x*2.7,z*2.7),z+.07*noise(z*2.7+5,x*2.7)),bluff)
    let h=blend(mass+rough*(.03+.2*mass),base+Math.max(0,out)*(4.6+1.6*rough))
    const e=ledge(x,z)
    h=Math.max(h,lerp(top,base-.02,smoothstep(e,.93,1.24))+(e>.93?.02*rough:0))
    if (z>.05) {
      // The stream runs in a gully down to the breach in Helm's Dike.
      h-=.017*Math.exp(-((near(stream,x,z)/.026)**2))
      const gap=smoothstep(Math.abs(x),.12,.17)*(1-smoothstep(Math.abs(x),1.0,1.2)), t=z-dike(x)
      h+=gap*(.030*Math.exp(-((t/.026)**2))-.024*Math.exp(-(((t-.058)/.026)**2)))
    }
    return Math.max(h,.008)-.55*smoothstep(Math.hypot(x*.86,z+.1),1.28,1.95)
  }
  if (detail) land([-1.85,1.85,-2.15,1.5],186,186,ground,(x,y,z)=>{
    const t=z-dike(x)
    return [(1.08+.8*smoothstep(y+.06*noise(x*6,z*6),1.0,1.12))*(1-.22*Math.exp(-(((t-.06)/.03)**2))*(Math.abs(x)<1.1)),
      ledge(x,z)<1.3?.8:.6*smoothstep(y,.3,.6)-.3*Math.exp(-((t/.08)**2))]
  },-.45)
  // On the globe only the castle, its rock and the wall are drawn.
  at(detail?0:.1,0,0,0,detail?1:2.1,()=>{
    if (!detail) {
      land([-.8,.95,-.75,.62],44,36,(x,z)=>Math.min(ground(x,z),.27+.05*noise(x*9,z*9))-.9*smoothstep(Math.hypot(x-.1,z+.06),.45,.72),()=>1,-.02)
    }
    const loop=(e,n)=>Array.from({length:n+1},(_,k)=>{
      const a=-k*tau/n
      let r=.05
      while (ledge(rock[0]+Math.sin(a)*r,rock[1]+Math.cos(a)*r)<e) r+=.0008
      return [rock[0]+Math.sin(a)*r,rock[1]+Math.cos(a)*r]
    })
    const gate=.36, on=(e,a)=>{ let r=.03; while (ledge(rock[0]+Math.sin(a)*r,rock[1]+Math.cos(a)*r)<e) r+=.0008; return [rock[0]+Math.sin(a)*r,rock[1]+Math.cos(a)*r] }
    const door=on(.9,gate), close=(p,q,r)=>Math.hypot(p[0]-q[0],p[1]-q[1])<r
    // Two rings of wall follow the edge of the rock.
    curtain(loop(.9,detail?52:18),{foot:()=>top-.05,crest:()=>top+.042,thick:.0145,tone:granite,lip:coping,merlon:.0095,skip:(x,z)=>close([x,z],door,.017)})
    curtain(loop(.56,detail?36:12),{foot:()=>top-.01,crest:()=>top+.066,thick:.013,tone:granite,lip:coping,merlon:.009})
    if (detail) {
      const ring=loop(.93,52)
      for (let k=0;k<52;k+=2) {
        const [x,z]=ring[k], a=Math.atan2(x-rock[0],z-rock[1])
        if (close([x,z],door,.024)) continue
        // Battered piers root the wall in the rock.
        at(x,0,z,a,1,()=>{
          block(0,top-.055,-.001,.0095,.082,.011,granite,STONE,.72)
          pane(.009,top+.016,-.0002,.0016,.0085,dusk)
        })
      }
    }
    const turret=(x,z,r,y,h,sides=detail?14:8,roof)=>{
      drum(x,y,z,r*1.09,r,h,granite,STONE,sides)
      drum(x,y+h,z,r,r*1.16,.006,coping,STONE,sides)
      drum(x,y+h+.006,z,r*1.16,r*1.16,.004,coping,STONE,sides)
      if (roof) drum(x,y+h+.008,z,r*1.2,0,r*1.9,slate,TILE,sides)
      else if (detail) {
        const n=Math.round(r*tau/.0098)
        for (let k=0;k<n;k++) at(x,y+h+.01,z,k*tau/n,1,()=>block(0,0,r*1.05,.0054,.0062,.0042,coping))
      }
      if (detail) for (let k=0;k<6;k++) at(x,y,z,k*tau/6+.3,1,()=>{ for (let j=0;j<3;j++) pane(0,h*(.24+.26*j),r*1.045,.0021,.0085,(k+j)%5?dusk:amber,(k+j)%5?0:LAMP) })
    }
    // The gatehouse at the head of the causeway.
    at(door[0],0,door[1],gate,1,()=>{
      block(0,top-.04,-.002,.026,.09,.022,granite)
      block(0,top+.05,-.002,.029,.005,.025,coping)
      pane(0,top,.0094,.0135,.0245,dusk,0,true)
      pane(0,top,.0099,.0108,.0215,timber,TIMBER,true)
      for (const s of [-1,1]) turret(s*.0205,.002,.0098,top-.045,.105)
    })
    // The great tower, half round, with the hall in its lee.
    turret(-.262,.012,.0335,top-.01,.178,detail?22:12)
    turret(-.244,.034,.0125,top+.12,.086)
    turret(-.302,.066,.0125,top-.02,.112,undefined,true)
    turret(-.15,.0,.0125,top-.02,.098,undefined,true)
    at(-.2,top,.026,.38,1,()=>{
      block(0,-.005,0,.038,.031,.066,granite)
      pitch(0,.026,0,.043,.0235,.071,slate,TILE,{gable:granite})
      if (!detail) return
      for (const s of [-1,1]) at(s*.019,0,0,s*tau/4,1,()=>{ for (let k=-2;k<=2;k++) { pane(k*.0118,.007,.0006,.0036,.0125,k===1?amber:dusk,k===1?LAMP:0,true); block((k+.5)*.0118,0,.001,.0026,.026,.004,coping,STONE,.7) } })
      pane(0,.001,.0337,.0085,.0165,timber,TIMBER,true)
      pane(0,.028,.0337,.0052,.0105,dusk,0,true)
    })
    if (detail) for (const [x,z,w,d,a] of [[-.292,.105,.02,.03,.9],[-.13,.085,.018,.028,-.5],[-.175,.112,.018,.03,1.2],[-.255,.128,.017,.026,1.5],[-.325,.02,.016,.028,.1]])
      at(x,top,z,a,1,()=>{ block(0,-.01,0,w,.02,d,granite); pitch(0,.01,0,w*1.16,.0095,d*1.08,slate,TILE,{gable:granite}); pane(0,0,d/2+.0006,.004,.0078,timber,TIMBER) })
    // The banner of the Westfold.
    drum(-.262,top+.178,.012,.0012,.0008,.062,timber,TIMBER,5)
    for (const flip of [0,1]) { const q=[[-.2615,top+.216,.012],[-.232,top+.212,.016],[-.232,top+.231,.016],[-.2615,top+.236,.012]]; quad(...(flip?q.reverse():q),0x3d5a41) }

    // The Deeping Wall: four men could walk abreast along it.
    const wall=curve([[-.098,.012],[-.02,.044],[.1,.058],[.24,.05],[.36,.02],[.5,-.03],[.56,-.05]],detail?.024:.09), crest=.122
    curtain(wall,{foot:(x,z)=>detail?ground(x,z)-.03:-.01,crest:()=>crest,thick:.021,tone:granite,lip:coping,merlon:.0098,outer:-1})
    if (detail) {
      for (let k=2;k<wall.length-2;k+=3) {
        const [x,z]=wall[k], [u,v]=wall[k+1], a=Math.atan2(u-x,v-z)-tau/4
        if (Math.abs(x-.115)<.02) continue
        at(x,0,z,a,1,()=>block(0,ground(x,z)-.02,.0108,.0125,crest-ground(x,z)+.004,.008,granite,STONE,.72))
      }
      // Steps down to the green behind the wall.
      for (let k=0;k<12;k++) block(.27+k*.0042,ground(.29,.02)-.02,.022-k*.0009,.0044,crest-.008-ground(.29,.02)+.02-k*.0034,.014,coping)
    }
    // The culvert where the Deeping-stream passes under the wall.
    at(.118,detail?ground(.118,.075)-.004:.01,.0585,.0,1,()=>{
      block(0,-.01,.0,.034,.043,.027,coping)
      pane(0,.0,.0142,.0215,.026,0x1c2022,0,true)
      if (detail) for (let k=-3;k<=3;k++) block(k*.0029,0,.0145,.0007,.0235-.0011*k*k,.0007,0x44474a,METAL)
    })
    // The causeway climbs from the green to the gate.
    const ramp=curve([[.0,.43],[-.055,.36],[-.1,.29],[-.135,.225],door],detail?.012:.05), low=detail?ground(.0,.43):.02
    for (let k=1;k<ramp.length;k++) {
      const [ax,az]=ramp[k-1], [bx,bz]=ramp[k], n=Math.hypot(bx-ax,bz-az), t=(k-.5)/(ramp.length-1)
      const y=lerp(low+.004,top+.001,smoothstep(t,.02,.96)), x=(ax+bx)/2, z=(az+bz)/2
      at(x,0,z,Math.atan2(bx-ax,bz-az),1,()=>{
        const foot=(detail?ground(x,z):0)-.02
        block(0,foot,0,.026,y-foot,n*1.06,granite)
        for (const s of [-1,1]) block(s*.0122,y-.002,0,.0026,.0085,n*1.06,coping)
      })
    }
  })
  if (!detail) return
  ribbon(stream,t=>.013+.008*t,0x2f5058,WATER,(x,z)=>ground(x,z)+(z<.06?.003:0),.0045,true)
  const road=curve([[.0,.43],[-.035,.56],[-.02,.74],[-.045,.93],[-.05,1.12],[-.02,1.5]],.03)
  ribbon(road,.021,0x9b8f77,ROCK,(x,z)=>Math.max(0,ground(x,z)),.005)
  // Dark mouths of the Glittering Caves at the head of the Deep.
  for (const [x,z,a,s] of [[.075,-1.13,.1,1.5],[-.05,-.82,.8,1],[.19,-.62,-.9,.9]]) at(x,ground(x,z)-.004,z,a,s,()=>{
    block(0,-.01,-.012,.052,.056,.02,0x6f6b63,ROCK,.8)
    pane(0,0,.0008,.028,.041,0x14171a,0,true)
  })
  for (let k=0;k<3600;k++) {
    const x=(rand()-.5)*3.1, z=-1.7+rand()*3, y=ground(x,z), e=.012
    if (Math.hypot(x*.86,z+.1)>1.4 || y<0 || y>.72 || noise(x*4+3,z*4)<-.05) continue
    const steep=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
    if (steep>1.15 || ledge(x,z)<1.35 || Math.min(near(stream,x,z),near(road,x,z))<.03) continue
    // The green before the wall was kept clear.
    if (Math.abs(x-middle(z))<width(z)*.9 && z<.9 && z>-.15 || Math.abs(z-dike(x))<.12 && Math.abs(x)<1.15) continue
    if (rand()<.6) conifer(x,y-.005,z,.034+.028*rand(),[0x2f4430,0x384d30,0x283b2b][k%3])
    else broadleaf(x,y-.004,z,.028+.02*rand(),[0x55643a,0x4a5933,0x67703f][k%3])
  }
}

// Isengard. Tolkien makes the ring a mile across and Orthanc 500 feet high.
// Here the tower is drawn half as tall again, so that its horns can be seen.
export function isengard(kit,age) {
  const {detail,at,quad,face,block,drum,lathe,pane,pitch,conifer,broadleaf,ribbon,land,loft}=shapes(kit)
  const rand=dice(2953), healed=age==='fourth', oct=detail?5:3
  const jet=detail?0x1d1f24:0x2b2d34, edge=0x2b2e35, granite=0x77726a, dusk=0x101215, glow=0xff7a2c, plain=.014
  const ring=.8
  const peaks=[[.05,-1.85,1.35,1.2],[-.95,-1.45,.98,1.0],[1.0,-1.4,1.0,1.0],[-1.62,-.45,.62,.85],[1.62,-.4,.6,.85],[-1.7,.5,.34,.6],[1.72,.55,.32,.6]]
  const isen=curve([[-.5,-2.0],[-.72,-1.45],[-.98,-1.05],[-1.12,-.6],[-1.13,-.1],[-1.06,.35],[-.84,.72],[-.5,.95],[-.22,1.07],[.0,1.13],[.18,1.2],[.3,1.36]],.06)
  const outside=(x,z)=>{
    const r=Math.hypot(x,z), rough=ridges(x*2.7,z*2.7,oct), out=r-ring-.07
    const mass=summit(peaks,x+.08*noise(x*2.5,z*2.5),z+.08*noise(z*2.5+5,x*2.5))
    const valley=plain+Math.max(0,out-.06-.55*smoothstep(z,-.2,.7))*(1.7+.8*rough)
    let h=blend(mass+rough*(.03+.23*mass),valley,.06)
    h=lerp(plain,h,smoothstep(out,-.02,.1))
    h-=.045*Math.exp(-((near(isen,x,z)/.075)**2))*smoothstep(out,.0,.08)
    return Math.max(h,.006)-.55*smoothstep(Math.hypot(x*.88,z+.25),1.4,2.1)
  }
  const pits=[], roads=8
  if (detail) land([-2.0,2.0,-2.35,1.55],180,176,outside,(x,y,z)=>{
    const r=Math.hypot(x,z), inside=1-smoothstep(r,ring-.03,ring+.01)
    const worn=healed ? 1.08 : lerp(1.12,.9+.22*noise(x*9,z*9),inside)
    return [worn*(1+.8*smoothstep(y+.06*noise(x*6,z*6),.9,1.03)),inside?-1:.6*smoothstep(y,.3,.6),healed?0:inside*(.92+.2*noise(x*6,z*6))]
  },-.45)
  else drum(0,-.03,0,ring+.03,ring,.03+plain,healed?0x66733f:0x4f4a42,0,28,false)

  // The great ring-wall stood like a cliff. The Ents left only its stumps.
  const columns=detail?340:72
  const profile=[[.062,-.05],[.043,.014],[.034,.036],[.024,.056],[.002,.064],[-.018,.057],[-.024,.034],[-.027,-.004]]
  const cliff=(k,row)=>{
    const a=(k%columns)*tau/columns, [dr,h]=profile[row], x=Math.sin(a), z=Math.cos(a)
    const south=1-smoothstep(Math.abs(Math.atan2(x,z)),.05,.17)
    const crag=noise(x*21+3,z*21+row*.6)*.5+noise(x*47,z*47+row)*.3
    let lift=h*(1+.24*crag+.3*south)
    if (healed && h>0) lift*=.12+.35*Math.max(0,noise(x*6+8,z*6))+.18*Math.max(0,crag)
    const r=ring+dr*(1+.3*south)+.0085*crag
    return [x*r,lift,z*r]
  }
  const lean=(k,row)=>{
    const a=cliff(k+columns-1,row), b=cliff(k+1,row), c=cliff(k,Math.max(0,row-1)), d=cliff(k,Math.min(profile.length-1,row+1))
    const [tx,ty,tz]=b.map((q,i)=>q-a[i]), [ux,uy,uz]=d.map((q,i)=>q-c[i])
    return [ty*uz-tz*uy,tz*ux-tx*uz,tx*uy-ty*ux]
  }
  for (let k=0;k<columns;k++) {
    const a=(k+.5)*tau/columns
    if (!healed && Math.min(a,tau-a)*ring<.021) continue
    for (let row=1;row<profile.length;row++) {
      const corners=[[k,row-1],[k+1,row-1],[k+1,row],[k,row-1],[k+1,row],[k,row]]
      const tone=[.86,healed?0:1.2,0]
      face(corners.map(q=>cliff(...q)),detail?corners.map(()=>tone):healed?0x6d7550:granite,detail?LAND:ROCK,corners.map(q=>lean(...q)))
    }
  }
  if (!healed) {
    // One entrance only: a long tunnel under an arch, with doors of iron.
    at(0,0,ring,0,detail?1:1.5,()=>{
      for (const s of [-1,1]) {
        block(s*.034,-.02,.0,.03,.088,.12,granite,ROCK,.84)
        block(s*.034,.066,.0,.027,.006,.104,0x8a847a)
      }
      block(0,.036,.0,.046,.03,.108,granite,ROCK,.96)
      block(0,.065,.0,.05,.005,.1,0x8a847a)
      for (const f of [0,Math.PI]) at(0,plain-.004,0,f,1,()=>{
        block(0,0,.053,.041,.039,.004,0x8a847a)
        pane(0,0,.0556,.031,.0355,dusk,0,true)
        pane(0,0,.0561,.026,.031,0x3b3c40,METAL,true)
        if (detail) for (let k=-2;k<=2;k++) block(k*.0048,.001,.0564,.0009,.029-.0016*k*k,.0009,0x57595e,METAL)
        if (detail) for (const s of [-1,1]) { pane(s*.029,.03,.0605,.0028,.0105,glow,LAMP); block(s*.0215,.0,.057,.0045,.042,.006,0x8a847a,STONE,.8) }
      })
    })
    // Halls and passages were cut into the inner face of the wall.
    if (detail) for (let k=0;k<150;k++) {
      const a=.16+(k+.4*rand())*(tau-.32)/150
      at(Math.sin(a)*(ring-.0285),0,Math.cos(a)*(ring-.0285),a+Math.PI,1,()=>{
        const lit=rand()<.3
        if (k%4===0) { block(0,plain-.004,.001,.016,.0225,.006,0x8a847a,STONE,.9); pane(0,plain,.0044,.0085,.0145,dusk,0,true) }
        else pane((rand()-.5)*.01,plain+.012+.013*rand(),.0024,.0032,.0055,lit?glow:dusk,lit?LAMP:0)
      })
    }
  }

  // Paved roads run from the rim to the centre between pillars and chains.
  const isle=.105, flat=()=>plain
  if (!healed) for (let i=0;i<roads;i++) {
    const a=i*tau/roads, start=isle-.012, end=ring-.035
    ribbon([[Math.sin(a)*start,Math.cos(a)*start],[Math.sin(a)*.4,Math.cos(a)*.4],[Math.sin(a)*end,Math.cos(a)*end]],i?.02:.03,0x6f6a62,STONE,flat,.002)
    if (!detail) continue
    for (const s of [-1,1]) {
      const off=s*(i?.0145:.0205), n=16
      for (let k=0;k<n;k++) {
        const r=lerp(isle+.02,end-.02,k/(n-1))
        const x=Math.sin(a)*r+Math.cos(a)*off, z=Math.cos(a)*r-Math.sin(a)*off
        drum(x,plain-.003,z,.0021,.0016,.0165,[0x33343a,0x6b4d36,0x4a4b50][(k+i)%3],k%3===1?METAL:STONE,5,false)
        drum(x,plain+.0135,z,.0024,.0008,.0028,0x4a4b50,METAL,5,false)
        if (k===n-1) continue
        // Heavy chains sag from post to post.
        const step=(end-isle-.04)/(n-1)
        at(x,plain+.0115,z,a,1,()=>{
          for (let j=0;j<4;j++) {
            const p=j/4, q=(j+1)/4, y=t=>-.019*t*(1-t)
            for (const f of [0,1]) { const c=[[0,y(p)-.0006,p*step],[0,y(q)-.0006,q*step],[0,y(q)+.0006,q*step],[0,y(p)+.0006,p*step]]; quad(...(f?c.reverse():c),0x2d2e32) }
          }
        })
      }
    }
  }
  if (!healed) {
    // The plain was bored and delved: shafts, domes, forges and engines.
    const wanted=detail?230:30
    for (let k=0;k<6000 && pits.length<wanted;k++) {
      const r=.155+.58*Math.sqrt(rand()), a=rand()*tau, w=Math.abs(((a*roads/tau)%1+1)%1-.5)
      const side=(.5-w)*tau/roads*r, s=(detail?1:2.2)*(.014+.02*rand()**2)
      if (side<s+(detail?.017:.03)) continue
      const x=Math.sin(a)*r, z=Math.cos(a)*r
      if (pits.some(p=>Math.hypot(p.x-x,p.z-z)<(p.s+s)*1.02)) continue
      const kind=rand()
      pits.push({x,z,s})
      at(x,plain-.002,z,rand()*tau,1,()=>{
        if (kind<.34) {
          // An open shaft, lit from the fires far below.
          const hot=rand()<.42, n=detail?14:7
          drum(0,0,0,s*.98,s*.84,.0055,0x5d574e,ROCK,n,false)
          drum(0,.0052,0,s*.7,s*.7,.0007,hot?0x8e2f10:dusk,hot?LAMP:0,n,false)
          if (!detail) return
          drum(0,.0062,0,s*.4,s*.4,.0003,hot?0xe06a22:0x08090a,hot?LAMP:0,n,false)
          // A timber hoist leans over it.
          for (const t of [-1,1]) block(t*s*.8,.002,0,.0018,.021,.0018,0x5b4633,TIMBER)
          block(0,.0215,0,s*1.75,.002,.0024,0x5b4633,TIMBER)
          block(0,.008,0,.0006,.014,.0006,0x222326)
          block(0,.006,0,.0038,.0036,.0038,0x4a4b50,METAL)
        } else if (kind<.6) {
          // A low dome of stone with an iron vent.
          lathe(0,0,0,[[s,0],[s*.9,s*.28],[s*.62,s*.5],[s*.26,s*.6]],0x6a645b,ROCK,detail?14:8)
          drum(0,s*.56,0,s*.2,s*.16,.008,0x3a3b40,METAL,detail?8:5,false)
          drum(0,s*.56+.008,0,s*.13,s*.13,.0004,glow,LAMP,detail?8:5,false)
          if (detail) pane(0,0,s*.93,.006,.0095,dusk,0,true)
        } else if (kind<.84) {
          // Forges with tall chimneys.
          block(0,0,0,s*1.3,.0115,s*1.0,0x5a554d)
          pitch(0,.0115,0,s*1.42,.0075,s*1.08,0x3c3a38,TILE,{gable:0x5a554d})
          drum(s*.45,.004,-s*.26,.0034,.0024,.034+.012*rand(),0x4b4741,STONE,6,false)
          drum(s*.45,.0378,-s*.26,.0021,.0021,.0004,glow,LAMP,6,false)
          pane(0,.0,s*.5+.0006,s*.42,.0085,glow,LAMP,true)
        } else {
          // Felled trunks and stores.
          for (let j=0;j<4;j++) block((j-1.5)*.0042,0,0,.0036,.0036,s*1.5,[0x6b533a,0x5a4531][j%2],TIMBER)
          for (let j=0;j<3;j++) block((j-1)*.0042,.0036,0,.0036,.0036,s*1.4,0x634c35,TIMBER)
        }
      })
    }
    if (detail) for (let k=0;k<420;k++) {
      // Stumps of the groves that Saruman cut down.
      const r=.14+.6*Math.sqrt(rand()), a=rand()*tau, x=Math.sin(a)*r, z=Math.cos(a)*r
      if (pits.some(p=>Math.hypot(p.x-x,p.z-z)<p.s+.004) || Math.abs(Math.sin(a*roads/2))*r*2/roads<.019) continue
      drum(x,plain-.001,z,.0021,.0016,.003,0x776047,TIMBER,5,false)
    }
  } else {
    // The Treegarth of Orthanc: orchards, a clear lake, and the tower in it.
    const lake=[]
    for (let k=0;k<(detail?64:24);k++) {
      const a=k*tau/(detail?64:24)
      lake.push([Math.sin(a)*(.34+.03*Math.sin(3*a)+.02*Math.sin(5*a+1)),plain+.0022,Math.cos(a)*(.34+.03*Math.sin(3*a)+.02*Math.sin(5*a+1))])
    }
    for (let k=0;k<lake.length;k++) face([[0,plain+.0022,0],lake[k],lake[(k+1)%lake.length]],0x2f5a66,WATER)
    ribbon(curve([[.0,.36],[.03,.5],[-.02,.66],[-.02,.8],[.01,.98],[.02,1.16]],.03),.013,0x35606a,WATER,(x,z)=>detail?Math.max(plain,outside(x,z)):plain,.003,true)
    ribbon(curve([[.12,.86],[.1,.7],[.07,.52],[.05,.38]],.03),.016,0x8c8a5c,ROCK,flat,.0025)
    const n=detail?1500:90
    for (let k=0;k<n;k++) {
      const r=.4+.44*Math.sqrt(rand()), a=rand()*tau, x=Math.sin(a)*r, z=Math.cos(a)*r, s=(detail?1:2.8)*(.026+.024*rand())
      if (z>.3 && Math.abs(x-.03)<.075 || noise(x*7,z*7)<-.22) continue
      if (rand()<.2) conifer(x,plain-.003,z,s*1.2,[0x2f4731,0x395132][k%2])
      else broadleaf(x,plain-.003,z,s,[0x5b6f38,0x4c6231,0x6f7f3e,0x7f8a45][k%4])
    }
    // Two tall trees stand where the gate was.
    for (const s of [-1,1]) broadleaf(.075+s*.055,plain-.004,.83,detail?.105:.2,0x54692f)
  }

  // Orthanc: four piers of black stone, welded into one and parting in horns.
  drum(0,-.01,0,isle,isle*.86,plain+.012,healed?0x5c5a55:0x4a4844,ROCK,detail?18:10,false)
  drum(0,plain-.0,0,isle*.7,isle*.6,.012,0x46454a,JET,detail?16:10,false)
  at(0,plain+.008,0,0,detail?1:3.1,()=>{
    const H=.235
    for (let i=0;i<4;i++) at(0,0,0,tau/8+i*tau/4,1,()=>{
      // Each pier is many-sided, with a knife edge turned outward.
      const plan=[[0,1.32],[.62,.62],[.95,-.05],[.5,-.75],[-.5,-.75],[-.95,-.05],[-.62,.62]]
      const section=(y,off,r,lean=0)=>plan.map(([u,v])=>[u*r,y,off+v*r+lean])
      const rings=[section(0,.0245,.0225),section(.012,.0215,.0205),section(H*.3,.0182,.0178),section(H*.62,.0158,.0156),
        section(H*.74,.0162,.0168),section(H*.78,.0176,.0178),section(H*.8,.018,.0162)]
      loft(rings,jet,JET)
      // The horn: broad at the shoulder, bent out and then in, sharp as a spear.
      loft([section(H*.8,.0195,.0125),section(H*.9,.0232,.0098),section(H*1.0,.0236,.0062),section(H*1.13,.0205,.0004)],jet,JET,false)
      if (!detail) return
      for (const s of [-1,1]) {
        // Fluted ribs and slit windows between them.
        block(s*.0125,.0,.0235,.0042,H*.79,.006,edge,JET,.72)
        loft([section(H*.8,.0195,.004).map(([x,y,z])=>[x+s*.0095,y,z-.002]),section(H*.93,.0195,.0002).map(([x,y,z])=>[x+s*.0112,y,z-.002])],jet,JET,false)
      }
      for (let k=0;k<7;k++) for (const s of [-1,1]) at(s*.0068,H*(.1+.09*k),.0355-.0011*k,s*.8,1,()=>{
        const lit=(k*3+i+s)%7===0
        pane(0,0,.0004,.0016,.0085,lit?0xffb765:0x08090b,lit?LAMP:0)
      })
    })
    // The core shows in deep channels between the piers.
    for (let i=0;i<4;i++) at(0,0,0,i*tau/4,1,()=>{
      block(0,0,.0135,.017,H*.8,.017,0x15171b,JET,.8,false)
      if (!detail) return
      for (let k=0;k<8;k++) {
        const y=H*(.16+.076*k), lit=(k*5+i*3)%6===0
        block(0,y-.0022,.0205-.0004*k,.0125-.0004*k,.0014,.0052,edge,JET)
        pane(0,y,.0222-.00036*k,.0034,.0105,lit?0xffb765:0x07080a,lit?LAMP:0,true)
      }
      block(0,H*.785,.0205,.0195,.0042,.0125,edge,JET)
    })
    // A floor of polished stone between the horns, graven with signs.
    drum(0,H*.79,0,.0215,.0205,.0045,edge,JET,detail?12:8,false)
    if (detail) for (let k=0;k<12;k++) at(0,H*.8122,0,k*tau/12,1,()=>quad([-.0004,0,.004],[.0004,0,.004],[.0004,0,.0165],[-.0004,0,.0165],0x8f8a7a))
    // The door is high on the eastern side, above seven and twenty stairs.
    at(0,0,0,tau/4,1,()=>{
      const n=detail?27:6
      for (let k=0;k<n;k++) block(0,-.02,.028+(k+.5)*.045/n,.0165,.02+.0265*(1-k/n),.045/n*1.02,0x2a2c32,JET)
      block(0,.0262,.0225,.0185,.0215,.012,edge,JET)
      pane(0,.0266,.0288,.0098,.0165,0x08090b,0,true)
      if (!detail) return
      pane(0,.0266,.0292,.0078,.0142,0x35302c,METAL,true)
      // Saruman's window opens on a balcony hedged with iron bars.
      block(0,.0545,.0265,.0185,.0018,.0115,edge,JET)
      for (let k=-4;k<=4;k++) block(k*.0021,.0562,.0318,.0004,.0052,.0004,0x55575c,METAL)
      block(0,.0612,.0318,.0182,.0006,.0006,0x55575c,METAL)
      pane(0,.0564,.0236,.0068,.0145,0xffb765,LAMP,true)
    })
  })

  if (!detail) return
  ribbon(isen,t=>.034+.016*t,0x2f5666,WATER,(x,z)=>Math.max(.0,outside(x,z)),.010,true)
  ribbon(curve([[0,ring+.045],[.02,.95],[.14,1.06],[.3,1.14],[.46,1.3]],.03),.026,0x8a7f6b,ROCK,(x,z)=>Math.max(0,outside(x,z)),.004)
  // The white hand on its black pillar, before the gate.
  if (!healed) at(.05,outside(.05,1.0),1.0,0,1,()=>{ block(0,-.004,0,.0062,.034,.0062,0x26272b,STONE,.86); block(0,.03,0,.0048,.0062,.0028,0xe6e2d6); for (let k=-1;k<=1;k++) block(k*.0016,.036,0,.0011,.005,.0018,0xe6e2d6) })
  for (let k=0;k<3000;k++) {
    const x=(rand()-.5)*3.5, z=-1.8+rand()*3.2, r=Math.hypot(x,z)
    if (r<ring+.1 || Math.hypot(x*.88,z+.25)>1.55 || noise(x*4+7,z*4)<(healed?-.2:.08)) continue
    const y=outside(x,z), e=.012, steep=Math.hypot(outside(x+e,z)-outside(x-e,z),outside(x,z+e)-outside(x,z-e))/(2*e)
    if (y<-.01 || y>.62 || steep>1.1 || near(isen,x,z)<.05 || Math.abs(x-.1)<.13 && z>.8) continue
    if (rand()<.62) conifer(x,y-.005,z,.034+.028*rand(),[0x2c4130,0x35492f,0x273b2b][k%3])
    else broadleaf(x,y-.004,z,.03+.02*rand(),[0x4e5d35,0x5c6a3b,0x465530][k%3])
  }
}

// Erebor. One unit is about a kilometre: a single snow-capped peak with six
// long spurs. The Gate and the town of Dale are drawn somewhat enlarged.
export function erebor(kit) {
  const {detail,at,quad,face,block,drum,pane,pitch,conifer,broadleaf,ribbon,land,curtain}=shapes(kit)
  const rand=dice(2941), oct=detail?6:3
  const heart=[0,-.78], tall=1.2
  // Bearing, length and height of each spur, starting from the south.
  const spurs=[[-.62,1.3,.74],[.66,1.16,.72],[1.66,1.22,.7],[2.6,1.05,.68],[-2.6,1.08,.7],[-1.66,1.2,.72]]
  const head=.0, floor=z=>.062*(1-smoothstep(z,head,.95))+.006
  const width=z=>table([[head-.02,.062],[.12,.1],[.3,.2],[.52,.46],[.8,.95],[1.2,1.6]],z)
  const river=curve([[.0,-.03],[.012,.08],[-.03,.2],[-.13,.32],[-.17,.48],[-.1,.63],[.05,.7],[.2,.7],[.34,.64],[.46,.58],[.56,.6],[.67,.68]],.05)
  const mountain=(x,z)=>{
    const u=x-heart[0]+.07*noise(x*2.6,z*2.6), v=z-heart[1]+.07*noise(z*2.6+7,x*2.6)
    const r=Math.hypot(u,v)
    let h=tall*Math.max(0,1-Math.sqrt(r*r+.006)/.92)**1.3, sum=h**4
    for (const [bearing,length,top] of spurs) {
      const s=(u*Math.sin(bearing)+v*Math.cos(bearing))/length, p=Math.abs(u*Math.cos(bearing)-v*Math.sin(bearing))
      if (s<0 || s>1.1) continue
      sum+=Math.max(0,top*Math.max(0,1-s)**1.05*(1-.3*Math.sin(s*8+bearing)**2*s)-p*(1.55-.75*s))**4
    }
    h=sum**.25
    return h+ridges(x*3.1,z*3.1,oct)*(.016+.25*h)-.03
  }
  const ground=(x,z)=>{
    const m=mountain(x,z), f=floor(z)+.004*noise(x*11,z*11)
    // The valley between the southern spurs ends in a cliff at the Gate.
    const out=Math.max(Math.abs(x)-width(z)+.03*noise(z*8,x*2),(head-z)*1.4)
    let h=z>head-.6 ? blend(m,f+Math.max(0,out)*5.5,.035) : m
    // The dale lies a little above the plain and slopes away into it.
    if (z>head-.05) h=Math.max(h,f-.004-.12*smoothstep(Math.hypot(x/.8,(z-.3)/.62),.62,1.05))
    h-=.012*Math.exp(-((near(river,x,z)/.03)**2))*smoothstep(z,.02,.1)
    return h-.5*smoothstep(Math.hypot(x,z+.55),detail?1.35:.85,detail?2.05:1.3)
  }
  land(detail?[-1.95,1.95,-2.5,1.45]:[-1.4,1.4,-2.0,.75],detail?196:58,detail?198:56,ground,(x,y,z)=>
    [1+1.7*smoothstep(y+.11*noise(x*5,z*5)+.05*noise(x*17,z*17),.56,.74),.75*smoothstep(y,.2,.42)],detail?-.45:-.02)

  // The Front Gate, with kings of Durin's line carved on either hand.
  const stone=0x8d877a, pale=0xa59f90, dusk=0x15181a, green=0x4d6b60, gilt=0xb9924b, amber=0xffbd63
  at(0,floor(head)-.002,head+.012,0,detail?1:2.5,()=>{
    block(0,-.03,-.075,.21,.2,.152,stone,STONE,.92)
    block(0,.164,-.072,.198,.006,.152,pale)
    for (const s of [-1,1]) {
      // Stepped buttresses frame the arch.
      block(s*.0385,-.02,.004,.019,.158,.02,pale,STONE,.93)
      block(s*.0385,.134,.004,.0225,.006,.0235,pale)
      block(s*.0385,.14,.004,.0165,.02,.016,stone,STONE,.9)
      block(s*.0385,.05,.0132,.0085,.052,.003,green)
      block(s*.0385,.104,.0135,.0105,.0028,.0036,gilt,METAL)
      block(s*.094,-.03,.0,.024,.206,.03,stone,STONE,.9)
      drum(s*.094,.17,.0,.0135,.0115,.026,pale,STONE,detail?8:6,false)
      drum(s*.094,.196,.0,.0135,0,.016,green,TILE,detail?8:6,false)
      // A standing king, leaning on his axe.
      at(s*.067,-.004,.0125,0,1,()=>{
        block(0,-.02,0,.028,.03,.02,pale)
        block(0,.01,0,.0225,.036,.0145,stone,ROCK,.86)
        block(0,.044,0,.0245,.0225,.0135,stone,ROCK,.82)
        for (const t of [-1,1]) block(t*.0118,.034,.0015,.0055,.029,.0085,stone,ROCK,.86)
        block(0,.0655,.0004,.0102,.0112,.0098,pale,ROCK,.9)
        block(0,.05,.0066,.0088,.0185,.0036,pale,ROCK,.62)
        drum(0,.0762,.0,.0068,.0044,.0052,stone,ROCK,8,false)
        drum(0,.0814,.0,.0044,0,.0046,gilt,METAL,6,false)
        block(0,.004,.0098,.0024,.047,.0024,0x6f6a60)
        block(0,.0455,.0098,.0175,.0085,.0022,0x77736a,METAL)
      })
    }
    // Nested arches lead in to bronze doors.
    block(0,-.004,.0,.058,.112,.012,pale)
    pane(0,-.004,.0064,.048,.104,stone,STONE,true)
    pane(0,-.004,.0072,.041,.096,dusk,0,true)
    pane(0,-.004,.0079,.0345,.086,0x4a5a4e,METAL,true)
    if (detail) {
      block(0,-.004,.0082,.0011,.084,.0008,gilt,METAL)
      for (const s of [-1,1]) for (let k=0;k<5;k++) {
        block(s*.0082,.004+k*.0142,.0082,.0125,.0009,.0007,gilt,METAL)
        block(s*.0082,.0105+k*.0142,.0082,.0042,.0042,.0009,gilt,METAL)
      }
      // Stepped chevrons, and the lit windows of the guard above.
      for (let k=0;k<4;k++) for (const s of [-1,1]) {
        const y=.112+k*.0075
        const q=[[0,y+.0145,.0066],[0,y+.0172,.0066],[s*.027,y+.0022,.0066],[s*.027,y-.0005,.0066]]
        quad(...(s<0?q:q.reverse()),k%2?green:gilt,k%2?STONE:METAL)
      }
      for (let k=-6;k<=6;k++) if (Math.abs(k)>1) pane(k*.0118,.151,.0036,.0036,.0078,k%4?amber:dusk,k%4?LAMP:0,true)
      curtain([[-.1,.006],[-.05,.008],[0,.009],[.05,.008],[.1,.006]],{foot:()=>.166,crest:()=>.183,thick:.007,tone:pale,merlon:.0085,outer:-1})
    }
    // The River Running pours out beneath the threshold.
    block(0,-.036,.02,.1,.034,.03,pale)
    pane(0,-.03,.0354,.03,.0235,0x122125,0,true)
    for (const s of [-1,1]) block(s*.047,-.03,.05,.006,.034,.07,pale)
    block(.041,-.03,.052,.012,.0285,.074,pale)
  })
  ribbon(river,t=>(detail?1:1.8)*(.022+.016*t),0x2c5668,WATER,(x,z)=>Math.max(0,ground(x,z)),.0045,true)

  // Windows and small balconies pierce the cliff above the Gate.
  if (detail) for (let row=0;row<4;row++) for (let k=0;k<7-row;k++) {
    const x=(k-(6-row)/2)*.021+.004*(rand()-.5), y=.222+.034*row+.006*rand()
    let z=head+.02
    while (z>head-.35 && ground(x,z)<y) z-=.002
    const lit=rand()<.55, w=.0036+.0016*(row%2)
    at(x,y,z+.003,0,1,()=>{
      block(0,-.003,-.003,w*2,.0145,.0055,stone)
      pane(0,0,.0002,w,.0085,lit?amber:dusk,lit?LAMP:0,true)
      if ((k+row)%3===0) { block(0,-.0024,.002,w*2.8,.002,.0075,pale); block(0,-.0004,.0054,w*2.8,.0026,.0009,pale) }
    })
  }
  // Dale, rebuilt in a bend of the river after the death of Smaug.
  const town=[.085,.5], bounds=.155
  const inTown=(x,z)=>Math.hypot(x-town[0],(z-town[1])*1.08)*(1+.07*Math.sin(3*Math.atan2(x-town[0],z-town[1])+.6))
  if (detail) {
    const wall=Array.from({length:61},(_,k)=>{
      const a=-k*tau/60
      let r=.06
      while (inTown(town[0]+Math.sin(a)*r,town[1]+Math.cos(a)*r)<bounds) r+=.001
      return [town[0]+Math.sin(a)*r,town[1]+Math.cos(a)*r]
    })
    const gates=[wall[4],wall[33]]
    curtain(wall,{foot:(x,z)=>ground(x,z)-.01,crest:(x,z)=>ground(x,z)+.0195,thick:.0075,tone:0xb3a78e,lip:0xc4b9a2,merlon:.0078,skip:(x,z)=>gates.some(g=>Math.hypot(g[0]-x,g[1]-z)<.0085)})
    for (let k=0;k<60;k+=5) {
      const [x,z]=wall[k], y=ground(x,z)
      drum(x,y-.012,z,.0088,.0078,.0415,0xb3a78e,STONE,8)
      drum(x,y+.0295,z,.0098,0,.014,0x8a5b40,TILE,8)
    }
    const tiles=[0x7d5a47,0x86654e,0x6f5346,0x67605a,0x7a6752], walls=[0xcdbf9f,0xc2b390,0xd6cab0,0xb8a888]
    const homes=[]
    for (let k=0;k<7000 && homes.length<210;k++) {
      const a=rand()*tau, r=bounds*1.05*Math.sqrt(rand()), x=town[0]+Math.sin(a)*r, z=town[1]+Math.cos(a)*r, e=inTown(x,z)
      if (e>bounds-.013 || e<.02) continue
      const spoke=Math.abs(Math.sin(a*1.5+.4))*r
      if (spoke<.0062 || homes.some(h=>Math.hypot(h[0]-x,h[1]-z)<.0148)) continue
      homes.push([x,z])
      at(x,ground(x,z),z,a+(rand()<.5?0:tau/4)+.2*(rand()-.5),1,()=>{
        const w=.0095+.0025*rand(), d=.0115+.004*rand(), h=.0088+.0055*rand(), tone=walls[k%4]
        block(0,-.008,0,w,h+.008,d,tone)
        pitch(0,h,0,w*1.2,w*(.62+.2*rand()),d*1.1,tiles[Math.floor(rand()*5)],TILE,{gable:tone})
        for (const s of [-1,1]) at(0,0,0,s<0?Math.PI:0,1,()=>{ pane(0,.0,d/2+.0005,.0022,.0045,0x4b3a2c); pane(.0024,h*.55,d/2+.0005,.0015,.0024,rand()<.25?amber:0x3a3f42,rand()<.25?LAMP:0) })
        at(w/2,0,0,tau/4,1,()=>{ for (const u of [-.28,.28]) pane(u*d,h*.5,.0005,.0016,.0026,0x3a3f42) })
        if (rand()<.5) block(w*.25,h,d*.2,.0016,w*.75,.0016,tone)
      })
    }
    // The bell tower and the lord's hall on the square.
    at(town[0],ground(...town),town[1],.5,1,()=>{
      block(-.006,-.006,0,.0105,.056,.0105,0xc9bda3,STONE,.9)
      block(-.006,.05,0,.0118,.0022,.0118,0xd6cab0)
      for (let k=0;k<4;k++) at(-.006,.037,0,k*tau/4,1,()=>pane(0,0,.0052,.0034,.0098,0x3a3f42,0,true))
      drum(-.006,.052,0,.0078,0,.021,0x5c7a6c,TILE,4,false)
      block(.009,-.006,0,.0155,.02,.026,0xc9bda3)
      pitch(.009,.014,0,.0185,.0115,.0285,0x6d6358,TILE,{gable:0xc9bda3})
      for (let k=-2;k<=2;k++) at(.0168,0,k*.0046,tau/4,1,()=>pane(0,.002,.0005,.0022,.0085,0x3a3f42,0,true))
    })
    // Bridges, and the road from the Gate past the town.
    const road=curve([[.046,.05],[.05,.17],[.03,.28],[.055,.36]],.02), south=curve([gates[0],[.1,.7],[.12,.86],[.05,1.1],[.08,1.45]],.03)
    for (const path of [road,south]) ribbon(path,.0125,0xa1957c,ROCK,ground,.0032)
    const cross=south.reduce((b,q)=>near(river,...q)<near(river,...b)?q:b)
    at(cross[0],ground(...cross)-.002,cross[1],.05,1,()=>{ for (let k=0;k<9;k++) { const t=(k+.5)/9-.5; block(0,-.012,t*.072,.015,.024+.012*(1-4*t*t)-.006,.0084,0xb3a78e); for (const s of [-1,1]) block(s*.0068,.012+.012*(1-4*t*t)-.006,t*.072,.0014,.0042,.0084,0xc4b9a2) } })
  }
  // The watch-post at the end of the southern spur, called Ravenhill.
  if (detail) {
    const [b,l]=spurs[0], x=heart[0]+Math.sin(b)*l*.93, z=heart[1]+Math.cos(b)*l*.93, y=ground(x,z)
    drum(x,y-.03,z,.0165,.0142,.066,stone,STONE,10)
    drum(x,y+.036,z,.0142,.0165,.004,pale,STONE,10)
    for (let k=0;k<8;k++) if (k%5) at(x,y+.04,z,k*tau/8,1,()=>block(0,0,.0145,.0066,.006+.004*(k%3),.0036,pale))
    for (let k=0;k<4;k++) at(x,y,z,k*tau/4,1,()=>pane(0,.012,.0152,.003,.0095,dusk,0,true))
    block(x+.022,y-.03,z+.01,.02,.042,.016,stone,STONE,.95)
  }
  if (detail) for (let k=0;k<5200;k++) {
    const x=(rand()-.5)*3.4, z=-2+rand()*3.3, y=ground(x,z), e=.012
    if (Math.hypot(x,z+.55)>1.5 || y<-.01 || y>.44 || noise(x*4+2,z*4)<-.02+.4*smoothstep(y,.2,.44)) continue
    if (inTown(x,z)<bounds+.035 || Math.abs(x)<.13 && z>-.1 && z<.36 || near(river,x,z)<.035 || Math.abs(x-.09)<.05 && z>.6) continue
    const steep=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
    if (steep>1.1) continue
    if (rand()<.76) conifer(x,y-.004,z,.026+.024*rand(),[0x2a3f2f,0x33482f,0x25392a][k%3])
    else broadleaf(x,y-.003,z,.022+.016*rand(),[0x55643a,0x4b5b34,0x69723f][k%3])
  }
}

// Towers for the strongholds of the Enemy, in his own colours.
export function blackTowers({detail,at,face,drum,pane,loft},rand,{black,iron,pit,ember,blaze}) {
  // One shaft of the fortress: ribbed, banded, slit with red windows, and
  // crowned with spikes.
  return function shaft(x,z,r,foot,top,turn,{sides=6,crown=1,lit=.16}={}) {
    const h=top-foot, taper=.74
    at(x,0,z,turn,1,()=>{
      loft([polygon(0,0,r*1.16,sides,0,foot),polygon(0,0,r,sides,0,foot+h*.16),polygon(0,0,r*taper,sides,0,top)],black,JET,false)
      drum(0,top-.004,0,r*taper,r*1.02,.011,iron,JET,sides,false,0)
      drum(0,top+.007,0,r*1.02,r*1.02,.006,iron,JET,sides,false,0)
      for (let k=0;k<sides;k++) {
        const a=k*tau/sides
        at(0,0,0,a,1,()=>{
          // Spikes at the corners, and a rib below each one.
          drum(0,top+.012,r*.92,r*.17,0,r*(1.1+.5*(k%2))*crown,black,JET,4,false,.5)
          if (!detail) return
          face([[-r*.07,foot,r*1.2],[r*.07,foot,r*1.2],[0,top-.004,r*taper*1.03]],iron,JET)
          face([[-r*.07,foot,r*1.2],[0,top-.004,r*taper*1.03],[-r*.13,foot,r*1.02]],iron,JET)
          face([[r*.07,foot,r*1.2],[r*.13,foot,r*1.02],[0,top-.004,r*taper*1.03]],iron,JET)
        })
        if (!detail) continue
        at(0,0,0,a+tau/sides/2,1,()=>{
          const rows=Math.max(2,Math.round(h/.034)), flat=Math.cos(Math.PI/sides)
          for (let j=0;j<rows;j++) {
            const t=(j+.45)/rows, w=lerp(1,taper,t)*r*flat+.0009, glow=rand()<lit
            pane((rand()-.5)*r*.3,foot+h*t,w,Math.min(.0036,r*.13),.0075+.006*rand(),glow?(rand()<.4?blaze:ember):pit,glow?LAMP:0)
          }
        })
      }
      if (detail) for (const t of [.34,.67]) drum(0,foot+h*t,0,r*lerp(1,taper,t)*1.05,r*lerp(1,taper,t)*1.05,.0032,iron,JET,sides,false,0)
      drum(0,top+.012,0,r*.6,0,r*2.6*crown,black,JET,sides,false,0)
    })
  }
}

// Barad-dur. One unit is about 700 metres. Wall upon wall and tower upon tower
// climb a spur of the Ashen Mountains. An iron bridge crosses the abyss to the
// western gate, on the road to the Mountain.
export function baradDur(kit) {
  const {detail,at,quad,face,block,drum,pane,ribbon,land,loft}=shapes(kit)
  const rand=dice(1600), oct=detail?5:3
  // The symbol on the globe needs lighter stone to show its shape.
  const black=detail?0x1b1a1e:0x3a3740, iron=detail?0x27252a:0x524d57, pit=0x0a090b, ember=0xe8481c, blaze=0xff8a34
  const peaks=[[-1.75,-.7,1.0,1.15],[-1.45,-1.55,1.1,1.1],[-.55,-1.95,.85,1.0],[-1.75,.45,.5,.8],[.75,-1.95,.55,.85],[-.75,-1.0,.36,.7]]
  const plain=.115, rock=.225
  const reach=(x,z)=>{
    const a=Math.atan2(x,z)
    return Math.hypot(x,z)*(1+.05*Math.sin(3*a+.7)+.035*Math.sin(7*a)+.02*Math.sin(13*a+2))
  }
  const ground=(x,z)=>{
    const r=reach(x,z), rough=ridges(x*3.4,z*3.4,oct)
    const mass=summit(peaks,x+.08*noise(x*2.6,z*2.6),z+.08*noise(z*2.6+5,x*2.6))
    // A pedestal of broken rock, then the chasm, then the ash plain.
    const pedestal=lerp(rock,-.2,smoothstep(r,.47,.68))+rough*.035*smoothstep(r,.44,.5)
    // The plain sinks away on every side into the ash of Gorgoroth.
    const beyond=lerp(-.1,plain,smoothstep(r,.7,.83))*(1-smoothstep(r,.86,1.42))-.03*smoothstep(r,1.0,1.4)+rough*.026*smoothstep(r,.78,.9)
    let h=Math.max(pedestal,beyond,r<.85?.012:-1)
    h=Math.max(h,(mass+rough*(.02+.24*mass))*smoothstep(r,.74,.95))
    return h-.6*smoothstep(Math.hypot(x*.95+.1,z+.25),1.15,1.95)
  }
  const heat=(x,z)=>smoothstep(reach(x,z),.6,.66)*(1-smoothstep(reach(x,z),.74,.8))
  if (detail) land([-2.05,1.75,-2.3,1.6],180,184,ground,(x,y,z)=>{
    const r=reach(x,z)
    return [lerp(.6+.1*noise(x*7,z*7)-.15*heat(x,z),1,smoothstep(r,.84,1.3)),r<.8?1:-.5+1.1*smoothstep(y,.16,.4),.85*(1-smoothstep(r,.95,1.35))]
  },-.45)
  else drum(0,-.03,0,.6,.48,rock+.03,0x5a4d48,ROCK,16,false)
  if (detail) {
    // Fire at the bottom of the abyss.
    const n=260, bank=k=>{
      const a=k*tau/n
      let d=.4
      while (reach(Math.sin(a)*d,Math.cos(a)*d)<.7+.012*noise(k*.05,4)) d+=.002
      const w=.006+.022*Math.max(0,.45+.7*noise(k*.06,3)+.3*noise(k*.21,8))
      return [-w,-w*.4,w*.4,w].map(o=>[Math.sin(a)*(d+o),.0215,Math.cos(a)*(d+o)])
    }
    for (let k=0;k<n;k++) {
      const p=bank(k), q=bank((k+1)%n), hot=noise(k*.13,21)
      for (let j=0;j<3;j++) quad(p[j],p[j+1],q[j+1],q[j],j===1?(hot>.1?0xd9591c:0xb23a10):(hot>.3?0x7a200a:0x4a1408),LAMP)
    }
  }

  const shaft=blackTowers({detail,at,face,drum,pane,loft},rand,{black,iron,pit,ember,blaze})

  // Ring behind ring, each higher than the last.
  const tiers=detail ? [[.435,30,.018,.075],[.365,24,.021,.135],[.295,19,.024,.225],[.228,14,.027,.34],[.165,10,.029,.48]]
    : [[.42,12,.034,.09],[.3,9,.042,.22],[.19,7,.046,.42]]
  for (const [i,[radius,count,r,h]] of tiers.entries()) {
    const spots=Array.from({length:count},(_,k)=>{
      const a=(k+.32*(rand()-.5)+(i%2)*.5)*tau/count, d=radius*(1+.06*(rand()-.5))
      return [Math.sin(a)*d,Math.cos(a)*d,h*(.78+.5*rand()),a]
    })
    // Each terrace stands on a drum of masonry with its own battlement.
    const base=i ? rock+tiers[i-1][3]*.62 : rock-.02
    drum(0,rock-.05,0,radius*1.045,radius*.985,base-rock+.05+h*.3,i%2?black:iron,JET,detail?count*2:count,false)
    if (detail) for (let k=0;k<count*4;k++) at(0,base+h*.3,0,k*tau/count/4,1,()=>block(0,0,radius*.965,.0085,.0095,.006,iron,JET))
    for (const [k,[x,z,top,a]] of spots.entries()) {
      if (i===0 && Math.cos(a)>.965) continue
      shaft(x,z,r*(.82+.4*rand()),rock-.03,base+top,a,{sides:k%3?6:4+(k%2)*4})
      if (!detail) continue
      // Curtain walls hang between neighbouring towers.
      const [u,v,,b]=spots[(k+1)%count]
      if (i===0 && Math.cos(b)>.965) continue
      const n=Math.hypot(u-x,v-z), crest=base+Math.min(top,spots[(k+1)%count][2])*.62
      at((x+u)/2,0,(z+v)/2,Math.atan2(u-x,v-z),1,()=>{
        block(0,rock-.03,0,.013,crest-rock+.03,n,black,JET)
        block(0,crest,0,.017,.005,n,iron,JET)
        for (let j=0;j<5;j++) block(.006,crest+.005,(j/4-.5)*n*.86,.004,.0065,n*.09,iron,JET)
        at(.0067,0,0,tau/4,1,()=>{ for (let j=0;j<3;j++) { const glow=rand()<.22; pane((j-1)*n*.24,crest-.024-.02*rand(),.0002,.0028,.0095,glow?ember:pit,glow?LAMP:0) } })
      })
    }
  }

  // The Dark Tower itself.
  const n=8, high=1.13
  const body=[[.118,rock],[.112,.44],[.098,.66],[.083,.86],[.071,1.02],[.066,high]]
  loft(body.map(([r,y])=>polygon(0,0,r,n,tau/16,y)),black,JET,false)
  const across=y=>{ let k=1; while (k<body.length-1 && y>body[k][1]) k++; const [a,b]=[body[k-1],body[k]]; return lerp(a[0],b[0],clamp((y-a[1])/(b[1]-a[1]),0,1)) }
  for (const y of [.5,.66,.8,.93,1.04]) {
    const r=across(y)
    drum(0,y-.012,0,r*1.0,r*1.17,.012,iron,JET,n,false)
    drum(0,y,0,r*1.17,r*1.17,.008,iron,JET,n,false)
    if (detail) for (let k=0;k<n*3;k++) at(0,y+.008,0,k*tau/n/3,1,()=>drum(0,0,r*1.08,.0045,0,.017+.012*(k%3===0),black,JET,4,false))
  }
  for (let k=0;k<n;k++) at(0,0,0,k*tau/n,1,()=>{
    // Great ribs rise the full height and break out as pinnacles.
    const lift=[.94,.76,1.03,.7][k%4], foot=.128
    loft([[rock,foot,.026],[lift*.62,foot*.9,.02],[lift,across(lift)+.012,.0135]].map(([y,z,w])=>[[-w*.45,y,z-.03],[-w*.45,y,z+w*.4],[0,y,z+w],[w*.45,y,z+w*.4],[w*.45,y,z-.03]].reverse()),iron,JET)
    drum(0,lift,across(lift)+.012,.0115,0,.085,black,JET,5,false)
    if (!detail) return
    at(0,0,0,tau/n/2,1,()=>{
      const flat=Math.cos(Math.PI/n)
      for (let j=0;j<24;j++) {
        const y=.4+j*.0305, w=across(y)*flat+.0012
        for (const s of [-1,1]) {
          const glow=rand()<.2
          pane(s*across(y)*.17,y,w,.0036,.0135,glow?(rand()<.4?blaze:ember):pit,glow?LAMP:0)
        }
      }
    })
  })
  // The iron crown, and the Window of the Eye below it, looking west.
  drum(0,high-.004,0,.066,.092,.03,iron,JET,n,false)
  drum(0,high+.026,0,.092,.09,.022,black,JET,n,false)
  for (let k=0;k<n;k++) at(0,0,0,k*tau/n+tau/16,1,()=>{
    const long=k%2?.15:.225, w=.017
    const blade=[[0,.074,1],[long*.42,.094,.78],[long*.75,.088,.42],[long,.07,.02]]
    loft(blade.map(([y,z,s])=>[[-w*s,high+.03+y,z],[0,high+.03+y,z+w*.9*s],[w*s,high+.03+y,z],[0,high+.03+y,z-w*.6*s]]),black,JET,false)
    if (detail) drum(0,high+.046,.062,.006,0,.05,iron,JET,4,false)
  })
  drum(0,high+.046,0,.034,.02,.075,black,JET,6,false)
  drum(0,high+.12,0,.02,0,.13,black,JET,6,false)
  at(0,high-.075,.0,0,1,()=>{
    const z=across(high-.05)*Math.cos(Math.PI/n)+.001
    block(0,-.02,z-.012,.054,.098,.016,iron,JET,.86)
    pane(0,-.012,z+.0046,.033,.08,0x3a0d06,0,true)
    pane(0,-.006,z+.0052,.0215,.066,ember,LAMP,true)
    pane(0,.002,z+.0058,.0095,.05,0xffc45a,LAMP,true)
    pane(0,.004,z+.0063,.0026,.044,pit)
  })

  // The western gate, and the bridge of iron over the abyss.
  at(0,0,.44,0,detail?1:1.5,()=>{
    block(0,rock-.09,.0,.13,.2,.06,iron,JET,.9)
    for (const s of [-1,1]) { shaft(s*.066,.012,.026,rock-.1,rock+.2,0,{sides:6}); if (detail) shaft(s*.036,.036,.011,rock-.06,rock+.115,0,{sides:4}) }
    block(0,rock-.02,.032,.058,.094,.012,black,JET,.9)
    pane(0,rock-.004,.0386,.042,.077,pit,0,true)
    pane(0,rock-.004,.0392,.034,.067,0x5a1c0e,METAL,true)
    if (!detail) return
    for (let k=-3;k<=3;k++) block(k*.0048,rock-.004,.0396,.0011,.061-.0035*k*k,.0011,0x4a464c,METAL)
    for (let k=1;k<4;k++) block(0,rock+.012*k,.0397,.033,.0012,.0011,0x4a464c,METAL)
  })
  if (!detail) return
  const from=.48, to=.9, deck=z=>lerp(rock-.004,plain+.012,smoothstep(z,from,to)), spans=30
  for (let k=0;k<spans;k++) {
    const a=lerp(from,to,k/spans), b=lerp(from,to,(k+1)/spans), z=(a+b)/2, y=(deck(a)+deck(b))/2, l=b-a
    const belly=.052*(1-(2*(z-from)/(to-from)-1)**2)
    block(0,y-.004,z,.036,.0055,l*1.05,0x2c2a2e,JET)
    for (const s of [-1,1]) {
      block(s*.0172,y+.0105,z,.0018,.0016,l*1.05,0x3d393d,METAL)
      block(s*.0172,y,a,.0018,.0125,.0018,0x3d393d,METAL)
      if (k%5===0) drum(s*.0172,y+.011,a,.0024,0,.017,0x3d393d,METAL,4,false)
      // Trusses hang below the deck and thin out towards the banks.
      block(s*.015,y-.006-belly,z,.003,.0032,l*1.1,0x2f2c30,JET)
      if (belly>.006) block(s*.015,y-.004-belly,a,.0022,belly,.0022,0x2f2c30,JET)
      if (k%2) { const q=[[s*.0162,y-.004-belly,a],[s*.0162,y-.004,b],[s*.0162,y-.0065,b],[s*.0162,y-.0065-belly,a]]; for (const f of [0,1]) quad(...(f?[...q].reverse():q),0x2f2c30,JET) }
    }
  }
  for (const s of [-1,1]) { shaft(s*.034,to+.004,.0115,plain-.03,plain+.085,0,{sides:4,lit:.3}); shaft(s*.034,from+.03,.0095,rock-.12,rock+.07,0,{sides:4,lit:.3}) }
  const road=curve([[0,to],[.02,1.05],[-.03,1.22],[.02,1.55]],.03)
  ribbon(road,.032,0x4b4340,ROCK,ground,.003)
  // Watch towers and camps on the ash.
  for (const [x,z] of [[.62,.78],[-.66,.8],[1.02,.1],[.92,-.55],[.35,1.12],[-.3,1.16]]) shaft(x,z,.014,ground(x,z)-.03,ground(x,z)+.085+.03*rand(),rand(),{sides:4+2*(rand()<.5),lit:.3})
  for (let k=0;k<150;k++) {
    const a=(rand()-.35)*2.6, r=.92+.3*rand(), x=Math.sin(a)*r, z=Math.cos(a)*r
    if (near(road,x,z)<.03) continue
    at(x,ground(x,z)-.002,z,rand()*tau,1,()=>{
      if (k%6===0) { drum(0,0,0,.004,.003,.0016,0x2a2422,ROCK,6,false); drum(0,.0014,0,.0022,.0004,.0045,blaze,LAMP,5,false) }
      else drum(0,0,0,.0075,0,.009,[0x3b3230,0x463a35,0x302a29][k%3],0,4,false)
    })
  }
}
