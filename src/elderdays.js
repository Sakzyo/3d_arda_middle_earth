import {STONE,TILE,METAL,LAMP,TIMBER,ROCK,WATER,FALL,JET,tau,lerp,smoothstep,
  dice,noise,ridges,summit,curve,near,polygon,table,shapes} from './shapes.js'

// Three cities and a prison from the flat world, at believable scale. Each front
// faces +Z. Their light versions double as symbols on the map, so they show the
// city larger and leave out the mountains.

// A closed path around a city, for walls and terraces. It runs clockwise as seen
// from above, which puts the battlement of a curtain wall on the outside.
const circuit=(n,point)=>Array.from({length:n+1},(_,k)=>point(-(k%n)*tau/n))
// Angle between two bearings, ignoring full turns.
const apart=(a,b)=>Math.abs(((a-b)%tau+tau+Math.PI)%tau-Math.PI)

// Houses, towers and halls that the three white cities and the Havens share. The palettes and
// the balance of roofs give each its own character.
export function builders({detail,at,block,drum,lathe,pane,pitch},rand,look) {
  const {walls,roofs,trim,dusk,lamp,leading,steep=.7,domed=.08,flat=.1,lit=.06}=look
  const pick=list=>list[Math.floor(rand()*list.length)]
  function dome(x,y,z,r,tone=leading,sides=detail?14:8) {
    lathe(x,y,z,[[r,0],[r*.97,r*.3],[r*.8,r*.64],[r*.45,r*.91],[r*.12,r*1.03],[0,r*1.5]],tone,METAL,sides)
  }
  function house(w,d,h) {
    const tone=pick(walls), tiles=pick(roofs), kind=rand()
    block(0,-.012,0,w,h+.012,d,tone,STONE,1,kind>1-flat)
    if (kind<.46) at(0,h-.0005,0,tau/4,1,()=>pitch(0,0,0,d*1.15,d*steep*(.8+.5*rand()),w*1.07,tiles,TILE,{gable:tone,sweep:.09}))
    else if (kind<1-flat-domed) pitch(0,h-.0005,0,w*1.15,w*steep*(.7+.4*rand()),d*1.07,tiles,TILE,kind<.68?{hip:w*.42}:{gable:tone,sweep:.09})
    else if (kind<1-flat) {
      const r=Math.min(w,d)*.45
      block(0,h,0,w*1.05,.0018,d*1.05,trim)
      drum(0,h+.0015,0,r,r*.98,.0045,trim,STONE,detail?12:7)
      dome(0,h+.006,0,r,undefined,detail?12:7)
    } else if (detail) {
      for (const s of [-1,1]) { block(0,h,s*d*.47,w,.003,d*.06,trim); block(s*w*.47,h,0,w*.06,.003,d,trim) }
      if (rand()<.6) { block(w*.18,h,-d*.12,w*.42,.0085,d*.42,tone); at(w*.18,h+.0085,-d*.12,0,1,()=>pitch(0,0,0,w*.5,.0055,d*.48,tiles,TILE,{hip:w*.14})) }
    }
    if (!detail) return
    const storeys=Math.max(1,Math.round(h/.0115)), bays=Math.max(2,Math.round(w/.0085))
    for (const back of [0,1]) at(0,0,0,back*Math.PI,1,()=>{
      for (let s=0;s<storeys;s++) for (let k=0;k<bays;k++) {
        if (rand()<(back?.45:.12)) continue
        const glow=rand()<lit
        pane((k+.5)/bays*w-w/2,s*h/storeys+.0028,d/2+.0006,.0028,.0066,glow?lamp:dusk,glow?LAMP:0,true)
      }
    })
    for (const s of [-1,1]) at(s*w/2,0,0,s*tau/4,1,()=>pane(0,h*.42,.0006,.0026,.0062,dusk,0,true))
  }
  // A slender tower: arched lights, a gallery near the top, and a tall cap.
  function spire(x,y,z,r,h,{cap='cone',tone=walls[0],roof=leading,sides=detail?10:6}={}) {
    drum(x,y-.02,z,r*1.12,r,h*.14+.02,tone,STONE,sides)
    drum(x,y+h*.14,z,r*.98,r*.8,h*.62,tone,STONE,sides)
    drum(x,y+h*.76,z,r*.8,r*1.16,h*.035,trim,STONE,sides)
    drum(x,y+h*.795,z,r*1.16,r*1.16,h*.014,trim,STONE,sides)
    drum(x,y+h*.81,z,r*.68,r*.64,h*.13,tone,STONE,sides)
    if (cap==='dome') dome(x,y+h*.94,z,r*.82,roof,sides)
    else { drum(x,y+h*.94,z,r*.94,r*.42,r*.85,roof,TILE,sides); drum(x,y+h*.94+r*.85,z,r*.42,0,r*2.3,roof,TILE,sides) }
    if (!detail) return
    for (let k=0;k<4;k++) at(x,y,z,k*tau/4+.3,1,()=>{
      for (const t of [.26,.46,.64]) pane(0,h*t,r*lerp(.98,.8,(t-.14)/.62)+.0006,r*.3,Math.min(.013,h*.1),dusk,0,true)
      pane(0,h*.825,r*.68+.0004,r*.34,h*.085,rand()<.3?lamp:dusk,0,true)
    })
  }
  // A long hall behind a row of columns, under a pitched roof or a dome.
  function hall(w,d,h,{rise=w*.42,crown=0,tone=trim,roof=leading}={}) {
    block(0,-.02,0,w*1.16,.0235,d*1.1,trim)
    block(0,.0035,0,w*.82,h,d*.92,tone)
    block(0,.0035+h,0,w*1.08,.0036,d*1.03,trim)
    pitch(0,.0071+h,0,w*1.1,rise,d*1.05,roof,TILE,{gable:tone})
    if (crown) { drum(0,h+rise*.3,0,crown*1.05,crown,rise*.95,trim,STONE,detail?16:8); dome(0,h+rise*1.25,0,crown*1.02) }
    if (!detail) return
    const bays=Math.max(4,Math.round(d/.0125))
    for (const s of [-1,1]) {
      for (let k=0;k<=bays;k++) drum(s*w*.49,.0035,(k/bays-.5)*d*.97,.0021,.0017,h,trim,STONE,6)
      at(s*w*.41,0,0,s*tau/4,1,()=>{ for (let k=0;k<bays;k++) pane(((k+.5)/bays-.5)*d*.9,.0065,.0006,.0045,h*.66,rand()<lit*2?lamp:dusk,0,true) })
      at(0,0,0,s<0?Math.PI:0,1,()=>{
        const n=Math.max(4,Math.round(w/.011))
        for (let k=0;k<n;k++) drum((k/(n-1)-.5)*w*.98,.0035,d*.485,.0022,.0018,h,trim,STONE,6)
        pane(0,.0035,d*.46+.0007,w*.16,h*.78,dusk,0,true)
        for (let k=0;k<5;k++) block(0,-.02,d*.55+k*.0028,w*.7,.0225-k*.0042,.003,trim)
      })
    }
  }
  return {house,spire,hall,dome}
}

// Gondolin. One unit is about a mile. The white city covers the flat top of Amon
// Gwareth, in the green vale of Tumladen, inside an unbroken ring of mountains.
// The one way in is the ravine of the seven gates, on the south-west.
export function gondolin(kit) {
  const tools=shapes(kit), {detail,at,quad,face,block,drum,pane,conifer,broadleaf,ribbon,land,curtain}=tools
  const rand=dice(116), oct=detail?5:3
  const marble=0xe3dfd5, coping=0xf0ece3, silver=0x8f9ea9, dusk=0x3a444e, lamp=0xffd08a, paving=0xc3bbab
  const {house,spire,hall}=builders(tools,rand,{walls:[0xe6e2d8,0xddd7ca,0xebe8e0,0xd6d0c3,0xe0dcd2],roofs:[0x7b8993,0x8894a0,0x6d7b86,0x929da5,0x7f8a8c],
    trim:coping,dusk,lamp,leading:silver,steep:.8,domed:.07,flat:.07})
  const top=.14, upper=top+.028, royal=upper+.026
  const brow=a=>.42*(1+.05*Math.sin(2*a+.6)+.035*Math.sin(3*a-1)+.02*Math.sin(7*a))
  const edge=(x,z)=>Math.hypot(x,z)/brow(Math.atan2(x,z))
  const on=(e,a)=>[Math.sin(a)*brow(a)*e,Math.cos(a)*brow(a)*e]
  const ravine=curve([[-.6,.6],[-.76,.74],[-.9,.9],[-1.08,1.0],[-1.2,1.18],[-1.38,1.3],[-1.6,1.5]],.04)
  const spring=1.36, lake=[.66,.66], stream=curve([on(1.1,spring),[.56,.2],[.62,.34],[.54,.48],[.61,.6]],.03)
  const ground=(x,z)=>{
    const r=Math.hypot(x,z), a=Math.atan2(x,z), rough=ridges(x*3,z*3,oct)
    // The southern wall is drawn lower than the rest, so that the vale is seen.
    const high=lerp(.86,.38,smoothstep(Math.cos(a+.45),-.5,.7))*(1+.38*noise(Math.sin(a)*3.4+4,Math.cos(a)*3.4))
    const foot=1.0+.1*noise(x*2.6,z*2.6)+.04*noise(x*7,z*7)
    const wall=smoothstep(r,foot,foot+.42)**1.35*(1-.85*smoothstep(r,foot+.42,2.05))*high
    let h=wall+rough*(.46*wall)+.013+.003*noise(x*8,z*8)
    // The Dry River once cut this cleft; now it is the only road.
    const d=near(ravine,x,z)
    if (d<.4) h=Math.min(h,.014+.05*smoothstep(r,1.0,1.6)+Math.max(0,d-.032)*(5+rough))
    const e=edge(x,z)
    if (e<1.25) h=Math.max(h,lerp(top-.004,.008,smoothstep(e,.985,1.085))+(e>.98?.02*rough*(1-smoothstep(e,1.03,1.12)):0))
    const pool=Math.hypot(x-lake[0],(z-lake[1])*1.25)*(1+.15*Math.sin(3*Math.atan2(x-lake[0],z-lake[1])))
    h-=.012*(1-smoothstep(pool,.07,.1))
    return h-.6*smoothstep(r,1.75,2.15)
  }
  if (detail) land([-2.0,2.0,-2.0,2.0],198,198,ground,(x,y,z)=>{
    const e=edge(x,z)
    // Tumladen is a lawn, whatever the map shows beneath it.
    const lawn=(e>1.1?1:0)*(1-smoothstep(y,.05,.2))*(1-smoothstep(Math.hypot(x,z),1.15,1.4))
    return [1.05+.8*smoothstep(y+.08*noise(x*5,z*5),.52,.66),e<1.12&&e>.96?1:lerp(.5*smoothstep(y,.2,.4),-.6,lawn),lawn*(.8+.25*noise(x*3,z*3))]
  },-.5)
  at(0,0,0,0,detail?1:2.0,()=>{
    if (!detail) drum(0,-.03,0,.47,.42,top+.028,0x8d877c,ROCK,14,false)
    const n=detail?72:22, avenues=[0,1.05,2.1,Math.PI,-2.1,-1.05]
    const floors=[[.975,top],[.55,upper],[.27,royal]]
    for (const [i,[e,y]] of floors.entries()) {
      const loop=circuit(n,a=>on(e,a)).reverse()
      for (let k=0;k<n;k++) face([[0,y,0],[loop[k][0],y,loop[k][1]],[loop[k+1][0],y,loop[k+1][1]]],paving,STONE)
      // White walls on the brow of the cliff, and two inner terraces.
      const gate=(x,z)=>!i ? apart(Math.atan2(x,z),0)<.05 : avenues.some(b=>apart(Math.atan2(x,z),b)*Math.hypot(x,z)<.0125)
      curtain(circuit(n,a=>on(e,a)),{foot:()=>i?floors[i-1][1]:top-.035,crest:()=>y+[.044,.012,.01][i],thick:[.0125,.008,.007][i],tone:marble,lip:coping,merlon:i?.02:.0098,skip:gate})
    }
    const towers=detail?18:9
    for (let k=0;k<towers;k++) {
      const a=(k+.5)*tau/towers, [x,z]=on(.975,a)
      spire(x,top-.012,z,detail?.0135:.02,.098,{tone:marble,roof:silver})
    }
    // Streets of white houses ring the hill between six roads.
    const rows=detail?[[.905,0],[.835,0],[.765,0],[.695,0],[.625,0],[.49,1],[.42,1],[.35,1]]:[[.84,0],[.68,0],[.43,1]]
    for (const [e,i] of rows) {
      const plot=detail?.0262:.075, count=Math.floor(tau*.42*e/plot)
      for (let k=0;k<count;k++) {
        const a=(k+.3*rand())*tau/count, [x,z]=on(e,a), r=Math.hypot(x,z), t=rand()
        if (avenues.some(b=>apart(a,b)*r<(detail?.021:.04))) continue
        if (e>.88 && apart(a,spring)<.05) continue
        const w=plot*(.66+.24*rand()), d=(detail?.0185:.045)+.005*rand(), h=(detail?.0135:.024)+.017*rand()**1.5+i*.005
        at(x,floors[i][1],z,a+(rand()-.5)*.1,1,()=>{
          if (!detail || t>.13) return house(w,d,h)
          if (t<.07) { broadleaf(-.005,0,0,.021+.01*rand(),0x5f7340); broadleaf(.007,0,.003,.018,0x6f8149) }
          else spire(0,0,0,.0058,.05+.03*rand(),{sides:8})
        })
      }
    }
    // The halls of the Houses of the Gondolindrim stand on the inner terrace.
    if (detail) for (let k=0;k<6;k++) {
      const a=.52+k*tau/6, [x,z]=on(.415,a)
      at(x,upper+.001,z,a,1,()=>{ hall(.034,.05,.017,{crown:k%2?.0095:0}); spire(.024,0,-.018,.0062,.074,{cap:k%2?'dome':'cone'}) })
    }
    // The Square of the King: his house, the fountains, and the tower.
    at(0,royal,0,0,1,()=>{
      drum(0,.0005,.052,.0245,.0245,.0022,coping,STONE,detail?20:10)
      drum(0,.0022,.052,.022,.022,.0008,0x6b98a6,WATER,detail?20:10)
      if (detail) {
        drum(0,.002,.052,.0042,.0034,.007,coping,STONE,10)
        drum(0,.009,.052,.0011,.0004,.027,0xeaf4f6,FALL,5)
        for (let k=0;k<8;k++) at(0,.0,.052,k*tau/8,1,()=>{ drum(0,.002,.016,.0006,.0003,.0075,0xeaf4f6,FALL,4) })
      }
      at(0,0,-.03,0,1,()=>{
        hall(.062,.052,.026,{rise:.02})
        for (const s of [-1,1]) {
          at(s*.047,0,-.006,0,1,()=>hall(.03,.066,.019,{rise:.014}))
          spire(s*.0275,0,.027,.0068,.066,{cap:'dome'})
        }
      })
      // The Tower of the King, over the whole vale.
      const high=.212, sides=detail?12:8
      at(0,.0,-.064,0,1,()=>{
        drum(0,-.01,0,.0262,.0225,.05,marble,STONE,sides)
        drum(0,.04,0,.0252,.0252,.0035,coping,STONE,sides)
        drum(0,.0435,0,.0186,.0152,.082,marble,STONE,sides)
        drum(0,.1255,0,.0152,.0205,.006,coping,STONE,sides)
        drum(0,.1315,0,.0205,.0205,.003,coping,STONE,sides)
        drum(0,.1345,0,.0118,.0102,.032,marble,STONE,sides)
        drum(0,.1665,0,.0102,.0142,.004,coping,STONE,sides)
        drum(0,.1705,0,.0122,.0052,.013,silver,TILE,sides)
        drum(0,.1835,0,.0052,0,high-.17,silver,TILE,sides)
        if (!detail) return
        for (let k=0;k<6;k++) at(0,0,0,k*tau/6,1,()=>{
          pane(0,.008,.0252,.0062,.026,dusk,0,true)
          pane(0,.054,.0186,.0042,.024,dusk,0,true); pane(0,.092,.0169,.0036,.021,dusk,0,true)
          pane(0,.139,.0119,.0034,.018,k%2?lamp:dusk,k%2?LAMP:0,true)
          at(0,0,0,tau/12,1,()=>{ block(0,-.01,.0245,.0042,.06,.0045,coping,STONE,.7); drum(0,.05,.0245,.0022,0,.014,silver,TILE,5); drum(0,.1345,.0185,.0014,0,.016,silver,TILE,5) })
        })
      })
      // Glingal and Belthil, images of the Two Trees wrought in gold and silver.
      for (const s of [-1,1]) {
        const tone=s<0?0xd6a83f:0xd9e0e6
        drum(s*.036,0,.05,.0016,.0008,.018,tone,METAL,6)
        for (let k=0;k<(detail?7:2);k++) drum(s*.036+Math.sin(k*.9)*.005,.0125+.002*(k%3),.05+Math.cos(k*.9)*.005,.0036,0,.0075,tone,METAL,5)
      }
      if (detail) for (let k=0;k<12;k++) { const a=k*tau/12+.26; if (Math.cos(a)<-.3) continue; broadleaf(Math.sin(a)*.094,0,Math.cos(a)*.094,.02,k%2?0x64784a:0x718552) }
    })

    // The great stair climbs the cliff to the gate.
    const lip=on(.975,0)[1], steps=detail?34:8, run=.205
    for (let k=0;k<steps;k++) block(0,-.02,lip+(k+.5)*run/steps,.036-.004*k/steps,.02+lerp(top,.016,(k+.5)/steps),run/steps*1.04,k%2?0xe6e2d8:0xd9d4c8)
    for (const s of [-1,1]) {
      for (let k=0;k<(detail?9:3);k++) { const t=(k+.5)/(detail?9:3); block(s*.0205,-.02,lip+t*run,.0042,.03+lerp(top,.016,t),run/(detail?9:3)*1.02,marble) }
      spire(s*.03,.0,lip+run+.004,.0105,.078,{roof:silver})
      spire(s*.0225,top-.01,lip+.002,.0115,.112,{roof:silver})
    }
    block(0,top+.028,lip,.034,.02,.018,marble)
    block(0,top+.048,lip,.037,.003,.021,coping)
    pane(0,top,lip+.0092,.026,.0275,dusk,0,true)
    if (detail) for (const s of [-1,1]) pane(s*.0068,top+.0005,lip+.0094,.0125,.028,0x9aa7ad,METAL,true)
  })
  if (!detail) return

  // A river springs from the rock of the city and falls to the plain.
  const [sx,sz]=on(1.0,spring), ux=Math.sin(spring), uz=Math.cos(spring), drop=6
  for (let k=0;k<drop;k++) {
    const p=t=>[top-.006-(top-.02)*t**1.35,.006+.05*t**.7], [y0,o0]=p(k/drop), [y1,o1]=p((k+1)/drop), w0=.0085+.006*k/drop, w1=.0085+.006*(k+1)/drop
    quad([sx+ux*o1+uz*w1,y1,sz+uz*o1-ux*w1],[sx+ux*o0+uz*w0,y0,sz+uz*o0-ux*w0],[sx+ux*o0-uz*w0,y0,sz+uz*o0+ux*w0],[sx+ux*o1-uz*w1,y1,sz+uz*o1+ux*w1],0xe6eeee,FALL)
  }
  ribbon(stream,t=>.016+.006*t,0x3b6d78,WATER,ground,.003,true)
  const shore=circuit(40,a=>{ const r=.092/(1+.15*Math.sin(3*a)); return [lake[0]+Math.sin(a)*r,lake[1]+Math.cos(a)*r*.8] }).reverse()
  for (let k=0;k<40;k++) face([[lake[0],.0105,lake[1]],[shore[k][0],.0105,shore[k][1]],[shore[k+1][0],.0105,shore[k+1][1]]],0x35626f,WATER,Array(3).fill([0,1,0]))
  const road=curve([[0,on(.975,0)[1]+.21],[-.05,.72],[-.2,.8],[-.42,.68],[-.6,.6]],.03)
  ribbon(road,.019,0xd0c8b6,STONE,ground,.003)
  ribbon(ravine,.017,0xb5ab98,ROCK,ground,.004)
  // The seven gates: wood, stone, bronze, wrought iron, silver, gold and steel.
  const metals=[[0x6b4d34,TIMBER],[0x9a958a,STONE],[0x8c6a3c,METAL],[0x3a3b40,METAL],[0xc3ccd2,METAL],[0xd2a43e,METAL],[0x7d8a94,METAL]]
  for (const [k,[tone,finish]] of metals.reverse().entries()) {
    const i=Math.round(lerp(.12,.8,k/6)*(ravine.length-1)), [x,z]=ravine[i], [u,v]=ravine[i+1], y=ground(x,z)
    at(x,y,z,Math.atan2(x-u,z-v),1,()=>{
      for (const s of [-1,1]) {
        block(s*.034,-.02,0,.044,.066,.012,0xb7b0a2)
        drum(s*.0165,-.02,.001,.0088,.0076,.08,0xc4bdaf,STONE,8)
        drum(s*.0165,.06,.001,.0092,0,.017,tone,finish,8)
      }
      block(0,.028,0,.026,.014,.011,0xb7b0a2)
      pane(0,0,.0062,.021,.028,tone,finish,true)
      at(0,0,0,Math.PI,1,()=>pane(0,0,.0062,.021,.028,tone,finish,true))
    })
  }
  for (let k=0;k<2600;k++) {
    const a=rand()*tau, r=.5+1.15*Math.sqrt(rand()), x=Math.sin(a)*r, z=Math.cos(a)*r, y=ground(x,z), e=.012
    if (edge(x,z)<1.2 || y>.42 || Math.min(near(road,x,z),near(ravine,x,z),near(stream,x,z))<.035 || Math.hypot(x-lake[0],z-lake[1])<.12) continue
    // Tumladen is a smooth green lawn, with only a few groves.
    if (noise(x*4+3,z*4)<(y<.05?.32:-.05)) continue
    const steep=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
    if (steep>1.1) continue
    if (y>.06 && rand()<.75) conifer(x,y-.004,z,.03+.024*rand(),[0x2d4431,0x37502f,0x283d2c][k%3])
    else broadleaf(x,y-.003,z,.026+.018*rand(),[0x4f6a35,0x5d7a3d,0x456030][k%3])
  }
}

// Tirion. One unit is about a kilometre. Terraces and gardens climb the round
// green hill of Tuna in the pass of the Calacirya, up to the Mindon, whose
// silver lamp was seen far out at sea. The city looks east, over the bay.
export function tirion(kit) {
  const tools=shapes(kit), {detail,at,quad,face,block,drum,pane,conifer,broadleaf,ribbon,land}=tools
  const rand=dice(1133), oct=detail?5:3
  const pearl=0xe9e6df, coping=0xf4f2ec, sheen=0xc3ccd6, dusk=0x47525c, lamp=0xe9f2ff, crystal=0xd5e6ee, paving=0xd2ccbf
  const {house,spire,hall}=builders(tools,rand,{walls:[0xece9e2,0xe5e0d6,0xf0eee8,0xe2dfd9,0xe9e3d8],roofs:[0x9fb0ad,0x8fa3a4,0xb1b7b4,0x86a096,0xa8b0b8],
    trim:coping,dusk,lamp,leading:sheen,steep:.85,domed:.2,flat:.1,lit:.05})
  const swell=a=>1+.085*Math.sin(2*a+1.1)+.06*Math.sin(3*a+.3)+.028*Math.sin(5*a)
  // Radius, level and setback of each terrace.
  const steps=[[.6,.062,0],[.478,.118,-.012],[.364,.174,-.026],[.254,.228,-.038],[.148,.28,-.05]]
  const on=(i,a,inset=0)=>{ const [r,,c]=steps[i], q=r*lerp(1,swell(a),1-i*.18)-inset; return [Math.sin(a)*q,c+Math.cos(a)*q] }
  const peaks=[[1.5,-.6,.74,.95],[1.38,-1.3,.98,1.0],[-1.55,-.7,.7,.95],[-1.38,-1.35,1.0,1.0],[1.75,.15,.4,.7],[-1.8,.05,.36,.75]]
  const ground=(x,z)=>{
    const r=Math.hypot(x,z)/swell(Math.atan2(x,z)), rough=ridges(x*3,z*3,oct)
    const mass=summit(peaks,x+.07*noise(x*3,z*3),z+.07*noise(z*3+5,x*3))
    const hill=table([[.0,.262],[.14,.256],[.25,.205],[.36,.15],[.475,.094],[.6,.046],[.82,.018],[1.1,.004]],r)
    return Math.max(hill+.0035*noise(x*9,z*9),mass+rough*(.02+.3*mass)-.012)-.5*smoothstep(Math.hypot(x*.9,z+.3),1.45,2.05)
  }
  if (detail) land([-2.1,2.1,-2.2,1.5],186,166,ground,(x,y,z)=>
    [1.06+.8*smoothstep(y+.08*noise(x*5,z*5),.60,.74),Math.hypot(x,z)<.95?-.7:.5*smoothstep(y,.2,.4)],-.45)
  at(0,0,0,0,detail?1:1.55,()=>{
    if (!detail) drum(0,-.03,0,.72,.6,.075,0x71824a,0,18,false)
    const n=detail?84:26, stair=.0235
    for (const [i,[r,y,c]] of steps.entries()) {
      const loop=circuit(n,a=>on(i,a)).reverse(), low=i?steps[i-1][1]:.02
      for (let k=0;k<n;k++) {
        const [ax,az]=loop[k], [bx,bz]=loop[k+1], lit=(k+i)%2
        face([[0,y,c],[ax,y,az],[bx,y,bz]],k%3?paving:0xc9c3b4,STONE)
        // Terrace walls of white stone, with arcades beneath and a balustrade.
        const mx=(ax+bx)/2, mz=(az+bz)/2, a=Math.atan2(mx,mz-c), w=Math.hypot(bx-ax,bz-az)
        at(mx,0,mz,Math.atan2(bz-az,ax-bx)+Math.PI,1,()=>{
          quad([-w/2,low-.012,.0035],[w/2,low-.012,.0035],[w/2,y+.001,0],[-w/2,y+.001,0],pearl,STONE)
          block(0,y-.0012,.0006,w*1.02,.0026,.0048,coping)
          if (!detail || apart(a,0)*r<.034) return
          for (let j=0;j<3;j++) block((j/3-.33)*w,y+.0014,0,.0013,.0052,.0013,coping)
          block(0,y+.0062,0,w*1.02,.0014,.0022,coping)
          if (i && lit) pane(0,low+.002,.0033,w*.56,(y-low)*.72,0xb7b9b4,STONE,true)
        })
      }
      if (i===4) break
      const width=r-steps[i+1][0], rows=detail?(width>.115?[.043,.079]:[.04,.072]):[width*.5]
      for (const inset of rows) {
        const plot=detail?.0282:.09, count=Math.floor(tau*(r-inset)/plot)
        for (let k=0;k<count;k++) {
          const a=(k+.35*rand())*tau/count, [x,z]=on(i,a,inset), t=rand()
          if (Math.abs(x)<stair+(detail?.013:.03) && z>0) continue
          const [,,next]=steps[i+1], inner=steps[i+1][0]*lerp(1,swell(a),1-(i+1)*.18)
          if (Math.hypot(x,z-next)<inner+(detail?.017:.03)) continue
          const w=plot*(.56+.22*rand()), d=(detail?.018:.05)+.005*rand(), h=(detail?.0125:.026)+.014*rand()**1.4
          at(x,y,z,a+(rand()-.5)*.16,1,()=>{
            if (!detail) return house(w,d,h)
            if (t<.2) {
              // Gardens fill a fifth of the plots.
              block(0,-.004,0,w*1.15,.0052,d*1.1,0x6f8a48,0)
              for (let j=0;j<3;j++) broadleaf((j-1)*.0078,.001,(j%2-.5)*.007,.017+.012*rand(),[0x6b8545,0x83964e,0x5a7440,0xa9a65a][Math.floor(rand()*4)])
            } else if (t<.27) spire(0,0,0,.0062,.058+.034*rand(),{cap:rand()<.6?'dome':'cone',sides:9})
            else house(w,d,h)
          })
        }
      }
      // Trees along the parapet of each terrace.
      if (detail) for (let k=0;k<Math.floor(r*92);k++) {
        const a=k*tau/Math.floor(r*92), [x,z]=on(i,a,.0145)
        if (Math.abs(x)<stair+.012 && z>0 || noise(x*17,z*17)<-.1) continue
        broadleaf(x,y,z,.015+.007*rand(),[0x74904c,0x8a9c55,0x5f7a42][k%3])
      }
    }
    // Stairs of crystal climb straight from the shore road to the great square.
    for (const [i,[,y]] of steps.entries()) {
      const lip=on(i,0)[1], low=i?steps[i-1][1]:.022, run=.05, count=detail?14:4
      for (let k=0;k<count;k++) block(0,low-.02,lip+(k+.5)*run/count-.002,stair*2-.006,.02+(y-low)*(1-k/count),run/count*1.03,k%2?crystal:0xe6f0f4,METAL)
      for (const s of [-1,1]) {
        block(s*(stair+.0005),low-.01,lip+run*.5,.0046,y-low+.02,run*1.02,coping,STONE,1)
        if (detail) spire(s*(stair+.004),low,lip+run+.004,.0046,.034,{cap:'dome',sides:8})
      }
    }
    // Halls of the Noldor face the stair from the third and fourth terraces.
    for (const [i,a] of detail?[[2,.72],[2,-.72],[1,1.9],[1,-1.9],[3,2.3],[3,-2.3]]:[]) {
      const [x,z]=on(i,a,.052)
      at(x,steps[i][1]+.001,z,a,1,()=>{ block(0,-.004,0,.062,.005,.074,paving); hall(.04,.05,.019,{crown:.0125}) })
    }

    // The great square under the Mindon Eldalieva.
    at(0,steps[4][1],-.05,0,1,()=>{
      const sides=detail?14:8
      at(-.074,0,.0,.12,1,()=>hall(.036,.068,.022,{crown:.0125}))
      at(.074,0,.0,-.12,1,()=>hall(.036,.068,.022,{crown:.0125}))
      if (detail) for (let k=0;k<16;k++) { const a=k*tau/16; if (Math.abs(Math.sin(a))<.3 && Math.cos(a)>0) continue; drum(Math.sin(a)*.124,0,Math.cos(a)*.124,.0022,.0018,.02,coping,STONE,6); drum(Math.sin(a)*.124,.02,Math.cos(a)*.124,.0034,0,.006,lamp,LAMP,6) }
      at(0,0,-.052,0,1,()=>{
        drum(0,-.006,0,.036,.034,.011,coping,STONE,sides)
        drum(0,.005,0,.0272,.0205,.062,pearl,STONE,sides)
        drum(0,.067,0,.0238,.0238,.0034,coping,STONE,sides)
        drum(0,.0704,0,.0172,.0124,.125,pearl,STONE,sides)
        drum(0,.1954,0,.0124,.0182,.007,coping,STONE,sides)
        drum(0,.2024,0,.0182,.0182,.003,coping,STONE,sides)
        drum(0,.2054,0,.0092,.0078,.052,pearl,STONE,sides)
        drum(0,.2574,0,.0078,.0128,.005,coping,STONE,sides)
        // The silver lamp, in an open lantern under a cap of glass.
        drum(0,.2624,0,.0052,.0066,.009,lamp,LAMP,sides); drum(0,.2714,0,.0066,.0018,.007,lamp,LAMP,sides)
        for (let k=0;k<6;k++) at(0,.2624,0,k*tau/6,1,()=>drum(0,0,.0108,.0009,.0007,.019,coping,STONE,4))
        drum(0,.2814,0,.0128,.0052,.009,sheen,METAL,sides); drum(0,.2904,0,.0052,0,.036,sheen,METAL,sides)
        if (detail) for (let k=0;k<7;k++) at(0,0,0,k*tau/7,1,()=>{
          pane(0,.012,.0262,.0062,.034,dusk,0,true)
          for (let j=0;j<4;j++) pane(0,.08+j*.028,.0172-.00118*j*1.0,.0034,.018,dusk,0,true)
          pane(0,.212,.0093,.0026,.03,dusk,0,true)
          at(0,0,0,tau/14,1,()=>block(0,.0,.0262,.0034,.066,.0042,coping,STONE,.55))
        })
      })
      // Galathilion, made in the likeness of Telperion.
      drum(0,0,.055,.0145,.0145,.0022,coping,STONE,detail?16:8)
      drum(0,.002,.055,.0022,.0011,.02,0xdfe3e4,METAL,6)
      for (let k=0;k<(detail?9:3);k++) broadleaf(Math.sin(k*2.4)*.0066,.008+.0022*(k%4),.055+Math.cos(k*2.4)*.0066,.0135,0xdbe3e2)
    })
  })
  if (!detail) return
  const road=curve([[0,on(0,0)[1]+.045],[.03,.84],[-.02,1.02],[.05,1.13]],.03), ways=(x,z)=>Math.max(0,ground(x,z))
  ribbon(road,.026,0xddd6c8,STONE,ways,.0035)
  // It ends at a white quay on the shore.
  at(.05,0,1.15,0,1,()=>{ block(0,-.05,0,.11,.056,.04,0xe4dfd4); for (const s of [-1,1]) { block(s*.047,-.05,.045,.016,.055,.08,0xe4dfd4); spire(s*.047,.004,.076,.0052,.036,{cap:'dome',sides:8}) } })
  const west=curve([[-.02,-.68],[.03,-.95],[-.04,-1.3],[.02,-1.7]],.03)
  ribbon(west,.018,0xd2cab9,STONE,ways,.0035)
  for (let k=0;k<3000;k++) {
    const x=(rand()-.5)*3.5, z=-1.7+rand()*3.1, y=ground(x,z), r=Math.hypot(x,z)/swell(Math.atan2(x,z)), e=.012
    if (r<.66 || y>.45 || y<-.004 || Math.min(near(road,x,z),near(west,x,z))<.035 || noise(x*4+1,z*4)<(r<1?.05:-.12)) continue
    const steep=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
    if (steep>1.05) continue
    if (y>.12 && rand()<.55) conifer(x,y-.004,z,.032+.024*rand(),[0x355038,0x3f5b38,0x2f4833][k%3])
    else broadleaf(x,y-.003,z,.027+.02*rand(),[0x6b8545,0x7d934c,0x5a7440,0x9a9f55][k%4])
  }
}

// Armenelos. One unit is about a mile. The planned capital of Numenor stands on
// a low hill in the middle of the island: ring streets, broad avenues, and the
// citadel of Elros at the centre. The east road leads to the harbour of Romenna.
export function armenelos(kit) {
  const tools=shapes(kit), {detail,at,face,block,drum,pane,broadleaf,conifer,ribbon,land,curtain}=tools
  const rand=dice(1600)
  const honey=0xdccfae, coping=0xe9dfc6, golden=0xc99a3c, dusk=0x3c4046, lamp=0xffcf80, paving=0xbfb39a, sea=0x5b7386
  const {house,spire,hall,dome}=builders(tools,rand,{walls:[0xe0d4b6,0xd6c8a6,0xe8dec6,0xccbd9b,0xddd0b4],roofs:[0x5f778b,0x6b8193,0x546b80,0x8d7a55,0x9a6f4f],
    trim:coping,dusk,lamp,leading:golden,steep:.5,domed:.06,flat:.2})
  const base=.05, middle=.082, crest=.122
  const field=(x,z)=>{
    // A patchwork of fields around the city, with hedges between them.
    const u=x*5.2+.6*noise(x*2,z*2), v=z*4.4+.6*noise(z*2+4,x*2), i=Math.floor(u), j=Math.floor(v)
    const hedge=Math.min(u-i,1+i-u,v-j,1+j-v)
    return [noise(i*3.7+.5,j*5.3+.5),hedge]
  }
  const ground=(x,z)=>{
    const r=Math.hypot(x,z)
    return .044*(1-smoothstep(r,.6,1.15))+.006*noise(x*4,z*4)*smoothstep(r,.6,.8)+.004-.4*smoothstep(r,1.35,1.95)
  }
  if (detail) land([-1.75,1.75,-1.75,1.75],150,150,ground,(x,y,z)=>{
    const r=Math.hypot(x,z), [crop,hedge]=field(x,z), farm=smoothstep(r,.64,.72)*(1-smoothstep(r,1.05,1.3))
    return [lerp(1.12,1.02,farm)+farm*(.26*crop-.2*(hedge<.05)),-.8]
  },-.35)
  at(0,0,0,0,detail?1:1.5,()=>{
    if (!detail) drum(0,-.03,0,.66,.6,base+.026,0x7d8250,0,24,false)
    const n=detail?96:30, wide=[0,tau/4,Math.PI,-tau/4], narrow=[tau/8,3*tau/8,-tau/8,-3*tau/8]
    const ring=(r,a)=>[Math.sin(a)*r,Math.cos(a)*r]
    const floors=[[.6,base],[.35,middle],[.165,crest]]
    for (const [i,[r,y]] of floors.entries()) {
      const loop=circuit(n,a=>ring(r,a)).reverse()
      for (let k=0;k<n;k++) face([[0,y,0],[loop[k][0],y,loop[k][1]],[loop[k+1][0],y,loop[k+1][1]]],paving,STONE)
      curtain(circuit(n,a=>ring(r,a)),{foot:()=>i?floors[i-1][1]:.02,crest:()=>y+[.036,.014,.012][i],thick:[.0145,.0095,.008][i],tone:honey,lip:coping,merlon:i?.021:.0115,
        skip:(x,z)=>wide.some(b=>apart(Math.atan2(x,z),b)*r<(i===2?.02:.024))})
    }
    // Round towers with gilded caps along the outer wall, and paired at gates.
    for (let k=0;k<24;k++) {
      const a=(k+.5)*tau/24, [x,z]=ring(.6,a)
      if (detail || k%2) spire(x,base-.03,z,detail?.0125:.019,.098,{cap:'dome',tone:honey})
    }
    for (const a of wide) at(...((q)=>[q[0],0,q[1]])(ring(.6,a)),a,1,()=>{
      for (const s of [-1,1]) spire(s*.0325,base-.03,.004,.0145,.128,{cap:'dome',tone:honey})
      block(0,base+.026,.0,.05,.018,.02,honey); block(0,base+.044,.0,.053,.003,.023,coping)
      if (!detail) return
      for (const s of [-1,0,1]) at(s*.0165,base,0,0,1,()=>{ block(-.0082,-.01,0,.0032,.036,.02,coping) })
      drum(0,base+.047,0,.0085,.0085,.005,coping,STONE,12); dome(0,base+.052,0,.0085)
    })
    // Rows of town houses between the ring streets.
    const rows=detail?[[.558,0],[.522,0],[.478,0],[.442,0],[.4,0],[.312,1],[.276,1],[.232,1],[.2,1]]:[[.53,0],[.43,0],[.26,1]]
    for (const [r,i] of rows) {
      const plot=detail?.0268:.085, count=Math.floor(tau*r/plot)
      for (let k=0;k<count;k++) {
        const a=(k+.22*rand())*tau/count, [x,z]=ring(r,a), t=rand()
        if (wide.some(b=>apart(a,b)*r<(detail?.04:.06)) || narrow.some(b=>apart(a,b)*r<(detail?.02:.03))) continue
        const w=plot*(.72+.2*rand()), d=(detail?.0205:.055)+.004*rand(), h=(detail?.0135:.025)+.014*rand()**1.5+.003*i
        at(x,floors[i][1],z,a,1,()=>{
          if (!detail || t>.1) return house(w,d,h)
          if (t<.065) for (let j=0;j<3;j++) broadleaf((j-1)*.0075,0,(j%2-.5)*.007,.017+.008*rand(),[0x5c7040,0x6b7d47][j%2])
          else { block(0,-.004,0,w*.9,.02,d*.9,coping); block(0,.016,0,w*.96,.002,d*.96,coping); drum(0,.018,0,.0078,.0076,.005,coping,STONE,12); dome(0,.023,0,.0078) }
        })
      }
    }
    // Colonnaded avenues, planted with trees, lead to the citadel.
    if (detail) for (const a of wide) at(0,0,0,a,1,()=>{
      for (let k=0;k<15;k++) {
        const z=.19+k*.0275, y=z<.34?middle:base
        if (Math.abs(z-.35)<.014) continue
        for (const s of [-1,1]) {
          drum(s*.0165,y,z,.002,.0016,.0195,coping,STONE,6); block(s*.0165,y+.0195,z,.0046,.0016,.0046,coping)
          broadleaf(s*.0255,y,z+.0135,.018+.005*rand(),[0x5c7040,0x6b7d47,0x516639][k%3])
        }
      }
      // Steps between the levels.
      for (const [r,low,high] of [[.35,base,middle],[.165,middle,crest]]) for (let k=0;k<9;k++) block(0,low-.01,r+(k+.5)*.0036-.003,.03,.01+(high-low)*(1-k/9),.0038,coping)
    })
    // Guildhalls and libraries stand where the avenues meet the inner ring.
    if (detail) for (const [k,a] of narrow.entries()) {
      const [x,z]=ring(.262,a)
      at(x,middle+.001,z,a,1,()=>{ block(0,-.004,0,.092,.005,.088,paving); hall(.05,.062,.021,{crown:k%2?.0165:0,rise:.014}); for (const s of [-1,1]) spire(s*.036,0,.024,.0058,.052,{cap:'dome',tone:honey}) })
      // An open theatre, and a market square with a fountain.
      const [u,v]=ring(.455,a)
      at(u,base+.0005,v,a+Math.PI,1,()=>{
        if (k%2) for (let j=0;j<5;j++) for (let q=-7;q<=7;q++) at(0,0,0,q*.2,1,()=>block(0,-.004,-.016-j*.0045,.0046+j*.001,.006+j*.0034,.0048,coping))
        else { drum(0,0,0,.032,.032,.0012,0xcfc4aa,STONE,20); drum(0,.001,0,.0105,.0105,.003,coping,STONE,14); drum(0,.0035,0,.009,.009,.0007,0x5d8b99,WATER,14); drum(0,.003,0,.0016,.0006,.012,0xe6f0f2,FALL,5) }
      })
    }

    // The King's house and the tower that Elros raised.
    at(0,crest,0,0,1,()=>{
      const sides=detail?16:8
      at(0,0,-.018,0,1,()=>{
        block(0,-.01,0,.15,.0165,.1,coping)
        at(0,.0065,0,0,1,()=>{
          block(0,0,0,.082,.032,.07,honey); block(0,.032,0,.088,.0036,.076,coping)
          drum(0,.0356,0,.0325,.0315,.016,coping,STONE,sides); dome(0,.0516,0,.0322,golden,detail?20:10)
          for (const s of [-1,1]) {
            at(s*.0555,0,0,0,1,()=>hall(.032,.078,.0205,{rise:.0125,roof:sea}))
            spire(s*.0375,.0,.034,.0066,.082,{cap:'dome',tone:honey}); spire(s*.0375,.0,-.034,.0066,.07,{cap:'dome',tone:honey})
          }
          if (!detail) return
          for (let k=0;k<12;k++) at(0,.0356,0,k*tau/12,1,()=>pane(0,.003,.0326,.005,.0105,dusk,0,true))
          for (let k=-4;k<=4;k++) { drum(k*.0088,0,.0385,.0021,.0017,.03,coping,STONE,6); if (k<4) pane((k+.5)*.0088,.002,.0356,.0044,.023,k===-1||k===0?0x7a5b34:dusk,k===-1||k===0?METAL:0,true) }
          block(0,.03,.0385,.08,.0034,.006,coping)
          for (let k=0;k<7;k++) block(0,-.0165,.046+k*.0028,.05,.0165-.0022*k,.003,coping)
        })
      })
      at(0,0,-.098,0,1,()=>{
        drum(0,-.01,0,.0245,.0205,.052,honey,STONE,sides); drum(0,.042,0,.0232,.0232,.0036,coping,STONE,sides)
        drum(0,.0456,0,.0172,.0142,.092,honey,STONE,sides); drum(0,.1376,0,.0142,.0196,.006,coping,STONE,sides); drum(0,.1436,0,.0196,.0196,.003,coping,STONE,sides)
        drum(0,.1466,0,.0108,.0098,.026,honey,STONE,sides); dome(0,.1726,0,.0118,golden,sides); drum(0,.184,0,.0009,.0003,.03,golden,METAL,5)
        if (detail) for (let k=0;k<8;k++) at(0,0,0,k*tau/8,1,()=>{ pane(0,.006,.0232,.005,.026,dusk,0,true); for (let j=0;j<3;j++) pane(0,.054+j*.027,.017-.0009*j,.0034,.0165,dusk,0,true); pane(0,.15,.0108,.0028,.0165,lamp,LAMP,true) })
      })
      // Nimloth the Fair, in the courts of the King.
      drum(0,.0,.092,.0155,.0155,.002,0x6f8448,0,detail?18:8)
      drum(0,.001,.092,.0021,.0011,.018,0xe0ddd4,TIMBER,6)
      for (let k=0;k<(detail?9:3);k++) broadleaf(Math.sin(k*2.4)*.0064,.007+.0022*(k%4),.092+Math.cos(k*2.4)*.0064,.013,0xe4e6df)
      if (detail) for (const s of [-1,1]) for (let k=0;k<6;k++) conifer(s*(.05+.012*k),0,.098-.006*k,.021,0x3a5236)
    })
  })
  if (!detail) return
  const level=(x,z)=>Math.max(0,ground(x,z))
  // Roads leave by all four gates, and an aqueduct comes down from Meneltarma.
  const roads=[curve([[0,.61],[.02,.85],[-.03,1.1],[.03,1.35],[0,1.7]],.04),curve([[.61,0],[.85,-.03],[1.1,.02],[1.4,-.04]],.04),curve([[-.61,0],[-.85,.03],[-1.1,-.02],[-1.4,.05]],.04),curve([[0,-.61],[-.03,-.85],[.03,-1.1],[0,-1.4]],.04)]
  for (const [k,path] of roads.entries()) ribbon(path,k?.018:.028,0xcabf9f,STONE,level,.0035)
  const arches=20
  for (let k=0;k<arches;k++) {
    const z=lerp(-.615,-1.25,(k+.5)/arches), x=.13+.05*smoothstep(-z,.6,1.25), step=.64/arches, y=level(x,z), deck=.098
    at(x,0,z,.08,1,()=>{
      block(0,y-.03,-step*.5,.0095,deck-y+.03,.0062,honey,STONE,.88)
      block(0,deck-.007,0,.0098,.0105,step*1.05,coping)
      for (const s of [-1,1]) at(0,deck-.0068,s*step*.33,0,1,()=>block(0,-.0055,0,.0088,.0062,step*.3,honey))
      block(0,deck+.0035,0,.0042,.0004,step*1.05,0x4c7f8f,WATER)
    })
  }
  for (let k=0;k<70;k++) {
    // Farms and country houses stand among the fields.
    const a=rand()*tau, r=.72+.46*rand(), x=Math.sin(a)*r, z=Math.cos(a)*r
    if (roads.some(p=>near(p,x,z)<.04) || Math.abs(x-.15)<.05 && z<0) continue
    at(x,level(x,z),z,rand()*tau,1,()=>{ house(.024,.016,.012); if (rand()<.6) at(.018,0,.012,tau/4,1,()=>house(.018,.012,.009)); for (let j=0;j<4;j++) broadleaf(-.02+.006*j,0,.018,.017,0x62763f) })
  }
  for (let k=0;k<2600;k++) {
    const a=rand()*tau, r=.65+.75*Math.sqrt(rand()), x=Math.sin(a)*r, z=Math.cos(a)*r, [crop,hedge]=field(x,z)
    if (roads.some(p=>near(p,x,z)<.026) || Math.abs(x-.15)<.035 && z<-.55) continue
    // Hedgerow trees, orchards in some fields, and woods farther out.
    if (!(hedge<.045 && rand()<.45 || crop>.42 && r<1.15 || r>1.1 && noise(x*4,z*4)>.02)) continue
    if (r>1.1 && rand()<.35) conifer(x,level(x,z)-.003,z,.03+.02*rand(),[0x33492f,0x3e5435][k%2])
    else broadleaf(x,level(x,z)-.003,z,(crop>.42?.018:.024)+.012*rand(),[0x5c7040,0x6b7d47,0x516639,0x7a8548][k%4])
  }
}

// Angband. One unit is about a kilometre. Three peaks of ash and slag smoke over
// a thousand feet of precipice, and the gate opens at its foot. The scene is the
// winter of the Sudden Flame, when rivers of fire ran out over the plain.
export function angband(kit) {
  const {detail,at,block,drum,pane,ribbon,land,loft,curtain}=shapes(kit)
  const rand=dice(455), oct=detail?6:3
  const black=detail?0x1c1a1b:0x3b3636, iron=detail?0x2a2829:0x544d4b, rust=0x4a352b, pit=0x0a0809, ember=0xe8481c, blaze=0xff9a3a
  // The three towers of Thangorodrim: place, height, radius and crater.
  const cones=[[-.66,-1.08,1.16,.84,.055],[.03,-1.3,1.42,.98,.065],[.7,-1.04,1.08,.82,.05]]
  const plain=.055, cliff=-.36
  const chasm=[-1,1].map(s=>curve([[s*.1,-.2],[s*.135,-.05],[s*.12,.14],[s*.165,.36],[s*.15,.6],[s*.21,.82]],.03))
  const rivers=[curve([[-.17,.86],[-.32,.98],[-.38,1.14],[-.58,1.3],[-.62,1.55]],.03),curve([[.22,.84],[.3,1.0],[.24,1.18],[.4,1.36],[.38,1.6]],.03),
    curve([[-.86,-.18],[-.9,.06],[-1.04,.26],[-.98,.52],[-1.16,.74],[-1.14,1.05],[-1.32,1.3]],.03),curve([[.92,-.16],[.94,.1],[1.1,.32],[1.02,.6],[1.2,.86],[1.18,1.15]],.03)]
  const mountain=(x,z)=>{
    let h=0
    for (const [px,pz,top,r,mouth] of cones) {
      const u=x-px+.04*noise(x*4,z*4), v=z-pz+.04*noise(z*4+3,x*4), d=Math.hypot(u,v), a=Math.atan2(u,v)
      // Heaps of slag gullied by their own weight, hollow at the top.
      const flute=1+.1*Math.sin(a*9+px*9+2*noise(x*3,z*3))*smoothstep(d,.05,.3)
      const slope=top*Math.max(0,1-d*flute/r)**1.28
      h=Math.max(h,Math.min(slope,top*(1-mouth/r)**1.28-.16*(1-smoothstep(d,mouth*.35,mouth))))
    }
    return h
  }
  const ground=(x,z)=>{
    const rough=ridges(x*3.6,z*3.6,oct), side=Math.abs(x)
    // The precipice, and two arms of cliff that wall in the court of the gate.
    const face=cliff+.05*noise(x*6,2)+.025*noise(x*17,5)+.05*smoothstep(side,.1,.3)
    const wall=(.56-.24*smoothstep(side,.5,1.35))*(1-smoothstep(side,1.25,1.7))
    let h=wall*(1-smoothstep(z,face-.045,face+.012))+rough*.06*(z<face?1:0)
    const lane=.54+.07*Math.sin(z*5+Math.sign(x))+.04*noise(z*6,x)
    const arm=(.36-.2*smoothstep(z,-.3,.52))*(1-smoothstep(Math.abs(side-lane),.075,.135))*(1-smoothstep(z,.46,.56))
    h=Math.max(h,arm+(arm>.02?rough*.035:0),mountain(x,z)+rough*(.012+.14*mountain(x,z)))
    let low=plain*(1-smoothstep(Math.hypot(x,z),1.0,1.6))+.006+.01*rough*smoothstep(z,-.3,.3)
    for (const path of chasm) { const d=near(path,x,z); if (d<.09) low=lerp(.012,low,smoothstep(d,.022,.05)) }
    return Math.max(h,low)-.55*smoothstep(Math.hypot(x*.85,z+.25),1.55,2.15)
  }
  land(detail?[-2.1,2.1,-2.45,1.75]:[-1.5,1.5,-2.1,.9],detail?200:60,detail?200:60,(x,z)=>detail?ground(x,z):ground(x,z)-.6*smoothstep(Math.hypot(x*.9,z+.45),.95,1.35),(x,y,z)=>{
    const out=smoothstep(Math.hypot(x*.85,z+.25)+.12*noise(x*3,z*3),1.15,1.85)
    return [lerp(.5+.12*noise(x*6,z*6),1,out)*(detail?1:.75),y<.09?-.7:lerp(smoothstep(y,.1,.2),.4,out),.95*(1-out)]
  },detail?-.5:-.02)

  // A stream of fire: a crust that cools at the edges and a bright core.
  function lava(path,width,height,lift=.003) {
    ribbon(path,t=>width(t)*2.1,0x2a120c,0,height,lift)
    // Rafts of crust narrow the bright core, so it never runs evenly.
    const crust=(t,k)=>Math.max(.12,.62+.75*noise(t*31,k)+.3*noise(t*77,k+4))
    ribbon(path,t=>width(t)*1.3*Math.min(1.2,.5+crust(t,1)),0x6a1b09,LAMP,height,lift+.0012)
    ribbon(path,t=>width(t)*.8*crust(t,2),0xa83412,LAMP,height,lift+.0022)
    ribbon(path,t=>width(t)*.3*crust(t,3),0xee7a2a,LAMP,height,lift+.003)
  }
  if (detail) {
    for (const path of chasm) lava(path,t=>.013+.004*Math.sin(t*19),(x,z)=>.013)
    for (const [k,path] of rivers.entries()) lava(path,t=>(k<2?.012:.009)*(1+.6*t+.35*Math.sin(t*23+k)),(x,z)=>Math.max(0,ground(x,z)),.0045)
  }
  for (const [k,[px,pz,top,r,mouth]] of cones.entries()) {
    // Fire in each crater, and burning threads down the slag.
    const y=top*(1-mouth/r)**1.28-.1
    drum(px,y,pz,mouth*.9,mouth*.9,.004,ember,LAMP,detail?14:8,false); drum(px,y+.004,pz,mouth*.5,mouth*.5,.002,blaze,LAMP,detail?12:6,false)
    if (!detail) continue
    for (let j=0;j<4;j++) {
      let a=.4+j*1.55+k, u=px+Math.sin(a)*mouth*1.05, v=pz+Math.cos(a)*mouth*1.05
      const thread=[[u,v]]
      for (let q=0;q<16+6*j;q++) {
        // Follow the steepest way down.
        const e=.01, gx=ground(u-e,v)-ground(u+e,v), gz=ground(u,v-e)-ground(u,v+e), n=Math.hypot(gx,gz)||1
        u+=gx/n*.018; v+=gz/n*.018
        thread.push([u,v])
      }
      lava(thread,t=>.0052*(1-.75*t),ground,.0035)
    }
  }

  // Iron towers: tapered, ribbed, and tipped like tusks.
  function tusk(x,y,z,r,h,{sides=6,lean=0,lit=.25}={}) {
    at(x,y,z,Math.atan2(x,z),1,()=>{
      loft([polygon(0,0,r*1.25,sides,0,-.03),polygon(0,0,r,sides,0,h*.2),polygon(0,lean*.4,r*.76,sides,0,h*.72)],black,JET,false)
      drum(0,h*.72-.004,lean*.4,r*.76,r*1.06,.012,iron,JET,sides,false,0); drum(0,h*.72+.008,lean*.4,r*1.06,r*1.06,.006,iron,JET,sides,false,0)
      loft([polygon(0,lean*.4,r*.62,sides,0,h*.72+.012),polygon(0,lean*.7,r*.4,sides,0,h*.86),polygon(0,lean,r*.02,sides,0,h)],black,JET,false)
      for (let k=0;k<sides;k++) at(0,0,lean*.4,k*tau/sides,1,()=>{
        drum(0,h*.72+.013,r*.94,r*.16,0,r*(1.2+.6*(k%2)),black,JET,4,false)
        if (!detail) return
        const rows=Math.max(2,Math.round(h/.05))
        at(0,0,0,tau/sides/2,1,()=>{ for (let j=0;j<rows;j++) { const t=(j+.6)/rows, glow=rand()<lit; pane(0,h*.7*t,lerp(r*1.1,r*.76,t)*Math.cos(Math.PI/sides)-lean*.4*(1-t)+.0012,Math.min(.0042,r*.16),.011,glow?(rand()<.4?blaze:ember):pit,glow?LAMP:0) } })
      })
    })
  }
  at(0,0,0,0,detail?1:1.7,()=>{
    // The gate: an arch, wide and dark, at the foot of the mountain.
    const front=cliff+.018, sill=plain+.004
    at(0,sill,front,0,1,()=>{
      block(0,-.03,-.03,.27,.33,.075,black,JET,.86)
      for (const s of [-1,1]) {
        for (let k=0;k<4;k++) block(s*(.074+.02*k),-.03,.012-.004*k,.017,.245-.03*k+.03,.02,k%2?black:iron,JET,.7)
        tusk(s*.158,0,.022,.03,.37,{lean:.02})
      }
      for (const [w,h,z,tone] of [[.124,.205,.0085,iron],[.108,.188,.0105,0x141213],[.094,.17,.0125,pit]]) pane(0,-.004,z,w,h,tone,tone===pit?0:JET,true)
      if (!detail) return
      // Doors of iron stand half open on the red light of the forges.
      pane(0,-.004,.0132,.052,.13,0x5c1a0b,0,true); pane(0,-.004,.0138,.032,.098,0xb23a10,LAMP,true)
      for (const s of [-1,1]) at(s*.046,0,.0128,-s*.9,1,()=>{ block(s*-.0175,-.004,0,.036,.132,.004,0x353133,METAL); for (let k=0;k<5;k++) block(s*-.0175,.008+k*.026,.0024,.036,.0036,.0012,rust,METAL) })
      // Teeth hang from the arch, and spikes line the parapet.
      for (let k=-5;k<=5;k++) { const drop=.165-.0021*k*k; drum(k*.0082,drop-.03,.0165,.0003,.0026,.03,iron,JET,4,false) }
      for (let k=-7;k<=7;k++) drum(k*.0155,.262+.004*(k%2),.004,.0055,0,.05+.022*((k+8)%2),black,JET,4,false)
    })
    if (!detail) return
    // Loopholes and galleries in the precipice above.
    for (let k=0;k<150;k++) {
      const x=(rand()-.5)*1.7, y=.12+.36*rand()
      if (Math.abs(x)<.17 && y<.4) continue
      let z=cliff+.2
      while (z>cliff-.25 && ground(x,z)<y) z-=.004
      if (z<cliff-.2) continue
      const glow=rand()<.45
      at(x,y,z+.004,0,1,()=>{ block(0,-.004,-.004,.0105,.0215,.009,black,JET,.9); pane(0,0,.0008,.0046,.0125,glow?(rand()<.4?blaze:ember):pit,glow?LAMP:0) })
    }
    // Embattled walls and towers follow the crest of each arm.
    for (const s of [-1,1]) {
      const crest=[]
      for (let z=-.28;z<=.47;z+=.03) crest.push([s*(.54+.07*Math.sin(z*5+s)+.04*noise(z*6,s*.54)),z])
      const path=s>0?crest:[...crest].reverse()
      curtain(path,{foot:(x,z)=>ground(x,z)-.05,crest:(x,z)=>ground(x,z)+.034,thick:.017,tone:black,lip:iron,merlon:.0125,finish:JET})
      for (let k=1;k<crest.length;k+=4) { const [x,z]=crest[k]; tusk(x,ground(x,z)-.02,z,.0165,.13+.05*rand()) }
      const [ex,ez]=crest.at(-1)
      tusk(ex,ground(ex,ez)-.05,ez+.02,.03,.27)
    }
    // The outer rampart closes the court, with a gap for the road.
    for (const s of [-1,1]) {
      const path=curve([[s*.045,.545],[s*.2,.56],[s*.36,.545],[s*.5,.5]],.03)
      curtain(s>0?path:[...path].reverse(),{foot:(x,z)=>Math.max(.02,ground(x,z))-.05,crest:()=>plain+.085,thick:.02,tone:black,lip:iron,merlon:.013,finish:JET,outer:-1,skip:(x,z)=>chasm.some(p=>near(p,x,z)<.03)})
      tusk(s*.052,plain-.01,.548,.021,.2); tusk(s*.29,plain-.02,.556,.019,.165)
      for (const p of chasm) { const q=p.reduce((b,c)=>Math.abs(c[1]-.55)<Math.abs(b[1]-.55)?c:b); if (Math.sign(q[0])===s) at(q[0],plain+.02,q[1],0,1,()=>{ block(0,0,0,.11,.05,.014,black,JET); for (let k=-3;k<=3;k++) block(k*.0125,-.05,.002,.0024,.06,.0024,iron,METAL) }) }
    }
    // Forges, heaps of slag and the engines of war crowd the court.
    for (let k=0;k<420;k++) {
      const x=(rand()-.5)*2.5, z=-.24+1.45*rand(), y=ground(x,z), inside=Math.abs(x)<.44 && z<.52, t=rand()
      if (Math.abs(x)<.055 || y>plain+.03 || y<.02 || Math.hypot(x,z)>1.35) continue
      if ([...chasm,...rivers].some(p=>near(p,x,z)<.045) || Math.abs(z-.55)<.05 && Math.abs(x)<.55) continue
      if (!inside && t<.4) continue
      at(x,y-.002,z,rand()*tau,1,()=>{
        const s=.01+.012*rand()
        if (t<.22) { block(0,0,0,s*1.8,.013,s*1.3,0x2c2624,ROCK); drum(s*.5,.01,0,.0036,.0024,.03+.014*rand(),0x211d1d,STONE,6,false); drum(s*.5,.0545,0,.0022,.0022,.0004,ember,LAMP,6,false); pane(0,0,s*.65+.0006,s*.6,.009,ember,LAMP,true) }
        else if (t<.4) { drum(0,0,0,s,s*.86,.005,0x2c2624,ROCK,9,false); drum(0,.0048,0,s*.7,s*.7,.0006,0xa8330f,LAMP,9,false) }
        else if (t<.8) drum(0,-.004,0,s*(1+.9*rand()),s*.12,s*(.9+.7*rand()),[0x2b2523,0x332c29,0x241f1e][k%3],ROCK,7,false)
        else drum(0,-.004,0,.0032,0,.022+.02*rand(),iron,JET,4,false)
      })
    }
  })
  if (!detail) return
  // The road to the gate, between two chasms from which fire looks up.
  const road=curve([[0,cliff+.05],[.0,-.05],[.012,.2],[-.01,.45],[.0,.7],[.04,.95],[-.03,1.2],[.02,1.6]],.03)
  ribbon(road,.042,0x37302e,ROCK,(x,z)=>Math.max(0,ground(x,z)),.0035)
  for (let k=2;k<road.length-1;k+=2) for (const s of [-1,1]) {
    const [x,z]=road[k], y=Math.max(0,ground(x,z))
    if (z<cliff+.08) continue
    drum(x+s*.027,y-.004,z,.0034,.0012,.03,black,JET,4,false)
    if (k%4===0) drum(x+s*.027,y+.025,z,.0026,0,.009,blaze,LAMP,5,false)
  }
}
