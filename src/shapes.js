import * as THREE from 'three'

// Building blocks for the sites modelled at true scale: noise and mountains,
// paths, and solids that go straight into a site's single mesh.
export const tau=Math.PI*2
export const {clamp,lerp,smoothstep}=THREE.MathUtils

// Finishes understood by the shader in masonry.js.
export const STONE=1, TILE=2, METAL=3, LAMP=4, TIMBER=5, ROCK=6, LEAF=7, LAND=8, WATER=9, FALL=10, THATCH=11, JET=12

export function dice(seed) {
  return () => {
    seed=seed+0x6d2b79f5|0
    let t=Math.imul(seed^seed>>>15,1|seed)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
const lattice=(i,j)=>{
  let t=Math.imul(i,374761393)+Math.imul(j,668265263)|0
  t=Math.imul(t^t>>>13,1274126177)
  return ((t^t>>>16)>>>0)/2147483648-1
}
export function noise(x,z) {
  const i=Math.floor(x), j=Math.floor(z), a=x-i, b=z-j
  const u=a*a*a*(a*(a*6-15)+10), v=b*b*b*(b*(b*6-15)+10)
  return lerp(lerp(lattice(i,j),lattice(i+1,j),u),lerp(lattice(i,j+1),lattice(i+1,j+1),u),v)
}
// Sharp crests with smooth gullies between them, about -1 to 1.
export function ridges(x,z,octaves) {
  let sum=0, size=.5
  for (let k=0;k<octaves;k++) {
    sum+=size*(1-2.6*Math.abs(noise(x,z)))
    const u=x*1.61+z*1.18+5.1
    z=z*1.61-x*1.18+9.7
    x=u
    size*=.5
  }
  return sum
}
// Overlapping cones make a mountain. Points are [x, z, height, radius].
export const summit=(peaks,x,z)=>Math.cbrt(peaks.reduce((h,[px,pz,top,r])=>{
  const d=Math.sqrt((x-px)**2+(z-pz)**2+.012*r*r)/r
  return d<1 ? h+(top*(1-d)**1.65)**3 : h
},0))

export function curve(points,step=.02) {
  const path=[]
  for (let k=1;k<points.length;k++) {
    const p=points[Math.max(0,k-2)], a=points[k-1], b=points[k], q=points[Math.min(points.length-1,k+1)]
    const n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step))
    for (let i=k===1?0:1;i<=n;i++) {
      const t=i/n
      path.push(a.map((_,c)=>.5*(2*a[c]+(b[c]-p[c])*t+(2*p[c]-5*a[c]+4*b[c]-q[c])*t*t+(3*a[c]-p[c]-3*b[c]+q[c])*t*t*t)))
    }
  }
  return path
}
// Distance to a path, the Z of its nearest point, and the side.
export function along(path,x,z) {
  let best=1e9, near=0, side=1
  for (let k=1;k<path.length;k++) {
    const [ax,az]=path[k-1], [bx,bz]=path[k], dx=bx-ax, dz=bz-az
    const s=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1)
    const u=ax+dx*s-x, v=az+dz*s-z, d=u*u+v*v
    if (d<best) { best=d; near=az+dz*s; side=Math.sign((x-ax)*dz-(z-az)*dx)||1 }
  }
  return {d:Math.sqrt(best),near,side}
}

export const near=(path,x,z)=>along(path,x,z).d
export const polygon=(x,z,r,sides,turn,y)=>Array.from({length:sides},(_,k)=>{
  const a=turn+k*tau/sides
  return [x+Math.sin(a)*r,y,z+Math.cos(a)*r]
})
// Read a width or height from a short table of [z, value] pairs.
export function table(rows,z) {
  if (z<=rows[0][0]) return rows[0][1]
  for (let k=1;k<rows.length;k++) if (z<rows[k][0])
    return lerp(rows[k-1][1],rows[k][1],smoothstep(z,rows[k-1][0],rows[k][0]))
  return rows.at(-1)[1]
}
// The lower of two surfaces, with the crease between them rounded off.
export function blend(a,b,k=.04) {
  const m=clamp(.5+.5*(a-b)/k,0,1)
  return lerp(a,b,m)-k*m*(1-m)
}

export function shapes({detail,at,face,ground}) {
  const quad=(a,b,c,d,color,finish)=>face([a,b,c,a,c,d],color,finish)
  // A block standing on y, with a batter and no hidden underside.
  function block(x,y,z,w,h,d,color,finish=STONE,top=1,lid=true) {
    const u=w/2, v=d/2, s=u*top, t=v*top, k=y+h
    quad([x-u,y,z+v],[x+u,y,z+v],[x+s,k,z+t],[x-s,k,z+t],color,finish)
    quad([x+u,y,z-v],[x-u,y,z-v],[x-s,k,z-t],[x+s,k,z-t],color,finish)
    quad([x+u,y,z+v],[x+u,y,z-v],[x+s,k,z-t],[x+s,k,z+t],color,finish)
    quad([x-u,y,z-v],[x-u,y,z+v],[x-s,k,z+t],[x-s,k,z-t],color,finish)
    if (lid) quad([x-s,k,z+t],[x+s,k,z+t],[x+s,k,z-t],[x-s,k,z-t],color,finish)
  }
  // Round and polygonal towers, columns, domes and spires.
  function drum(x,y,z,r,top,h,color,finish=STONE,sides=8,smooth=sides>7,turn=.5) {
    const rim=(k,radius)=>[x+Math.sin((k+turn)*tau/sides)*radius,Math.cos((k+turn)*tau/sides)*radius+z]
    for (let k=0;k<sides;k++) {
      const [ax,az]=rim(k,r), [bx,bz]=rim(k+1,r), [cx,cz]=rim(k+1,top), [dx,dz]=rim(k,top)
      const rise=(r-top)/h, n=[[ax-x,rise*r,az-z],[bx-x,rise*r,bz-z]]
      if (top<1e-4) face([[ax,y,az],[bx,y,bz],[x,y+h,z]],color,finish,smooth ? [...n,[(ax+bx)/2-x,rise*r,(az+bz)/2-z]] : undefined)
      else {
        face([[ax,y,az],[bx,y,bz],[cx,y+h,cz],[ax,y,az],[cx,y+h,cz],[dx,y+h,dz]],color,finish,
          smooth ? [n[0],n[1],n[1],n[0],n[1],n[0]] : undefined)
        face([[dx,y+h,dz],[cx,y+h,cz],[x,y+h,z]],color,finish)
      }
    }
  }
  function lathe(x,y,z,profile,color,finish,sides=10) {
    for (let k=1;k<profile.length;k++) {
      const [r,h]=profile[k-1], [q,t]=profile[k]
      drum(x,y+h,z,r,q,t-h,color,finish,sides,true)
    }
  }
  // A thin panel on a wall that looks towards +Z: doors, windows and niches.
  function pane(x,y,z,w,h,color,finish=0,arched=false) {
    const u=w/2, k=arched ? h-w*.62 : h
    quad([x-u,y,z],[x+u,y,z],[x+u,y+k,z],[x-u,y+k,z],color,finish)
    if (arched) {
      const m=y+k+w*.42
      face([[x-u,y+k,z],[x+u,y+k,z],[x+u*.62,m,z],[x-u,y+k,z],[x+u*.62,m,z],[x-u*.62,m,z],
        [x-u*.62,m,z],[x+u*.62,m,z],[x,y+h,z]],color,finish)
    }
  }
  // Pitched roof along Z. Hips draw the ridge in, sweep lifts the eaves.
  function pitch(x,y,z,w,h,d,color,finish=TILE,{hip=0,sweep=0,gable}={}) {
    const u=w/2, v=d/2, r=v-hip, m=u*.5, k=h*(.5-sweep)
    for (const s of [-1,1]) {
      const lower=[[x+s*u,y,z+s*v],[x+s*u,y,z-s*v]], ridge=[[x,y+h,z-s*r],[x,y+h,z+s*r]]
      if (sweep) {
        const a=[x+s*m,y+k,z-s*(v+r)/2], b=[x+s*m,y+k,z+s*(v+r)/2]
        quad(lower[0],lower[1],a,b,color,finish)
        quad(b,a,...ridge,color,finish)
      } else quad(...lower,...ridge,color,finish)
      const end=z+s*v, tone=hip ? color : gable ?? color
      const g=hip ? 0 : s*Math.min(.0025,d*.04)
      face([[x-s*u*(hip?1:.94),y,end-g],[x+s*u*(hip?1:.94),y,end-g],[x,y+h*(hip?1:.96),z+s*r-g]],tone,hip?finish:STONE)
    }
  }
  function conifer(x,y,z,s,color) {
    drum(x,y+s*.1,z,s*.25,0,s*.62,color,LEAF,detail?6:4,true)
    drum(x,y+s*.42,z,s*.17,0,s*.6,color,LEAF,detail?6:4,true)
  }
  const ball=[new THREE.IcosahedronGeometry(1,0),new THREE.IcosahedronGeometry(1,1)].map(g=>{
    const p=g.attributes.position
    return Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)])
  })
  function crown(x,y,z,r,h,color,fine=detail) {
    const cloud=ball[fine?1:0].map(([a,b,c])=>{
      const k=1+.2*Math.sin(a*5+x*90)*Math.cos(c*4+z*70)+.12*Math.sin(b*7+x*40)
      return [[x+a*r*k,y+b*h*k,z+c*r*k],[a,b+.25,c]]
    })
    for (let i=0;i<cloud.length;i+=3)
      face(cloud.slice(i,i+3).map(q=>q[0]),color,LEAF,cloud.slice(i,i+3).map(q=>q[1]))
  }
  function broadleaf(x,y,z,s,color) {
    crown(x,y+s*.55,z,s*.34,s*.42,color,detail && s>.045)
    if (detail && s>.03) crown(x+s*.2,y+s*.42,z+s*.13,s*.23,s*.27,color,false)
  }
  // Follow a path across the land: roads, streams and stairs. Calm water keeps
  // a level sheen even where its bed drops.
  function ribbon(path,width,color,finish,height,lift=.002,calm=false) {
    const edge=path.map(([x,z],k)=>{
      const [ax,az]=path[Math.max(0,k-1)], [bx,bz]=path[Math.min(path.length-1,k+1)]
      const n=Math.hypot(bx-ax,bz-az)||1, w=typeof width==='function' ? width(k/(path.length-1)) : width
      const dx=(bz-az)/n*w/2, dz=-(bx-ax)/n*w/2
      const level=Math.max(height(x,z),height(x+dx,z+dz),height(x-dx,z-dz))+lift
      return [[x-dx,level,z-dz],[x+dx,level,z+dz]]
    })
    const up=calm ? Array(6).fill([0,1,0]) : undefined
    for (let k=1;k<edge.length;k++) {
      const [a,d]=edge[k-1], [b,c]=edge[k]
      face([a,b,c,a,c,d],color,finish,up)
    }
  }
  // Skin a stack of outlines, each a closed ring of points listed anticlockwise
  // from above, and close the top.
  function loft(rings,color,finish,cap=true) {
    for (let k=1;k<rings.length;k++) {
      const low=rings[k-1], high=rings[k], n=low.length
      for (let i=0;i<n;i++) {
        const j=(i+1)%n
        quad(low[i],low[j],high[j],high[i],color,finish)
      }
    }
    const top=rings.at(-1)
    if (cap) for (let i=1;i<top.length-1;i++) face([top[0],top[i],top[i+1]],color,finish)
  }
  // A wall along a path, with a walk behind a battlement on its outer side.
  // The foot follows the ground and the crest may climb.
  function curtain(path,{foot,crest,thick,tone,lip=tone,merlon=.012,outer=1,finish=STONE,skip}) {
    for (let k=1;k<path.length;k++) {
      const [ax,az]=path[k-1], [bx,bz]=path[k], x=(ax+bx)/2, z=(az+bz)/2
      if (skip?.(x,z)) continue
      const n=Math.hypot(bx-ax,bz-az), base=Math.min(foot(ax,az),foot(bx,bz),foot(x,z))-.01, top=crest(x,z)
      at(x,0,z,Math.atan2(bx-ax,bz-az),1,()=>{
        const h=thick*.55, edge=outer*(thick/2-thick*.11)
        block(0,base,0,thick,top-h-base,n*1.03,tone,finish)
        block(edge,top-h-.0005,0,thick*.24,h*.62,n*1.03,lip,finish)
        block(edge+outer*thick*.06,top-h*1.25,0,thick*.3,h*.22,n*1.03,lip,finish)
        if (!detail) return
        const count=Math.max(1,Math.round(n/merlon))
        for (let j=0;j<count;j++) block(edge,top-h*.42,((j+.5)/count-.5)*n,thick*.24,h*.5,n/count*.56,lip,finish)
      })
    }
  }
  const turf=new THREE.Color(ground.color), crag=new THREE.Color(0x8a837a)
  // The land itself, as a grid. In close views the shader paints it to match
  // the map, so a shade only lightens or darkens it. A second value
  // bares the rock, and a third strips the turf down to the soil of the site.
  function land([x0,x1,z0,z1],nx,nz,height,shade=()=>1,low=-.09) {
    const sx=(x1-x0)/nx, sz=(z1-z0)/nz, h=new Float32Array((nx+3)*(nz+3)), tone=new THREE.Color()
    const get=(i,j)=>h[(j+1)*(nx+3)+i+1]
    for (let j=-1;j<=nz+1;j++) for (let i=-1;i<=nx+1;i++) h[(j+1)*(nx+3)+i+1]=height(x0+i*sx,z0+j*sz)
    for (let j=0;j<nz;j++) for (let i=0;i<nx;i++) {
      const cells=(i+j)%2 ? [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]] : [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]
      if (Math.max(get(i,j),get(i+1,j),get(i,j+1),get(i+1,j+1))<low) continue
      for (let t=0;t<6;t+=3) {
        const corner=cells.slice(t,t+3).map(([a,b])=>[i+a,j+b])
        const points=corner.map(([a,b])=>[x0+a*sx,get(a,b),z0+b*sz])
        const normals=corner.map(([a,b])=>[(get(a-1,b)-get(a+1,b))/(2*sx),1,(get(a,b-1)-get(a,b+1))/(2*sz)])
        const light=points.map(q=>[shade(...q)].flat())
        if (detail) face(points,light.map(([k,rock=0,bare=0])=>[k,rock,bare]),LAND,normals)
        else {
          tone.copy(turf).lerp(crag,smoothstep(Math.hypot(normals[0][0],normals[0][2]),.8,1.5))
          if (light[0][0]>1.5) tone.set(0xdfe4e8)
          face(points,tone.multiplyScalar(Math.min(1.2,light[0][0])),LAND,normals)
        }
      }
    }
  }
  return {detail,at,face,quad,block,drum,lathe,pane,pitch,conifer,crown,broadleaf,ribbon,land,loft,curtain}
}

