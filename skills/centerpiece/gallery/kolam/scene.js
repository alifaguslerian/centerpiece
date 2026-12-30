// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

// Everything about a fish is measured along its spine: s runs 0 at the nose to 1 at the tail, t is sideways in pixels.
const pond = /* glsl */ `
const float R=338.,LEN=455.,WIDE=62.;
vec3 along(vec2 p,float a0,float seed){float a=mod(atan(p.y,p.x)-a0+3.14159,6.28318)-3.14159,s=a*R/LEN;return vec3(s,length(p)-R-15.*sin(s*5.2+seed)*smoothstep(.1,1.,s),length(p));}
float girth(float s){return s<=0.?-1.:WIDE*2.5*pow(s,.43)*pow(max(.93-s,0.),.86);}
float body(float s,float t){return s<-.05||s>.9?-40.:girth(clamp(s,0.,.9))-abs(t);}
float tail(float s,float t,float seed,out float ray){float u=(s-.77)/.44;ray=0.;if(u<0.||u>1.3)return -40.;t+=26.*sin(u*2.6+seed)*u;float w=WIDE*(.20+1.22*pow(u,.85));ray=t/w;return min(w-abs(t),(.60+.44*pow(abs(ray),1.4)+.04*sin(ray*9.)-u)*150.);}
float fin(float s,float t,float at,float len,float wd,float ang,out float ray){vec2 v=vec2((s-at)*LEN,abs(t)-girth(at)*.72);v=vec2(cos(ang)*v.x+sin(ang)*v.y,-sin(ang)*v.x+cos(ang)*v.y);float u=v.x/len;ray=0.;if(u<-.1||u>1.15)return -40.;float w=wd*sqrt(max(u,0.))*(1.-.35*u);ray=v.y/max(w,1.);return min(w-abs(v.y),(1.-.10*ray*ray-.04*sin(ray*8.)-u)*len);}
float shadow(vec2 p,float a0,float seed){const float b=15.;vec3 q=along(p,a0,seed);float r,m=smoothstep(-b,b,body(q.x,q.y));m=max(m,.75*smoothstep(-b,b,tail(q.x,q.y,seed,r)));return max(m,.7*smoothstep(-b,b,fin(q.x,q.y,.25,104.,40.,.95,r)));}
vec3 water(vec2 at){vec2 u=at/u_page;vec3 c=mix(hex(0xeaf7ee),hex(0xa9dcd6),clamp(u.y*.75+u.x*.35,0.,1.));c=mix(c,hex(0x6fbdbb),smoothstep(.55,1.35,length((u-.5)*vec2(1.5,1.35))*1.25));
  vec2 q=at/u_k*.0052;q+=.9*vec2(fbm2(q*.8),fbm2(q*.8+5.));float a=1.-abs(2.*noise2(q*1.6)-1.),b=1.-abs(2.*noise2(q*1.9+8.)-1.);return c+vec3(.9,1.,.95)*.2*pow(a*b,3.5);}
void fish(vec2 p,float a0,float seed,bool amber,inout vec3 c){
  vec3 q=along(p,a0,seed);float s=q.x,t=q.y,ray,f,a;vec3 pale=amber?hex(0xffb873):hex(0xfff3e4),warm=amber?hex(0xff8a2a):hex(0xff7a4a);
  f=fin(s,t,.25,104.,40.,.95,ray);a=smoothstep(-.6,.6,f);c=mix(c,mix(pale,warm,.25)*(.86+.14*sin(ray*17.)),a*(.80-.35*smoothstep(30.,0.,f)));
  f=fin(s,t,.58,56.,22.,.75,ray);a=smoothstep(-.6,.6,f);c=mix(c,pale*(.86+.14*sin(ray*13.)),a*.7);
  f=tail(s,t,seed,ray);a=smoothstep(-.6,.6,f);float u=(s-.77)/.44;c=mix(c,mix(warm,pale,smoothstep(0.,.6,u))*(.84+.16*sin(ray*30.)),a*(.92-.45*u));
  float w=girth(clamp(s,0.,.9));a=smoothstep(-.7,.7,body(s,t));if(a<=0.)return;
  float x=clamp(t/max(w,1.),-1.,1.);vec3 n=normalize(vec3(p/q.z*x,sqrt(max(0.,1.-x*x))*.9+.12));
  float patch_=fbm2(vec2(s*4.6,x*.62)+seed*3.7);vec3 k;
  if(!amber)k=mix(hex(0xfffaf2),hex(0xee3f16),smoothstep(.47,.50,patch_+.10*smoothstep(.22,0.,abs(s-.12))));
  else{k=mix(hex(0xff9426),hex(0xffc06a),smoothstep(.4,1.,abs(x)));k=mix(k,hex(0x22252d),smoothstep(.565,.59,patch_));}
  if(s>.17&&s<.84){vec2 g=vec2(s*LEN/10.,t/8.5);g.y+=.5*mod(floor(g.x),2.);k*=1.-.13*(1.-smoothstep(.62,.40,length(fract(g)-vec2(0.,.5))))*smoothstep(.95,.6,abs(x));}
  k*=1.-.20*smoothstep(.012,0.,abs(s-.165-.03*x*x))*smoothstep(.95,.7,abs(x));
  k*=.50+.62*max(dot(n,normalize(vec3(-.5,-.62,.75))),0.);k+=.35*pow(max(dot(n,normalize(vec3(-.35,-.45,1.))),0.),40.);
  k=mix(k,k*.72,smoothstep(3.6,.4,abs(t+sin(s*20.)))*smoothstep(.30,.36,s)*smoothstep(.68,.6,s));c=mix(c,k,a);
  vec2 e=vec2((s-.075)*LEN,abs(t)-girth(.075)*.80);c=mix(c,hex(0x11151a),smoothstep(6.2,5.2,length(e))*a);c=mix(c,vec3(1),smoothstep(2.,1.2,length(e+1.6)));}
vec4 paint(vec2 at){vec3 c=water(at);vec2 p=(at-u_center)/u_k,d=vec2(26.,40.);
  c*=1.-.40*max(shadow(p-d,u_red,1.),shadow(p-d,u_amber,4.))*vec3(1.,.72,.66);
  fish(p,u_red,1.,false,c);fish(p,u_amber,4.,true,c);return vec4(c,1.);}`;

export const layers = {
  art: {
    views: { wide: { center: [800, 464], k: 1, red: -0.8, amber: 2.34 }, tall: { center: [195, 446], k: 0.66, red: -2.24, amber: 0.9 } },
    draw: (stage, v) => stage.shader(pond, { ...v, page: stage.safe }, { aa: 1 }),
  },
  kit: { size: [256, 256], draw(stage) {
    const fish = pond.replace('vec4 paint(vec2 at){vec3 c=water(at);', 'vec4 paint(vec2 at){vec3 c=vec3(0);{vec2 p=(at-u_center)/u_k;float r;vec3 q=along(p,u_red,1.);float a=max(smoothstep(-.7,.7,body(q.x,q.y)),max(.9*smoothstep(-.6,.6,tail(q.x,q.y,1.,r)),.8*smoothstep(-.6,.6,fin(q.x,q.y,.25,104.,40.,.95,r))));c=hex(0xfff3e4);fish(p,u_red,1.,false,c);if(u_red<9.)return vec4(c,a);}');
    stage.shader(fish, { center: [-22, 128], k: 0.46, red: -0.82, amber: 0, page: [256, 256] });
  } },
};
