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
const fork = (stage, at, unit) => stage.solid({ shape, material, at, unit, eye: [0.16, -0.16, 1], distance: 12, reach: 5, step: 0.7,
  light: [-0.6, 0.7, 0.6], sun: [1.5, 1.3, 1.15], sky: [0.98, 0.98, 1.04], ground: [1.5, 0.6, 0.42] });

export const layers = {
  art: {
    views: { wide: { at: [645, 574], unit: 212 }, tall: { at: [243, 288], unit: 96.6 } },
    draw(stage, { at, unit }) {
      const [x, y] = at, reach = Math.hypot(...stage.bleed) * 0.62;
      stage.fill(radial(stage.ctx, x, y - unit * 1.1, reach, [[0, '#ffdcc0'], [0.3, '#ffab7e'], [0.72, '#f27c55'], [1, '#e05a3c']]));
      fork(stage, at, unit);
    },
  },
  kit: { size: [256, 256], draw: (stage) => fork(stage, [128, 150], 66) },
};
