// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { linear, random } from '/engine/canvas.js';
import { drops, scatter } from '/engine/effects.js';

// One grapefruit slice, shared by every layer; only where it sits and how big it is changes.
// A knife has just opened it along one membrane (u_cut), and the juice spurts out of the gap.
const slice = /* glsl */ `
vec4 paint(vec2 at){
  vec2 p=(at-u_center)/u_radius;float r=length(p),a=atan(p.y,p.x)+.12,px=1./u_radius;
  r/=1.+.006*sin(a*5.+1.)+.004*sin(a*11.);
  float shade=u_shadow*.42*smoothstep(1.10,.93,length((at-u_center-u_radius*vec2(.045,.072))/u_radius));
  vec4 o=vec4(hex(0x5a6a10),shade);
  if(r<1.+px){
    const float N=11.;float sg=6.28318/N,id=floor(a/sg),da=(fract(a/sg)-.5)*sg;id=mod(id,N);float j=hash1(id+3.);
    vec3 rind=mix(hex(0xff9a2e),hex(0xffc94a),.5+.5*noise2(p*9.))*(.93+.14*noise2(p*46.));
    vec3 pith=mix(hex(0xfff3cf),hex(0xffd9a8),.4*fbm2(p*14.)+.35*smoothstep(.955,.93,r));
    vec3 k=mix(pith,rind,smoothstep(.950,.962,r+.004*(noise2(p*40.)-.5)));
    // Segment: a wedge with rounded corners.
    float side=r*sin(sg*.5-abs(da))-.0075-.004*noise2(p*20.),outer=.905-.012*j-r,inner=r-.085-.03*j,rd=.045;
    float dd=min(min(side,outer),inner);if(side<rd&&outer<rd)dd=rd-length(max(vec2(rd)-vec2(side,outer),0.));
    // Juice sacs: cells stretched along the radius.
    vec2 g=vec2(da*r*30.+.7*sin(r*9.+j*6.)+.5*noise2(p*8.),r*7.5+j*9.+id*17.);vec4 c=cells(g,.7);float edge=c.y-c.x,v=hash2(c.zw+id*7.);
    vec3 f=mix(hex(0xd81f3e),hex(0xff5d5a),v*.75+.15);f=mix(f,hex(0xff8f7c),smoothstep(.22,.0,edge)*.55);f=mix(f,hex(0xffb59a),smoothstep(.05,0.,dd)*.55);
    f*=.86+.3*smoothstep(.95,.1,r);f+=vec3(1.,.75,.65)*.5*smoothstep(.34,.0,length(g-c.zw-.5+vec2(.18,.1)))*step(.45,v);
    k=mix(k,f,smoothstep(-.0015,.0035,dd));k*=1.+.13*dot(normalize(vec2(-.5,-.85)),p);
    float e=smoothstep(1.+px,1.-px,r);
    if(u_open>0.){vec2 way=vec2(cos(u_cut),sin(u_cut));float s=dot(p,way),t=dot(p,vec2(-way.y,way.x))+.006*sin(s*23.)*smoothstep(.95,.5,s);
      float gap=u_open*(.003+.034*pow(smoothstep(.30,1.02,s),1.6))*step(.12,s),wide=gap*2.6+.012,near=1.-smoothstep(gap,wide,abs(t));near*=step(.12,s);
      k=mix(k,k*vec3(.80,.42,.45),near*.55*smoothstep(.2,.6,s));                                                     // soaked beside the cut
      k+=vec3(1.,.80,.74)*.75*smoothstep(.006,.0,abs(abs(t)-gap-.005))*smoothstep(.0,-.004,t)*smoothstep(.25,.6,s);  // the lip that faces the light
      float in_=1.-smoothstep(gap-px*1.5,gap+px*1.5,abs(t));in_*=smoothstep(.12,.2,s);
      float q=t/max(gap,.001);                                                                                       // the two walls: flesh, pith and rind again, in shade, darkest where they meet
      vec3 wall=mix(hex(0xc4243f),hex(0xe8485a),noise2(vec2(s*34.,q*2.))*.8);wall=mix(wall,hex(0xe9c79a),smoothstep(.905,.918,s));wall=mix(wall,hex(0xd9801f),smoothstep(.955,.962,s));
      wall*=mix(.30,.92,smoothstep(.0,1.,abs(q+.25)))*(q>-.25?1.:.62);wall+=vec3(1.,.72,.68)*.55*smoothstep(.10,.0,abs(q-.45))*smoothstep(.45,.75,noise1(s*21.))*step(s,.90);k=mix(k,wall,in_);}
    o.rgb=mix(o.rgb,k,e);o.a=max(o.a,e);}
  return o;}`;

// The spurt: threads that start together at the cut, thin out, and break into drops. Drawn along +x and turned into the cut.
const g3 = (v) => (v < 0 ? `(${v.toFixed(3)})` : v.toFixed(3));
const spurtShape = (seed, n) => { const r = random(seed), threads = [], beads = [];
  for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n - 0.5) * 0.62 + (r() - 0.5) * 0.14, len = 0.16 + r() ** 1.3 * 0.62 - Math.abs(a) * 0.2, bend = (r() - 0.5) * 0.16, w = 0.0055 + r() ** 2 * 0.0095, on = (d) => [Math.cos(a) * d - Math.sin(a) * bend * d * d, Math.sin(a) * d + Math.cos(a) * bend * d * d];
    threads.push([a, len, bend, w]); beads.push([...on(len), w * (1.15 + r() * 0.5), 1.3 + r() * 0.9, a]);
    for (let d = len + 0.06 + r() * 0.05; d < 1.12 - Math.abs(a) * 0.7; d += 0.055 + r() * 0.12) { const [x, y] = on(d), side = (r() - 0.5) * 0.05 * d; beads.push([x - Math.sin(a) * side, y + Math.cos(a) * side, 0.0055 + r() ** 1.6 * 0.0165, 1.05 + r() * 0.75, a + (r() - 0.5) * 0.5]); } }
  return /* glsl */ `vec2 shape(vec3 p){p.y=-p.y;p.xy=rot(-u_way)*p.xy;float d=9.;
  ${threads.map(([a, len, bend, w]) => `{vec2 q=rot(${g3(-a)})*p.xy;float t=clamp(q.x/${g3(len)},0.,1.);q.y-=${g3(bend)}*q.x*max(q.x,0.);float e=length(vec2(q.y,p.z))-${g3(w)}*mix(2.1,.42,sqrt(t));e=max(e,max(-q.x-.12,q.x-${g3(len)}));d=smin(d,e*.8,u_web*(1.-t)+.005);}`).join('\n  ')}
  ${beads.map(([x, y, s, k, a]) => `{vec3 q=vec3(rot(${g3(-a)})*(p.xy-vec2(${g3(x)},${g3(y)})),p.z);d=smin(d,(length(q*vec3(${g3(1 / k)},1.,1.))-${s.toFixed(4)})*.85,.007);}`).join('\n  ')}
  return vec2(d,1.);}`; };
const juice = 'Mat material(float id,vec3 p,vec3 n){return Mat(u_color,.97,1.,0.,.42);}';
const wet = `vec3 _studio(vec3 d,vec3 l);
vec4 finish(vec3 c,vec3 p,vec3 n,float t){vec3 v=normalize(u_eye);float e=pow(1.-max(dot(n,v),0.),1.4),k=smoothstep(1.2,1.9,dot(_studio(reflect(-v,n),normalize(u_light)),vec3(.33)));c=mix(c,mix(u_color,vec3(1.,.55,.45),.45),.55*e)+.95*k;return vec4(c,clamp(.90+.2*e+k,0.,1.));}`;
const JUICE = '#ee2b45', LIGHT = { light: [-0.5, 0.85, 0.7], sun: [1.6, 1.5, 1.35], sky: [0.95, 0.95, 0.8], ground: [0.75, 0.65, 0.4] };
const spurt = (stage, { center: [x, y], radius, cut, jet, shadow }) => { const at = [x + Math.cos(cut) * radius * 0.97, y + Math.sin(cut) * radius * 0.97], soft = { dx: radius * 0.030, dy: radius * 0.048, blur: radius * 0.014, color: 'rgba(80,90,0,.34)' };
  stage.piece((s) => s.solid({ shape: spurtShape(jet.seed, jet.n), material: juice, finish: wet, uniforms: { color: JUICE, way: jet.way, web: 0.014 }, at, unit: jet.reach, eye: [0, 0.02, 1], reach: 1.35, step: 0.6, steps: 260, ...LIGHT }), { shadow: soft });
  scatter(stage, { from: at, start: jet.reach * 0.95, reach: jet.reach * 1.75, angle: jet.way, spread: 0.5, count: 7, size: jet.size, gap: 0.1, seed: jet.seed, avoid: [x, y, radius], kind: (s, o) => s.piece((q) => drops(q, { at: o.at, reach: 0, count: 1, size: o.size * 0.95, angle: jet.way, color: JUICE, seed: o.seed, ...LIGHT }), { shadow: soft }) });
  // The finest spray. It keeps off the words as well.
  stage.draw((c) => { const r = random(jet.seed + 3); for (let i = 0; i < 60; i++) { const d = jet.reach * (0.35 + r() * 1.5), a = jet.way + (r() + r() - 1) * 0.62, px = at[0] + Math.cos(a) * d, py = at[1] + Math.sin(a) * d, q = radius * (0.0012 + r() ** 3 * 0.0045); if (stage.words.some(([bx, by, bw, bh]) => px > bx - 12 && px < bx + bw + 12 && py > by - 12 && py < by + bh + 12)) continue; c.fillStyle = `rgba(238,48,70,${0.55 + r() * 0.4})`; c.beginPath(); c.ellipse(px, py, q * (1 + r() * 0.8), q, a, 0, 7); c.fill(); } }); };

export const layers = {
  art: {
    quality: 0.86,
    views: {
      wide: { center: [330, 300], radius: 565, cut: -0.12, jet: { way: -0.10, reach: 390, n: 7, size: 11, seed: 11 } },
      tall: { center: [96, 352], radius: 240, cut: -0.691, jet: { way: -0.78, reach: 112, n: 5, size: 5, seed: 11 } },
    },
    draw(stage, { center, radius, cut, jet }) {
      const [w, h] = stage.safe, [ox, oy] = stage.origin;
      stage.fill(linear(stage.ctx, -ox, -oy, w + ox * 0.4, h + oy, [[0, '#fff59a'], [0.38, '#ffe14d'], [0.72, '#c6e44b'], [1, '#6cc04a']]));
      spurt(stage, { center, radius, cut, jet });
      stage.shader(slice, { center, radius, shadow: 1, cut, open: 1 });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.shader(slice, { center: [128, 128], radius: 120, shadow: 0, cut: 0, open: 0 }) },
};
