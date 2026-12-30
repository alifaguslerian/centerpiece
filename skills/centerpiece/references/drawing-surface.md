# Drawing surfaces

For things that are flat, sliced open, seen from straight above, or nothing but material: citrus, agate, coffee, chocolate, wood, skin, water. One function gives the colour of every pixel, so it renders quickly and stays razor sharp.

```js
stage.shader(/* glsl */ `
vec4 paint(vec2 at){ … return vec4(color, alpha); }`, { center: [330, 300], radius: 565 });
```

- `at` is in page pixels with **y pointing down**. Move and scale it first: `vec2 p=(at-u_center)/u_radius;`
- Every uniform you pass arrives as `u_<name>`: a number, a `'#hex'` colour, 2 to 4 numbers, or a **picture** (a canvas, an image or another stage). Read a picture with `ink(u_name, uv)`, where uv runs from 0 to 1, or a stage with `onStage(u_name, at)`.
- There is no blur inside a shader. Blur a stage first with `stage.blank().put(other, { filter: 'blur(8px)' })` and pass both.
- Return alpha 0 where there is nothing. Then the gradient from `stage.fill()` shows through.
- `{ aa: 2 }` is the default and right for hard edges. Use `{ aa: 1 }` for soft, slow pictures.
- The noise, `cells` and `hex` helpers are the same as in `drawing-solid.md`.

## Think in distances

Nearly every surface is one distance, asked several questions. Work out how far a pixel is from the thing that matters, such as a centre, an edge or a hollow. Bend that distance with noise. Then let it choose the colour, the edge, the shadow and the height. Because everything reads the same number, the parts agree with each other.

A clean edge: `smoothstep(-px, px, d)`, where `px` is one page pixel in your units.

## Recipes

Each block is a complete `paint` for a 256 × 256 layer. `recipes-surface.webp` shows them in this order.

**A lit height map** (porcelain, wax, embossing, seals, buttons). Write a height, take its slope, light it. This is the most useful one.

```glsl
float height(vec2 p){float r=length(p);return 26.*smoothstep(108.,98.,r)-20.*smoothstep(84.,74.,r)+7.*sin(r*.42)*smoothstep(70.,60.,r)*smoothstep(8.,20.,r);}
vec4 paint(vec2 at){
  vec2 p=at-128.,e=vec2(.8,0);float r=length(p);
  vec3 n=normalize(vec3(height(p-e.xy)-height(p+e.xy),height(p-e.yx)-height(p+e.yx),2.*e.x)),l=normalize(vec3(-.55,-.7,.75));
  float lit=max(dot(n,l),0.),spark=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),70.);
  vec3 c=hex(0x2f8f83)*(.35+.85*lit)+.7*spark;
  return vec4(c,smoothstep(109.,107.,r));}
```

**Bands** (agate, wood, shells, contour lines, marbling). One distance, bent by noise, looked up in a list of colours.

```glsl
vec4 paint(vec2 at){
  vec2 p=(at-vec2(110.,140.))/128.;p+=.16*(vec2(fbm2(p*2.),fbm2(p*2.+7.))-.5);
  float d=length(p*vec2(1.,1.2))+.10*(fbm2(p*4.+3.)-.5),b=d*9.,i=floor(b),f=fract(b);
  vec3 a=mix(hex(0x5b2a12),hex(0xe9b872),hash1(i+2.)),k=mix(hex(0x5b2a12),hex(0xe9b872),hash1(i+3.));
  vec3 c=mix(a,k,smoothstep(.70,1.,f))*(.90+.16*noise2(vec2(d*160.,1.)));
  return vec4(c,1.);}
```

**Cells** (juice sacs, leather, scales, cracked mud, foam, honeycomb). `cells(p, jitter)` returns the nearest distance, the second nearest, and the cell's id. The difference between the two is the wall. Stretch `p` first and the cells turn into fibres or sacs.

```glsl
vec4 paint(vec2 at){
  vec4 k=cells(at/34.,.85);float wall=k.y-k.x,v=hash2(k.zw+5.);
  vec3 c=mix(hex(0xb5482a),hex(0xf0a35c),v);c*=.72+.40*smoothstep(0.,.5,wall);
  c=mix(hex(0x3a1410),c,smoothstep(.03,.10,wall));return vec4(c,1.);}
```

**Cracks** (glaze, ice, old paint, dry earth, stone paving). The difference between the two distances above gives walls of uneven width. For cracks, measure the true distance to the border.

```glsl
float crack(vec2 p){vec2 g=floor(p),near=vec2(0);float best=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y),r=k+.5+.8*(hash22(g+k)-.5)-(p-g);if(dot(r,r)<best){best=dot(r,r);near=r;}}
  float d=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 k=vec2(x,y),r=k+.5+.8*(hash22(g+k)-.5)-(p-g),v=r-near;if(dot(v,v)>1e-4)d=min(d,dot(.5*(r+near),normalize(v)));}
  return d;}
vec4 paint(vec2 at){
  vec2 p=at/52.+.10*vec2(noise2(at*.06),noise2(at*.06+9.)),l=vec2(-.03,-.04);float d=crack(p),lip=crack(p+l)-crack(p-l);
  vec3 c=mix(hex(0x8f6b4c),hex(0xc2a07a),fbm2(at*.05))*(.92+.16*noise2(at*.7));
  c*=1.-2.2*lip*smoothstep(.25,.03,d);c=mix(hex(0x2a1a10),c,smoothstep(.015,.05,d));return vec4(c,1.);}
```

**A ball without raymarching** (planets, eyes, pearls, marbles, mirror balls). Inside a circle, the height of the sphere gives the direction it faces.

```glsl
vec4 paint(vec2 at){
  vec2 p=(at-128.)/112.;float r2=dot(p,p);if(r2>1.)return vec4(0);
  vec3 n=vec3(p,sqrt(1.-r2)),l=normalize(vec3(-.6,-.6,.55));
  vec2 map=vec2(atan(n.x,n.z),asin(n.y));
  vec3 base=mix(hex(0xc4552f),hex(0xf4c98f),smoothstep(.3,.7,fbm2(vec2(map.x*1.2,map.y*9.)+.8*fbm2(map*3.))));
  float lit=smoothstep(-.08,.9,dot(n,l));
  return vec4(base*(.05+1.05*lit)+.10*hex(0xffb27a)*pow(1.-n.z,3.)*lit,smoothstep(1.,.985,sqrt(r2)));}
```

**Wet** (melted chocolate, paint, lacquer, oil). Hardly any colour. All of it is one soft window reflected in a slow height map.

```glsl
float h(vec2 p){p+=.9*vec2(noise2(p*1.3),noise2(p*1.3+4.));return .5+.5*sin(p.x*2.4+p.y*3.6);} // noise2, not fbm2: wet things are smooth
vec4 paint(vec2 at){
  vec2 p=at/110.,e=vec2(.01,0);vec3 n=normalize(vec3(h(p-e.xy)-h(p+e.xy),h(p-e.yx)-h(p+e.yx),.05));
  vec3 r=reflect(vec3(0,0,-1),n);float k=dot(r,normalize(vec3(-.45,-.65,.6))),window=smoothstep(.86,.98,k)+.25*smoothstep(.3,.9,k);
  vec3 c=hex(0x8a1836)*(.16+.95*n.z*n.z)+hex(0xffd2c4)*.62*window;return vec4(c,1.);}
```

**Real metal** (jewellery, instruments, locks, tools, medals). An extra, for one case only: people must believe in the object itself before they buy, and smooth metal would make it look like a toy. Everywhere else the lit height map above is the look of this skill, and it is the better one. Put the reason in `PLAN.md` under Technique.

Import it with `import { FINE_METAL } from '/engine/finemetal.js'` and pass `FINE_METAL + code`. This is a door-bell plate:

```glsl
vec4 paint(vec2 at){
  vec2 p=(at-128.)/112.,light=vec2(-.6,-.75);place(p,light);float r=length(p),px=.012;vec2 g=p/max(r,1e-4),round=vec2(-g.y,g.x);
  // plate: straight brushing, thin polished edge
  float d=r-.96;vec3 c=mix(brushed(facing(vec2(0)),vec2(1,0),NICKEL,.13,.34,hairlines(p.y,p.x,48.)),polished(facing(g*.28),NICKEL,.05),edge(d,.03));
  // ring: polished and rounded. It rests on the plate, so the plate darkens beside it
  float k=(r-.52)/.09;c*=resting(abs(length(p+light*.03)-.52)-.09,.03);c=mix(c,polished(facing(g*k*.7),GOLD,.08),1.-smoothstep(-px,px,abs(k)*.09-.09));
  // button: turned on a lathe. The bright wedges come by themselves
  vec3 b=mix(brushed(facing(vec2(0)),round,STEEL,.20,.75,hairlines(r,atan(p.y,p.x),110.)),polished(facing(g*.28),STEEL,.05),edge(r-.38,.025));
  c=mix(c*resting(length(p+light*.02)-.38,.03),b,1.-smoothstep(-px,px,r-.38));
  return vec4(develop(c),1.-smoothstep(-px,px,d));}
```

- **Give neighbours different finishes:** brushed beside polished beside matte. One finish everywhere is what makes a toy.
- **`facing(lean)` is the direction a part leans to:** `vec2(0)` is flat, and an outer edge leans away from the middle. If an edge is bright on the side away from the light, turn the sign around.
- **Edges are thin:** `edge(d, w)` with `w` near .01 to .03. A wide round edge is an inflatable one.
- **Colours stay dark:** use the constants, or something darker. Paint, enamel and stones beside the metal should be deeper than you think.
- **Fewer parts, better made.** Put polished parts on a dark, matte ground, and let each one rest on the next with `resting`.
- It costs time to draw and bytes to store. Lower `quality` if the picture passes 300 KB.

## Making room for words

Tell the shader where the words are, and calm the picture there: `quiet: [x, y, halfWidth, halfHeight]`.

```glsl
float calm=smoothstep(1.25,.35,length((at-u_quiet.xy)/u_quiet.zw)); // 1 behind the words, 0 away from them
c=mix(c,c*.35,calm);                                                // or thin out the drops, lower the waves, dim the light
```

Change what the object does there: a deeper fold, fewer drops, a longer shadow. A dark blur laid on top looks like a dark blur.

## When it looks wrong

| You see | Cause | Do |
| --- | --- | --- |
| Clip art | No height, only flat colour | Light a height map, add one sharp highlight |
| A toy, where people must trust the real thing | Soft reflection, fat round edges, bright pure colours | The recipe Real metal |
| Static | Noise finer than two page pixels | Lower the frequency, or fade it with distance |
| Everything in focus and nothing to look at | Same contrast everywhere | Let one third of the object fall into shadow |
| Dents look like bumps | Light from below | Keep the light above. y points down here, so its y is **negative** |
| A visible grid | `floor()` cells without jitter | Raise jitter to .7, or bend `p` with noise first |
| Dull, grey mixes | Colours that skipped `hex()` | Use `hex()`, so mixing happens in linear light |
