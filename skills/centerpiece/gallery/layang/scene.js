// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const sky = /* glsl */ `
vec4 paint(vec2 at){
  vec2 u=at/u_page;u.y=1.-u.y;vec3 c=mix(hex(0xffb184),hex(0xffe3c0),smoothstep(0.,.34,u.y));c=mix(c,hex(0xbfe2f2),smoothstep(.28,.62,u.y));c=mix(c,hex(0x63b0e6),smoothstep(.55,1.08,u.y));
  vec2 q=vec2(at.x/u_page.y,u.y)*vec2(1.5,3.6);float a=fbm2(q+.8*vec2(fbm2(q*1.3+3.),fbm2(q*1.3+8.))),b=fbm2(q+vec2(.05,.10)+.8*vec2(fbm2(q*1.3+3.05),fbm2(q*1.3+8.1))),low=smoothstep(.62,.12,u.y)*.9+.05;
  c=mix(c,mix(hex(0xf7b49c),hex(0xfffaf0),clamp(.6+3.2*(a-b),0.,1.)),smoothstep(.60-.20*low,.88-.12*low,a+.16*low)*.78*low);
  return vec4(c+vec3(1.,.6,.3)*.25*exp(-3.4*length((u-vec2(.5,.10))*vec2(1.,1.7))),1.);}`;
const shape = /* glsl */ `
vec2 shape(vec3 p){
  p.y-=.33;float x=length(p.xz),a=atan(p.z,p.x)+.18;const float H=1.22,R=1.,r=.20;
  vec2 q=vec2(x,p.y+H);float b=(r-R)/H,s=sqrt(1.-b*b),k=dot(q,vec2(-b,s)),d=k<0.?length(q)-r:k>s*H?length(q-vec2(0,H))-R:dot(q,vec2(s,b))-r;
  d+=.030*pow(abs(cos(a*8.)),4.)*smoothstep(1.02,.7,p.y)*smoothstep(.1,.4,x)-.012;vec2 o=vec2(max(d,-(p.y+1.36)),1.);
  vec3 m=vec3(abs(p.x),p.y,abs(p.z));float rope=sdSegment(m,vec3(.12,-1.34,.12),vec3(.115,-1.66,.115))-.0075;if(rope<o.x)o=vec2(rope,3.);
  float basket=sdRoundBox(p-vec3(0,-1.76,0),vec3(.115,.09,.115),.03)-.005*sin(p.y*170.)*sin((p.x+p.z)*120.);if(basket<o.x)o=vec2(basket,2.);
  float rim=length(vec2(max(abs(p.x),abs(p.z))-.122,p.y+1.675))-.018;if(rim<o.x)o=vec2(rim,3.);return o;}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){
  p.y-=.33;if(id>2.5)return matte(hex(0x5a2f1a));if(id>1.5)return clay(hex(0xb8743a),p);
  float gore=floor((atan(p.z,p.x)+.18)/6.28318*16.+.5),down=p.y<-.25?1.8+(-.25-p.y)*.95:acos(clamp(p.y/1.02,-1.,1.)),k=mod(gore+floor(down*3.6),4.);
  vec3 c=k<.5?hex(0xf0452f):k<1.5?hex(0xffb11f):k<2.5?hex(0xfff1d6):hex(0x0e8a8c);if(down<.26)c=hex(0xf0452f);if(p.y<-1.2)c=hex(0x7a2418);
  Mat m=icing(c);m.shine=.35;m.gloss=.5;return m;}`;
const balloon = (stage, at, unit) => stage.solid({ shape, material, at, unit, eye: [0, -0.52, 10], distance: 10, reach: 3, step: 0.85,
  light: [-0.75, 0.35, 0.62], sun: [2.0, 1.68, 1.36], sky: [0.82, 0.95, 1.1], ground: [1.0, 0.68, 0.55] });

export const layers = {
  art: {
    views: { wide: { at: [800, 335], unit: 212 }, tall: { at: [195, 288], unit: 140 } },
    draw(stage, { at, unit }) { stage.shader(sky, { page: stage.safe }, { aa: 1 }); balloon(stage, at, unit); },
  },
  kit: { size: [256, 256], draw: (stage) => balloon(stage, [128, 119], 80) },
};
