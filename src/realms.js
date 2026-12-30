import {STONE,TILE,METAL,LAMP,TIMBER,ROCK,LAND,WATER,FALL,THATCH,tau,clamp,lerp,smoothstep,
  dice,noise,ridges,summit,curve,along,shapes} from './shapes.js'

// Three places modelled at believable scale: a house is a house, and the hill,
// spur or ravine around it does the towering. Each front faces +Z. The light
// versions double as symbols on the globe, so they show the settlement larger
// and leave out most of the scenery.
// Minas Tirith. One unit is about 1,400 feet, which puts the Citadel 700 feet
// above the Gate and the White Tower 300 feet higher, as the book gives them.
export function minasTirith(kit) {
  const {detail,at,quad,face,block,drum,lathe,pane,pitch,conifer,broadleaf,ribbon,land}=shapes(kit)
  const rand=dice(3019)
  const pale=[0xddd7c9,0xd3cbba,0xc8bfad,0xe3ded2,0xc3b9a5,0xd6d2c8], roofs=[0x5e646a,0x6d7071,0x545b62,0x7a766e,0x6a6058,0x74797a]
  const wall=0xd8d2c4, coping=0xe4dfd4, black=0x35363a, shade=0x3c4147, paving=0xa79d8a
  const floor=[.004,.085,.165,.245,.325,.405,.49]
  const radius=[1,.845,.7,.565,.435,.315,.205]
  const centre=[0,-.015,-.04,-.065,-.09,-.115,-.14]
  // The gates turn one way and then the other, so the road crosses the city.
  const gates=[0,-.62,.7,-.68,.76,-.74,.8]
  const place=(i,a,r=radius[i])=>[Math.sin(a)*r,centre[i]+Math.cos(a)*r]

  // Mindolluin: a narrow shoulder meets the city at its fifth wall.
  const peaks=[[.04,-1.75,1.55,1.75],[0,-.74,.66,.86],[-.85,-1.4,.95,1.25],[.92,-1.45,1.0,1.25],[-1.45,-1.05,.46,.95],[1.4,-1.0,.4,.9]]
  const mountain=(x,z)=>{
    if (!detail) return -1
    const h=summit(peaks,x+.07*noise(x*2.3,z*2.3),z+.07*noise(z*2.1+7,x*2.1))
    return h-.1*smoothstep(z,-.55,.1)+ridges(x*2.4,z*2.4,detail?5:3)*(.03+.21*h)*smoothstep(-z,.25,.8)-.02
      -.6*smoothstep(Math.hypot(x*.95,z+1.35),1.5,2.6)-.9*smoothstep(z,-.45,.0)*smoothstep(Math.abs(x),.95,1.3)
  }
  if (detail) land([-2.35,2.35,-3.1,.1],168,114,mountain,
    (x,y)=>[1+.8*smoothstep(y+.07*noise(x*5,y*7),.86,1.0),smoothstep(y,.12,.5)],-.55)
  const free=(x,z,y)=>mountain(x,z)<y

  // The keel: a spur of living rock, sharp as a ship's prow, dressed at the top.
  const deck=floor[6], stern=.0
  const half=s=>.0007+.066*(1-s**2.6), prow=y=>.79+.055*(Math.max(0,y)/deck)**1.6
  const keel=(x,z,m=.02)=>z>stern && z<.86 && Math.abs(x)<half(clamp((z-stern)/.82,0,1))+m
  function spur() {
    const rows=detail?20:5, columns=detail?26:7
    for (const side of [-1,1]) {
      const at3=(row,k)=>{
        const y=deck*row/rows, s=k/columns, z=lerp(stern,prow(y),s)
        const rough=(1-smoothstep(y,deck*.8,deck*.97))*.013*Math.sin(Math.PI*Math.min(1,s*1.02))
        return [side*(half(s)+rough*(noise(z*19,y*9+side*9)+.45*noise(z*43,y*21))),y,z]
      }
      for (let row=0;row<rows;row++) for (let k=0;k<columns;k++) {
        const a=at3(row,k), b=at3(row,k+1), c=at3(row+1,k+1), d=at3(row+1,k)
        const dressed=row>=rows*.86
        const tone=dressed ? wall : 0xb3ab9c
        if (side>0) quad(b,a,d,c,tone,dressed?STONE:ROCK)
        else quad(a,b,c,d,tone,dressed?STONE:ROCK)
      }
      // The walk along the top, behind a battlement.
      for (let k=0;k<columns;k++) {
        const s=k/columns, t=(k+1)/columns, z=lerp(stern,prow(deck),s), w=lerp(stern,prow(deck),t)
        const a=side*half(s), b=side*half(t), inner=.86
        const strip=[[0,deck,z],[0,deck,w],[b,deck,w],[a,deck,z]]
        quad(...(side>0 ? strip : strip.reverse()),paving,STONE)
        const h=deck+.013
        const out=[[a,deck,z],[b,deck,w],[b,h,w],[a,h,z]], back=[[a*inner,deck,z],[b*inner,deck,w],[b*inner,h,w],[a*inner,h,z]]
        const cap=[[a,h,z],[b,h,w],[b*inner,h,w],[a*inner,h,z]]
        quad(...(side>0 ? out.reverse() : out),coping,STONE)
        quad(...(side>0 ? back : back.reverse()),coping,STONE)
        quad(...(side>0 ? cap.reverse() : cap),coping,STONE)
        if (detail && k%2===0) block((a+b)*.47,h,(z+w)/2,.007,.007,.011,coping)
      }
      // Lamplit mouths where the streets pass through the rock.
      for (let i=1;i<6;i++) {
        const z=centre[i]+radius[i]-.052, x=half((z-stern)/(prow(floor[i])-stern))
        at(side*(x+.004),floor[i],z,side*tau/4,1,()=>{
          block(0,0,-.006,.04,.037,.012,wall)
          pane(0,0,.0012,.026,.031,shade,0,true)
          if (detail) pane(0,.004,.002,.008,.01,0xffc56b,LAMP,true)
        })
      }
    }
  }
  spur()

  function rampart(i) {
    const r=radius[i], outer=i===0, n=Math.round(r*(detail?150:44))
    const foot=outer ? -.08 : floor[i-1]-.004, crest=outer ? .074 : floor[i]+.019
    const walk=crest-.007, inside=outer ? .0 : floor[i], tone=outer ? black : wall, lip=outer ? 0x44454a : coping
    for (let k=0;k<n;k++) {
      const a=k*tau/n, b=(k+1)*tau/n, m=(a+b)/2
      const [mx,mz]=place(i,m)
      if (!free(mx,mz,crest)) continue
      const gate=Math.cos(m-gates[i])>.9 ? Math.abs(Math.sin(m-gates[i]))*r : 1
      const ring=(angle,radial,y)=>{ const [x,z]=place(i,angle,radial); return [x,y,z] }
      const band=(r0,y0,r1,y1,color,finish=STONE)=>quad(ring(a,r0,y0),ring(b,r0,y0),ring(b,r1,y1),ring(a,r1,y1),color,finish)
      band(r+.006,foot,r,walk-.005,tone)
      band(r+.003,walk-.005,r+.003,crest,lip)
      band(r+.003,crest,r-.004,crest,lip)
      band(r-.004,crest,r-.004,walk,lip)
      band(r-.004,walk,r-.015,walk,paving)
      band(r-.015,walk,r-.015,inside,tone)
      if (!detail || gate<.05) continue
      at(mx,0,mz,m,1,()=>{
        // Merlons, loops, and shallow buttresses with blind arches between.
        const w=r*tau/n
        for (const s of [-.25,.25]) block(s*w,crest,-.0005,w*.27,.006,.007,lip)
        if (k%3===0) block(0,foot,.003,.0085,walk-foot-.011,.011,tone,STONE,.8)
        else if (!outer) pane(0,foot+.012,.0052,w*.56,(walk-foot)*.62,0xb9b1a1,STONE,true)
        if (k%3===1) pane(0,walk-.022,.0068,.0024,.009,shade)
      })
    }
    // Watch towers along the wall.
    const step=outer ? .27 : .34
    for (let a=gates[i]+step*.75;a<gates[i]+tau-step*.5;a+=step) {
      const [x,z]=place(i,a,r-.004)
      if (!free(x,z,crest) || keel(x,z,.03)) continue
      const size=(outer?.021:.0125)*(detail?1:1.4), sides=detail?10:6
      drum(x,foot,z,size*1.12,size,crest-foot+.014,tone,STONE,sides)
      drum(x,crest+.014,z,size*1.02,size*1.17,.006,lip,STONE,sides)
      drum(x,crest+.02,z,size*1.17,size*1.17,.006,lip,STONE,sides)
      if (detail) for (let k=0;k<7;k++) {
        const b=k*tau/7
        block(x+Math.sin(b)*size,crest+.026,z+Math.cos(b)*size,.006,.006,.006,lip)
      }
    }
    // Gatehouses. Only the Great Gate stands on the plain.
    const [x,z]=place(i,gates[i],r)
    if (i && !free(x,z,crest)) return
    at(x,outer ? 0 : floor[i-1],z,gates[i],outer?1.45:.8,()=>{
      const h=(crest-(outer?0:floor[i-1]))/(outer?1.45:.8)
      block(0,-.02,-.004,.07,h+.034,.036,outer?0x3d3e43:wall)
      block(0,h+.014,-.004,.076,.007,.042,lip)
      pane(0,0,.0148,.031,.048,shade,0,true)
      pane(0,0,.0156,.023,.041,0x57483a,TIMBER,true)
      for (const s of [-1,1]) {
        drum(s*.044,-.03,.006,.021,.018,h+.066,outer?0x3d3e43:wall,STONE,detail?10:6)
        drum(s*.044,h+.036,.006,.021,.021,.008,lip,STONE,detail?10:6)
        if (detail) for (let k=0;k<7;k++) block(s*.044+Math.sin(k*tau/7)*.018,h+.044,.006+Math.cos(k*tau/7)*.018,.006,.006,.006,lip)
        if (detail) for (const y of [.03,.055]) pane(s*.044,y,.0265,.003,.012,shade)
      }
      if (detail) for (const s of [-.021,-.007,.007,.021]) block(s,h+.021,.013,.008,.006,.006,lip)
    })
  }

  function dwelling(w,d,h) {
    const tone=pale[Math.floor(rand()*pale.length)], tiles=roofs[Math.floor(rand()*roofs.length)]
    const kind=rand()
    block(0,-.006,0,w,h+.006,d,tone,STONE,1,kind>.86)
    if (kind<.52) at(0,h,0,tau/4,1,()=>pitch(0,0,0,d*1.12,d*(.42+.2*rand()),w*1.05,tiles,TILE,{gable:tone}))
    else if (kind<.74) pitch(0,h,0,w*1.12,w*(.36+.2*rand()),d*1.06,tiles,TILE,{gable:tone})
    else if (kind<.86) at(0,h,0,tau/4,1,()=>pitch(0,0,0,d*1.1,d*.36,w*1.08,tiles,TILE,{hip:d*.45}))
    else if (detail) {
      // Flat roof behind a parapet, some with a small belvedere.
      for (const s of [-1,1]) block(0,h,s*d*.46,w,.0032,d*.08,tone)
      if (rand()>.4) { block(w*.2,h,-d*.1,w*.4,.009,d*.45,tone); pitch(w*.2,h+.009,-d*.1,w*.46,.005,d*.5,tiles) }
    }
    if (!detail) return
    const storeys=Math.max(1,Math.round(h/.0115)), bays=Math.max(2,Math.round(w/.0085))
    for (let s=0;s<storeys;s++) for (let k=0;k<bays;k++) {
      if (rand()<.16) continue
      const x=(k+.5)/bays*w-w/2, lit=rand()<.05
      pane(x,s*h/storeys+.0035,d/2+.0006,.0027,.0058,lit?0xffc56b:shade,lit?LAMP:0,s===0)
    }
    for (const side of [-1,1]) at(side*w/2,0,0,side*tau/4,1,()=>pane(0,h*.5,.0006,.0026,.0052,shade))
    if (kind<.74 && rand()>.45) block(w*.28,h,-d*.12,.0036,d*.5+.002,.0036,tone)
  }

  for (let i=0;i<7;i++) {
    // Streets and courts, paved in the same stone as the walls.
    const n=detail?72:28, y=floor[i], c=centre[i], r=radius[i]-.012
    for (let k=0;k<n;k++) {
      const a=k*tau/n, b=(k+1)*tau/n
      face([[0,y,c],[Math.sin(a)*r,y,c+Math.cos(a)*r],[Math.sin(b)*r,y,c+Math.cos(b)*r]],paving,STONE)
    }
    rampart(i)
    if (i===6) break
    const depth=radius[i]-radius[i+1], rows=detail ? (depth>.125?3:2) : 1
    for (let row=0;row<rows;row++) {
      const reach=radius[i]-(detail ? [.041,.078,.113][row] : depth*.5)-(rows===2?.004:0)
      const plot=detail?.0315:.085, count=Math.floor(tau*reach/plot)
      for (let k=0;k<count;k++) {
        const a=(k+.35*rand())*tau/count, t=rand()
        const x=Math.sin(a)*reach, z=c+Math.cos(a)*reach
        const next=Math.hypot(x,z-centre[i+1])-radius[i+1]
        if (next<.021 || !free(x,z,y+.012) || keel(x,z,.028)) continue
        const gap=g=>Math.cos(a-g)>.8 ? Math.abs(Math.sin(a-g))*reach : 1
        // Keep the wide court behind the Great Gate and the lanes at each gate.
        if (gap(gates[i])<(i?.034:.105) || gap(gates[i+1])<.036) continue
        const w=plot*(.68+.24*rand()), d=(detail?.021:.055)+.007*rand()
        const h=(detail?.017:.03)+.022*rand()**1.6+(row===rows-1?.006:0)
        at(x,y,z,a+(rand()-.5)*.12,1,()=>{
          if (!detail) return dwelling(w,d,h)
          if (t<.055) {
            // Gardens and small squares.
            broadleaf(-.005,0,0,.022+.01*rand(),0x54613a)
            conifer(.008,0,.002,.027+.012*rand(),0x32462f)
          } else if (t<.095) {
            // Slender towers above the roofs.
            const top=.052+.034*rand()
            block(0,-.004,0,.0135,top,.0135,wall,STONE,.86)
            block(0,top-.006,0,.0148,.004,.0148,coping)
            for (const yaw of [0,tau/4,-tau/4]) at(0,0,0,yaw,1,()=>pane(0,top-.018,.0064,.0032,.0085,shade,0,true))
            drum(0,top-.002,0,.0098,0,.017+.012*rand(),roofs[k%3],TILE,4,false)
          } else if (t<.12) {
            // A hall with a leaded dome.
            block(0,-.004,0,.028,.024,.025,coping)
            drum(0,.02,0,.0115,.0112,.007,coping,STONE,12)
            lathe(0,.027,0,[[.012,0],[.0112,.0045],[.0083,.0085],[.004,.0112],[.0009,.012],[0,.017]],0x84908f,METAL,12)
            for (const s of [-1,0,1]) pane(s*.0082,0,.0132,.0042,.013,shade,0,true)
          } else dwelling(w,d,h)
        })
      }
    }
  }
  // The Houses of Healing, in their garden on the sixth circle.
  if (detail) at(...((q)=>[q[0],floor[5],q[1]])(place(5,-1.25,.262)),-1.25,1,()=>{
    block(0,0,-.004,.075,.017,.02,coping)
    at(0,.017,-.004,tau/4,1,()=>pitch(0,0,0,.023,.011,.078,roofs[0],TILE,{gable:coping}))
    for (let k=-4;k<=4;k++) pane(k*.0078,.002,.0066,.0034,.011,shade,0,true)
    for (let k=-3;k<=3;k++) broadleaf(k*.0105,0,.017,.012+.004*(k%2),0x58663c)
  })

  // The Citadel: a green court with the fountain, then the hall and the tower.
  at(0,deck,-.14,0,1,()=>{
    const marble=0xe9e6dd, lead=0x6b757c
    drum(0,.0,.115,.052,.052,.0012,0x5f7441,0,detail?28:10)
    drum(0,.001,.115,.013,.013,.003,coping,STONE,detail?16:8)
    drum(0,.004,.115,.0105,.0105,.0006,0x5b7f8a,WATER,detail?16:8)
    // The Hall of the Kings, with lower aisles and buttresses.
    block(0,0,.0,.074,.021,.112,marble)
    block(0,.02,.0,.045,.021,.112,marble)
    pitch(0,.041,.0,.051,.024,.118,lead,TILE,{gable:marble})
    for (const s of [-1,1]) {
      face([[s*.039,.02,s*.058],[s*.039,.02,-s*.058],[s*.022,.03,-s*.058],[s*.039,.02,s*.058],[s*.022,.03,-s*.058],[s*.022,.03,s*.058]],lead,TILE)
      if (detail) for (let k=0;k<7;k++) {
        const z=-.048+k*.016
        block(s*.039,0,z,.006,.026,.004,coping,STONE,.7)
        at(s*.0372,0,z+.008,s*tau/4,1,()=>pane(0,.004,.0004,.0055,.0135,shade,0,true))
        at(s*.0226,.03,z+.008,s*tau/4,1,()=>pane(0,0,.0003,.004,.0095,shade,0,true))
      }
      drum(s*.031,0,.056,.0062,.0052,.057,marble,STONE,8)
      drum(s*.031,.057,.056,.0062,0,.018,lead,TILE,8)
      // The King's house and the lodging of the guards.
      at(s*.118,0,.0,s*-.12,1,()=>{
        block(0,0,0,.036,.022,.088,pale[s>0?0:3])
        pitch(0,.022,0,.04,.014,.092,roofs[s>0?2:1],TILE,{gable:marble})
        if (detail) for (let k=0;k<6;k++) at(-s*.018,0,-.034+k*.0136,-s*tau/4,1,()=>{
          pane(0,.002,.0006,.0045,.009,shade,0,true)
          pane(0,.0135,.0006,.003,.0055,shade)
        })
      })
      if (detail) for (const z of [.086,.104,.122,.14]) conifer(s*.07,0,z,.019,0x33482f)
    }
    if (detail) {
      pane(0,0,.0568,.015,.026,shade,0,true)
      pane(0,.044,.0574,.009,.013,0x3a536b,0,true)
      for (const s of [-1,1]) pane(s*.0165,.006,.0567,.006,.022,shade,0,true)
    }
    for (let k=0;k<4;k++) block(0,0,.058+k*.003,.026-.001*k,.0048-.0012*k,.003,coping)
    // The Tower of Ecthelion, three hundred feet to its pinnacle.
    at(0,0,-.052,0,1,()=>{
      const n=detail?8:6
      drum(0,0,0,.031,.0265,.058,marble,STONE,n,false)
      drum(0,.058,0,.0285,.0285,.004,coping,STONE,n,false)
      drum(0,.062,0,.0235,.0198,.062,marble,STONE,n,false)
      drum(0,.124,0,.0198,.0255,.007,coping,STONE,n,false)
      drum(0,.131,0,.0255,.0255,.006,coping,STONE,n,false)
      drum(0,.137,0,.0165,.0142,.03,marble,STONE,n,false)
      drum(0,.167,0,.0168,.0168,.003,coping,STONE,n,false)
      drum(0,.17,0,.0152,.0016,.037,0xd4d9da,TILE,n,false)
      drum(0,.205,0,.0014,0,.017,0xe8e4d6,METAL,5)
      for (let k=0;k<(detail?8:4);k++) at(0,0,0,(k+(detail?0:.5))*tau/(detail?8:4),1,()=>{
        if (!detail) return drum(0,.13,.021,.004,0,.03,marble,STONE,4)
        // Panels of tall windows between ribs that end in pinnacles.
        pane(0,.012,.0283,.0055,.038,shade,0,true)
        pane(0,.07,.0214,.0048,.044,shade,0,true)
        pane(0,.142,.0148,.004,.02,shade,0,true)
        at(0,0,0,tau/16,1,()=>{
          block(0,0,.0305,.0055,.066,.0058,coping,STONE,.72)
          drum(0,.066,.0305,.0026,0,.016,marble,STONE,4,false)
          block(0,.062,.0232,.0036,.066,.0036,coping,STONE,.8)
          drum(0,.137,.0243,.0027,.002,.014,marble,STONE,5)
          drum(0,.151,.0243,.0024,0,.016,0xd4d9da,TILE,5)
        })
      })
    })
    if (!detail) return
    // The White Tree beside the water, small under the great tower.
    drum(.018,.001,.128,.0012,.0006,.011,0xd9d4c8,TIMBER,5)
    for (let k=0;k<5;k++) drum(.018+Math.sin(k*1.26)*.0036,.009+.001*(k%2),.128+Math.cos(k*1.26)*.0036,.0026,0,.006,0xeeeae0,0,5)
  })

  // The road to the Gate, and a few orchards under the walls.
  ribbon(curve([[0,.985],[.03,1.035],[.14,1.05],[.3,1.02],[.48,.945],[.64,.86]]),.026,0x8d8069,ROCK,()=>.002)
  if (detail) for (let k=0;k<130;k++) {
    const a=(rand()-.5)*4.1, r=1.05+.17*rand()
    // The river runs close under the Gate, and the road follows its bank.
    if (a>-.5 && a<1.05) continue
    if (noise(a*4,r*3)<-.1) continue
    const x=Math.sin(a)*r, z=Math.cos(a)*r
    if (rand()<.45) conifer(x,-.004,z,.028+.02*rand(),[0x2e4229,0x38502f][k%2])
    else broadleaf(x,-.004,z,.024+.016*rand(),[0x4f5f34,0x5d6b3b,0x47562f][k%3])
  }
}

// Edoras. One unit is about 250 metres: a steep green hill, a hall fifty metres
// long on its crown, and a town of timber houses inside the dike and fence.
export function edoras(kit) {
  const {detail,at,quad,face,block,drum,pane,pitch,conifer,broadleaf,ribbon,land}=shapes(kit)
  const rand=dice(2510)
  const timber=0x5f4835, dark=0x3b2d23, gilt=0xc39a4b, straw=0xc9a75c, stone=0x9a9384, green=0x3d5a41
  const thatch=[0x9b8657,0x8c7a53,0xa58f5e,0x7f7150,0x94855f]
  // Distance from the crown in hill-lengths. The town lies on the long front slope.
  const reach=(x,z)=>{
    const u=x+.05*noise(x*3,z*3+4), v=z+.05*noise(z*3-8,x*3)
    return Math.hypot(u/.68,(v+.14)/(v>-.14 ? .92 : .58))
  }
  const crown=.37, hall=-.17
  const hill=(x,z)=>{
    const e=reach(x,z), back=smoothstep(-z,-.05,.35), flank=Math.max(back,smoothstep(Math.abs(x),.28,.55))
    let h=crown*1.04*(1-smoothstep(e,.1,1.02))**lerp(1,.8,flank)
    // Crags break through the turf on the steep sides.
    h+=flank*smoothstep(e,.3,.6)*(1-smoothstep(e,.8,1.02))*.06*ridges(x*4.3,z*4.3,detail?4:2)
    h+=.010*noise(x*7,z*7)*smoothstep(e,.12,.3)*(1-smoothstep(e,.9,1.1))
    // Dike and bank around the town.
    h+=.011*Math.exp(-(((e-.715)/.022)**2))-.017*Math.exp(-(((e-.775)/.024)**2))
    // The levelled terrace that carries the hall.
    const out=Math.max(Math.abs(x)-.088,Math.abs(z-hall)-.158)
    h=lerp(crown,h,smoothstep(out,.0,.05))
    // The foot of the hill runs out into the fields in folds, not in a ring.
    h+=.016*(noise(x*4.6,z*4.6+9)+.5*noise(x*11,z*11))*smoothstep(e,.84,1.0)
    return h-.09*smoothstep(e,.98,1.35)
  }
  const road=curve([[-.02,1.42],[.03,1.2],[-.01,1.0],[.0,.82],[.0,.6],[.015,.5],[.1,.42],[.13,.33],[.03,.26],[-.08,.21],[-.07,.13],[0,.075],[0,.035]],detail?.012:.05)
  const roadside=(x,z)=>along(road,x,z).d
  land([-1.05,1.05,-1.0,1.25],detail?156:36,detail?168:38,hill,(x,y,z)=>{
    const e=reach(x,z)
    // Trodden ground between the houses, darker in the ditch.
    return [1-.16*(1-smoothstep(e,.45,.72))-.2*Math.exp(-(((e-.775)/.03)**2)),-.9*Math.exp(-(((e-.745)/.06)**2))]
  })
  ribbon(road,.021,0xa59a83,STONE,(x,z)=>Math.max(0,hill(x,z)),.0022)
  // A clear stream falls beside the road in a stone channel.
  if (detail) {
    const rill=road.slice(Math.floor(road.length*.28),road.length-6).map(([x,z],k,all)=>{
      const [u,v]=all[Math.min(all.length-1,k+1)], [a,b]=all[Math.max(0,k-1)], n=Math.hypot(u-a,v-b)||1
      return [x+(v-b)/n*.0145,z-(u-a)/n*.0145]
    })
    ribbon(rill,.0062,0x8c867a,STONE,hill,.002)
    ribbon(rill,.0036,0x6f97a0,WATER,hill,.0032)
  }

  const fence=.70, bearing=(a,e)=>{
    let lo=0, hi=1.4
    for (let k=0;k<24;k++) { const m=(lo+hi)/2; if (reach(Math.sin(a)*m,-.14+Math.cos(a)*m)<e) lo=m; else hi=m }
    return [Math.sin(a)*lo,-.14+Math.cos(a)*lo]
  }
  const gate=bearing(0,fence)
  const stakes=detail?430:80
  for (let k=0;k<stakes;k++) {
    const a=k*tau/stakes, [x,z]=bearing(a,fence)
    if (Math.hypot(x-gate[0],z-gate[1])<.034) continue
    const r=detail?.0043:.016, h=(detail?.027:.03)+.004*rand(), y=hill(x,z)
    drum(x,y-.012,z,r,r*.92,h+.012,k%3?timber:0x6d533c,TIMBER,4,false,a)
    drum(x,y+h,z,r*.92,0,r*1.7,k%2?0x7a6148:timber,TIMBER,4,false,a)
  }
  // Watch towers on the fence, thatched like the houses.
  function post(x,z,yaw,tall) {
    at(x,hill(x,z),z,yaw,detail?1:1.5,()=>{
      block(0,-.02,0,.021,tall+.02,.021,timber,TIMBER,.92)
      block(0,tall,0,.027,.010,.027,0x6d533c,TIMBER)
      if (detail) for (const s of [0,1,2,3]) at(0,0,0,s*tau/4,1,()=>pane(0,tall+.0105,.0118,.016,.007,dark))
      block(0,tall+.01,0,.021,.008,.021,timber,TIMBER)
      drum(0,tall+.017,0,.023,0,.02,thatch[1],THATCH,4,false)
    })
  }
  for (const a of [.62,1.25,2.0,2.75,-.62,-1.25,-2.0,-2.75]) post(...bearing(a,fence-.012),a,.04)
  at(gate[0],hill(...gate),gate[1],0,detail?1:1.5,()=>{
    for (const s of [-1,1]) at(s*.026,0,0,0,1,()=>{
      block(0,-.02,0,.017,.071,.022,timber,TIMBER,.93)
      drum(0,.05,0,.0185,0,.02,straw,THATCH,4,false)
    })
    block(0,.034,0,.04,.008,.014,0x6d533c,TIMBER)
    pitch(0,.042,0,.02,.010,.046,thatch[0],THATCH,{gable:timber})
    for (const s of [-1,1]) at(s*.0175,0,.004,s*1.05,1,()=>block(s*-.007,0,0,.014,.03,.0022,dark,TIMBER))
  })

  // Longhouses with steep thatch, set along the slope and turned to the paths.
  function house(len,wide,rise) {
    const roof=thatch[Math.floor(rand()*thatch.length)], tall=.0085+.003*rand()
    block(0,-.022,0,wide,tall+.022,len,rand()<.3?0x8b7f6d:timber,rand()<.3?STONE:TIMBER)
    pitch(0,tall-.0022,0,wide*1.34,rise,len*1.1,roof,THATCH,{gable:0x6d533c})
    if (!detail) return
    block(0,tall+rise-.0034,0,.0026,.0024,len*1.12,0x6a5a3e,TIMBER)
    for (const s of [-1,1]) {
      // Crossed gable boards.
      for (const t of [-1,1]) face([[t*.0012,tall+rise-.004,s*len*.556],[t*.0036,tall+rise-.002,s*len*.556],[-t*.0036,tall+rise+.0055,s*len*.556]],0x6d533c,TIMBER)
    }
    for (const s of [-1,1]) at(0,0,0,s<0?Math.PI:0,1,()=>{
      pane(0,-.004,len/2+.0006,.0048,.0125,dark)
      if (rand()<.35) pane(wide*.3,.003,len/2+.0006,.003,.003,0xffb95e,LAMP)
    })
    for (const s of [-1,1]) at(s*wide/2,0,0,s*tau/4,1,()=>{ for (const k of [-.28,.28]) pane(k*len,.0015,.0006,.0032,.0034,dark) })
  }
  const homes=[], wanted=detail?190:34
  for (let k=0;k<9000 && homes.length<wanted;k++) {
    const e=.2+.47*Math.sqrt(rand()), a=(rand()-.5)*tau, [x,z]=bearing(a,e)
    const slope=Math.hypot(hill(x+.01,z)-hill(x-.01,z),hill(x,z+.01)-hill(x,z-.01))/.02
    if (slope>.8 || roadside(x,z)<.027) continue
    if (Math.abs(x)<.125 && Math.abs(z-hall)<.205) continue
    const len=.036+.024*rand()**2, wide=.017+.005*rand()
    if (homes.some(h=>Math.hypot(h.x-x,h.z-z)<(h.len+len)*.47+.004)) continue
    homes.push({x,z,len})
    // Ridges run across the slope, as they do in hill towns.
    const downhill=Math.atan2(hill(x-.01,z)-hill(x+.01,z),hill(x,z-.01)-hill(x,z+.01))
    at(x,hill(x,z),z,downhill+tau/4+(rand()-.5)*.5,detail?1:1.7,()=>house(len,wide,.0145+.004*rand()))
  }
  if (detail) for (const {x,z,len} of homes) if (rand()<.42) {
    // Woodpiles, pens and kitchen gardens.
    const a=rand()*tau, u=x+Math.sin(a)*len*.72, v=z+Math.cos(a)*len*.72
    if (roadside(u,v)<.02) continue
    if (rand()<.4) broadleaf(u,hill(u,v)-.002,v,.018+.01*rand(),0x56633a)
    else at(u,hill(u,v),v,a,1,()=>block(0,-.004,0,.012,.0075,.005,0x76604a,TIMBER))
  }

  // Meduseld. Low aisles, a tall clerestory and a roof that shines like gold.
  const size=detail?1:1.5
  at(0,crown,hall,0,size,()=>{
    const w=.074, len=.212, sill=.011
    block(0,-.03,.004,.114,.03+sill,.262,stone,STONE,.985)
    block(0,sill-.0012,.004,.118,.0026,.266,0xb0a998)
    // Broad stairs from the green to the porch.
    for (let k=0;k<(detail?9:3);k++) block(0,-.03,.137+k*(detail?.0034:.01),.046,.03+sill*(1-k/(detail?9:3)),detail?.0036:.011,0xada596)
    at(0,sill,-.008,0,1,()=>{
      block(0,0,0,w,.0165,len,timber,TIMBER)
      for (const s of [-1,1]) {
        // Aisle roofs lean against the nave.
        const e=len*.53, eave=[s*.0475,.0125], top=[s*.0225,.0355]
        const strip=[[eave[0],eave[1],s*e],[eave[0],eave[1],-s*e],[top[0],top[1],-s*e],[top[0],top[1],s*e]]
        quad(...strip,straw,THATCH)
        for (const t of [-1,1]) {
          const q=[[s*.037,.0125,t*len*.5],[s*.0225,.0125,t*len*.5],[s*.0225,.034,t*len*.5]]
          face(s*t>0 ? [q[0],q[2],q[1]] : q,timber,TIMBER)
        }
        if (!detail) continue
        for (let k=0;k<=12;k++) {
          // Raking timbers brace the long walls.
          const z=(k/12-.5)*len*.97
          quad([s*.0475,-.002,z-s*.0012],[s*.0475,-.002,z+s*.0012].map((c,i)=>i===2?z-s*-.0012:c),[s*.0378,.0148,z+s*.0012],[s*.0378,.0148,z-s*.0012],0x7b5c3e,TIMBER)
          block(s*.0376,0,z,.0026,.0165,.0032,0x7b5c3e,TIMBER)
          if (k<12) at(s*.0371,0,z+len*.0404,s*tau/4,1,()=>pane(0,.0062,.0006,.0045,.0052,dark))
          if (k<12) at(s*.0222,.036,z+len*.0404,s*tau/4,1,()=>pane(0,.0006,.0006,.0062,.0046,k%4===1?0xffb95e:dark,k%4===1?LAMP:0))
        }
      }
      block(0,.0165,0,.0445,.0262,len,timber,TIMBER)
      pitch(0,.0405,0,.068,.0395,len*1.13,straw,THATCH,{gable:0x6b4f37})
      block(0,.0786,0,.0034,.0028,len*1.14,gilt,METAL)
      // A louvre lets out the smoke of the long hearth.
      block(0,.071,-.012,.013,.0125,.04,timber,TIMBER)
      pitch(0,.0825,-.012,.021,.0105,.048,straw,THATCH,{gable:timber})
      for (const t of [-1,1]) at(0,0,0,t<0?Math.PI:0,1,()=>{
        const z=len*.565+.0008
        // Gilded bargeboards end in horse heads that cross above the ridge.
        for (const s of [-1,1]) {
          const board=[[s*.0352,.0385,z],[s*.0352,.0425,z],[-s*.0062,.0885,z],[-s*.0018,.0785,z]]
          quad(...(s>0 ? board : board.reverse()),gilt,METAL)
          if (!detail) continue
          const head=[[-s*.0062,.0885,z],[-s*.0018,.0835,z],[-s*.0128,.0905,z],[-s*.0098,.0945,z]]
          quad(...(s>0 ? head.reverse() : head),gilt,METAL)
        }
        if (!detail) return
        block(0,.0405,z-.0012,.06,.0022,.0018,gilt,METAL)
        drum(0,.052,z-.0006,.0052,.0052,.0007,green,0,10)
        face([[-.0035,.0525,z],[.0035,.0525,z],[0,.0592,z]],0xe4dfcf)
      })
      // The porch: carved and gilded posts before the doors.
      const front=len/2
      block(0,-.001,front+.0145,.066,.0016,.029,0xb0a998)
      for (const s of [-1,1]) {
        for (const u of detail?[.0125,.0285]:[.0285]) {
          block(s*u,0,front+.0245,.0042,.036,.0042,0x7b5c3e,TIMBER)
          if (detail) for (const y of [.002,.014,.03]) block(s*u,y,front+.0245,.0054,.0022,.0054,gilt,METAL)
        }
        if (detail) block(s*.0205,.006,front+.0245,.0165,.0014,.0016,timber,TIMBER)
      }
      block(0,.0355,front+.0245,.064,.0034,.0044,0x7b5c3e,TIMBER)
      if (detail) {
        pane(0,0,front+.0007,.0155,.0235,dark)
        for (const s of [-1,1]) {
          pane(s*.0036,.0005,front+.0013,.0064,.0218,0x6a4a31,TIMBER)
          for (const y of [.004,.0105,.017]) pane(s*.0036,y,front+.0017,.0058,.0011,0x393533,METAL)
          pane(s*.0235,.006,front+.0007,.0045,.009,0xffb95e,LAMP)
        }
      }
    })
    // The green banner of the Mark, beside the stairs.
    if (detail) for (const s of [-1,1]) at(s*.047,sill,.123,0,1,()=>{
      drum(0,0,0,.0011,.0008,.062,timber,TIMBER,5)
      const cloth=[[.001,.043],[.012,.0415],[.022,.044],[.0305,.042]]
      for (let k=1;k<cloth.length;k++) for (const flip of [0,1]) {
        const [a,b]=cloth[k-1], [c,d]=cloth[k], u=.0016*Math.sin(k*2), v=.0016*Math.sin(k*2+2)
        const q=[[a,b,u],[c,d,v],[c,d+.0165,v],[a,b+.0165,u]]
        quad(...(flip?q.reverse():q),k===2?0xd8d6c6:green)
      }
    })
  })

  // Mounds of the kings beside the road, seven on the west and nine on the east.
  for (const [side,count] of [[1,7],[-1,9]]) for (let k=0;k<count;k++) {
    const t=.83+k*(.052), x=side*(.075+.045*(k%2)+.01*rand()), z=t+.012*rand()
    const r=.026+.005*rand(), rings=detail?5:2, sides=detail?14:7, y=Math.max(-.02,hill(x,z))-.003
    for (let i=0;i<rings;i++) for (let j=0;j<sides;j++) {
      const p=(row,col)=>{
        const q=row/rows(rings), a=col*tau/sides
        return [[x+Math.sin(a)*r*Math.cos(q),y+r*.72*Math.sin(q),z+Math.cos(a)*r*1.15*Math.cos(q)],[Math.sin(a)*Math.cos(q),1.35*Math.sin(q)+.12,Math.cos(a)*Math.cos(q)]]
      }
      const a=p(i,j), b=p(i,j+1), c=p(i+1,j+1), d=p(i+1,j)
      // Simbelmyne whitens the western side.
      const bloom=detail && side*Math.sin((j+.5)*tau/sides)>.2 && rand()<.5
      const tone=detail ? [1.12,-4,0] : 0x6c7a4a
      const tones=detail ? [tone,tone,tone] : tone
      face([a[0],b[0],c[0]],bloom?0xe2e3d6:tones,bloom?0:LAND,[a[1],b[1],c[1]])
      if (i<rings-1) face([a[0],c[0],d[0]],tones,LAND,[a[1],c[1],d[1]])
    }
    if (detail) at(x,y,z,-side*tau/4,1,()=>block(0,0,r*.86,.0095,.0095,.006,stone))
  }
  function rows(n) { return n/(tau/4) }

  if (detail) for (let k=0;k<150;k++) {
    // Thorn and birch on the lower slopes.
    const a=rand()*tau, e=.84+.24*rand(), [x,z]=bearing(a,e)
    if (roadside(x,z)<.05 || z>.78 && Math.abs(x)<.17 || noise(x*5+3,z*5)<.02) continue
    if (rand()<.35) conifer(x,hill(x,z)-.004,z,.034+.02*rand(),0x33472d)
    else broadleaf(x,hill(x,z)-.004,z,.026+.018*rand(),[0x55653a,0x4b5a33,0x66723f][k%3])
  }
}

// Rivendell. One unit is about 160 metres. The Bruinen comes down a wooded
// cleft, and the house stands on a shelf above it, backed by cliffs.
export function rivendell(kit) {
  const {detail,at,quad,face,block,drum,lathe,pane,pitch,conifer,broadleaf,ribbon,land}=shapes(kit)
  const rand=dice(1697)
  const plaster=0xd4c8b0, ashlar=0xb9b09f, trim=0xe0d8c6, timber=0x6b5038, dusk=0x39434a
  const shingle=[0x5e6b69,0x6a6f69,0x55625f,0x77695a]
  const river=curve([[.42,-2.3],[.34,-1.5],[.20,-1.0],[.27,-.74],[.17,-.5],[.13,-.26],[.2,-.02],[.17,.22],[.05,.45],[.03,.68],[.1,.88],[.3,1.03],[.58,1.06],[.84,.98],[1.12,.93],[1.27,.96]],.05)
  // The bed drops over two ledges on its way down the valley.
  const bed=z=>.012+.10*(1-smoothstep(z,-.66,-.6))+.055*(1-smoothstep(z,.05,.11))+.05*(1-smoothstep(z,-1.4,.8))
  const shelf=.215
  const peaks=[[-.86,-.78,.92,1.05],[-.98,-.22,.78,.9],[-.86,.34,.5,.8],[.8,-.95,.86,.95],[1.0,-.38,.7,.85],[.86,.2,.46,.75],[-.1,-1.62,1.05,1.0],[-.42,.62,.27,.6],[.55,.66,.25,.6]].map(([x,z,h,r])=>detail ? [x,z,h,r] : [x*.86,z*.7,h*.62,r*.72])
  const cache=new Map(), slopes=new Map()
  const nearRiver=(x,z)=>{
    const key=Math.round(x*2000)*100003+Math.round(z*2000)
    if (!cache.has(key)) cache.set(key,along(river,x,z))
    return cache.get(key)
  }
  // Trees, paths and streams all ask for the same heights, so keep them.
  const valley=(x,z)=>{
    const key=Math.round(x*4000)*100003+Math.round(z*4000)
    let h=slopes.get(key)
    if (h===undefined) slopes.set(key,h=carve(x,z))
    return h
  }
  const carve=(x,z)=>{
    const {d,near,side}=nearRiver(x,z), y=bed(near)
    const rough=ridges(x*3.1,z*3.1,detail?5:3)
    const mass=summit(peaks,x+.09*noise(x*2.6,z*2.6),z+.09*noise(z*2.6+5,x*2.6))
    const yard=(shelf+.1)*(1-smoothstep(Math.hypot(x+.16,z),.44,.78))
    const open=smoothstep(z,.45,1.15)
    let h
    if (side<0) {
      // The house side: a gorge wall, a broad shelf, then the cliff.
      const wide=.60-.3*smoothstep(-z,.34,.8)-.3*smoothstep(z,.36,.7)+.03*noise(z*6,2)
      const wall=smoothstep(d,.03,.066)*(shelf-y)
      h=y+wall+Math.max(0,d-wide)*(3.4+1.1*rough)+.006*noise(x*9,z*9)*smoothstep(d,.1,.2)
    } else h=y+smoothstep(d,.028,.085)*lerp(.15,.07,smoothstep(-z,.0,.5))+Math.max(0,d-.12)*(1.25+.6*rough)
    const top=Math.max(mass+rough*(.035+.24*mass),yard)
    // Join the ravine to the slopes above it without a hard lip.
    const k=.05, m=clamp(.5+.5*(top-h)/k,0,1)
    h=lerp(top,h,m)-k*m*(1-m)
    h=lerp(h,Math.min(h,y+.01+Math.max(0,d-.04)*.35),open)
    return Math.max(h,d<.03 ? y-.006 : -1)-.5*smoothstep(Math.hypot(x*.92,z+.2),detail?1.25:.86,detail?1.9:1.3)
  }
  land(detail ? [-1.8,1.8,-2.05,1.45] : [-1.15,1.15,-1.3,1.05],detail?190:46,detail?184:46,valley,(x,y,z)=>{
    const {d}=nearRiver(x,z)
    return [(1-.3*(1-smoothstep(d,.03,.09)))*(1+.8*smoothstep(y+.06*noise(x*6,z*6),.88,1.0)),.55*smoothstep(y,.5,.8)+.5*(1-smoothstep(d,.03,.07))]
  },-.45)
  const level=(x,z)=>bed(nearRiver(x,z).near)
  ribbon(river,t=>.036+.02*t,0x2c5160,WATER,level,.002)
  if (detail) for (const [top,foot] of [[-.68,-.57],[.03,.13]]) {
    // White water where the Bruinen drops over each ledge.
    const part=curve(river.filter(([,z])=>z>top-.06 && z<foot+.06),.012).filter(([,z])=>z>top && z<foot)
    ribbon(part,.045,0xdfe8e6,FALL,level,.0045)
    const [x,z]=part.at(-1)
    for (let k=0;k<12;k++) at(x+(rand()-.5)*.05,level(x,z),z+.022*rand(),0,1,()=>drum(0,-.003,0,.005+.005*rand(),.001,.006,0xe6eeec,FALL,6))
  }

  // Side streams leap from the cliff behind the house and cross the shelf.
  function cascade(points,width) {
    for (let k=1;k<points.length;k++) {
      const [ax,ay,az]=points[k-1], [bx,by,bz]=points[k], n=detail?5:1
      const dx=bz-az, dz=ax-bx, m=Math.hypot(dx,dz)||1, u=dx/m*width/2, v=dz/m*width/2
      const steep=ay-by>Math.hypot(bx-ax,bz-az)*.8
      for (let j=0;j<n;j++) {
        const p=s=>{
          // A fall springs clear of the lip and then drops.
          const f=steep ? s**.62 : s, spread=1+(steep?.35*s:0)
          return [lerp(ax,bx,f),lerp(ay,by,steep?s**1.25:s),lerp(az,bz,f),spread]
        }
        const a=p(j/n), b=p((j+1)/n)
        quad([a[0]+u*a[3],a[1],a[2]+v*a[3]],[a[0]-u*a[3],a[1],a[2]-v*a[3]],[b[0]-u*b[3],b[1],b[2]-v*b[3]],[b[0]+u*b[3],b[1],b[2]+v*b[3]],
          steep?0xe3ebe9:0x4d777c,steep?FALL:WATER)
      }
    }
  }
  const lip=(x,z,dy=.004)=>[x,valley(x,z)+dy,z]
  function fallFrom(path,width) {
    const drops=[lip(...path[0])]
    for (let k=1;k<path.length;k++) drops.push(lip(...path[k]))
    cascade(drops,width)
  }
  fallFrom([[-.66,-.66],[-.56,-.56],[-.45,-.47],[-.3,-.435],[-.12,-.425],[.03,-.42],[.115,-.415]],.024)
  fallFrom([[-.68,.42],[-.57,.39],[-.46,.37],[-.28,.375],[-.1,.4],[.0,.41],[.07,.415]],.017)

  // Timber-framed halls in pale stone. Eaves sweep outwards over slim arcades.
  const K=detail?1.32:2.3, ox=-.17, oz=-.03
  const spot=(x,z)=>[ox+(x-ox)*K,oz+(z-oz)*K]
  function wing(x,z,yaw,wide,len,tall,rise,{tiles=0,arcade=[],porch=false,base=shelf,lamps=.12}={}) {
    const roof=shingle[tiles]
    ;[x,z]=spot(x,z)
    at(x,base,z,yaw,K,()=>{
      block(0,-.05,0,wide+.012,.056,len+.012,ashlar)
      at(0,.006,0,0,1,()=>{
        block(0,0,0,wide,tall,len,plaster)
        pitch(0,tall-.004,0,wide+.026,rise,len+.022,roof,TILE,{sweep:.12,gable:plaster})
        if (!detail) return
        block(0,tall+rise-.0062,0,.0034,.0034,len+.024,0x4a524f,TIMBER)
        block(0,tall*.52,0,wide+.0016,.0018,len+.0016,trim)
        for (const s of [-1,1]) {
          // Long sides: tall windows between pilasters.
          const bays=Math.max(2,Math.round(len/.0165))
          at(s*wide/2,0,0,s*tau/4,1,()=>{
            for (let k=0;k<bays;k++) {
              const u=((k+.5)/bays-.5)*len, lit=rand()<lamps
              pane(u,tall*.09,.0007,.0072,tall*.4,lit?0xffcf86:dusk,lit?LAMP:0,true)
              pane(u,tall*.6,.0007,.0058,tall*.3,rand()<lamps?0xffcf86:dusk,0,true)
              block(u-len/bays/2,0,.0008,.0022,tall,.0022,trim)
            }
          })
          // Gable ends carry a great window under carved boards.
          at(0,0,0,s<0?Math.PI:0,1,()=>{
            const e=len/2, n=Math.max(1,Math.round(wide/.02))
            for (let k=0;k<n;k++) pane(((k+.5)/n-.5)*wide,tall*.09,e+.0007,.0078,tall*.42,dusk,0,true)
            pane(0,tall*.66,e+.0007,wide*.2,tall*.34+rise*.36,dusk,0,true)
            pane(0,tall*.66,e+.0011,.0011,tall*.34+rise*.3,trim)
            for (const t of [-1,1]) {
              const w=(wide+.026)/2, y=tall-.004, f=e+.0114
              const lower=[[t*w,y-.001,f],[t*w,y+.0022,f],[t*w*.5,y+rise*.38+.0022,f],[t*w*.5,y+rise*.38-.0014,f]]
              const upper=[[t*w*.5,y+rise*.38-.0014,f],[t*w*.5,y+rise*.38+.0022,f],[0,y+rise+.004,f],[0,y+rise-.002,f]]
              for (const q of [lower,upper]) quad(...(t>0 ? q : q.reverse()),timber,TIMBER)
            }
            drum(0,tall+rise-.004,e+.011,.0012,0,.014,0xb59a62,METAL,5)
          })
        }
        for (const s of arcade) {
          // An open gallery along one side, roofed from the eaves.
          const bays=Math.max(3,Math.round(len/.0135)), out=wide/2+.021
          block(s*(wide/2+.012),-.02,0,.026,.0208,len,ashlar)
          for (let k=0;k<=bays;k++) {
            const u=(k/bays-.5)*(len-.004)
            drum(s*out,0,u,.0014,.0011,tall*.58,trim,STONE,5)
            if (k<bays) at(s*out,0,u+(len-.004)/bays/2,s*tau/4,1,()=>{
              const w=(len-.004)/bays/2
              for (const t of [-1,1]) face([[t*w,tall*.44,0],[t*w,tall*.58,0],[0,tall*.58,0]][t>0?'slice':'reverse'](),trim,STONE)
            })
          }
          block(s*out,tall*.58,0,.0042,.0026,len,timber,TIMBER)
          const strip=[[s*(out+.006),tall*.57,s*len*.51],[s*(out+.006),tall*.57,-s*len*.51],[s*wide/2,tall*.76,-s*len*.51],[s*wide/2,tall*.76,s*len*.51]]
          quad(...strip,roof,TILE)
        }
        if (porch) at(0,0,len/2,0,1,()=>{
          for (let k=0;k<5;k++) block(0,-.05,.007+k*.0042,.03-.001*k,.05-.0022*k,.0044,trim)
          for (const s of [-1,1]) drum(s*.0125,0,.0115,.0017,.0013,tall*.62,trim,STONE,6)
          pitch(0,tall*.62,.006,.036,.014,.022,roof,TILE,{sweep:.1,gable:plaster})
          pane(0,0,.0011,.0115,tall*.5,0x584636,TIMBER,true)
        })
      })
    })
  }
  // Open pavilions with domed roofs, the lightest things in the valley.
  function pavilion(x,z,base,r,tall) {
    at(x,base,z,0,1,()=>{
      drum(0,-.05,0,r*1.2,r*1.16,.054,ashlar,STONE,detail?14:8)
      const n=detail?8:4
      for (let k=0;k<n;k++) drum(Math.sin(k*tau/n)*r*.92,.004,Math.cos(k*tau/n)*r*.92,.0017,.0013,tall,trim,STONE,detail?6:4)
      drum(0,.004+tall,0,r*1.06,r*1.08,.003,trim,STONE,detail?14:8)
      lathe(0,.007+tall,0,[[r*1.28,0],[r*.96,r*.24],[r*.72,r*.6],[r*.36,r*.92],[r*.1,r*1.2],[0,r*1.75]],shingle[0],TILE,detail?14:8)
    })
  }

  // The Last Homely House: a long hall, wings that step down to the gorge, and
  // a bell tower. Its terraces look over the water.
  wing(-.215,-.075,.05,.074,.225,.052,.058,{tiles:0,arcade:[1],porch:true})
  wing(-.125,-.14,tau/4+.05,.056,.125,.04,.046,{tiles:1,arcade:[1]})
  wing(-.30,.02,tau/4+.12,.054,.12,.044,.046,{tiles:2})
  wing(-.118,.045,tau/4-.1,.05,.112,.036,.042,{tiles:0,arcade:[-1],porch:true})
  wing(-.285,-.19,-.22,.05,.12,.047,.044,{tiles:1})
  if (detail) {
    wing(-.36,.115,.3,.042,.085,.032,.036,{tiles:3})
    wing(-.05,-.045,.02,.036,.074,.028,.032,{tiles:2,arcade:[1]})
    wing(-.225,.185,-.35,.04,.075,.028,.034,{tiles:1,porch:true})
  }
  at(...(([x,z])=>[x,shelf,z])(spot(-.262,-.03)),0,K,()=>{
    const n=detail?8:6
    drum(0,-.02,0,.0205,.0175,.148,plaster,STONE,n,false)
    drum(0,.126,0,.0175,.0215,.004,trim,STONE,n,false)
    for (let k=0;k<n;k++) {
      const a=(k+.5)*tau/n
      drum(Math.sin(a)*.0178,.13,Math.cos(a)*.0178,.0017,.0014,.021,trim,STONE,5)
      if (detail) at(0,0,0,k*tau/n,1,()=>{ pane(0,.082,.0176,.005,.026,dusk,0,true); pane(0,.04,.0184,.0042,.018,dusk,0,true) })
    }
    lathe(0,.15,0,[[.0262,0],[.0185,.0065],[.0125,.018],[.005,.031],[.0014,.041],[0,.062]],shingle[0],TILE,n)
  })
  if (detail) {
    pavilion(.035,-.235,shelf,.026,.032)
    pavilion(.05,.155,shelf,.03,.036)
    pavilion(-.5,-.2,valley(-.5,-.2),.02,.028)
    // A balustrade along the edge of the shelf, broken where paths go down.
    const rail=[]
    for (let k=0;k<river.length;k++) {
      const [x,z]=river[k]
      if (z<-.36 || z>.2) continue
      const [a,b]=river[k-1], [c,d]=river[k+1], n=Math.hypot(c-a,d-b)
      rail.push([x-(d-b)/n*.081,z+(c-a)/n*.081])
    }
    for (let k=1;k<rail.length;k++) {
      const [a,b]=rail[k-1], [c,d]=rail[k], n=Math.hypot(c-a,d-b), y=Math.max(valley(a,b),valley(c,d))
      at((a+c)/2,y,(b+d)/2,Math.atan2(c-a,d-b),1,()=>{
        block(0,.0078,0,.0032,.0018,n*1.04,ashlar)
        for (let j=0;j<4;j++) block(0,-.006,(j/4-.375)*n,.0016,.014,.0016,ashlar)
        block(0,-.03,0,.007,.031,n,ashlar)
      })
    }
    // Paved terraces and lawns before the halls.
    for (const [x,z,w,d,yaw,c] of [[-.055,.005,.1,.05,.1,0xa99f8b],[-.135,-.215,.13,.035,.05,0xa99f8b],[-.16,.115,.12,.05,-.12,0xa99f8b]])
      at(...(([a,b])=>[a,shelf+.001,b])(spot(x,z)),yaw,K,()=>block(0,-.02,0,w,.0215,d,c))
  }

  // One narrow arch crosses the gorge, without a parapet.
  const span=.19, pass=river.findIndex(([,z])=>z>.265), cross=river[pass], sill=shelf-.006
  at(cross[0],0,cross[1],tau/4-.14,1,()=>{
    const n=detail?18:6, foot=bed(cross[1])
    for (let k=0;k<n;k++) {
      const u=(k/n-.5)*span, v=((k+1)/n-.5)*span
      const deck=t=>sill+.018*(1-(2*t/span)**2), under=t=>sill-.1+.093*Math.sqrt(Math.max(0,1-(2*t/(span*.76))**2))
      const a=deck(u), b=deck(v), c=Math.abs(u)<span*.38?under(u):foot-.03, d=Math.abs(v)<span*.38?under(v):foot-.03
      quad([-.0095,a,u],[-.0095,b,v],[.0095,b,v],[.0095,a,u],0xb5ab98,STONE)
      quad([.0095,c,u],[.0095,a,u],[.0095,b,v],[.0095,d,v],ashlar,STONE)
      quad([-.0095,d,v],[-.0095,b,v],[-.0095,a,u],[-.0095,c,u],ashlar,STONE)
      quad([-.0095,c,u],[.0095,c,u],[.0095,d,v],[-.0095,d,v],ashlar,STONE)
    }
  })
  // The path winds down from the moor to the bridge and on to the house.
  const track=curve([[1.0,.62],[.82,.44],[.68,.56],[.56,.4],[.45,.46],[.38,.32],[cross[0]+.095,cross[1]+.012]],.02)
  ribbon(track,.013,0x9c8d70,ROCK,valley,.0035)
  const lane=curve([[cross[0]-.095,cross[1]-.012],[-.03,.27],[-.12,.25],[-.16,.2]],.02)
  ribbon(lane,.013,0xa99f8b,STONE,valley,.0045)

  // Pines on the heights, and beech and birch in autumn leaf around the house.
  const autumn=[0xb0863c,0xa8662f,0xc39a48,0x8c7a3a,0x9b5a30], summer=[0x55643a,0x47572f,0x66703d]
  const built=[[-.215,-.075,.15],[-.125,-.14,.095],[-.3,.02,.09],[-.118,.045,.085],[-.285,-.19,.08],[-.36,.115,.06],[-.05,-.045,.05],[-.225,.185,.055]]
    .map(([x,z,r])=>[...spot(x,z),r*K]).concat([[.035,-.235,.045],[.05,.155,.05],[-.5,-.2,.035]])
  const count=detail?5200:520
  for (let k=0;k<count;k++) {
    const x=(rand()-.5)*3, z=-1.75+rand()*3
    if (Math.hypot(x*.92,z+.2)>(detail?1.42:.86) || noise(x*4+9,z*4)<-.32 || nearRiver(x,z).d<.05) continue
    const y=valley(x,z), e=.012
    if (y<-.02 || y>.86) continue
    const steep=Math.hypot(valley(x+e,z)-valley(x-e,z),valley(x,z+e)-valley(x,z-e))/(2*e)
    if (steep>1.25 || noise(x*4+9,z*4)<-.32+.3*steep) continue
    if (built.some(([a,b,r])=>Math.hypot(a-x,b-z)<r)) continue
    if (Math.min(along(track,x,z).d,along(lane,x,z).d)<.016) continue
    if (Math.abs(z+.43)<.025 && x<.12 && x>-.5 || Math.abs(z-.39)<.03 && x>-.5 && x<.1) continue
    const home=Math.hypot(x+.15,z)<.5, size=(detail?1:2.6)*(.036+.03*rand())
    if (rand()<(home?.2:.42+.5*smoothstep(y,.25,.55))) conifer(x,y-.005,z,size*1.12,[0x2c4130,0x35492f,0x263a2b][k%3])
    else broadleaf(x,y-.005,z,size,rand()<(home?.72:.3) ? autumn[k%5] : summer[k%3])
  }
}
