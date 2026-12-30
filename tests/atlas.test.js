import {test} from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {ages, epochs, places, placesAt, slug, fromHash, defaultEpoch, coordinates} from '../src/atlas.js'
import {Group,Vector3,Vector4} from 'three'
import {Landmarks,hasModel} from '../src/landmarks.js'
import {buildStructure} from '../src/structures.js'

test('the world becomes round at the Downfall, within the Second Age', () => {
  assert.deepEqual(ages.map(e=>e.id), ['lamps','trees','first','second','third','fourth'])
  assert.deepEqual(epochs.filter(e=>e.map==='round').map(e=>e.id), ['downfall','third','fourth'])
})

test('each chronicle entry opens an available place, and links round-trip', () => {
  assert.equal(new Set(places.map(p=>p.id)).size,places.length)
  for (const e of epochs) {
    const available = placesAt(e)
    for (const [,,id] of e.events) assert.ok(available.some(p=>p.id===id), e.id+'/'+id)
    for (const p of available) {
      assert.deepEqual(fromHash(slug(e,p)), {epoch:e, place:p})
    }
  }
  assert.equal(fromHash('#unmapped').epoch,defaultEpoch)
  assert.equal(fromHash('#third/numenor').place,undefined)
  assert.equal(fromHash('#fourth/barad-dur').place,undefined)
  assert.equal(fromHash('#first/shire').place,undefined)
})

test('the forest east of the Anduin changes its name across the ages', () => {
  const names = epochs.slice(3).map(e => placesAt(e).find(p=>p.lon===11 && p.lat===31)?.name)
  assert.deepEqual(names,['Greenwood the Great','Greenwood the Great','Mirkwood','Eryn Lasgalen'])
})

test('landmarks sit on land, water labels on water, and coastlines change with the events', async () => {
  const land = {}
  for (const e of epochs) {
    if (!land[e.map]) {
      const img = sharp('src/maps/'+e.map+'-height.webp')
      const {data,info} = await img.extractChannel(0).raw().toBuffer({resolveWithObject:true})
      land[e.map] = (lon,lat) => {
        const x = Math.floor((lon+180)*info.width/360)
        const y = Math.floor((90-lat)*info.height/180)
        return data[y*info.width+x]>12
      }
    }
    for (const p of placesAt(e)) {
      const {lon,lat} = coordinates(p,e.map==='round')
      assert.equal(land[e.map](lon,lat), p.kind!=='water', e.id+'/'+p.name)
    }
  }
  assert.ok(land.lamps(0,0))
  assert.ok(!land.trees(59,-32) && land.trees(45,-42) && !land.first(45,-42))
  assert.ok(land.first(-49,36) && !land.second(-49,36))
  assert.ok(land.second(-81,5) && !land.round(-81,5))
  assert.ok(land.second(-105,13) && !land.round(-105,13))
  assert.ok(!land.trees(48,24) && land.round(48,24))
})

test('25 distinct landmark models have complete, finite triangle geometry', () => {
  const seen = []
  for (const p of places) {
    const group = buildStructure(p.id)
    assert.equal(!!group,hasModel(p),p.id)
    if (!group) continue
    assert.equal(group.name,p.id)
    const [mesh] = group.children
    assert.ok(mesh.isMesh,p.id)
    const {position,normal,color} = mesh.geometry.attributes
    assert.ok(position.count>0 && position.count%3===0,p.id)
    const overview=buildStructure(p.id,undefined,false).children[0].geometry
    assert.ok(position.count>overview.attributes.position.count,p.id+' lacks close-up geometry')
    assert.equal(mesh.geometry.attributes.finish.count,position.count,p.id)
    for (let i=0;i<normal.count;i+=3) {
      assert.ok(normal.getX(i)**2+normal.getY(i)**2+normal.getZ(i)**2>.99,p.id+' has a degenerate triangle')
    }
    for (const attr of [position,normal,color]) {
      assert.equal(attr.count,position.count,p.id)
      assert.equal(attr.itemSize,3,p.id)
      assert.ok(attr.array.every(Number.isFinite),p.id)
    }
    const model = Buffer.concat([Buffer.from(position.array.buffer),Buffer.from(color.array.buffer)])
    assert.ok(!seen.some(other=>model.equals(other)),p.id)
    seen.push(model)
  }
  assert.equal(seen.length,25)
})

test('orbiting loads detailed architecture and releases unused close-ups', () => {
  const group=new Group()
  const sites=new Landmarks(group)
  sites.populate(defaultEpoch)
  const world={
    group, epoch:defaultEpoch, sphere:true, point:()=>new Vector3(0,0,1),
    uniforms:{pads:{value:places.map(()=>new Vector4())},padCount:{value:0}},
    pose:{zoom:1,orbit:0,blend:1},
  }
  for (const id of ['shire','bree','rivendell','minas-tirith']) {
    const site=sites.models.get(id)
    world.place=site.p
    world.pose={zoom:8,orbit:1,blend:1}
    sites.update(world)
    assert.ok(site.model.children[0].geometry.hasAttribute('finish'))
    assert.equal(site.overview.parent,null)
    world.pose={zoom:1,orbit:0,blend:1}
    sites.update(world)
    assert.equal(site.model,site.overview)
    assert.equal(site.model.parent,sites.root)
  }
  assert.equal(sites.closeups.size,3)
  assert.equal(sites.closeups.has('shire'),false)
  assert.equal(sites.root.children.length,sites.models.size)
})

test('the Two Trees disappear and ruined cities recover when the age changes', () => {
  const sites = new Landmarks(new Group())
  const height = (id,epoch) => {
    sites.populate(epochs.find(e=>e.id===epoch))
    return sites.models.get(id).h
  }
  assert.ok(height('valmar','trees')>height('valmar','first'))
  for (const id of ['annuminas','osgiliath']) {
    assert.ok(height(id,'third')<height(id,'fourth'))
  }
  assert.equal(sites.models.has('barad-dur'),false)
})

test('regional relief aligns with landmarks, inland seas and the crater of Mount Doom', async () => {
  const regions = [
    ['detail',8192,6144,-40,53,80,'shire rivendell erebor minas-tirith osgiliath barad-dur doom sea-of-rhun nurnen'],
    ['beleriand',4096,3072,-80,56,48,'angband gondolin'],
    ['aman',4096,2048,-140,30,80,'valmar tirion armenelos'],
    ['harad',4096,3072,-14,-4,40,'umbar'],
  ]
  const small = await sharp('src/maps/detail-small.webp').metadata()
  assert.deepEqual([small.width,small.height],[4096,3072])
  for (const [name,width,height,west,north,span,ids] of regions) {
    const base = 'src/maps/'+name
    const color = await sharp(base+'.webp').metadata()
    assert.deepEqual([color.width,color.height],[width,height],name)
    const {data,info} = await sharp(base+'-height.webp').extractChannel(0).raw().toBuffer({resolveWithObject:true})
    assert.deepEqual([info.width,info.height],[width/2,height/2],name)
    const scale = info.width/span
    const elevation = (lon,lat) => data[Math.floor((north-lat)*scale)*info.width+Math.floor((lon-west)*scale)]
    for (const id of ids.split(' ')) {
      const {lon,lat,kind} = places.find(p=>p.id===id)
      const h = elevation(lon,lat)
      assert.ok(kind==='water' ? h===0 : h>12,name+'/'+id)
      if (id==='doom') {
        for (const [dx,dy] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]) {
          assert.ok(h<elevation(lon+dx,lat+dy),'crater floor must lie below the rim')
        }
      }
    }
  }
})
