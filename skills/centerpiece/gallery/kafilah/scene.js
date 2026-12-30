// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const desert = /* glsl */ `
float dune(vec2 p){vec2 w=p+vec2(5.5*noise2(p*.075+1.),4.*noise2(p*.09+8.));float t=fract(w.x*.060+.22*w.y*.060+1.9*noise2(w*vec2(.03,.085)+1.)),a=t<.7?t/.7:(1.-t)/.3;return t<.7?a*a*(1.9-.9*a):a*a*(1.6-.6*a);}
float height(vec2 p){return 3.6*(.35+1.25*noise2(p*.055+3.))*dune(p)+.9*noise2(p*.11+20.);}
float ripples(vec2 p){return height(p)+.0022*sin((p.x+.55*p.y+.8*noise2(p*.7)+4.*noise2(p*.2))*26.)*noise2(p*.4+5.);}
vec3 sky(float y,vec2 at){vec3 c=mix(hex(0xffc58c),hex(0xe8735f),smoothstep(.47,.525,y));c=mix(c,hex(0xa33e68),smoothstep(.505,.64,y));c=mix(c,hex(0x4a2463),smoothstep(.72,1.02,y));
  float d=length(at-u_sunAt);c+=vec3(1.,.55,.25)*.38*exp(-d/u_unit*6.);return mix(c,vec3(1.,.93,.74)*1.05,smoothstep(u_disc+1.,u_disc-1.,d));}
vec4 paint(vec2 at){
  vec2 u=(at-u_center)/u_unit;vec3 ro=vec3(4.,7.2,6.),rd=normalize(vec3(u.x,-u.y-.045,1.18)),l=normalize(vec3(.88,.34,.16));
  vec3 c=sky(.5-u.y,at);if(rd.y>.12)return vec4(c,1.);
  float t=2.;bool hit=false;for(int i=0;i<1300;i++){vec3 p=ro+rd*t;float d=p.y-height(p.xz);if(d<.0012*t){hit=true;break;}t+=max(d*.075,.0004*t);if(t>190.)break;}
  if(hit){
    vec3 p=ro+rd*t;float e=.012+.0009*t;vec3 n=normalize(vec3(ripples(p.xz-vec2(e,0))-ripples(p.xz+vec2(e,0)),2.*e,ripples(p.xz-vec2(0,e))-ripples(p.xz+vec2(0,e))));
    float s=1.,k=.12+.25*hash2(gl_FragCoord.xy);for(int i=0;i<240;i++){vec3 q=p+l*k+vec3(0,.02,0);float d=q.y-height(q.xz);s=min(s,10.*d/k);k+=clamp(d*.22,.03+.009*k,.7);if(s<0.||k>60.)break;}
    float df=max(dot(n,l),0.);df*=smoothstep(0.,.10,df)*smoothstep(0.,1.,clamp(s,0.,1.));
    vec3 sand=mix(hex(0xe98a52),hex(0xf2a766),noise2(p.xz*.3))*(.95+.10*hash2(floor(gl_FragCoord.xy/2.)));
    vec3 k2=sand*(vec3(2.3,1.72,1.2)*df+vec3(.30,.13,.27)*(.5+.6*n.y)+vec3(.15,.056,.056)*max(-n.z,0.));
    c=mix(k2,mix(hex(0xf79a78),hex(0xffcf98),exp(-7.*pow((at.x-u_sunAt.x)/1600.,2.))),1.-exp(-pow(t*.0125,1.7)));}
  return vec4(c,1.);}`;

export const layers = {
  art: {
    views: { wide: { center: [800, 450], unit: 900, sunAt: [1037, 407], disc: 65 }, tall: { center: [150, 520], unit: 844, sunAt: [262, 474], disc: 42 } },
    draw: (stage, v) => stage.shader(desert, v, { aa: 1 }),
  },
  kit: { size: [256, 256], draw(stage) {
    stage.shader(desert, { center: [128, 150], unit: 420, sunAt: [168, 122], disc: 26 }, { aa: 1 });
    stage.draw((c) => { c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); });
  } },
};
