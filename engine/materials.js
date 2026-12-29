// Materials for solids. Each returns a Mat; pass a base colour so the object, not the engine, owns the palette.
//   gloss 0..1  sharpness of the reflection      shine 0..1  how much it reflects
//   metal 0..1  tints the reflection             soft  0..1  light leaking through (food, wax, petals)
export const MATERIALS = /* glsl */ `
struct Mat{vec3 color;float gloss;float shine;float metal;float soft;};
Mat matte(vec3 c){return Mat(c,.1,.08,0.,.04);}
Mat glaze(vec3 c){return Mat(c,.96,1.,0.,.06);}
Mat icing(vec3 c){return Mat(c,.82,.75,0.,.16);}
Mat pastry(vec3 c,vec3 p){c*=.86+.3*fbm3(p*4.);c*=.94+.12*noise3(p*40.);return Mat(c,.22,.18,0.,.14);}
Mat clay(vec3 c,vec3 p){c*=.88+.24*fbm3(p*vec3(2.,9.,2.));c*=.92+.16*noise3(p*60.);return Mat(c,.12,.06,0.,.03);}
Mat stone(vec3 c,vec3 p){c*=.75+.5*fbm3(p*3.);return Mat(c,.2,.12,0.,0.);}
Mat paper(vec3 c,vec3 p){c*=.96+.08*noise3(p*70.);return Mat(c,.1,.05,0.,.12);}
Mat cloth(vec3 c,vec3 p){float w=sin(p.x*120.)*sin(p.y*120.);c*=.9+.1*w;return Mat(c,.05,.03,0.,.10);}
Mat ice(vec3 c,vec3 p){c=mix(c,vec3(1.),.25*fbm3(p*3.));return Mat(c,.9,.8,0.,.30);}
Mat brass(vec3 p){return Mat(hex(0xd9a441)*(.92+.16*noise3(p*vec3(6.,90.,6.))),.8,1.,1.,0.);}
Mat steel(vec3 p){return Mat(vec3(.62,.64,.67)*(.92+.16*noise3(p*vec3(6.,90.,6.))),.85,1.,1.,0.);}
// Any metal. polish 0..1 runs from cast iron to a mirror. Gold 0xe8b04a, copper 0xc9713f, silver 0xd4d8dc, iron 0x4a4d52.
Mat metal(vec3 c,float polish,vec3 p){c*=.90+.2*fbm3(p*5.);return Mat(c,mix(.35,.96,polish),mix(.55,1.,polish),1.,0.);}
Mat wood(vec3 c,vec3 p){float g=fbm3(p*vec3(14.,1.6,14.));c*=.62+.66*g;c*=.94+.12*noise3(p*vec3(90.,6.,90.));return Mat(c,.55,.35,0.,.04);}
Mat fruit(vec3 c,vec3 p){c*=.92+.16*fbm3(p*5.);return Mat(c,.6,.4,0.,.24);}
`;
