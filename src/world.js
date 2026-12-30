import * as THREE from 'three'
import { vertexShader, fragmentShader } from './surface.js'
import { drawFallback } from './fallback.js'
import { coordinates } from './atlas.js'
import { Landmarks, viewpoints } from './landmarks.js'
import { Woods } from './woods.js'
import { setAtmosphere } from './masonry.js'
import Builder from './builder.js?worker&inline'

const rad = Math.PI / 180
const distance = 3.2
const focal = Math.sqrt(distance**2 - 1)
const rest = { lon: -2, lat: 18, zoom: 1, spin: 0, tilt: -42, x: 0, y: 0, yaw: 0, pitch: 35, orbit: 0, lift: 0 }
const { clamp, lerp, smoothstep } = THREE.MathUtils
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const maps = import.meta.glob('./maps/*.webp', { eager: true, query: '?url', import: 'default' })
const asset = name => maps['./maps/' + name + '.webp']
// West, south, angular width, angular height, and height-map resolution.
const regions = {
  detail: [-40,-7,80,60,4096,3072],
  beleriand: [-80,20,48,36,2048,1536],
  aman: [-140,-10,80,40,2048,1024],
  harad: [-14,-34,40,30,2048,1536],
}

// A repeatable tile of random grain for the ground cover in close views.
function grainTile() {
  const data=new Uint8Array(65536)
  let seed=20011219
  for (let i=0;i<data.length;i++) data[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24
  const tile=new THREE.DataTexture(data,256,256,THREE.RedFormat)
  tile.wrapS=tile.wrapT=THREE.RepeatWrapping
  tile.magFilter=THREE.LinearFilter
  tile.minFilter=THREE.LinearMipmapLinearFilter
  tile.generateMipmaps=true
  tile.needsUpdate=true
  return tile
}

function discPoint(lon, lat, h = 0) {
  const u = lon/180, v = lat/90
  return new THREE.Vector3(1.1*u*Math.sqrt(1-v*v/2), 1.1*v*Math.sqrt(1-u*u/2), h)
}

// Keep the centre of the view on the tilted disc, even for diagonal drags.
function panDisc(p, dx, dy) {
  p.x += dx
  p.y += dy
  const limit = Math.min(1.08,(p.zoom-1)*1.15)
  const length = Math.hypot(p.x,p.y/Math.cos(p.tilt*rad))
  if (length > limit) {
    p.x *= limit/length
    p.y *= limit/length
  }
}

// Heights carry twelve bits, split between red and green. Half floats keep the
// precision and can still be filtered by every WebGL 2 device.
const half = Uint16Array.from({length:4096},(_,i)=>THREE.DataUtils.toHalfFloat(i/4080))

// One channel for elevations and clouds keeps the texture budget down on mobile.
async function mono(name, width=2048, height=1024, relief=false) {
  const image = new Image()
  image.src = asset(name)
  await image.decode()
  const buffer = document.createElement('canvas')
  buffer.width = width
  buffer.height = height
  const ctx = buffer.getContext('2d')
  ctx.translate(0,buffer.height)
  ctx.scale(1,-1)
  ctx.drawImage(image,0,0,buffer.width,buffer.height)
  const rgba = ctx.getImageData(0,0,buffer.width,buffer.height).data
  const values = relief ? new Uint16Array(rgba.length/4) : new Uint8Array(rgba.length/4)
  for (let i=0; i<values.length; i++) values[i] = relief ? half[rgba[i*4]<<4 | rgba[i*4+1]>>4] : rgba[i*4]
  buffer.width = buffer.height = 0
  const texture = new THREE.DataTexture(values,width,height,THREE.RedFormat,relief ? THREE.HalfFloatType : THREE.UnsignedByteType)
  texture.magFilter = texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return texture
}

// Use the same texel centres and bilinear interpolation as the displacement shader.
function sample({data,width,height},u,v) {
  const x=clamp(u*width-.5,0,width-1.001), y=clamp(v*height-.5,0,height-1.001)
  const i=Math.floor(y)*width+Math.floor(x)
  const a=x%1, b=y%1
  const at=k=>THREE.DataUtils.fromHalfFloat(data[k])
  return lerp(lerp(at(i),at(i+1),a),lerp(at(i+width),at(i+width+1),a),b)
}

// Decode a regional map away from the main thread, along with a small copy for
// placing trees, so that the view keeps moving while they load.
async function loadRegion(name) {
  try {
    const blob = await (await fetch(asset(name))).blob()
    const [image, small] = await Promise.all([
      createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'}),
      createImageBitmap(blob,{resizeWidth:1024,resizeQuality:'medium',colorSpaceConversion:'none'}),
    ])
    const color = new THREE.Texture(image)
    color.flipY = false
    color.needsUpdate = true
    color.userData.small = small
    color.addEventListener('dispose',() => { image.close(); small.close() })
    return color
  } catch {
    // Some browsers cannot decode this way.
    const color = await new THREE.TextureLoader().loadAsync(asset(name))
    color.userData.small = color.image
    return color
  }
}

async function loadMap(name) {
  const [color, height] = await Promise.all([
    new THREE.TextureLoader().loadAsync(asset(name)),
    mono(name+'-height',4096,2048,true),
  ])
  color.anisotropy = 4
  return { name, color, height, dispose() { color.dispose(); height.dispose() } }
}

export class World {
  constructor(canvas, bounds, onFrame) {
    this.canvas = canvas
    this.bounds = bounds
    this.onFrame = onFrame
    this.pose = { ...rest, round: 1, blend: 1 }
    this.sharpness = 1
    this.lag = 16
    this.camera = new THREE.PerspectiveCamera(40,1,.2,8)
    this.camera.position.z = distance
    this.camera.updateMatrixWorld()
    this.scene = new THREE.Scene()
    this.group = new THREE.Group()
    this.pivot = new THREE.Group()
    this.pivot.add(this.group)
    this.scene.add(this.pivot)
    this.historyMask = mono('lost')
    this.uniforms = {
      surface: {value:null}, relief: {value:null}, former: {value:null}, formerRelief: {value:null},
      previousCoast: {value:null}, lost: {value:0},
      change: {value:1}, roundness: {value:1}, cloudMap: {value:null}, cloudiness: {value:1},
      exaggeration: {value:.057}, graticule: {value:0}, era: {value:5},
      zoom:{value:1}, regional:{value:0}, center:{value:new THREE.Vector2(.5,.5)},
      fineRelief:{value:null}, fineSurface:{value:null},
      regionBounds:{value:new THREE.Vector4(0,0,1,1)}, eastEdge:{value:180},
      padCount:{value:0}, pads:{value:Array.from({length:18},()=>new THREE.Vector4())},
      padTints:{value:Array.from({length:18},()=>new THREE.Vector4(.16,.13,.09,.8))},
      castDepth:{value:null}, noiseTile:{value:grainTile()}, castStrength:{value:0}, lightMatrix:{value:null}, focusDepth:{value:0},
    }
    const context = canvas.getContext('webgl2', {alpha:true, antialias:true})
    if (context) {
      this.renderer = new THREE.WebGLRenderer({ canvas, context, alpha:true, antialias:true })
      this.clouds = mono('clouds')
      this.renderer.shadowMap.enabled = true
      this.sites = new Landmarks(this.group)
      this.woods = new Woods(this.group)
      this.woods.refresh = () => this.render()
      // Small screens have less memory to spare, so they keep fewer sites.
      this.sites.employ(new Builder(),innerWidth>800 ? 8 : 4,() => this.render())
      const detail = innerWidth < 700 ? 448 : 768
      const surface = new THREE.Mesh(new THREE.PlaneGeometry(2,2,detail,detail/2),
        new THREE.ShaderMaterial({ uniforms:this.uniforms, vertexShader, fragmentShader }))
      surface.frustumCulled = false
      // Draw the ground after the sites, so that no time goes on what they hide.
      surface.renderOrder = 1
      this.group.add(surface)
      this.rim = new THREE.Group()
      const side = new THREE.Mesh(new THREE.CylinderGeometry(1.112,1.102,.126,192),
        new THREE.MeshPhongMaterial({color:0x173140, specular:0x9e835b}))
      side.rotation.x = Math.PI/2
      side.position.z = -.065
      this.rim.add(side)
      for (const z of [-.004,-.026,-.102,-.124]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.112+z*.08,.0045,6,192),
          new THREE.MeshPhongMaterial({color:0xac8144, specular:0xffedbb}))
        ring.position.z = z
        this.rim.add(ring)
      }
      const sun = this.sun = new THREE.DirectionalLight(0xfff1d7,3.25)
      sun.castShadow=true
      sun.shadow.mapSize.set(2048,2048)
      Object.assign(sun.shadow.camera,{left:-.095,right:.095,bottom:-.095,top:.095,near:.5,far:2.5})
      sun.shadow.bias=-.000009
      sun.shadow.normalBias=.000014
      sun.shadow.intensity=.94
      this.uniforms.lightMatrix.value=sun.shadow.matrix
      surface.onBeforeRender=()=>{ this.uniforms.castDepth.value=sun.shadow.map.depthTexture }
      this.scene.add(sun,sun.target,new THREE.HemisphereLight(0xdfe7f2,0xa89c86,2.1))
      this.group.add(this.rim)
      canvas.addEventListener('webglcontextrestored', () => this.render())
    } else {
      this.context = canvas.getContext('2d')
    }
    this.resize()
    new ResizeObserver(() => this.resize()).observe(canvas)
  }

  resize() {
    this.width = this.canvas.clientWidth
    this.height = this.canvas.clientHeight
    const box = this.bounds.getBoundingClientRect()
    this.cx = box.x + box.width/2
    this.cy = box.y + box.height/2
    this.radius = box.width/2
    if (this.renderer) this.fit()
    this.render()
  }

  fit() {
    this.renderer.setPixelRatio(this.sharpness*Math.min(2,devicePixelRatio,Math.sqrt(3600000/(this.width*this.height))))
    this.renderer.setSize(this.width,this.height,false)
  }

  // Keep motion smooth on slower machines. When frames run late, draw fewer
  // pixels until the view settles, then redraw it at full resolution.
  pace() {
    clearTimeout(this.settling)
    this.settling=setTimeout(()=>{
      this.lag=16
      if (this.sharpness===1) return
      this.sharpness=1
      this.fit()
      this.render()
    },260)
    if (this.timing) return
    this.timing=true
    requestAnimationFrame(start=>requestAnimationFrame(end=>{
      this.timing=false
      this.lag=lerp(this.lag,Math.min(100,end-start),.25)
      if (this.lag<26 || this.sharpness<=.55) return
      this.sharpness=Math.max(.55,this.sharpness-.15)
      this.lag=16
      this.fit()
      this.render()
    }))
  }

  async show(epoch, place) {
    const request = this.request = Symbol()
    const [map, clouds, mask] = await Promise.all([
      this.map?.name === epoch.map ? this.map : loadMap(epoch.map), this.clouds, this.historyMask,
    ])
    if (request !== this.request) {
      if (map !== this.map) map.dispose()
      return
    }
    const animate = !!this.map && !motion.matches && !!this.renderer
    this.finish()
    this.oldMap = this.map || map
    this.map = map
    this.epoch = epoch
    this.sphere = epoch.map === 'round'
    this.sites?.populate(epoch)
    this.sites?.prepare(epoch.id)
    const u = this.uniforms
    u.former.value = this.oldMap.color
    u.formerRelief.value = this.oldMap.height
    u.surface.value = map.color
    u.relief.value = map.height
    u.cloudMap.value = clouds
    u.previousCoast.value = mask
    u.era.value = epoch.phase
    const keep = this.orbiting && place===this.place && this.pose.round===Number(this.sphere)
    this.pose.blend = keep ? 1 : 0
    const target = this.destination(place)
    if (keep) {
      const {yaw,pitch,zoom} = this.pose
      Object.assign(target,{yaw,pitch,zoom})
    }
    this.moveTo(target, animate ? (this.pose.round === target.round ? 800 : 1400) : 0)
  }

  destination(place) {
    this.place=place
    const goal = {...rest, round:Number(this.sphere), blend:1}
    if (!place) {
      if (this.sphere && this.uniforms.lost.value) goal.lon = -48
      return goal
    }
    if (this.sphere) {
      goal.lon = place.lon
      goal.lat = place.lat
      goal.zoom = place.kind === 'region' ? 1.55 : 2.2
    } else {
      const {lon,lat} = coordinates(place,false)
      const pt = discPoint(lon,lat).applyAxisAngle(new THREE.Vector3(1,0,0),goal.tilt*rad)
      goal.x = -pt.x
      goal.y = -pt.y
      goal.zoom = place.kind === 'region' ? 2.3 : 3.7
    }
    const site = this.sites?.visible && this.sites.models.get(place.id)
    if (site || (this.renderer && place.id==='doom')) {
      goal.orbit=1
      const view=viewpoints[place.id]
      goal.yaw=view ? (!this.sphere && view.flat || view.yaw) : site ? -21 : 0
      goal.pitch=view ? view.pitch : site ? 60 : 47
      // Measure to the rooftops, not to the mountain behind them.
      const tall=view ? view.tall||.8 : site?.h
      goal.lift=site ? site.size*(tall*.34-.08) : 0
      const framing=this.width<=this.height ? .419 : .505
      goal.zoom=site ? Math.min(this.maxZoom,framing*(this.sphere?1:1.42)*(view?.near||1)/site.size/Math.max(1,tall*.55)) : 15
    }
    return goal
  }

  focus(place) {
    this.finish()
    this.moveTo(this.destination(place),this.orbiting || this.sites?.models.has(place?.id) ? 1150 : 780)
  }

  moveTo(goal, duration) {
    cancelAnimationFrame(this.animation)
    const from = {...this.pose}
    const start = performance.now()
    goal.lon += 360 * Math.round((from.lon-goal.lon)/360)
    goal.spin += 360 * Math.round((from.spin-goal.spin)/360)
    goal.yaw += 360 * Math.round((from.yaw-goal.yaw)/360)
    const travel=this.sphere ? rad*Math.hypot(from.lon-goal.lon,from.lat-goal.lat)
      : Math.hypot(from.x-goal.x,from.y-goal.y)
    const retreat=Math.max(1,Math.min(from.zoom,goal.zoom)*travel*.8)
    const tick = now => {
      const t = duration && !motion.matches ? clamp((now-start)/duration,0,1) : 1
      const progress = t*t*(3-2*t)
      for (const key in goal) this.pose[key] = lerp(from[key],goal[key],progress)
      // Cover most of the distance while high above the map.
      const pan=progress/(progress+(1-progress)*(from.zoom/goal.zoom)**.7)
      for (const key of ['lon','lat','x','y']) this.pose[key]=lerp(from[key],goal[key],pan)
      const z=Math.exp(lerp(Math.log(from.zoom),Math.log(goal.zoom),progress))
      this.pose.zoom = Math.max(1,z/(1+(retreat-1)*4*progress*(1-progress)))
      if (t===1) this.pose.zoom=goal.zoom
      if (t < 1) this.animation = requestAnimationFrame(tick)
      else this.finish()
      this.render()
    }
    tick(start)
  }

  finish() {
    cancelAnimationFrame(this.animation)
    if (this.oldMap && this.oldMap !== this.map) this.oldMap.dispose()
    this.oldMap = null
    this.uniforms.former.value = this.map?.color
    this.uniforms.formerRelief.value = this.map?.height
    this.pose.blend = 1
    this.pose.round = Number(this.sphere ?? true)
    if (this.sphere) this.pose.x = this.pose.y = this.pose.spin = 0
    this.pose.lon %= 360
    this.pose.spin %= 360
    this.pose.yaw -= 360*Math.round(this.pose.yaw/360)
  }

  get maxZoom() {
    return this.renderer ? (this.sphere ? 80 : 105) : (this.sphere ? 5 : 7)
  }

  get orbiting() {
    return this.pose.orbit>.5 && this.pose.zoom>5
  }

  drag(dx, dy) {
    this.finish()
    const p = this.pose
    if (this.orbiting) {
      p.yaw += dx*150/this.radius
      p.pitch = clamp(p.pitch-dy*65/this.radius,12,72)
    } else if (this.sphere) {
      const step = (distance-1)/(this.radius*p.zoom*focal*rad)
      p.lon -= dx*step/Math.max(.18,Math.cos(p.lat*rad))
      p.lat = clamp(p.lat+dy*step/Math.cos(this.pitch),-89,89)
    } else if (p.zoom > 1.01) {
      panDisc(p,dx/(p.zoom*this.radius),-dy/(p.zoom*this.radius))
    } else {
      p.spin -= dx*.24
      p.tilt = clamp(p.tilt+dy*.18,-64,-4)
    }
    this.render()
  }

  zoom(factor, x=this.cx, y=this.cy, animated=false) {
    this.finish()
    const p = {...this.pose}
    const target = clamp(p.zoom*factor,1,this.maxZoom)
    const shift = (1/p.zoom-1/target)/this.radius
    p.zoom = target
    if (p.orbit && target>5) {
      this.moveTo(p,animated?280:0)
      return
    }
    p.orbit=0
    if (this.sphere) {
      const step = shift*(distance-1)/(focal*rad)
      p.lon += (x-this.cx)*step/Math.max(.18,Math.cos(p.lat*rad))
      p.lat = clamp(p.lat-(y-this.cy)*step/Math.cos(this.pitch),-89,89)
    } else {
      panDisc(p,-(x-this.cx)*shift,(y-this.cy)*shift)
    }
    this.moveTo(p,animated?280:0)
  }

  async loadDetail(name) {
    this.requestedRegion=name
    const small=name==='detail' && (innerWidth<800 || this.renderer.capabilities.maxTextureSize<8192)
    const [x,y,w,h,columns,rows]=regions[name]
    const u=this.uniforms
    try {
      const [color,height]=await Promise.all([
        loadRegion(small?'detail-small':name),
        mono(name+'-height',columns,rows,true),
      ])
      if (this.requestedRegion!==name) {
        color.dispose()
        height.dispose()
        return
      }
      u.fineSurface.value?.dispose()
      u.fineRelief.value?.dispose()
      color.anisotropy=4
      u.fineSurface.value=color
      u.fineRelief.value=height
      u.regionBounds.value.set(x,y,w,h)
      this.region=name
      this.canvas.dataset.detail=String(color.image.width)
    } catch (error) {
      console.warn('Regional detail unavailable, retaining the world map.',error)
      return
    }
    this.render()
  }

  updateDetail(lon,lat) {
    const {phase}=this.epoch
    const u=this.uniforms
    const later = lat < -8 && lon > -13 && lon < 25 ? 'harad' : 'detail'
    const name = phase===0 ? null : this.sphere ? later :
      phase===3 ? (lon < -55 ? 'aman' : later) : (lon < -94 ? 'aman' : 'beleriand')
    if (name && this.pose.zoom>1.5 && name!==this.requestedRegion) {
      if (name===this.region) this.requestedRegion=name
      else this.loadDetail(name)
    }
    u.regional.value=name && name===this.region ? smoothstep(this.pose.zoom,1.5,4)*this.pose.blend : 0
    u.eastEdge.value=name==='aman' && phase<3 ? (phase===1 ? -111 : -98) : 180
    this.canvas.dataset.region=u.regional.value ? name : ''
  }

  elevation(lon,lat) {
    if (!this.renderer) return 0
    const u=this.uniforms
    let h=sample(this.map.height.image,lon/360+.5,lat/180+.5)
    const {x,y,z:w,w:height}=u.regionBounds.value
    const edge=Math.min(lon-x,x+w-lon,lat-y,y+height-lat,u.eastEdge.value-lon)
    const mix=u.regional.value*smoothstep(edge,0,2)
    if (mix) h=lerp(h,sample(u.fineRelief.value.image,(lon-x)/w,(lat-y)/height),mix)
    return Math.max(0,h-.0706)*1.076*u.exaggeration.value
  }

  point(place) {
    const {lon,lat}=coordinates(place,this.sphere)
    const h=this.elevation(lon,lat)
    return this.sphere
      ? new THREE.Vector3().setFromSphericalCoords(1+h,(90-lat)*rad,lon*rad)
      : discPoint(lon,lat,h)
  }

  project(place) {
    const point=this.point(place).applyMatrix4(this.group.matrix)
    let facing=this.sphere ? point.z : 1
    const normal=this.sphere && this.pitch ? point.clone().transformDirection(this.pivot.matrixWorld) : null
    point.applyMatrix4(this.pivot.matrixWorld)
    // A low camera can project labels on the far slope over the selected site.
    if (normal && normal.z*distance < normal.dot(point)) facing=-1
    const scale=this.radius*this.pose.zoom*focal/(distance-point.z)
    point.project(this.camera)
    const site=this.sites?.models.get(place.id)
    const size=site?.model.visible ? scale*site.model.scale.x*(viewpoints[place.id]?.foot||1) : 0
    return {x:(point.x+1)*this.width/2,y:(1-point.y)*this.height/2,facing,size}
  }

  pick(x,y) {
    if (!this.sites?.visible) return
    const ray = new THREE.Raycaster()
    ray.setFromCamera({x:x*2/this.width-1,y:1-y*2/this.height},this.camera)
    const meshes = this.sites.root.children.filter(m=>m.visible)
    for (const {object} of ray.intersectObjects(meshes,true)) {
      const p=this.sites.models.get(object.parent.name)?.p
      if (p && this.project(p).facing>.4) return p
    }
  }

  centre() {
    const p=this.pose
    if (this.sphere) return {lon:((p.lon+540)%360)-180,lat:p.lat}
    // Undo the tilt, spin and square-to-disc mapping at the centre of the view.
    const x=-p.x/1.1, y=-p.y/(1.1*Math.cos(p.tilt*rad))
    const a=p.spin*rad
    const u=x*Math.cos(a)+y*Math.sin(a), v=y*Math.cos(a)-x*Math.sin(a)
    const k=u*u-v*v
    const invert=(s,d)=>Math.sqrt(Math.max(0,2+d+2*Math.SQRT2*s))-Math.sqrt(Math.max(0,2+d-2*Math.SQRT2*s))
    return {lon:invert(u,k)*90,lat:invert(v,-k)*45}
  }

  render() {
    if (!this.map || !this.radius) return
    const p=this.pose, u=this.uniforms
    this.camera.fov=2*Math.atan(this.height/(2*this.radius*p.zoom*focal))/rad
    this.camera.setViewOffset(this.width,this.height,this.width/2-this.cx,this.height/2-this.cy,this.width,this.height)
    this.group.rotation.set(lerp(p.tilt,p.lat,p.round)*rad,-p.lon*rad*p.round,p.spin*rad*(1-p.round))
    this.group.position.set(p.x,p.y+(1-p.round)*.205/Math.pow(p.zoom,3),0)
    u.roundness.value=p.round
    u.change.value=p.blend
    this.pitch=0
    if (this.renderer) {
      const {lon,lat}=this.centre()
      const near=smoothstep(p.zoom,2,9)
      this.updateDetail(lon,lat)
      u.center.value.set(clamp(lon/360+.5,.001,.999),clamp(lat/180+.5,.001,.999))
      u.zoom.value=p.zoom
      u.exaggeration.value=this.flatRelief ? 0 : lerp(.057,.021,near)
      const h=this.elevation(lon,lat)
      const orbit=p.orbit*smoothstep(p.zoom,4,10)
      const tilt=lerp(p.tilt,0,p.round)*rad
      this.pitch=lerp(-tilt+near*32*rad*p.round,p.pitch*rad,orbit)
      // Orbit the terrain at the view centre. This keeps the building
      // stationary on screen as the pitch changes and the user circles it.
      const anchor=new THREE.Vector3(0,0,p.round+h)
      if (!this.sphere && p.round===0) {
        this.group.position.y+=h*Math.sin(tilt)*near
        anchor.z=discPoint(lon,lat,h).applyEuler(this.group.rotation).z
      }
      this.pivot.rotation.set(-this.pitch,0,p.yaw*rad*orbit)
      this.pivot.rotateX(-tilt)
      this.pivot.position.copy(anchor).sub(anchor.clone().applyQuaternion(this.pivot.quaternion))
      this.pivot.position.y-=p.lift*orbit
      u.focusDepth.value=distance-anchor.z
      this.pivot.updateMatrixWorld(true)
      setAtmosphere(u.focusDepth.value,p.zoom,near,this.epoch.phase,lon,lat)
      this.sites.update(this)
      this.woods.update(this,lon,lat)
      this.sites.tint(this)
      this.sun.target.position.copy(anchor)
      this.sun.position.copy(anchor).add(new THREE.Vector3(-1.04,.93,.72))
      const span=lerp(.095,.039,orbit)
      const shadow=this.sun.shadow.camera
      if (shadow.right!==span) {
        Object.assign(shadow,{left:-span,right:span,bottom:-span,top:span})
        shadow.updateProjectionMatrix()
      }
      this.sun.shadow.autoUpdate=near>0
      this.sun.shadow.needsUpdate=!this.sun.shadow.map
      u.castStrength.value=near
      this.rim.visible=p.round<.01
      this.renderer.render(this.scene,this.camera)
      this.pace()
    } else {
      this.group.updateMatrixWorld()
      drawFallback(this,distance,focal)
    }
    this.onFrame(this)
  }
}
