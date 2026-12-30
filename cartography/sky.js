import sharp from 'sharp'
import { createNoise2D } from 'simplex-noise'

// The atlas backdrop is stationary, like the sky on a celestial chart.
let seed = 19370921
const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
const noise = createNoise2D(random)
const width = 2400, height = 1500
const sky = new Uint8ClampedArray(width * height * 3)
for (let j=0; j<height; ++j) for (let i=0; i<width; ++i) {
  const x=i/width, y=j/height
  const u=x+noise(x*3,y*3)*.062
  const v=y+.077*noise(x*3,y*2)
  const band = Math.exp(-(((u*.56+v-.77)*4.3)**2))
  const distant = Math.exp(-(((u*.56+v-.962)*12.1)**2))
  const glow = Math.exp(-(((x-.57)/.46)**2 + ((y-.44)/.55)**2))
  const warm = .7+noise(u*3,v*3)
  let dust=0
  for (let k=2.2, w=.45; k<2100; k*=2.06,w*=.72) dust+=w*noise(k*u*1.6,k*v)
  const cloud = Math.max(.04, .51+dust) ** 1.65
  const tint = (band+.21*glow+.15)*cloud
  const grain = (random()-.5)*4
  const p=3*(j*width+i)
  sky[p]   = 4 + 3*glow + 9*tint + grain + 16*distant*warm*cloud
  sky[p+1] = 8 + 8*glow + 22*tint + grain + 10*distant*warm*cloud
  sky[p+2] = 14+ 13*glow + 33*tint + grain + 5*distant*warm*cloud
}
for (let n=0;n<15900;n++) {
  const x=random()*width,y=random()*height
  const mag=random()**5
  const flare=n<26
  const size=flare ? 1.2+random()*.75 : .35 + mag*.65
  const brightness = flare ? 280 : 20+170*mag
  const hue=random()
  const r=flare ? 20 : 4
  for (let j=Math.max(0,Math.floor(y-r));j<Math.min(height,y+r);j++)
    for (let i=Math.max(0,Math.floor(x-r));i<Math.min(width,x+r);i++) {
      const dx=i-x,dy=j-y, d=dx*dx+dy*dy
      const rays=flare ? .21*Math.exp(-d/32-Math.abs(dx*dy)*1.92)+.092*Math.exp(-d/98) : 0
      const light=brightness*(Math.exp(-d/size**2)+rays)
      const p=(j*width+i)*3
      sky[p]+=light*(.76+hue*.35)
      sky[p+1]+=light*.89
      sky[p+2]+=light*(1.15-hue*.58)
    }
}
await sharp(sky,{raw:{width,height,channels:3}}).webp({quality:94}).toFile('src/sky.webp')
