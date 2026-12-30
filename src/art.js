const strokes = {
  castle: '<path d="M3 21V7h3v3h3V3h6v7h3V7h3v14H3Zm7 0v-4a2 2 0 0 1 4 0v4M12 7v3M6 14v1m12-1v1"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
  layers: '<path d="m12 2 10 5.4-10 5.5L2 7.4zM2 12l10 5.4L22 12M2 16.6 12 22l10-5.4"/>',
  info: '<path d="M10 10h2v8m-2 0h4"/><circle fill="currentColor" cx="12" cy="5.5" r="1" />',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  arrow: '<path d="M2 12h19m-7-6 7 6-7 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  target: '<circle cx="12" cy="12" r="7.2"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  collapse: '<path d="M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4"/>',
  drag: '<path d="M7.8 14.5V4.3a1.65 1.65 0 0 1 3.3 0V11m0-3.3a1.65 1.65 0 0 1 3.3 0v3.7m0-2.6a1.65 1.65 0 0 1 3.3 0V12m0-2.2a1.65 1.65 0 0 1 3.3 0V15c0 4.2-2.7 7-6.2 7h-2.6c-2.3 0-3.7-1-5-2.7L3 13.6C1.3 11 4.2 9.5 5.8 11.5z"/>',
  mouse: '<rect x="5.5" y="2" width="13" height="20" rx="6.5"/><path d="M12 6v4"/>',
  play: '<path d="M6 4.7Q6 3 7.5 4l12 7q1.4 1 0 2l-12 7Q6 21 6 19.3Z" stroke="none" fill="currentColor"/>',
  pause: '<path d="M5 4h5v16H5zm9 0h5v16h-5z" stroke="none" fill="currentColor"/>',
  book: '<path d="M12 6C9 4 6 3.5 2 4v15c4-.6 7 0 10 1.5C15 19 18 18.4 22 19V4c-4-.5-7 0-10 2v14.5"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  place: '<path d="M12 22s7-7.3 7-13a7 7 0 1 0-14 0c0 5.7 7 13 7 13Z"/><circle cx="12" cy="9" r="2.6"/>',
}

export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55">${strokes[name]}</svg>`
const star = '<path d="M0-10 1.9-2 6-6 2-1.9 10 0 2 1.9 6 6 1.9 2 0 10-1.9 2-6 6-2 1.9-10 0-2-1.9-6-6-1.9-2Z" fill="currentColor"/>'

export function decorate() {
  document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon))
  document.querySelector('.flourish').innerHTML = `<svg viewBox="0 -10 190 20"><g fill="currentColor">
    <path d="M0 0 4-2 8 0 4 2ZM9 0l70-.67 6 .67-6 .67ZM107 0l6-.67L183 0l-70 .67ZM184 0l3-2 3 2-3 2Z"/>
    <g transform="translate(96 0)">${star}</g>
    </g></svg>`
  let dial = '<circle r="476" stroke-opacity=".42"/><circle r="497" stroke-opacity=".19"/>'
  for (let i=0;i<240;i++) {
    const len = i%10 === 0 ? 13 : i%5 === 0 ? 8 : 4
    dial += `<path transform="rotate(${i*1.5})" d="M0 -480v-${len}" stroke-opacity="${i%5===0?.65:.38}"/>`
  }
  for (let i=0;i<8;i++) {
    dial += `<g transform="rotate(${i*45}) translate(0 -487)"><path fill="#0c1721" d="M0-12 7 0 0 12-7 0Z"/>
    <path d="M0-6 3 0 0 6-3 0Z" fill="currentColor"/></g>`
  }
  document.querySelector('#dial').innerHTML = dial
  let compass = '<circle r="31"/><circle r="28" stroke-opacity=".5"/>'
  for (let i=0; i<36; i++) compass += `<path transform="rotate(${i*10})" d="M0 -31v${i%3===0?6:3}"/>`
  for (let i=1; i<=8; i++) {
    const length = i%2 ? 25 : 39
    compass += `<g transform="rotate(${45*i})"><path fill="#07111a" d="M0 -${length} -5 0 5 0Z"/>
      <path fill="currentColor" d="M0 -${length} -5 0H0Z"/></g>`
  }
  document.querySelector('#north').innerHTML = `<svg viewBox="-42 -56 84 98" aria-hidden="true">
    <text y="-43" text-anchor="middle" fill="currentColor" font-size="13">N</text>
    <g stroke="currentColor" stroke-width=".8" fill="none">${compass}<circle r="5.2" fill="#07111a"/>
    <circle r="2.3" fill="currentColor"/></g></svg>`
}
