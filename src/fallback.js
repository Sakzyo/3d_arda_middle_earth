import { DataUtils } from 'three'

// In browsers without WebGL, trace each canvas pixel back to the same map.
// The texture already carries hill shading, so this only needs the sea-level surface.
export function drawFallback(world, distance, focal) {
  const { context, canvas, map, group, pose, sphere } = world
  if (!map.raster) {
    const scratch = document.createElement('canvas')
    scratch.width = 2048
    scratch.height = 1024
    const ctx = scratch.getContext('2d')
    ctx.drawImage(map.color.image,0,0,2048,1024)
    map.raster = ctx.getImageData(0,0,2048,1024).data
  }
  const ratio = Math.min(1.5, 1200/(2*world.radius*pose.zoom))
  const width = canvas.width = Math.round(world.width*ratio)
  const height = canvas.height = Math.round(world.height*ratio)
  const frame = context.createImageData(width,height)
  const e = group.matrixWorld.clone().invert().elements
  const ox = e[8]*distance+e[12], oy=e[9]*distance+e[13], oz=e[10]*distance+e[14]
  const f = world.radius*ratio*pose.zoom*focal
  for (let y=0;y<height;++y) {
    const dy = (world.cy*ratio-y)/f
    for(let x=0;x<width;++x) {
      const dx = (x-world.cx*ratio)/f
      const vx=e[0]*dx+e[4]*dy-e[8], vy=e[1]*dx+e[5]*dy-e[9], vz=e[2]*dx+e[6]*dy-e[10]
      let u,v,light=1,air=0
      if (sphere) {
        const a = dx*dx+dy*dy+1
        const det = distance**2 - a*(distance*distance-1)
        if (det<0) continue
        const t=(distance-Math.sqrt(det))/a
        u=Math.atan2(ox+vx*t,oz+vz*t)/(2*Math.PI)
        v=Math.asin(Math.min(1,Math.max(-1,oy+vy*t)))/Math.PI
        const day = (-dx*.76 + dy*.6)*t + .63*(distance-t)
        light=.32+.8*Math.min(1,Math.max(0,(day+.4)/1.34))
        air=(1-Math.sqrt(det))**3
      } else {
        const px=(ox-oz*vx/vz)/1.1, py=(oy-oz*vy/vz)/1.1
        if (px*px+py*py>1) continue
        const k=px*px-py*py, ax=Math.SQRT2*2*px, ay=Math.SQRT2*2*py
        u=(Math.sqrt(2+k+ax)-Math.sqrt(2+k-ax))*.25
        v=(Math.sqrt(2-k+ay)-Math.sqrt(2-k-ay))*.25
      }
      const source = 4*(Math.floor((.5-v)*1024)*2048+Math.floor((u+.5)*2048))
      const target = 4*(y*width+x)
      for (let c=0;c<3;c++) frame.data[target+c] = map.raster[source+c]*light+air*(60+c*65)
      if (world.uniforms.lost.value && world.epoch.phase>=3 && (world.epoch.phase>=4 || v>20/180)) {
        const index = Math.floor((v+.5)*1024)*2048+Math.floor((u+.5)*2048)
        const previous = world.uniforms.previousCoast.value.image.data[index]/255
        const {data,width:columns,height:rows} = map.height.image
        const now = DataUtils.fromHalfFloat(data[Math.floor((v+.5)*rows)*columns+Math.floor((u+.5)*columns)])
        if (previous>.04 && now<.047) {
          const fade = v<20/180 ? 1 : Math.min(1,(64-v*180)/11,(u*360+83)/11,(-16-u*360)/12)
          const alpha = Math.max(0,fade)*(previous<.91 ? .85 : .3)
          for (let c=0; c<3; ++c) frame.data[target+c] = frame.data[target+c]*(1-alpha)+[255,197,97][c]*alpha
        }
      }
      frame.data[target+3]=255
    }
  }
  context.putImageData(frame,0,0)
}
