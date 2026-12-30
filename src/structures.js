import * as THREE from 'three'
import {architecture,shadeRecesses} from './masonry.js'
import {minasTirith,edoras,rivendell} from './realms.js'
import {helmsDeep,isengard,erebor,baradDur} from './fortresses.js'
import {gondolin,tirion,armenelos,angband} from './elderdays.js'
import {shire,bree,havens} from './homelands.js'
import {moria,lorien,osgiliath,dolGuldur} from './anduin.js'
import {umbar,annuminas,valmar,eregion} from './cities.js'
import {utumno,lamp} from './lamps.js'

// Every site is modelled at true scale in a few units of its own, +Y up and its
// front facing +Z, and baked into one vertex-coloured mesh.
const layouts = {
  illuin:kit=>lamp(kit,'illuin'), ormal:kit=>lamp(kit,'ormal'), utumno,
  valmar, tirion, angband, gondolin, armenelos, eregion,
  shire, bree, havens, annuminas, rivendell, moria, lorien, isengard, 'helms-deep':helmsDeep, edoras,
  erebor, 'dol-guldur':dolGuldur, 'minas-tirith':minasTirith, osgiliath, 'barad-dur':baradDur, umbar,
}

// The colour of the worn ground at each site and how far that wear reaches (0 to
// 1), the grain of its materials, and the reach of the level ground. A wide model
// adds how far it bends to follow the curve of the world, and how low its open
// ground may lie.
const grounds = {
  illuin:[0x777468,.1,4.5,2,0,-1], ormal:[0x857a5e,.1,4.5,2,0,-1], utumno:[0x3c3a3a,.2,4.5,2,0,-1],
  valmar:[0x96925e,.15,4.5,1.6,0,-1], tirion:[0x74785c,.2,4.5,1.15], angband:[0x3a2f2c,.3,4.5,1.35],
  gondolin:[0x587038,.2,4.5,1.25], armenelos:[0x8a8262,.25,4.5,1.25], eregion:[0x82855c,.2,4.5,1.6,0,-1],
  shire:[0x958750,.12,4.5,1.75,.0185,-1], bree:[0x8d8052,.2,4.5,1.8,.014,-1], havens:[0x9b998e,.2,4.5,1.35,.0165,-1],
  annuminas:[0x8a8a72,.2,4.5,1.6,.014,-1], rivendell:[0x5b6143,.3,4,1.2], moria:[0x75736a,.25,4.5,1.6,.015,-1],
  lorien:[0x7d7c45,.2,4.5,1.5,.014,-1], isengard:[0x5a5042,.3,4.5,1.6,.0145], 'helms-deep':[0x706b5e,.3,4.5,1.6,.0148],
  edoras:[0x6b6a43,.25,4,1.25], erebor:[0x69665d,.3,4.5,1.6,.0165], 'dol-guldur':[0x4a473a,.3,4.5,1.45,.015,-1],
  'minas-tirith':[0x847d6d,.35,4.5,1.42], osgiliath:[0x857d69,.3,4.5,1.45,.0088,-1],
  'barad-dur':[0x57453f,.3,4.5,1.3,.0135], umbar:[0xb89c6c,.2,4.5,1.5,.015,-1],
}
// Sites older than the bending of the world stand on level ground until then.
const elder = {havens:['second'], moria:['first','second'], umbar:['second']}
export const groundOf = id => {
  const [color,wear,grain,apron,bend=0,floor=0]=grounds[id]
  return {color,wear,grain,apron,bend,floor}
}

const overviewMaterial=new THREE.MeshLambertMaterial({vertexColors:true})

export function buildStructure(id,age,detail=true) {
  const geometry=buildGeometry(id,age,detail)
  return geometry && assemble(id,geometry,detail)
}

// Wrap finished geometry in a mesh with the weathered material of its site.
export function assemble(id,geometry,detail=true) {
  const mesh=new THREE.Mesh(geometry,detail ? architecture(groundOf(id)) : overviewMaterial)
  mesh.castShadow=mesh.receiveShadow=true
  const group=new THREE.Group()
  group.name=id
  group.add(mesh)
  return group
}

export function buildGeometry(id,age,detail=true) {
  if (!Object.hasOwn(layouts,id)) return null
  const ground=groundOf(id)
  const positions=[], colors=[], finishes=[], rounded=[]
  const v=new THREE.Vector3(), turned=new THREE.Vector3(), tint=new THREE.Color()
  let frame=new THREE.Matrix4()
  function at(x,y,z,yaw,scale,draw) {
    const previous=frame
    frame=new THREE.Matrix4().makeRotationY(yaw).scale(v.setScalar(scale)).setPosition(x,y,z)
    frame.premultiply(previous)
    draw()
    frame=previous
  }
  // One or more triangles, with a colour for all or for each corner. Soft shapes
  // bring their own normals.
  function face(points,color,finish=0,normals) {
    const shades=Array.isArray(color)
    if (!shades) tint.set(color)
    points.forEach((q,i)=>{
      if (shades) tint.setRGB(...color[i])
      v.set(...q).applyMatrix4(frame)
      if (normals) rounded.push(positions.length,...turned.set(...normals[i]).transformDirection(frame))
      positions.push(v.x,v.y,v.z)
      colors.push(tint.r,tint.g,tint.b)
      if (detail) finishes.push(finish)
    })
  }
  layouts[id]({detail,at,face,ground},age)
  if (ground.bend && !elder[id]?.includes(age)) for (let i=0;i<positions.length;i+=3) positions[i+1]-=ground.bend*(positions[i]**2+positions[i+2]**2)

  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  // Crowns catch the light as soft volumes instead of facets.
  const normals=geometry.attributes.normal
  for (let i=0;i<rounded.length;i+=4) {
    v.set(rounded[i+1],rounded[i+2],rounded[i+3]).normalize()
    if (v.lengthSq()>.9) normals.setXYZ(rounded[i]/3,v.x,v.y,v.z)
  }
  if (detail) {
    geometry.setAttribute('finish',new THREE.Uint8BufferAttribute(finishes,1))
    shadeRecesses(geometry,ground.grain,ground.floor)
  }
  return geometry
}
