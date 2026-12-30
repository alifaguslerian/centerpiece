// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

// X runs right and Y runs down from the summit, in units of u_k page pixels.
const volcano = /* glsl */ `
float slope(float X){return 372.*(1.-exp(-pow(abs(X)/250.,1.28)))+52.*exp(-pow(X/27.,2.));}
float ground(float X){return slope(X)+13.*(fbm2(vec2(X/34.+50.,3.))-.5);}
float layer(int i,float X){float f=float(i);if(i==0)return ground(X);float a=min(1.,.05+.135*f),o=11.*f+3.2*f*f;return slope(X)*(1.-a)+372.*a+o+22.*(fbm2(vec2(X/90.+f*31.,f))-.5);}
vec3 rock(int i){return i==0?hex(0x57584a):i==1?hex(0x7a5c47):i==2?hex(0x4a3a33):i==3?hex(0x8a4a30):i==4?hex(0x3f312d):i==5?hex(0x5f4238):i==6?hex(0x33282a):hex(0x221b1d);}
float seg(vec2 p,vec2 a,vec2 b){vec2 k=p-a,h=b-a;return length(k-h*clamp(dot(k,h)/dot(h,h),0.,1.));}
float magma(vec2 q){ // distance to anything molten
  float wob=26.*(fbm2(q/46.+7.)-.5),d=abs(q.x-wob)-5.5-34.*pow(clamp((q.y-u_room.y+110.)/110.,0.,1.),3.);d=max(d,max(56.-q.y,q.y-u_room.y));
  vec2 e=(q-u_room.xy)/u_room.zw;d=min(d,(length(e)-1.+.16*(fbm2(q/60.)-.5))*u_room.w);
  vec2 w=q+vec2(0.,wob);d=min(d,seg(w,vec2(0,300),vec2(128,258))-4.*(1.-clamp(w.x/140.,0.,1.)));d=min(d,seg(w,vec2(0,395),vec2(-108,350))-4.*(1.-clamp(-w.x/120.,0.,1.)));
  return min(d,seg(w,u_room.xy,u_vein)-5.);}
vec4 paint(vec2 at){
  vec2 q=(at-u_peak)/u_k;float X=q.x,Y=q.y,g=ground(X);vec3 c;
  if(Y<g){
    c=mix(hex(0xa9bbbb),hex(0xd3d8cb),smoothstep(-230.,170.,Y));c=mix(c,hex(0xecd9b4),smoothstep(120.,360.,Y));
    float a=300.-90.*fbm2(vec2(X/210.+9.,1.)),b=352.-90.*fbm2(vec2(X/150.+3.,8.));if(Y>a)c=hex(0xb4c0ba);if(Y>b)c=hex(0x97a8a2);
    float cell=floor(X/6.5),tall=(5.+13.*hash1(cell))*smoothstep(300.,360.,abs(X)+20.*hash1(cell+9.));if(g-Y<tall*(1.-2.*abs(fract(X/6.5)-.5)))c=mix(hex(0x2a3932),hex(0x3f5142),hash1(cell+3.));
    // Ash: a widening band bent by the wind, lit from the upper left.
    float s=max(X+6.,0.),mid=30.-138.*(1.-exp(-s/150.)),wide=11.+.13*s;vec2 v=q/vec2(120.,84.);v+=.7*vec2(fbm2(v*1.4+3.),fbm2(v*1.4+8.));float n=fbm2(v*2.2),n2_=fbm2(v*2.2+vec2(.10,.12));
    float body_=1.-abs(Y-mid)/wide+1.5*(n-.5),ash=smoothstep(.02,.42,body_)*step(-14.,X)*smoothstep(64.,34.,Y);
    vec3 smoke=mix(hex(0x8d8480),hex(0xf3ebde),clamp(.55+3.4*(n-n2_)-.42*(Y-mid)/wide,0.,1.));smoke=mix(smoke,hex(0xff9350),exp(-length(q-vec2(0,34))/26.)*.85);c=mix(c,smoke,ash*mix(1.,.72,smoothstep(100.,700.,s)));
    c+=hex(0xff7a2a)*.7*exp(-length(q-vec2(0,40))/20.);
  }else{
    int k=0;float near=1e3;for(int i=0;i<8;i++){float l=layer(i,X);if(Y>l)k=i;near=min(near,abs(Y-l));}
    float along=Y-slope(X)*.6;c=rock(k)*(.74+.52*fbm2(vec2(X/26.,along/7.)))*(.9+.2*hash2(floor(at*1.5)));
    if(k==1||k==3){vec4 s=cells(vec2(X,along)/(k==1?9.:15.),1.);c=mix(c,k==1?hex(0xcdb598):hex(0x3a1c12),.6*smoothstep(.2,.1,s.x)*step(.45,hash2(s.zw)));}
    c*=1.-.30*smoothstep(2.4,0.,near);c*=1.-.62*smoothstep(400.,660.,Y);
    float d=magma(q);c+=hex(0xff4a14)*(.95*exp(-max(d,0.)/9.)+.30*exp(-max(d,0.)/46.));
    if(d<0.){float hot=clamp(-d/u_room.w,0.,1.);c=mix(hex(0xe8400f),hex(0xffb03c),smoothstep(0.,.5,hot+.12*smoothstep(0.,5.,-d)));c=mix(c,hex(0xffeaa6),smoothstep(.45,1.,hot));c=mix(c,hex(0xd23c0c),.45*smoothstep(.60,.68,fbm2(q/vec2(34.,9.)))*step(u_room.y-u_room.w,Y));}}
  return vec4(c,1.);}`;

export const layers = {
  art: { quality: 0.7,
    views: { wide: { peak: [1040, 214], k: 1, room: [20, 566, 178, 56], vein: [-395, 560] }, tall: { peak: [214, 268], k: 0.62, room: [0, 800, 172, 48], vein: [-24, 790] } },
    draw: (stage, v) => stage.shader(volcano, v, { aa: 1 }),
  },
  kit: { size: [256, 256], draw(stage) {
    stage.shader(volcano, { peak: [118, 66], k: 0.36, room: [0, 420, 120, 44], vein: [0, 420] });
    stage.draw((c) => { c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); });
  } },
};
