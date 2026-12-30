// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { backdrop, noise, fbm, random } from '/engine/canvas.js';

// A freshly sharpened pencil has just drawn the line under the headline. The shavings and the graphite dust are what is left of the sharpening.
const LIGHT = { light: [-0.5, 0.85, 0.7], sun: [1.55, 1.42, 1.22], sky: [0.8, 0.76, 0.78], ground: [0.62, 0.36, 0.28] };

// The pencil lies along x, tip at the origin. Hexagon and cone cut each other, which gives the scallops for free.
const pencilShape = /* glsl */ `
vec2 shape(vec3 w){vec3 p=tumble(w);p.yz*=rot(.32);
  vec2 h=abs(p.yz);float hex_=smax(h.y*.866+h.x*.5,h.x,.05)-.30;float r=length(p.yz),cone=r*.976-p.x*.218;
  float lead=max(r-.085,-9.);float d=max(hex_,cone);d=max(d,-p.x+.05);d=smax(d,.09-p.x+r*.4,.03);
  return vec2(d*.9,cone>hex_-.004?(p.x<.40?3.:2.):1.);}
float relief(float id,vec3 w){vec3 p=tumble(w);if(id>2.5)return .0016*noise3(p*vec3(20.,90.,90.));if(id>1.5)return .0009*sin(atan(p.z,p.y)*46.+3.*noise3(p*5.))+.004*fbm3(p*vec3(4.,40.,40.));return .0006*noise3(p*30.);}`;
const pencilMat = /* glsl */ `
Mat material(float id,vec3 w,vec3 n){vec3 p=tumble(w);
  if(id>2.5)return Mat(hex(0x2c2c34),.72,.75,0.,0.);
  if(id>1.5){float g=fbm3(p*vec3(2.2,26.,26.));return Mat(mix(hex(0xd89a5c),hex(0xf6cf96),g),.3,.18,0.,.12);}
  vec3 c=mix(hex(0x0b6f68),hex(0x0f8f80),.5+.5*sin(p.x*.4));float band=smoothstep(.012,.0,abs(abs(p.x-5.4)-.10)-.03);c=mix(c,hex(0xf2c14e),band);return Mat(c,.95,.95,0.,.05);}`;
// A shaving: a ribbon wound into a cone, wood inside, a scalloped lacquer edge outside.
const curlShape = /* glsl */ `
vec2 shape(vec3 w){vec3 p=tumble(w);float a=atan(p.y,p.x)+3.14159,r=length(p.xy),d=9.,id=0.;
  for(int i=0;i<3;i++){float A=a+6.28318*float(i);float lim=u_turns*6.28318;float g=.030*A,cs=.80,sn=.60;
    float s=r*sn+p.z*cs,k=r*cs-p.z*sn-g-.05;k+=.010*sin(A*16.)*smoothstep(.2,1.,s);                                  // pleats
    float edge=.98+.055*abs(sin(A*2.6));float e=max(max(abs(k)-.010,max(s-edge,.24+.05*sin(A*3.)-s)),max((A-lim)*.4*r,-(A-.05)*r));
    if(e<d){d=e;id=s/edge;}}
  return vec2(d*.6,id);}
float relief(float id,vec3 w){vec3 p=tumble(w);return .004*sin(atan(p.y,p.x)*70.)*smoothstep(.2,.8,id);}`;
const curlMat = /* glsl */ `
Mat material(float id,vec3 w,vec3 n){vec3 p=tumble(w);float a=atan(p.y,p.x);vec3 c=mix(hex(0xe2ab6e),hex(0xffe0b0),noise1(a*26.)*.6+.4*noise3(p*vec3(9.,9.,3.)));
  float rim=smoothstep(.925,.94,id);c=mix(c,hex(0x0d8276),rim);return Mat(c,mix(.3,.85,rim),mix(.15,.6,rim),0.,mix(.38,.1,rim));}`;
const pencil = (stage, at, unit, tilt) => stage.solid({ shape: pencilShape, material: pencilMat, at, unit, spin: [0, 0, tilt], eye: [0, 0.12, 1], distance: 14, reach: 9, step: 0.85, steps: 260, ...LIGHT });
const curl = ([at, unit, spin, turns, blur = 0]) => (stage) => stage.piece((s) => s.solid({ shape: curlShape, material: curlMat, uniforms: { turns }, at, unit, spin, reach: 1.5, step: 0.7, steps: 260, ...LIGHT }), { blur, shadow: blur ? undefined : { dx: unit * 0.10, dy: unit * 0.18, blur: unit * 0.13, color: 'rgba(110,30,10,.36)' } });

// The drawn line: many short graphite strokes along one path, darker where the hand slowed down.
const stroke = (stage, pts, width) => stage.draw((c) => { const r = random(5), n = noise(9), P = new Path2D(); const at = (t) => { const k = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), u = t * (pts.length - 1) - k, g = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))], h = (j) => { const [a, b, d, e] = [g(k - 1)[j], g(k)[j], g(k + 1)[j], g(k + 2)[j]]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); }; return [h(0), h(1)]; };
  for (let i = 0; i < 5200; i++) { const t = r(), [x, y] = at(t), w = width * (0.62 + 0.55 * fbm(n, t * 9)) * Math.min(1, t * 14 + 0.25), o = (r() + r() - 1) * w; c.fillStyle = `rgba(44,34,44,${0.10 + r() * 0.34})`; c.beginPath(); c.ellipse(x + (r() - 0.5) * 6, y + o, 1.2 + r() * 5, 0.5 + r() * 1.1, (r() - 0.5) * 0.3, 0, 7); c.fill(); } });
const dust = (stage, [x, y], k) => stage.draw((c) => { const r = random(8); for (let i = 0; i < 260; i++) { const a = r() * 6.283, d = (r() ** 2.2) * 170 * k; c.fillStyle = `rgba(40,30,40,${0.25 + r() * 0.5})`; c.beginPath(); c.ellipse(x + Math.cos(a) * d * 1.25, y + 8 * k + Math.abs(Math.sin(a)) * d * 0.55, (0.6 + r() ** 3 * 3.4) * k, (0.5 + r() ** 3 * 2.2) * k, r() * 3, 0, 7); c.fill(); } });

export const layers = {
  art: {
    quality: 0.88,
    views: {
      wide: { tip: [796, 632], unit: 318, tilt: 0.36, line: [[62, 640], [230, 622], [420, 634], [590, 616], [716, 632], [822, 620]], width: 12, k: 1,
        curls: [[[1016, 760], 122, [0.9, 0.3, 0.4], 1.5], [[1268, 700], 168, [-0.7, 0.5, 1.9], 1.8], [[1496, 640], 96, [0.7, -0.8, 3.0], 1.3], [[770, 214], 92, [0.6, 0.7, 4.0], 1.4], [[1420, 840], 330, [0.8, -0.4, 0.9], 1.6, 9]] },
      tall: { tip: [150, 452], unit: 142, tilt: 0.75, line: [[-130, 470], [-40, 452], [50, 464], [110, 452], [158, 446]], width: 6, k: 0.5, curls: [[[214, 430], 50, [0.9, 0.3, 0.4], 1.5], [[322, 396], 68, [-0.7, 0.5, 1.9], 1.8], [[52, 316], 44, [0.6, 0.7, 4.0], 1.4]] },
    },
    draw(stage, { tip, unit, tilt, line, width, k, curls }) {
      backdrop(stage, { stops: ['#ffe6cc', '#f8b58a', '#e58a62'], from: [0.12, 0.05] });
      stroke(stage, line, width); dust(stage, tip, k);
      stage.piece((s) => pencil(s, tip, unit, tilt), { shadow: { dx: 26 * k, dy: 74 * k, blur: 30 * k, color: 'rgba(120,34,10,.42)' } });
      for (const c of curls) curl(c)(stage);
    },
  },
  kit: { size: [256, 256], draw: (stage) => curl([[128, 128], 92, [0.9, 0.3, 0.4], 1.6])(stage) },
};
