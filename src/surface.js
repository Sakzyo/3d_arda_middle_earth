// Both representations of Arda share the same UV atlas. The flat disk folds
// into the globe during the Downfall, with one longitude seam on the far side.
const detail = /* glsl */ `
uniform float zoom;
uniform float regional;
varying vec3 closeup;
varying vec4 shadowPosition;
varying vec3 datum;
uniform vec4 regionBounds;
uniform sampler2D fineRelief;
uniform sampler2D relief;
uniform sampler2D formerRelief;
uniform float change;
uniform float roundness;
uniform float exaggeration;
// Levelled ground around the nearest settlement: weight, height and distance
// in units of the site's radius, then the colour of its worn earth.
varying vec3 site;
varying vec4 siteTint;
`
export const vertexShader = /* glsl */ `
${detail}
uniform vec2 center;
uniform float eastEdge;
uniform mat4 lightMatrix;
uniform vec4 pads[18];
uniform vec4 padTints[18];
uniform int padCount;
// Weight of the levelled ground, with an outline that wanders like a hill foot.
float terrace(vec3 delta, vec3 up, vec4 pad) {
  float rise = dot(delta,up);
  if (abs(rise)>.1) return 0.;
  vec3 flatDelta = delta-up*rise;
  float r = length(flatDelta)/pad.w;
  vec3 q = flatDelta/pad.w*3.1+pad.xyz*90.;
  r *= 1.+.10*sin(q.x+1.7*sin(q.y))+.07*sin(2.3*q.y-1.3*q.z);
  return 1.-smoothstep(.86,1.62,r);
}
varying vec2 tex;
varying vec3 eye;
varying vec3 outward;
varying float height;
varying float radius;
const float PI = 3.14159265;
void main() {
  // Concentrate triangles at the camera target without cutting out a patch or
  // leaving seams. At world scale keep a uniform grid.
  vec2 t = uv*2.-1.;
  vec2 span = mix(center,1.-center,step(vec2(0),t));
  vec2 cell = min(span,mix(vec2(.95,.78),vec2(.48,.78),roundness)/zoom);
  vec2 focus = center + t*mix(cell,span,pow(abs(t),vec2(6.)));
  tex = mix(uv,focus,smoothstep(1.5,5.,zoom));
  vec2 ll = tex*vec2(360.,180.) - vec2(180.,90.);
  vec2 sub = (ll-regionBounds.xy)/regionBounds.zw;
  vec2 edgeUV = min(sub,1.-sub)*regionBounds.zw;
  closeup = vec3(sub,regional*smoothstep(0.,2.,min(eastEdge-ll.x,min(edgeUV.x,edgeUV.y))));
  height = mix(texture2D(formerRelief,tex).r, texture2D(relief,tex).r, change);
  height = mix(height,texture2D(fineRelief,sub).r,closeup.z);
  vec2 p = tex * 2. - 1.;
  vec2 a = p * vec2(PI,PI*.5);
  vec3 globe = vec3(sin(a.x)*cos(a.y), sin(a.y), cos(a.x)*cos(a.y));
  vec2 disc = p * sqrt(1. - .5*p.yx*p.yx);
  radius = length(disc);
  vec3 normalDir = mix(vec3(0.,0.,1.),globe,roundness);
  vec3 base = mix(vec3(disc*1.10,0.),globe,roundness);
  // Preserve the visible width as the two far shores fold behind the globe.
  base.x *= 1. + 1.2*roundness*(1.-roundness);
  float edge = dot((normalMatrix * normalDir),normalize(-(modelViewMatrix * vec4(base,1.)).xyz));
  float scale = mix(1.,smoothstep(.0,.36,edge),roundness);
  // Heights on land start at 18/255, so take that step out of the shoreline.
  float h = max(0.,height-.0706)*1.076 * exaggeration * scale;
  float closest = 1e9;
  site = vec3(0.,0.,9.);
  siteTint = vec4(0.);
  for (int i=0; i<padCount; i++) {
    vec3 delta = pads[i].xyz - base;
    float d = dot(delta,delta)/(pads[i].w*pads[i].w);
    if (d>4.) continue;
    float w = terrace(delta,normalDir,pads[i]), level = dot(delta,normalDir);
    h = mix(h,level,w);
    if (d<closest) {
      closest = d;
      site = vec3(w,level,sqrt(d));
      siteTint = padTints[i];
    }
  }
  vec3 pos = base + normalDir * h;
  datum = (modelViewMatrix * vec4(base,1.)).xyz;
  shadowPosition = lightMatrix * modelMatrix * vec4(pos,1.);
  vec4 v = modelViewMatrix * vec4(pos,1.);
  outward = normalMatrix * normalDir;
  eye = -v.xyz;
  gl_Position = projectionMatrix * v;
}`

export const fragmentShader = /* glsl */ `
${detail}
uniform sampler2D fineSurface;
uniform highp sampler2DShadow castDepth;
uniform float castStrength;
uniform sampler2D noiseTile;
uniform float focusDepth;
uniform sampler2D surface;
uniform sampler2D former;
uniform sampler2D cloudMap;
uniform sampler2D previousCoast;
uniform float lost;
uniform float cloudiness;
uniform float graticule;
uniform float era;
varying vec2 tex;
varying vec3 eye;
varying vec3 outward;
varying float height;
varying float radius;

float glow(vec2 pt, vec2 location, float spread) {
  vec2 r = (pt - location) / spread;
  return exp(-dot(r,r));
}
float grain(vec2 p) {
  vec3 p3 = fract(p.xyx*vec3(.1031,.1030,.0973));
  p3 += dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z)-.5;
}
// Layers of noise finer than the maps, read from a small repeating tile. Its
// mipmaps fade each layer to zero before it can shimmer.
float ripple(vec2 p, int layers) {
  float sum=0., size=.5;
  for (int i=0; i<layers; i++) {
    vec2 f=fract(p);
    sum += size*(texture2D(noiseTile,(floor(p)+f*f*(3.-2.*f)+.5)/256.,1.4).r-.5);
    p = mat2(1.62,1.21,-1.21,1.62)*p+7.3;
    size *= .56;
  }
  return sum;
}
// Slope of the height field per unit of texture space, blended between maps.
vec2 slopes(vec2 footprint) {
  vec2 d=max(vec2(1./4096.,1./2048.),footprint);
  vec2 g=vec2(texture2D(relief,tex+vec2(d.x,0.)).r-texture2D(relief,tex-vec2(d.x,0.)).r,
    texture2D(relief,tex+vec2(0.,d.y)).r-texture2D(relief,tex-vec2(0.,d.y)).r)/(2.*d);
  if (closeup.z>0.) {
    vec2 k=vec2(360.,180.)/regionBounds.zw;
    vec2 e=max(1./vec2(textureSize(fineRelief,0)),footprint*k);
    vec2 f=vec2(texture2D(fineRelief,closeup.xy+vec2(e.x,0.)).r-texture2D(fineRelief,closeup.xy-vec2(e.x,0.)).r,
      texture2D(fineRelief,closeup.xy+vec2(0.,e.y)).r-texture2D(fineRelief,closeup.xy-vec2(0.,e.y)).r)/(2.*e);
    g=mix(g,f*k,closeup.z);
  }
  return g;
}
// Tilt a normal by the change of height across the screen. This works on the
// disc, on the globe and on every shape between them.
vec3 tilt(vec3 n, float dx, float dy) {
  vec3 sx=dFdx(datum), sy=dFdy(datum);
  vec3 r1=cross(sy,n), r2=cross(n,sx);
  float det=dot(sx,r1);
  return normalize(abs(det)*n-sign(det)*(dx*r1+dy*r2));
}
float shade(vec3 sc) {
  if (castStrength<=0. || any(lessThan(sc,vec3(.004))) || any(greaterThan(sc,vec3(.996)))) return 1.;
  float lit=0., turn=6.283*(grain(gl_FragCoord.xy)+.5);
  vec2 texel=1.6/vec2(textureSize(castDepth,0));
  for (int i=0;i<5;i++) {
    float a=turn+float(i)*2.4, r=sqrt((float(i)+.5)/5.)*1.6;
    lit+=texture(castDepth,sc+vec3(vec2(cos(a),sin(a))*r*texel,-.0006));
  }
  return mix(1.,lit/5.,castStrength);
}
void main() {
  vec3 pos = normalize(outward);
  vec3 view = normalize(eye);
  vec3 sun = normalize(vec3(-.76,.6,.63));
  float day = dot(pos,sun);
  float front = max(0.,dot(pos,view));
  vec3 land = mix(texture2D(former,tex).rgb,texture2D(surface,tex).rgb,change);
  land = mix(land,texture2D(fineSurface,closeup.xy).rgb,closeup.z);
  vec2 ll = tex*vec2(360.,180.) - vec2(180.,90.);
  float sea = 1.-smoothstep(.01,.10,height);
  // Ocean, lakes and rivers are the only blue in the maps.
  float water = max(sea,smoothstep(.70,.52,land.r/max(land.b,.01))*smoothstep(.10,.2,land.b));
  float grit = land.g - .18;
  float cap = smoothstep(62.,76.,abs(ll.y));
  float close = smoothstep(2.,10.,zoom);
  float cloud = texture2D(cloudMap,tex).r*cloudiness*(1.-close);
  float cloudShade = texture2D(cloudMap,tex+vec2(-.001,.002)).r*cloudiness*(1.-close);
  vec3 light = mix(vec3(.20,.30,.42),vec3(1.20,1.13,1.01),smoothstep(-.46,.99,day));
  vec3 color = land*light + vec3(.0,.012,.034)*(1.-day);
  float spec = pow(max(dot(normalize(sun+view),pos),0.),26.);
  color += vec3(.66,.79,.84)*spec*sea*(1.-cap)*(.57+grit)*roundness;
  color *= 1. - .42*cloudShade;
  color = mix(color,vec3(.99,.99,1.)*light,cloud*(1.2-.50*front));
  float limb = 1.-front;
  vec3 air = mix(vec3(.055,.2,.38),vec3(.39,.74,1.),smoothstep(-.8,.6,day));
  color = mix(color,air,roundness*pow(limb,3.2)*.78);
  color += (air*pow(limb,2.8)*.38+vec3(.2,.20,.17)*pow(limb,9.0))*roundness;
  color = mix(color, land * .98 + vec3(.015,.020,.035), .68*(1.-roundness));
  vec3 sc = shadowPosition.xyz/shadowPosition.w;
  float lit = shade(sc);
  if (close>0.) {
    // Near the ground, light the relief itself with the sun that lights the
    // buildings. Work in linear light so that both respond alike.
    vec2 g = slopes(fwidth(tex)*.7);
    float dx = dot(g,dFdx(tex))*exaggeration, dy = dot(g,dFdy(tex))*exaggeration;
    float level = max(0.,height-.0706)*1.076*exaggeration;
    float w = site.x, rise = site.y-level;
    dx = dx*(1.-w)+rise*dFdx(w);
    dy = dy*(1.-w)+rise*dFdy(w);
    vec3 normal = tilt(pos,dx,dy);
    float steep = 1.-dot(normal,pos);
    vec3 albedo = pow(land,vec3(2.2));
    float bright = dot(albedo,vec3(.3,.6,.1));
    float snow = smoothstep(.42,.72,min(land.r,land.b));
    float tuft = ripple(ll*11.,4), stone = ripple(ll*vec2(19.,31.),4);
    float bare = smoothstep(.02,.16,steep)*(1.-snow);
    albedo *= 1.+(1.-snow)*mix(.95*tuft,1.35*stone,bare);
    albedo = mix(albedo,vec3(.105,.092,.078)*(1.+1.5*stone),.45*bare*smoothstep(.02,.1,bright)*(1.-water));
    // Trodden earth, paving and scree around a settlement fade into the fields.
    float shelter = 1.;
    float wear = (1.-smoothstep(.62,1.22,site.z+.62*tuft+.3*stone))*siteTint.a;
    albedo = mix(albedo,siteTint.rgb*(1.+.9*stone+.5*tuft),wear*(1.-water));
    shelter = 1.-.22*(1.-smoothstep(.55,1.05,site.z))*siteTint.a;
    // Take the slope of the fine relief from the noise itself. Differences
    // between neighbouring pixels would show up as a stair-step pattern.
    const float e = .012;
    vec2 spot = ll*vec2(13.,17.);
    float here = ripple(spot,2);
    vec2 rough = vec2(ripple(spot+vec2(13.*e,0.),2),ripple(spot+vec2(0.,17.*e),2))-here;
    rough *= mix(.00010,.00036,bare)*(1.-water)*(1.-.75*snow)/e*vec2(360.,180.);
    normal = tilt(pos,dx+dot(rough,dFdx(tex)),dy+dot(rough,dFdy(tex)));
    vec3 key = normalize(vec3(-1.04,.93,.72));
    float direct = max(0.,dot(normal,key))*lit;
    float open = .62+.38*dot(normal,pos);
    vec3 sky = mix(vec3(.40,.38,.34),vec3(.50,.58,.72),.5+.5*normal.y)*open*open*shelter;
    vec3 near = albedo*(vec3(1.16,1.04,.86)*direct*1.22+sky);
    if (water>0.) {
      vec2 swell = vec2(ripple(ll*23.,2),ripple(ll.yx*23.+4.,2));
      vec3 face = normalize(pos+.09*vec3(swell,0.));
      float fresnel = .03+.97*pow(1.-max(0.,dot(face,view)),5.);
      vec3 deep = pow(land,vec3(2.2))*(.55+.75*max(0.,dot(pos,key))*lit);
      vec3 wet = mix(deep,vec3(.36,.48,.60),fresnel*.85);
      wet += vec3(1.,.90,.72)*pow(max(0.,dot(normalize(key+view),face)),240.)*.5*lit;
      near = mix(near,wet,water);
    }
    // Air scatters blue light over distance and settles in the valleys.
    float depth = max(0.,eye.z-focusDepth);
    float haze = 1.-exp(-depth*mix(2.2,7.5,smoothstep(8.,40.,zoom)));
    near = mix(near,vec3(.40,.52,.66),haze*.72);
    near = pow(near,vec3(1./2.2));
    color = mix(color,near,close);
  }
  if (era < .5) {
    float north = glow(ll,vec2(0.,32.),18.);
    float south = glow(ll,vec2(0.,-32.),18.);
    color *= vec3(.72,.74,.81)+mix(.55,.11,close)*(north+south);
    color += (vec3(.42,.60,.96)*north+vec3(1.,.59,.17)*south)*(1.-.77*close);
  } else if (era < 1.5) {
    float west = glow(ll,vec2(-125.,16.),38.);
    color = mix(color*vec3(.50,.64,.81),color*mix(vec3(1.26,1.12,.85),vec3(1.08,1.02,.92),close),west);
    color += vec3(.55,.45,.18)*glow(ll,vec2(-125.,16.),13.)*(1.-.9*close);
  } else if (era < 2.5) {
    color += vec3(.94,.24,.02)*glow(ll,vec2(-52.,52.),3.)*mix(1.,.16,close);
  } else if (era < 5.5) {
    color += vec3(.88,.21,.025)*(glow(ll,vec2(17.,10.),mix(1.26,.17,close))+.24*(1.-.75*close)*glow(ll,vec2(17.,10.),4.9));
  } else {
    color += vec3(.07,.14,.02)*glow(ll,vec2(14.,6.),6.);
    color += vec3(.0,.10,.02)*glow(ll,vec2(11.,31.),8.);
  }
  if (lost > .5 && era > 2.5 && (era > 3.5 || ll.y > 20.)) {
    float fade = (1.-smoothstep(53.,64.,ll.y))*smoothstep(-83.,-72.,ll.x)*(1.-smoothstep(-28.,-16.,ll.x));
    if (ll.y < 20.) fade = 1.;
    float previous = texture2D(previousCoast,tex).r;
    float edge = 1.-smoothstep(.05,.47,abs(previous-.5));
    float hatch = .5+.5*cos((gl_FragCoord.x-gl_FragCoord.y)*.84);
    color = mix(color,vec3(1.,.77,.38),fade*sea*min(1.,edge*.85+previous*(.21+.11*hatch)));
  }
  // Optional coordinate grid. Antialias in screen pixels at every zoom.
  if (graticule > .5) {
    vec2 g = ll/15.;
    vec2 line = abs(fract(g-.5)-.5)/max(fwidth(g),vec2(.0001));
    color = mix(color,vec3(.95,.86,.69),.3*(1.-smoothstep(.1,.95,min(line.x,line.y))));
  }
  if(roundness < .01) {
    color *= 1. - smoothstep(.86,1.,radius)*.51;
    color = mix(color,vec3(.94,.77,.48),smoothstep(.994,.999,radius));
  }
  color *= mix(vec3(1.),vec3(.49,.56,.66),(1.-close)*(1.-lit));
  gl_FragColor = vec4(color,1.);
}`
