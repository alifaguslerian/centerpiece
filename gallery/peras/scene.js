import { linear } from '/engine/canvas.js';

// One grapefruit slice. `fruit` is shared by every layer; only where it sits and how big it is changes.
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
    float e=smoothstep(1.+px,1.-px,r);o.rgb=mix(o.rgb,k,e);o.a=max(o.a,e);}
  return o;}`;

export const layers = {
  art: {
    views: { wide: { center: [330, 300], radius: 565 }, tall: { center: [122, 342], radius: 252 } },
    draw(stage, { center, radius }) {
      const [w, h] = stage.safe, [ox, oy] = stage.origin;
      stage.fill(linear(stage.ctx, -ox, -oy, w + ox * 0.4, h + oy, [[0, '#fff59a'], [0.38, '#ffe14d'], [0.72, '#c6e44b'], [1, '#6cc04a']]));
      stage.shader(slice, { center, radius, shadow: 1 });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.shader(slice, { center: [128, 128], radius: 120, shadow: 0 }) },
};
