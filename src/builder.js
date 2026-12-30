import {buildGeometry} from './structures.js'

// Runs in a worker. Raising a city takes a quarter of a second, too long to do
// on the page while someone is turning the globe.
onmessage = ({data:{id,key,age}}) => {
  const {attributes} = buildGeometry(id,age)
  const arrays = Object.fromEntries(Object.entries(attributes).map(([name,{array}]) => [name,array]))
  postMessage({id,key,arrays},Object.values(arrays).map(array => array.buffer))
}
