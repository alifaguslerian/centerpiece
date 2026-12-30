// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const latte = /* glsl */ `
float line2(vec2 p,vec2 a,vec2 b){vec2 k=p-a,h=b-a;return length(k-h*clamp(dot(k,h)/dot(h,h),0.,1.));}
float heart(vec2 p){p.x=abs(p.x);if(p.x+p.y>1.)return length(p-vec2(.25,.75))-.35355;vec2 a=p-vec2(0,1),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
const vec2 HA=vec2(450.,-190.),HB=vec2(604.,-255.); // handle
float height(vec2 p){float r=length(p),d=line2(p,HA,HB),h=d<33.?sqrt(33.*33.-d*d)*.85:0.,k=(r-505.)/21.;return abs(k)<1.?max(h,sqrt(1.-k*k)*21.+14.):r<505.?14.:h;}
vec4 paint(vec2 at){
  vec2 p=(at-u_center)/u_k;float r=length(p);
  float a=max(.62*smoothstep(590.,500.,length(p-vec2(38,46))),.55*smoothstep(62.,18.,line2(p-vec2(30,38),HA,HB)))*u_shadow;
  float edge=min(r-526.,line2(p,HA,HB)-33.),cover=smoothstep(.6,-.6,edge);vec3 c=hex(0x5a2208);if(edge>1.)return vec4(c,a);
  vec2 e=vec2(.7,0);vec3 n=normalize(vec3(height(p-e.xy)-height(p+e.xy),height(p-e.yx)-height(p+e.yx),1.4)),l=normalize(vec3(-.55,-.72,.75));float df=max(dot(n,l),0.);
  vec3 b=hex(0xfffaf0)*(.42+.62*df)*mix(vec3(1.,.93,.86),vec3(1),df);b+=.5*pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),60.);b+=hex(0xe08a45)*.22*max(dot(n.xy,vec2(.6,.75)),0.);
  if(r>526.)b*=mix(.62,1.,smoothstep(526.,560.,r));
  if(r<485.){
    b=mix(b,hex(0xf6e6d2)*(.62+.30*dot(p/r,vec2(.6,.78))),smoothstep(486.,482.,r)); // inside wall
    float rim=466.+1.5*sin(atan(p.y,p.x)*7.);
    if(r<rim+1.){
      vec2 q=p/466.;q.y=-q.y;q+=.030*(vec2(fbm2(q*3.),fbm2(q*3.+9.))-.5);float x=abs(q.x),y=q.y;
      vec3 crema=mix(hex(0xa55a20),hex(0xc98140),fbm2(q*3.4+2.));crema=mix(crema,hex(0x6a2f10),.9*smoothstep(.70,1.,r/466.))*(.9+.2*fbm2(q*26.));
      float leaf=1.-pow(x/.66,2.)-pow((y+.06)/.68,2.),wave=sin((y-.86*x+.30*x*x)*31.+1.2+.8*(fbm2(q*5.)-.5));
      float h=heart(vec2(x,y-.545)*3.7),m=smoothstep(-.16,.16,wave-mix(.15,-.35,smoothstep(0.,.6,y)))*smoothstep(-.01,.06,leaf);
      m=max(m*smoothstep(.02,.10,h),smoothstep(.03,-.03,h));m*=1.-.92*smoothstep(.016,.004,x-.004*sin(y*20.))*step(y,.54);
      vec3 k=mix(crema,mix(hex(0xfff3e0),hex(0xf3d3a8),.55*fbm2(q*7.)),m);
      k*=1.-.62*smoothstep(rim-120.,rim+6.,length(p-vec2(22.,30.)));
      b=mix(b,k,smoothstep(rim+.8,rim-.8,r))*(1.-.35*smoothstep(4.,0.,abs(r-rim)));}}
  return vec4(mix(c,b,cover),max(a,cover));}`;
import { radial } from '/engine/canvas.js';

export const layers = {
  art: {
    views: { wide: { center: [800, 1010], k: 1 }, tall: { center: [195, 762], k: 0.56 } },
    draw(stage, { center, k }) {
      const [w, h] = stage.safe;
      stage.fill(radial(stage.ctx, w / 2, h * 1.05, Math.max(w * 0.84, h * 1.02), [[0, '#c4652a'], [0.45, '#e79a55'], [1, '#f8d3a0']]));
      stage.shader(latte, { center, k, shadow: 1 });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.shader(latte, { center: [112, 136], k: 0.2, shadow: 0 }) },
};
