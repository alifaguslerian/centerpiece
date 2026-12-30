// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const chocolate = /* glsl */ `
float height(vec2 p){
  vec2 d=p-vec2(.34,.10);float r=length(d),a=atan(d.y,d.x);
  vec2 w=p+.22*vec2(sin(p.y*2.4+1.),sin(p.x*2.1+.4))+.10*(vec2(noise2(p*1.3),noise2(p*1.3+7.))-.5);
  float swirl=pow(.5+.5*sin(2.*(a+5.6*pow(r+.02,.62)+.35*sin(r*5.))),.8);
  float folds=pow(.5+.5*sin((w.x*.75+w.y*1.25)*7.5+2.2*sin(w.x*1.7)+1.4*sin(w.y*2.3+w.x)),.85);
  return mix(swirl*(.13+.05*r)*smoothstep(0.,.10,r)+.05*exp(-r*r*60.),folds*.15,smoothstep(.30,.86,r))+.07*noise2(p*1.1);}
vec4 paint(vec2 at){
  vec2 u=(at-u_center)/u_unit;u.y=-u.y;const float e=.0022;float h=height(u);
  vec3 n=normalize(vec3(height(u-vec2(e,0))-height(u+vec2(e,0)),height(u-vec2(0,e))-height(u+vec2(0,e)),2.1*e)),r=reflect(vec3(0,0,-1),n);
  float df=max(dot(n,normalize(vec3(-.55,.70,.62))),0.);
  vec3 b=mix(hex(0x2b0f06),hex(0x7d3b17),smoothstep(-.02,.30,h));b=mix(b,hex(0xb8642c),.5*smoothstep(.55,1.,df));
  vec3 c=b*(.30+1.05*df)+hex(0x5a2008)*.35*max(-n.x*.5-n.y*.6,0.);
  float s=smoothstep(.80,.97,dot(r,normalize(vec3(-.52,.66,.55))));c+=vec3(1.,.82,.66)*(.30*s*s+.11*smoothstep(.90,.995,dot(r,normalize(vec3(.70,.30,.60)))));
  // Quiet places for the words: xy is the centre, zw the reach.
  c*=1.-.66*smoothstep(1.,.15,length((at-u_quiet.xy)/u_quiet.zw));c*=1.-.72*smoothstep(1.,.2,length((at-u_corner.xy)/u_corner.zw));c*=1.-.62*smoothstep(170.,20.,at.y);
  return vec4(c,1.);}`;

export const layers = {
  art: {
    views: { wide: { center: [800, 450], unit: 900, quiet: [380, 740, 760, 420], corner: [1430, 800, 420, 260] }, tall: { center: [-10, 340], unit: 640, quiet: [190, 610, 420, 300], corner: [170, 790, 420, 190] } },
    draw: (stage, v) => stage.shader(chocolate, v, { aa: 1 }),
  },
  kit: { size: [256, 256], draw(stage) {
    stage.shader(chocolate, { center: [20, 158], unit: 300, quiet: [-900, 0, 1, 1], corner: [-900, 0, 1, 1] });
    stage.draw((c) => { c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); });
  } },
};
