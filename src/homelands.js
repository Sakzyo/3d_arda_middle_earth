import {STONE,TILE,METAL,LAMP,TIMBER,ROCK,LAND,WATER,THATCH,JET,tau,lerp,smoothstep,
  dice,noise,ridges,summit,curve,near,table,shapes} from './shapes.js'
import {builders} from './elderdays.js'

// The quiet country of the West, at believable scale: Hobbiton, Bree and the
// Grey Havens. Each front faces +Z. Their light versions double as symbols on
// the globe, so they show a few buildings much enlarged.

const mix=(i,j)=>{ const s=Math.sin(i*127.1+j*311.7)*43758.5453; return s-Math.floor(s) }

// Fields laid out in uneven rows, as on an old parish map. Returns the crop of
// the field at a point, and the hedges between fields as a list of short pieces.
function parish([a,b,c,d],seed) {
  const det=a*d-b*c, shift=j=>mix(j,seed)*.9
  const crop=(x,z)=>{ const v=c*x+d*z, j=Math.floor(v), i=Math.floor(a*x+b*z-shift(j)); return mix(i*1.7+seed,j*2.3) }
  const place=(u,v)=>[(d*u-b*v)/det,(a*v-c*u)/det]
  function hedges(reach,step) {
    const list=[], n=Math.ceil(reach*Math.hypot(a,b)), m=Math.ceil(reach*Math.hypot(c,d)), along=step*Math.hypot(a,b), down=step*Math.hypot(c,d)
    for (let j=-m;j<=m;j++) {
      for (let u=-n;u<n;u+=along) list.push(place(u,j))
      for (let i=-n;i<n;i++) for (let v=0;v<1;v+=down) list.push(place(i+shift(j),j+v))
    }
    return list
  }
  return {crop,hedges}
}

// Shapes that the Shire and Bree have in common.
function countryside(tools,rand) {
  const {detail,at,face,quad,block,drum,pane,pitch,crown}=tools
  const dusk=0x33393a, amber=0xffc66e, brick=0x8d5a43
  const arc=(a,b,n,z)=>Array.from({length:n+1},(_,k)=>[a*Math.cos(k*Math.PI/n),b*Math.sin(k*Math.PI/n),z])
  function disc(x,y,z,r,color,finish=0,n=detail?14:9) {
    for (let k=0;k<n;k++) {
      const p=k*tau/n, q=(k+1)*tau/n
      face([[x,y,z],[x+r*Math.cos(p),y+r*Math.sin(p),z],[x+r*Math.cos(q),y+r*Math.sin(q),z]],color,finish)
    }
  }
  // A hobbit-hole: a turf vault with a low front of plaster and brick, a round
  // door, round windows, and a chimney coming up through the grass.
  function hole(w,{paint=0x3f6a3f,front=0xcdb88e,panes=2,depth=w*.95,h=w*.38,turf=1.08}={}) {
    const rows=detail?5:3, n=detail?14:9, tone=detail?[turf,-4,0]:0x718a45
    const ring=k=>{
      const t=k/rows, s=Math.sqrt(Math.max(0,1-t*t))
      return arc(w/2*s,h*s,n,-depth*t).map(([x,y,z])=>[[x,y-.003,z],[x/(w*w/4),y/(h*h)+.6/h,z/(depth*depth)]])
    }
    for (let k=0;k<rows;k++) {
      const a=ring(k), b=ring(k+1)
      for (let j=0;j<n;j++) for (const q of [[a[j],b[j],b[j+1]],[a[j],b[j+1],a[j+1]]]) {
        if (k===rows-1 && q[2]===b[j+1] && q[1]===b[j]) continue
        face(q.map(p=>p[0]),detail?[tone,tone,tone]:tone,detail?LAND:0,q.map(p=>p[1]))
      }
    }
    block(0,-.03,-.0052,w*.95,.0302,.007,0x9a8b74)
    const wall=arc(w*.475,h*.94,n,-.0016)
    for (let j=0;j<n;j++) face([[0,0,-.0016],wall[j],wall[j+1]],front,STONE)
    // A lip of thatch and turf hangs over the front.
    const lip=arc(w*.505,h*1.02,n,.0022)
    for (let j=0;j<n;j++) quad(wall[j],lip[j],lip[j+1],wall[j+1],0x6d5a38,THATCH)
    const r=Math.min(h*.36,w*.125), y=r*1.02
    disc(0,y,-.0009,r*1.22,0x6a5138,TIMBER); disc(0,y,-.0004,r,paint,TIMBER)
    if (detail) { disc(0,y,.0001,r*.09,0xc9a24e,METAL,6); for (const s of [-1,1]) disc(s*r*.55,y,.0000,r*.05,0x3a3430,METAL,5) }
    const each=[]
    for (let k=1;k<=panes;k++) for (const s of k*2>panes&&panes%2?[1]:[-1,1]) each.push(s*(r*1.2+(k-.1)*w*.135))
    for (const x of each) {
      const top=h*.94*Math.sqrt(Math.max(0,1-(x/(w*.475))**2)), q=Math.min(r*.62,top*.4), lit=rand()<.4
      if (q<r*.25) continue
      disc(x,top*.48,-.0009,q*1.25,0x6a5138,TIMBER,detail?12:8); disc(x,top*.48,-.0004,q,lit?amber:dusk,lit?LAMP:0,detail?12:8)
      if (detail) { pane(x,top*.48-q,.0,q*.14,q*2,0x6a5138); pane(x,top*.48-q*.07,.0001,q*2,q*.14,0x6a5138) }
    }
    at(w*.2,h*.72,-depth*.34,0,1,()=>{ block(0,0,0,w*.062,h*.62,w*.052,brick); block(0,h*.62,0,w*.078,h*.06,w*.066,0xa07158); if (detail) for (const s of [-1,1]) drum(s*w*.016,h*.67,0,w*.011,w*.012,h*.13,0xa5674a,STONE,6,false) })
  }
  // A front garden: a path, beds of flowers and a hedge or paling.
  function garden(w,d,gap=.006) {
    block(0,-.034,d*.5,w*1.03,.0325,d*1.02,0x9a8b74)
    block(0,-.0016,d*.5,w*1.01,.0017,d,0x6f8a45,0)
    block(0,-.004,d*.5,gap*.8,.0046,d,0xb8a27a,ROCK)
    for (const s of [-1,1]) {
      block(s*(w*.27+gap*.25),-.004,d*.42,w*.4,.0045,d*.6,0x6b5238,0)
      for (let k=0;k<Math.round(w*170);k++) {
        const x=s*(gap+rand()*w*.42), z=d*(.16+.55*rand()), tone=[0xd8574a,0xe9c04a,0xe8e4d8,0xb56bb0,0xe08a3c][Math.floor(rand()*5)]
        drum(x,0,z,.0013,.0004,.0022,0x55753a,0,4,false); drum(x,.002,z,.0011,.0005,.0011,tone,0,4,false)
      }
      const n=Math.max(2,Math.round(w*.5/.0062))
      for (let k=0;k<n;k++) crown(s*(gap*.7+(k+.5)/n*(w*.5-gap*.5)),.0012,d*.93,.0043,.0036,0x4c6a34,false)
      for (let k=0;k<3;k++) crown(s*w*.5,.0012,d*(.2+.28*k),.004,.0036,0x4c6a34,false)
    }
  }
  // The height at which a front stands clear of the slope along its whole width.
  const level=(ground,x,z,yaw,w)=>Math.max(...[-.46,0,.46].map(t=>ground(x+Math.cos(yaw)*w*t+Math.sin(yaw)*.004,z-Math.sin(yaw)*w*t+Math.cos(yaw)*.004)))
  // A cottage or a farm building with its front on +Z and its ridge along X.
  function cottage(w,d,h,rise,{walls=0xd8c8a4,roof=0x8f7c50,finish=THATCH,round=false,stories=1,chimneys=1,lit=.28,frame=false}={}) {
    block(0,-.02,0,w,h+.02,d,walls,STONE)
    at(0,h-.0012,0,tau/4,1,()=>pitch(0,0,0,d*1.24,rise,w*1.08,roof,finish,{gable:walls}))
    for (let k=0;k<chimneys;k++) at((k?-1:1)*w*.36,h+rise*.35,0,0,1,()=>{ block(0,0,0,w*.085,rise*.95,w*.08,0x84695a); block(0,rise*.95,0,w*.105,.0012,w*.1,0x9b8877) })
    if (!detail) return
    const bays=Math.max(2,Math.round(w/.0105))
    for (const back of [0,1]) at(0,0,0,back*Math.PI,1,()=>{
      for (let s=0;s<stories;s++) for (let k=0;k<bays;k++) {
        const x=((k+.5)/bays-.5)*w*.92, y=s*h/stories, door=!back && !s && k===(bays>>1), glow=rand()<lit, r=Math.min(.0021,h/stories*.24)
        if (door) { if (round) { disc(x,.0034,d/2+.0006,.0034,0x5b432f,TIMBER,10); disc(x,.0034,d/2+.001,.0028,[0x3f6a3f,0x8c3f30,0x35607a,0xb08a35][Math.floor(rand()*4)],TIMBER,10) } else pane(x,0,d/2+.0008,.0036,Math.min(.0075,h/stories*.8),0x4d3828,TIMBER) }
        else if (round) { disc(x,y+h/stories*.52,d/2+.0006,r*1.25,0x5b432f,TIMBER,9); disc(x,y+h/stories*.52,d/2+.001,r,glow?amber:dusk,glow?LAMP:0,9) }
        else pane(x,y+h/stories*.34,d/2+.0007,.0028,h/stories*.42,glow?amber:dusk,glow?LAMP:0)
      }
      if (frame) for (let s=0;s<=stories;s++) block(0,s*h/stories-.0004,d/2,w,.0009,.0014,0x57412d,TIMBER)
    })
    if (frame) for (const s of [-1,1]) for (const f of [-1,1]) block(s*w*.49,0,f*d*.49,.0014,h,.0014,0x57412d,TIMBER)
    at(w/2,0,0,tau/4,1,()=>pane(0,h*.95,.0009,.0026,rise*.3,dusk))
  }
  // A great tree, built from clusters of leaves on a short, thick trunk.
  function elder(x,y,z,s,leaves,bark=0x5f4a35) {
    drum(x,y-.01,z,s*.075,s*.045,s*.45+.01,bark,TIMBER,detail?8:5)
    for (let k=0;k<(detail?15:6);k++) {
      const a=k*2.4, r=s*(.09+.25*Math.sqrt((k+.5)/(detail?15:6))), top=s*(.86-.42*(r/s/.34)**2)
      crown(x+Math.sin(a)*r,y+top-.06*s*(k%3),z+Math.cos(a)*r,s*(detail?.17:.25),s*(detail?.145:.21),leaves[k%leaves.length],detail)
    }
  }
  // A humpbacked bridge of stone, from one bank to the other along Z.
  function bridge(x,z,yaw,span,w,low,high,tone=0xa79c88) {
    at(x,0,z,yaw,1,()=>{
      const n=detail?14:6, deck=t=>high+(.011+span*.06)*(1-(2*t)**2), open=t=>low+(high-low+.006+span*.06)*Math.sqrt(Math.max(0,1-(2*t/.66)**2))-.002
      for (let k=0;k<n;k++) {
        const p=k/n-.5, q=(k+1)/n-.5, u=p*span, v=q*span, a=deck(p), b=deck(q), c=Math.abs(p)<.33?open(p):low-.03, d=Math.abs(q)<.33?open(q):low-.03, h=w/2
        quad([-h,a,u],[-h,b,v],[h,b,v],[h,a,u],0xb9a888,STONE)
        quad([h,c,u],[h,a,u],[h,b,v],[h,d,v],tone,STONE); quad([-h,d,v],[-h,b,v],[-h,a,u],[-h,c,u],tone,STONE)
        for (const s of [-1,1]) block(s*h,(a+b)/2-.001,(u+v)/2,.0022,.0052,span/n*1.04,tone)
      }
    })
  }
  return {disc,hole,garden,level,cottage,elder,bridge}
}

// Hobbiton. One unit is about 170 metres, with the doors somewhat enlarged. The
// Water runs past the Mill, and the lane climbs to Bag End near the top of the
// Hill, much as in Tolkien's own painting of the scene.
export function shire(kit,age) {
  const tools=shapes(kit), {detail,at,face,quad,block,drum,crown,broadleaf,conifer,ribbon,land}=tools
  const rand=dice(1420), later=age==='fourth'
  const {hole,garden,level,cottage,elder,bridge}=countryside(tools,rand)
  const green=0x3f6b3c, thatch=0x97844f
  if (!detail) {
    // The symbol: one round door in a green hill, under a tree.
    for (const [x,z,w,yaw,paint] of [[-.52,-.2,.62,-.25,0x9a6a2c],[.55,-.22,.6,.28,0x35607a],[0,.12,1.0,0,green]]) at(x,0,z,yaw,1,()=>hole(w,{paint,depth:w*.8}))
    elder(.08,.3,-.32,.85,later?[0xd2a944,0xe0bb55,0xb98f38]:[0x5f7c39,0x6f8b42,0x4e6a31],later?0xc6c3ba:undefined)
    elder(-.72,0,.2,.42,[0x64803c,0x557236]); elder(.76,0,.22,.4,[0x6f8b42,0x5a7738])
    for (let k=0;k<9;k++) drum(.045*Math.sin(k*.7),-.01,.2+k*.085,.06,.056,.02,0xb8a27a,0,8,false)
    return
  }
  const water=curve([[-1.9,.72],[-1.45,.6],[-1.1,.68],[-.72,.56],[-.36,.6],[-.02,.56],[.3,.49],[.62,.56],[.9,.5],[1.1,.36],[1.3,.24]],.04)
  // The Brandywine follows its course on the map, round the north and east.
  const brandywine=curve([[.1,-1.95],[.25,-1.47],[.51,-.89],[.66,-.7],[1.0,-.51],[1.36,-.44],[1.38,-.1],[1.31,.17],[1.52,.2],[1.75,.3],[1.8,.9]],.05)
  const pool=[.76,.55], hills=[[.03,-.42,.285,.40],[-.78,-.32,.12,.33],[.84,-.34,.135,.34],[-.42,-1.02,.16,.40],[-.02,-1.2,.1,.34],[-1.05,.18,.07,.3],[.45,1.02,.075,.32],[-.62,1.08,.08,.32]]
  const pond=(x,z)=>Math.hypot(x-pool[0],(z-pool[1])*1.7)
  const ground=(x,z)=>{
    let h=.03+.012*noise(x*2.2,z*2.2)+.004*noise(x*7,z*7)
    for (const [u,v,top,r] of hills) h+=top*Math.exp(-(((x-u)**2+((z-v)*1.05)**2)/(r*r))*1.35)
    const d=Math.min(near(water,x,z),Math.max(0,pond(x,z)-.115))
    h=lerp(.010,h,smoothstep(d,.018,.12))
    h=lerp(.004,h,smoothstep(near(brandywine,x,z),.035,.13))
    // Run out level with the country around, so that no edge shows.
    const r=Math.hypot(x,z)
    return lerp(h,.001,smoothstep(r,.98,1.36))-.12*smoothstep(r,1.38,1.75)
  }
  const lane=curve([[.03,1.02],[.0,.86],[-.03,.68],[-.03,.56],[-.05,.42],[-.13,.28],[-.1,.14],[.05,.06],[.12,-.04],[.03,-.11],[-.01,-.165]],.02)
  const row=curve([[.05,.055],[-.12,.02],[-.26,.03],[-.4,.1],[-.6,.12],[-.85,.2],[-1.2,.3]],.03)
  const east=curve([[-1.6,.98],[-1.1,.9],[-.6,.93],[-.2,.88],[.0,.86],[.35,.83],[.8,.86],[1.2,.74],[1.65,.66]],.03)
  const bywater=curve([[-.05,.42],[.2,.36],[.45,.36],[.72,.38],[.95,.33],[1.25,.16]],.03)
  const lanes=[lane,row,east,bywater], clear=(x,z,r)=>lanes.some(p=>near(p,x,z)<r)
  const {crop,hedges}=parish([4.3,1.2,-1.0,4.7],3)
  land([-1.75,1.75,-1.75,1.75],168,168,ground,(x,y,z)=>{
    // Pasture, ripe corn, hay and plough-land.
    const kind=crop(x,z), far=1-smoothstep(Math.hypot(x,z),1.0,1.3)
    const field=far*(1-smoothstep(y,.11,.15))*smoothstep(near(water,x,z),.05,.09)*smoothstep(Math.hypot(x-.33,z-.19),.12,.17)
    const ripe=kind>.8?.72:kind<.09?.5:0
    return [1.12+field*(kind>.8?.14:kind<.09?-.28:.26*(kind-.45)),-4,ripe*field]
  },-.4)
  ribbon(water,t=>.034+.012*Math.sin(t*17),0x2a5560,WATER,(x,z)=>Math.max(0,ground(x,z)),.0035,true)
  ribbon(brandywine,t=>.075+.02*Math.sin(t*13),0x234a57,WATER,(x,z)=>Math.max(0,ground(x,z)),.004,true)
  const shore=k=>{ const a=k*tau/36, r=.115*(1+.09*Math.sin(3*a)+.05*Math.sin(5*a)); return [pool[0]+Math.sin(a)*r,.0142,pool[1]+Math.cos(a)*r/1.7] }
  for (let k=0;k<36;k++) face([[pool[0],.0142,pool[1]],shore(k),shore(k+1)],0x2a5560,WATER,Array(3).fill([0,1,0]))
  const pathway=(x,z)=>Math.max(0,ground(x,z))
  for (const [k,p] of lanes.entries()) ribbon(p,k===2?.02:.0125,0xb39d74,ROCK,pathway,.0024)
  bridge(-.03,.565,.03,.092,.017,.004,.024)

  // Every hole looks out from its slope, with a garden before the door.
  const taken=[]
  function dig(x,z,width,options={},yard=.03) {
    const e=.014, w=width*1.32, plot=yard*1.25, yaw=options.yaw ?? Math.atan2(ground(x-e,z)-ground(x+e,z),ground(x,z-e)-ground(x,z+e)), y=level(ground,x,z,yaw,w)
    taken.push([x,z,w*.8])
    at(x,y,z,yaw,1,()=>hole(w,options))
    at(x,y-.0008,z,yaw,1,()=>garden(w*.95,plot))
  }
  // Bag End, with the best rooms on the garden side and an oak on the roof.
  dig(-.015,-.205,.125,{paint:0x2f6b38,panes:4,front:0xd6c59d,yaw:.02,h:.047},.036)
  elder(.012,ground(.012,-.29)+.012,-.3,.105,[0x5d7937,0x6c873f,0x4d6830])
  // Bagshot Row, just below it, and the newer diggings along the lanes.
  const paints=[0xc09a35,0x35607a,0x8c3f30,0x4a7a44,0x9a6a2c,0x5a4a7a,0x7a8f3a]
  for (const [k,[x,z,w]] of [[-.1,-.018,.07],[-.19,-.02,.066],[-.28,-.005,.07],[-.4,.055,.066],[-.52,.075,.07],[.2,-.03,.068],[.3,-.06,.066],[.24,.08,.064],[.4,.02,.066],
    [-.72,.115,.066],[-.9,.17,.062],[.62,.12,.066],[.78,.1,.07],[.93,.12,.064],[-.98,.02,.06],[.44,.8,.064],[.28,.77,.06],[-.45,.81,.064],[-.62,.84,.062],[-.8,.83,.06]].entries())
    dig(x,z,w,{paint:paints[k%7],panes:2+k%2,front:[0xcdb88e,0xb98a68,0xd6c8a6][k%3],...(z>.7?{yaw:Math.PI*.02}:{})},.026)

  // The Mill stands by the bridge, with its wheel in the stream.
  at(-.115,ground(-.115,.505),.515,.12,1,()=>{
    block(0,-.03,0,.036,.066,.034,0xc4b697); at(0,.0355,0,tau/4,1,()=>tools.pitch(0,0,0,.042,.021,.041,0x76614a,TILE,{gable:0xc4b697}))
    at(-.031,0,-.002,0,1,()=>cottage(.03,.026,.017,.014,{walls:0xc4b697,roof:0x76614a,finish:TILE}))
    for (const y of [.004,.0145,.025]) for (const x of [-.009,.004,.012]) tools.pane(x,y,.0176,.0032,.0052,rand()<.3?0xffc66e:0x33393a,0)
    at(.0195,.001,.012,tau/4,1,()=>{
      const r=.0165, n=12
      for (const s of [0,.0062]) for (let k=0;k<n;k++) {
        const p=k*tau/n, q=(k+1)*tau/n, a=[Math.cos(p),Math.sin(p)], b=[Math.cos(q),Math.sin(q)]
        for (const f of [0,1]) { const c=[[a[0]*r*.82,a[1]*r*.82,s],[a[0]*r,a[1]*r,s],[b[0]*r,b[1]*r,s],[b[0]*r*.82,b[1]*r*.82,s]]; quad(...(f?c.reverse():c),0x5b442f,TIMBER) }
        if (s) for (const f of [0,1]) { const c=[[a[0]*r*.7,a[1]*r*.7,0],[a[0]*r*1.04,a[1]*r*1.04,0],[a[0]*r*1.04,a[1]*r*1.04,.0062],[a[0]*r*.7,a[1]*r*.7,.0062]]; quad(...(f?c.reverse():c),0x6d533a,TIMBER) }
      }
    })
  })
  // The Old Grange, farms, and cottages by the water.
  const farms=[[-.235,.335,.5,.062,.028,.016,.024],[.19,.27,-.3,.036,.022,.0115,.016],[.12,.43,.1,.034,.02,.011,.015],[-.27,.47,.2,.034,.02,.011,.015],[-.4,.44,-.2,.036,.021,.011,.016],[.27,.4,.3,.032,.02,.011,.015],
    [.5,.42,.0,.036,.021,.011,.016],[.62,.42,.1,.034,.02,.011,.015],[.88,.4,-.1,.036,.021,.0115,.016],[1.03,.4,-.4,.034,.02,.011,.015],[.16,.93,3.1,.034,.021,.011,.015],[-.18,.96,3.2,.036,.021,.011,.016],[.62,.93,3.1,.05,.026,.017,.02],
    [-.95,.42,.3,.05,.026,.014,.021],[1.12,-.1,-.5,.05,.026,.014,.021],[-1.15,-.12,.6,.048,.026,.014,.02],[-.3,1.16,3.0,.046,.025,.014,.02],[.98,1.0,2.8,.046,.025,.014,.02],[.1,-1.05,.2,.046,.025,.014,.02],[-1.0,.8,2.9,.036,.021,.011,.016]]
  for (const [k,[x,z,yaw,w,d,h,rise]] of farms.entries()) {
    taken.push([x,z,w*.9])
    at(x,ground(x,z)+.0008,z,yaw,1,()=>{
      const barn=w>.045
      cottage(w,d,h,rise,{round:!barn||k===12,walls:barn&&k!==12?0xa08a68:[0xdccfae,0xd0bf98,0xe2d8bf][k%3],roof:[thatch,0x8c7a4b,0xa08d57][k%3],stories:k===12?2:1,chimneys:barn&&k!==12?0:1+k%2})
      if (barn) for (let j=0;j<3;j++) { const a=-w*.5+j*w*.4; drum(a,-.003,d*1.15+.004*(j%2),.0062,.0068,.0062,0xc3a95c,THATCH,8,false); drum(a,.0032,d*1.15+.004*(j%2),.0072,0,.0075,0xb89d50,THATCH,8,false) }
      else at(0,0,d/2,0,1,()=>garden(w*.9,.02,.005))
    })
  }
  // The Party Field. Its great tree was cut down in the last days of the Ring,
  // and a mallorn from Lorien grew in its place.
  const party=[.33,.19]
  taken.push([...party,.085])
  if (later) elder(party[0],ground(...party),party[1],.165,[0xd2a944,0xe0bb55,0xb98f38,0xe6c768],0xc9c6bd)
  else elder(party[0],ground(...party),party[1],.145,[0x5f7c39,0x6f8b42,0x4e6a31,0x7a9448])

  // Hedgerows, orchards, haycocks and sheep.
  for (const [x,z] of hedges(1.5,.0165)) {
    const r=Math.hypot(x*.96,z), y=ground(x,z)
    if (r>1.24 || y>.15 || near(brandywine,x,z)<.075 || near(water,x,z)<.06 || pond(x,z)<.17 || clear(x,z,.02) || taken.some(([u,v,q])=>Math.hypot(u-x,v-z)<q+.012) || noise(x*9,z*9)>.42) continue
    crown(x,y+.0025,z,.0102,.0062+.002*rand(),[0x4d6a34,0x56733a,0x45602f][Math.floor(rand()*3)],false)
    if (rand()<.05) broadleaf(x,y-.002,z,.04+.025*rand(),[0x5b7638,0x6a8541,0x4c6731][Math.floor(rand()*3)])
  }
  for (let k=0;k<5200;k++) {
    const x=(rand()-.5)*2.7, z=(rand()-.5)*2.7, r=Math.hypot(x*.96,z), y=ground(x,z), kind=crop(x,z), d=near(water,x,z)
    if (r>1.34 || d<.03 || near(brandywine,x,z)<.07 || pond(x,z)<.135 || clear(x,z,.018) || taken.some(([u,v,q])=>Math.hypot(u-x,v-z)<q+.008)) continue
    const tone=[0x5b7638,0x6a8541,0x4c6731,0x7b9049][k%4]
    if (d<.055) { if (rand()<.16) broadleaf(x,y-.002,z,.04+.022*rand(),0x7f965a) }
    else if (y>.15) { if (noise(x*7,z*7)>.12 && rand()<.3 && z<-.36) broadleaf(x,y-.002,z,.04+.026*rand(),tone) }
    else if (kind>.66 && kind<.74) { if (rand()<.32) broadleaf(x,y-.001,z,.026+.007*rand(),0x6f8a43) }
    else if (kind>.8) { if (rand()<.03) drum(x,y-.001,z,.0052,.0014,.0085,0xc9ad5e,THATCH,7,false) }
    else if (kind>.3 && kind<.42) { if (rand()<.12) { crown(x,y+.0022,z,.0026,.002,0xe6e1d2,false) } }
    else if (r>.98 && noise(x*3.4+2,z*3.4)>.05) { if (rand()<.4) (rand()<.25?conifer:broadleaf)(x,y-.002,z,.046+.03*rand(),rand()<.25?0x37522f:tone) }
  }
}

// Bree. One unit is about 260 metres. A hundred stone houses look west from the
// foot of the hill, inside a dike and a thick hedge. The East Road comes in at
// the west gate, sweeps round the hill and goes out by the south gate.
export function bree(kit) {
  const tools=shapes(kit), {detail,at,block,drum,pane,crown,broadleaf,conifer,ribbon,land}=tools
  const rand=dice(1300)
  const {hole,garden,level:stand,cottage,elder,bridge,disc}=countryside(tools,rand)
  const walls=[0xa79c88,0xb5aa95,0x9c9080,0xbeb39c], roofs=[[0x6f6a63,TILE],[0x7d5a48,TILE],[0x8f7c50,THATCH],[0x62615f,TILE],[0x84705a,TILE]]
  const brow=[.05,-.36], ring=[.05,-.2,.64]
  // The river on the map loops behind the hill and round to the south.
  const river=curve([[-1.85,.2],[-1.39,.03],[-.99,-.34],[-.44,-.63],[-.1,-.81],[.44,-.9],[.92,-.73],[1.05,-.32],[1.0,.29],[1.13,.85],[1.2,1.25],[1.22,1.6]],.05)
  const road=curve([[-.02,1.8],[.02,1.4],[-.03,1.06],[-.03,.75],[-.06,.455],[-.03,.35],[.1,.27],[.28,.19],[.44,.06],[.56,-.1],[.69,-.17],[.86,-.25],[1.03,-.33],[1.25,-.42],[1.7,-.5]],.025)
  const greenway=curve([[-1.7,1.02],[-1.1,1.1],[-.5,1.03],[-.03,1.06],[.5,1.12],[.95,1.24],[1.5,1.5]],.04)
  const upper=curve([[-.1,.33],[-.22,.2],[-.32,.02],[-.3,-.12]],.02), middle=curve([[-.24,.19],[-.1,.1],[.06,.06],[.22,.02],[.36,-.08],[.44,-.2]],.02), high=curve([[-.32,.0],[-.18,-.05],[-.02,-.1],[.16,-.12],[.3,-.22]],.02)
  const ways=[road,greenway,upper,middle,high], off=(x,z,r)=>ways.some(p=>near(p,x,z)<r)
  const {crop,hedges}=parish([3.6,-.9,1.0,3.9],7)
  const around=(x,z)=>{ const u=x-ring[0], v=z-ring[1], a=Math.atan2(u,v); return [Math.hypot(u,v)/(ring[2]*(1+.05*Math.sin(3*a)+.03*Math.sin(5*a+1))),a] }
  const gates=[-.17,1.52], guarded=a=>a>-1.95&&a<1.95
  const ground=(x,z)=>{
    const d=Math.hypot(x-brow[0],(z-brow[1])*1.08)*(1+.09*noise(x*3,z*3)), rough=ridges(x*4,z*4,detail?4:2)
    let h=.024+.007*noise(x*2.4,z*2.4)+.39*(1-smoothstep(d,.04,.62))**1.25+rough*.022*(1-smoothstep(d,.3,.6))
    const [e,a]=around(x,z)
    if (guarded(a) && gates.every(g=>Math.abs(a-g)>.075)) h+=.013*Math.exp(-(((e-1)/.03)**2))-.017*Math.exp(-(((e-1.075)/.032)**2))
    h=lerp(.008,h,smoothstep(near(river,x,z),.02,.075))
    const r=Math.hypot(x,z)
    return lerp(h,.001,smoothstep(r,1.02,1.42))-.12*smoothstep(r,1.44,1.85)
  }
  if (!detail) {
    // The symbol: the inn and a few houses under the hill, inside the hedge.
    const n=26
    land([-.95,.95,-1.05,.95],34,34,(x,z)=>ground(x,z)*.9-.6*smoothstep(Math.hypot(x,z+.05),.72,.95),()=>1,-.02)
    for (let k=0;k<n;k++) { const a=lerp(-1.75,1.75,k/(n-1)); if (gates.every(g=>Math.abs(a-g)>.13)) crown(ring[0]+Math.sin(a)*ring[2],.05,ring[1]+Math.cos(a)*ring[2],.06,.05,0x4c6a34) }
    for (const [x,z,s,yaw,i] of [[.1,.06,6.2,.1,1],[-.24,.12,4.2,-.35,0],[-.36,-.1,4,-.8,2],[.4,-.06,4.2,.6,4],[-.05,-.22,3.6,0,0],[.22,-.26,3.4,.3,1]])
      at(x,ground(x,z)*.9,z,yaw,s,()=>cottage(.046,.03,.021,.02,{walls:walls[i%4],roof:roofs[i][0],finish:roofs[i][1],chimneys:2}))
    return
  }
  land([-1.85,1.85,-1.75,1.85],176,172,ground,(x,y,z)=>{
    const [e,a]=around(x,z), kind=crop(x,z), field=(1-smoothstep(Math.hypot(x,z),1.05,1.35))*(1-smoothstep(y,.05,.08))*(e>1.15||!guarded(a)?1:0)*smoothstep(near(river,x,z),.05,.09)
    const inside=guarded(a)&&e<.96&&y<.2?1:0
    return [1.1+field*(kind>.82?.12:.26*(kind-.5))-.1*inside,y>.2?-.5:-2,field*(kind>.82?.68:kind<.09?.45:0)+.3*inside+.35*smoothstep(y,.2,.34)]
  },-.4)
  const level=(x,z)=>Math.max(0,ground(x,z))
  ribbon(river,t=>.05+.012*Math.sin(t*21),0x244b58,WATER,level,.004,true)
  ribbon(greenway,.02,0x8b8a58,0,level,.0022); ribbon(road,.0215,0xa8946d,ROCK,level,.003)
  for (const p of [upper,middle,high]) ribbon(p,.0125,0xa8946d,ROCK,level,.0024)
  bridge(1.035,-.335,tau/4+.42,.16,.024,.002,.02)

  // The hedge stands on the inner bank of the dike, broken by two gates.
  for (let a=-1.93;a<1.93;a+=.0165) {
    if (gates.some(g=>Math.abs(a-g)<.034)) continue
    for (const e of [.985,1.008]) {
      const r=ring[2]*(1+.05*Math.sin(3*a)+.03*Math.sin(5*a+1))*e, x=ring[0]+Math.sin(a)*r, z=ring[1]+Math.cos(a)*r
      crown(x,ground(x,z)+.0085,z,.0115,.0125+.003*rand(),[0x43602e,0x4d6a34,0x3b5629][Math.floor(rand()*3)],false)
    }
  }
  for (const g of gates) {
    const r=ring[2]*(1+.05*Math.sin(3*g)+.03*Math.sin(5*g+1)), x=ring[0]+Math.sin(g)*r, z=ring[1]+Math.cos(g)*r
    at(x,ground(x,z),z,g,1,()=>{
      for (const s of [-1,1]) {
        block(s*.0185,-.02,0,.0062,.056,.0066,0x6a5138,TIMBER); drum(s*.0185,.036,0,.0052,0,.006,0x57412d,TIMBER,4,false)
        at(s*.0145,.001,.004,-s*.95,1,()=>{ block(-s*.0072,0,0,.0145,.023,.0015,0x7a5e42,TIMBER); for (const y of [.005,.016]) block(-s*.0072,y,.001,.0145,.0018,.0012,0x4a3a2a,METAL) })
        drum(s*.0185,.0285,.0055,.0016,.0014,.0034,0xffc66e,LAMP,5,false)
      }
      block(0,.0335,0,.041,.0036,.0046,0x6a5138,TIMBER)
      // The gatekeeper's lodge.
      at(-.044,0,-.02,-.4,1,()=>cottage(.024,.018,.0095,.0095,{walls:walls[1],roof:roofs[2][0],finish:THATCH}))
    })
  }

  // The Prancing Pony: three storeys on the road, and two wings that run back
  // into the hillside, with a wide arch between them.
  const taken=[[.055,.205,.085]]
  at(.055,ground(.055,.235)-.001,.215,.36,1,()=>{
    const stone=0xb3a68d, [roof]=roofs[1]
    for (const s of [-1,1]) at(s*.0265,0,0,0,1,()=>{
      cottage(.033,.03,.0335,.0195,{walls:stone,roof,finish:TILE,stories:3,chimneys:1,lit:.55})
      at(0,0,-.036,tau/4,1,()=>cottage(.056,.0265,.03,.0165,{walls:stone,roof,finish:TILE,stories:2,chimneys:1,lit:.4}))
    })
    block(0,.0165,.0,.022,.017,.029,stone); at(0,.033,0,tau/4,1,()=>tools.pitch(0,0,0,.036,.0135,.026,roof,TILE,{gable:stone}))
    pane(0,-.001,.0152,.0135,.0172,0x1f1b18,0,true)
    for (const x of [-.0045,.0045]) pane(x,.0215,.0152,.0034,.0068,0xffc66e,LAMP)
    // The lamp, and the sign of the white pony.
    block(.0125,.0245,.0235,.0009,.0009,.018,0x3a342e,METAL); drum(.0125,.0185,.03,.0017,.0015,.0046,0xffc66e,LAMP,6,false)
    at(.0125,.0145,.0255,tau/4,1,()=>{ for (const f of [0,1]) at(0,0,0,f*Math.PI,1,()=>{ pane(0,0,.0006,.0088,.0096,0x3b5a4a,TIMBER); disc(.0002,.0046,.0009,.0021,0xeae6da,0,8); pane(-.0012,.0056,.001,.0011,.003,0xeae6da); pane(.0012,.0014,.001,.0009,.0028,0xeae6da) }) })
  })

  // Houses stand mostly above the road, with their windows to the west.
  const homes=[]
  function build(x,z,yaw,s=1) {
    homes.push([x,z]); taken.push([x,z,.022*s])
    const [roof,finish]=roofs[Math.floor(rand()*roofs.length)], w=(.03+.012*rand())*s, d=.0205*s, tall=rand()<.38
    const e=Math.min(ground(x,z),ground(x+Math.sin(yaw)*d*.5,z+Math.cos(yaw)*d*.5))
    at(x,e,z,yaw,1,()=>{
      cottage(w,d,(tall?.0215:.0125)*s,.0155*s,{walls:walls[Math.floor(rand()*4)],roof,finish,stories:tall?2:1,chimneys:1+(rand()<.4),frame:rand()<.22})
      if (rand()<.35) at(-w*.3,0,-d*.72,0,1,()=>cottage(w*.45,d*.7,.009*s,.009*s,{walls:walls[Math.floor(rand()*4)],roof,finish,chimneys:0}))
    })
  }
  for (let k=0;k<16000 && homes.length<112;k++) {
    const x=(rand()-.5)*1.25, z=-.55+1.05*rand(), [e,a]=around(x,z), y=ground(x,z)
    if (!guarded(a) || e>.9 || y>.2 || off(x,z,.0215) || taken.some(([u,v,r])=>Math.hypot(u-x,v-z)<r+.0185)) continue
    // Keep to the lanes, facing the nearest one or looking out to the west.
    const best=ways.slice(2).concat([road]).reduce((b,p)=>Math.min(b,near(p,x,z)),1)
    if (best>.062 && rand()<.93) continue
    build(x,z,.0+(rand()-.5)*.5+.55*Math.atan2(x-brow[0],z-brow[1]+.25))
  }
  // Some of the hobbits live higher up, in holes with a view.
  for (const [x,z] of [[-.13,-.14],[-.04,-.165],[.07,-.175],[.17,-.18],[-.2,-.19],[.25,-.27],[-.26,-.27],[.02,-.235]]) {
    const e=.014, yaw=Math.atan2(ground(x-e,z)-ground(x+e,z),ground(x,z-e)-ground(x,z+e))
    taken.push([x,z,.03])
    at(x,stand(ground,x,z,yaw,.06),z,yaw,1,()=>{ hole(.06,{paint:[0x8c3f30,0x35607a,0xb08a35,0x4a7a44][Math.floor(rand()*4)],front:0xb9ab90}); garden(.05,.022,.006) })
  }
  // Farms outside the hedge, and the first cottages of Staddle behind the hill.
  for (const [x,z,yaw] of [[-.62,.62,.4],[.52,.72,-.3],[-.95,.72,.6],[.35,1.35,3.0],[-.42,1.32,2.8],[.82,.55,-.7],[-.5,1.22,3.2],[.42,-1.12,2.9],[.52,-1.08,3.3],[.33,-1.2,2.6],[.6,-1.2,3.0]]) {
    taken.push([x,z,.05])
    at(x,ground(x,z),z,yaw,1,()=>{ cottage(.036,.021,.0125,.0145,{walls:walls[1],roof:0x8f7c50,finish:THATCH}); at(.036,0,.02,tau/4,1,()=>cottage(.046,.022,.012,.0175,{walls:0x7d684c,roof:0x857349,finish:THATCH,chimneys:0})) })
  }
  for (const [x,z] of hedges(1.6,.0175)) {
    const r=Math.hypot(x,z), y=ground(x,z), [e,a]=around(x,z)
    if (r>1.28 || y>.05 || y<.006 || (guarded(a)&&e<1.14) || off(x,z,.022) || near(river,x,z)<.055 || taken.some(([u,v,q])=>Math.hypot(u-x,v-z)<q+.012) || noise(x*8,z*8)>.3 || (x<-.55&&z<.2)) continue
    crown(x,y+.0025,z,.0105,.0062+.002*rand(),[0x4d6a34,0x56733a,0x45602f][Math.floor(rand()*3)],false)
    if (rand()<.05) broadleaf(x,y-.002,z,.036+.02*rand(),0x5b7638)
  }
  for (let k=0;k<6500;k++) {
    const x=(rand()-.5)*2.9, z=(rand()-.5)*2.9, r=Math.hypot(x,z), y=ground(x,z), [e,a]=around(x,z), inside=guarded(a)&&e<.94
    if (r>1.42 || y<.001 || near(river,x,z)<.045 || off(x,z,.02) || Math.abs(e-1.03)<.1&&guarded(a) || taken.some(([u,v,q])=>Math.hypot(u-x,v-z)<q+.008)) continue
    // The Chetwood lies to the north-east. The hill itself is bare on top.
    const wood=x<-.42+.2*noise(z*3,1)&&z<.28+.2*noise(x*3,4)&&!inside
    if (wood ? rand()<.72 : inside ? y<.24&&rand()<.10 : rand()<.03) {
      if (rand()<(wood?.18:.08)) conifer(x,y-.003,z,.045+.02*rand(),[0x33492d,0x3c5433][k%2])
      else broadleaf(x,y-.002,z,(inside?.026:.036)+.02*rand(),[0x526d34,0x5f7a3b,0x47602e,0x6d8442][k%4])
    }
  }
  elder(-.03,ground(-.03,.42),.4,.06,[0x5f7c39,0x6f8b42,0x4e6a31])
}

// The Grey Havens. One unit is about 400 metres. Quays of grey stone line both
// shores where the Lune meets the gulf, and white ships lie ready for the West.
export function havens(kit) {
  const tools=shapes(kit), {detail,at,quad,block,drum,pane,broadleaf,conifer,ribbon,land}=tools
  const rand=dice(3021), oct=detail?4:2
  const grey=0xbdbdb6, coping=0xdad9d1, silver=0x7f9296, dusk=0x39444a, lamp=0xe8f0ff, paving=0xa9a79c
  const {house,spire,hall}=builders(tools,rand,{walls:[0xc6c6be,0xb8b9b2,0xd2d0c7,0xadaea8],roofs:[0x6e8186,0x7c8e92,0x62757a,0x7f8a86],
    trim:coping,dusk,lamp:0xffd48c,leading:silver,steep:.85,domed:.06,flat:.06})

  // A swan-ship: a long white hull with a curved neck at the prow.
  function ship(s,sail=0) {
    at(0,0,0,0,s,()=>{
      const n=detail?14:7, beam=t=>.0105*(1-Math.abs(t)**2.6)+.0005, keel=t=>-.002+.0085*Math.abs(t)**3, rail=t=>.0082+.0125*Math.abs(t)**3.2
      const ring=k=>{ const t=2*k/n-1, z=t*.04, b=beam(t), y=keel(t), r=rail(t); return [[-b,r,z],[-b*.8,lerp(y,r,.38),z],[0,y,z],[b*.8,lerp(y,r,.38),z],[b,r,z]] }
      for (let k=0;k<n;k++) {
        const a=ring(k), b=ring(k+1)
        for (let j=0;j<4;j++) quad(a[j],a[j+1],b[j+1],b[j],j===0||j===3?0xf0eee6:0xd6d3ca,JET)
        const lift=p=>[p[0]*.9,p[1]-.0022,p[2]]
        quad(lift(a[0]),lift(b[0]),lift(b[4]),lift(a[4]),0xd6ccb4,JET)
      }
      // The neck rises and bends forward to a small head with a golden bill.
      const neck=[[.0195,.039,.0021],[.0255,.0425,.0018],[.0315,.0435,.0015],[.0365,.0425,.0013],[.0392,.0455,.0016]]
      for (let k=1;k<neck.length;k++) { const [y0,z0,r0]=neck[k-1], [y1,z1,r1]=neck[k]; for (let j=0;j<5;j++) { const p=j*tau/5, q=(j+1)*tau/5; quad([Math.sin(p)*r0,y0,z0+Math.cos(p)*r0],[Math.sin(q)*r0,y0,z0+Math.cos(q)*r0],[Math.sin(q)*r1,y1,z1+Math.cos(q)*r1],[Math.sin(p)*r1,y1,z1+Math.cos(p)*r1],0xf4f2ea,JET) } }
      block(0,.0382,.0487,.0013,.0011,.0036,0xc9a24e,METAL)
      drum(0,.004,.002,.0011,.0006,.058,0x8a7458,TIMBER,5)
      block(0,.0535,.002,.034,.001,.001,0x8a7458,TIMBER)
      if (sail) {
        const m=detail?7:3
        for (let k=0;k<m;k++) for (const f of [0,1]) {
          const p=k/m, q=(k+1)/m, w=t=>.0155+.0012*Math.sin(t*3), z=t=>.003+.0085*Math.sin(Math.PI*(.12+.8*t)), y=t=>lerp(.0535,.0165,t)
          const c=[[-w(q),y(q),z(q)],[w(q),y(q),z(q)],[w(p),y(p),z(p)],[-w(p),y(p),z(p)]]
          quad(...(f?c.reverse():c),0xf3f0e6,JET)
        }
      } else { block(0,.0505,.002,.031,.0028,.0028,0xe9e5d9); if (detail) for (const t of [-1,1]) block(t*.0085,.0048,-.012,.0016,.0046,.0016,0x8a7458,TIMBER) }
    })
  }
  if (!detail) {
    // The symbol: a white ship at a quay between two grey towers.
    drum(0,-.03,.12,.78,.74,.05,0x3f7786,0,22,false)
    for (const s of [-1,1]) { block(s*.6,-.02,.0,.32,.1,1.05,grey); spire(s*.52,.08,.5,.075,.62,{roof:silver}); at(s*.63,.08,-.05,s*-tau/4,6.5,()=>house(.05,.036,.03)); at(s*.62,.08,-.34,s*-tau/4,6,()=>house(.05,.036,.036)) }
    block(0,-.02,-.55,1.3,.12,.34,grey); at(0,.1,-.55,tau/4,5.5,()=>hall(.05,.09,.032)); spire(0,.1,-.68,.105,.98,{roof:silver})
    at(-.16,.02,.12,.35,9.5,()=>ship(1,1)); at(.2,.02,.42,-.2,8,()=>ship(1))
    return
  }
  const middle=z=>table([[-1.9,-.1],[-1.03,.16],[-.45,.18],[-.1,.04],[.3,.0],[.7,-.03],[1.1,.06],[1.7,.0]],z)
  const width=z=>table([[-1.9,.032],[-1.0,.036],[-.5,.045],[-.3,.09],[-.08,.2],[.2,.255],[.55,.25],[.85,.3],[1.3,.36],[1.8,.4]],z)
  const out=(x,z)=>Math.abs(x-middle(z))-width(z)
  const heights=[[-1.25,-.75,.6,.85],[-1.45,.1,.46,.75],[-.75,-1.45,.42,.8],[-1.15,.85,.28,.6],[1.35,.3,.2,.75],[1.05,1.05,.16,.6]], towers=[.98,-.82]
  const town=z=>smoothstep(z,-.42,-.3)*(1-smoothstep(z,.56,.68))
  const ground=(x,z)=>{
    const d=out(x,z), rough=ridges(x*3,z*3,oct)
    const mass=summit(heights,x+.07*noise(x*3,z*3),z+.07*noise(z*3+5,x*3))
    const hill=.17*Math.exp(-(((x-towers[0])**2+(z-towers[1])**2)/.085))
    let h=.02+.13*smoothstep(d,.1,.75)*(.55+.45*smoothstep(-x,-.3,.6))+.012*noise(x*3,z*3)+hill+mass+rough*(.008+.24*mass)
    // The city stands on three broad steps above the water.
    const steps=.026+.028*smoothstep(d,.098,.106)+.032*smoothstep(d,.196,.204)
    h=lerp(h,steps,town(z)*(1-smoothstep(d,.27,.36)))
    return lerp(-.03,h,town(z)>.5?smoothstep(d,-.012,-.004):smoothstep(d,-.03,.035))-.3*smoothstep(Math.hypot(x,z+.05),1.4,1.95)
  }
  land([-1.95,1.95,-1.95,1.95],192,192,ground,(x,y,z)=>{
    const paved=town(z)*(1-smoothstep(out(x,z),.27,.34))
    return [1.06-.02*paved,paved>.02?-4:-1.6*(1-smoothstep(y,.12,.3))+.5*smoothstep(y,.3,.5),paved]
  },-.45)
  ribbon(curve(Array.from({length:19},(_,k)=>{ const z=-1.8+k*.2; return [middle(z),z] }),.05),t=>{ const z=-1.8+t*3.6; return 2*width(z)+.05 },0x35707f,WATER,()=>.004,.002,true)

  // Quays: a sheer wall of dressed stone, stairs to the water, and lamps.
  const shore=s=>Array.from({length:42},(_,k)=>{ const z=lerp(-.36,.62,k/41); return [middle(z)+s*(width(z)-.004),z] })
  for (const s of [-1,1]) {
    const edge=shore(s)
    for (let k=1;k<edge.length;k++) {
      const [ax,az]=edge[k-1], [bx,bz]=edge[k], n=Math.hypot(bx-ax,bz-az), x=(ax+bx)/2, z=(az+bz)/2
      at(x,0,z,Math.atan2(bx-ax,bz-az),1,()=>{
        block(s*.004,-.04,0,.014,.0665,n*1.04,grey); block(s*.0035,.0262,0,.016,.0024,n*1.04,coping)
        if (k%5===0) { drum(s*.002,.028,0,.0012,.0009,.0165,0x6f7a7c,METAL,5); drum(s*.002,.0445,0,.0024,.0019,.0042,lamp,LAMP,6,false) }
        else if (k%5===2) drum(s*.0,.028,0,.0018,.0015,.0034,0x57575a,METAL,6,false)
        if (k%9===4) for (let j=0;j<6;j++) block(-s*(.0045+j*.0028),-.04,0,.003,.0625-.0045*j,.017,coping)
      })
    }
    // Terrace walls and stairs behind the waterfront.
    for (const [d,low,high] of [[.102,.026,.054],[.2,.054,.086]]) for (let k=0;k<44;k++) {
      const z=lerp(-.335,.575,(k+.5)/44), zz=z+.0115, x=middle(z)+s*(width(z)+d), u=middle(zz)+s*(width(zz)+d), n=.0245
      at(x,0,z,Math.atan2(u-x,zz-z),1,()=>{
        if (k%11===5) for (let j=0;j<7;j++) block(-s*(.002+j*.0034),low-.01,0,.0036,.01+(high-low)*(1-j/7),n*.9,coping)
        else { block(0,low-.01,0,.006,high-low+.013,n*1.05,grey); block(0,high+.003,0,.0078,.0018,n*1.05,coping) }
      })
    }
  }
  // Long jetties, and ships moored beside them.
  const berths=[[-1,-.06,.075],[-1,.12,.1],[-1,.3,.1],[1,-.02,.085],[1,.16,.105],[1,.34,.1]]
  for (const [k,[s,z,long]] of berths.entries()) {
    const x=middle(z)+s*(width(z)-.006)
    at(x,0,z,-s*tau/4,1,()=>{
      block(0,.0185,long/2,.0135,.0042,long,0x9d9a8f,STONE)
      for (let j=0;j<=5;j++) for (const t of [-1,1]) drum(t*.0055,-.03,.008+j*(long-.012)/5,.0019,.0016,.0505,0x7f7d74,STONE,5,false)
      drum(0,.0225,long-.004,.0013,.001,.014,0x6f7a7c,METAL,5); drum(0,.0365,long-.004,.0023,.0018,.004,lamp,LAMP,6,false)
      at(.0195,.004,long*.5,k%2?Math.PI:0,1,()=>ship(1)); if (k%3!==1) at(-.0195,.004,long*.56,k%2?0:Math.PI,1,()=>ship(.92))
    })
  }
  // Three are already under sail, bound for the open sea.
  for (const [x,z,yaw,s] of [[-.05,.52,.12,1.15],[.09,.82,-.18,1.1],[-.08,1.12,.05,1.05]]) at(x,.004,z,yaw,1,()=>ship(s,1))
  // Two moles close the harbour, each with a lighthouse at its end.
  for (const s of [-1,1]) {
    const z0=.6, x0=middle(z0)+s*width(z0), arm=curve([[x0,z0],[x0-s*.07,z0+.045],[x0-s*.135,z0+.05]],.018)
    for (let k=1;k<arm.length;k++) { const [ax,az]=arm[k-1], [bx,bz]=arm[k], n=Math.hypot(bx-ax,bz-az); at((ax+bx)/2,0,(az+bz)/2,Math.atan2(bx-ax,bz-az),1,()=>{ block(0,-.04,0,.021,.0625,n*1.06,grey,STONE); block(0,.0225,0,.0225,.0022,n*1.06,coping); block(-s*.0095,.0247,0,.0026,.0048,n*1.06,coping) }) }
    const [x,z]=arm.at(-1)
    drum(x,-.04,z,.0225,.0205,.069,grey,STONE,14)
    drum(x,.029,z,.0135,.0098,.095,coping,STONE,12); drum(x,.124,z,.0098,.0142,.005,grey,STONE,12); drum(x,.129,z,.0142,.0142,.0022,coping,STONE,12)
    drum(x,.1312,z,.0062,.0062,.0105,lamp,LAMP,10,false)
    for (let k=0;k<6;k++) at(x,.1312,z,k*tau/6,1,()=>drum(0,0,.0088,.0009,.0008,.0125,coping,STONE,4,false))
    drum(x,.1437,z,.0118,.0045,.008,silver,TILE,12); drum(x,.1517,z,.0045,0,.017,silver,TILE,12)
    for (let k=0;k<4;k++) at(x,0,z,k*tau/4,1,()=>{ for (const y of [.045,.07,.095]) pane(0,y,.0124-.00004*y*1000,.0026,.0085,dusk,0,true) })
  }

  // Streets of grey stone follow the shore on each terrace.
  const levels=[.0268,.0548,.0868]
  for (const s of [-1,1]) for (const [d,i] of [[.052,0],[.078,0],[.133,1],[.168,1],[.232,2],[.262,2]]) {
    for (let z=-.325;z<.57;z+=.0335) {
      const x=middle(z)+s*(width(z)+d), e=.01, yaw=Math.atan2(-s,0)+Math.atan2(s*(middle(z+e)+s*width(z+e)-middle(z-e)-s*width(z-e)),2*e), t=rand()
      if (Math.abs(z+.02)<.036 && i<2 || Math.abs(z-.3)<.03 && i===1) continue
      if (Math.abs(((z+.335)/.0207)%11-5.5)<1.1) continue
      at(x,levels[i],z+.006*(rand()-.5),yaw,1,()=>{
        if (t<.12) { broadleaf(-.007,0,0,.027+.012*rand(),0x7f9460); broadleaf(.008,0,.004,.024,0x8d9f68) }
        else if (t<.2) spire(0,0,0,.0068,.064+.036*rand(),{roof:silver,sides:9})
        else house(.021+.007*rand(),.0175+.004*rand(),.0145+.013*rand())
      })
    }
  }
  // Halls on the squares, and the house and tower of Cirdan at the head.
  for (const s of [-1,1]) {
    const z=-.02, x=middle(z)+s*(width(z)+.152)
    at(x,levels[1],z,-s*tau/4,1,()=>{ hall(.044,.06,.024,{crown:s>0?.0135:0}); for (const t of [-1,1]) spire(t*.032,0,.018,.0072,.088,{roof:silver}) })
    at(middle(.3)+s*(width(.3)+.152),levels[1],.3,-s*tau/4,1,()=>hall(.036,.05,.02,{crown:s<0?.012:0}))
  }
  at(middle(-.46)-.205,ground(middle(-.46)-.2,-.46),-.455,.75,1,()=>{
    block(0,-.05,0,.125,.052,.115,paving); hall(.056,.082,.03,{rise:.024})
    for (const t of [-1,1]) spire(t*.041,.002,.03,.0085,.1,{roof:silver})
    const sides=14
    at(-.004,.0,-.062,0,1,()=>{
      drum(0,-.05,0,.0235,.0205,.095,grey,STONE,sides); drum(0,.045,0,.0225,.0225,.004,coping,STONE,sides); drum(0,.049,0,.0168,.0135,.112,coping,STONE,sides)
      drum(0,.161,0,.0135,.0195,.006,grey,STONE,sides); drum(0,.167,0,.0195,.0195,.003,coping,STONE,sides); drum(0,.17,0,.0098,.0088,.026,coping,STONE,sides)
      drum(0,.196,0,.0135,.0052,.012,silver,TILE,sides); drum(0,.208,0,.0052,0,.036,silver,TILE,sides)
      for (let k=0;k<7;k++) at(0,0,0,k*tau/7,1,()=>{ for (let j=0;j<4;j++) pane(0,.056+j*.026,.0168-.0008*j,.0034,.015,dusk,0,true); pane(0,.174,.0099,.0028,.0165,0xffd48c,LAMP,true) })
    })
  })
  // The shipyard: slips on the north shore, with hulls still in frame.
  for (const [z,done] of [[-.215,.35],[-.155,.8]]) {
    const x=middle(z)-width(z)-.03
    at(x,.026,z,tau/4,1,()=>{
      for (let k=0;k<8;k++) block(0,-.002-k*.0032,-.02+k*.0085,.024,.0035,.0022,0x7a6248,TIMBER)
      for (let k=0;k<11;k++) { const t=2*k/10-1, b=.0105*(1-Math.abs(t)**2.6)+.0008; for (const s of [-1,1]) block(s*b,.001,t*.036,.0012,.0095+.009*Math.abs(t)**3,.0012,0xb39a76,TIMBER) }
      for (let j=0;j<Math.round(6*done);j++) for (const s of [-1,1]) for (let k=0;k<8;k++) { const t=2*(k+.5)/8-1, b=.0105*(1-Math.abs(t)**2.6)+.0012; block(s*b,.0015+j*.0016,t*.036,.0007,.0014,.0092,0xd2c6ac,TIMBER) }
      for (const s of [-1,1]) for (const v of [-.03,.0,.03]) { drum(s*.017,-.004,v,.0009,.0008,.032,0x7a6248,TIMBER,4,false); block(s*.0155,.021,v+.015,.004,.0008,.03,0x8b7356,TIMBER) }
    })
  }
  // The white towers on the Tower Hills look out over the gulf.
  for (const [x,z,h,r] of [[0,0,.15,.0125],[-.085,.05,.105,.0095],[.075,.065,.1,.0095]]) {
    const u=towers[0]+x, v=towers[1]+z, y=ground(u,v)
    drum(u,y-.02,v,r*1.25,r*.86,h+.02,0xece9e0,STONE,14); drum(u,y+h,v,r*.86,r*1.18,.005,coping,STONE,14); drum(u,y+h+.005,v,r*1.18,r*1.12,.006,0xece9e0,STONE,14); drum(u,y+h+.011,v,r*.72,0,r*2.4,silver,TILE,14)
    for (let k=0;k<3;k++) at(u,y,v,k*tau/3,1,()=>{ for (const t of [.3,.55,.8]) pane(0,h*t,r*lerp(1.18,.9,t),.0024,.0085,dusk,0,true) })
  }
  const lune=(x,z)=>Math.max(0,ground(x,z))
  const road=curve([[middle(-.2)+width(-.2)+.27,-.2],[.62,-.36],[.8,-.6],[1.05,-.62],[1.35,-.8],[1.7,-.85]],.03)
  ribbon(road,.018,0xbab5a4,STONE,lune,.0035)
  for (let k=0;k<5200;k++) {
    const x=(rand()-.5)*3.3, z=(rand()-.5)*3.3, d=out(x,z), y=ground(x,z), e=.012
    if (Math.hypot(x,z+.05)>1.52 || d<.05 || y<.006 || y>.42 || town(z)>.02&&d<.33 || near(road,x,z)<.03 || Math.hypot(x-towers[0],z-towers[1])<.17 || Math.hypot(x-middle(-.46)+.2,z+.46)<.11) continue
    if (noise(x*3.6+3,z*3.6)<(x<-.4?-.2:.06)) continue
    const steep=Math.hypot(ground(x+e,z)-ground(x-e,z),ground(x,z+e)-ground(x,z-e))/(2*e)
    if (steep>1.05) continue
    if (rand()<(y>.16?.6:.15)) conifer(x,y-.004,z,.038+.024*rand(),[0x33492d,0x3c5433,0x2c4030][k%3])
    else broadleaf(x,y-.003,z,.034+.02*rand(),[0x5d7440,0x6d8349,0x4f6637,0x82935a][k%4])
  }
}
