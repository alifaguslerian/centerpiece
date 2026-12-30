// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const moon = /* glsl */ `
// Craters of one size: a bowl, a raised rim, and a small central peak in the big ones.
float craters(vec3 p,float density){
  vec3 i=floor(p),f=p-i;float h=0.;
  for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec3 k=vec3(x,y,z),c=i+k;if(hash3(c+3.1)>density)continue;
    float r=.16+.34*pow(hash3(c+51.),2.),d=length(k+vec3(hash3(c+11.),hash3(c+23.),hash3(c+37.))-f)/r;
    if(d<1.9){float v=d<1.?-.75+.95*d*d*d:.20*exp(-(d-1.)*4.5);v+=.22*exp(-d*d*42.)*step(.3,r);h+=v*r;}}
  return h;}
float height(vec3 n){return .085*craters(n*2.6+4.,.55)+.055*craters(n*5.7+9.,.6)+.030*craters(n*12.+2.,.7)+.013*craters(n*26.,.75)+.030*(fbm3(n*5.)-.5);}
vec3 turn(vec3 v){v.xz=rot(-.5)*v.xz;return v;}
vec4 paint(vec2 at){
  vec2 p=(at-u_center)/u_radius;p.y=-p.y;float r=length(p);vec3 l=normalize(u_light);
  vec3 c=mix(hex(0x07080a),hex(0x1d1f25),smoothstep(0.,1.6,at.x/u_page.x+.3*at.y/u_page.y));
  vec2 g=at/9.;float s=hash2(floor(g)+5.);if(s>.987)c+=smoothstep(.13,.02,length(fract(g)-.5-.3*(hash22(floor(g))-.5)))*(s-.987)*46.;
  c+=vec3(.75,.80,.92)*.20*exp(-max(r-1.,0.)*8.)*smoothstep(-.2,1.,dot(p,l.xy));
  if(r<1.){
    vec3 n=vec3(p,sqrt(1.-r*r)),a=normalize(cross(n,vec3(0,1,.1))),b=cross(n,a);const float e=.0016;
    float h=height(turn(n)),ha=height(turn(normalize(n+a*e))),hb=height(turn(normalize(n+b*e)));
    vec3 m=normalize(n-(a*(ha-h)+b*(hb-h))/e*.9);
    float lit=pow(max(dot(m,l),0.)*smoothstep(-.10,.10,dot(n,l)),.72);
    vec3 dust=mix(vec3(.80,.78,.74),vec3(.40,.40,.42),.85*smoothstep(.42,.62,fbm3(turn(n)*1.7+2.6)))*(.88+.24*fbm3(turn(n)*9.));
    vec3 k=dust*(lit*1.4*vec3(1.,.985,.95)+vec3(.012,.014,.020)*(.35+.9*max(dot(m,normalize(vec3(-.6,.4,.7))),0.)));
    c=mix(c,k,smoothstep(1.,.9975,r));}
  return vec4(c,1.);}`;

export const layers = {
  art: { quality: 0.66,
    views: { wide: { center: [1010, 470], radius: 690, light: [0.9, 0.36, 0.02] }, tall: { center: [226, 470], radius: 350, light: [0.66, 0.74, 0.1] } },
    draw: (stage, v) => stage.shader(moon, { ...v, page: stage.safe }, { aa: 1 }),
  },
  kit: { size: [256, 256], draw(stage) {
    stage.shader(moon, { center: [128, 128], radius: 120, light: [0.7, 0.6, 0.45], page: [4000, 4000] }, { aa: 2 });
    stage.draw((c) => { c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); });
  } },
};
