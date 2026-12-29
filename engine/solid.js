// Raymarched solids. The page writes two GLSL functions and nothing else:
//   vec2 shape(vec3 p)                        -> (distance, material id)
//   Mat  material(float id, vec3 p, vec3 n)   -> see materials.js
// and, if the surface has a texture you could feel:
//   float relief(float id, vec3 p)            -> height in world units, up to about .02: grain, pores, engraving, stitches
// Placement is separate from shape: `at` is where the world origin lands in page pixels and `unit` is how many
// page pixels one world unit covers. That split is what lets the phone layout reuse the object unchanged.
// tumble(p) turns a point by u_spin (radians around x, y, z). Call it first in shape() and in material(): the object turns and the
// light stays where it is, so many pieces can share one light.
export const TUMBLE = /* glsl */ `vec3 tumble(vec3 p){p.xy*=rot(u_spin.z);p.xz*=rot(u_spin.y);p.yz*=rot(u_spin.x);return p;}`;
export const SOLID = /* glsl */ `
vec3 _normal(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(shape(p+e.xyy).x-shape(p-e.xyy).x,shape(p+e.yxy).x-shape(p-e.yxy).x,shape(p+e.yyx).x-shape(p-e.yyx).x));}
#ifdef RELIEF
vec3 _relief(float id,vec3 p,vec3 n){vec2 e=vec2(.003,0);float h=relief(id,p);vec3 g=vec3(relief(id,p+e.xyy)-h,relief(id,p+e.yxy)-h,relief(id,p+e.yyx)-h)/e.x;return normalize(n-(g-n*dot(g,n)));}
#endif
float _shadow(vec3 p,vec3 l){float t=.03,s=1.;for(int i=0;i<40;i++){float d=shape(p+l*t).x;s=min(s,9.*d/t);t+=clamp(d*u_step,.02,.16);if(s<.01||t>4.)break;}return smoothstep(0.,1.,clamp(s,0.,1.));}
float _occlusion(vec3 p,vec3 n){float a=0.,w=1.;for(int i=1;i<6;i++){float h=.05*float(i);a+=(h-shape(p+n*h).x)*w;w*=.72;}return clamp(1.-1.9*a,0.,1.);}
// A small photo studio: a window-shaped softbox at the light, a dimmer one opposite, a dark floor. Reflections read this.
float _window(vec3 d,vec3 l,vec2 size){vec3 a=normalize(cross(l,vec3(.01,1,.02))),b=cross(a,l);float k=dot(d,l);if(k<=0.)return 0.;vec2 q=abs(vec2(dot(d,a),dot(d,b))/k)-size;return smoothstep(.06,-.06,max(q.x,q.y));}
vec3 _studio(vec3 d,vec3 l){vec3 c=mix(u_ground*.35,mix(u_sky*.75,u_sky*1.25,clamp(d.y,0.,1.)),smoothstep(-.12,.10,d.y));
  c+=u_sun*1.7*_window(d,l,vec2(.42,.55));c+=u_sky*.9*_window(d,normalize(vec3(-l.x,.3,max(l.z,.35))),vec2(.22,.6));return c;}
// Keeps a base colour recognisable in full light, and rolls highlights off instead of clipping them.
vec3 _expose(vec3 c){vec3 k=max(c-.62,0.);return min(c,.62)+.38*(1.-exp(-k/.38));}
vec4 paint(vec2 at){
  vec2 u=(at-u_at)/u_unit;u.y=-u.y;u*=rot(u_turn);
  vec3 eye=normalize(u_eye),fw=-eye,up0=abs(eye.y)>.98?vec3(0,0,-1):vec3(0,1,0),rt=normalize(cross(fw,up0)),up=cross(rt,fw);
  vec3 ro=eye*u_distance,rd=normalize(fw*u_distance+rt*u.x+up*u.y);
  float t=max(u_distance-u_reach,.05),far=u_distance+u_reach;vec2 h=vec2(0);bool hit=false;
  for(int i=0;i<int(u_steps);i++){h=shape(ro+rd*t);if(h.x<.0004*u_distance*.35){hit=true;break;}t+=h.x*u_step;if(t>far)break;}
  if(!hit)return vec4(0);
  vec3 p=ro+rd*t,n=_normal(p),l=normalize(u_light);Mat m=material(h.y,p,n);
#ifdef RELIEF
  n=_relief(h.y,p,n);
#endif
  float ndl=max(dot(n,l),0.),sh=_shadow(p+n*.012,l),ao=_occlusion(p,n),ndv=max(dot(n,-rd),0.);
  vec3 amb=mix(u_ground,u_sky,.5+.5*n.y);
  vec3 c=.66*m.color*(1.-m.metal)*(u_sun*ndl*sh+amb*ao+m.soft*u_sun*(1.-ndl)*ao);
  float fr=mix(.045,1.,pow(1.-ndv,5.))*m.shine;
  vec3 r=reflect(rd,n),env=mix(amb*.6,_studio(r,l),m.gloss);
  // Where metal mirrors the lamp itself it goes nearly white; a flat patch of its own colour would look like plastic.
  float lamp=m.metal*smoothstep(1.1,2.6,max(env.r,max(env.g,env.b)));
  c+=env*mix(vec3(fr),mix(m.color,vec3(1.,.96,.88),.62*lamp)*(.35+.65*m.shine),m.metal)*mix(.35,1.,ao);
  float hl=pow(max(dot(n,normalize(l-rd)),0.),mix(6.,140.,m.gloss));c+=u_sun*hl*m.shine*mix(.06,.30,m.gloss)*sh*(1.-m.metal);
  return finish(_expose(c),p,n,t);}
`;
export const SOLID_DEFAULTS = {
  at: [800, 450], unit: 200, eye: [0, 0.25, 1], distance: 9, reach: 3,
  light: [-0.55, 0.85, 0.65], sun: [1.25, 1.12, 1.0], sky: [0.6, 0.64, 0.7], ground: [0.5, 0.4, 0.4],
  step: 0.7, steps: 200, turn: 0, spin: [0, 0, 0],
};
