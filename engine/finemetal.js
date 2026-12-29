// Metal that has to pass for the real thing, for stage.shader. An extra, not the default: references/drawing-surface.md says when.
//   import { FINE_METAL } from '/engine/finemetal.js';   stage.shader(FINE_METAL + `vec4 paint(vec2 at){ … }`, …)
// What makes it real: the reflection has hard edges (a window with a bar, a strip opposite, black between), brushing smears that
// reflection across the lines, edges are thin and flat instead of round, and the colour of the metal is never brighter than the light.
export const FINE_METAL = /* glsl */ `
vec2 _on=vec2(0),_from=vec2(-.662,-.749);
// Call this first. p: where we are on the object, -1 to 1, or a flat face would mirror one single spot. from: towards the light, y down.
void place(vec2 p,vec2 from){_on=p;_from=normalize(from);}
const vec3 GOLD=vec3(.78,.48,.15),BRASS=vec3(.74,.45,.15),COPPER=vec3(.72,.33,.18),SILVER=vec3(.72,.70,.66),NICKEL=vec3(.60,.575,.53),STEEL=vec3(.50,.51,.52),BLUED=vec3(.007,.030,.095);
float _panel(vec2 q,vec2 c,vec2 b,float a,float s){q=rot(a)*(q-c);vec2 d=abs(q)-b;return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y));}
vec3 _room(vec3 r,float rough){
  vec2 o=2.*r.xy/max(1.+r.z,.15),w=vec2(-.662,-.749),q=dot(o,_from)*w+(_from.x*o.y-_from.y*o.x)*vec2(-w.y,w.x);float s=mix(.018,.60,rough);
  float win=_panel(q,vec2(-.46,-.52),vec2(.62,.44),.42,s)*(1.-.75*(1.-rough)*_panel(q,vec2(-.46,-.52),vec2(.62,.022),.42,s)),strip=_panel(q,vec2(.92,.30),vec2(.10,.80),.30,s);
  vec3 c=vec3(.050,.058,.072)+vec3(.16,.20,.25)*(1.-smoothstep(-1.2,1.1,q.y))+vec3(.34,.36,.38)*smoothstep(1.,1.7,length(q))*(1.-smoothstep(-.9,.9,q.y));
  return c+vec3(1.55,1.48,1.36)*win+vec3(.62,.72,.86)*strip+vec3(.22,.17,.12)*smoothstep(.2,1.7,q.y);}
vec3 _mirror(vec3 n){return reflect(-normalize(vec3(vec2(.10,.16)-_on,2.5)),n);}
vec3 _tint(vec3 c,vec3 n){return c+(1.-c)*pow(1.-clamp(n.z,0.,1.),5.);}
// Which way a surface leans. vec2(0) is flat; an outer edge leans away from the middle by about .28.
vec3 facing(vec2 lean){return normalize(vec3(lean,1.));}
// Polished: rough .04 is a mirror, .13 soft gold. Use it for edges, rings and rounded parts. Gems, glass and enamel: add polished(n,vec3(.08),.05) to their own colour.
vec3 polished(vec3 n,vec3 metal,float rough){return _tint(metal,n)*_room(_mirror(n),rough);}
// Brushed or turned: along is the direction of the lines, spread .15 (fine) to .75 (a wheel turned on a lathe), line comes from hairlines().
vec3 brushed(vec3 n,vec2 along,vec3 metal,float rough,float spread,float line){
  vec2 a=vec2(-along.y,along.x);vec3 s=vec3(0);float w=0.;
  for(int i=-5;i<=5;i++){float t=float(i)/5.,k=exp(-2.2*t*t);s+=k*_room(_mirror(normalize(n+vec3(a*(t*spread+line*.05),0.))),rough);w+=k;}
  return _tint(metal,n)*s/w*(1.+line*.20);}
// Lines left by the tool. across: the distance that changes from line to line. count: lines in one unit.
float hairlines(float across,float along,float count){return noise2(vec2(across*count,along*3.))+.6*noise2(vec2(across*count*2.7+9.,along*5.))-.8;}
// 1 on the thin cut edge, 0 inside. d: distance to the outline, negative inside. w: width of the edge.
float edge(float d,float w){return smoothstep(-w*1.2,-w*.8,d);}
// Dark where a part rests on another. d: its distance, asked a little further from the light.
float resting(float d,float w){return 1.-.62*(1.-smoothstep(-w*.3,w,d))-.24*(1.-smoothstep(0.,w*4.,d));}
// Last step, on the whole object: bright gold turns pale, and nothing burns out.
vec3 develop(vec3 c){c*=1.25;float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(1.03,1.,.93)*l,.45*smoothstep(.65,1.7,l));return c*(1.+c/5.)/(1.+.42*c);}
`;
