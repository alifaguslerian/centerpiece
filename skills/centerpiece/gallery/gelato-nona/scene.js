// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { linear } from '/engine/canvas.js';

const shape = /* glsl */ `
float scoop(vec3 p,vec3 c,float r,float seed){
  vec3 q=p-c;float d=length(q*vec3(1.,1.06,1.))-r;if(d>.5)return d-.2;float a=atan(q.z,q.x);
  d+=.17*(fbm3(q*vec3(3.2,7.5,3.2)+seed)-.48)+.055*abs(noise3(q*vec3(8.,17.,8.)+seed)-.5)+.018*noise3(q*36.);   // scraped surface
  float y=-.60*r+.05*sin(a*3.+seed)+.05*sin(a*7.+seed*2.);                                                          // pressed skirt
  float skirt=length(vec2(length(q.xz)-r*.90,(q.y-y)*1.15))-.155-.05*sin(a*5.+seed)-.05*(noise3(q*5.+seed)-.5)+.07*(fbm3(q*9.+seed)-.5);
  return smin(d,skirt,.12);}
float waffle(vec3 p){float a=atan(p.z,p.x)*9./6.28318;return min(abs(fract(a+p.y*1.55)-.5),abs(fract(a-p.y*1.55)-.5));}
vec2 shape(vec3 p){
  float r=length(p.xz),d=(r-.80*(p.y+2.12)/1.95)*.925;if(d<.2)d+=-.035*smoothstep(.10,.22,.30-waffle(p))+.012*noise3(p*22.);
  d=max(max(d,p.y+.10),-(p.y+2.1));d=smin(d,length(vec2(r-.80,p.y+.12))-.065+.01*noise3(p*14.),.05);vec2 o=vec2(d,1.);
  float s=scoop(p,vec3(0,.42,0),.93,2.);if(s<o.x)o=vec2(s,2.);s=scoop(p,vec3(.05,1.50,0),.80,7.);if(s<o.x)o=vec2(s,3.);return o;}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){
  if(id<1.5)return pastry(mix(hex(0xc27630),hex(0xf0b468),smoothstep(.22,.08,waffle(p))),p);
  if(id<2.5){vec3 c=mix(hex(0xf27f9b),hex(0xffb9c8),fbm3(p*vec3(5,11,5)));return fruit(mix(c,hex(0xc92348),smoothstep(.74,.82,noise3(p*vec3(11,13,11)+3.))),p);}
  vec3 c=mix(hex(0xa3c063),hex(0xd9e7a4),fbm3(p*vec3(5,11,5)+2.));
  return fruit(mix(c,mix(hex(0x5c6b23),hex(0x8a4a2a),step(.5,noise3(p*5.))),smoothstep(.76,.83,noise3(p*vec3(13,15,13)+8.))),p);}`;
const cone = (stage, at, unit) => stage.solid({ shape, material, at, unit, eye: [0, 1.37, 9.4], distance: 9.5, reach: 3.2, step: 0.55,
  light: [-0.55, 0.85, 0.65], sun: [1.75, 1.6, 1.45], sky: [0.92, 0.96, 1.0], ground: [0.8, 0.55, 0.58] });

export const layers = {
  art: {
    views: { wide: { at: [800, 475], unit: 189 }, tall: { at: [192, 432], unit: 92 } },
    draw(stage, { at, unit }, view) {
      const [w, h] = stage.safe, [ox, oy] = stage.origin, stops = [[0, '#a9efd9'], [0.34, '#dff7e6'], [0.58, '#ffeceb'], [1, '#ffb3cb']];
      stage.fill(view === 'wide' ? linear(stage.ctx, -ox, 0, w + ox, 0, stops) : linear(stage.ctx, 0, -oy, w, h + oy, stops));
      cone(stage, at, unit);
    },
  },
  kit: { size: [256, 256], draw: (stage) => cone(stage, [128, 133], 54) },
};
