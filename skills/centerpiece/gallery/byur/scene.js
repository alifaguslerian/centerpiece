// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { backdrop, radial, random } from '/engine/canvas.js';

// A wedge of watermelon has just dropped into a glass of juice. Everything else on the page is flung out by that.
const LIGHT = { light: [-0.55, 0.8, 0.7], sun: [1.55, 1.45, 1.3], sky: [0.78, 0.92, 0.94], ground: [0.55, 0.42, 0.42] };
const EYE = [0, 0.26, 1];

// --- the juice: one liquid. A thin sheet leaves the rim, tears into fingers, and what falls back runs down the glass.
const rnd = random(21), f = (k) => (k < 0 ? `(${k.toFixed(3)})` : k.toFixed(3)), v3 = (a) => `vec3(${a.map(f).join(',')})`;
// Two broad waves lean out of the glass; the fingers grow from their edges. [angle, height, half width]
const waves = [[2.80, 0.86, 0.62], [5.95, 0.60, 0.56], [4.40, 0.50, 0.70], [1.40, 0.13, 0.80]];
const fingers = [[2.30, 0.74, 0.17], [2.62, 1.20, 0.20], [2.90, 1.02, 0.15], [3.22, 1.10, 0.17], [3.62, 0.70, 0.15], [4.16, 0.82, 0.17], [4.62, 0.64, 0.14], [5.20, 0.62, 0.14], [5.62, 0.94, 0.17], [5.98, 0.78, 0.13], [6.26, 0.88, 0.15], [0.42, 0.50, 0.14], [1.02, 0.27, 0.13], [1.72, 0.24, 0.12]].map(([a, h, w]) => [a, h, w, (rnd() - 0.5) * 0.30, 0.030 + rnd() * 0.022]);
const lean = (a) => 0.44 + 0.26 * Math.cos(a - 2.8) + 0.20 * Math.cos(2 * a + 0.2);
const R = (a, y) => 0.60 + lean(a) * Math.max(0, y) ** 1.45;
// Drops go on where the fingers stop, each on its own path.
const drops = fingers.flatMap(([a, h, , tw], k) => Array.from({ length: h > 0.8 ? 1 + (k % 3) : k % 2 }, (_, i) => { const m = h * (1.13 + i * 0.13 + rnd() * 0.06), b = a + tw * m + (rnd() - 0.5) * 0.16, r = R(a, m); return [[Math.cos(b) * r, m, Math.sin(b) * r], (0.046 - i * 0.010) * (0.6 + rnd() * 0.75), 0.75 + rnd() * 0.3]; }))
  .filter(([c]) => c[0] > -1.70 && c[1] < 1.62).concat(Array.from({ length: 22 }, () => { const a = rnd() * 6.283, y = 0.25 + rnd() * 0.95, r = R(a, y) * (0.7 + rnd() * 0.5); return [[Math.cos(a) * r, y, Math.sin(a) * r], 0.007 + rnd() ** 2 * 0.020, 1]; }));
// Runs down the outside: angle, how far down, half width.
const runs = [[2.06, 1.02, 0.066], [1.76, 0.40, 0.050], [1.16, 0.66, 0.058], [0.88, 0.27, 0.044]];
const splash = /* glsl */ `
float turn_(float a){return a-6.28318*floor(a/6.28318+.5);}
vec2 shape(vec3 p){
  float r=length(p.xz),an=atan(p.z,p.x),y=p.y,d,e,l=9.,up=max(y,0.);
  float leanTo=.44+.26*cos(an-2.8)+.20*cos(2.*an+.2),R=.60+leanTo*pow(up,1.45)+(.032*sin(an*4.+y*5.+1.)+.014*sin(an*9.-y*8.))*smoothstep(.0,.4,y);
  if(u_part<.5){
  ${waves.map(([a, h, w]) => `{float t=clamp(y/${f(h)},0.,1.),k=abs(turn_(an-${f(a)}))*r-${f(w)}*sqrt(max(1.-t*t,0.));e=max(k*.8,y-${f(h)});l=smin(l,e,.16);}`).join('\n  ')}
  ${fingers.map(([a, h, w, tw, tip]) => `{float t=clamp(y/${f(h)},0.,1.),g=turn_(an-${f(a)}-${f(tw)}*y*y)*r,k=abs(g)-(${f(w)}*pow(1.-t,1.5)+${f(tip)}*(.50+.12*sin(t*9.)));e=length(vec2(max(k,0.),max(y-${f(h)},0.)))+min(k,0.);l=smin(l,e,.13);l=smin(l,length(vec2(g,y-${f(h)}))-${f(tip)}*1.15,.05);}`).join('\n  ')}
  float rim=smoothstep(-.11,-.01,l),th=.014+.024*rim;                                    // surface tension: the torn edge is thicker than the sheet
  d=length(vec2(max(l+th,0.),r-R))-th;d=max(d,-.02-y);
  float in_=.455+.085*(y+1.82);                                                          // the juice in the glass
  float body=smax(r-in_,max(y+.07+.035*sin(p.x*7.+1.)*cos(p.z*6.),-1.80-y),.04);d=smin(d,body,.10);
  ${drops.map(([c, s, q]) => `d=min(d,length((p-${v3(c)})*vec3(1.,${f(q)},1.))-${f(s)});`).join('')}
  return vec2(d,1.+.9*rim*step(.05,y));}
  // The other half: what spilled over the front edge and runs down outside the glass.
  float out_=.527+.085*(y+1.82);l=9.;
  ${runs.map(([a, len, w], k) => `{float g=turn_(an-${f(a)}-.030*sin(y*6.+${k}.))*r,yy=clamp(-y/${f(len)},0.,1.);e=max(abs(g)-${f(w)}*(.50+.55*pow(1.-yy,5.)+.10*sin(yy*8.+${k}.)),max(-y-${f(len)},y));l=smin(l,e,.075);l=smin(l,length(vec2(g,(y+${f(len)})*.82))-${f(w)}*1.02,.05);}`).join('\n  ')}
  float w=abs(turn_(an-1.52)),in01=smoothstep(1.05,.55,w),edge=length(vec2(r-.622,y-.004))-(.020+.010*sin(an*7.))*in01+.06*(1.-in01);l=smin(l,max(w*r-.62,abs(y-.004)-(.052+.012*sin(an*9.))*sqrt(max(1.-w*w/1.0,0.))),.07);
  float q=clamp(-l/.060,0.,1.),bulge=.046*sqrt(q*(2.-q));l+=.004;d=max(l,abs(r-out_)-bulge);d=smin(d,edge,.06);return vec2(d,1.5);}`;
const juice = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){float rim=fract(id);
  if(u_part<.5&&p.y<-.06&&length(p.xz)<.50+.085*(p.y+1.82)){float h=smoothstep(-1.80,-.2,p.y);vec3 c=mix(hex(0x8f0420),hex(0xdb1730),h);c=mix(c,hex(0xff6a66),.26*smoothstep(.42,.72,fbm3(p*vec3(3.,5.,3.)))*h);return Mat(c,.6,.3,0.,.30);}
  if(u_part>.5)return Mat(mix(hex(0xf0283f),hex(0xff5a62),smoothstep(-1.1,.0,p.y)),.97,1.,0.,.45);
  vec3 c=mix(hex(0xe3122c),hex(0xff4a52),.75*smoothstep(.1,1.2,p.y)*(1.-.5*rim));return Mat(c,.97,1.,0.,.34);}`;
// Wet things show the lamp itself, small and hard. That is what makes them wet. A thin sheet also glows at its edge.
const wet = `vec3 _studio(vec3 d,vec3 l);
vec4 finish(vec3 c,vec3 p,vec3 n,float t){vec3 v=normalize(u_eye),r=reflect(-v,n);float body=(1.-u_part)*step(p.y,-.06)*step(length(p.xz),.50+.085*(p.y+1.82)),on=1.-body,k=dot(_studio(r,normalize(u_light)),vec3(.33)),rim=pow(1.-max(dot(n,v),0.),3.);
  c+=vec3(1.,.88,.86)*.85*on*smoothstep(1.2,1.9,k)+vec3(1.,.40,.40)*.26*rim*on;return vec4(c,1.);}`;

// --- ice: a cube with worn edges, clear at the skin and cloudy in the middle
const flow = `float relief(float id,vec3 p){float a=atan(p.z,p.x);return u_part>.5||p.y<.03?.0:.0045*sin(a*31.+4.*noise3(p*3.)+p.y*3.)*smoothstep(.03,.3,p.y);}`;
const iceShape = /* glsl */ `
vec2 shape(vec3 w){vec3 p=tumble(w);float d=sdRoundBox(p,vec3(.62,.58,.60),.13);d+=.030*(fbm3(p*2.3+u_seed)-.45);d=smax(d,-(length(p-vec3(.0,.0,.92))-.42),.08);return vec2(d*.85,1.);}
float relief(float id,vec3 w){vec3 p=tumble(w);return .012*noise3(p*7.+u_seed);}`;
const iceMat = /* glsl */ `
Mat material(float id,vec3 w,vec3 n){vec3 p=tumble(w);float cloud=smoothstep(.30,.62,fbm3(p*3.1+u_seed)),crack=smoothstep(.045,.0,abs(noise3(p*vec3(2.6,4.,2.6)+u_seed*2.)-.5));
  vec3 c=mix(hex(0x6cc2de),hex(0xf2fdff),.42+.42*cloud);c=mix(c,vec3(1.),.45*crack);c=mix(c,hex(0xff8b92),u_tint);return Mat(c,.95,1.,0.,.42);}`;
const iceSkin = `vec3 _studio(vec3 d,vec3 l);
vec4 finish(vec3 c,vec3 p,vec3 n,float t){vec3 v=normalize(u_eye);float e=pow(1.-max(dot(n,v),0.),1.6),k=dot(_studio(reflect(-v,n),normalize(u_light)),vec3(.33));c=mix(c,vec3(1.),.55*e)+u_solid*.9*smoothstep(1.15,1.9,k);return vec4(c,clamp(u_solid+.5*e+.5*smoothstep(1.15,1.9,k),0.,1.));}`;
const ice = ([at, unit, spin, seed, tint = 0, solid = 0.86]) => (s) => s.solid({ shape: iceShape, material: iceMat, finish: iceSkin, uniforms: { seed, tint, solid }, at, unit, spin, reach: 1.2, step: 0.75, ...LIGHT });

// --- the glass and what is inside
const glassShape = /* glsl */ `
float wall(float y){return .50+.085*(y+.9);}
vec2 shape(vec3 p){float r=length(p.xz);
  if(u_part<.5){float d=max(r-wall(p.y)+.035,max(p.y-.78,-.88-p.y));return vec2(smax(d,-9.,.05)-.01,1.);}          // the juice
  float d=max(r-wall(p.y),max(p.y-.92,-1.02-p.y))-.012;d=max(d,-max(r-wall(p.y)+.045,-.88-p.y));return vec2(d*.8,2.);}`;
const glassMat = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){
  if(id<1.5){vec3 c=mix(hex(0x8f0420),hex(0xe41a33),smoothstep(-.9,.7,p.y));c=mix(c,hex(0xff6a66),.30*smoothstep(.45,.75,fbm3(p*vec3(3.,5.,3.)))*smoothstep(-.6,.8,p.y));return Mat(c,.6,.3,0.,.30);}
  return Mat(vec3(.9,.97,.97),.97,1.,0.,0.);}`;
// Clear glass is mostly what it reflects: opaque at the edges and where the lamp shows, nothing in between.
const clear = `vec3 _studio(vec3 d,vec3 l);
vec4 finish(vec3 c,vec3 p,vec3 n,float t){if(u_part<.5)return vec4(c,1.);float e=pow(1.-abs(dot(n,normalize(u_eye))),2.2),lamp=smoothstep(1.2,1.9,dot(_studio(reflect(-normalize(u_eye),n),normalize(u_light)),vec3(.33)));float base=smoothstep(-.78,-.98,p.y);return vec4(mix(c,vec3(.93,1.,1.),.5),clamp(.05+.72*e+.62*lamp+.20*base,0.,.92));}`;

// --- a wedge of watermelon: flesh, white, rind
const wedgeShape = /* glsl */ `
vec2 shape(vec3 q){vec3 p=tumble(q)+vec3(0,.55,0);float r=length(p.xy);
  float d=max(r-1.,abs(p.z)-.17);float a=.62;d=smax(d,dot(p.xy,vec2(cos(a),-sin(a))),.05);d=smax(d,dot(p.xy,vec2(-cos(a),-sin(a))),.05);
  if(u_bite>.5)d=smax(d,-(length(p.xy-vec2(.10,.16))-.20),.04);
  return vec2(d*.85-.012,1.);}`;
const wedgeMat = /* glsl */ `
float seedAt(vec2 p,float z){vec2 g=vec2(atan(p.x,p.y)*5.2,length(p)*4.0);vec2 id=floor(g),f=fract(g)-.5;f.x+=.3*(hash2(id+z)-.5);float on=step(.45,hash2(id*1.7+z*3.))*step(1.2,g.y)*step(g.y,3.0);return on*smoothstep(.20,.15,length(f*vec2(1.25,.62)));}
Mat material(float id,vec3 q,vec3 n){vec3 p=tumble(q)+vec3(0,.55,0),m=tumble(n);float r=length(p.xy);
  vec3 flesh=mix(hex(0xf0283c),hex(0xff5a58),fbm3(p*vec3(8.,8.,5.)));flesh*=.92+.16*noise3(p*34.);
  float face=smoothstep(.6,.9,abs(m.z)),seed=seedAt(p.xy,sign(p.z))*face;
  vec3 c=mix(flesh,hex(0xffc2b0),smoothstep(.80,.87,r));c=mix(c,hex(0xf3ffd8),smoothstep(.85,.90,r));c=mix(c,hex(0xa7dc7c),smoothstep(.915,.955,r));
  float stripe=smoothstep(.35,.65,fract(atan(p.x,p.y)*4.2+.35*noise3(p*6.)));vec3 skin=mix(hex(0x0f6a35),hex(0x5fbf4e),stripe);c=mix(c,skin,smoothstep(.965,.985,r));
  c=mix(c,hex(0x1c0d0c),seed);return Mat(c,mix(.72,.9,seed),mix(.42,.8,seed),0.,.26*(1.-seed));}`;
const wedge = (at, unit, spin, bite = 0) => (s) => s.solid({ shape: wedgeShape, material: wedgeMat, uniforms: { bite }, at, unit, spin, reach: 1.25, step: 0.7, ...LIGHT });

const glass = (stage, at, unit, part) => stage.solid({ shape: glassShape, material: glassMat, finish: clear, uniforms: { part }, at, unit, eye: EYE, distance: 9, reach: 1.6, step: 0.75, ...LIGHT });
const crown = (stage, at, unit, part = 0) => stage.solid({ uniforms: { part }, shape: splash + flow, material: juice, finish: wet, at, unit, eye: EYE, distance: 9, reach: 2.3, step: 0.5, steps: 300, ...LIGHT });

// The glass is cold: small drops on the outside, a few have run.
const dew = (stage, [x, y], u) => stage.draw((c) => { const r = random(4); for (let i = 0; i < 90; i++) { const h = -0.92 + r() * 1.5, w = (0.50 + 0.085 * (h + 0.9)) * 0.93, q = (r() * 2 - 1), px = x + Math.sin(q * 1.35) * w * u, py = y - h * u + Math.cos(q * 1.35) * u * 0.12, s = u * (0.006 + r() ** 3 * 0.024), sq = Math.max(0.35, Math.cos(q * 1.35));
  if (r() < 0.12) { c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.roundRect(px - s * 0.55 * sq, py - s * 9, s * 1.1 * sq, s * 9, s); c.fill(); }
  c.fillStyle = 'rgba(70,0,16,.38)'; c.beginPath(); c.ellipse(px, py + s * 0.16, s * sq, s * 1.1, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,170,165,.42)'; c.beginPath(); c.ellipse(px, py + s * 0.3, s * 0.72 * sq, s * 0.7, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(px - s * 0.3 * sq, py - s * 0.35, s * 0.26 * sq, s * 0.26, 0, 0, 7); c.fill(); } });

// The window, mirrored along the side of the glass.
const shine = (stage, [x, y], u) => stage.piece((s) => s.draw((c) => { const edge = (q, h) => [x + q * (0.50 + 0.085 * (h + 0.9)) * u, y - h * u]; for (const [a, b, o] of [[-0.86, -0.66, 0.62], [-0.58, -0.54, 0.4], [0.72, 0.79, 0.34]]) { const p = [edge(a, 0.76), edge(b, 0.74), edge(b, -0.62), edge(a, -0.70)]; const g = c.createLinearGradient(0, p[0][1], 0, p[2][1]); g.addColorStop(0, `rgba(255,255,255,${o})`); g.addColorStop(0.55, `rgba(255,255,255,${o * 0.55})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); p.forEach((q) => c.lineTo(...q)); c.closePath(); c.fill(); } }), { blur: u * 0.007 });

// Frost: a cold haze on the glass, thickest near the foot, and mist that rolls off the table.
const frost = (stage, [x, y], u) => { const g = stage.blank(); g.draw((c) => { const r = random(6), w = (h) => (0.50 + 0.085 * (h + 0.9)) * u; c.beginPath(); c.moveTo(x - w(0.7), y - 0.7 * u); c.lineTo(x + w(0.7), y - 0.7 * u); c.lineTo(x + w(-1), y + 1.02 * u); c.lineTo(x - w(-1), y + 1.02 * u); c.closePath(); c.clip();
  for (let i = 0; i < 520; i++) { const h = 0.6 - 1.65 * Math.sqrt(r()), q = (r() < 0.5 ? -1 : 1) * (1 - r() ** 1.7 * 0.9), s = u * (0.03 + r() * 0.075); c.fillStyle = `rgba(238,252,255,${0.035 + 0.075 * Math.abs(q) * r()})`; c.beginPath(); c.ellipse(x + q * w(h), y - h * u, s, s * 1.3, 0, 0, 7); c.fill(); } }); stage.put(g, { filter: `blur(${u * 0.018 * stage.scale}px)` }); };
const mist = (stage, [x, y], u, front) => stage.piece((s) => s.draw((c) => { const r = random(front ? 3 : 14); for (let i = 0; i < 46; i++) { const a = (r() * 2 - 1) * 1.55, px = x + a * u * 1.15, py = y + u * (1.04 + (front ? 0.06 : -0.10) + (r() - 0.5) * 0.10 - 0.05 * Math.cos(a * 2)), w = u * (0.18 + r() * 0.34); c.fillStyle = radial(c, 0, 0, 1, [[0, `rgba(255,255,255,${0.13 * (1.3 - Math.abs(a) / 1.6)})`], [1, 'rgba(255,255,255,0)']]); c.save(); c.translate(px, py); c.scale(w, w * 0.34); c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); } }), { blur: u * 0.02 });
export const layers = {
  art: {
    quality: 0.88,
    views: {
      wide: { at: [800, 622], unit: 236,
        inside: [[[838, 530], 60, [0.5, 0.6, 0.3], 1, 0.55, 0.16], [[768, 606], 52, [0.9, -0.4, 0.8], 5, 0.66, 0.11]],
        afloat: [[[862, 374], 54, [0.6, 0.7, 0.4], 3]], slice: [[806, 276], 184, [0.2, 0.35, 0.12], 0],
        ice: [[[1140, 190], 58, [0.7, 0.5, 0.9], 2], [[468, 610], 50, [0.4, -0.6, 0.5], 7], [[582, 128], 36, [0.9, 0.3, 1.6], 4]],
        pieces: [[[1398, 268], 140, [-0.35, 0.6, 0.75], 0], [[262, 214], 88, [0.45, -0.5, -0.65], 0]], near: [[112, 806], 262, [0.4, 0.45, 0.6]] },
      tall: { at: [195, 440], unit: 104,
        inside: [[[212, 400], 26, [0.5, 0.6, 0.3], 1, 0.55, 0.16], [[181, 433], 23, [0.9, -0.4, 0.8], 5, 0.66, 0.11]],
        afloat: [[[222, 331], 24, [0.6, 0.7, 0.4], 3]], slice: [[193, 286], 78, [0.2, 0.35, 0.12], 0],
        ice: [[[344, 288], 25, [0.7, 0.5, 0.9], 2], [[52, 392], 23, [0.4, -0.6, 0.5], 7]],
        pieces: [[[348, 420], 50, [-0.35, 0.6, 0.75], 0]], near: null },
    },
    draw(stage, { at, unit, inside, afloat, slice, ice: cubes, pieces, near }) {
      const [x, y] = at, top = [x, y - unit * 0.92];
      backdrop(stage, { stops: ['#f4fffd', '#b4ebe0', '#5fc0b6'], from: [0.5, 0.42] });
      stage.draw((c) => { c.translate(x + unit * 0.14, y + unit * 1.06); c.scale(1, 0.17); for (const [k, a] of [[1.9, 0.26], [1.0, 0.5]]) { c.fillStyle = radial(c, 0, 0, unit * k, [[0, `rgba(10,60,72,${a})`], [0.5, `rgba(10,60,72,${a * 0.5})`], [1, 'rgba(10,60,72,0)']]); c.beginPath(); c.arc(0, 0, unit * k, 0, 7); c.fill(); } });
      mist(stage, at, unit, false);
      stage.piece(wedge(...slice));       // they went in first, behind the front of the sheet
      crown(stage, top, unit);
      for (const c of afloat) stage.piece(ice(c), { shadow: { dx: 0, dy: unit * 0.05, blur: unit * 0.04, color: 'rgba(110,0,26,.55)' } });
      for (const c of inside) stage.piece(ice(c));
      glass(stage, at, unit, 1); shine(stage, at, unit); frost(stage, at, unit); dew(stage, at, unit);
      stage.piece((s) => crown(s, top, unit, 1), { shadow: { dx: unit * 0.02, dy: unit * 0.03, blur: unit * 0.03, color: 'rgba(60,0,16,.38)' } });
      mist(stage, at, unit, true);
      for (const p of pieces) stage.piece(wedge(...p)); for (const c of cubes) stage.piece(ice(c), { shadow: undefined });
      if (near) stage.piece(wedge(...near), { blur: 9 });
    },
  },
  kit: { size: [256, 256], draw: (stage) => { crown(stage, [128, 116], 74); glass(stage, [128, 184], 74, 1); } },
};
