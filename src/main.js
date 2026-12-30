import './style.css'
import {World} from './world.js'
import {hasModel} from './landmarks.js'
import {decorate, icon} from './art.js'
import {ages, epochs, places, placesAt, slug, fromHash} from './atlas.js'

const $ = id => document.getElementById(id)
decorate()
let { epoch, place } = fromHash(location.hash)
let timer, notice, player = 'idle', loading = false, visit = 0
let labels = []
const world = new World($('world'), $('bounds'), layout)
if (!world.renderer) {
  for (const id of ['clouds','grid','relief','structures']) $(id).parentElement.hidden = true
  $('search-filter').hidden=true
}

// Keep the most characteristic places of each period legible at world scale.
const highlights = {
  lamps: 'illuin ormal almaren utumno',
  trees: 'valinor cuivienen utumno beleriand aman helcar middle-earth belegaer ringil',
  first: 'beleriand angband valinor middle-earth helcar dark-land aman belegaer hildorien',
  second: 'numenor aman middle-earth mordor eregion dark-land valinor harad belegaer',
  downfall: 'middle-earth arnor gondor havens osgiliath mordor rivendell belegaer rhun harad new-lands',
  third: 'middle-earth shire rivendell minas-tirith mordor gondor erebor rohan belegaer rhun harad eriador new-lands',
  fourth: 'annuminas greenwood minas-tirith arnor gondor rohan shire belegaer middle-earth rhun harad new-lands',
}

function makeLabels() {
  $('labels').replaceChildren()
  const priority = highlights[epoch.id].split(' ')
  if (world.sphere) priority.push('orocarni','east-sea','dark-land')
  const available = placesAt(epoch)
  if ($('lost').checked && epoch.phase>=3) {
    available.push(places.find(p=>p.id==='beleriand'))
    if (epoch.phase>=4) available.push(places.find(p=>p.id==='numenor'))
  }
  const rank = p => p===place ? -2 : p.last<epoch.phase ? -1 : priority.includes(p.id) ? priority.indexOf(p.id) : 100
  labels = available.sort((a,b)=>rank(a)-rank(b)).map(p => {
    const button = document.createElement('button')
    const lost = p.last<epoch.phase
    button.className = 'label ' + (lost ? 'sunken' : p.kind)
    if (lost) button.title = 'Visit ' + p.name + ' before the flood'
    button.dataset.id = p.id
    const pin = !lost && (p.kind === 'point' || p.kind === 'light')
    button.innerHTML = (pin ? '<i class="pin"></i>' : '') + p.name
    button.setAttribute('aria-pressed',p === place)
    button.addEventListener('click', () => navigate(lost ? epochs[p.last] : epoch,p === place ? undefined : p))
    $('labels').append(button)
    return {p,button,pin,featured:rank(p)<100}
  })
}

function layout(view) {
  const {pose, width, height} = view
  const zoomed = pose.zoom > 1.05
  $('bounds').style.setProperty('--light',Math.max(0,(pose.round-.965)/.035))
  const portrait = width <= height
  $('atlas').toggleAttribute('data-zoomed',zoomed)
  $('atlas').toggleAttribute('data-orbit',view.orbiting)
  const tip = view.orbiting ? 'Drag to orbit' : !view.sphere && zoomed ? 'Drag to pan' : 'Drag to rotate'
  if ($('drag-tip').textContent !== tip) $('drag-tip').textContent = tip
  $('minus').disabled = pose.zoom <= 1
  $('plus').disabled = pose.zoom >= view.maxZoom
  $('north').style.transform = 'rotate('+(-pose.spin-(view.orbiting?pose.yaw:0))+'deg)'
  const bounds = $('bounds').getBoundingClientRect()
  const tools = $('controls').getBoundingClientRect()
  const header = document.querySelector('header').getBoundingClientRect()
  const text = $('caption').getBoundingClientRect()
  const bottom = document.querySelector('footer').getBoundingClientRect().top
  const limit = portrait ? text.top-(zoomed?42:0) : bottom-8
  // While orbiting, the name of the site stays above the hint and the timeline,
  // however far the model reaches.
  const hint = $('hint').getBoundingClientRect()
  const shelf = Math.min(limit,hint.height ? hint.top-4 : limit)
  const occupied = []
  for (const label of labels) {
    label.screen=view.project(label.p)
    label.button.classList.toggle('model',label.screen.size>0)
  }
  for (const label of labels) {
    label.w=label.button.offsetWidth
    label.h=label.button.offsetHeight
  }
  for (const {p,button,pin,featured,w,h,screen} of labels) {
    const {x,y,facing,size} = screen
    button.style.visibility = 'hidden'
    if (pose.blend < .96 || facing<.45 || x<0 || x>width || y<0 || y>height) continue
    if (p!==place && p.last>=epoch.phase && (!$(pin?'landmarks':'regions').checked || (!featured && pose.zoom < 1.3) ||
       (p.id==='middle-earth' && pose.zoom >= 1.44))) continue
    const left=x-w/2, right=x+w/2
    if (left<4 || right>width-4 || (!portrait && left<text.right+6)) continue
    if (!zoomed && (left<bounds.left-12 || right>bounds.right+12)) continue
    const dot = portrait ? 10 : 12
    for (const above of pin ? [false,true] : [false]) {
      const below = y+size*(Math.cos(view.pitch)+.11)+1
      const top = size ? (above ? y-size*1.9-h : p===place && view.orbiting ? Math.min(below,shelf-h) : below)
        : pin ? (above?y-h+dot:y-dot) : y-h/2
      const end = top+h
      if (view.sphere && Math.hypot(Math.abs(x-view.cx)+w/2,
        Math.max(Math.abs(top-view.cy),Math.abs(end-view.cy))) > view.radius*pose.zoom+2) continue
      if (top<header.bottom || end>limit) continue
      if (right>tools.left-10 && top<tools.bottom+8 && end>tools.top-8) continue
      if (occupied.some(box=>right+4>box.left && left-4<box.right && top<box.end+3 && end>box.top-3)) continue
      button.style.visibility = 'visible'
      button.classList.toggle('above',above)
      button.style.transform = 'translate('+Math.round(left)+'px,'+Math.round(top)+'px)'
      occupied.push({left,right,top,end})
      break
    }
  }
}
function caption() {
  $('lost-row').hidden = epoch.phase < 3
  $('caption').classList.toggle('selected',!!place)
  $('date').textContent = place ? epoch.title : epoch.date
  $('title').textContent = place ? place.name : epoch.title
  $('description').textContent = place ? place.note : epoch.intro
  $('actions').replaceChildren()
  if (place) {
    $('actions').append(control('text-link',icon('left')+' Back to '+epoch.title.replace('The ', 'the '), () => navigate(epoch)))
  } else {
    $('actions').append(control('action',icon('book')+'Age chronicle'+icon('arrow'), chronicle))
    if (epoch.id==='second' || epoch.id==='downfall') {
      const before = epoch.id === 'second'
      $('actions').append(control('text-link',before ? 'See the Downfall '+icon('arrow') : icon('left')+' Before the Downfall',
        () => navigate(epochs[before ? 4 : 3])))
    }
  }
  if (world.renderer && (place || (epoch.id!=='second' && epoch.id!=='downfall'))) {
    $('actions').append(control('text-link browse',icon('castle')+'3D landmarks',()=>openSearch(true)))
  }
}

function control(className, html, click) {
  const b = document.createElement('button')
  b.className = className
  b.innerHTML = html
  b.addEventListener('click',click)
  return b
}

function changeAge(next) {
  // Keep a close-up for comparisons unless the world changes shape or the site disappears.
  const keep = world.orbiting && next!==epoch && (next.map==='round')===world.sphere && placesAt(next).includes(place)
  navigate(next,keep ? place : undefined)
}

const stops = ages.map((e,i) => {
  const name = e.title.replace('The ','')
  const short = i<2 ? name.split(' ').at(-1) : name.split(' ')[0]
  const b = control('age', `<i class="node"></i><span class="name">${name}</span><span class="short">${short}</span>`, () => changeAge(e))
  b.setAttribute('aria-label',name)
  $('timeline').append(b)
  return b
})

function timeline() {
  const current = epoch.id==='downfall' ? 3 : ages.indexOf(epoch)
  stops.forEach((button,i) => {
    if (i===current) button.setAttribute('aria-current','step')
    else button.removeAttribute('aria-current')
    button.classList.toggle('past',i<current)
  })
  $('timeline').style.setProperty('--progress',(current+.5)/stops.length*100+'%')
  $('prev').disabled = epoch.phase === 0
  $('next').disabled = epoch.phase === epochs.length-1
}

function playback(state) {
  clearTimeout(timer)
  player = state
  if (state === 'playing') {
    timer = setTimeout(() => navigate(epochs[epoch.phase+1],undefined,true),7500)
  }
  const text = {playing:'Pause timeline', paused:'Resume timeline', idle:'Play through the ages'}[state]
  $('play').innerHTML = icon(state === 'playing' ? 'pause' : 'play')
  $('play').title = text
  $('play').setAttribute('aria-label',text)
}

function pause() {
  if (player === 'playing') playback('paused')
}

// The last scene stays up until the next map arrives. Say so when that takes a
// while, but not when it is quick or while the first map is being drawn.
function announce() {
  const note=$('loading'), first=!$('atlas').dataset.ready
  const show=() => {
    note.textContent = first ? 'Drawing the world…' : 'Loading the '+epoch.title.replace('The ','')+'…'
    note.hidden = false
  }
  clearTimeout(notice)
  if (note.hidden) notice = setTimeout(show,500)
  else show()
}

async function navigate(next, target, autoplay=false, pop=false) {
  if (!next) return
  const current = ++visit
  playback(autoplay && next.phase < epochs.length-1 ? 'playing' : 'idle')
  layerMenu(false)
  const changed = world.epoch!==next || loading
  epoch=next
  place=target
  if (!pop && location.hash!==slug(epoch,place)) {
    history[autoplay?'replaceState':'pushState'](null,'',slug(epoch,place))
  }
  caption()
  timeline()
  if (changed) {
    loading = true
    announce()
    $('labels').style.opacity = 0
    try {
      await world.show(epoch,place)
    } catch (error) {
      if (current !== visit) return
      clearTimeout(notice)
      playback('idle')
      console.error(error)
      $('loading').innerHTML = 'The map could not load. '
      $('loading').append(control('text-link','Retry',() => navigate(epoch,place)))
      $('loading').hidden = false
      loading = false
      return
    }
    if (current !== visit) return
    loading = false
    $('atlas').dataset.shape = world.sphere ? 'round' : 'flat'
  } else world.focus(place)
  makeLabels()
  layout(world)
  $('atlas').dataset.ready = 'true'
  clearTimeout(notice)
  $('loading').hidden = true
  $('labels').style.opacity = 1
}

$('prev').onclick = () => changeAge(epochs[epoch.phase-1])
$('next').onclick = () => changeAge(epochs[epoch.phase+1])
$('play').onclick = () => {
  if (player === 'idle') navigate(epochs[0],undefined,true)
  else playback(player === 'playing' ? 'paused' : 'playing')
}
window.addEventListener('popstate',() => {
  const state=fromHash(location.hash)
  navigate(state.epoch,state.place,false,true)
})
function layerMenu(open) {
  $('layer-menu').hidden = !open
  $('layers').setAttribute('aria-expanded',open)
}
$('layers').onclick = () => {
  pause()
  layerMenu($('layer-menu').hidden)
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#layers,#layer-menu')) layerMenu(false)
})
$('layer-menu').onchange = event => {
  const u=world.uniforms
  u.cloudiness.value = +$('clouds').checked
  world.flatRelief = !$('relief').checked
  if (world.sites) world.sites.visible = $('structures').checked
  u.graticule.value = +$('grid').checked
  u.lost.value = +$('lost').checked
  if (event.target.id==='lost') {
    makeLabels()
    if (!place && world.sphere && world.pose.zoom === 1) {
      world.focus()
      layerMenu(false)
    }
  }
  world.render()
}
function openReader(content) {
  pause()
  layerMenu(false)
  $('reader-content').innerHTML = content
  $('reader').showModal()
  $('reader').scrollTop=0
}
function chronicle() {
  openReader(`<p class="kicker">Age chronicle</p><h2 id="reader-title">${epoch.title}</h2>`+
    epoch.events.map(([year,event,id]) => {
      const p=places.find(item => item.id===id)
      return `<h3>${year}</h3><p>${event}</p><button class="text-link" data-place="${id}">${icon('place')}${p.name}${icon('arrow')}</button>`
    }).join('')+`<p class="source">${epoch.source}</p>`)
  $('reader-content').querySelectorAll('[data-place]').forEach(b => {
    b.onclick=() => {
      $('reader').close()
      navigate(epoch,placesAt(epoch).find(p => p.id===b.dataset.place))
    }
  })
}
$('about').onclick = () => openReader(`<p class="kicker">Atlas of Arda</p><h2 id="reader-title">A reader’s guide</h2>
  <p>Follow the changing geography of J. R. R. Tolkien’s world. Choose an age along the timeline or press play to begin with the Lamps.</p>
  <h3>Exploring Arda</h3>
  <p>Drag to rotate. Scroll, pinch or use + and − to zoom. On the flat world, drag to pan once you zoom in. Use the recenter button to return to the starting view.</p>
  <h3>3D landmarks</h3>
  <p>Choose a building on the map or select 3D landmarks in Search. Drag sideways to circle the site and vertically to change your viewing angle. Zoom out to explore the surrounding land. Try visiting Annúminas in the Third Age, then select the Fourth Age to see its restoration.</p>
  <p>Buildings are enlarged, interpretive miniatures. Extra terrain detail covers Beleriand, Aman, Númenor and western Middle-earth through Mordor.</p>
  <h3>Places and time</h3>
  <p>Select any name or golden marker to read about a place. Zoom in for more names. Search looks across time and can take you to a different age.</p>
  <h3>Reading the maps</h3>
  <p>Each map shows a moment in a longer story. The First Age begins while the Trees still shine. Its separate map shows the later Years of the Sun. In the Second Age, choose the Downfall to see the world become round.</p>
  <h3>Lost lands</h3>
  <p>From the Second Age on, open Layers and turn on Lost lands. Gold shading traces the former shores of Beleriand and, after the Downfall, Númenor. Select a gold name to visit that land before it sank. These outlines are approximate.</p>
  <h3>Sources and interpretation</h3>
  <p>These original relief maps follow the account in <em>The Silmarillion</em>, including the “Akallabêth”. The early geography draws on the <em>Ambarkanta</em> sketches in <em>The Shaping of Middle-earth</em>. The later maps draw on <em>The Lord of the Rings</em> and its appendices.</p>
  <p class="source">Tolkien revised his cosmology. These maps reconcile different versions for comparison. The western lands are enlarged, relief is exaggerated, and distant coasts and the New Lands are conjectural. The grid is a guide to this atlas, not a scale for measuring distances.</p>
  <h3>Keyboard</h3><p>Use / to search, arrow keys to move, + and − to zoom, Home to reset, and Escape to close.</p>`)
for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('click',e => {
  if (e.target===dialog && !dialog.matches(':hover')) dialog.close()
})

const normalize = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’' -]/g,'')
function search() {
  const query = normalize($('query').value.trim())
  const onlyModels=$('model-places').getAttribute('aria-pressed')==='true'
  const found = places.filter(p=>(!onlyModels || hasModel(p)) && normalize(p.name+' '+p.alias).includes(query))
    .sort((a,b) => a.name.localeCompare(b.name))
  const here = placesAt(epoch)
  $('results').replaceChildren()
  for (const local of [true,false]) {
    const list = found.filter(p => here.includes(p)===local)
    if (!list.length) continue
    const h=document.createElement('h3')
    h.textContent=local?'On this map':'In other ages'
    $('results').append(h)
    for (const p of list) {
      const time=local ? epoch : epochs.findLast(e => e.phase < epoch.phase && placesAt(e).includes(p)) || epochs[p.first]
      const model=world.renderer && hasModel(p)
      $('results').append(control('',icon(model?'castle':'place')+p.name+`<small>${time.title}</small>`, () => {
        $('search').close()
        if (model) world.sites.visible=$('structures').checked=true
        navigate(time,p)
      }))
    }
  }
  if (!found.length) $('results').innerHTML='<p>No places found. Try a different name.</p>'
  $('results').scrollTop=0
}
function filter(models) {
  $('all-places').setAttribute('aria-pressed',!models)
  $('model-places').setAttribute('aria-pressed',models)
  search()
}
function openSearch(models) {
  pause()
  layerMenu(false)
  $('query').value=''
  filter(models)
  $('search').showModal()
}
$('find').onclick=()=>openSearch(false)
$('all-places').onclick=()=>filter(false)
$('model-places').onclick=()=>filter(true)
$('query').oninput=search
$('query').onkeydown=e => {
  if (e.key==='Enter' || e.key==='ArrowDown') {
    e.preventDefault()
    const first=$('results').querySelector('button')
    if (e.key==='Enter') first?.click()
    else first?.focus()
  }
}
$('results').onkeydown = e => {
  if (e.key!=='ArrowDown' && e.key!=='ArrowUp') return
  e.preventDefault()
  const list = [$('query'),...$('results').querySelectorAll('button')]
  list[list.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)]?.focus()
}

$('full').hidden = !document.fullscreenEnabled
$('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
document.onfullscreenchange=() => {
  const on = !!document.fullscreenElement
  $('full').innerHTML = icon(on?'collapse':'expand')
  $('full').title = (on?'Exit':'Enter')+' fullscreen'
  $('full').setAttribute('aria-label',$('full').title)
}
$('plus').onclick = () => { pause(); world.zoom(1.42,undefined,undefined,true) }
$('minus').onclick = () => { pause(); world.zoom(1/1.42,undefined,undefined,true) }
$('reset').onclick = $('north').onclick = () => navigate(epoch)

const pointers=new Map()
const stage=$('stage')
let dragged=false
function span() {
  const [a,b]=pointers.values()
  return Math.hypot(a.x-b.x,a.y-b.y)
}
stage.onpointerdown = e => {
  if (e.button!==0 || !world.map) return
  pause()
  if (!pointers.size) dragged=false
  pointers.set(e.pointerId,e)
  e.target.setPointerCapture(e.pointerId)
  stage.classList.add('dragging')
}
stage.onpointermove = e => {
  const old = pointers.get(e.pointerId)
  if (!old) return
  const dx=e.x-old.x, dy=e.y-old.y
  if (!dragged && Math.hypot(dx,dy)<4 && pointers.size===1) return
  dragged=true
  if (pointers.size===2) {
    const prev=span()
    pointers.set(e.pointerId,e)
    const [a,b]=pointers.values()
    if (prev>0) world.zoom(span()/prev,(a.x+b.x)/2,(a.y+b.y)/2)
  } else {
    world.drag(dx,dy)
    pointers.set(e.pointerId,e)
  }
}
stage.onpointerup = stage.onpointercancel = e => {
  pointers.delete(e.pointerId)
  if (!pointers.size) stage.classList.remove('dragging')
}
stage.addEventListener('click',e => {
  if (dragged && e.detail) e.stopPropagation()
  else if (e.target===$('world')) {
    const hit=world.pick(e.clientX,e.clientY)
    if (hit && hit!==place) navigate(epoch,hit)
    else if (!hit && place && !world.orbiting) navigate(epoch)
  }
},true)
stage.addEventListener('wheel',e => {
  e.preventDefault()
  pause()
  const amount=e.deltaY*(e.deltaMode?16:1)
  world.zoom(Math.exp(-Math.max(-200,Math.min(200,amount))*(e.ctrlKey ? .008 : .002)), e.clientX,e.clientY)
},{passive:false})

document.addEventListener('keydown',e => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return
  const keys = { '/':'find', Home:'reset', '=':'plus', '+':'plus', '-':'minus' }
  if (e.key==='Escape') {
    if (!$('layer-menu').hidden) {
      layerMenu(false)
      $('layers').focus()
    } else if (place) navigate(epoch)
  } else if (keys[e.key]) {
    e.preventDefault()
    $(keys[e.key]).click()
  } else if (e.key.startsWith('Arrow') && world.map) {
    e.preventDefault()
    pause()
    if (e.target.closest('#timeline') && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      const next = stops[stops.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)]
      next?.focus()
      next?.click()
    } else world.drag(({ArrowRight:-30,ArrowLeft:30})[e.key]||0,({ArrowUp:30,ArrowDown:-30})[e.key]||0)
  }
})

navigate(epoch,place,false,true)
document.fonts.addEventListener('loadingdone', () => { if (world.map) layout(world) })
