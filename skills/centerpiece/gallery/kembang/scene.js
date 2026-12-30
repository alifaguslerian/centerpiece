// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { backdrop, random } from '/engine/canvas.js';

// A full garden flower turned towards you. A breeze from the right lifts a few petals and carries them past the words.
const LIGHT = { light: [-0.6, 0.72, 0.75], sun: [1.85, 1.62, 1.5], sky: [1.02, 0.86, 0.94], ground: [0.86, 0.46, 0.58] };

// One petal along +x, bent like a spoon. L long, W wide, c how much it curls up.
const petal = /* glsl */ `
float petal(vec3 q,float L,float W,float c){
  float t=clamp(q.x/L,0.,1.2);q.z-=c*q.x*q.x/L-.55*q.y*q.y/W*(.4+t);q.z+=.030*sin(q.y/W*5.+t*4.)*t*t;
  float w=W*(.30+.95*t-.42*t*t*t);float out_=max(abs(q.y)-w*sqrt(max(1.-pow(max(t-.35,0.)/.65,2.6),0.)),q.x-L);out_=max(out_,-q.x);
  return max(out_*.75,abs(q.z)-.011)*.52;}`;
const rings = [[21, 1.38, 1.00, 0.20, -0.10], [21, 1.20, 0.94, 0.19, 0.02], [18, 1.02, 0.84, 0.175, 0.12], [16, 0.84, 0.72, 0.16, 0.22], [13, 0.66, 0.59, 0.14, 0.30], [10, 0.48, 0.45, 0.115, 0.36], [7, 0.28, 0.32, 0.09, 0.42]]; // petals, opening angle, length, width, curl
const flowerShape = /* glsl */ `${petal}
vec2 shape(vec3 w){vec3 p=tumble(w);float a=atan(p.y,p.x),r=length(p.xy),d=9.,id=0.;
  ${rings.map(([n, open, L, W, c], k) => `{float s=${(6.28318 / n).toFixed(5)},o=${(k * 0.37).toFixed(2)},i=floor((a+o)/s);for(int j=0;j<2;j++){float n_=i+(j==0?0.:(fract((a+o)/s)>.5?1.:-1.)),h=hash1(mod(n_,${n}.)+${k * 31}.),b=a+o-(n_+.5)*s,th=${open.toFixed(3)}+.10*(h-.5);vec3 q=vec3(cos(b)*r,sin(b)*r,p.z+${(0.05 * (6 - k) - 0.12).toFixed(3)});q.xz=vec2(q.x*sin(th)+q.z*cos(th),-q.x*cos(th)+q.z*sin(th));float e=petal(q,${L.toFixed(3)}*(.94+.12*h),${W.toFixed(3)},${c.toFixed(3)});if(e<d){d=e;id=${k}.+q.x/${(L * 1.1).toFixed(3)}*.9;}}}`).join('\n  ')}
  float core=length(p-vec3(0,0,.10))-.10;if(core<d){d=core;id=6.;}return vec2(d,id);}`;
const flowerMat = /* glsl */ `
Mat material(float id,vec3 w,vec3 n){vec3 p=tumble(w);float ring=floor(id),t=fract(id)/.9,a=atan(p.y,p.x);
  vec3 deep=mix(hex(0xe0125f),hex(0xb8064e),ring/6.),tip=mix(hex(0xff8ab2),hex(0xff3f80),ring/6.);
  vec3 c=mix(deep,tip,smoothstep(.10,.95,t));c*=.95+.10*sin(a*150.+t*3.);return Mat(c,.42,.20,0.,.62);}`;
const loose = /* glsl */ `${petal}
vec2 shape(vec3 w){vec3 q=tumble(w)+vec3(.5,0,.05);return vec2(petal(q,1.,.34,.34),q.x);}`;
const looseMat = /* glsl */ `
Mat material(float id,vec3 w,vec3 n){vec3 q=tumble(w);vec3 c=mix(hex(0xe0125f),hex(0xffa9c6),smoothstep(-.1,.85,id));c*=.95+.08*sin(q.y*90.);return Mat(c,.45,.25,0.,.45);}`;
const leafShape = /* glsl */ `
vec2 shape(vec3 w){vec3 q=tumble(w);float t=(q.x+1.)*.5;q.z-=.22*q.x*q.x-.30*abs(q.y);float d=max(length(vec2(q.x,abs(q.y)+.86))-1.32,abs(q.z)-.012)*.6;return vec2(d,1.);}
float relief(float id,vec3 w){vec3 q=tumble(w);return -.012*smoothstep(.03,.0,abs(q.y))-.006*smoothstep(.3,.0,abs(fract((q.x-abs(q.y)*.9)*5.)-.5));}`;
const leafMat = /* glsl */ `Mat material(float id,vec3 w,vec3 n){vec3 q=tumble(w);return Mat(mix(hex(0x1c6b34),hex(0x6fb045),smoothstep(-.5,.6,q.x+.4*fbm3(q*4.))),.6,.35,0.,.2);}`;

const flower = (stage, at, unit) => stage.solid({ shape: flowerShape, material: flowerMat, at, unit, spin: [0.42, 0.30, 0], eye: [0, 0.02, 1], distance: 7, reach: 1.45, step: 0.8, steps: 220, ...LIGHT });
const leaf = (stage, at, unit, spin) => stage.solid({ shape: leafShape, material: leafMat, at, unit, spin, reach: 1.3, step: 0.7, ...LIGHT });
const fly = ([at, unit, spin, blur = 0]) => (stage) => stage.piece((s) => s.solid({ shape: loose, material: looseMat, at, unit, spin, reach: 0.9, step: 0.7, ...LIGHT }), { blur });

export const layers = {
  art: {
    quality: 0.88,
    views: {
      wide: { at: [1130, 480], unit: 415, leaves: [[[1440, 800], 250, [0.4, 0.3, -0.7]], [[800, 800], 230, [0.4, -0.3, -2.3]], [[1500, 260], 210, [0.5, 0.2, 0.6]]],
        petals: [[[760, 150], 120, [0.6, 0.5, 2.6]], [[560, 214], 92, [-0.7, 0.4, 0.6]], [[372, 156], 74, [0.9, -0.5, 1.9]], [[232, 250], 56, [0.3, 0.9, -0.6]], [[640, 330], 62, [1.1, 0.3, 3.4]], [[600, 726], 84, [-0.5, 0.8, 1.1]], [[1560, 900], 330, [0.5, 0.5, 0.5], 10], [[-6, 330], 210, [0.7, -0.4, 0.9], 9]] },
      tall: { at: [232, 292], unit: 178, leaves: [[[350, 440], 104, [0.4, 0.3, -0.7]], [[92, 420], 96, [0.4, -0.3, -2.3]]], petals: [[[64, 110], 46, [0.6, 0.5, 2.6]], [[34, 214], 34, [-0.7, 0.4, 0.6]], [[348, 712], 40, [0.9, -0.5, 1.9]], [[16, 446], 100, [0.7, -0.4, 0.9], 4]] },
    },
    draw(stage, { at, unit, leaves, petals }) {
      backdrop(stage, { stops: ['#fffde6', '#fff0a0', '#f6d64c'], from: [0.16, 0.1] });
      const all = stage.blank(); for (const l of leaves) leaf(all, ...l); flower(all, at, unit);
      stage.shadow(all, { dx: unit * 0.06, dy: unit * 0.10, blur: unit * 0.09, color: 'rgba(150,80,0,.34)' }).put(all);
      for (const p of petals) fly(p)(stage);
    },
  },
  kit: { size: [256, 256], draw: (stage) => flower(stage, [128, 128], 112) },
};
