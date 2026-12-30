import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {orient,viewpoints} from './landmarks.js'

function ragged(geometry,amount) {
  const p=geometry.attributes.position
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const k=1+amount*Math.sin(x*23+y*31)*Math.cos(z*27-y*13)
    p.setXYZ(i,x*k,y,z*k)
  }
  geometry.computeVertexNormals()
  return geometry
}

// A small copy of the regional colours keeps stands of trees on green ground,
// clear of rivers, bare rock, snow and the plains of Mordor.
function canopy(image,size=1024) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = image.height * canvas.width / image.width
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image,0,0,canvas.width,canvas.height)
  const {data} = ctx.getImageData(0,0,canvas.width,canvas.height)
  const {width,height} = canvas
  const colour = (u,v) => {
    const i = 4*(Math.floor(u*width)+Math.floor((1-v)*height)*width)
    return [data[i],data[i+1],data[i+2]]
  }
  const cover = (u,v) => {
    const [r,g,b]=colour(u,v)
    return b<g*.88 && r<g*1.035 ? Math.min(.84,.12+(g-r)*.019) : 0
  }
  // Blend the four nearest samples, for colours spread over a model.
  const blend = (u,v,out) => {
    const x=u*width-.5, y=(1-v)*height-.5, i=Math.floor(x), j=Math.floor(y), a=x-i, b=y-j
    const p=4*(j*width+i), q=p+4*width
    for (let k=0;k<3;k++) out[k]=(data[p+k]*(1-a)+data[p+4+k]*a)*(1-b)+(data[q+k]*(1-a)+data[q+4+k]*a)*b
    return out
  }
  return {colour,cover,blend}
}

function forest(parent,geometry) {
  const trees = new THREE.InstancedMesh(geometry,new THREE.MeshLambertMaterial(),14000)
  trees.frustumCulled=false
  trees.castShadow=trees.receiveShadow=true
  parent.add(trees)
  return trees
}

export class Woods {
  constructor(parent) {
    // Ragged whorls of branches for conifers, clustered domes for broadleaves.
    const pine=[[.035,-.16],[.27,.10],[.13,.36],[.21,.34],[.08,.66],[.14,.64],[0,1.12]]
    const spruce=new THREE.LatheGeometry(pine.map(([x,y])=>new THREE.Vector2(x,y)),6)
    ragged(spruce,.2)
    this.pines=forest(parent,spruce)
    this.oaks=forest(parent,mergeGeometries([[0,.42,0,.4,1],[.24,.32,.08,.27,0],[-.21,.34,.12,.28,0],[.02,.3,-.25,.27,0]]
      .map(([x,y,z,r,detail])=>ragged(new THREE.IcosahedronGeometry(r,detail),.16).translate(x,y,z))))
  }

  // Whether the detailed regional map in use reaches a place.
  covers(lon,lat,region) {
    if (!this.colour || this.name!==region) return false
    const {x,y,z,w}=this.bounds
    return lon>x+2 && lon<x+z-2 && lat>y+2 && lat<y+w-2
  }

  // Colours of the whole world, read once for each map.
  survey(map) {
    if (this.wide?.name===map.name) return this.wide.blend && this.wide
    const wide=this.wide={name:map.name, bounds:new THREE.Vector4(-180,-90,360,180)}
    createImageBitmap(map.color.image,{resizeWidth:2048,resizeQuality:'medium'}).then(image=>{
      Object.assign(wide,canopy(image,2048))
      image.close()
      this.refresh?.()
    }).catch(()=>{})
  }

  update(world,lon,lat) {
    const {uniforms:u,pose,sphere}=world
    const visible=pose.zoom>=9 && u.regional.value===1 && !world.flatRelief
    this.pines.visible=this.oaks.visible=visible
    if (!visible) return
    // Seed by map cell so a grove stays put when panning or orbiting.
    const x=Math.round(lon/2), y=Math.round(lat/2)
    // Closer views cover less ground, so plant only what can come into sight.
    const reach=pose.zoom>30 ? 26 : 32
    const key=[reach,world.epoch.id,world.region,x,y,world.sites.visible,world.place?.id,world.sites.fine.length].join('/')
    if (this.key===key) return
    this.key=key
    if (this.name!==world.region) {
      this.name=world.region
      Object.assign(this,canopy(u.fineSurface.value.userData.small))
      this.bounds=u.regionBounds.value.clone()
    }
    this.oaks.count=this.pines.count=0
    const {x:west,y:south,z:w,w:h}=u.regionBounds.value
    const obj=new THREE.Object3D(), up=new THREE.Vector3(0,0,1), color=new THREE.Color()
    const dx=sphere?.24:.62, dy=sphere?.22:.34
    const pads=u.pads.value.slice(0,u.padCount.value)
    const settled=world.sites.fine.map(({p,model})=>[model.position.clone(),viewpoints[p.id]?.trees||.42]), spot=new THREE.Vector3()
    const i0=Math.round(2*x/dx), j0=Math.round(2*y/dy)
    for(let i=i0-reach;i<=i0+reach;i++) for(let j=j0-reach;j<=j0+reach;j++) {
      let seed=(i*3571+j*17431)^0x5204a
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
      const a=(i+rand())*dx, b=(j+rand())*dy
      // Stands gather in broad patches with clearings between them.
      const patch=.5+.5*Math.sin(a*1.9+2.1*Math.sin(b*1.3))*Math.cos(b*2.3-1.4*Math.sin(a*.9))
      const thin=rand()*(1.55-1.1*patch), evergreen=rand()>.45 || b>37
      const n=6+Math.floor(rand()*19*patch)
      for(let k=0;k<n;k++) {
        const lon=a+(rand()-.5)*dx*1.8, lat=b+(rand()-.5)*dy*1.8
        const size=.00046+rand()*.00062, tint=rand()
        if (lon<=west+1 || lon>=Math.min(west+w,u.eastEdge.value)-1 || lat<=south+1 || lat>=south+h-1) continue
        if (thin>=this.cover((lon-west)/w,(lat-south)/h)) continue
        const height=world.elevation(lon,lat)
        if (height<.0003 || height>.0046) continue
        const pt=world.point({lon,lat})
        if (pads.some(p=>pt.distanceToSquared(p)<(p.w*1.12)**2)) continue
        const trees=evergreen || height>.0024 ? this.pines : this.oaks
        if (trees.count===trees.instanceMatrix.count) continue
        obj.position.copy(pt)
        orient(obj,sphere ? up.copy(pt).normalize() : up,sphere ? lon*Math.PI/180 : 0)
        // Close to a site at true scale, trees keep in proportion to its houses.
        let gap=1, share=1
        for (const [p,trees] of settled) {
          const d=spot.copy(p).distanceTo(pt)
          if (d<gap) { gap=d; share=THREE.MathUtils.lerp(trees,1,THREE.MathUtils.smoothstep(d,.012,.05)) }
        }
        obj.scale.setScalar(size*share)
        obj.updateMatrix()
        color.set(trees===this.pines ? 0x1f3123 : 0x36421f).lerp(
          trees===this.pines ? pineTip : oakTip,tint)
        trees.setMatrixAt(trees.count,obj.matrix)
        trees.setColorAt(trees.count++,color)
      }
    }
    for (const trees of [this.pines,this.oaks]) {
      trees.instanceMatrix.needsUpdate=true
      if (trees.instanceColor) trees.instanceColor.needsUpdate=true
    }
  }
}

const pineTip=new THREE.Color(0x3d5636), oakTip=new THREE.Color(0x66713a)
