// Offline relief bake. The browser only needs the compressed maps in src/maps.
import { createNoise2D } from 'simplex-noise'
import sharp from 'sharp'
import { shapes } from './land.js'
import { places } from '../src/atlas.js'
import { erode } from './erosion.js'

let seed = 19540729
const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
const noise = createNoise2D(random)
const n = (x, y, k) => noise(x * k, y * k)
const clamp = x => Math.min(1, Math.max(0, x))
function smooth(lo, hi, x) {
  const t = clamp((x-lo)/(hi-lo))
  return t*t*(3-2*t)
}
function ellipse(x, y, cx, cy, rx, ry) {
  return clamp(1 - ((x-cx)/rx)**2 - ((y-cy)/ry)**2)
}
const width = 4096, height = width/2, scale = width/360, count = width*height
const world = { width, height, scale, west:-180, north:90 }
// Nine times as many samples per degree in the Westlands. The early disc uses
// two smaller maps for lands that were lost before the world became round.
const regions={
  detail:    { epoch:'round',  width:8192, height:6144, scale:102.4, west:-40, north:53 },
  beleriand: { epoch:'first',  width:4096, height:3072, scale:4096/48, west:-80, north:56 },
  harad:     { epoch:'round',  width:4096, height:3072, scale:102.4, west:-14, north:-4 },
  aman:      { epoch:'second', width:4096, height:2048, scale:51.2, west:-140, north:30 },
}

// Include off-map ridges, deltas and shallow water when sampling near an edge.
function padded({width,height,scale,west,north}) {
  const margin=1024/scale
  return {width:width/2+1024,height:height/2+1024,scale:scale/2,west:west-margin,north:north+margin}
}
const path = 'src/maps/'
function save(data, name, channels, quality = 90) {
  return sharp(data, { raw: { width, height, channels } })
    .webp({quality, effort: 5, smartSubsample: true}).toFile(path + name + '.webp')
}

// A signed distance field keeps an unbroken shallow shelf around warped shores.
async function coastline({land, water, islands}, {width,height,scale,west,north}) {
  const count=width*height
  const paths = (polygons, fill) => polygons.map(points =>
    '<polygon fill="' + fill + '" points="' + points + '"/>').join('')
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height
    + '" viewBox="' + [west,-north,width/scale,height/scale].join(' ') + '"><g transform="scale(1,-1)">'
    + paths(land,'white') + paths(water,'black') + paths(islands,'white') + '</g></svg>'
  const mask = await sharp(Buffer.from(svg)).flatten().greyscale().raw().toBuffer()
  const d = new Float32Array(count).fill(Math.max(200,scale*7))
  for (let i=width; i<count; ++i) {
    if ((mask[i]>127)!==(mask[i-1]>127)) d[i]=d[i-1]=.5
    if ((mask[i]>127)!==(mask[i-width]>127)) d[i]=d[i-width]=.5
  }
  for (let i=width+1; i<count; ++i) {
    d[i] = Math.min(d[i], d[i-1]+1, d[i-width]+1, d[i-width-1]+1.414, d[i-width+1]+1.414)
  }
  for (let i=count-width-2; i>=0; --i) {
    d[i] = Math.min(d[i], d[i+1]+1, d[i+width]+1, d[i+width+1]+1.414, d[i+width-1]+1.414)
  }
  for (let i=0; i<count; ++i) d[i] *= (mask[i]>127 ? 1 : -1) / scale
  return d
}

// Round off the control points and let the river wander between them. It still
// passes through every point, so tributaries keep meeting their parent stream.
function course(points, id) {
  const path=[]
  for (let k=1; k<points.length; k++) {
    const p=points[Math.max(0,k-2)], a=points[k-1], b=points[k], q=points[Math.min(points.length-1,k+1)]
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]), steps=Math.max(4,Math.ceil(length/.07))
    const nx=(a[1]-b[1])/length, ny=(b[0]-a[0])/length
    for (let i=k===1?0:1; i<=steps; i++) {
      const t=i/steps, t2=t*t, t3=t2*t
      const spline=c=>.5*(2*a[c]+(b[c]-p[c])*t+(2*p[c]-5*a[c]+4*b[c]-q[c])*t2+(3*a[c]-p[c]-3*b[c]+q[c])*t3)
      const s=k*7.3+t*length, ease=Math.sqrt(Math.sin(Math.PI*t)+1e-9)
      const bend=ease*(.23*noise(s*.55,id*9.1)+.12*noise(s*1.5,id*5.7)+.045*noise(s*4.1,id*3.3))
      path.push([spline(0)+nx*bend,spline(1)+ny*bend])
    }
  }
  return path
}

function strokes(lines, {width,height,scale,west,north}, river=false) {
  const field = new Float32Array(width*height)
  for (const [id,line] of lines.entries()) {
    const marks = line.at(-1).split(' ').map(pair => pair.split(',').map(Number))
    const points = (river ? course(marks,id+1) : marks).map(([x,y]) => [(x-west)*scale, (north-y)*scale])
    for (let k=1; k<points.length; k++) {
      // Springs start as a thread and gather width on the way to the sea.
      const radius = Math.max(river ? 1.5 : 0,
        line[0] * scale * (river ? .15+.31*Math.sqrt(k/points.length) : 1.45))
      const [ax,ay] = points[k-1], [bx,by] = points[k]
      const dx=bx-ax, dy=by-ay
      const bottom=Math.min(height,Math.max(ay,by)+radius), right=Math.min(width,Math.max(ax,bx)+radius)
      for (let y=Math.max(0,Math.floor(Math.min(ay,by)-radius)); y<bottom; y++)
        for (let x=Math.max(0,Math.floor(Math.min(ax,bx)-radius)); x<right; x++) {
          const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy))
          const dist=Math.sqrt((ax+dx*t-x)**2+(ay+dy*t-y)**2)/radius
          const value = river ? smooth(1,.28,dist) : (1-smooth(-.18,1,dist))*line[1]
          const i=y*width+x
          if (value>field[i]) field[i]=value
        }
    }
  }
  return field
}

function sample(field,x,y,width) {
  const u=Math.floor(x), v=Math.floor(y), i=v*width+u
  const dx=x-u, dy=y-v
  return (field[i]*(1-dx)+field[i+1]*dx)*(1-dy) + (field[i+width]*(1-dx)+field[i+width+1]*dx)*dy
}

const inside=(v,size)=>Math.min(size-1.001,Math.max(0,v))

// Erode a reduced copy, then again at a finer scale, and carry the change back
// to the full map. Returns the runoff on a log scale from ridge (0) to river (1).
function carve(z,stream,width,height,local) {
  let runoff
  for (const [factor,passes,rate] of local ? [[width/2048,30,.02],[width/4096,8,.011]] : [[2,22,.02]]) {
    const w=width/factor, h=height/factor, count=w*h
    const low=new Float32Array(count), open=new Uint8Array(count), strength=new Float32Array(count).fill(1)
    for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
      const i=y*w+x, c=Math.floor((y+.5)*factor)*width+Math.floor((x+.5)*factor)
      let sum=0
      for (let b=0;b<factor;b++) for (let a=0;a<factor;a++) sum+=Math.max(0,z[(y*factor+b)*width+x*factor+a])
      low[i]=sum/(factor*factor)
      open[i]=z[c]<=0 || stream[c]>140 ? 1 : 0
    }
    const before=Float32Array.from(low)
    const {flow}=erode(low,{open,strength,width:w,height:h,passes,rate})
    for (let i=0;i<count;i++) flow[i]=clamp(Math.log2(flow[i])/13)
    for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
      const p=y*width+x
      if (z[p]<=0) continue
      const u=inside((x+.5)/factor-.5,w), v=inside((y+.5)/factor-.5,h)
      const old=sample(before,u,v,w), fresh=sample(low,u,v,w)
      z[p]=Math.max(.003,fresh+(z[p]-old)*(factor===1 ? 0 : .42))
    }
    runoff={flow,w,factor}
  }
  return (x,y)=>sample(runoff.flow,inside(x/runoff.factor,runoff.w),inside(y/runoff.factor,height/runoff.factor),runoff.w)
}

function relief(coast, ranges, rivers, field, map) {
  const {width,height,scale,west,north}=map
  const local=map!==world, count=width*height
  const z=new Float32Array(count)
  const stream=new Uint8Array(count)
  const edge=local ? 0 : 1, offset=local ? .5 : 0
  for (let j=edge; j<height-edge; j++) {
    const y=north-(j+offset)/scale
    for (let i=edge; i<width-edge; i++) {
      const x=west+(i+offset)/scale, p=j*width+i
      const warpX = n(x,y,.13)*.93+n(x,y,.45)*.39+n(x,y,.98)*.2+n(x,y,2.4)*.117+n(x,y,5)*.065
      const warpY = n(y,x,.15)*.9+n(y,x,.46)*.39+n(y,x,1.24)*.18+n(y,x,2.8)*.1+n(y,x,5)*.066
      const fx=local ? (x-field.west)*field.scale : i, fy=local ? (field.north-y)*field.scale : j
      const u=fx+warpX*field.scale, v=fy+warpY*field.scale
      let d=sample(coast,u-offset,v-offset,field.width)
      if (local && Math.abs(d)<1) d += .032*n(x,y,10)+.014*n(x,y,21)
      const grain=n(x,y,3.3)
      if (!(d>0)) {
        z[p] = -Math.max(.001,(-d || 19) * (1+.16*n(x,y,.68)+.1*grain))
        continue
      }
      const m=sample(ranges,u,v,field.width)
      // The tighter coastal warp would fold narrow streams back on themselves.
      const rx=local ? .41*n(x,y,.13)+.14*n(x,y,.45)+.044*n(x,y,.98)+.014*n(x,y,2.4)
        -.59*ellipse(x,y,-19.8,34.9,2.6,2.25) : warpX*.44 // Leave the Shire west of the Brandywine.
      const ry=local ? .40*n(y,x,.15)+.15*n(y,x,.46)+.041*n(y,x,1.24)+.012*n(y,x,2.8) : warpY*.44
      const r=sample(rivers,fx+rx*field.scale,fy+ry*field.scale,field.width)
      stream[p]=255*r
      const a=x+warpX*.45, b=y-warpY*.45
      const hills=.055+.036*n(a,b,.06)+.015*n(a,b,.31)+.009*n(a,b,.84)+.006*n(a,b,1.8)+.003*grain
      // Successive ridges narrow towards the divides and break up into spurs.
      let peak=0
      if (m>.001) {
        let w=.8, f=.47
        for (let k=0;k<(local?7:5);k++) {
          const ridge=1-Math.abs(n(a,b,f))
          peak+=ridge*ridge*w
          w*=.56*(.55+.55*ridge)
          f*=2.09
        }
      }
      const massif=.74+.34*n(a,b,.21)+.2*n(a,b,.5)
      z[p]=Math.max(.003,(hills + m**1.25*massif*(.42+.52*peak))*(.35+.65*smooth(0,1.3,d))*(1-.8*r))
      if (local) {
        z[p]+= (.0038*n(x,y,6.2)+.0017*n(x,y,13))*(1-r)*smooth(0,.4,d)
        if (x>14 && x<20 && y>7 && y<13) {
          // A steep volcanic cone with a hollow summit and fluted slopes.
          const radius=Math.hypot(x-17,y-10)
          const angle=Math.atan2(y-10,x-17)+.05*grain
          const flutes=(.072*Math.sin(angle*17)+.034*Math.sin(angle*45))*smooth(.18,.8,radius)
          const distance=radius*(1+.12*n(x,y,1.4)+.045*grain+flutes)
          const cone=.08+.84*smooth(2.1,.16,distance)-.38*smooth(.23,.06,distance)
            +.019*grain+.01*n(x,y,7.4)+.005*n(x,y,15)
          z[p]+=(cone-z[p])*smooth(2.45,1.05,radius)
        }
      }
    }
  }
  const flow=carve(z,stream,width,height,local)
  if (local) {
    // Give hillside settlements a natural terrace, preserving nearby water.
    const levels={erebor:.17, rivendell:.10, 'minas-tirith':.15, 'helms-deep':.21,
      isengard:.09, 'barad-dur':.14, moria:.28, edoras:.12, lorien:.095, osgiliath:.05,
      gondolin:.12, angband:.21, valmar:.095, tirion:.095, armenelos:.1}
    for (const {id,lon,lat} of places) {
      const level=levels[id]
      if (!level) continue
      const radius = id==='osgiliath' ? .75 : id==='minas-tirith' ? 1.05 : 1.45
      const cx=(lon-west)*scale, cy=(north-lat)*scale
      if (cx<0 || cx>=width || cy<0 || cy>=height) continue
      for (let j=Math.floor(cy-radius*scale); j<cy+radius*scale; j++)
        for (let i=Math.floor(cx-radius*scale); i<cx+radius*scale; i++) {
          const p=j*width+i
          if (z[p]<=0) continue
          const r=Math.hypot(i-cx,j-cy)/(scale*radius)
          z[p]+=(level*(1-.8*stream[p]/255)+.004*n(i,j,.04)-z[p]) * smooth(1,.35,r)
        }
    }
  }
  return {z,stream,flow}
}

function paint(epoch, {z,stream,flow}, map) {
  const {width,height,scale,west,north}=map
  const local=map!==world, count=width*height
  const steps=local ? [2,5,12,24,47,90,170,300] : [2,4,7,11,16,23,33,47]
  const color = new Uint8ClampedArray(count*3)
  const elevation = new Float32Array(count)
  const elder = ['first','trees'].includes(epoch)
  const lamps = epoch==='lamps'
  const inhabited = !elder && !lamps
  for(let j=0;j<height;j++) {
    const y=north-(j+.5)/scale
    for(let i=0;i<width;i++) {
      const x=west+(i+.5)/scale, p=j*width+i
      const a=Math.abs(y), h=z[p]
      const climate=n(x,y,.045), detail=n(x,y,.51), fine=n(x,y,2.41)
      const fleck = noise(i*.64,j*.64)
      let glacial=0, snowbank=0
      if (epoch === 'round' && a>53) {
        // Sample the ice in polar coordinates so the floes join at the seam and poles.
        const angle=x*Math.PI/180
        const u=(90-a)*Math.sin(angle), v=(90-a)*Math.cos(angle)+(y<0?180:0)
        const bank=n(u,v,.102), drift=n(u,v,.44), crust=n(u,v,1.42)
        glacial=smooth(62,74,a+6*bank+2.7*drift+1.1*crust)
        snowbank=173+16*bank+21*drift+14*crust+9*n(u,v,2.9)+19*Math.abs(n(u,v,.23))
      } else if (epoch !== 'round') {
        const ice=smooth(63,74,a+6*climate+2.6*detail+1.2*fine)
        glacial=ice*smooth(82,64,a)*smooth(173,120,Math.abs(x))*(.93+.06*fine)
        snowbank=176+22*detail+12*fine+7*fleck
      }
      let red,green,blue
      if(h<=0) {
        const depth= -h
        const shelf=(1-smooth(0,6,depth))*.58 + .42*(1-smooth(.1,1.15,depth))
        const foam=(1-smooth(.04,.36,depth))*(.74+.23*fine)
        const light = (climate*7+n(x,y,.22)*3+detail*2+fine*1.8+fleck*2)*(1+1.4*shelf)*smooth(180,175,Math.abs(x))
        red=9+light*.4+shelf*20+foam*54
        green=35+light+shelf*68+foam*50
        blue=57+light*1.2+shelf*58+foam*42
        if(!local && (i===0 || j===0 || i===width-1 || j===height-1)) {red=9; green=36; blue=58}
      } else {
        elevation[p]=Math.min(255, 18+245*h)
        const temp=y+climate*3+detail+fine*.5
        let dry = inhabited || elder ?
          Math.max(ellipse(x,temp,24,-16,37,20),ellipse(x,temp,53,18,28,32)*.83,
            ellipse(x,temp,85,3,35,20)*.88,ellipse(x,temp,-110,-27,15,22)*.9) :
          .5*ellipse(Math.abs(x),temp,36,-37,26,16)
        const dark=inhabited ? clamp(Math.min((x-13)*.6,(31-x)*.4,y*.5,(13.8-y)*.7)+.25*detail+.09*fine) :
          (elder?ellipse(x,y,-53,54,18,7):ellipse(x,y,0,55,24,8))
        const forest = lamps ? .11 : Math.max(
          ellipse(x,y,11,32,7,12)*.62, ellipse(x,y,-2,18,3.4,3.7)*.6,
          ellipse(x,y,-18,33,5,3)*.3, ellipse(x,y,-30,36,8,12)*.2,
          ellipse(x,y,53,48,12,9)*.44, ellipse(x,y,100,13,21,27)*.6,
          (elder || epoch==='second') ? ellipse(x,y,-13,23,14,11)*.59:0,
          elder ? ellipse(x,y,-48,39,18,12)*.47:0)
        const greenwood = clamp(.44+forest+.18*climate+.21*n(x,y,.17)+.12*detail+.11*fine
          -.36*ellipse(x,y,3,13,9,5)-.11*ellipse(x,y,36,31,17,20))
        const trees=smooth(.3,.84,greenwood+.07*fleck)
        dry = smooth(.18,.98,dry+.17*climate+.12*detail+.035*fine)
        // Meadow, heath and woodland, greener where the runoff gathers.
        const wet=flow(i,j), damp=smooth(.12,.62,wet)
        const heath=smooth(-.2,.75,n(x,y,.33)+.45*fine)
        red=118+15*heath-10*damp+(47-118)*trees+5*climate
        green=122+3*heath+2*damp+(64-122)*trees+4*detail
        blue=74+4*heath-6*damp+(39-74)*trees+3*detail
        if (local) {
          // Sunlit crowns break up dark woodland. Cropland follows irregular
          // parcel boundaries on the settled lowlands of Eriador and Gondor.
          const crowns=n(x,y,11.4)*.67+n(x,y,24.5)*.33
          const canopy=trees*(21*crowns+11*n(x,y,4.2))
          red+=canopy*.82; green+=canopy; blue+=canopy*.57
          const farms=Math.max(ellipse(x,y,-20,34,5,3),ellipse(x,y,-14,34,2.4,1.7),
            ellipse(x,y,1,12,5,2),ellipse(x,y,7,5,4,3))
          if (farms>0) {
            const v=(y-.3*x+.11*detail)*2.6, b=Math.floor(v)
            const u=(x+.4*y+.09*detail+.025*fine)*(4.1+1.8*noise(b,0))
            const a=Math.floor(u), crop=noise(a*.61,b*.85)
            const hedge=Math.min(u-a,1+a-u,v-b,1+b-v)<.035 ? 22 : 0
            const f=.62*smooth(.1,.8,farms+.32*detail+.12*fine)*(1-.7*trees)
            red+=(132+34*crop-hedge-red)*f
            green+=(130+15*crop-hedge-green)*f
            blue+=(76+13*crop-hedge-blue)*f
          }
        }
        // Warm, dry plains and the ashen basin of Mordor.
        red+=(186-red)*dry; green+=(154-green)*dry; blue+=(108-blue)*dry
        red+=(74-red)*dark; green+=(63-green)*dark; blue+=(57-blue)*dark
        // Bare rock follows the steep ground. Snow settles on high, gentle
        // slopes and slides off the cliffs, leaving dark ribs between gullies.
        const gx=Math.max(0,z[p+1])-Math.max(0,z[p-1]), gy=Math.max(0,z[p+width])-Math.max(0,z[p-width])
        const steep=Math.hypot(gx,gy)*scale*.5
        const high=h+.02*detail+.01*fine+.004*Math.max(0,a-41)
        const rock=clamp(smooth(.16,.40,high)+smooth(.10,.42,steep)*smooth(.07,.2,high))
        const line=h+Math.max(0,a-37)*.011+.03*detail+.014*fine-.17*dry-.41*dark
        const snow=smooth(.40,.58,line-.16*smooth(.25,.95,steep))*(1-.35*smooth(.5,1.3,steep))
        const strata=.5+.5*n(x,y,1.9), stain=.5+.5*n(x,y,7.3)+.5*fleck
        red+=(97+17*strata+11*stain-red)*rock
        green+=(92+14*strata+10*stain-green)*rock
        blue+=(84+10*strata+8*stain-blue)*rock
        red+=(233-red)*snow; green+=(237-green)*snow; blue+=(241-blue)*snow
        if(local && x>14 && x<20 && y>7 && y<13) {
          const ash=smooth(2.8,1.1,Math.hypot(x-17,y-10)+.22*detail+.12*fine)
          red+=(67-red)*ash; green+=(53-green)*ash; blue+=(48-blue)*ash
        }
        const slope=(z[p+1]>0?z[p+1]:0)-(z[p-1]>0?z[p-1]:0)
        const tilt=(z[p+width]>0?z[p+width]:0)-(z[p-width]>0?z[p-width]:0)
        const slopeScale=local ? 32 : 12
        const dx=slope*slopeScale, dy=tilt*slopeScale
        const sun=(.68*dx+.53*dy+.58)/Math.sqrt(dx*dx+dy*dy+1)
        let shadow=0
        for (const step of steps) {
          const other=z[p-step-Math.round(step*.77)*width]
          if(other>h) shadow=Math.max(shadow,clamp((other-h)*(local?128:21)/step-.37))
        }
        // Close views are lit in the browser, so only bake a hint of the relief there.
        const light = (local ? .86+.24*sun-.07*shadow : .60+.70*sun-.21*shadow)*(.98+.05*fine+.035*fleck+.05*detail)
        const channel=stream[p]/255, river=local ? smooth(.5,.78,channel) : channel
        const current=local ? .76+.52*(1-channel)+.08*fine+.06*fleck+.09*detail : 1
        const beach=clamp(1-h/.042) * (1-river)
        red=(red*light+33*beach)*(1-river)+46*current*river
        green=(green*light+29*beach)*(1-river)+88*current*river
        blue=(blue*light+24*beach+15*(1-sun))*(1-river)+99*current*river
      }
      color[p*3]=red+(snowbank-red)*glacial
      color[p*3+1]=green+(snowbank+21-green)*glacial
      color[p*3+2]=blue+(snowbank+30-blue)*glacial
    }
  }
  return [color,elevation]
}

function clouds() {
  const data = new Uint8ClampedArray(count)
  for (let j=0; j<height; j++) for (let i=0; i<width; i++) {
    const x=i/scale-180, y=90-j/scale
    const a=x+7*n(x,y,.028)+n(x,y,.12), b=y+4*n(y,x,.044)+.55*n(y,x,.17)
    const vapor=.54*n(a,b,.052)+.27*n(a,b,.17)+.15*n(a,b,.34)+.094*n(a,b,1.02)+.052*n(a,b,2.8)
    data[j*width+i]=255*smooth(.04,.8,vapor)*smooth(180,174,Math.abs(x))*
      smooth(77,56,Math.abs(y))*(.33+.67*smooth(15,56,Math.abs(y)))
  }
  return save(data,'clouds',1,88)
}

// Eight bits leave visible terraces on gentle slopes. Split twelve bits between
// the red and green channels of a lossless image.
function saveHeight(name, field, w, h) {
  const packed=new Uint8Array(w*h*3)
  for (let i=0;i<w*h;i++) {
    const v=Math.min(4095,Math.max(0,Math.round(field[i]*16)))
    packed[i*3]=v>>4
    packed[i*3+1]=(v&15)<<4
  }
  return sharp(packed,{raw:{width:w,height:h,channels:3}}).webp({lossless:true,effort:4}).toFile(path+name+'-height.webp')
}

async function saveDetail(name,color,elevation) {
  const {width,height}=regions[name]
  const raster=sharp(color,{raw:{width,height,channels:3}})
  await raster.clone().webp({quality:89,effort:5,smartSubsample:true}).toFile(path+name+'.webp')
  if (width>4096) await raster.resize(width/2).webp({quality:90,effort:5,smartSubsample:true}).toFile(path+name+'-small.webp')
  const w=width/2, h=height/2, low=new Float32Array(w*h)
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const p=2*y*width+2*x
    const four=[elevation[p],elevation[p+1],elevation[p+width],elevation[p+width+1]]
    // Keep the shoreline crisp: a sample is either land or sea.
    const land=four.filter(v=>v>0)
    low[y*w+x]=land.length>=2 ? land.reduce((a,b)=>a+b)/land.length : 0
  }
  await saveHeight(name,low,w,h)
}

const requested=process.argv.slice(2)
for(const epoch of requested.length ? requested : ['round','clouds','second','first','trees','lamps',...Object.keys(regions)]) {
  if (epoch==='lost') continue
  console.time(epoch)
  if (epoch==='clouds') await clouds()
  else {
    const map=regions[epoch] || world
    const field=map===world ? world : padded(map)
    const name=map.epoch || epoch
    const features=shapes(name,map!==world)
    const mask=await coastline(features,field)
    const terrain=relief(mask,strokes(features.ranges,field),strokes(features.rivers,field,true),field,map)
    const [color,elevation]=paint(name,terrain,map)
    if (map!==world) await saveDetail(epoch,color,elevation)
    else await Promise.all([save(color,epoch,3,94),saveHeight(epoch,elevation,width,height)])
  }
  console.timeEnd(epoch)
}

// Extract only the drowned west of Beleriand and the star-isle. Aman was
// removed from the physical world, so it does not belong on a flood overlay.
if (requested.length===0 || requested.some(name => name==='first' || name==='second' || name==='lost')) {
  const read = name => sharp(path+name+'-height.webp').extractChannel(0).raw().toBuffer()
  const [first, second] = await Promise.all([read('first'),read('second')])
  const lost = new Uint8Array(count)
  for (let j=0; j<height; ++j) for (let i=0; i<width; ++i) {
    const p=j*width+i, x=i/scale-180, y=90-j/scale
    if (y>20 && x < -15 && x > -84 && first[p]>12) {
      lost[p]=255
    }
    if (y<18 && y>-9 && x>-98 && x<-66 && second[p]>12) lost[p]=255
  }
  await sharp(lost,{raw:{width,height,channels:1}}).blur(1.5).webp({quality:96}).toFile(path+'lost.webp')
}
