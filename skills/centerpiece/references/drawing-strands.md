# Drawing strands, particles and flat shapes

For things made of many copies of one part: feathers, petals, threads, drops, seeds, tubes of light. Also for crisp graphic scenes. This is ordinary Canvas 2D, in page pixels.

```js
import { random, noise, fbm, through, seeds, shuffle, linear, radial, glow } from '/engine/canvas.js';
stage.draw((c) => { c.translate(...at); c.scale(k, k); /* draw around (0,0) */ });
```

| Helper | What it does |
| --- | --- |
| `random(seed)` | Returns a function giving 0 to 1. Same seed, same picture. Never use `Math.random` |
| `noise(seed)`, `fbm(n, x)` | Smooth wandering between about -.5 and .5 |
| `through([[x, y], …])` | A smooth curve through points, as `y(x)`. Good for silhouettes |
| `seeds(count, radius, each)` | Sunflower packing, outside first. Calls `each(x, y, q, i, angle)` |
| `shuffle(list, rnd)` | Random drawing order |
| `linear`, `radial` | Gradients from `[[0, '#…'], [1, '#…']]` |
| `glow(c, x, y, r, color, strength)` | Light added on top |

**Made things need exact parts.** A wheel, a lid or a row of holes drawn from hand-typed curves looks dented, and then nobody recognises it. `shapes.js` returns path strings around (0, 0) that you join with `+` and give to `new Path2D(…)`:

```js
import { disc, oval, box, poly, wedge, star, gear, ring, cut, around, row } from '/engine/shapes.js';
```

| Part | What it is |
| --- | --- |
| `disc(x, y, r)`, `oval(x, y, rx, ry, turn)`, `ring(x, y, R, r)` | Circles, ellipses and bands |
| `box(x, y, w, h, round, turn)` | A rectangle by its middle, with round corners. With `round` at half its height it is a pill |
| `poly([[x, y], …], round)` | Any shape with straight sides, corners rounded alike |
| `wedge(x, y, R, r, from, to)` | A slice of a ring, in degrees from the top, clockwise |
| `star(x, y, R, r, n)`, `gear(x, y, R, r, n, round)` | Points and teeth |
| `cut.disc(…)`, `cut.box(…)`, `cut.wedge(…)`, … | The same part as a hole |
| `around(n, radius, (x, y, deg) => …)`, `row(n, [x, y], [x, y], (x, y) => …)` | Copies around a circle or along a line |

Curves by hand are for what grew or was drawn: leaves, cloth, letters.

## What makes strands look real

1. **Draw one part very well, then repeat it.** If a single petal is dull, four hundred are dull.
2. **Vary each copy a little** in length, angle, lightness and hue. Ten per cent is enough.
3. **Far to near.** Give each layer a soft dark shadow on the layer below. Without that, depth disappears.
4. **Shuffle within a layer,** so neighbours do not overlap like roof tiles.
5. **Taper.** A strand starts thick and ends thin and faint. Constant width looks like wire.
6. **Colour runs along the strand,** not only from strand to strand.

## Recipes

Each block is a complete drawing for a 256 × 256 layer. `recipes-strands.webp` shows them in this order.

**Tapering strands** (feathers, grass, fur, brush bristles, hair).

```js
stage.draw((c) => { const rnd = random(3); c.translate(128, 246); c.lineCap = 'round';
  for (let i = 0; i < 620; i++) { const a = -Math.PI / 2 + (rnd() - 0.5) * 1.9, len = 120 + rnd() * 105, bend = (rnd() - 0.5) * 0.9, hue = 78 + rnd() * 52, x0 = (rnd() - 0.5) * 60; let x = x0, y = 0;
    for (let s = 0; s < 1; s += 0.1) { const b = a + bend * s, nx = x + Math.cos(b) * len * 0.1, ny = y + Math.sin(b) * len * 0.1;
      c.strokeStyle = `hsla(${hue},${44 + s * 26}%,${14 + (i / 620) * 20 + s * 26}%,${1 - s * 0.5})`; c.lineWidth = 3.4 * (1 - s) + 0.4; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; } } });
```

**Petals in rings, seeds in the middle** (flowers, rosettes, fireworks).

```js
stage.draw((c) => { const rnd = random(8); c.translate(128, 128);
  for (const [R, n, w, light] of [[118, 22, 17, 44], [98, 20, 16, 54], [76, 17, 14, 63]]) for (const i of shuffle([...Array(n).keys()], rnd)) {
    c.save(); c.rotate((i / n) * 6.2832 + rnd() * 0.12); const L = R * (0.94 + rnd() * 0.1); c.shadowColor = 'rgba(70,0,40,.45)'; c.shadowBlur = 9;
    c.fillStyle = linear(c, 0, 0, L, 0, [[0, `hsl(338,70%,${light - 22}%)`], [0.6, `hsl(346,82%,${light}%)`], [1, `hsl(12,92%,${light + 16}%)`]]);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.4, -w * 1.25, L * 0.86, -w, L, 0); c.bezierCurveTo(L * 0.86, w, L * 0.4, w * 1.25, 0, 0); c.fill(); c.restore(); }
  seeds(230, 32, (x, y, q) => { c.fillStyle = `hsl(${40 - q * 14},85%,${66 - q * 34}%)`; c.beginPath(); c.arc(x, y, 1.9, 0, 7); c.fill(); }); });
```

**A tube of light** (neon, filaments, lightning, light trails). Five passes, always in this order: shadow, wide glow, narrow glow, coloured glass, white core.

```js
stage.draw((c) => { const path = new Path2D('M128 138C128 118 158 120 158 144C158 176 98 176 98 136C98 84 188 84 188 146C188 214 62 216 62 128C62 78 98 48 140 44'); c.lineCap = 'round'; c.fillStyle = '#17131f'; c.fillRect(0, 0, 256, 256);
  c.save(); c.translate(7, 12); c.filter = 'blur(5px)'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 11; c.stroke(path); c.restore();
  c.globalCompositeOperation = 'lighter'; for (const [blur, width, color] of [[34, 26, 'rgba(255,70,40,.75)'], [10, 14, 'rgba(255,90,50,.8)']]) { c.save(); c.filter = `blur(${blur}px)`; c.strokeStyle = color; c.lineWidth = width; c.stroke(path); c.restore(); }
  c.globalCompositeOperation = 'source-over'; for (const [width, color] of [[11, '#ff5a30'], [7, '#ffa070'], [3.6, '#fff6ea']]) { c.strokeStyle = color; c.lineWidth = width; c.stroke(path); } });
```

**A made thing from exact parts** (wheels, lids, dials, tools). Few colours, a shadow under every layer, and holes that show what lies below.

```js
const layer = (color, path, lift) => { const s = stage.blank(); s.draw((c) => { const p = new Path2D(path); c.translate(128, 128); c.scale(112, 112); c.fillStyle = color; c.fill(p); c.clip(p); c.lineWidth = 0.02; c.strokeStyle = 'rgba(255,255,255,.4)'; c.translate(0.008, 0.01); c.stroke(p); }); stage.shadow(s, { dx: lift * 0.5, dy: lift, blur: lift, color: 'rgba(50,20,10,.4)' }).put(s); };
layer('#5a2a1c', disc(0, 0, 0.8), 2); layer('#e2a03a', gear(0, 0, 1, 0.84, 16, 0.03) + around(5, 0.52, (x, y, deg) => cut.wedge(0, 0, 0.68, 0.36, deg - 24, deg + 24)), 5);
layer('#c4452e', ring(0, 0, 0.3, 0.12), 4); layer('#fff3dc', around(6, 0.21, (x, y) => disc(x, y, 0.028)), 1);
```

**Flat shapes with a horizon** (posters, stamps, paper cuts, skylines). Few colours, and each layer lighter as it gets further away.

```js
stage.draw((c) => { c.fillStyle = linear(c, 0, 0, 0, 256, [[0, '#f7b267'], [1, '#f4845f']]); c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff1d0'; c.beginPath(); c.arc(168, 92, 34, 0, 7); c.fill();
  [[128, 60, '#d9695f'], [164, 46, '#9d4059'], [204, 34, '#4f2547']].forEach(([y, amp, color], i) => { const n = noise(i + 4); c.fillStyle = color; c.beginPath(); c.moveTo(0, 256); for (let x = 0; x <= 256; x += 2) c.lineTo(x, y - fbm(n, x / 62 + i * 9, 4) * amp * 2); c.lineTo(256, 256); c.fill(); }); });
```

For words made of thread, wire or slices, see `drawing-lettering.md`.

Mix techniques freely. A shader can paint the sky, canvas can stand a house in front of it. Each call draws on top of the last one.

## Light that adds up

For things that glow, such as jellyfish, sparks and windows at night, set `c.globalCompositeOperation = 'lighter'` and use low alpha. Many faint strokes become bright where they cross. Go back to `'source-over'` afterwards. Allow **one** main glow: two bright spots side by side turn into eyes.

## File size

Fine strands compress badly. If a picture is over the limit, lower `quality` on the layer first (down to about .45), then `scale` (to 1.2), then the number of strands. Look again after each change.

## An image from outside

For a generated picture, or a photo the user supplied. Ask the generator for one whole object on a plain background, with no lettering. Put it in the page folder as `source/object.png`; `export.mjs` leaves that folder out. Everything else on the page stays code.

```js
async draw(stage, { at, width }) {
  stage.fill('#dfe9d2');
  const img = new Image(); img.src = '/page/source/object.png'; await img.decode();
  const h = (width * img.height) / img.width;
  stage.draw((c) => c.drawImage(img, at[0] - width / 2, at[1] - h / 2, width, h));
}
```
