import { backdrop, contact } from '/engine/canvas.js';

// STARTER OBJECT: a hand bell. It shows how turned metal and wood are built. Replace shape, relief and material with your object.
// The object fills a ball of radius 1 around (0,0,0): x to the right, y up, z towards you.
const shape = /* glsl */ `
float bell(float y){return .17+.27*smoothstep(.16,-.10,y)+.12*smoothstep(-.1,-.7,y)+.24*smoothstep(-.52,-.95,y);}                     // radius at each height
vec2 shape(vec3 p){
  float r=length(p.xz);
  float body=max(r-bell(p.y),max(p.y-.16,-.92-p.y))*.62; body=max(body,-(max(r-bell(p.y)+.06,p.y-.02))*.62);  // hollow inside
  body=smin(body,length(vec2(r-bell(-.90)+.02,p.y+.90))-.045,.04);                                            // the thick lip
  body=min(body,length(vec2(r-bell(-.52),p.y+.52))-.022);                                                     // a raised ring
  float grip=max(r-(.085+.055*sin(3.1*(p.y-.22))),max(p.y-.80,.12-p.y))*.8; grip=smin(grip,length(p-vec3(0,.86,0))-.158,.05);
  float collar=length(vec2(r-.12,p.y-.19))-.05;
  vec2 o=vec2(min(body,collar),1.); if(grip<o.x)o=vec2(grip,2.); return o;}
// Height you could feel: an engraved wave and a slightly uneven casting on the metal, grain on the wood.
float relief(float id,vec3 p){
  if(id>1.5)return .004*fbm3(p*vec3(26.,3.,26.));
  float a=atan(p.z,p.x),wave=abs(p.y+.70-.035*sin(a*14.));
  return -.010*smoothstep(.016,.004,wave)*step(abs(p.y+.70),.07)+.0010*noise3(p*11.);}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){ if(id<1.5)return metal(hex(0xe2a63c),.82,p); return wood(hex(0x7c3418),p); }`;
export const object = (stage, [x, y, r]) => stage.solid({ shape, material, at: [x, y], unit: r, turn: -0.14,
  eye: [0, 0.22, 1], light: [-0.6, 0.8, 0.7], sun: [1.6, 1.45, 1.25], sky: [0.78, 0.8, 0.86], ground: [0.34, 0.2, 0.14], step: 0.75, steps: 260 });

export const layers = {
  art: {
    quality: 0.88, // smooth grounds show steps below this
    views: /*VIEWS*/,
    draw(stage, { object: o, onLetters }) {
      backdrop(stage, /*GROUND*/);
      if (!o) return;
      // The shadow on the floor. An object that stands on the headline has no floor.
      if (!onLetters) contact(stage, o, { color: '/*SHADE*/', y: 0.93, width: 0.95 });
      object(stage, o);
    },
  },
  kit: { size: [256, 256], draw: (stage) => object(stage, [128, 128, 116]) },
};
