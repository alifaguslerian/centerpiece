// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const ball = /* glsl */ `
vec3 lamp(float t){t=fract(t);return t<.2?hex(0xff2f7d):t<.4?hex(0xff8a1e):t<.55?hex(0xffd23a):t<.72?hex(0x8b3bff):t<.86?hex(0x27c7ff):hex(0xffffff);}
vec3 room(vec3 d){vec3 c=mix(hex(0x2a0630),hex(0xc21e5c),smoothstep(-.8,.7,d.y+d.x*.3));c=mix(c,hex(0xff7a2a),smoothstep(.2,1.,-d.x*.6+d.y*.4)*.8);
  for(int i=0;i<13;i++){float f=float(i);float s=dot(normalize(d),normalize(vec3(hash1(f+1.)*2.-1.,hash1(f+31.)*2.-.8,hash1(f+61.)*1.6-.4)));c+=lamp(hash1(f+90.))*(2.6*smoothstep(.955,.992,s)+.35*smoothstep(.7,1.,s));}return c;}
vec4 paint(vec2 at){
  vec2 u=at/u_page,q=(at-u_center)/u_radius;q.y=-q.y;float r=length(q);const float TILT=.30,LEAN=.34,ROWS=34.;
  vec3 c=vec3(0);float alpha=u_wall;
  if(u_wall>0.){
    c=mix(hex(0xb03c18),hex(0xa01048),smoothstep(0.,.55,u.x*.75+u.y*.25+.08));c=mix(c,hex(0x4a0f55),smoothstep(.42,1.05,u.x*.65+u.y*.55));
    vec2 g=vec2(atan(q.y,q.x)*22./6.28318,log(max(r,.2))*4.6);g.x+=.5*mod(floor(g.y),2.);vec2 i=floor(g);float h=hash2(vec2(mod(i.x,22.),i.y)+3.),b=.10+.10*h;vec2 z=fract(g)-.5;z.x*=1.25;
    float quiet=1.-.94*smoothstep(1.15,.75,length((at-u_quiet.xy)/u_quiet.zw));
    c+=lamp(hash1(h*31.))*smoothstep(.30+b,.30-b,max(abs(z.x)*1.15,abs(z.y))+.21*length(z))*step(.42,h)*.34*smoothstep(1.,1.35,r)*smoothstep(4.4,1.4,r)*quiet;
    c+=hex(0xff5a8a)*.50*exp(-max(r-1.,0.)*3.2)*quiet;c*=1.-.62*smoothstep(170.,40.,at.y);}
  if(r<1.004){
    vec3 n=vec3(q,sqrt(max(0.,1.-r*r))),m=n;m.xy=rot(-TILT)*m.xy;m.yz=rot(-LEAN)*m.yz;
    float la=asin(clamp(m.y,-1.,1.))/3.14159*ROWS,row=floor(la),lat=(row+.5)/ROWS*3.14159,cols=max(3.,floor(2.*ROWS*cos(lat))),lo=(atan(m.x,m.z)/6.28318+.5)*cols,col=floor(lo),lon=((col+.5)/cols-.5)*6.28318;
    vec2 id=vec2(col,row),in_=vec2(fract(lo),fract(la))-.5;vec3 t=vec3(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon));t=normalize(t+.075*(vec3(hash2(id),hash2(id+7.),hash2(id+19.))-.5));
    t.yz=rot(LEAN)*t.yz;t.xy=rot(TILT)*t.xy;
    vec3 d=reflect(vec3(q*.12,-1.),t)+.10*vec3(in_,0.),k=room(d)*(.55+.6*hash2(id+40.));k+=vec3(1.,.95,.9)*2.2*smoothstep(.985,.999,dot(normalize(d),normalize(vec3(-.45,.62,.55))));
    float edge=min(.5-abs(in_.x),.5-abs(in_.y));k*=1.+.25*smoothstep(.13,.07,edge)*sign(in_.y-in_.x);k=mix(hex(0x1a0618),k,smoothstep(.02,.075,edge));
    k*=mix(.38,1.08,smoothstep(-.75,.75,dot(n,normalize(vec3(-.6,.65,.45)))))*mix(.45,1.,smoothstep(0.,.35,n.z));
    float e=smoothstep(1.0025,.9985,r);c=mix(c,k,e);alpha=max(alpha,e);}
  return vec4(c,alpha);}`;

export const layers = {
  art: { quality: 0.74,
    views: { wide: { center: [1225, 452], radius: 392, quiet: [380, 500, 560, 420] }, tall: { center: [212, 278], radius: 196, quiet: [190, 660, 330, 220] } },
    draw: (stage, v) => stage.shader(ball, { ...v, page: stage.safe, wall: 1 }),
  },
  kit: { size: [256, 256], draw: (stage) => stage.shader(ball, { center: [128, 128], radius: 120, quiet: [0, 0, 1, 1], page: [256, 256], wall: 0 }) },
};
