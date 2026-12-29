import { backdrop, contact } from '/engine/canvas.js';

// STARTER OBJECT: a pear. It shows how soft, matte and organic things are built. Replace shape, relief and material with your object.
// The object fills a ball of radius 1 around (0,0,0): x to the right, y up, z towards you.
const shape = /* glsl */ `
vec3 leafSpace(vec3 p){vec3 l=p-vec3(.38,.80,.10);l.xy*=rot(.28);l.yz*=rot(-.95);return l;}                  // leans towards you, so we see its face
vec2 shape(vec3 p){
  p.x+=.05*sin(p.y*2.2);                                                        // nothing that grew is straight
  float body=smin(sdEllipsoid(p-vec3(0,-.36,0),vec3(.60,.56,.60)),sdEllipsoid(p-vec3(.02,.24,0),vec3(.30,.42,.30)),.42);
  body+=.014*sin(atan(p.z,p.x)*5.+1.)*smoothstep(.3,-.9,p.y);                    // faint ribs near the bottom
  body=smax(body,-(length(p-vec3(.03,.70,0))-.075),.07);                         // the dent the stalk grows from
  vec3 q=p-vec3(.03,.60,0);q.x-=.30*q.y*q.y;
  float stalk=(length(q.xz)-(.026+.022*smoothstep(.22,.40,q.y)))*.8;stalk=max(stalk,max(q.y-.40,-q.y));
  vec3 l=leafSpace(p);l.y-=.35*l.x*l.x-.9*l.z*l.z;
  float leaf=max(length(vec2(l.x,abs(l.z)+.16))-.34,abs(l.y)-.007)*.6;
  vec2 o=vec2(body*.85,1.);if(stalk<o.x)o=vec2(stalk,2.);if(leaf<o.x)o=vec2(leaf,3.);return o;}
float relief(float id,vec3 p){
  if(id<1.5)return .0030*noise3(p*46.)+.006*fbm3(p*9.);
  if(id<2.5)return .010*fbm3(p*vec3(40.,8.,40.));
  vec3 l=leafSpace(p);return -.010*smoothstep(.02,.0,abs(l.z))-.005*smoothstep(.25,.0,abs(fract((l.x+abs(l.z)*.9)*11.)-.5));}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){
  if(id>2.5)return Mat(mix(hex(0x2f6b1e),hex(0x7fae35),fbm3(p*6.)),.55,.30,0.,.35);
  if(id>1.5)return wood(hex(0x6a4322),p);
  vec3 c=mix(hex(0xb9c23a),hex(0xe6c94a),smoothstep(-.7,.5,p.y+.3*fbm3(p*3.)));
  c=mix(c,hex(0xd9562c),0.80*smoothstep(-.25,1.15,dot(normalize(p),normalize(vec3(.75,-.05,.55)))+.45*(fbm3(p*vec3(7.,2.,7.))-.45)));   // the side that saw the sun
  float freckle=smoothstep(.70,.82,noise3(p*30.));c=mix(c,hex(0x7a5a1c),.55*freckle);
  return Mat(c,.52,.34,0.,.22);}`;
export const object = (stage, [x, y, r]) => stage.solid({ shape, material, at: [x, y + r * 0.08], unit: r * 0.92, turn: 0.08,
  eye: [0, 0.14, 1], light: [-0.6, 0.75, 0.7], sun: [1.5, 1.36, 1.18], sky: [0.7, 0.76, 0.86], ground: [0.55, 0.42, 0.36], step: 0.7, steps: 240 });

export const layers = {
  art: {
    quality: 0.88, // smooth grounds show steps below this
    views: /*VIEWS*/,
    draw(stage, { object: o, onLetters }) {
      backdrop(stage, /*GROUND*/);
      if (!o) return;
      // The shadow on the floor. An object that stands on the headline has no floor.
      if (!onLetters) contact(stage, o, { color: '/*SHADE*/', y: 0.92, width: 0.72 });
      object(stage, o);
    },
  },
  kit: { size: [256, 256], draw: (stage) => object(stage, [128, 128, 116]) },
};
