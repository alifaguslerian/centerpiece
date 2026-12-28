// Shared GLSL. Everything here works in linear colour; the stage converts to sRGB at the end.
export const COMMON = /* glsl */ `
float hash1(float n){return fract(sin(n*127.1)*43758.5453);}
float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2  hash22(vec2 p){return vec2(hash2(p),hash2(p+71.7));}
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float noise1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash1(i),hash1(i+1.),f);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*noise2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise3(p);p=p*2.03+1.7;a*=.5;}return s;}
// Smooth union and smooth intersection. k is the width of the blend, in world units.
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
mat2  rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3  hex(int c){vec3 v=vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;return pow(v,vec3(2.2));}
vec3  toSRGB(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
// Voronoi: x = distance to nearest cell centre, y = distance to second nearest, zw = id of nearest cell.
vec4  cells(vec2 p,float jitter){vec2 g=floor(p);float a=9.,b=9.;vec2 id=g;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=g+vec2(x,y);float d=length(k+.5+jitter*(hash22(k)-.5)-p);if(d<a){b=a;a=d;id=k;}else if(d<b)b=d;}
  return vec4(a,b,id);}
// Distance helpers for solids.
float sdSegment(vec3 p,vec3 a,vec3 b){vec3 k=p-a,h=b-a;return length(k-h*clamp(dot(k,h)/dot(h,h),0.,1.));}
float sdEllipsoid(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float sdRoundBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float sdTorus(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float sdCone(vec3 p,float r0,float r1,float h){float t=clamp(p.y/h,0.,1.);return max((length(p.xz)-mix(r0,r1,t))*h/sqrt(h*h+(r1-r0)*(r1-r0)),max(-p.y,p.y-h));}
`;
