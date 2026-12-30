import * as THREE from 'three'

// Bake a short-range approximation of ambient occlusion once per close-up.
// Project the roofs and terrain onto a height grid, then darken vertices
// sheltered by nearby geometry. No extra render pass is needed while orbiting.
// A finer grain means smaller gaps, so it needs a finer grid.
// The floor is the lowest open ground; anything beneath it counts as sheltered.
export function shadeRecesses(geometry,fine,floor) {
  const {position,normal,color}=geometry.attributes
  const p=position.array, n=normal.array, rgb=color.array
  const size=1024, scale=88*fine, centre=size/2
  const top=new Float32Array(size*size).fill(floor)
  for (let i=0;i<p.length;i+=9) {
    const x=p[i]*scale+centre, z=p[i+2]*scale+centre
    const ax=(p[i+3]-p[i])*scale, az=(p[i+5]-p[i+2])*scale
    const bx=(p[i+6]-p[i])*scale, bz=(p[i+8]-p[i+2])*scale
    const det=ax*bz-az*bx
    if (Math.abs(det)<.01) continue
    const minX=Math.max(0,Math.ceil(x+Math.min(0,ax,bx))), maxX=Math.min(size-1,Math.floor(x+Math.max(0,ax,bx)))
    const minZ=Math.max(0,Math.ceil(z+Math.min(0,az,bz))), maxZ=Math.min(size-1,Math.floor(z+Math.max(0,az,bz)))
    for (let row=minZ;row<=maxZ;row++) for (let col=minX;col<=maxX;col++) {
      const a=((col-x)*bz-(row-z)*bx)/det
      const b=((row-z)*ax-(col-x)*az)/det
      if (a<0 || b<0 || a+b>1) continue
      const j=row*size+col
      top[j]=Math.max(top[j],p[i+1]*(1-a-b)+a*p[i+4]+b*p[i+7])
    }
  }
  const ring=[3,2+2*size,3*size,-2+2*size,-3,-2-2*size,-3*size,2-2*size]
  for (let i=0;i<p.length;i+=3) {
    const x=Math.round(centre+scale*p[i]+n[i]*2)
    const z=Math.round(centre+scale*p[i+2]+n[i+2]*2)
    // Outlying rock lies beyond the grid and stays in the open.
    if (x<10 || z<10 || x>size-11 || z>size-11) continue
    const j=z*size+x, y=p[i+1]+.018/fine
    let blocked=0
    for (const step of ring) {
      blocked+=Math.min(1,Math.max(0,(top[j+step]-y)*21*fine))
      blocked+=.46*Math.min(1,Math.max(0,(top[j+3*step]-y)*8*fine))
    }
    const light=1-.048*blocked
    rgb[i]*=light
    rgb[i+1]*=light
    rgb[i+2]*=.88*light+.12
  }
}

// All detail uses the miniature's coordinates, so the grain stays in place
// through camera motion. The same program shades the entire merged building.
const air = {focusDepth:{value:0},haze:{value:0},eraTint:{value:new THREE.Color(1,1,1)},eraGlow:{value:new THREE.Vector3()}}
const glow=(lon,lat,x,y,spread)=>Math.exp(-(((lon-x)/spread)**2)-((lat-y)/spread)**2)
export function setAtmosphere(depth,zoom,near,phase,lon,lat) {
  // Before the first sunrise, lands far from the Lamps and the Trees lie in starlight.
  // The light is the same as in the map's own shader. Its tint is given in display
  // values there and in linear light here.
  const tint=(...rgb)=>air.eraTint.value.setRGB(...rgb.map(k=>k**2.2)), add=air.eraGlow.value
  if (phase===0) {
    const north=glow(lon,lat,0,32,18), south=glow(lon,lat,0,-32,18), both=.11*(north+south)
    tint(.72+both,.74+both,.81+both)
    add.set(.42*north+south,.60*north+.59*south,.96*north+.17*south).multiplyScalar(.23)
  } else if (phase===1) {
    const west=glow(lon,lat,-125,16,38), mix=THREE.MathUtils.lerp
    tint(mix(.5,1.08,west),mix(.64,1.02,west),mix(.81,.92,west))
    add.set(.055,.045,.018).multiplyScalar(glow(lon,lat,-125,16,13))
  } else {
    tint(1,1,1)
    add.set(0,0,0)
  }
  air.focusDepth.value=depth
  air.haze.value=near*THREE.MathUtils.lerp(2.2,7.5,THREE.MathUtils.smoothstep(zoom,8,40))
}
// Each site keeps its own copy of the material, with the colour of the ground
// that it stands on. All copies share a single compiled program.
export function architecture(ground) {
  const own={
    soil:{value:new THREE.Color(ground.color)}, field:{value:new THREE.Color(ground.color)},
    wear:{value:ground.wear}, grain:{value:ground.grain},
  }
  const material=new THREE.MeshPhongMaterial({vertexColors:true,shininess:18})
  material.userData.field=own.field.value
  material.onBeforeCompile=shader=>weather(shader,own)
  material.customProgramCacheKey=()=>'architecture'
  return material
}
function weather(shader,own) {
  Object.assign(shader.uniforms,air,own)
  const local = /* glsl */ `
    varying vec3 localPoint;
    varying vec3 localNormal;
    varying float surfaceType;
    varying vec3 mapped;
  `
  shader.vertexShader=local+'attribute float finish;\nattribute vec3 meadow;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    localPoint=position;
    localNormal=normal;
    surfaceType=finish;
    mapped=meadow;
  `)
  shader.fragmentShader=local+/* glsl */ `
    uniform float focusDepth, haze, wear, grain;
    uniform vec3 soil, eraTint, eraGlow, field;
    float fleck(vec3 p) {
      p=fract(p*vec3(.1031,.11369,.13787));
      p+=dot(p,p.yzx+19.19);
      return fract((p.x+p.y)*p.z)-.5;
    }
    float patina(vec3 p) {
      vec3 f=fract(p);
      f=f*f*(3.-2.*f);
      vec3 i=floor(p);
      vec3 x=vec3(1,0,0),y=x.zxy,z=x.yzx;
      return mix(mix(mix(fleck(i),fleck(i+x),f.x),mix(fleck(i+y),fleck(i+x+y),f.x),f.y),
                 mix(mix(fleck(i+z),fleck(i+x+z),f.x),mix(fleck(i+y+z),fleck(i+1.),f.x),f.y),f.z);
    }
    // Soft mortar joints fade to the average wall colour below a pixel.
    float blocks(vec2 uv, bool slate) {
      vec2 fw=fwidth(uv);
      uv.x+=floor(uv.y)*.5;
      vec2 seam=abs(fract(uv+.5)-.5);
      float mask=1.-smoothstep(.21,.77,max(fw.x,fw.y));
      vec2 joints=smoothstep(-.38*fw,.045+fw*.52,seam);
      float shade=fleck(vec3(floor(uv),1.));
      float edge=slate ? (.82+.28*fract(uv.y)) : 1.;
      return mix(1.,edge*(1.+.29*shade)*(.67+.33*joints.x*joints.y),mask);
    }
  `+shader.fragmentShader.replace('#include <lights_phong_fragment>', /* glsl */ `
    // Stones, tiles and leaves shrink with the scale of the model.
    vec3 p=localPoint*grain;
    float pixel=length(fwidth(p));
    vec3 n=normalize(localNormal);
    vec2 flatUV=abs(n.z)>abs(n.x) ? p.xy : p.zy;
    float shine=.006;
    int kind=int(surfaceType+.5);
    float variation=1.;
    if(kind<8) variation=.98+.12*fleck(floor(p*380.))*(1.-smoothstep(.4,1.2,pixel*380.))+.23*patina(p*36.);
    if(kind==1) {
      vec2 wall=abs(n.y)>.86 ? p.xz : flatUV;
      variation*=blocks(wall*vec2(20.,43.),false)*(.93+.21*patina(p*9.));
    } else if(kind==2) {
      variation*=blocks(flatUV*vec2(41.,63.),true);
      shine=.046;
    } else if(kind==3) {
      shine=.3;
      variation*=1.04;
    } else if(kind==4) {
      totalEmissiveRadiance+=diffuseColor.rgb*1.44;
      shine=.14;
    } else if(kind==5) {
      variation+=.27*patina(p*vec3(165.,9.,165.))+.12*patina(p*vec3(35.,3.,35.));
    } else if(kind==6) {
      variation*=.92+.5*patina(p*vec3(14.,31.,14.))+.42*patina(p*6.)+.4*patina(p*70.);
    } else if(kind==7) {
      // Leaves: clumps of light and shade instead of a smooth ball.
      float clump=patina(p*58.)+.7*patina(p*127.);
      variation*=.86+1.15*clump+.5*patina(p*17.);
      vec3 bend=vec3(patina(p*74.),patina(p*74.+9.),patina(p*74.+23.));
      normal=normalize(normal+1.5*bend);
      shine=.002;
    } else if(kind==8) {
      // Living ground. Turf takes the colour of the surrounding map and bare
      // rock shows on the steep faces, by the same rule as the terrain itself.
      float fine=1.-smoothstep(.3,1.1,pixel*24.);
      float tuft=patina(p*3.1)+.6*patina(p*9.7)+.6*fine*patina(p*24.);
      float light=diffuseColor.r;
      // Only work out the grain of the rock where some of it shows.
      float rocky=smoothstep(.17,.40,1.-n.y+.20*tuft+.34*diffuseColor.g);
      float crack=0.;
      if(rocky>0. || light>1.2) crack=.8*patina(p*vec3(5.,1.6,5.))+.7*patina(p*vec3(13.,5.,13.))+.7*fine*patina(p*vec3(27.,14.,27.));
      vec3 turf=mix(field,pow(mapped,vec3(2.2)),smoothstep(.05,.15,mapped.g))*(1.16+.62*tuft);
      turf=mix(turf,soil*(1.+.9*tuft),clamp(diffuseColor.b,0.,1.));
      vec3 cliff=vec3(.178,.160,.152)*(1.+.95*crack);
      // Values above one mark snow, which slides off the steepest rock.
      float snow=smoothstep(1.35,1.75,light+.3*tuft)*(1.-.8*smoothstep(.42,.62,1.-n.y+.12*crack)*(1.-smoothstep(1.85,2.5,light)));
      diffuseColor.rgb=mix(min(light,1.25)*mix(turf,cliff,rocky),vec3(.80,.83,.87),snow);
      if(rocky>0.) normal=normalize(normal+rocky*.55*vec3(patina(p*13.),patina(p*13.+9.),patina(p*13.+23.)));
      variation=1.;
    } else if(kind==9) {
      // Running water: dark and glossy, with the sky in its ripples.
      vec3 swell=vec3(patina(p*29.),patina(p*29.+7.),patina(p*29.+19.));
      normal=normalize(normal+.28*swell);
      float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),4.);
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.7*swell.x),vec3(.36,.48,.58),.07+.55*rim);
      variation=1.;
      shine=.22;
    } else if(kind==10) {
      // Falling water breaks into threads of foam.
      variation=.72+.75*patina(p*vec3(47.,2.3,47.))+.5*patina(p*vec3(19.,5.,19.));
      totalEmissiveRadiance+=diffuseColor.rgb*.16;
    } else if(kind==11) {
      // Thatch: straw combed down the slope in overlapping courses.
      float course=fract(p.y*5.5+.25*patina(p*7.));
      variation=.84+.24*course+.5*patina(p*vec3(31.,6.,31.))+.3*patina(p*5.);
    } else if(kind==12) {
      // Black stone or iron, without a joint, with a cold gleam along its edges.
      variation=.86+.42*patina(p*vec3(6.,1.1,6.))+.26*patina(p*vec3(29.,5.,29.));
      normal=normalize(normal+.10*vec3(patina(p*17.),patina(p*17.+9.),patina(p*17.+23.)));
      diffuseColor.rgb+=vec3(.040,.047,.060)*pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.5);
      shine=.11;
    }
    if(kind!=4 && (kind<7 || kind==11)) {
      // Rain streaks down the walls, moss on ledges and soil along the footings.
      float streak=patina(vec3(p.x*41.,p.y*5.,p.z*41.));
      variation*=1.-.26*max(0.,streak+.12)*(1.-abs(n.y));
      float moss=smoothstep(.02,.3,patina(p*21.)+.35*patina(p*63.))*(.25+.75*max(0.,n.y));
      diffuseColor.rgb=mix(diffuseColor.rgb,soil*.8,.24*moss*wear);
      float base=1.-smoothstep(.0,.085,p.y+.05*patina(p*27.));
      diffuseColor.rgb=mix(diffuseColor.rgb,soil*.72,.72*base);
    }
    diffuseColor.rgb*=variation;
    #include <lights_phong_fragment>
    material.specularColor=vec3(shine);
  `).replace('#include <opaque_fragment>', /* glsl */ `
    float veil=1.-exp(-max(0.,vViewPosition.z-focusDepth)*haze);
    outgoingLight=mix(outgoingLight,vec3(.40,.52,.66),veil*.72);
    // Lit windows and forges keep their own colour.
    outgoingLight*=mix(eraTint,vec3(1.),min(1.,dot(totalEmissiveRadiance,vec3(1.))));
    if(eraGlow.r+eraGlow.b>.001) outgoingLight=pow(pow(max(outgoingLight,vec3(0.)),vec3(1./2.2))+eraGlow,vec3(2.2));
    #include <opaque_fragment>
  `)
}
