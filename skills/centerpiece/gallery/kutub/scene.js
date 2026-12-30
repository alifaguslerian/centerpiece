// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const sea = /* glsl */ `
float surface(float x){return u_water+2.2*sin(x*.021)+1.6*sin(x*.047+1.);}
vec3 deep(float d){return mix(mix(hex(0x13799a),hex(0x0d5a88),smoothstep(0.,.35,d)),hex(0x062347),smoothstep(.25,1.,d));}
`;
const backdrop = sea + /* glsl */ `
vec4 paint(vec2 at){
  float w=surface(at.x);if(at.y<w){float u=clamp(at.y/u_water,0.,1.);vec3 c=mix(hex(0x9fcbe4),hex(0xfde6d6),u);return vec4(mix(c,hex(0xffc9b0),.5*smoothstep(.7,1.,u)),1.);}
  float d=(at.y-w)/u_depth;vec3 c=deep(d);
  c+=vec3(.5,.95,1.)*.10*smoothstep(.45,.9,noise2(vec2((at.x-u_berg.x)/(1.+d*1.5)/90.,d*.3)+4.))*max(1.-d,0.);
  return vec4(c+vec3(.7,1.,1.)*.40*exp(-(at.y-w)*.16),1.);}`;
const berg = sea + /* glsl */ `
float hull(vec3 p,float seed,vec3 s){p/=s;float d=-1e3;for(int i=0;i<26;i++){float f=float(i)+.5,y=1.-2.*f/26.,r=sqrt(1.-y*y),t=f*2.39996+seed;
  d=max(d,dot(p,normalize(vec3(r*cos(t),y,r*sin(t))+.35*(vec3(hash1(f+seed),hash1(f+seed+40.),hash1(f+seed+80.))-.5)))-(.86+.20*hash1(f*1.7+seed)));}return d*min(s.x,min(s.y,s.z));}
float ice(vec3 p){
  vec3 q=p+.22*(vec3(fbm3(p*1.1),fbm3(p*1.1+4.),fbm3(p*1.1+8.))-.5);
  float d=hull(q-vec3(0,-1.28,0),3.,vec3(1.62,1.45,1.2));d=smin(d,hull(q-vec3(.55,-2.15,.1),8.,vec3(.95,1.15,.8)),.28);d=smin(d,hull(q-vec3(-.62,-1.75,.25),14.,vec3(.85,1.10,.8)),.24);
  d=smin(d,min(hull(q-vec3(-.10,.12,-.05),21.,vec3(.56,.95,.5)),hull(q-vec3(.50,-.02,.1),5.,vec3(.55,.55,.5))),.12);if(d>.25)return d-.08;
  float cracks=abs(fbm3(p*vec3(2.6,1.3,2.6)+2.)-.47),flutes=abs(noise3(p*vec3(9.,1.6,9.))-.5);
  return d+.17*smoothstep(.075,0.,cracks)*.55+.05*flutes+.10*(fbm3(p*3.2)-.5)-.016*noise3(p*17.);}
vec4 paint(vec2 at){
  vec3 ro=vec3((at.x-u_berg.x)/u_unit,(u_berg.y-at.y)/u_unit,6.);float t=2.;bool hit=false;
  for(int i=0;i<190;i++){float d=ice(ro-vec3(0,0,t));if(d<.0018){hit=true;break;}t+=d*.55;if(t>9.)break;}if(!hit)return vec4(0);
  vec3 p=ro-vec3(0,0,t),l=normalize(vec3(-.62,.66,.48));vec2 e=vec2(.006,0);vec3 n=normalize(vec3(ice(p+e.xyy)-ice(p-e.xyy),ice(p+e.yxy)-ice(p-e.yxy),ice(p+e.yyx)-ice(p-e.yyx)));
  float df=max(dot(n,l),0.),s=1.,k=.05,a=0.,g=1.;for(int i=0;i<26;i++){float d=ice(p+n*.01+l*k);s=min(s,8.*d/k);k+=clamp(d,.03,.2);if(k>3.)break;}s=clamp(s,0.,1.);
  for(int i=1;i<5;i++){float h=.07*float(i);a+=(h-ice(p+n*h))*g;g*=.7;}a=clamp(1.-1.5*a,0.,1.);
  float w=surface(at.x),up=w-at.y;
  if(up>0.){vec3 c=vec3(1.02,.90,.79)*df*s+mix(hex(0x5f9ac6),hex(0xbfe0f0),.5+.5*n.y)*a*.72;return vec4(mix(c,hex(0x74c5df),.35*smoothstep(26.,0.,up)),1.);}
  float d=-up/u_depth;vec3 c=mix(hex(0xb8f4f6),hex(0x3aa6d6),smoothstep(0.,.75,d))*(.26+.95*df*mix(.5,1.,s)+.22*max(n.y,0.))*mix(.45,1.,a);
  return vec4(mix(c,deep(d),.10+.74*smoothstep(.05,1.02,d))+vec3(.6,1.,1.)*.28*exp(up*.10),1.);}`;

export const layers = {
  art: {
    views: { wide: { berg: [1170, 338], unit: 152, water: 338, depth: 562 }, tall: { berg: [205, 294], unit: 93, water: 294, depth: 500 } },
    draw(stage, v) { stage.shader(backdrop, { berg: v.berg, water: v.water, depth: v.depth }, { aa: 1 }); stage.shader(berg, v, { aa: 1 }); },
  },
  kit: { size: [256, 256], draw: (stage) => stage.shader(berg, { berg: [128, 74], unit: 47, water: 74, depth: 420 }) },
};
