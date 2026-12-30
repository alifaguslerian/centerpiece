// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { linear } from '/engine/canvas.js';

// World units: x to the right, y up. drip(x, where it ends, radius at the top, radius at the neck, radius of the drop).
const honey = /* glsl */ `
float drip(vec3 p,float x,float end,float top,float neck,float drop){
  float t=clamp((p.y-2.4)/(end-2.4),0.,1.);
  float s=length(p-vec3(x,mix(2.4,end,t),0))-mix(top,neck,smoothstep(0.,1.,t));
  return smin(s,length((p-vec3(x,end,0))*vec3(1.,.86,1.))-drop,.16);}
float shape(vec3 p){
  float d=length(max(vec2(1.62-p.y+.22*sin(p.x*1.1+.7)+.12*sin(p.x*2.7),abs(p.z)-.10),0.))-.20;
  d=smin(d,drip(p,-4.2,.70,.24,.10,.18),.42);d=smin(d,drip(p,-3.05,.92,.20,.10,.155),.42);d=smin(d,drip(p,-2.3,.42,.24,.10,.18),.42);
  d=smin(d,drip(p,-1.35,1.02,.18,.09,.13),.42);d=smin(d,drip(p,-.55,.70,.22,.10,.165),.42);d=smin(d,drip(p,.52,-.35,.28,.105,.21),.42);
  d=smin(d,drip(p,1.32,.72,.20,.09,.14),.42);d=smin(d,drip(p,2.02,u_long,.34,.12,.27),.42);d=smin(d,drip(p,2.86,.18,.24,.10,.18),.42);
  d=smin(d,drip(p,3.45,.90,.2,.1,.15),.42);d=smin(d,drip(p,4.3,.35,.24,.1,.18),.42);
  return smin(d,length((p-vec3(2.02,u_long-.61,0))*vec3(1.,.9,1.))-.11,.02);}`;
const drop = 'float shape(vec3 p){return smin(length(p-vec3(0,-.25,0))-.62,length((p-vec3(0,.55,0))*vec3(1.,.55,1.))-.16,.75);}';

export const layers = {
  art: {
    views: { wide: { at: [800, 450], unit: 225, uniforms: { long: -1.32 } }, tall: { at: [-14, 330], unit: 132, uniforms: { long: -0.95 } } },
    draw(stage, place) {
      const [, h] = stage.safe, [, oy] = stage.origin;
      stage.fill(linear(stage.ctx, 0, -oy, 0, h + oy, [[0, '#ffe9a8'], [0.48, '#fff6d8'], [1, '#ffd98a']]));
      stage.liquid({ shape: honey, ...place });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.liquid({ shape: drop, at: [128, 132], unit: 128, aa: 2 }) },
};
