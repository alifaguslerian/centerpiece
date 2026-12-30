// Clear liquid. The page writes one GLSL function, `float shape(vec3 p)`, and says what is behind the liquid.
// Light is refracted in, loses colour with every unit it travels (`absorb`, per channel), and is refracted out.
// That is why thin edges glow and thick parts go deep: do not paint that by hand.
export const LIQUID = /* glsl */ `
vec3 _nrm(vec3 p){vec2 e=vec2(.0016,0);return normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx)));}
vec3 _behind(float y){float v=clamp(.5-y/u_tallness,0.,1.);return mix(mix(u_back0,u_back1,smoothstep(0.,.48,v)),u_back2,smoothstep(.48,1.,v));}
vec4 paint(vec2 at){
  vec2 q=(at-u_at)/u_unit;vec3 ro=vec3(q.x,-q.y,3.),rd=vec3(0,0,-1);float t=1.8;bool hit=false;
  for(int i=0;i<130;i++){float d=shape(ro+rd*t);if(d<.0008){hit=true;break;}t+=d*.75;if(t>4.6)break;}
  if(!hit){float s=shape(vec3(ro.xy+vec2(-.07,.10),0.));return vec4(u_shade,.26*smoothstep(.16,-.10,s));}
  vec3 p=ro+rd*t,n=_nrm(p),r=refract(rd,n,1./u_ior);float k=.04;
  for(int i=0;i<46;i++){float d=-shape(p+r*k);if(d<.001)break;k+=max(d*.8,.006);}
  vec3 ex=p+r*k,m=-_nrm(ex),o=refract(r,m,u_ior);if(dot(o,o)<.1)o=reflect(r,m);
  vec3 c=_behind(ex.y+o.y*1.6)*exp(-k*u_absorb)*(.70+.55*max(o.y,0.)+.32*max(-o.y,0.))*1.18+u_glow*(1.-exp(-k*3.));
  vec3 l=normalize(vec3(-.5,.72,.55)),f=reflect(rd,n);
  c+=vec3(1.,.97,.88)*(.95*smoothstep(.955,.985,dot(f,l))+.35*smoothstep(.90,.96,dot(f,normalize(vec3(.75,.25,.55)))));
  c=mix(c,_behind(f.y*1.5),(.04+.96*pow(1.-max(n.z,0.),5.))*.45);
  // A few trapped bubbles.
  vec2 g=p.xy*7.,gi=floor(g);float h=hash2(gi+3.);if(h>.80){vec2 b=g-gi-.3-.4*hash22(gi);float rr=.05+.10*hash1(h*77.);
    if(shape(vec3((g-b)/7.,0.))<-.05){c*=1.-.25*smoothstep(.03,.0,abs(length(b)-rr));c+=.32*smoothstep(rr*.45,0.,length(b+rr*.35));}}
  return vec4(c,1.);}`;
export const LIQUID_DEFAULTS = { at: [800, 450], unit: 225, tallness: 4, ior: 1.46, absorb: [0.135, 1.95, 8.4], glow: [0.13, 0.042, 0.001], shade: [0.62, 0.3, 0.02], back0: '#ffe9a8', back1: '#fff6d8', back2: '#ffd98a' };
