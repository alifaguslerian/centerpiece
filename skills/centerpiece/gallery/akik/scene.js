// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const agate = /* glsl */ `
vec3 band(float v){vec3 c=mix(hex(0x04211b),hex(0x0a5a47),smoothstep(.12,.36,v));c=mix(c,hex(0x17a07c),smoothstep(.36,.5,v));c=mix(c,hex(0x7fdcb8),smoothstep(.5,.63,v));return mix(c,hex(0xe9fbef),smoothstep(.63,.8,v));}
vec4 paint(vec2 at){
  vec2 u=(at-u_center)/u_unit;u.y=-u.y;
  vec2 q=u+.34*(vec2(fbm2(u*1.5+4.),fbm2(u*1.5+19.))-.5);
  float r=length(q*u_oval)+.26*(fbm2(q*2.1+7.)-.5)+.012*(fbm2(q*11.)-.5),t=r-.335;vec3 c; // t: distance outward from the hollow
  if(t>0.){
    float b=t*30.+.35*fbm2(q*4.),v=.46*noise1(b*.42+2.)+.30*noise1(b*1.7+9.)+.17*noise1(b*5.3)+.07*noise1(b*15.);
    v=.5+(v-.5)*1.75+.10*(fbm2(u*7.)-.5)-.62*smoothstep(.07,.46,t);c=band(v);
    c=mix(c,hex(0xe9a65c),.55*smoothstep(.62,.8,noise1(b*.9+31.))*smoothstep(.02,.1,t)*smoothstep(.5,.2,t));
    c*=.9+.22*fbm2(vec2(atan(q.y,q.x)*26.,t*20.));c=mix(hex(0xf6fff8),c,smoothstep(0.,.028,t));c*=1.-.45*smoothstep(.006,0.,abs(t-.034));
    c*=1.-.86*smoothstep(.10,.34,u_sky-at.y/u_unit);
  }else{
    vec4 k=cells(u*17.,1.);vec2 z=k.zw+.5+(hash22(k.zw)-.5)-u*17.;float f=hash2(k.zw),facet=.5+.5*sin(atan(z.y,z.x)*3.+f*6.28),e=smoothstep(-.17,0.,t);
    c=mix(hex(0xf4fff6),hex(0xb6e6cf),e*(.45+.75*facet*f));c*=1.-.13*e*smoothstep(.12,0.,k.y-k.x);c=mix(c,hex(0x5fb395),.5*smoothstep(-.03,0.,t));}
  return vec4(c*(1.-.3*dot(u*.62,u*.62)),1.);}`;

export const layers = {
  art: { quality: 0.74,
    views: { wide: { center: [800, 450], unit: 900, oval: [0.56, 1], sky: 0.42 }, tall: { center: [195, 440], unit: 620, oval: [1.02, 0.6], sky: 0.95 } },
    draw: (stage, v) => stage.shader(agate, v),
  },
  kit: { size: [256, 256], draw(stage) {
    stage.shader(agate, { center: [128, 128], unit: 190, oval: [0.8, 1], sky: -9 });
    stage.draw((c) => { c.globalCompositeOperation = 'destination-in'; c.beginPath(); for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.2832, r = 112 + 5 * Math.sin(a * 3 + 1) + 3 * Math.sin(a * 7); c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); });
  } },
};
