// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { linear } from '/engine/canvas.js';

const shape = /* glsl */ `
vec2 shape(vec3 p){
  float a=atan(p.z,p.x),l=length(p.xz);const float R=.64,r=.365;vec2 q=vec2(l-R,p.y*1.08);
  vec2 o=vec2(length(q)-r+.012*(fbm3(p*5.)-.5),1.);
  // Icing: a slightly fatter ring, cut off along a wavy line.
  float edge=.02+.055*sin(a*5.+u_seed)+.05*sin(a*8.+1.+u_seed)+.03*sin(a*13.+u_seed*2.);
  float ice=smax(length(q)-r-.036,edge*(q.x>0.?1.:.6)-p.y,.07);if(ice<o.x)o=vec2(ice,2.);
  if(ice<.12&&p.y>.05){const float N=26.;for(int j=0;j<4;j++){
    float off=hash1(float(j)+u_seed),g=(a/6.28318+off)*N,near=floor(g);
    for(int w=0;w<2;w++){float id=near+float(w)*(fract(g)>.5?1.:-1.),h=hash2(vec2(mod(id,N),float(j)+u_seed*7.));if(h<.30)continue;
      float aa=((id+.5+.5*(hash1(h*91.)-.5))/N-off)*6.28318,b=.42+.72*float(j)+.35*(hash1(h*57.)-.5),th=h*40.;
      vec3 er=vec3(cos(aa),0,sin(aa)),et=vec3(-sin(aa),0,cos(aa)),up=er*cos(b)+vec3(0,sin(b),0),tb=-er*sin(b)+vec3(0,cos(b),0),c=er*R+up*(r+.045),d=et*cos(th)+tb*sin(th);
      float s=sdSegment(p,c-d*.045,c+d*.045)-.0165;if(s<o.x)o=vec2(s,3.+floor(hash1(h*33.)*5.));}}}
  return o;}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){
  if(id<1.5)return pastry(mix(mix(hex(0xd98a3a),hex(0xb5601e),fbm3(p*4.)),hex(0xf6d79a),smoothstep(.10,.0,abs(p.y+.03))),p);
  if(id<2.5)return icing(u_icing);
  float k=id-3.;return icing(k<.5?hex(0xfff6e6):k<1.5?hex(0xffc62e):k<2.5?hex(0x38c6b4):k<3.5?hex(0x5b6bff):hex(0xff4f5e));}`;
const donut = (stage, icing, seed, k = 1) => stage.solid({ shape, material, uniforms: { icing, seed }, at: [165 * k, 165 * k], unit: 150 * k, eye: [0, 7.6, 2.7], distance: 8, reach: 1.6,
  light: [-0.55, 0.95, -0.35], sun: [1.65, 1.5, 1.36], sky: [0.84, 0.84, 0.96], ground: [0.45, 0.4, 0.55] });

export const layers = {
  art: { draw(stage) { const [w, h] = stage.safe, [ox, oy] = stage.origin; stage.fill(linear(stage.ctx, w * 0.7, -oy, w * 0.3, h + oy, [[0, '#e9e0ff'], [0.45, '#b9c8ff'], [1, '#7f9bf5']])); } },
  pink: { size: [330, 330], draw: (s) => donut(s, '#ff6fa3', 3) },
  cocoa: { size: [330, 330], draw: (s) => donut(s, '#5a2a17', 6) },
  kit: { size: [256, 256], draw: (s) => donut(s, '#ff6fa3', 3, 256 / 330) },
};
