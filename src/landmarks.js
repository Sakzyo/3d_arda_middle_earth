import * as THREE from 'three'
import {placesAt} from './atlas.js'
import {assemble,buildStructure,groundOf} from './structures.js'

// The radius of each site on the unit globe, far larger than life.
const radii = {
  'minas-tirith': .0101, 'barad-dur': .0135, shire: .0185, rivendell: .0138, erebor: .0165,
  isengard: .0145, edoras: .0142, 'helms-deep': .0148, osgiliath: .0088, bree: .0140,
  'dol-guldur': .0150, havens: .0165, umbar: .0150, annuminas: .0140, lorien: .0140, moria: .0150,
  armenelos: .0140, eregion: .0115, gondolin: .0170, angband: .0170, valmar: .0150, tirion: .0150,
  utumno: .0170, illuin: .0170, ormal: .0170,
}
// Degrees are shorter on the flat map, so some neighbours need smaller models there.
const flat = {moria:.0105, umbar:.0105}
const major = new Set(['minas-tirith','barad-dur','shire','rivendell','erebor','isengard',
  'angband','gondolin','valmar','utumno','illuin','ormal','armenelos'])
const soil = new THREE.Color()
export const hasModel = p => !!radii[p?.id]

// Sites with a true front: the compass bearing it faces, in degrees turned from
// south, and the first view of it, with its own mountains behind. On the flat map
// Mount Doom would hide the Dark Tower from there, so that view has its own
// angle. The foot is how far below a wide site its name is written, and trees
// sets the size of the woods around it.
export const viewpoints = {
  'minas-tirith':{turn:90,yaw:-66,pitch:64,near:1.32}, edoras:{turn:180,yaw:157,pitch:65,near:2.05}, rivendell:{turn:-62,yaw:52,pitch:57,near:1.7},
  'helms-deep':{turn:-135,yaw:150,pitch:60,near:2.2,foot:.58}, isengard:{turn:0,yaw:-24,pitch:58,near:1.95,foot:.7},
  erebor:{turn:0,yaw:-12,pitch:64,near:1.5,tall:1.65,foot:.86},
  gondolin:{turn:-20,yaw:34,pitch:52,near:2.0,foot:.68}, tirion:{turn:90,yaw:-62,pitch:62,near:2.0},
  shire:{turn:0,yaw:-12,pitch:56,near:2.85,trees:.95}, bree:{turn:-90,yaw:72,pitch:56,near:2.15,trees:.75},
  havens:{turn:-45,yaw:58,pitch:57,near:2.2,trees:.8},
  moria:{turn:90,yaw:-74,pitch:60,near:1.9}, lorien:{turn:-45,yaw:58,pitch:60,near:1.75,trees:.8},
  umbar:{turn:-135,yaw:150,pitch:58,near:1.8,trees:.6}, annuminas:{turn:180,yaw:-164,pitch:58,near:1.8,trees:.7},
  valmar:{turn:-90,yaw:74,pitch:58,near:1.7,trees:.7}, eregion:{turn:-90,yaw:74,pitch:58,near:1.7,trees:.7},
  utumno:{turn:0,yaw:-16,pitch:55,near:1.55,tall:1.2}, illuin:{turn:0,yaw:-20,pitch:68,near:1.5,tall:2.5}, ormal:{turn:0,yaw:-20,pitch:68,near:1.5,tall:2.5},
  osgiliath:{turn:0,yaw:-16,pitch:56,near:1.7,trees:.5}, 'dol-guldur':{turn:-60,yaw:46,pitch:62,near:1.7,trees:.6},
  armenelos:{turn:90,yaw:-66,pitch:60,near:1.9}, angband:{turn:0,yaw:-14,pitch:64,near:1.4,tall:1.7},
  'barad-dur':{turn:-90,yaw:62,flat:14,pitch:66,near:1.45,tall:1.3},
}

export function orient(object,normal,lon) {
  const east = new THREE.Vector3(Math.cos(lon),0,-Math.sin(lon))
  object.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    east,normal,new THREE.Vector3().crossVectors(east,normal)))
}

// Average colour of the dry land in a ring around a site, in linear light.
function tone({colour,bounds:{x,y,z,w}},lon,lat,radius) {
  const sum=new THREE.Color(0,0,0), dab=new THREE.Color()
  let count=0
  for (let i=0;i<48;i++) {
    const a=i*2.4, r=radius*(.7+.8*(i/48))
    const [red,green,blue]=colour((lon+r*Math.sin(a)-x)/z,(lat+r*Math.cos(a)-y)/w)
    if (blue>green || red<green*.72) continue
    sum.add(dab.setRGB(red/255,green/255,blue/255,THREE.SRGBColorSpace))
    count++
  }
  return count ? sum.multiplyScalar(1/count) : undefined
}

export class Landmarks {
  constructor(parent) {
    this.root = new THREE.Group()
    parent.add(this.root)
    this.models = new Map()
    this.cache = new Map()
    // Finished close-ups, the most recently used last, and how many to keep.
    this.closeups = new Map()
    this.limit = 3
    this.queue = []
    this.visible = true
  }

  populate(epoch) {
    this.root.clear()
    this.models.clear()
    for (const p of placesAt(epoch).filter(hasModel)) {
      const ageSpecific = (['valmar','utumno'].includes(p.id) && epoch.id==='trees') ||
        (epoch.id==='third' && ['annuminas','osgiliath'].includes(p.id)) ||
        (['isengard','shire'].includes(p.id) && epoch.id==='fourth') ||
        (['havens','umbar'].includes(p.id) && epoch.id==='second') ||
        (p.id==='umbar' && epoch.id==='downfall') ||
        (p.id==='moria' && ['first','second','downfall'].includes(epoch.id))
      const key = ageSpecific ? epoch.id+'/'+p.id : p.id
      const model = this.cache.get(key) || buildStructure(p.id,epoch.id,false)
      if (!model) continue
      this.cache.set(key,model)
      const h = model.userData.height ??= new THREE.Box3().setFromObject(model).max.y
      const size = epoch.map!=='round' && flat[p.id] || radii[p.id]
      this.models.set(p.id,{p,model,h,size,key,overview:model})
      this.root.add(model)
    }
  }

  // Only use intricate architecture when the site is large enough to see. While
  // a worker is still building it, the light version stands in.
  setDetail(site,high,age) {
    if (high===(site.model!==site.overview)) return
    let replacement=site.overview
    if (high) {
      replacement=this.closeups.get(site.key) || this.summon(site,age)
      if (!replacement) return
      this.closeups.delete(site.key)
      this.closeups.set(site.key,replacement)
    }
    this.root.remove(site.model)
    site.model=replacement
    this.root.add(replacement)
  }

  // Build a close-up at once, or move it to the head of the worker's queue.
  summon({p,key},age) {
    if (!this.worker) return buildStructure(p.id,age)
    if (this.busy===key) return
    this.queue=[{id:p.id,key,age},...this.queue.filter(job=>job.key!==key)]
    this.pump()
  }

  pump() {
    if (this.busy || !this.queue.length) return
    const job=this.queue.shift()
    this.busy=job.key
    this.worker.postMessage(job)
  }

  // Free the least recently used close-ups that are not on show.
  trim(limit=this.limit) {
    for (const [key,group] of this.closeups) {
      if (this.closeups.size<=limit) break
      if (!group.parent) this.release(key,group)
    }
  }

  release(key,group) {
    group.children[0].geometry.dispose()
    group.children[0].material.dispose()
    this.closeups.delete(key)
  }

  update(world) {
    const {pose,uniforms:u} = world
    const near=THREE.MathUtils.smoothstep(pose.zoom,1.15,2.45)
    const overview=new THREE.Quaternion().setFromRotationMatrix(world.group.matrixWorld)
      .invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.76,-.33,0)))
    let count=0
    for (const site of this.models.values()) {
      const {p,size}=site
      const selected=p===world.place
      const featured=major.has(p.id) || (p.id==='annuminas' && world.epoch.id==='fourth') ||
        (p.id==='havens' && world.epoch.id==='downfall')
      const weight=selected ? 1 : (featured ? 1 : near)*(1-.39*pose.orbit)
      const point=world.point(p)
      const facing=world.sphere ? point.clone().applyMatrix4(world.group.matrix).z : 1
      const visible=this.visible && pose.blend>.72 && weight>0 && facing>.39
      let high=visible && pose.zoom>5 && selected
      if (!high && visible && pose.zoom*size*weight>.16) {
        const projected=point.clone().applyMatrix4(world.group.matrixWorld).project(world.camera)
        high=Math.max(Math.abs(projected.x),Math.abs(projected.y))<1.25
      }
      this.setDetail(site,high,world.epoch.id)
      const model=site.model
      model.visible=visible
      if (!visible) continue
      const scale = size + (world.sphere ? .032 : .013)/pose.zoom**1.5
      const normal = world.sphere ? point.clone().normalize() : new THREE.Vector3(0,0,1)
      orient(model,normal,world.sphere ? p.lon*Math.PI/180 : 0)
      model.scale.setScalar(scale*weight*THREE.MathUtils.smoothstep(pose.blend,.72,1))
      model.position.copy(point)
      // At globe scale tip the tiny relief symbols towards the reader. The
      // physical models stand upright as the camera approaches the surface.
      if (world.sphere && near<1) {
        const turn=(1-near)*THREE.MathUtils.smoothstep(facing,.6,.91)
        model.quaternion.slerp(overview,turn*.85)
        model.position.addScaledVector(normal,turn*model.scale.x*.49)
      }
      // Symbols on the globe face the reader. Closer in they turn to their gates.
      if (viewpoints[p.id]) model.rotateY(near*viewpoints[p.id].turn*Math.PI/180)
      const ground=groundOf(p.id)
      const [r,g,b]=soil.set(ground.color).toArray()
      u.padTints?.value[count].set(r,g,b,ground.wear)
      u.pads.value[count++].set(point.x,point.y,point.z,model.scale.x*ground.apron)
    }
    u.padCount.value=count
    this.fine=[...this.models.values()].filter(s=>s.model.visible && s.model!==s.overview)
    this.trim()
  }

  // Let a worker build the sites from now on, and tell the page as each arrives.
  employ(worker,limit,ready) {
    this.worker=worker
    this.limit=limit
    worker.onmessage=({data:{id,key,arrays}})=>{
      this.busy=null
      if ([...this.models.values()].some(site=>site.key===key) && !this.closeups.has(key)) {
        const geometry=new THREE.BufferGeometry()
        for (const [name,array] of Object.entries(arrays)) geometry.setAttribute(name,new THREE.BufferAttribute(array,name==='finish'?1:3))
        this.closeups.set(key,assemble(id,geometry))
        ready()
        this.trim()
      }
      this.pump()
    }
    worker.onerror=error=>{
      console.warn('Sites will be built on the page.',error.message)
      this.worker=this.busy=null
      ready()
    }
  }

  // Start on the best-known sites of an age before anyone visits them, and let
  // go of the ones that belong to another age.
  prepare(age) {
    const sites=[...this.models.values()], present=new Set(sites.map(({key})=>key))
    for (const [key,group] of [...this.closeups]) if (!present.has(key)) this.release(key,group)
    this.queue=sites.filter(({p,key})=>major.has(p.id) && !this.closeups.has(key) && this.busy!==key)
      .slice(0,Math.max(0,this.limit-2-this.closeups.size)).map(({p,key})=>({id:p.id,key,age}))
    this.pump()
  }

  // Match the ground inside a site to the map that surrounds it.
  tint({woods,region,sphere,map}) {
    for (const {p,size,model} of this.fine) {
      const [{geometry,material:{userData}}]=model.children
      // Beyond the detailed regions, fall back to the map of the whole world.
      const source=woods.covers(p.lon,p.lat,region) ? woods : woods.survey(map)
      const place=source && source.name+sphere
      if (!source || userData.matched===place) continue
      // A degree covers less of the disc than of the globe.
      const u=p.lon/180, v=p.lat/90
      const [stretch,degrees]=sphere ? [size*180/Math.PI/Math.cos(p.lat*Math.PI/180),size*180/Math.PI] :
        [size*180/1.1/Math.sqrt(1-v*v/2),size*90/1.1/Math.sqrt(1-u*u/2)]
      const field=tone(source,p.lon,p.lat,degrees)
      if (!field) continue
      userData.field.copy(field)
      userData.matched=place
      // Lay the map over the model's own ground, point by point.
      const {position,finish}=geometry.attributes, meadow=new Uint8Array(position.count*3)
      const {x:west,y:south,z:w,w:h}=source.bounds, turn=(viewpoints[p.id]?.turn||0)*Math.PI/180
      const mean=field.clone().convertLinearToSRGB().toArray().map(k=>k*255)
      const kind=finish.array, at=position.array, c=[0,0,0], cos=Math.cos(turn), sin=Math.sin(turn)
      for (let i=0;i<kind.length;i++) {
        if (kind[i]!==8) continue
        const x=at[3*i], z=at[3*i+2], east=x*cos+z*sin, north=x*sin-z*cos
        source.blend((p.lon+east*stretch-west)/w,(p.lat+north*degrees-south)/h,c)
        // Where a river crosses the map, fall back gently to the average.
        // Snow is blue too, but far brighter than any water.
        const dry=source===woods ? 0 : THREE.MathUtils.smoothstep(c[0],95,150)
        const wet=THREE.MathUtils.smoothstep(c[2]-c[0],-12,18)*(1-dry)
        for (let k=0;k<3;k++) meadow[3*i+k]=c[k]+(mean[k]-c[k])*wet
      }
      geometry.setAttribute('meadow',new THREE.Uint8BufferAttribute(meadow,3,true))
    }
  }
}
