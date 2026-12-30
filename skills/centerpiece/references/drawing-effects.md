# Drawing what happens

Ready-made effects for the moment around the object: something splashes, steams, falls, breaks or flies. Use them only for the moment in your `PLAN.md`, when the object causes it. How to choose one: `choosing-the-object.md`.

```js
import * as fx from '/engine/effects.js';
fx.steam(stage, { at: [800, 300], width: 120, height: 340, color: '#fff4e0', seed: 4 });
```

**Usually one call is enough.** `new.mjs` has already written it into `scene.js`:

```js
import { moment } from '/engine/effects.js';
const thing = stage.blank(); object(thing, o); stage.put(thing);   // the object alone, so that its edge can be found
moment(stage, 'leaves', { on: thing, place: o, color: ['#2f6b1e', '#8fbf45'], seed: 4 });
```

It starts at the edge of the object, on the side with the most room, and keeps loose pieces off the words. Change only what you need: `at: 2` moves it to two o'clock, `size: 1.3` makes it larger, `seed` rearranges it. Kinds: `leaves petals sheets shavings splinters shards lumps parts` (loose pieces), `drops splash steam dew frost mist bubbles` (wet, hot, cold), `sparks powder dust`, and `swing` for a thing that hangs. `parts` scatters a piece you draw yourself: `part: (stage, { at, size, spin, seed, blur, shadow }) => …`, such as a link, a tooth or a card.

The rest of this page is for building a moment by hand.

- `at` and all sizes are page pixels. `angle` is in radians: 0 is right, -1.57 is up.
- `seed` gives another arrangement. Try three before you change anything else.
- Start the effect **at the place that causes it**: the rim, the tip, the cut, the point of contact. An effect that floats beside its cause is decoration.
- Effects drawn as solids (`splash runs drops ice petal leaf shaving chip`) also take `light`, `sun`, `sky` and `ground`. Pass the ones your object has, so both stand in the same light.
- `petal leaf shaving chip ice` take `spin: [x, y, z]`, `blur` for a piece close to the camera, and `shadow: { dx, dy, blur, color }`. Give every piece another spin and size.
- Draw back to front: the shadow, what lies behind, the object, what lies in front.

| It is | Use | Works with |
| --- | --- | --- |
| Liquid thrown up | `splash`, then a few `drops` | cups, tins, bowls, buckets |
| Liquid running down | `runs` | rims, pots, jars |
| Cold | `dew`, `frost`, `ice`, `mist` | bottles, cans, frozen things |
| Hot | `steam` | bowls, pans, irons, fresh laundry |
| Air | `bubbles`, `petal`, `leaf`, `powder`, `sheet` | soap, plants, pigments, cocoa, paper |
| Cut, broken, ground | `shaving`, `chip`, `dust`, `sparks` | wood, chocolate, ceramics, metal |
| Drawn | `stroke`, then `dust` at the tip | pencils, chalk, crayons |

## Recipes

Each block is a complete drawing for a 256 × 256 layer. `recipes-effects.webp` shows them in this order.

**Splash.** `radius` is the inside of the rim, `height` is in rims, `lean` runs from -1 (left) to 1 (right). Draw the vessel first and give it the same `eye`: what its front wall hides stays hidden. This is the one slow effect: allow half a minute for each view.

```js
fx.splash(stage, { at: [128, 176], radius: 40, color: '#e2542a', height: 1.8, lean: -0.8, seed: 3 });
```

**Runs.** `drips` are `[x from -1 to 1, length, width]` in parts of the radius. `clear` 0 is paint, .5 is syrup, .9 is water. `taper` is how much narrower the vessel gets.

```js
fx.runs(stage, { at: [128, 60], radius: 96, color: '#c98a1c', clear: 0.5, drips: [[-0.5, 1.2, 0.07], [-0.1, 0.5, 0.05], [0.25, 0.9, 0.06]] });
```

**Drops.** They leave `at` towards `angle` and get smaller on the way.

```js
fx.drops(stage, { at: [40, 210], reach: 230, angle: -0.8, spread: 0.6, count: 16, size: 13, color: '#2a8fd6', seed: 5 });
```

**Dew.** Draw the object on its own stage first and pass that as `on`, so the drops stay on it. `area` limits them.

```js
const can = stage.blank().draw((c) => { c.fillStyle = linear(c, 70, 0, 186, 0, [[0, '#b3232f'], [0.4, '#f0616a'], [1, '#8e1420']]); c.beginPath(); c.roundRect(70, 24, 116, 208, 14); c.fill(); });
stage.put(can); fx.dew(stage, { on: can, count: 90, size: 7, seed: 2 });
```

**Frost.** The same `on`. Thickest along the edges and towards the foot.

```js
const box = stage.blank().draw((c) => { c.fillStyle = '#2456b8'; c.beginPath(); c.roundRect(48, 40, 160, 176, 18); c.fill(); });
stage.put(box); fx.frost(stage, { on: box, amount: 0.8, seed: 3 });
```

**Ice.** `solid` .5 is clear, 1 is white. `tint` lets `color` shine through, for a cube that lies in a drink.

```js
fx.ice(stage, { at: [92, 112], size: 56, spin: [0.6, 0.5, 0.2], seed: 1 }); fx.ice(stage, { at: [174, 164], size: 48, spin: [0.5, -0.5, 0.1], seed: 5 });
```

**Mist.** Rolls along the ground. One behind the object, one fainter in front.

```js
stage.fill('#2b2f63'); fx.mist(stage, { at: [128, 150], width: 128, height: 62, color: '#cfd6ff', amount: 0.9, seed: 2 });
```

**Steam.** White steam needs a ground darker than itself. On a pale page, pass a darker tone of the gradient. Smoke is the same with more `wisps` and a grey.

```js
stage.fill('#7a2b1e'); fx.steam(stage, { at: [128, 236], width: 62, height: 220, color: '#ffe9d8', seed: 4 });
```

**Bubbles.**

```js
stage.fill('#5b6fd6'); fx.bubbles(stage, { at: [40, 220], reach: 220, angle: -0.8, count: 14, size: 30, seed: 7 });
```

**Petals.** `color` runs from the foot to the tip. `wide` .25 is a daisy, .45 is a rose.

```js
[[70, 70, 58, 0.4, 2.6], [176, 92, 50, -0.5, 0.6], [96, 178, 64, 0.6, 1.9], [196, 196, 40, 0.3, -0.6]].forEach(([x, y, size, a, b]) => fx.petal(stage, { at: [x, y], size, spin: [a, 0.4, b], color: ['#c4365f', '#ffd3df'] }));
```

**Leaves.** `fold` is how far the two halves close, `curl` how far the tip bends.

```js
[[80, 84, 62, -0.4, 0.5, '#1c6b34', '#7fbf4c'], [176, 170, 66, -0.6, 2.3, '#a8320c', '#f0a030']].forEach(([x, y, size, a, b, foot, tip]) => fx.leaf(stage, { at: [x, y], size, spin: [a, 0.3, b], color: [foot, tip] }));
```

**Sheets.** Paper in the air. `lines: 0` is blank, `bend` is how much it curls.

```js
fx.sheet(stage, { at: [92, 100], size: 74, spin: [0.5, 0.4, 0.3] }); fx.sheet(stage, { at: [184, 176], size: 56, spin: [-0.6, 0.5, 2.2], seed: 4 });
```

**Shavings.** `cone: 1, pleats: 1` is a sharpened pencil. `cone: 0, pleats: 0` is a roll, as from a plane, a lathe or a block of chocolate.

```js
fx.shaving(stage, { at: [82, 92], size: 58, edge: '#b8322a' }); fx.shaving(stage, { at: [172, 172], size: 62, spin: [-0.7, 0.5, 1.9], turns: 2.2, cone: 0, pleats: 0, color: ['#c98d52', '#f3cf98'], edge: '#d9a468' });
```

**Chips.** `kind` is `'splinter'`, `'shard'` or `'lump'`. `color` is `[inside, skin]`.

```js
fx.chip(stage, { at: [84, 84], size: 60, spin: [0.35, 0.5, 0.3], color: ['#efe6d8', '#2f8f83'], shine: 0.9 }); fx.chip(stage, { at: [178, 96], size: 24, kind: 'lump', color: ['#efe6d8', '#2f8f83'], seed: 4 }); fx.chip(stage, { at: [140, 190], size: 70, kind: 'splinter', spin: [0.6, 0.3, 0.5], color: ['#fbe3b4', '#cf9650'], seed: 2 });
```

**Powder.** Cocoa, pigment, talc. Keep it to one puff, and let it leave the thing that threw it.

```js
fx.powder(stage, { at: [36, 214], reach: 226, angle: -0.8, spread: 0.7, color: '#8a4a22', amount: 1, seed: 3 });
```

**Dust.** What has already fallen. `flat` 1 is seen from above, .4 lies on a table.

```js
fx.dust(stage, { at: [128, 128], reach: 110, count: 500, size: 4, color: '#b5502a', flat: 0.9 });
```

**Sparks.** On a dark or deep ground only. `fall` bends them down.

```js
stage.fill('#12263c'); fx.sparks(stage, { at: [44, 92], reach: 210, angle: 0.15, spread: 0.45, count: 80, width: 2, seed: 4 });
```

**Stroke.** The line a tool has left. `points` end exactly at its tip. `grain` 0 is ink, .4 pencil, .8 chalk.

```js
fx.stroke(stage, { points: [[10, 150], [70, 118], [130, 158], [190, 112], [244, 134]], width: 11, color: '#3a2c3c', grain: 0.5 });
```

## Several pieces from one place

`scatter` throws pieces out of the object: close together at the source, rarer further away. It never puts one on a letter, the nav or the button, because `render.mjs` measures them first on every screen size.

```js
const [x, y, r] = o;   // the object, as fit.mjs placed it
fx.scatter(stage, { from: [x + r * 0.35, y - r * 0.75], kind: 'leaf', count: 6, size: r * 0.17, avoid: o, near: true, seed: 2, color: ['#2f6b1e', '#8fbf45'] });
```

- `from` is where they come loose: the twig, the cut, the rim. Not the middle of the object.
- `kind` is `'petal'`, `'leaf'`, `'shaving'`, `'splinter'`, `'shard'`, `'lump'`, `'ice'`, or your own `(stage, { at, size, spin, seed, blur, shadow }) => …`, drawn within `size` of `at`. Colours and other options are handed on.
- `count` is for the wide screen, 3 to 7. A phone gets about half of them, so do not shrink them to fit. Give `size` in parts of `r` and both screens match.
- `angle` and `spread` aim them, for something that was cut or thrown. Leave both out and they fly all around.
- `near: true` adds one large blurred piece in an empty corner. Good for petals, leaves and shards. A thin splinter out of focus looks like a finger.
- Fewer pieces than you asked for means there is no more room. Do not force it.
- **Words first, pieces last.** After moving or changing any text, run `render.mjs` again. `check.mjs` tells you when a piece now lies on a word.
- Lettering that is drawn into the picture cannot be measured. Pass its box in `avoid`: `[o, [x, y, w, h]]`.

## When it looks wrong

| You see | Cause | Do |
| --- | --- | --- |
| Confetti | Pieces everywhere, all the same size | `scatter`, three to seven, from the place that causes it |
| Pasted on | Another light, or no shadow | Pass the object's `light` and `sky`, add `shadow` |
| Blood | Red liquid that runs or lies in a pool | Fewer runs, a lighter red, or another colour |
| A face | Two equal pieces above a curve | Move one, change its size |
| Steam you cannot see | White on a pale ground | A darker `color`, or a deeper gradient behind it |
| Syrup | The runs are thick and even | `clear` above .7, widths under .05, very different lengths |
| The picture passes 300 KB | Grain, powder and dust compress badly | Fewer `count`, lower `quality` |
