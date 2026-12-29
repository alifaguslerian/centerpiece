# Drawing solids and clear liquids

For anything with volume: food, pottery, fruit, tools, stones, plants. You describe a shape as a distance, and the engine handles camera, light, shadow, reflection and tone.

Contents: [the two functions](#the-two-functions) · [materials](#materials) · [placing and lighting](#placing-and-lighting) · [recipes](#recipes) · [clear liquids](#clear-liquids) · [when it looks wrong](#when-it-looks-wrong)

## The two functions

```js
const shape = /* glsl */ `
vec2 shape(vec3 p){ … return vec2(distance, id); }`;          // y is up, the object is around 1 to 3 units tall
const material = /* glsl */ `
Mat material(float id, vec3 p, vec3 n){ … }`;                 // p is the point, n is the direction it faces
stage.solid({ shape, material, at: [800, 450], unit: 200 });
```

The distance is how far `p` is from the surface: negative inside, positive outside. Combine parts with `min` (both), `max` (overlap only) and `max(a, -b)` (cut b out of a). `smin` and `smax` do the same with a soft join, and most real things need the soft join.

Ready-made in `engine/glsl.js`: `sdSegment sdEllipsoid sdRoundBox sdTorus sdCone`, `smin smax rot`, `noise1 noise2 noise3 fbm2 fbm3`, `hash1 hash2 hash22 hash3`, `cells`, `hex(0xrrggbb)`. Use `hex()` for every colour, because the engine calculates in linear light.

**A surface you could feel.** Add a third function, and the engine lights it:

```glsl
float relief(float id, vec3 p){ return .006*fbm3(p*9.) + .003*noise3(p*46.); }   // height, at most about .02
```

Use it for grain, pores, engraving, hammer marks, stitches and veins. It costs less than putting them in `shape`, and it catches the light, which a darker colour never does. On polished metal stay below .001: mirrors exaggerate every dent.

A `Mat` cannot be chosen with `? :`. Write `if (id < 1.5) return …; return …;`.

## Materials

`matte glaze icing` take a colour. `pastry clay stone paper cloth ice fruit` take a colour and `p`, and add their own texture. `brass steel` take only `p`. `metal(color, polish, p)` is any other metal, and `wood(color, p)` has its grain along y. For anything else, write it out:

```glsl
Mat(color, gloss, shine, metal, soft)   // all 0 to 1. gloss: sharp reflection. shine: how much. soft: light leaking through
```

**Metal that must pass for real:** add `real: true` to `stage.solid`. Everything with `metal` above .5 then mirrors a room with hard windows, gets thin bright edges, dark corners and small unevenness. You draw only the shape. `soft` in the `Mat` becomes brushing, 0 polished to 1 turned on a lathe, along `grain: [0,1,0]`. `edge: .014` is the width of the bright edges. Leave `real` out for a softer, drawn look, which suits most cheerful pages. Do not add brush marks or wood-like grain to the colour yourself: that is what makes brass look like wood.

What makes a thing look expensive is one clear highlight, not more texture. Give one part of the object high gloss and keep the rest quiet.

## Placing and lighting

| Option | Default | Meaning |
| --- | --- | --- |
| `at` | `[800,450]` | Where the shape's origin lands, in page pixels |
| `unit` | `200` | Page pixels per world unit |
| `eye` | `[0,.25,1]` | Direction of the camera. Raise y to look down, lower it to look up |
| `distance` | `9` | Small gives strong perspective, large flattens |
| `reach` | `3` | Radius around the origin that is searched. Too small cuts the object off |
| `step` | `.7` | Lower it when you see holes, bands or saw teeth |
| `steps` | `200` | Raise it when edges seen at a low angle disappear |
| `turn` | `0` | Rolls the picture, in radians. Handy when the phone version needs the object lying down. The light stays where it is on the object, so turn `light` too if it must keep coming from above |
| `light` | `[-.55,.85,.65]` | Direction towards the light |
| `sun` `sky` `ground` | rgb | Main light, light from above, light bounced from below |

Tint `sky` and `ground` with the page's own gradient. That is what makes the object belong to its background instead of looking pasted on. If the object stands on something, draw its contact shadow with `stage.draw` and a flattened radial gradient **before** calling `solid`. See `gallery/tungku/scene.js`.

**Your own numbers, colours and pictures:** `uniforms: { bite: 0.4, skin: '#c4231b', label: someStage }` arrive in `shape`, `material` and `finish` as `u_bite`, `u_skin` and `u_label`. Read a picture with `ink(u_label, uv)`, for example to print a label around a jar.

**Where a point lands.** With a level camera, the world point `(X, Y, 0)` appears at `at[0] + X * unit`, `at[1] - Y * unit`. Use it to line the object up with a letter, then correct by eye.

**From straight above:** `eye: [0, 1, 0]`. World x points right, world z points **down** the page, and y comes towards you.

**A shadow on what lies behind.** A soft ellipse is enough for something standing on the ground. For anything with holes, spokes or an outline worth seeing, draw it on its own stage and let that cast the shadow:

```js
const thing = stage.blank(); thing.solid({ … }); stage.shadow(thing, { dx: 14, dy: 22, blur: 18 }).put(thing);
```

`finish(vec3 c, vec3 p, vec3 n, float t)` is optional. It returns `vec4` and can add mist or fade the object with depth.

## Recipes

Each block is a complete shape. `recipes-solid.webp` shows what they draw, in this order.

**Turned on a wheel** (vases, bottles, bells, chess pieces, bulbs). One radius for every height.

```glsl
float profile(float y){return .48+.42*exp(-pow((y+.25)/.55,2.))-.20*smoothstep(.2,.8,y)+.22*smoothstep(.8,1.2,y);}
vec2 shape(vec3 p){float d=(length(p.xz)-profile(p.y))*.8;return vec2(smax(d,abs(p.y)-1.15,.06),1.);}
```

**A coat with a wavy edge** (icing, glaze, snow, melted cheese). The same body, slightly fatter, cut along a wave.

```glsl
vec2 shape(vec3 p){
  float a=atan(p.z,p.x),body=sdTorus(p,.80,.40);
  float edge=-.02+(.08*sin(a*5.)+.05*sin(a*11.+1.))*smoothstep(.6,1.,length(p.xz)); // calm inside the hole
  float coat=smax(sdTorus(p,.80,.45),edge-p.y,.06);
  return coat<body?vec2(coat,2.):vec2(body,1.);}
```

**Along a curve** (stems, horns, peppers, snakes, rope, handles). Find the nearest point on the curve: a rough search first, then a few exact steps, so no facets show. Then take off the thickness at that point.

```glsl
vec3 curve(float t){return vec3(mix(-1.1,1.2,t),.55*cos(t*4.2)-.1,.25*sin(t*3.));}
vec2 shape(vec3 p){
  float best=1e3,t=0.;for(int i=0;i<=12;i++){float s=float(i)/12.,d=length(p-curve(s));if(d<best){best=d;t=s;}}
  for(int i=0;i<4;i++){vec3 v=(curve(t+.002)-curve(t-.002))/.004;t=clamp(t+dot(p-curve(t),v)/dot(v,v),0.,1.);}
  return vec2((length(p-curve(t))-.28*pow(1.-t,.55)-.02)*.8,1.);}
```

**Ribs around an axis** (pumpkins, cacti, balloons, shells, lampshades). Pinch the radius as you go round.

```glsl
vec2 shape(vec3 p){
  float a=atan(p.z,p.x),rib=pow(abs(cos(a*5.)),.6);
  vec3 q=p*vec3(1.,1.18,1.);q.y+=.16*exp(-dot(p.xz,p.xz)*9.)*sign(p.y);
  return vec2((length(q)-1.02-.13*rib*smoothstep(.0,.5,length(p.xz)))*.7,1.);}
```

**Copies in a ring** (petals, spokes, candles, teeth). Fold space into one sector and draw one copy.

```glsl
vec2 shape(vec3 p){
  const float N=9.;float s=6.28318/N,a=mod(atan(p.z,p.x)+s*.5,s)-s*.5,r=length(p.xz);
  vec3 q=vec3(cos(a)*r,p.y,sin(a)*r);
  vec3 petal=q-vec3(.78,.10+.35*(r-.4)*(r-.4),0);
  float d=sdEllipsoid(petal,vec3(.52,.07,.24));
  return vec2(min(d,sdEllipsoid(p,vec3(.36,.20,.36)))*.7,d<sdEllipsoid(p,vec3(.36,.20,.36))?1.:2.);}
```

**Scattered over a surface** (seeds, warts, sprinkles, studs, dew). The golden angle spreads them evenly without a visible grid.

```glsl
vec2 shape(vec3 p){
  float body=length(p*vec3(1.,.92,1.))-1.05,dot_=1e3;
  if(body<.2)for(int i=0;i<70;i++){float f=float(i)+.5,y=1.-f/35.,r=sqrt(max(0.,1.-y*y)),t=f*2.39996;
    dot_=min(dot_,sdEllipsoid(p-1.09*vec3(r*cos(t),y*1.05,r*sin(t)),vec3(.075,.105,.075)));}
  body+=.05*exp(-dot_*9.);return dot_<body?vec2(dot_,2.):vec2(body,1.);}
```

**Hollowed and cut** (bowls, nuts, eggshells, helmets). Take a smaller copy out of the body, then slice it with a plane.

```glsl
vec2 shape(vec3 p){
  p.yz*=rot(.35);float outer=length(p)-1.1,inner=length(p)-.94;
  float d=smax(smax(outer,-inner,.05),p.y-.12-.05*sin(atan(p.z,p.x)*6.),.06);
  return vec2(d*.85,inner<.03?2.:1.);}
```

**Broken and worn** (rock, ice, coal, bread crust). Flat cuts give it character, noise takes the edge off.

```glsl
vec2 shape(vec3 p){
  float d=length(p)-1.25;
  for(int i=0;i<9;i++){float f=float(i);vec3 n=normalize(vec3(hash1(f+1.),hash1(f+21.),hash1(f+41.))-.5);d=smax(d,dot(p,n)-.78-.2*hash1(f+61.),.05);}
  return vec2((d+.10*(fbm3(p*2.6)-.5)+.03*(fbm3(p*9.)-.5))*.7,1.);}
```

**Straps, belts and ribbons.** The same curve, with a flat cross-section instead of a round one. `side` decides which way it lies flat.

```glsl
vec3 curve(float t){float a=t*6.28318;return vec3(1.05*sin(a),.10+.22*cos(a*2.)*sin(a),.62*sin(a*2.));}
vec2 shape(vec3 p){
  float best=1e3,t=0.;for(int i=0;i<=30;i++){float s=float(i)/30.,d=length(p-curve(s));if(d<best){best=d;t=s;}}
  if(best>.6)return vec2(best-.4,1.);                          // far away, roughly is good enough
  vec3 v;for(int i=0;i<5;i++){v=(curve(t+.002)-curve(t-.002))/.004;t+=clamp(dot(p-curve(t),v)/dot(v,v),-.02,.02);}
  vec3 q=p-curve(t),side=normalize(cross(normalize(v),vec3(0,1,0))),up=cross(side,normalize(v));
  vec2 k=abs(vec2(dot(q,side),dot(q,up)))-vec2(.15,.012);
  return vec2((length(max(k,0.))+min(max(k.x,k.y),0.)-.035)*.6,1.);}
```

Rules that keep a shape honest:

- **After bending, stretching or adding noise, multiply the distance by 0.6 to 0.85.** The engine trusts your distance. If it is too large, rays jump through the surface.
- **Never return a huge distance for "nothing here".** `1e3` lets a ray jump over the whole object. Start from the distance to a simple box or slab around it.
- **Skip expensive parts from far away.** Wrap loops in `if(body<.2)`, as above. It can turn a minute into seconds.
- **Break the symmetry a little:** a few hundredths of `sin(a*3.+…)` on a radius. Perfect rotation looks like plastic.

## Clear liquids

Honey, syrup, juice, resin, glass. `shape` returns a plain `float`, and you say what is behind the liquid.

```js
stage.liquid({ shape, at: [800, 450], unit: 225,
  back0: '#ffe9a8', back1: '#fff6d8', back2: '#ffd98a',   // the page's gradient, from top to bottom
  absorb: [0.135, 1.95, 8.4] });                          // how fast red, green and blue are lost with depth
```

`absorb` is the colour of the liquid. A low value lets that channel through: honey keeps red, loses some green and nearly all blue. For green glass try `[2.2, .3, 1.2]`. Do not paint thin edges lighter by hand, because absorption already does it. `gallery/lebah-rimba` is the full example.

## When it looks wrong

| You see | Cause | Do |
| --- | --- | --- |
| Holes, rings or saw teeth | Rays step too far | Lower `step` to .5, or multiply the distance by .7 |
| The object is cut off by an invisible sphere | `reach` too small | Raise it |
| It floats | No contact shadow | Draw one before the solid |
| Flat, like a sticker | `sky` and `ground` too bright or too alike | Darken `ground`, move the light further to the side |
| Plastic | Everything has the same gloss | Make one part glossy and the rest matte |
| Metal is a dull, flat brown | A flat face mirrors one single spot, and from above that spot is the floor | Round the edges generously, and look from slightly below (`eye` with a negative y), so the front mirrors the sky. From straight above that does not work: dome the flat parts a little, or brush them with fine rings so they catch the light in streaks |
| Noisy, dirty | Detail smaller than two page pixels | Remove the finest noise |
| `ternary operator is not allowed for structures` | `a ? Mat(…) : Mat(…)` | Write `if(a) return Mat(…); return Mat(…);` |
| Very slow | Every ray runs every loop | Bound the loops, use `--draft`, use `aa: 1` |
