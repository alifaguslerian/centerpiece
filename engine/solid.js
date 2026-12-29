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
#ifdef REAL
  if(m.metal>.5){_keep(vec3(dot(n,rt),dot(n,up),dot(n,eye)),p,m,ao,sh,t);return vec4(vec3(0),1.);}
#endif
  return finish(_expose(c),p,n,t);}
`;
// `real: true`: metal that has to pass for the real thing, in two steps. First the solid is drawn once and leaves its directions, places and colours behind.
export const REAL_KEEP = /* glsl */ `vec4 _k0,_k1,_k2;void _keep(vec3 n,vec3 p,Mat m,float ao,float sh,float t){_k0=vec4(n,1.+t);_k1=vec4(p,m.gloss);_k2=vec4(m.color,floor(clamp(m.soft,0.,1.)*63.)+floor(clamp(ao,0.,1.)*63.)*64.+floor(clamp(sh,0.,1.)*63.)*4096.);}`;
// Then this looks at the neighbours of every point. Where the surface turns outward there is a thin bright edge, where it turns inward a cloth never reaches.
// The reflection comes from finemetal.js: windows with hard edges, black between them. The agent draws none of this.
export const REAL_SHADE = /* glsl */ `
vec4 at_(sampler2D s,ivec2 q){return texelFetch(s,clamp(q,ivec2(0),textureSize(s,0)-1),0);}
vec4 shade(ivec2 q,vec2 page){
  vec4 a=at_(k0,q),lit=at_(k3,q);if(a.w<.5)return lit;
  vec4 b=at_(k1,q),c=at_(k2,q);vec3 n=normalize(a.xyz),p=b.xyz;float bits=c.w,soft=mod(bits,64.)/63.,ao=mod(floor(bits/64.),64.)/63.,sh=floor(bits/4096.)/63.,gloss=b.w;
  float out_=0.,in_=0.,R=max(u_edge*u_unit*_scale*2.,1.6);vec3 side=vec3(0);
  for(int ring=1;ring<=2;ring++)for(int i=0;i<8;i++){float w=float(i)*.7854+float(ring)*.39,r=R*float(ring)*.5;vec2 d=vec2(cos(w),sin(w));vec4 k=at_(k0,q+ivec2(round(d*r)));
    float gap=(k.w-a.w)*u_unit*_scale*2./r;                                       // how far behind or in front of us the neighbour lies
    if(k.w<.5||gap>2.2){out_+=.75;side+=vec3(d,.3);}else if(gap<-2.2)in_+=.8;
    else{float turn=dot(normalize(k.xyz)-n,vec3(d,0.));if(turn>0.){out_+=min(turn,.9);side+=k.xyz*turn;}else in_+=min(-turn,.9);}}
  out_=smoothstep(.9,3.4,out_);in_=smoothstep(.6,4.5,in_);
  vec2 u=(page-u_at)/u_unit;place(u*.8,u_from);
  vec3 g=vec3(u_way.x,-u_way.y,u_way.z);vec3 v=normalize(vec3(n.x,-n.y,n.z)+(vec3(noise3(p*4.),noise3(p*4.+9.),noise3(p*4.+21.))-.5)*.12+(vec3(noise3(p*1.7+5.),noise3(p*1.7+31.),.5)-.5)*.34*smoothstep(.75,1.,gloss));
  vec3 o=normalize(u_grain-1e-4),t1=normalize(cross(o,vec3(.31,.52,.79)));float line=hairlines(dot(p,t1),dot(p,o),62.)*smoothstep(.02,.3,soft),rough=clamp(mix(.46,.045,gloss)+.12*(fbm3(p*6.)-.45),.03,.6);
  vec3 metal=pow(c.rgb,vec3(1.12))*.86,m=soft>.02?brushed(v,normalize(g.xy+1e-4),metal,rough*.8,.12+.62*soft,line):polished(v,metal,rough);
  if(out_>.01){vec3 e=normalize(n+.62*normalize(side+vec3(0,0,.001)));m=mix(m,polished(vec3(e.x,-e.y,e.z),mix(metal,vec3(1.,.97,.92),.16),.07)*1.1+metal*(.12+.30*max(dot(normalize(side.xy+1e-4),vec2(u_from.x,-u_from.y)/length(u_from)),0.)),out_*.85);}
  m*=mix(1.,.36,in_)*mix(.45,1.,ao)*mix(.70,1.,sh)*(.93+.14*noise3(p*11.));m=mix(m,m*vec3(.80,.68,.56),in_*.7);
  return vec4(develop(m),1.);}`;

export const SOLID_DEFAULTS = {
  at: [800, 450], unit: 200, eye: [0, 0.25, 1], distance: 9, reach: 3,
  light: [-0.55, 0.85, 0.65], sun: [1.25, 1.12, 1.0], sky: [0.6, 0.64, 0.7], ground: [0.5, 0.4, 0.4],
  step: 0.7, steps: 200, turn: 0, spin: [0, 0, 0],
};
