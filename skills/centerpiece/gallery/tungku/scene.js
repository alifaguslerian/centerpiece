// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { radial } from '/engine/canvas.js';

const shape = /* glsl */ `
float profile(float y){return .50+.56*exp(-pow((y+.18)/.60,2.))-.24*smoothstep(.25,.92,y)+.24*smoothstep(.92,1.40,y)-.10*smoothstep(-1.,-1.5,y);}
float glazeEdge(float a){return -.42+.20*sin(a*2.+.6)+.13*sin(a*5.+1.)+.10*sin(a*9.+2.)-.16*pow(max(0.,sin(a*7.+4.)),6.)-.22*pow(max(0.,sin(a*3.+5.6)),10.);}
vec2 shape(vec3 p){
  float r=length(p.xz),a=atan(p.z,p.x),up=p.y-glazeEdge(a),g=smoothstep(-.012,.045,up);
  float d=r-profile(p.y)+.0035*sin(p.y*74.)+.006*sin(p.y*17.+a)-.028*g-.016*smoothstep(.10,0.,abs(up-.035)),id=g>.5?2.:1.;
  d=max(max(d,p.y-1.42),-1.50-p.y);d=max(d,-max(r-profile(p.y)+.075,.35-p.y))*.86;
  float lip=length(vec2(r-profile(1.42)+.035,p.y-1.42))-.052;if(lip<d){d=smin(lip,d,.04);id=2.;}return vec2(d,id);}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){
  if(id<1.5)return clay(hex(0xd07a4c),p);
  float d=clamp((p.y-glazeEdge(atan(p.z,p.x)))/1.7,0.,1.);
  vec3 c=mix(hex(0x0f7088),hex(0x0c3a70),smoothstep(0.,.55,d+.25*(fbm3(p*vec3(3.,1.2,3.))-.5)));
  c=mix(c,hex(0xa8dfd6),.75*smoothstep(.10,0.,d)*(.5+.5*fbm3(p*7.)));c=mix(c,hex(0x7a4a2c),.6*smoothstep(1.36,1.46,p.y));
  return glaze(mix(c,hex(0xd9efe6),.55*smoothstep(.83,.90,noise3(p*34.))));}`;
const vase = (stage, at, unit) => stage.solid({ shape, material, at, unit, eye: [0, 1.88, 9], distance: 9.2, reach: 2.6, step: 0.62,
  light: [-0.7, 0.62, 0.62], sun: [1.8, 1.6, 1.42], sky: [0.92, 0.78, 0.74], ground: [0.72, 0.4, 0.3] });

export const layers = {
  art: {
    views: { wide: { at: [942, 454], unit: 223 }, tall: { at: [206, 404], unit: 128 } },
    draw(stage, { at, unit }) {
      const [x, y] = at, reach = Math.hypot(...stage.bleed) * 0.5;
      stage.fill(radial(stage.ctx, stage.safe[0] / 2, stage.safe[1] * 0.42, reach, [[0, '#f7d3c0'], [0.5, '#e8a68f'], [1, '#c97f68']]));
      stage.draw((c) => { c.translate(x + unit * 0.08, y + unit * 1.49); c.scale(1, 0.13); c.fillStyle = radial(c, 0, 0, unit * 1.25, [[0, 'rgba(80,20,10,.85)'], [0.5, 'rgba(80,20,10,.4)'], [1, 'rgba(80,20,10,0)']]); c.beginPath(); c.arc(0, 0, unit * 1.25, 0, 7); c.fill(); });
      vase(stage, at, unit);
    },
  },
  kit: { size: [256, 256], draw: (stage) => vase(stage, [128, 126], 78) },
};
