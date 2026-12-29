import { backdrop } from '/engine/canvas.js';

// STARTER OBJECT: the end of a felled log, seen straight on. It shows how flat, cut things are built: distance from the centre,
// angle, and what belongs to each ring. Replace the body of paint() with your object.
const cut = /* glsl */ `
vec4 paint(vec2 at){
  vec2 p=(at-u_center)/u_radius;float a=atan(p.y,p.x),px=1.5/u_radius;
  float edge=.93+.030*sin(a*3.+1.)+.018*sin(a*5.+4.)+.014*(noise2(vec2(cos(a),sin(a))*7.)-.5);    // no log is a circle
  vec2 heart=vec2(-.10,.06);float r=length(p)/edge,t=mix(length(p-heart),r,smoothstep(.0,.9,r));    // rings start off-centre
  t+=.022*(fbm2(p*4.+3.)-.5)+.006*sin(a*9.);
  float rough=.020*(noise2(vec2(a*14.,3.))-.5)+.012*(noise2(vec2(a*42.,9.))-.5);
  float inside=smoothstep(px,-px,r+rough-1.);
  float shade=u_shadow*.5*smoothstep(1.12,.90,length(p-vec2(.045,.075))/edge);vec4 o=vec4(u_shade,shade);
  // Growth rings: slow and dark, then quick and pale, never the same width twice.
  float k=t*23.+2.2*noise1(t*9.)+.3*(noise2(p*5.)-.5),f=fract(k),late=smoothstep(.45,.96,f)*smoothstep(1.,.965,f);
  vec3 wood=mix(hex(0xf0c98c),hex(0xb9763a),late*.75);
  wood=mix(wood,hex(0x9a5427),.55*smoothstep(.62,.18,t)*(.7+.3*noise1(floor(k))));                  // the darker heartwood
  wood*=.90+.16*noise2(vec2(a*95.,t*5.))+.06*noise2(p*150.);                                       // rays and saw marks
  float saw=noise2(vec2(dot(p,vec2(.94,.34))*70.,dot(p,vec2(-.34,.94))*2.));wood*=.95+.10*saw;
  for(int i=0;i<4;i++){float ca=hash1(float(i)+2.)*6.283,len=.35+.5*hash1(float(i)+9.),d=abs(sin(a-ca))*t+.012*(noise1(t*14.+float(i)*7.)-.5);
    wood*=1.-.80*step(0.,cos(a-ca))*smoothstep(.012*(1.-t/len)+.002,.0,d)*step(t,len);}              // drying cracks
  float bark=smoothstep(.925,.945,r+.8*rough);vec3 skin=mix(hex(0x3b2417),hex(0x83583a),noise2(vec2(a*30.,r*26.)))*(.6+.8*noise2(vec2(a*70.,r*50.)));
  wood=mix(wood,mix(hex(0xe0a35c),skin,smoothstep(.945,.955,r+.8*rough)),bark);
  wood*=1.10+.24*dot(normalize(vec2(-.6,-.8)),p);                                                   // the light comes from the upper left
  o.rgb=mix(o.rgb,wood,inside);o.a=max(o.a,inside);return o;}`;
const object = (stage, [x, y, r], shadow = 1) => stage.shader(cut, { center: [x, y], radius: r, shadow, shade: '/*SHADE*/' });

export const layers = {
  art: {
    quality: 0.88, // smooth grounds show steps below this
    views: /*VIEWS*/,
    draw(stage, { object: o }) {
      backdrop(stage, /*GROUND*/);
      if (o) object(stage, o);
    },
  },
  kit: { size: [256, 256], draw: (stage) => object(stage, [128, 128, 122], 0) },
  /*LETTER*/
};
