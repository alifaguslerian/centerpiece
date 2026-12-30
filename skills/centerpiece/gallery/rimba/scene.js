// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const shape = /* glsl */ `
const vec3 CAP=vec3(1.42,.98,1.42);
float floorAt(vec2 p){return .30*(fbm2(p*.42+3.)-.5)+.10*(fbm2(p*2.2)-.5)-.02;}
vec2 shape(vec3 p){
  p.y+=1.05;float g=p.y-floorAt(p.xz);vec2 o=vec2((g<.15?g-.030*noise3(p*vec3(17,9,17))-.018*noise3(p*44.):g)*.8,6.);
  if(length(p-vec3(0,1.2,0))>2.3)return vec2(min(o.x,length(p-vec3(0,1.2,0))-1.9),o.x<length(p-vec3(0,1.2,0))-1.9?6.:1.);
  vec3 c=p-vec3(0,1.72,0);float x=length(c.xz),a=atan(c.z,c.x),top=sdEllipsoid(c+vec3(0,.10,0),CAP+vec3(.02*sin(a*3.+2.),0,0));
  float under=-.10+.26*(1.-x*x/1.9)-c.y+.026*abs(sin(a*46.))*smoothstep(.2,.6,x)*smoothstep(1.38,1.12,x),cap=smax(top,under,.07);
  if(cap<o.x)o=vec2(cap,under>top-.01?2.:1.);
  if(cap<.22&&c.y>-.1){float m=1e3;for(int i=0;i<34;i++){float f=float(i)+.5,y=1.-f/34.*1.02,r=sqrt(max(0.,1.-y*y)),t=f*2.39996+2.;vec3 d=vec3(r*cos(t),y,r*sin(t)),n=normalize(d/CAP),z=c-d*CAP+vec3(0,.10,0);float h=dot(z,n);
    m=min(m,length(vec2(length(z-h*n)*(1.+.07*sin(5.*atan(z.x,z.z+.001)+f)),h*2.4))-(.055+.075*hash1(f+2.))*(1.-.3*r));}m+=.03*(noise3(c*14.)-.5);if(m<o.x)o=vec2(m,3.);}
  float st=(length(p.xz)-.20-.03*sin(p.y*2.)-.14*smoothstep(.65,0.,p.y))*.85+.008*sin(atan(p.z,p.x)*22.+sin(p.y*6.))+.02*(noise3(p*vec3(9,3,9))-.5);st=max(max(st,p.y-1.9),-p.y-.4);if(st<o.x)o=vec2(st,4.);
  return o;}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){
  if(id<1.5){vec3 c=mix(hex(0xc21a12),hex(0xf0502a),fbm3(p*2.2));return Mat(mix(c,hex(0xf58a3a),.35*smoothstep(.55,0.,n.y)),.72,.5,0.,.12);}
  if(id<2.5)return Mat(hex(0xf6e8c8),.1,.03,0.,.34);if(id<3.5)return Mat(hex(0xfff4dc),.2,.1,0.,.1);if(id<4.5)return Mat(mix(hex(0xf6ead0),hex(0xcdb68a),.6*fbm3(p*vec3(6,2,6))),.1,.05,0.,.16);
  return Mat(mix(hex(0x2c5122),hex(0x86a83f),smoothstep(.3,.7,fbm2(p.xz*3.)+.25*(noise3(p*30.)-.5))),.1,.02,0.,.05);}`;
const mist = 'vec4 finish(vec3 c,vec3 p,vec3 n,float t){float f=smoothstep(6.,11.,t);return vec4(mix(c,vec3(.62,.72,.46),f*.8),1.-smoothstep(9.5,12.5,t));}';
import { radial } from '/engine/canvas.js';

const look = { eye: [0, -0.62, 6.6], distance: 6.6, step: 0.62, steps: 260, light: [0.5, 0.8, 0.45], sun: [1.9, 1.72, 1.3], sky: [0.86, 1.0, 0.82], ground: [0.5, 0.58, 0.36] };
export const layers = {
  art: {
    views: { wide: { at: [800, 470], unit: 372 }, tall: { at: [92, 456], unit: 216 } },
    draw(stage, { at, unit }) {
      const [w, h] = stage.safe;
      stage.fill(radial(stage.ctx, w * 0.62, h * 0.55, Math.hypot(...stage.bleed) * 0.56, [[0, '#fbf9da'], [0.34, '#dbe8b8'], [0.68, '#a9c896'], [1, '#84ab88']]));
      stage.solid({ shape, material, finish: mist, at, unit, reach: 6.2, aa: 1, ...look });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.solid({ shape: shape.replace('vec2 o=vec2((g<.15?g-.030*noise3(p*vec3(17,9,17))-.018*noise3(p*44.):g)*.8,6.)', 'vec2 o=vec2(9.,6.)').replace(/if\(length\(p-vec3\(0,1\.2,0\)\)>2\.3\)[^;]+;/, ''), material, at: [128, 138], unit: 74, reach: 3, ...look, eye: [0, 0.9, 6.6] }) },
};
