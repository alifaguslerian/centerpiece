# Lettering made of the object's material

For the relations **the words are the object**, **part of the material** and **becomes the page**: letters that are cut, stitched, printed on something that bends, written with a wire, or torn.

## Before you choose it

It is the strongest relation when the material makes letters in real life: masons carve stone, tailors embroider, signs are bent from tube. It costs something, too:

- Nobody can change the headline without drawing the picture again. Tell the user.
- `check.mjs` cannot read it. You are the only test.
- It is tempting. If you have used it for the last page, look at the other relations first.

## Rules

1. **The real `h1` stays in the HTML,** with the same words and the class `cp-drawn`.
2. **Use `stage.write(c, text, x, y)`** instead of `c.fillText`. It works under rotation and stops the render when a letter leaves the part that every screen shows.
3. **Letters first, material second.** The word must read at arm's length before you add texture. Then lower the effect until it reads again.
4. **Read it like a stranger.** Say each letter aloud from the screenshot. Look for letters that turned into others (n into h), letters half covered, and words hiding inside the word when it is broken over two lines.
5. Load the font before drawing: `await stage.font('ultra', 'ultra-latin-400-normal.woff2')`. The recipes below use a system font so that they run anywhere.

## The method

Draw the word on an empty stage of the same size. Then use that stage as a stencil, a shadow or a texture.

```js
const word = stage.blank();
word.draw((c) => { c.font = '400 300px ultra'; c.fillStyle = '#fff'; stage.write(c, 'Granite', 120, 560); });
stage.shadow(word, { dx: 6, dy: 10, blur: 8 });        // a shadow with the true outline
stage.shader(body, { word });                          // in GLSL: onStage(u_word, at).a is 1 inside the letters
```

`stage.put(word)` lays it on top, with `dx`, `dy`, `alpha`, `blend` and `filter`. In a shader, `onStage(u_word, at)` reads a stage by page pixel and `ink(u_picture, uv)` reads any image from 0 to 1.

## Recipes

Each block is a complete drawing for a 256 × 256 layer. `recipes-lettering.webp` shows them in this order.

**Cut in** (carved wood, engraved stone, stamped leather, wax seals). A cut has a light wall and a dark wall. The wall facing **away** from the light is dark: with light from the upper left, that is the upper-left wall. The other way round, the letters look piped on.

```js
const word = stage.blank(), soft = stage.blank();
word.draw((c) => { c.font = '900 104px serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; stage.write(c, 'Oak', 128, 164); });
soft.put(word, { filter: `blur(${2.2 * stage.scale}px)` });
stage.shader(`
float cut(vec2 p){return onStage(u_soft,p).a;}
vec4 paint(vec2 at){
  vec2 e=vec2(1.,0);float d=cut(at),grain=fbm2(vec2(at.x*.012,at.y*.16));
  vec2 slope=vec2(cut(at+e.xy)-cut(at-e.xy),cut(at+e.yx)-cut(at-e.yx));          // points into the cut
  float wall=dot(slope,normalize(vec2(-.6,-.75)));                              // light comes from the upper left
  vec3 c=mix(hex(0x9a5f30),hex(0xc98d52),grain);c=mix(c,hex(0x4a2409),.86*smoothstep(.35,.9,d));
  float shade=onStage(u_soft,at-vec2(4.,5.)).a;c*=1.-.65*d*(1.-shade);            // the upper-left edge throws a shadow into the cut
  c*=1.+4.5*wall;return vec4(c,1.);}`, { soft });
```

**Stitched** (embroidery, patches, caps, quilts). Satin stitch: one short thread after another, all at the same slant, each only as long as the letter is wide there.

```js
const word = stage.blank(), rnd = random(5), s = stage.scale;
word.draw((c) => { c.font = '900 104px serif'; c.textAlign = 'center'; stage.write(c, 'Oak', 128, 164); });
const px = word.ctx.getImageData(0, 0, word.canvas.width, word.canvas.height), inside = (x, y) => px.data[(Math.round(y * s) * px.width + Math.round(x * s)) * 4 + 3] > 128;
stage.shader('vec4 paint(vec2 at){vec2 q=at*rot(.785);float w=.5+.5*sin(q.x*2.2);return vec4(mix(hex(0x1d3566),hex(0x2f5290),w*.6+.4*noise2(at*.5)),1.);}');
stage.shadow(word, { dx: 1.5, dy: 2.5, blur: 2 });
stage.draw((c) => { c.lineCap = 'round'; const slant = 0.32;
  for (let row = 20; row < 250; row += 1.5) { let from = null;
    for (let x = 0; x <= 256; x += 0.5) { const y = row - x * slant + 40, on = y > 1 && y < 255 && inside(x, y);
      if (on && from === null) from = x; if (!on && from !== null) {
        const y0 = row - from * slant + 40, g = linear(c, from, y0, x, y, [[0, '#b98a4a'], [0.35 + rnd() * 0.2, '#fff3d4'], [1, '#c79a5c']]);  // each thread shines in its middle
        c.strokeStyle = g; c.lineWidth = 1.7; c.beginPath(); c.moveTo(from - 0.8 + rnd() * 0.6, y0); c.lineTo(x + 0.4 + rnd() * 0.6, y); c.stroke(); from = null; } } } });
```

**Printed on something that bends** (flags, bags, T-shirts, posters). Bend the place you read the print from, and light the cloth with the slope of the same fold. The print and the shading then agree.

```js
const print = stage.blank();
print.fill('#c8372d').draw((c) => { c.font = '900 100px serif'; c.textAlign = 'center'; c.fillStyle = '#fff1d6'; stage.write(c, 'Oak', 128, 160); });
stage.shader(`
float fold(vec2 p){return 9.*sin(p.x*.045+.8*sin(p.y*.016))+4.*sin(p.x*.10+p.y*.03+1.)+3.*(noise2(p*.02)-.5);}
vec4 paint(vec2 at){
  vec2 e=vec2(1.,0),g=vec2(fold(at+e.xy)-fold(at-e.xy),fold(at+e.yx)-fold(at-e.yx))*.5;
  vec4 k=onStage(u_print,at+g*9.);vec3 n=normalize(vec3(-g,1.));                 // read the print a little to the side of the slope
  float lit=dot(n,normalize(vec3(-.6,-.5,.75))),weave=.95+.05*sin(at.x*3.)*sin(at.y*3.);
  return vec4(k.rgb*(.18+1.05*max(lit,0.))*weave,k.a);}`, { print });
```

**Written with a wire** (cables, icing, rope, neon that is switched off). Draw the path as one line. Then draw it again and again, thinner, lighter and shifted towards the light. The gap in the shadow shows where the wire crosses itself.

```js
const path = new Path2D('M14 178C44 178 44 92 70 92C96 92 98 176 68 176C42 176 44 96 74 94C112 92 104 176 126 176C150 176 148 116 134 116C116 116 118 178 142 178C168 178 160 60 172 60C184 60 160 178 168 178C174 178 178 128 196 128C208 128 200 150 182 150C200 150 204 178 242 172');
stage.fill('#efd9b0'); stage.draw((c) => { c.lineCap = c.lineJoin = 'round'; const w = 9;
  c.save(); c.translate(5, 8); c.filter = `blur(${3 * stage.scale}px)`; c.strokeStyle = 'rgba(70,35,0,.5)'; c.lineWidth = w; c.stroke(path); c.restore();
  for (let i = 0; i <= 14; i++) { const t = i / 14; c.save(); c.translate(-w * 0.20 * t, -w * 0.24 * t);
    c.strokeStyle = `hsl(${222 - t * 8},${72 - t * 14}%,${17 + t * t * 44}%)`; c.lineWidth = w * (1 - t * 0.86); c.stroke(path); c.restore(); }
  c.translate(-w * 0.22, -w * 0.27); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = w * 0.09; c.stroke(path); });
```

**Cut up** (blinds, tiles, fence boards, a flip board). Draw the whole word once, then move slices of it. Each slice throws its own shadow.

```js
const sheet = stage.blank(), rnd = random(11);
stage.fill('#e58aa0'); sheet.draw((c) => { c.fillStyle = '#ffe36b'; c.fillRect(22, 40, 212, 176); c.font = '900 100px serif'; c.textAlign = 'center'; c.fillStyle = '#1c2a78'; stage.write(c, 'Oak', 128, 160); });
for (let i = 0; i < 14; i++) { const x = 22 + i * (212 / 14), strip = stage.blank();
  strip.draw((c) => { c.beginPath(); c.rect(x + 0.4, 0, 212 / 14 - 0.8, 256); c.clip(); c.translate(128, 260); c.rotate((rnd() - 0.5) * 0.03); c.translate(-128, -260 + (rnd() - 0.5) * 16); c.setTransform(c.getTransform().multiply(new DOMMatrix([1 / stage.scale, 0, 0, 1 / stage.scale, 0, 0]))); c.drawImage(sheet.canvas, 0, 0); });
  stage.shadow(strip, { dx: 2, dy: 3, blur: 2.5, color: 'rgba(90,10,40,.45)' }).put(strip); }
```

## On a tilted object

Keep the sentence and the action as HTML, and turn them with the object. In `.cp-stage`, rotate around the top-left corner, so that the position you set stays the position you get:

```css
.on-paper{transform-origin:0 0;transform:rotate(-3deg)}
```

The checker measures the box around rotated text, which is larger than the text. Up to about five degrees that is harmless. For a steep headline, use SVG text on a straight, sloping path instead.

## When it looks wrong

| You see | Cause | Do |
| --- | --- | --- |
| Cuts look raised | The dark wall is on the side away from the light | Swap it. In a cut, the wall nearest the light is dark |
| Letters look pasted on | They ignore the folds, the grain or the light | Read them through the same bend, and light everything last |
| Embroidery looks like a gradient | Threads too thin or too regular | Fewer, thicker threads, and vary the length of each |
| It reads as another word | A strand, a crack or a slice crosses a letter | Move the crossing, or keep the effect to the edge of the letters |
