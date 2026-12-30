import {Color} from 'three'
import {STONE,METAL,LAMP,ROCK,JET,tau,lerp,smoothstep,dice,noise,ridges,summit,curve,near,shapes} from './shapes.js'
import {blackTowers} from './fortresses.js'

// The first works raised in Arda, at believable scale: the two Lamps of the
// Valar, and Utumno, which Melkor delved under the mountains of the north. Each
// front faces +Z. Their light versions double as symbols, so they are thicker.

// Utumno. One unit is about a mile and a half. Most of it lies underground. What
// shows is a gate in a sheer cliff, a court with a shaft that goes down to the
// pits, and towers that grow out of the living rock.
export function utumno(kit,age) {
  const tools=shapes(kit), {detail,at,face,quad,block,drum,pane,ribbon,land,loft,curtain}=tools
  const rand=dice(1), oct=detail?6:3, frozen=age==='trees'
  const black=detail?0x202227:0x454853, iron=detail?0x2f3239:0x5d616e, pit=0x08090b, ember=0xef5a22, blaze=0xffa24c, ice=0xb7d3e2
  const shaft=blackTowers({detail,at,face,drum,pane,loft},rand,{black,iron,pit,ember,blaze})
  const peaks=[[-.86,-.56,.92,.72],[-.12,-.86,1.3,.86],[.8,-.6,1.02,.74],[-1.14,.02,.42,.5],[1.12,.06,.46,.5],[-.5,-.86,.98,.6],[.4,-.9,1.12,.68]]
  const top=.23, cliff=-.3, court=[0,.1], hole=[0,.16], R=.4, mouth=.165
  const road=curve([[0,.47],[.02,.62],[-.05,.78],[-.02,.95],[.1,1.12],[.08,1.32],[.18,1.6]],.025)
  const climb=z=>lerp(top,.012,smoothstep(z,.44,1.2))
  const ground=(x,z)=>{
    const r=Math.hypot(x,z), rough=ridges(x*3.2,z*3.2,oct), d=Math.hypot(x-court[0],z-court[1])
    const mass=summit(peaks,x+.08*noise(x*2.6,z*2.6),z+.08*noise(z*2.6+5,x*2.6)), edge=1-smoothstep(r,.98,1.44)
    let h=(mass+rough*(.03+.26*mass))*edge+.012+.01*noise(x*3,z*3)
    // A spur of rock carries the court, and the cliff rises behind it.
    const spur=top*(1-smoothstep(d*(1+.12*noise(x*5,z*5)),R-.01,R+.34))
    h=Math.max(h,spur+rough*.05*smoothstep(d,R,R+.12)*edge)
    if (z<cliff+.04 && Math.abs(x)<.6) h=Math.max(h,lerp(top,.74+.08*rough,1-smoothstep(z,cliff-.05+.02*noise(x*14,3),cliff+.012))*(1-smoothstep(Math.abs(x),.34,.6)))
    if (d<R) h=z>cliff ? lerp(top,h,smoothstep(d,R-.03,R)) : h
    // The road goes up along a ridge to the outer gate.
    if (z>.4) { const q=near(road,x,z); if (q<.12) h=lerp(climb(z),h,smoothstep(q,.02,.1)) }
    // The shaft falls away inside the court.
    if (detail) { const q=Math.hypot(x-hole[0],z-hole[1]); if (q<mouth+.01) h=lerp(.03,h,smoothstep(q,mouth-.01,mouth)) }
    return lerp(h,.004,smoothstep(r,1.2,1.44))-.2*smoothstep(r,1.44,1.7)
  }
  const shade=(x,y,z)=>{
    // Snow lies on every ledge in the long dark after the Lamps fell.
    const line=frozen ? lerp(-.12,.62,smoothstep(z+.22*noise(x*2.4,z*2.4),-.15,.75))+.05*noise(x*6,z*6) : .82+.12*noise(x*5,z*5)
    const d=Math.hypot(x-court[0],z-court[1]), swept=1-smoothstep(d,R-.02,R+.1)
    // Towards the rim the ground takes its colour from the map, snow and all.
    const out=detail ? smoothstep(Math.hypot(x,z)+.16*noise(x*3,z*3),.88,1.26) : 0
    return [detail ? lerp(lerp(.86+1.1*smoothstep(y,line,line+.12),.6,swept),1,out) : y>(frozen?.34:.95)?1.6:.72, lerp(lerp(z>.25?-1.2+1.7*smoothstep(y,.03,.16):smoothstep(y,.05,.2),.5,swept),-1.6,out), swept*.8]
  }
  land(detail?[-1.85,1.85,-1.85,1.85]:[-1.2,1.2,-1.35,1.0],detail?196:52,detail?196:52,detail?ground:(x,z)=>ground(x,z)*.92-.6*smoothstep(Math.hypot(x,z+.12),.82,1.2),shade,-.02)

  // The gate: a pointed portal, frame within frame, under a horned lintel.
  at(0,top,cliff+.015,0,detail?1:1.5,()=>{
    const w=.13, h=.3, arch=k=>{ const s=1-k*.17, n=9, rim=[]; for (let i=0;i<=n;i++) { const t=i/n; rim.push([-w*s*(t<.4?1:Math.cos((t-.4)/.6*Math.PI/2)**.75),h*s*(t<.4?t/.4*.52:.52+.48*Math.sin((t-.4)/.6*Math.PI/2)),.052-k*.016]) } return [...rim,...rim.slice(0,-1).reverse().map(([x,y,z])=>[-x,y,z])] }
    const frames=[0,1,2,3].map(arch)
    for (let k=0;k<3;k++) for (let i=1;i<frames[k].length;i++) {
      const a=frames[k][i-1], b=frames[k][i], c=frames[k+1][i], d=frames[k+1][i-1], e=[a[0]*.93,a[1]*.955,a[2]], f=[b[0]*.93,b[1]*.955,b[2]]
      quad(b,a,e,f,k%2?iron:black,JET); quad(f,e,d,c,k%2?black:iron,JET)
    }
    const glowing=frames[3]; for (let i=1;i<glowing.length;i++) face([[0,0,.001],glowing[i],glowing[i-1]],pit,0)
    // Fire burns far down behind the bars.
    pane(0,0,.0035,w*.62,h*.34,0x8c2a0c,LAMP,true); pane(0,0,.0045,w*.42,h*.2,ember,LAMP,true); pane(0,0,.0055,w*.2,h*.1,blaze,LAMP,true)
    if (detail) { for (let k=-6;k<=6;k++) block(k*.0098,0,.012,.0024,h*.49*Math.sqrt(1-(k/7.4)**2),.0024,0x3b3d43,METAL); for (let k=1;k<5;k++) block(0,k*.027,.012,.124,.002,.002,0x3b3d43,METAL) }
    for (const s of [-1,1]) {
      // Buttresses cut from the cliff, and horns above them.
      loft([0,.36,.5].map((y,i)=>{ const k=1-.34*i, c=s*(w+.055), f=.05-.012*i; return [[c-.036*k,y,-.09],[c-.03*k,y,f],[c+.03*k,y,f],[c+.036*k,y,-.09]] }),iron,JET)
      drum(s*(w+.055),.5,-.018,.021,0,.13,black,JET,5,false); drum(s*w*.52,h*1.02,.02,.0105,0,.1,black,JET,4,false)
      if (detail) for (const t of [.12,.24,.34]) pane(s*(w+.055),t,.0465-.012*(t/.36),.0062,.021,rand()<.6?ember:blaze,LAMP,true)
    }
    block(0,h*1.0,-.01,.21,.034,.06,iron,JET,.86); drum(0,h*1.09,.004,.0165,0,.125,black,JET,5,false)
    // Icicles hang from the arch like teeth.
    if (frozen||!detail) for (let k=0;k<(detail?22:9);k++) { const n=detail?22:9, a=(k+.5)/n*Math.PI, x=-Math.cos(a)*w*.93, y=h*(.5+.46*Math.sin(a)), l=.022+.034*rand(); drum(x,y-l,.054,.0002,.0042,l,ice,JET,5) }
  })
  if (!detail) {
    for (const s of [-1,1]) { shaft(s*.38,cliff+.04,.085,.1,1.0,0,{sides:6,lit:.1}); shaft(s*.62,cliff-.1,.06,.1,.92,.3,{sides:6}); shaft(s*.36,.3,.05,.02,.5,0,{sides:6}) }
    drum(0,top-.03,.16,.36,.33,.05,iron,JET,14,false); drum(0,top+.021,.16,.2,.2,.004,ember,LAMP,14,false); drum(0,top+.026,.16,.11,.11,.004,blaze,LAMP,12,false)
    return
  }
  // The shaft: a ramp winds round it, past galleries of fire, into the dark.
  const n=56, rows=6, low=.034
  for (let k=0;k<n;k++) { const a=k*tau/n, b=(k+1)*tau/n, p=(t,r,y)=>[hole[0]+Math.sin(t)*r,y,hole[1]+Math.cos(t)*r]
    quad(p(b,mouth,low),p(a,mouth,low),p(a,mouth+.004,top+.004),p(b,mouth+.004,top+.004),black,JET)
    quad(p(a,mouth,top+.004),p(a,mouth+.016,top+.004),p(b,mouth+.016,top+.004),p(b,mouth,top+.004),iron,JET)
    const y=lerp(top-.012,low+.02,k/n), v=lerp(top-.012,low+.02,(k+1)/n); quad(p(a,mouth-.026,y),p(a,mouth,y),p(b,mouth,v),p(b,mouth-.026,v),iron,JET); quad(p(a,mouth-.026,y-.012),p(a,mouth-.026,y),p(b,mouth-.026,v),p(b,mouth-.026,v-.012),black,JET)
    if (k%2===0) at(hole[0],0,hole[1],a+Math.PI,1,()=>{ for (let j=0;j<rows;j++) if (rand()<.62) pane(0,low+.012+j*.029,-mouth+.0012,.0052,.0125,rand()<.7?ember:blaze,LAMP,true) })
    if (k%4===0) at(hole[0]+Math.sin(a)*(mouth+.01),top+.003,hole[1]+Math.cos(a)*(mouth+.01),a,1,()=>drum(0,0,0,.0042,0,.024,black,JET,4,false))
  }
  drum(hole[0],low,hole[1],mouth,mouth,.001,0x3a0f05,LAMP,36,false); drum(hole[0],low+.002,hole[1],mouth*.7,mouth*.66,.002,0x8c2a0c,LAMP,30,false); drum(hole[0],low+.005,hole[1],mouth*.4,mouth*.36,.002,ember,LAMP,24,false); drum(hole[0],low+.008,hole[1],mouth*.17,mouth*.14,.002,blaze,LAMP,18,false)
  // A bridge without a rail runs over the shaft to the threshold.
  for (let k=0;k<17;k++) { const t=(k+.5)/17*2-1; block(0,top-.004,hole[1]+t*mouth,.03,.014,mouth*2/17*1.05,iron,JET); if (k%2) for (const s of [-1,1]) drum(s*.0145,top+.01,hole[1]+t*mouth,.0018,0,.011,black,JET,4,false) }
  // The wall of the court, with its towers and outer gate.
  const wall=Array.from({length:79},(_,k)=>{ const a=lerp(-Math.PI*.76,Math.PI*.76,k/78); return [court[0]+Math.sin(a)*(R-.02),court[1]+Math.cos(a)*(R-.02)] })
  curtain(wall,{foot:()=>top-.07,crest:(x,z)=>top+.052+.012*noise(x*20,z*20),thick:.02,tone:black,lip:iron,merlon:.0145,outer:-1,finish:JET,skip:(x,z)=>z>0&&Math.abs(x)<.03})
  for (let k=0;k<79;k+=6) { const [x,z]=wall[k]; if (Math.abs(x)<.05&&z>0) continue; shaft(x,z,.019+.006*rand(),top-.12,top+.12+.07*rand(),k,{sides:k%4?6:4,lit:.12}) }
  for (const s of [-1,1]) shaft(s*.046,court[1]+R-.02,.0235,top-.12,top+.21,0,{sides:4,lit:.16})
  block(0,top+.055,court[1]+R-.02,.07,.03,.026,iron,JET); for (let k=-2;k<=2;k++) block(k*.0108,top,court[1]+R-.012,.0022,.056,.0022,0x3b3d43,METAL)
  // Great towers stand against the cliff, fused with it, and lesser ones above.
  for (const [x,z,r,h] of [[-.26,cliff+.0,.05,.62],[.26,cliff+.0,.054,.7],[-.34,cliff+.07,.034,.42],[.345,cliff+.075,.034,.4],[-.2,cliff-.1,.034,.8],[.17,cliff-.11,.038,.9],[0,cliff-.13,.044,1.02],[-.09,cliff-.09,.026,.76],[.09,cliff-.09,.026,.72]]) shaft(x,z,r,top-(Math.abs(x)>.3?.3:.05),top+h,x*9,{sides:r>.045?8:6,lit:.15})
  for (let k=0,built=0;k<900&&built<30;k++) { const x=(rand()-.5)*1.7, z=cliff-.1-rand()*.6, y=ground(x,z), e=.02; if (y>1.15||y<.2||Math.abs(x)<.32&&z>cliff-.2||Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)>1.25) continue; built++; shaft(x,z,.012+.012*rand(),Math.min(y,ground(x,z+.05),ground(x-.05,z),ground(x+.05,z))-.28,y+.08+.13*rand(),rand()*tau,{sides:k%3?6:4,lit:.12}) }
  // Rows of slits show how deep the halls run behind the rock.
  for (let k=0;k<90;k++) { const x=(rand()-.5)*.66, y=top+.05+.6*rand()**1.3; if (Math.abs(x)<.24&&y<top+.52) continue; let z=cliff+.05; while (z>cliff-.5&&ground(x,z)<y) z-=.003; if (z<cliff-.45) continue; at(x,y,z+.003,0,1,()=>{ block(0,-.003,-.004,.0085,.017,.0068,iron,JET); const lit=rand()<.55; pane(0,0,-.0003,.0044,.011,lit?ember:pit,lit?LAMP:0,true) }) }
  // Fire shows in cracks below the walls, and smoke-blackened spoil lies about.
  for (const path of [[[-.44,.3],[-.52,.42],[-.5,.56],[-.62,.7],[-.6,.86]],[[.42,.34],[.5,.46],[.62,.52],[.66,.7],[.78,.8]]]) { const c=curve(path,.02); ribbon(c,t=>.022*(1-.6*t),0x2a120c,0,ground,.003); ribbon(c,t=>.011*(1-.7*t)*(1+.6*noise(t*40,3)),0xa83412,LAMP,ground,.0045); ribbon(c,t=>.0042*(1-.7*t),blaze,LAMP,ground,.0055) }
  ribbon(road,.03,0x3a3838,STONE,(x,z)=>Math.max(0,ground(x,z)),.004)
  for (let k=3;k<road.length-6;k+=5) for (const s of [-1,1]) { const [x,z]=road[k], y=ground(x+s*.024,z); drum(x+s*.024,y-.01,z,.0048,.0034,.036,black,JET,5,false); drum(x+s*.024,y+.026,z,.0032,.0005,.0105,k%2?blaze:ember,LAMP,5,false) }
  for (let k=0;k<420;k++) {
    const a=rand()*tau, r=.5+.75*rand(), x=Math.sin(a)*r, z=.1+Math.cos(a)*r, y=ground(x,z), s=.006+.016*rand()**2
    if (z<-.1 || near(road,x,z)<.035 || Math.hypot(x,z)>1.3 || y<.008) continue
    // Shards of ice in the frozen age, boulders before it.
    if (frozen && k%2) at(x,y-.004,z,rand()*tau,1,()=>loft([[[-s,0,-s*.8],[-s*.7,0,s],[s,0,s*.6],[s*.6,0,-s]],[[-s*.2+s*.5,s*2.3,0],[-s*.1+s*.5,s*2.3,s*.16],[s*.6,s*2.3,s*.1],[s*.55,s*2.3,-s*.1]]],ice,JET))
    else at(x,y-.004,z,rand()*tau,1,()=>block(0,0,0,s*1.7,s*1.2,s*1.3,0x4a4644,ROCK,.6))
  }
}

// The Lamps. One unit is about two miles, and each pillar stands higher than any
// mountain of later days. Illuin shone silver-blue in the north, Ormal high and
// golden in the south, over the first forests and grasslands of the world.
export function lamp(kit,id) {
  const tools=shapes(kit), {detail,at,quad,block,drum,lathe,conifer,broadleaf,land,loft}=tools
  const north=id==='illuin', rand=dice(north?1:2), oct=detail?5:2
  const stone=north?0xc9d3da:0xd8bd95, deep=north?0x9fb0bc:0xb08d62, metal=north?0xbfccd4:0xd6a13f, trim=north?0x8ea4b2:0xa8742c
  const glow=north?0xc4ebff:0xf7ab3c
  const height=2.05, foot=detail?.125:.17, head=detail?.07:.105, globe=detail?.165:.29
  const spine=(x,z)=>x-.1*Math.sin(z*1.7)-.08*noise(z*2,3)
  const ground=(x,z)=>{
    const r=Math.hypot(x,z), rough=ridges(x*2.8,z*2.8,oct), u=spine(x,z), edge=1-smoothstep(r,.85,1.4)
    // A bare ridge runs north and south, and the pillar is rooted in its height.
    const back=.26*Math.exp(-(u*u/.12+z*z/1.3))+.13*(1-smoothstep(r,.12,.55))
    let h=.014+.012*noise(x*2.6,z*2.6)+(back+rough*(.012+.42*back))*edge
    h=lerp(h,.36,1-smoothstep(r,.2,.34))
    return lerp(h,.004,smoothstep(r,1.15,1.44))-.2*smoothstep(r,1.44,1.7)
  }
  const shade=(x,y,z)=>{ const r=Math.hypot(x,z); return [1.04+.2*(1-smoothstep(r,.25,1.3)),r<.3?.4:-1.3+2.4*smoothstep(y,.08,.24),0] }
  land(detail?[-1.85,1.85,-1.85,1.85]:[-.82,.82,-.82,.82],detail?172:30,detail?172:30,detail?ground:(x,z)=>.36*(1-smoothstep(Math.hypot(x,z),.16,.72))+.04*noise(x*6,z*6)-.12*smoothstep(Math.hypot(x,z),.6,.8),shade,-.02)

  // Steps, a drum of masonry, and buttresses that grip the rock.
  const y0=.36, m=detail?40:14
  for (let k=0;k<(detail?6:3);k++) { const n=detail?6:3, r=lerp(detail?.3:.42,foot*1.45,k/n); drum(0,y0-.05+k*.016,0,r,r-.004,.05+.0165,k%2?deep:stone,STONE,m) }
  const base=y0+(detail?.096:.05), buttress=detail?12:6
  for (let k=0;k<buttress;k++) at(0,0,0,(k+.5)*tau/buttress,1,()=>{
    const t=foot*.17, out=[[foot*2.05,y0-.03],[foot*1.72,base+.075],[foot*1.3,base+.2],[foot*1.0,base+.42]]
    for (let j=1;j<4;j++) { const [r0,a]=out[j-1], [r1,b]=out[j], w0=t*(1-.18*(j-1)), w1=t*(1-.18*j)
      quad([-w0,a,r0],[w0,a,r0],[w1,b,r1],[-w1,b,r1],j%2?stone:deep,STONE)
      for (const s of [-1,1]) { const p=[[s*w0,a,r0],[s*w0,a,foot*.6],[s*w1,b,foot*.6],[s*w1,b,r1]]; quad(...(s>0?p:p.reverse()),stone,STONE) } }
    if (detail) { drum(0,base+.074,foot*1.7,.0062,0,.034,metal,METAL,6,false); drum(0,base+.199,foot*1.3,.005,0,.028,metal,METAL,6,false) }
  })
  // One fluted shaft, bound with bands of metal, narrows all the way up.
  const flutes=detail?32:10, radius=t=>lerp(foot,head,1-(1-t)**1.6), rim=(y,r)=>Array.from({length:flutes},(_,k)=>{ const a=k*tau/flutes, q=r*(k%2?.925:1); return [Math.sin(a)*q,y,Math.cos(a)*q] })
  const levels=detail?14:5, end=y0+height*.8
  loft(Array.from({length:levels+1},(_,k)=>rim(lerp(base,end,k/levels),radius(k/levels))),stone,STONE)
  for (const t of detail?[.0,.17,.36,.54,.71,.86]:[.0,.45,.86]) { const y=lerp(base,end,t), r=radius(t)*1.035; drum(0,y,0,r,r,.013,metal,METAL,m); if (detail) { drum(0,y-.006,0,r*1.02,r*1.02,.004,trim,METAL,m); drum(0,y+.015,0,r*1.02,r*1.02,.004,trim,METAL,m); for (let k=0;k<16;k++) at(0,y+.0065,0,k*tau/16,1,()=>block(0,-.003,r+.001,.0055,.006,.0032,glow,LAMP)) } }
  // Ribs spring from the neck and open under the bowl like a flower.
  const ribs=detail?16:8, bowl=end+globe*.62, cup=globe*1.02
  for (let k=0;k<ribs;k++) at(0,0,0,k*tau/ribs,1,()=>{ const n=detail?7:3, p=j=>{ const t=j/n; return [end-.15*(1-t)+t*(bowl-end),lerp(head*.98,cup,t**2.1)] }, w=head*.13
    for (let j=0;j<n;j++) { const [a,r]=p(j), [b,s]=p(j+1); quad([-w,a,r+.009],[w,a,r+.009],[w,b,s+.009],[-w,b,s+.009],metal,METAL); quad([w,a,r-.012],[-w,a,r-.012],[-w,b,s-.012],[w,b,s-.012],trim,METAL); for (const e of [-1,1]) { const c=[[e*w,a,r+.009],[e*w,a,r-.012],[e*w,b,s-.012],[e*w,b,s+.009]]; quad(...(e>0?c:c.reverse()),metal,METAL) } } })
  lathe(0,end-.02,0,[[head*.9,0],[cup*.42,globe*.2],[cup*.78,globe*.42],[cup*.98,globe*.68]],deep,STONE,detail?32:12)
  drum(0,bowl,0,cup*1.04,cup*1.07,.016,metal,METAL,m); drum(0,bowl+.016,0,cup*1.07,cup*1.0,.009,trim,METAL,m)
  // The light itself, held in a vessel of crystal.
  const hot=c=>detail?c:new Color(c).multiplyScalar(1.7), centre=bowl+globe*.62, ball=(r,tone,sides,rings)=>lathe(0,centre,0,Array.from({length:rings+1},(_,j)=>{ const a=-Math.PI/2+Math.PI*j/rings; return [Math.max(1e-5,r*Math.cos(a)),r*Math.sin(a)] }),tone,LAMP,sides)
  ball(globe*.86,hot(glow),detail?30:12,detail?14:6)
  const cage=north?12:16
  for (let k=0;k<(detail?cage:cage/2);k++) at(0,centre,0,(k+.5)*tau/(detail?cage:cage/2),1,()=>{
    const w=detail?.0036:.013, R=globe*.93, n=detail?12:5
    if (north) {
      // Illuin: slender silver ribs that close in a spire.
      for (let j=0;j<n;j++) { const e=t=>{ const a=lerp(-.62,Math.PI/2,t); return [R*Math.sin(a)+(t>.75?globe*.5*((t-.75)/.25)**2:0),Math.max(.002,R*Math.cos(a))] }, [a,r]=e(j/n), [b,s]=e((j+1)/n); quad([-w,a,r],[w,a,r],[w,b,s],[-w,b,s],metal,METAL); quad([w,a,r-.004],[-w,a,r-.004],[-w,b,s-.004],[w,b,s-.004],trim,METAL) }
    } else {
      // Ormal: rays of gold that open outwards like the sun.
      const long=k%2?1.75:1.42, e=t=>[lerp(-globe*.58,globe*(.55+.42*long*.5),t),R*(.86+.3*Math.sin(t*Math.PI*.62)+(k%2?.16:.05)*t*t)]
      for (let j=0;j<n;j++) { const [a,r]=e(j/n), [b,s]=e((j+1)/n), w0=w*1.5*(1-.92*(j/n)**2), w1=w*1.5*(1-.92*((j+1)/n)**2); quad([-w0,a,r],[w0,a,r],[w1,b,s],[-w1,b,s],metal,METAL); quad([w0,a,r-.005],[-w0,a,r-.005],[-w1,b,s-.005],[w1,b,s-.005],trim,METAL) }
    }
  })
  if (detail) for (const t of north?[-.35,.25,.62]:[-.3]) drum(0,centre+globe*.93*t-.002,0,globe*.935*Math.sqrt(1-t*t),globe*.935*Math.sqrt(1-t*t),.004,metal,METAL,40)
  if (north) { drum(0,centre+globe*1.36,0,globe*.075,globe*.05,.02,metal,METAL,12); drum(0,centre+globe*1.36+.02,0,globe*.05,0,globe*.5,metal,METAL,10) }
  else { drum(0,centre+globe*.86,0,globe*.16,globe*.1,globe*.09,metal,METAL,14); drum(0,centre+globe*.95,0,globe*.1,0,globe*.3,metal,METAL,10) }
  if (!detail) return

  // The first forests, in the light that woke them.
  for (let k=0;k<9000;k++) {
    const x=(rand()-.5)*3, z=(rand()-.5)*3, r=Math.hypot(x,z), y=ground(x,z), e=.012
    if (r<.36 || r>1.42 || y<.004 || noise(x*2.6+(north?3:9),z*2.6)<-.05+.75*smoothstep(r,.95,1.42)+.3*smoothstep(y,.16,.3)) continue
    const steep=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
    if (steep>.95) continue
    const s=.022+.016*rand()
    if (rand()<(north?.6:.12)) conifer(x,y-.003,z,s*1.15,north?[0x35564a,0x2c4a42,0x42655a][k%3]:[0x4c6338,0x5a7040][k%2])
    else broadleaf(x,y-.002,z,s*1.1,north?[0x4e7358,0x5d8265,0x446852][k%3]:[0x86903c,0x9aa045,0x747f38,0xb0a04a][k%4])
  }
}
