import { radial } from '/engine/canvas.js';

// One U-shaped line, thickened into a square bar with rounded edges, then a round stem.
const shape = /* glsl */ `
vec2 shape(vec3 p){
  float R=.52,H=2.16,line=p.y>0.?abs(abs(p.x)-R):abs(length(p.xy)-R);
  vec2 q=vec2(max(line-.150,p.y-H),abs(p.z)-.17);
  float bar=length(max(q+.11,0.))+min(max(q.x,q.y)+.11,0.)-.11;
  float stem=max(length(p.xz)-.115-.05*smoothstep(-.95,-.60,p.y),p.y+.55);
  return vec2(smin(bar,stem,.12)*.9,1.);}`;
const material = 'Mat material(float id,vec3 p,vec3 n){return Mat(vec3(.78,.84,.92)*(.94+.10*noise3(p*vec3(5.,70.,5.))),.9,1.,1.,0.);}';
/** The fork with its prongs inside the circle [x, y, r]. The stem runs on below it. fit.mjs and check.mjs measure this. */
export const object = (stage, [x, y, r]) => stage.solid({ shape, material, at: [x, y], unit: r / 2.16, eye: [0.16, -0.16, 1], distance: 12, reach: 5, step: 0.7,
  light: [-0.6, 0.7, 0.6], sun: [1.5, 1.3, 1.15], sky: [0.98, 0.98, 1.04], ground: [1.5, 0.6, 0.42] });

// Below the first screen: the pins and strings the fork is held against, seen from above. Three strings to a note.
const pinblock = /* glsl */ `
float row(float i){return -1.55+i*.34+floor(i/3.)*.34;}
vec2 shape(vec3 p){
  vec2 o=vec2(max(p.y-1.45,.25),1.);
  for(int k=0;k<9;k++){float i=float(k),z=row(i),x=-3.35+mod(i,3.)*.62+.10*floor(i/3.);vec3 q=p-vec3(x,0.,z);
    if(abs(q.z)>.75)continue;
    float r=length(q.xz),a=atan(q.z,q.x),pin=max(r-.105,abs(q.y-.1)-.95);pin=smax(pin,-(max(abs(q.x),abs(q.z))-.05-.4*step(q.y,.75)),.01);
    float top=max(max(abs(q.x),abs(q.z))-.075,abs(q.y-1.18)-.16);pin=min(pin,top);
    float coil=length(vec2(r-.135,mod(q.y+a/6.28318*.075,.075)-.0375))-.034;coil=max(coil,abs(q.y-.32)-.20);
    float along=q.x,s=length(vec2(q.y-.30,q.z-.13))-.030;s=max(s,-along);
    if(pin<o.x)o=vec2(pin,1.);if(coil<o.x)o=vec2(coil,2.);if(s<o.x)o=vec2(s,2.);}
  o.x*=.7;return o;}`;
const metal = 'Mat material(float id,vec3 p,vec3 n){if(id<1.5)return Mat(vec3(.44,.50,.62)*(.92+.12*noise3(p*vec3(30.,4.,30.))),.7,.7,.25,0.);return Mat(vec3(.93,.80,.60),.88,1.,1.,0.);}';

export const layers = {
  strings: { size: [1600, 560], scale: 1.25, quality: 0.8,
    draw(stage) {
      const s = stage.blank(); s.solid({ shape: pinblock, material: metal, at: [640, 268], unit: 118, eye: [0, 1, 0.34], distance: 15, reach: 11, steps: 260, step: 0.8, aa: 2,
        light: [-0.5, 0.9, 0.2], sun: [1.6, 1.35, 1.2], sky: [1.0, 0.9, 0.92], ground: [0.9, 0.3, 0.24] });
      stage.shadow(s, { dx: 16, dy: 26, blur: 10, color: 'rgba(60,4,16,.5)' }).put(s);
    },
  },
  art: {
    views: { wide: { object: [645, 574, 457.92] }, tall: { object: [243, 288, 208.656] } },
    draw(stage, { object: o }) {
      const [x, y, r] = o, reach = Math.hypot(...stage.bleed) * 0.62;
      stage.fill(radial(stage.ctx, x, y - r * 0.51, reach, [[0, '#ffdcc0'], [0.3, '#ffab7e'], [0.72, '#f27c55'], [1, '#e05a3c']]));
      object(stage, o);
    },
  },
  kit: { size: [256, 256], draw: (stage) => object(stage, [128, 150, 142.56]) },
};
