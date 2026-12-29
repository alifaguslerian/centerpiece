// Ready-made pieces of something happening: liquid, cold, heat, petals, shavings, dust, sparks. references/drawing-effects.md shows each one.
// Every effect is one call: effect(stage, { at, …size, color, seed, … }). Positions and sizes are page pixels, `seed` gives another
// arrangement, and anything stage.solid understands (light, sun, sky, ground, eye) can be passed along, so the effect shares the object's light.
import { random, noise, fbm, radial } from './canvas.js';

const n3 = (k) => (k < 0 ? `(${k.toFixed(3)})` : k.toFixed(3)), v3 = (a) => `vec3(${a.map(n3).join(',')})`;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), ink = (hex, a) => `rgba(${rgb(hex).join(',')},${a.toFixed(3)})`;
const TURN = 'float turn_(float a){return a-6.28318*floor(a/6.28318+.5);}';
const STUDIO = 'vec3 _studio(vec3 d,vec3 l);float lamp_(vec3 n,vec3 v){return smoothstep(1.2,1.9,dot(_studio(reflect(-v,n),normalize(u_light)),vec3(.33)));}';
const WET = { light: [-0.55, 0.8, 0.7], sun: [1.55, 1.45, 1.3], sky: [0.78, 0.9, 0.94], ground: [0.55, 0.45, 0.45] };
const SOFT = { light: [-0.55, 0.8, 0.7], sun: [1.7, 1.55, 1.4], sky: [0.9, 0.86, 0.9], ground: [0.7, 0.5, 0.5] };

// ---------------------------------------------------------------- liquid

/** A sheet of liquid thrown out of an open vessel. `at` is the middle of the rim, `radius` the inside of the rim, `lean` -1 (left) to 1 (right).
 *  Draw the vessel first, with the same `eye`: what the front wall hides stays hidden. */
export function splash(stage, { at, radius, color = '#2a6fd6', height = 2, lean = -0.8, seed = 1, eye = [0, 0.26, 1], surface = true, ...light }) {
  const r = random(seed), H = height / 2, j = (v, by) => v * (1 + (r() - 0.5) * by), m = Math.abs(lean);
  const waves = [[2.80, 0.86, 0.62], [5.95, 0.60, 0.56], [4.40, 0.50, 0.70], [1.40, 0.13, 0.80]].map(([a, h, w]) => [a + (r() - 0.5) * 0.24, j(h, 0.24) * H, j(w, 0.2)]);
  const fingers = [[2.30, 0.74, 0.17], [2.62, 1.20, 0.20], [2.90, 1.02, 0.15], [3.22, 1.10, 0.17], [3.62, 0.70, 0.15], [4.16, 0.82, 0.17], [4.62, 0.64, 0.14], [5.20, 0.62, 0.14], [5.62, 0.94, 0.17], [5.98, 0.78, 0.13], [6.26, 0.88, 0.15], [0.42, 0.50, 0.14], [1.02, 0.27, 0.13], [1.72, 0.24, 0.12]]
    .map(([a, h, w]) => [a + (r() - 0.5) * 0.26, j(h, 0.42) * H, j(w, 0.3), (r() - 0.5) * 0.30, 0.028 + r() * 0.022]);
  const out = (a) => 0.44 + m * (0.32 * Math.cos(a - 2.8) + 0.24 * Math.cos(2 * a + 0.2)), R = (a, y) => 0.60 + out(a) * Math.max(0, y) ** 1.45;
  const drops = fingers.flatMap(([a, h, , tw], k) => Array.from({ length: h > 0.8 * H ? 1 + (k % 3) : k % 2 }, (_, i) => { const q = h * (1.13 + i * 0.13 + r() * 0.06), b = a + tw * q + (r() - 0.5) * 0.16, d = R(a, q); return [[Math.cos(b) * d, q, Math.sin(b) * d], (0.046 - i * 0.010) * (0.6 + r() * 0.75), 0.75 + r() * 0.3]; }))
    .concat(Array.from({ length: 18 }, () => { const a = r() * 6.283, y = (0.25 + r() * 0.95) * H, d = R(a, y) * (0.7 + r() * 0.5); return [[Math.cos(a) * d, y, Math.sin(a) * d], 0.007 + r() ** 2 * 0.020, 1]; }));
  const shape = /* glsl */ `${TURN}
vec2 shape(vec3 p){p.x*=u_side;float r=length(p.xz),an=atan(p.z,p.x),y=p.y,d,e,l=9.,up=max(y,0.);
  float R=.60+(.44+u_much*(.32*cos(an-2.8)+.24*cos(2.*an+.2)))*pow(up,1.45)+(.032*sin(an*4.+y*5.+1.)+.014*sin(an*9.-y*8.))*smoothstep(.0,.4,y);
  ${waves.map(([a, h, w]) => `{float t=clamp(y/${n3(h)},0.,1.),k=abs(turn_(an-${n3(a)}))*r-${n3(w)}*sqrt(max(1.-t*t,0.));e=max(k*.8,y-${n3(h)});l=smin(l,e,.16);}`).join('\n  ')}
  ${fingers.map(([a, h, w, tw, tip]) => `{float t=clamp(y/${n3(h)},0.,1.),g=turn_(an-${n3(a)}-${n3(tw)}*y*y)*r,k=abs(g)-(${n3(w)}*pow(1.-t,1.5)+${n3(tip)}*(.50+.12*sin(t*9.)));e=length(vec2(max(k,0.),max(y-${n3(h)},0.)))+min(k,0.);l=smin(l,e,.13);l=smin(l,length(vec2(g,y-${n3(h)}))-${n3(tip)}*1.15,.05);}`).join('\n  ')}
  float rim=smoothstep(-.11,-.01,l),th=.013+.024*rim;                                    // surface tension: the torn edge is thicker than the sheet
  d=length(vec2(max(l+th,0.),r-R))-th;d=max(d,-.03-y);
  if(u_surface>.5){float body=smax(r-.585,max(y+.07+.030*sin(p.x*7.+1.)*cos(p.z*6.),-.30-y),.03);d=smin(d,body,.10);}
  ${drops.map(([c, s, q]) => `d=min(d,length((p-${v3(c)})*vec3(1.,${n3(q)},1.))-${n3(s)});`).join('')}
  return vec2(d,1.+.9*rim*step(.05,y));}
float relief(float id,vec3 p){float a=atan(p.z,p.x);return p.y<.03?.0:.0045*sin(a*31.+4.*noise3(p*3.)+p.y*3.)*smoothstep(.03,.3,p.y);}`;
  const material = /* glsl */ `Mat material(float id,vec3 p,vec3 n){float rim=fract(id);if(p.y<-.04)return Mat(u_color*.62,.9,.8,0.,.2);
  return Mat(mix(u_color*.93,mix(u_color,vec3(1.),.20),.75*smoothstep(.1,1.2,p.y)*(1.-.5*rim)),.97,1.,0.,.34);}`;
  // Wet things show the lamp itself, small and hard. A thin sheet also glows at its edge. Below the rim, only what can be seen through the opening.
  const finish = /* glsl */ `${STUDIO}
vec4 finish(vec3 c,vec3 p,vec3 n,float t){vec3 v=normalize(u_eye);if(p.y<.0&&length((p-v*(p.y/v.y)).xz)>.60)return vec4(0);
  float rim=pow(1.-max(dot(n,v),0.),3.);c+=vec3(1.,.95,.93)*.85*lamp_(n,v)+mix(u_color,vec3(1.),.30)*.24*rim;return vec4(c,1.);}`;
  return stage.solid({ ...WET, ...light, shape, material, finish, uniforms: { color, side: lean > 0 ? -1 : 1, much: m, surface: surface ? 1 : 0 }, at, unit: radius / 0.60, eye, distance: 9, reach: 2.6, step: 0.5, steps: 300 });
}

/** Liquid that has run down the outside of a round vessel. `at` is the middle of the rim, `radius` its outside, `taper` how much narrower the vessel
 *  gets per radius of depth. `drips`: [x from -1 to 1, length, width] in parts of the radius. `clear` 0 is paint, 1 is water. */
export function runs(stage, { at, radius, color = '#2a6fd6', drips = [[-0.45, 1.1, 0.07], [-0.12, 0.45, 0.05], [0.22, 0.8, 0.06], [0.44, 0.3, 0.045]], taper = 0, clear = 0.45, seed = 1, eye = [0, 0.26, 1], shadow = true, ...light }) {
  const list = drips.map(([x, len, w]) => [Math.acos(Math.max(-0.96, Math.min(0.96, x))), len, w]), as = list.map((d) => d[0]), lo = Math.min(...as) - 0.16, hi = Math.max(...as) + 0.16, long = Math.max(...drips.map((d) => d[1]));
  const shape = /* glsl */ `${TURN}
vec2 shape(vec3 p){float r=length(p.xz),an=atan(p.z,p.x),y=p.y,e,l=9.,head=0.;
  ${list.map(([a, len, w], k) => `{float yy=clamp(-y/${n3(len)},0.,1.),g=turn_(an-${n3(a)}-.030*sin(y*4.+u_seed+${k}.7))*r;e=max(abs(g)-${n3(w)}*(.34+.90*pow(1.-yy,7.)+.09*sin(yy*7.+${k}.+u_seed)),max(-y-${n3(len)},y));l=smin(l,e,.07);float h=length(vec2(g,(y+${n3(len)})*.72))-${n3(w)}*.92;l=smin(l,h,.05);head=max(head,smoothstep(${n3(w)}*1.6,.0,h+${n3(w)}*.6));}`).join('\n  ')}
  float mid=${n3((lo + hi) / 2)},spill=max(abs(turn_(an-mid))*r-${n3((hi - lo) / 2)},abs(y+.012)-.030*(1.+.45*sin(an*8.+u_seed)));l=smin(l,spill,.07);
  float q=clamp(-l/.055,0.,1.),bulge=(.016+.040*head)*sqrt(q*(2.-q));return vec2(max(l,abs(r-1.-u_taper*y)-bulge)*.8,1.+.9*head);}`;
  const material = 'Mat material(float id,vec3 p,vec3 n){return Mat(mix(u_color,vec3(1.),.10*u_clear),.97,1.,0.,.40);}';
  const finish = /* glsl */ `${STUDIO}
vec4 finish(vec3 c,vec3 p,vec3 n,float t){vec3 v=normalize(u_eye);float e=pow(1.-max(dot(n,v),0.),1.4),k=lamp_(n,v);c=mix(c,c*.72,e*(1.-k))+.85*k;return vec4(c,clamp(mix(1.,.26+.55*e+.22*fract(shape(p).y),u_clear)+k,0.,1.));}`;
  return stage.piece((s) => s.solid({ ...WET, ...light, shape, material, finish, uniforms: { color, taper, clear, seed }, at, unit: radius, eye, distance: 12, reach: Math.max(1.5, long + 0.4), step: 0.7, steps: 260 }), { shadow: shadow ? { dx: radius * 0.012, dy: radius * 0.03, blur: radius * 0.025, color: 'rgba(0,0,0,.28)' } : undefined });
}

/** Loose drops in the air, thrown from `at` towards `angle` (radians, 0 right, -1.57 up). They get smaller and rarer with distance. */
export function drops(stage, { at, reach = 300, angle = -1.57, spread = 0.9, count = 14, size = 12, color = '#2a6fd6', clear = 0.2, seed = 1, ...light }) {
  const r = random(seed), list = [];
  for (let i = 0; i < count * 20 && list.length < count; i++) { const d = 0.12 + 0.88 * r(), a = angle + (r() + r() - 1) * spread, k = size * (1.15 - 0.75 * d) * (0.35 + 0.9 * r() ** 1.5), x = Math.cos(a) * d * reach, y = Math.sin(a) * d * reach; if (list.every((q) => Math.hypot(q[0] - x, q[1] - y) > (q[2] + k) * 1.25)) list.push([x, y, k, a, r()]); }
  const shape = /* glsl */ `vec2 shape(vec3 p){float d=1.-length(p*vec3(1.,u_long,1.));return vec2(-d/max(1.,u_long)*.9,1.);}`, material = 'Mat material(float id,vec3 p,vec3 n){return Mat(u_color,.97,1.,0.,.4);}';
  const finish = /* glsl */ `${STUDIO}
vec4 finish(vec3 c,vec3 p,vec3 n,float t){vec3 v=normalize(u_eye);float e=pow(1.-max(dot(n,v),0.),1.5),k=lamp_(n,v),low=smoothstep(.1,-.9,p.y);c=mix(c*.86,mix(u_color,vec3(1.),.16),low*.6)+.9*k;return vec4(c,clamp(mix(1.,.30+.7*e+.2*low,u_clear)+k,0.,1.));}`;
  for (const [x, y, s, a, q] of list) stage.solid({ ...WET, ...light, shape, material, finish, uniforms: { color, clear, long: 1 - 0.42 * q }, at: [at[0] + x, at[1] + y], unit: s, turn: a + 1.57, reach: 1.6, eye: [0, 0.1, 1] });
  return stage;
}

// ---------------------------------------------------------------- cold and heat

// Where a drawn layer is solid, by page pixel.
const inside = (layer) => { const { width, height } = layer.canvas, d = layer.ctx.getImageData(0, 0, width, height).data, [ox, oy] = layer.origin, k = layer.scale;
  const has = (x, y) => { const px = Math.round((x + ox) * k), py = Math.round((y + oy) * k); return px >= 0 && py >= 0 && px < width && py < height && d[(py * width + px) * 4 + 3] > 200; };
  let x0 = width, y0 = height, x1 = 0, y1 = 0; for (let y = 0; y < height; y += 4) for (let x = 0; x < width; x += 4) if (d[(y * width + x) * 4 + 3] > 200) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { has, box: [x0 / k - ox, y0 / k - oy, (x1 - x0) / k, (y1 - y0) / k] }; };

/** Condensation on a cold object. `on` is a stage with only that object, so the drops stay on it. `area` [x, y, w, h] limits them. */
export function dew(stage, { on, area, count = 90, size = 7, seed = 1, shade = 'rgba(0,20,30,.34)', runs: few = 0.1 }) {
  const { has, box } = inside(on), [x0, y0, w, h] = area || box, r = random(seed), kept = [];
  for (let i = 0; i < count * 14 && kept.length < count; i++) { const x = x0 + r() * w, y = y0 + r() * h, s = size * (0.16 + r() ** 3.2 * 0.9); if ([[0, -1.6], [0, 1.6], [-1.6, 0], [1.6, 0]].every(([a, b]) => has(x + a * s, y + b * s)) && kept.every((k) => Math.hypot(k[0] - x, k[1] - y) > (k[2] + s) * 1.15)) kept.push([x, y, s, r()]); }
  return stage.draw((c) => { for (const [x, y, s, q] of kept) {
    if (q < few && s > size * 0.3) { const g = c.createLinearGradient(0, y - s * 9, 0, y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.26)'); c.fillStyle = g; c.beginPath(); c.roundRect(x - s * 0.5, y - s * 9, s, s * 9, s * 0.5); c.fill(); }
    const blob = (dx, dy, a, b, turn = 0) => { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, a * s, b * s, turn, 0, 7); c.fill(); };
    c.fillStyle = shade; blob(0.10, 0.22, 1.02, 1.12);
    const g = c.createLinearGradient(x - s * 0.5, y - s, x + s * 0.4, y + s); g.addColorStop(0, 'rgba(0,20,30,.30)'); g.addColorStop(0.5, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,.62)'); c.fillStyle = g; blob(0, 0, 0.92, 1 + 0.12 * q);
    c.fillStyle = 'rgba(255,255,255,.95)'; blob(-0.32, -0.40, 0.24, 0.17, -0.6); } });
}

/** Frost on an object: a cold haze, thickest along its edges and towards the foot. `on` as in dew(). */
export function frost(stage, { on, amount = 0.6, color = '#eefbff', seed = 1 }) {
  const { box: [x, y, w, h] } = inside(on), k = Math.max(w, h), veil = on.blank().put(on), hole = on.blank().put(on, { filter: `blur(${k * 0.06 * on.scale}px)` });
  const s = on.blank().shader(/* glsl */ `vec4 paint(vec2 at){vec2 p=(at-u_box.xy)/u_box.zw,q=at/u_size;float deep=onStage(u_hole,at).a,here=onStage(u_veil,at).a,low=smoothstep(.15,1.05,p.y);
    float edge=1.-smoothstep(.45,1.,deep),n=fbm2(q*9.+u_seed),fern=pow(1.-abs(2.*fbm2(q*vec2(26.,17.)+3.*n+u_seed)-1.),5.);
    float a=u_amount*clamp(1.15*edge+.75*low*smoothstep(.30,.62,n)+.30*fern*(edge+.6*low),0.,1.);return vec4(u_color*(.93+.10*fern),a*here);}`, { box: [x, y, w, h], size: k, hole, veil, amount, color, seed }, { aa: 1, box: [x, y, w, h] });
  return stage.put(s);
}

/** One ice cube: worn edges, clear skin, cloudy middle. `solid` .5 is almost clear; `tint` 0 to 1 lets `color` shine through. */
export function ice(stage, { at, size, spin = [0.6, 0.5, 0.4], seed = 1, color = '#8fd0ea', tint = 0, solid = 0.8, blur = 0, shadow, ...light }) {
  const shape = /* glsl */ `vec2 shape(vec3 w){vec3 p=tumble(w);float d=sdRoundBox(p,vec3(.62,.58,.60),.13);d+=.030*(fbm3(p*2.3+u_seed)-.45);d=smax(d,-(length(p-vec3(.0,.0,.92))-.42),.08);return vec2(d*.85,1.);}
float relief(float id,vec3 w){vec3 p=tumble(w);return .012*noise3(p*7.+u_seed);}`;
  const material = /* glsl */ `Mat material(float id,vec3 w,vec3 n){vec3 p=tumble(w);float core=smoothstep(.72,.10,length(w.xy)+.35*(fbm3(p*2.4+u_seed)-.5)),crack=smoothstep(.030,.0,abs(noise3(p*vec3(2.,3.2,2.)+u_seed*2.)-.5));
  vec3 c=mix(hex(0x8ed3ea),hex(0xf7feff),.20+.75*core);c=mix(c,vec3(1.),.40*crack);c=mix(c,u_color,u_tint);return Mat(c,.95,1.,0.,.42);}`;
  const finish = /* glsl */ `${STUDIO}
vec4 finish(vec3 c,vec3 p,vec3 n,float t){vec3 v=normalize(u_eye);float e=pow(1.-max(dot(n,v),0.),1.6),k=lamp_(n,v);c=mix(c,vec3(1.),.55*e)+u_solid*.9*k;float core=smoothstep(.72,.10,length(p.xy));return vec4(c,clamp(u_solid*(.62+.42*core)+.80*e+.6*k,0.,1.));}`;
  return stage.piece((s) => s.solid({ ...WET, ...light, shape, material, finish, uniforms: { seed, color, tint, solid }, at, unit: size, spin, reach: 1.2, step: 0.75 }), { blur, shadow });
}

/** Cold mist that rolls along a table. `at` is the middle, `width` half of how far it reaches. Draw one behind the object and one, fainter, in front. */
export function mist(stage, { at, width, height = width * 0.22, color = '#ffffff', amount = 0.7, seed = 1 }) {
  return stage.shader(/* glsl */ `vec4 paint(vec2 at){vec2 p=(at-u_at)/u_size,q=p*vec2(2.2,1.1)+u_seed;q+=.9*vec2(fbm2(q*1.3),fbm2(q*1.3+5.));float n=.28+.85*smoothstep(.28,.78,fbm2(q*1.2)),r=length(p*vec2(1.,p.y<0.?1.:1.5));
    return vec4(u_color,u_amount*n*(1.-smoothstep(.10,1.,r)));}`, { at, size: [width, height], color, amount, seed }, { aa: 1, box: [at[0] - width, at[1] - height, width * 2, height * 2] });
}

/** Steam or smoke rising from `at`: a few wisps that widen, curl and fade. White needs a ground darker than itself; on a pale page pass a darker colour. */
export function steam(stage, { at, width, height, color = '#ffffff', amount = 0.7, drift = 0.15, wisps = 3, seed = 1 }) {
  const box = [at[0] - width * 1.6 - Math.max(0, -drift) * height, at[1] - height, width * 3.2 + Math.abs(drift) * height, height * 1.02];
  return stage.shader(/* glsl */ `vec4 paint(vec2 at){vec2 p=(at-u_at)/vec2(u_size.x,-u_size.y);float t=clamp(p.y,0.,1.),a=0.;p.x-=u_drift*u_size.y/u_size.x*t*t;
    for(int i=0;i<6;i++){float k=float(i);if(k>=u_wisps)break;float s=u_seed*3.7+k*11.3,c=(k+.5)/u_wisps*1.5-.75,sway=(noise1(t*2.6+s)-.5)*1.5*t+(noise1(t*6.+s+4.)-.5)*.5*t,w=mix(.10,.34,t)*(.7+.6*hash1(s));
      float d=(p.x-c*(1.-.35*t)-sway)/w,fold=noise2(vec2(d*1.6+4.*noise1(t*3.+s),t*3.4+s)),line=pow(1.-abs(2.*fract(.5*d+.7*fold)-1.),1.6);
      a+=exp(-d*d*1.4)*(.30+.85*line*fold)*smoothstep(0.,.10,t)*pow(1.-t,1.15)*(.65+.5*hash1(s+2.));}
    return vec4(u_color,u_amount*(1.-exp(-1.7*a))*step(0.,p.y));}`, { at, size: [width, height], color, amount, drift, wisps, seed }, { aa: 1, box });
}

/** Bubbles rising from `at` inside a cone. Thin skin, bright rim, one window. `color` is the tint of the skin. */
export function bubbles(stage, { at, reach = 300, angle = -1.57, spread = 0.5, count = 16, size = 26, color = '#bfe6ff', seed = 1 }) {
  const r = random(seed), kept = [];
  for (let i = 0; i < count * 30 && kept.length < count; i++) { const d = 0.08 + 0.92 * r() ** 0.8, a = angle + (r() + r() - 1) * spread, s = size * (0.18 + r() ** 2 * 0.95) * (0.55 + 0.6 * d), x = at[0] + Math.cos(a) * d * reach, y = at[1] + Math.sin(a) * d * reach; if (kept.every((k) => Math.hypot(k[0] - x, k[1] - y) > k[2] + s + 2)) kept.push([x, y, s, r()]); }
  return stage.draw((c) => { for (const [x, y, s, q] of kept) { c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = radial(c, 0, 0, 1, [[0, ink(color, 0.03)], [0.70, ink(color, 0.10)], [0.92, ink(color, 0.42)], [1, 'rgba(255,255,255,.75)']]); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill();
    const g = c.createLinearGradient(-0.8, -0.8, 0.8, 0.8); [[0, 'rgba(255,120,190,.40)'], [0.35, 'rgba(255,240,150,.18)'], [0.65, 'rgba(120,255,220,.20)'], [1, 'rgba(110,130,255,.46)']].forEach((z) => g.addColorStop(...z)); c.strokeStyle = g; c.lineWidth = 0.13; c.beginPath(); c.arc(0, 0, 0.90, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round'; c.lineWidth = 0.11; c.beginPath(); c.arc(0, 0, 0.70, 3.55 + q * 0.2, 4.35 + q * 0.2); c.stroke(); c.lineWidth = 0.06; c.strokeStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(0, 0, 0.74, 0.55, 1.15); c.stroke(); c.restore(); } });
}

// ---------------------------------------------------------------- pieces that fly or fall

const PETAL = /* glsl */ `
float petal_(vec3 q,float L,float W,float c){float t=clamp(q.x/L,0.,1.2);q.z-=c*q.x*q.x/L-.55*q.y*q.y/W*(.4+t);q.z+=.030*sin(q.y/W*5.+t*4.)*t*t;
  float w=W*(.10+1.45*t-.75*t*t*t)*sqrt(clamp(t*9.,0.,1.)),o=max(abs(q.y)-w*sqrt(max(1.-pow(max(t-.35,0.)/.65,2.6),0.)),q.x-L);o=max(o,-q.x);return max(o*.75,abs(q.z)-.011)*.52;}`;

/** One petal, bent like a spoon. `color` runs from the foot to the tip. `wide` .2 to .5. */
export function petal(stage, { at, size, spin = [0.6, 0.5, 0.6], color = ['#e0125f', '#ffa9c6'], wide = 0.42, curl = 0.26, blur = 0, shadow, ...light }) {
  return stage.piece((s) => s.solid({ ...SOFT, ...light, uniforms: { foot: color[0], tip: color[1], wide, curl }, at, unit: size, spin, reach: 0.95, step: 0.7,
    shape: `${PETAL}\nvec2 shape(vec3 w){vec3 q=tumble(w)+vec3(.5,0,.05);return vec2(petal_(q,1.,u_wide,u_curl),q.x);}`,
    material: 'Mat material(float id,vec3 w,vec3 n){vec3 q=tumble(w);vec3 c=mix(u_foot,u_tip,smoothstep(-.1,.85,id));c*=.97+.04*sin(q.y*70.);return Mat(c,.45,.22,0.,.55);}' }), { blur, shadow });
}

/** One leaf with veins. `color` runs from the stalk to the tip. */
export function leaf(stage, { at, size, spin = [0.4, 0.3, -0.7], color = ['#1c6b34', '#6fb045'], fold = 0.18, curl = 0.16, blur = 0, shadow, ...light }) {
  return stage.piece((s) => s.solid({ ...SOFT, ...light, uniforms: { foot: color[0], tip: color[1], fold, curl }, at, unit: size, spin, reach: 1.3, step: 0.7,
    shape: `vec2 shape(vec3 w){vec3 q=tumble(w);q.z-=u_curl*q.x*q.x-u_fold*abs(q.y);float d=max(length(vec2(q.x,abs(q.y)+.86))-1.32,abs(q.z)-.012)*.6;return vec2(d,1.);}
float relief(float id,vec3 w){vec3 q=tumble(w);return -.012*smoothstep(.03,.0,abs(q.y))-.006*smoothstep(.3,.0,abs(fract((q.x-abs(q.y)*.9)*5.)-.5));}`,
    material: 'Mat material(float id,vec3 w,vec3 n){vec3 q=tumble(w);return Mat(mix(u_foot,u_tip,smoothstep(-.5,.6,q.x+.4*fbm3(q*4.))),.6,.35,0.,.2);}' }), { blur, shadow });
}

/** A curled shaving: wood, metal, chocolate, citrus peel. `edge` is the colour of the outer skin, or the same as `color` for none. */
export function shaving(stage, { at, size, spin = [0.9, 0.3, 0.4], turns = 1.5, cone = 1, pleats = 1, color = ['#e2ab6e', '#ffe0b0'], edge = '#0d8276', shine = 0.15, blur = 0, shadow = { dx: size * 0.10, dy: size * 0.18, blur: size * 0.13, color: 'rgba(60,20,10,.34)' }, ...light }) {
  return stage.piece((s) => s.solid({ ...SOFT, ...light, uniforms: { turns, cone, pleats, dark: color[0], pale: color[1], edge, shine }, at, unit: size, spin, reach: 1.5, step: 0.7, steps: 260,
    shape: /* glsl */ `vec2 shape(vec3 w){vec3 p=tumble(w);p.z+=.6*(1.-u_cone);float a=atan(p.y,p.x)+3.14159,r=length(p.xy),d=9.,id=0.,sn=.60*u_cone,cs=sqrt(1.-sn*sn);
  for(int i=0;i<3;i++){float A=a+6.28318*float(i),lim=u_turns*6.28318,g=mix(.050,.030,u_cone)*A,s=r*sn+p.z*cs,k=r*cs-p.z*sn-g-.05;k+=u_pleats*.010*sin(A*16.)*smoothstep(.2,1.,s)+(1.-u_pleats)*.02*sin(s*9.+A);
    float edge=.98+.055*abs(sin(A*2.6)),e=max(max(abs(k)-.010,max(s-edge,.24+.05*sin(A*3.)-s)),max((A-lim)*.4*r,-(A-.05)*r));if(e<d){d=e;id=s/edge;}}
  return vec2(d*.6,id);}
float relief(float id,vec3 w){vec3 p=tumble(w);return mix(.0025*sin(p.z*46.+2.*noise3(p*4.)),.004*sin(atan(p.y,p.x)*70.)*smoothstep(.2,.8,id),u_pleats);}`,
    material: /* glsl */ `Mat material(float id,vec3 w,vec3 n){vec3 p=tumble(w);float a=atan(p.y,p.x);vec3 c=mix(u_dark,u_pale,mix(noise1(p.z*20.),noise1(a*26.),u_pleats)*.6+.4*noise3(p*vec3(9.,9.,3.)));
  float rim=smoothstep(.925,.94,id);c=mix(c,u_edge,rim);return Mat(c,mix(.3+u_shine*.6,.85,rim),mix(u_shine,.6,rim),0.,mix(.38,.1,rim));}` }), { blur, shadow: blur ? undefined : shadow });
}

/** A broken piece of something solid. `kind`: 'splinter' (long, with grain), 'shard' (thick, one smooth face), 'lump'. `color`: [inside, skin]. */
export function chip(stage, { at, size, kind = 'shard', spin = [0.5, 0.6, 0.4], color = ['#6b3a22', '#4a2414'], shine = 0.6, seed = 1, blur = 0, shadow, ...light }) {
  const r = random(seed * 7 + 3), bulk = { splinter: [1.05, 0.13, 0.075], shard: [0.72, 0.56, 0.17], lump: [0.46, 0.42, 0.40] }[kind]; if (!bulk) throw new Error(`chip: kind "${kind}" is not splinter, shard or lump`);
  const n = kind === 'lump' ? 9 : 5, cuts = Object.fromEntries(Array.from({ length: 9 }, (_, i) => { if (i >= n) return [`c${i}`, [0, 0, 1, 9]]; const a = (i + r() * 0.7) * (6.283 / n), z = kind === 'lump' ? (r() - 0.5) * 1.8 : (r() - 0.5) * 0.5, l = Math.hypot(1, z), v = [Math.cos(a) / l, Math.sin(a) / l, z / l]; return [`c${i}`, [...v, (Math.abs(v[0]) * bulk[0] + Math.abs(v[1]) * bulk[1] + Math.abs(v[2]) * bulk[2]) * (0.58 + r() * 0.24)]]; }));
  // The cuts are numbers, not code: every chip on a page shares one compiled shader.
  return stage.piece((s) => s.solid({ ...SOFT, ...light, uniforms: { within: color[0], skin: color[1], shine, seed, wood: kind === 'splinter' ? 1 : 0, bulk, ...cuts }, at, unit: size, spin, reach: 1.25, step: 0.7, steps: 160,
    shape: /* glsl */ `vec2 shape(vec3 w){vec3 q=tumble(w);q.yz+=u_wood*.10*vec2(sin(q.x*2.+u_seed),cos(q.x*1.6+u_seed));float d=sdRoundBox(q,u_bulk,.02),top=q.z-u_bulk.z+.02,cut=dot(q,u_c0.xyz)-u_c0.w;
  ${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `cut=max(cut,dot(q,u_c${i}.xyz)-u_c${i}.w);`).join('')}cut+=mix(.05*(noise3(q*7.+u_seed)-.5),.20*(noise2(q.yz*30.+u_seed)-.5),u_wood);d=smax(d,cut,.015);return vec2(d*.75,(top>-.012&&cut<-.02)?1.:2.);}
float relief(float id,vec3 w){vec3 p=tumble(w);return u_wood>.5?.010*noise3(p*vec3(3.,60.,60.)):(id<1.5?.0:.022*fbm3(p*9.+u_seed));}`,
    material: /* glsl */ `Mat material(float id,vec3 w,vec3 n){vec3 p=tumble(w);if(u_wood>.5){vec3 c=mix(u_skin,u_within,.25+.9*fbm3(p*vec3(1.6,22.,22.)+u_seed));return Mat(c,.3,.15,0.,.16);}
  if(id<1.5)return Mat(u_skin,.80,u_shine,0.,.10);return Mat(u_within*(.86+.26*fbm3(p*8.)),.25,.14*u_shine+.05,0.,.10);}` }), { blur, shadow });
}

/** One sheet of paper in the air, bent by it. `lines` are the rows of writing, 0 for a blank one. */
export function sheet(stage, { at, size, spin = [0.6, 0.4, 0.3], color = '#fdfaf2', ink: written = '#5a6472', lines = 7, bend = 0.5, seed = 1, blur = 0, shadow, ...light }) {
  return stage.piece((s) => s.solid({ ...SOFT, ...light, uniforms: { paper: color, written, lines, bend, seed }, at, unit: size, spin, reach: 1.35, step: 0.55, steps: 260,
    shape: `vec3 flat_(vec3 w){vec3 q=tumble(w);q.z-=u_bend*(.55*q.y*q.y-.30*q.x*q.y+.10*sin(q.y*3.+u_seed));return q;}
vec2 shape(vec3 w){vec3 q=flat_(w);return vec2(sdRoundBox(q,vec3(.62,.86,.006),.006)*.6,1.);}`,
    material: `Mat material(float id,vec3 w,vec3 n){vec3 q=flat_(w);float row=(.66-q.y)/1.32*u_lines,i=floor(row),f=fract(row),end=.46-.34*hash1(i+u_seed)*step(.3,hash1(i*3.+u_seed));
  float on=step(0.,row)*step(row,u_lines)*step(.5,u_lines)*smoothstep(.06,.0,abs(f-.5)-.10)*step(-.46,q.x)*step(q.x,i<.5?-.05:end);
  return Mat(mix(u_paper,u_written,on*(i<.5?.85:.42)),.2,.08,0.,.45);}` }), { blur, shadow });
}

/** Fine dust that has fallen around `at`: densest at the source. `flat` 1 is seen from above, .4 lies on a table. */
export function dust(stage, { at, reach = 170, count = 260, size = 3, color = '#281e28', flat = 0.55, lean = 0, seed = 1 }) {
  return stage.draw((c) => { const r = random(seed); for (let i = 0; i < count; i++) { const a = r() * 6.283, d = r() ** 2.2 * reach; c.fillStyle = ink(color, 0.25 + r() * 0.55); c.beginPath(); c.ellipse(at[0] + Math.cos(a) * d * 1.25 + lean * d, at[1] + Math.sin(a) * d * flat, size * (0.18 + r() ** 3), size * (0.15 + r() ** 3 * 0.65), r() * 3, 0, 7); c.fill(); } });
}

/** A puff of powder in the air: cocoa, pigment, chalk, talc. It leaves `at` towards `angle` and opens up. */
export function powder(stage, { at, reach = 300, angle = -1.2, spread = 0.55, color = '#f4ead8', amount = 0.9, grains = 240, seed = 1 }) {
  const m = reach * 1.15;
  stage.shader(/* glsl */ `float body(vec2 p){float t=length(p),a=atan(p.y,p.x);vec2 q=p*3.6+u_seed*4.3;q+=1.5*(vec2(fbm2(q),fbm2(q+7.))-.5);float n=1.-abs(2.*fbm2(q*1.3)-1.),m=fbm2(q*2.6+3.);
      float env=(1.-smoothstep(.10,1.10,abs(a)/u_spread+.5*(m-.5)))*(1.-smoothstep(.25,1.,t+.4*(m-.5)))*smoothstep(.0,.06,t);return max(0.,env*(1.5+.6*n+.7*(m-.5))-.34*(1.-env)-.50*(1.-n)*(.35+t));}
    vec4 paint(vec2 at){vec2 p=rot(-u_angle)*((at-u_at)/u_reach),l=rot(-u_angle)*vec2(-.030,-.045);float d=body(p),lit=clamp(.55+.9*(d-body(p+l)),0.,1.);
      return vec4(mix(u_color*.55,mix(u_color,vec3(1.),.14),lit),u_amount*(1.-exp(-1.7*d)));}`, { at, reach, angle, spread, color, amount, seed }, { aa: 1, box: [at[0] - m, at[1] - m, m * 2, m * 2] });
  return stage.draw((c) => { const r = random(seed + 5); for (let i = 0; i < grains; i++) { const d = r() ** 0.7 * reach * 1.12, a = angle + (r() + r() - 1) * spread * 1.35, s = 0.35 + r() ** 5 * reach * 0.0075; c.fillStyle = ink(color, 0.35 + r() * 0.6); c.beginPath(); c.ellipse(at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d, s, s * (0.6 + r() * 0.4), r() * 3, 0, 7); c.fill(); } });
}

/** Sparks thrown from `at`: bright at the source, falling as they cool. Strongest on a dark or deep ground. */
export function sparks(stage, { at, reach = 320, angle = -0.5, spread = 0.45, count = 90, width = 2.4, fall = 0.5, color = ['#fff6d8', '#ffb52e', '#f0480f'], seed = 1 }) {
  const r = random(seed), paths = Array.from({ length: count }, () => { const a = angle + (r() + r() - 1) * spread, far = reach * (0.25 + 0.8 * r() ** 1.3), from = r() ** 1.6 * 0.75, len = 0.10 + r() * 0.22, g = fall * (0.6 + r() * 0.8); return { a, far, from, to: Math.min(1, from + len), g, w: width * (0.4 + r() * 0.8), fork: r() < 0.09 }; });
  const pos = (p, t) => [at[0] + Math.cos(p.a) * p.far * t, at[1] + Math.sin(p.a) * p.far * t + p.g * p.far * t * t], tone = (t) => (t < 0.45 ? color[0] : t < 0.75 ? color[1] : color[2]);
  const trail = (c, k, tint) => { c.lineCap = 'round'; for (const p of paths) for (let i = 0; i < 7; i++) { const t0 = p.from + ((p.to - p.from) * i) / 7, t1 = p.from + ((p.to - p.from) * (i + 1)) / 7; c.strokeStyle = tint ? ink(tint, 0.9) : ink(tone(1 - i / 7 + t1 * 0.4), 0.35 + 0.65 * (i / 6)); c.lineWidth = p.w * k * (0.25 + (0.75 * i) / 6); c.beginPath(); c.moveTo(...pos(p, t0)); c.lineTo(...pos(p, t1)); c.stroke();
    if (i === 6 && p.fork) { const [x, y] = pos(p, p.to); for (let q = 0; q < 5; q++) { const b = p.a + q * 1.256 + p.far, l = p.w * 4.5; c.lineWidth = p.w * k * 0.45; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); c.stroke(); } } } };
  stage.piece((s) => s.draw((c) => trail(c, 3.2, color[2])), { blur: width * 2.6, alpha: 0.75 });
  const hot = stage.blank(); hot.draw((c) => { c.fillStyle = radial(c, ...at, reach * 0.17, [[0, ink(color[0], 1)], [0.25, ink(color[1], 0.7)], [1, ink(color[2], 0)]]); c.beginPath(); c.arc(...at, reach * 0.17, 0, 7); c.fill(); }); stage.put(hot, { blend: 'lighter' });
  return stage.draw((c) => trail(c, 1));
}

/** A dry line along `points`, as left by a pencil, chalk, crayon or charcoal: `grain` 0 is dense, 1 is broken. End it exactly at the tip that drew it. */
export function stroke(stage, { points, width = 12, color = '#2c222c', grain = 0.35, seed = 1 }) {
  const r = random(seed), n = noise(seed + 4), g = (i) => points[Math.max(0, Math.min(points.length - 1, i))], span = points.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0);
  const on = (t) => { const f = t * (points.length - 1), k = Math.min(points.length - 2, Math.floor(f)), u = f - k, h = (j) => { const [a, b, d, e] = [g(k - 1)[j], g(k)[j], g(k + 1)[j], g(k + 2)[j]]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); }; return [h(0), h(1)]; };
  const cell = Math.max(1.6, width * 0.16), tooth = (x, y) => { const k = Math.sin(Math.floor(x / cell) * 127.1 + Math.floor(y / cell) * 311.7) * 43758.5453; return k - Math.floor(k); };   // the paper: the same spots stay bare
  return stage.draw((c) => { for (let i = 0; i < span * width * 0.9; i++) { const t = r(), [x, y] = on(t), [x2, y2] = on(Math.min(1, t + 0.004)), dir = Math.atan2(y2 - y, x2 - x), w = width * (0.62 + 0.55 * fbm(n, t * 9)) * Math.min(1, t * 14 + 0.25), o = (r() + r() - 1) * w; if (tooth(x - Math.sin(dir) * o, y + Math.cos(dir) * o) < grain * (0.45 + 0.5 * Math.abs(o / w))) continue;
    c.fillStyle = ink(color, 0.10 + r() * 0.36); c.beginPath(); c.ellipse(x - Math.sin(dir) * o, y + Math.cos(dir) * o, 0.8 + r() * width * 0.16, 0.5 + r() * width * 0.09, dir + (r() - 0.5) * 0.3, 0, 7); c.fill(); } });
}

// ---------------------------------------------------------------- many pieces from one place

// What can be scattered, and how far each piece reaches from its middle, in parts of `size`.
const KINDS = { petal: [petal, 0.62], sheet: [sheet, 1.05], leaf: [leaf, 1.02], shaving: [shaving, 1.12], ice: [ice, 1.05], ...Object.fromEntries(['splinter', 'shard', 'lump'].map((kind) => [kind, [(stage, o) => chip(stage, { ...o, kind }), kind === 'lump' ? 0.7 : 1.05]])) };
/** Loose pieces thrown out from `from`: close together at the source, rarer further away, never on a letter, the nav or the button.
 *  `kind` is 'petal', 'leaf', 'sheet', 'shaving', 'splinter', 'shard', 'lump', 'ice', or your own function (stage, { at, size, spin, seed, blur, shadow }).
 *  `count` is for the wide screen; a phone gets about half, at the same size in relation to the object. `angle` and `spread` aim them; leave
 *  both out and they fly all around. `avoid`: the object as [x, y, radius], or boxes [x, y, w, h]. `near`: one large blurred piece in a free corner.
 *  Everything else is handed to the piece: color, edge, shadow, light, … Returns what was placed. */
export function scatter(stage, { from, kind, count = 6, size = 60, reach, start, angle = 0, spread = Math.PI, avoid = [], near = false, seed = 1, gap = 0.35, ...rest }) {
  const [draw, extent] = typeof kind === 'function' ? [kind, 1] : KINDS[kind] || []; if (!draw) throw new Error(`scatter: kind "${kind}" is not ${Object.keys(KINDS).join(', ')} or a function`);
  const [w, h] = stage.safe, tall = h > w, r = random(seed * 13 + 5), all = avoid.length && typeof avoid[0] === 'number' ? [avoid] : avoid, out = [], n = tall ? Math.max(2, Math.round(count * 0.55)) : count, far = reach ?? Math.max(w, h) * 0.62, first = start ?? Math.max(size * 1.2, ...all.filter((a) => a.length === 3 && Math.hypot(a[0] - from[0], a[1] - from[1]) < a[2]).map((a) => a[2] * 0.7));
  const toBox = (x, y, [bx, by, bw, bh]) => Math.hypot(Math.max(bx - x, 0, x - bx - bw), Math.max(by - y, 0, y - by - bh)), air = tall ? 7 : 16;
  const free = (x, y, R, apart = 0.75) => stage.words.every((b) => toBox(x, y, b) > R + air) && all.every((a) => (a.length === 3 ? Math.hypot(x - a[0], y - a[1]) > a[2] + R * apart : toBox(x, y, a) > R)) && stage.pieces.every(([a, b, q]) => Math.hypot(x - a, y - b) > (R + q) * (1 + gap));
  const spin = () => [(r() - 0.5) * 1.5, (r() - 0.5) * 1.4, r() * 6.283];
  if (near) { // First, while the corners are still free: the one furthest from the source, beside the object rather than on it.
    const s = size * (typeof near === 'number' ? near : 2.7), R = s * extent, blur = s * 0.035, spots = [[0.02, 0.98], [0.98, 0.98], [0.02, 0.55], [0.98, 0.55], [0.98, 0.04], [0.02, 0.04]].map(([a, b]) => [a * w, b * h]).sort((a, b) => Math.hypot(b[0] - from[0], b[1] - from[1]) - Math.hypot(a[0] - from[0], a[1] - from[1]));
    const spot = [0.9, 0.2].flatMap((k) => spots.filter(([x, y]) => free(x, y, R + blur * 2, k)))[0];
    if (spot) { out.push({ at: spot, size: s, spin: spin(), seed: seed * 100 + 99, blur }); stage.pieces.push([...spot, R + blur].map(Math.round)); } }
  for (let i = 0; i < n; i++) for (let tries = 0; tries < 90; tries++) { // The further away, the longer the step to the next one.
    const t = ((i + 0.15 + r() * 0.7) / n) ** 1.25, d = first + (far - first) * Math.min(1, t + (r() - 0.5) * tries * 0.006), a = angle + (spread > 3 ? (r() * 2 - 1) * spread : (r() + r() - 1) * spread), s = size * (1.12 - 0.34 * t) * (0.62 + r() * 0.60) * (1 - tries * 0.003), R = s * extent, x = from[0] + Math.cos(a) * d, y = from[1] + Math.sin(a) * d;
    if (x < R * 0.2 || y < R * 0.2 || x > w - R * 0.2 || y > h - R * 0.2 || !free(x, y, R)) continue;
    out.push({ at: [x, y], size: s, spin: spin(), seed: seed * 100 + i }); stage.pieces.push([Math.round(x), Math.round(y), Math.round(R)]); break; }
  for (const p of out.sort((a, b) => a.size - b.size)) draw(stage, { ...rest, ...p, ...(p.blur ? { shadow: undefined } : {}) });
  return out;
}

// ---------------------------------------------------------------- one call for the whole moment

/** The outline of a drawn layer around a middle: how far it reaches towards every hour of a clock. */
function clock(on, [x, y, r]) { const { has, box } = inside(on), edge = (hour) => { const a = (hour / 12) * 6.2832 - 1.5708; for (let d = r * 2.4; d > 0; d -= Math.max(1, r * 0.01)) if (has(x + Math.cos(a) * d, y + Math.sin(a) * d)) return { at: [x + Math.cos(a) * d, y + Math.sin(a) * d], far: d, angle: a }; return { at: [x, y], far: 0, angle: a }; }; return { edge, box, has }; }
/** The hour with the most free room between the object and the words or the edge of the screen. */
function roomiest(stage, C, hours) { const [w, h] = stage.safe; let best = null; for (const hour of hours) { const e = C.edge(hour); if (!e.far) continue; let d = 0; for (; d < Math.max(w, h) * 0.5; d += 8) { const px = e.at[0] + Math.cos(e.angle) * d, py = e.at[1] + Math.sin(e.angle) * d; if (px < 10 || py < 10 || px > w - 10 || py > h - 10 || stage.words.some(([a, b, c, q]) => px > a - 24 && px < a + c + 24 && py > b - 24 && py < b + q + 24)) break; } if (!best || d > best.room) best = { ...e, hour, room: d }; } return best || { ...C.edge(hours[0]), hour: hours[0], room: 0 }; }
const LOOSE = { leaves: ['leaf', 0.17, 6], petals: ['petal', 0.26, 6], sheets: ['sheet', 0.24, 5], shavings: ['shaving', 0.19, 5], splinters: ['splinter', 0.19, 7], shards: ['shard', 0.19, 6], lumps: ['lump', 0.16, 7] };

/** What has just happened to the object, in one call. It finds the outline of the object and the free room by itself.
 *  `on`: a stage with only the object. `place`: [x, y, radius] of it. `at`: where it happens, as an hour on a clock, 12 is the top; leave it out for the roomiest side.
 *  `color`: of the liquid, the powder, the leaves (one or two). `part`: your own piece, for kind 'parts'. Other options go to the effect. */
export function moment(stage, kind, { on, place, at, color, seed = 1, part, size = 1, ...rest }) {
  const [x, y, r] = place, C = clock(on, place), [bx, by, bw, bh] = C.box, [w, h] = stage.safe, k = Math.min(r, Math.max(w, h) * 0.42), pick = (hours) => roomiest(stage, C, at === undefined ? hours : [at]), far = (e) => Math.min(k * 0.95, Math.max(k * 0.4, e.room * 1.05)) * size, one = Array.isArray(color) ? color[0] : color, soft = { dx: k * 0.02, dy: k * 0.05, blur: k * 0.04, color: 'rgba(20,10,20,.26)' };
  if (LOOSE[kind] || kind === 'parts') { const e = pick([1, 2, 3, 10, 11, 9, 4, 8]), [what, s, count] = LOOSE[kind] || [part, 0.2, 6]; if (!what) throw new Error("moment 'parts' needs `part`: a function (stage, { at, size, spin, seed, blur, shadow }) that draws one of them");
    const pair = color ? { color: Array.isArray(color) || kind === 'sheets' ? color : [color, color] } : {}; return scatter(stage, { from: [x + (e.at[0] - x) * 0.8, y + (e.at[1] - y) * 0.8], kind: what, count, size: k * s * size, start: e.far * 0.35 + k * 0.16, angle: e.angle, spread: 1.5, avoid: place.length ? [[x, y, Math.min(r, e.far) * 0.8]] : [], near: kind === 'leaves' || kind === 'petals', seed, shadow: soft, ...pair, ...rest }); }
  if (kind === 'swing') { // Two fading traces of where it was, turned around the point it hangs from. The object itself goes on top again.
    const top = [bx + bw / 2, Math.min(by, 0) - bh * 0.15], way = at === undefined ? ((top[0] > w / 2 ? 1 : -1)) : at > 6 ? -1 : 1; for (const [deg, alpha, blur] of [[7.5, 0.13, 0.020], [4.6, 0.24, 0.011], [2.1, 0.40, 0.005]]) { const s = stage.blank(); s.ctx.translate(...top); s.ctx.rotate((deg * way * size * Math.PI) / 180); s.ctx.translate(-top[0], -top[1]); s.ctx.drawImage(on.canvas, -on.origin[0], -on.origin[1], on.canvas.width / on.scale, on.canvas.height / on.scale); stage.put(s, { alpha, filter: `blur(${k * blur * stage.scale}px)` }); }
    return stage.put(on); }
  if (kind === 'sparks') { const e = pick([4, 3, 2, 8, 9, 10]); return sparks(stage, { at: e.at, reach: far(e), angle: e.angle, spread: 0.5, count: 95, width: Math.max(1.1, k * 0.0055), seed, ...rest }); }
  if (kind === 'powder') { const e = pick([2, 1, 10, 11, 3, 9]); return powder(stage, { at: e.at, reach: far(e), angle: e.angle, spread: 0.7, color: one || '#8a4a22', seed, ...rest }); }
  if (kind === 'drops') { const e = pick([1, 2, 11, 10, 3, 9]); return drops(stage, { at: e.at, reach: far(e), angle: e.angle, spread: 0.65, count: 16, size: k * 0.062 * size, color: one || '#3f9fd6', seed, ...rest }); }
  if (kind === 'bubbles') { const e = pick([1, 2, 11, 10]); return bubbles(stage, { at: e.at, reach: far(e), angle: e.angle, count: 15, size: k * 0.12 * size, seed, ...(one ? { color: one } : {}), ...rest }); }
  if (kind === 'steam') { const high = Math.max(k * 0.55, Math.min(by - 10, k * 1.1)); return steam(stage, { at: [bx + bw / 2, by + bh * 0.04], width: Math.max(k * 0.16, bw * 0.24), height: high * size, color: one || '#ffffff', seed, ...rest }); }
  if (kind === 'splash') { let row = by + 2, l = 0, q = 0; const wide = (yy) => { let a = -1, b = -1; for (let i = bx; i <= bx + bw; i += 2) if (C.has(i, yy)) { if (a < 0) a = i; b = i; } return [a, b]; }; for (const f of [0.03, 0.06, 0.1]) { const [a, b] = wide(by + bh * f); if (b - a > q - l) { l = a; q = b; row = by + bh * f; } } return splash(stage, { at: [(l + q) / 2, row], radius: (q - l) / 2 * 0.92, color: one || '#e2542a', height: 1.7 * size, lean: (l + q) / 2 > w * 0.5 ? -0.8 : 0.8, seed, ...rest }); }
  if (kind === 'dew') return dew(stage, { on, count: 120, size: k * 0.030 * size, seed, ...rest });
  if (kind === 'frost') return frost(stage, { on, amount: 0.7 * size, seed, ...rest });
  if (kind === 'dust') return dust(stage, { at: [bx + bw / 2, Math.min(h - 8, by + bh * 0.98)], reach: bw * 0.62 * size, count: 420, size: Math.max(2, k * 0.011), flat: 0.16, color: one || '#6b4a30', seed, ...rest });
  if (kind === 'mist') return mist(stage, { at: [bx + bw / 2, Math.min(h - 10, by + bh * 0.96)], width: Math.max(bw * 0.95, k) * size, color: one || '#ffffff', amount: 0.75, seed, ...rest });
  throw new Error(`moment: "${kind}" is not one of ${[...Object.keys(LOOSE), 'parts', 'swing', 'sparks', 'powder', 'drops', 'bubbles', 'steam', 'splash', 'dew', 'frost', 'dust', 'mist'].join(', ')}`);
}
