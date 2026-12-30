// Fluvial erosion for the relief bake. Rain falls evenly on the land, drains
// downhill and cuts valleys in proportion to the flow (the stream power law).
// The implicit update stays stable with large steps, so a few passes are enough
// to turn smooth noise into branching valleys with sharp divides between them.
const levels=65536

// Visit cells from the sea upwards. Hollows are filled so that all rain drains.
function drainage(h,open,width,height,work) {
  const {filled,order,receiver,next,head,tail,seen}=work
  const count=width*height
  head.fill(-1); seen.fill(0)
  const bucket=v=>Math.max(0,Math.min(levels-1,Math.floor(v*(levels-1))))
  const push=(i,b)=>{ next[i]=-1; if(head[b]<0) head[b]=i; else next[tail[b]]=i; tail[b]=i; seen[i]=1 }
  for(let i=0;i<count;i++) {
    const x=i%width, y=(i-x)/width
    if(open[i] || x===0 || y===0 || x===width-1 || y===height-1) { filled[i]=h[i]; receiver[i]=i; push(i,bucket(h[i])) }
  }
  const step=[-1,1,-width,width,-width-1,-width+1,width-1,width+1]
  let n=0
  for(let b=0;b<levels;b++) while(head[b]>=0) {
    const i=head[b]; head[b]=next[i]
    order[n++]=i
    const x=i%width, y=(i-x)/width
    if(x===0 || y===0 || x===width-1 || y===height-1) {
      // Interior neighbours of the frame still need a way out.
      for(let k=0;k<4;k++) {
        const j=i+step[k], u=x+(k===0?-1:k===1?1:0), v=y+(k===2?-1:k===3?1:0)
        if(u<0||v<0||u>=width||v>=height||seen[j]) continue
        filled[j]=Math.max(h[j],filled[i]+1e-6); receiver[j]=i; push(j,Math.max(b,bucket(filled[j])))
      }
      continue
    }
    for(let k=0;k<8;k++) {
      const j=i+step[k]
      if(seen[j]) continue
      filled[j]=Math.max(h[j],filled[i]+1e-6)
      receiver[j]=i
      push(j,Math.max(b,bucket(filled[j])))
    }
  }
  // Prefer the steepest way down wherever the flood allows it.
  for(let k=0;k<n;k++) {
    const i=order[k], x=i%width, y=(i-x)/width
    if(receiver[i]===i || x===0||y===0||x===width-1||y===height-1) continue
    let best=0
    for(let d=0;d<8;d++) {
      const j=i+step[d], s=(filled[i]-filled[j])*(d<4?1:.7071)
      if(s>best && bucket(filled[j])<bucket(filled[i])) { best=s; receiver[i]=j }
    }
  }
  return n
}

export function erode(h,{open,strength,width,height,passes=24,rate=.01,exponent=.45,creep=.12,uplift=.5}) {
  const count=width*height, start=Float32Array.from(h)
  const work={filled:new Float32Array(count),order:new Int32Array(count),receiver:new Int32Array(count),
    next:new Int32Array(count),head:new Int32Array(levels),tail:new Int32Array(levels),seen:new Uint8Array(count)}
  const area=new Float32Array(count), smooth=new Float32Array(count)
  for(let pass=0;pass<passes;pass++) {
    const n=drainage(h,open,width,height,work)
    area.fill(1)
    for(let k=n-1;k>=0;k--) { const i=work.order[k], r=work.receiver[i]; if(r!==i) area[r]+=area[i] }
    for(let k=0;k<n;k++) {
      const i=work.order[k], r=work.receiver[i]
      if(r===i || open[i]) continue
      const base=h[r]
      if(h[i]<=base) continue
      const f=rate*strength[i]*area[i]**exponent
      h[i]=(h[i]+f*base)/(1+f)+uplift/passes*strength[i]*Math.max(0,start[i]-h[i])*.5
    }
    // Soil creep rounds the hillsides without blurring the valley floors.
    smooth.set(h)
    for(let y=1;y<height-1;y++) for(let x=1;x<width-1;x++) {
      const i=y*width+x
      if(open[i]) continue
      let sum=0, m=0
      for(const j of [i-1,i+1,i-width,i+width]) if(!open[j]) { sum+=smooth[j]; m++ }
      if(m) h[i]+=creep*strength[i]*(sum/m-smooth[i])
    }
  }
  drainage(h,open,width,height,work)
  return {flow:area,receiver:work.receiver}
}
