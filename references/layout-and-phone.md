# Layout, and the phone version

## One unit for everything

The picture and the words share a coordinate system, so they stay together on every screen.

| | Wide | Tall |
| --- | --- | --- |
| **Safe area:** visible on every screen of that shape | 1600 × 900 | 390 × 844 |
| **Bleed:** painted, but seen only on screens of another shape | 2100 × 1200 | 640 × 960 |
| Used when | the window is wider than it is tall | the window is square or taller |

- `(0, 0)` is the top-left corner of the **safe area**, in `scene.js` and in CSS. The bleed has negative coordinates.
- In CSS, `--u` is one page pixel. `calc(300*var(--u))` is 300 page pixels at any window size.
- `.cp-stage` is the safe area. Put everything fused to the object in it. `class="at"` with `--x` and `--y` places an element.
- `.cp-top` holds the brand and nav and follows the window's edges instead. So can a sentence that is not fused to the object, positioned with `var(--edge)`.
- **Read positions off the screenshots.** `shots/wide.png` is 1600 × 900, so one image pixel is one page pixel. `shots/phone.png` is twice the size, so halve its numbers. Use this to line a letter up with the object: capitals start a little below the `top` you set, and fill 65 to 80% of the font size, depending on the font. `specimen.mjs` tells you exactly.
- Font sizes in `.cp-headline` come from `--size`, in page pixels. Small text has a floor of 16 px, so on small windows it takes up relatively more room. Leave space under it.

- A sentence away from the object looks wrong if it does not line up with the brand above it. Inside `.cp-stage` it lines up on one screen only. Take it out of the stage and position it with `left:var(--edge);bottom:var(--edge)`, and it lines up on all of them.
- Text placed with `.at` near the right side wraps early, because the browser gives it only the room that is left. Give it a `width`.

**Keep the object's important parts and all the words inside the safe area.** Always paint the background, the ground and anything that leaves the screen right out into the bleed. `stage.fill()` covers it. For your own shapes, use `stage.origin` (width of the bleed on each side) and `stage.bleed` (full size).

## Composed around your object

`fit.mjs` draws your object alone, measures its outline row by row, and tries some thousands of placements for the wide screen and, separately, for the phone. It keeps up to four with a large object and headline and little leftover space, in which no letter is covered and nothing meets the nav. The business name picks one of them, so two businesses with the same layout still get different pages. `--take 2` shows another.

- **Headline, then sentence, then button.** The sentence comes under the last line of the headline or after its end, and close to it, on the wide screen and on the phone. People read the three as one group. `check.mjs` refuses a page where they are out of order or far apart.
- It needs `export const object = (stage, [x, y, r]) => …` in `scene.js`: the object alone, without ground or shadow, inside the circle.
- It writes `object: [x, y, r]` in `views`, the headline, and the CSS between the two `layout` comments. Put your own CSS outside them. What you move by hand stays until you run it again.
- `onLetters: true` appears in `views` when the object stands on the headline. It rests on the tallest letter beneath it, and there is no floor, so draw no shadow on the ground. `check.mjs` refuses an object that runs into the words.
- It prints how much of each screen the object covers. `check.mjs` refuses a page whose object is smaller than in any gallery page, one that still has the placeholder's layout, and one whose outline changed after it was composed.
- "Cannot hold this object" means what it says. A long word in a wide font does not fit beside a round object. Use a shorter headline, a narrower font or another layout, not smaller letters.

## scene.js

```js
export const layers = {
  art: {                                   // drawn twice: art-wide.webp and art-tall.webp
    views: { wide: { object: [942, 454, 223] }, tall: { object: [206, 404, 128] } },
    draw(stage, { object: o }, view) { … object(stage, o); },
  },
  kit: { size: [256, 256], draw: (stage) => … },   // the object alone, transparent, one file
};
```

- `views` holds only **where and how big**. The object's shape is defined once, above. This is what makes the phone version cheap.
- A layer with `size` becomes a single transparent image, saved at twice that size. Every page needs `kit`: it is also the favicon.
- `quality` (default 0.82) and `scale` lower the file size of a very detailed picture. The limits are 300 KB wide and 250 KB tall. Set them on the layer, or for one view only: `tall: { at: …, export: { quality: 0.9, scale: 2 } }`. A texture that covers everything, such as grass or gravel, may need `quality: 0.5` when wide and still look sharp with `0.8` on the phone.
- `views` can also hold a rotation (`turn`), a shorter length, fewer parts: whatever the second composition needs.

## The phone version is a second composition

Shrinking the wide page cuts off the object or the words. Keep the object and the relation, then compose again for a tall screen.

| Relation | Wide | Phone |
| --- | --- | --- |
| Becomes a letter | One line | Two or three lines, so the letters stay huge |
| Splits | Left and right | Above and below, or a stem at the side |
| Embraces | One on each side | One above, one below |
| Curves | One arc | Two arcs, one inside the other |
| Cropped giant | Leaves through a corner | Leaves through the top or a side, with the words under it |
| Dark side | Shadow at the left | Light from the upper right, shadow at the bottom |
| Landscape | Wide horizon | Same word, more sky |
| Full texture | Words in one fold | Words low, where it is darkest |

Rules that hold for all of them:

- The nav becomes a single Menu button. The starter already does this.
- The action sits where a thumb reaches, or directly under the sentence.
- If you move the light for the phone, keep it above the object. Dents lit from below look like bumps.
- Leave out parts instead of shrinking them: fewer drips, one tree less.

## The seven screens

`render.mjs` photographs all of them and `check.mjs` measures all of them. `shots/all.png` shows them side by side.

| Shot | Size | What tends to go wrong |
| --- | --- | --- |
| `wide` | 1600 × 900 | The one you design on |
| `laptop` | 1366 × 680 | Short, so the nav meets a high headline |
| `tablet-wide` | 1180 × 820 | Small text reaches its minimum size and grows into the object |
| `ultrawide` | 2100 × 900 | Unpainted bleed at the sides |
| `phone` | 390 × 844 | The second one you design on. `phone-menu` shows it with the menu open: is `--cp-ground` still the colour of this page? |
| `phone-short` | 375 × 600 | Text pinned to the bottom meets the headline |
| `tablet` | 820 × 1180 | Uses the tall picture. Look at the sides |

When two texts collide on only one screen, move the fused text a few page pixels or shorten the line. Do not add a breakpoint for a single device.

## Checklist for the HTML

- One `h1.cp-headline`, one `.cp-line`, one `.cp-action`, up to three nav links.
- `lang` on `<html>`, and a real `<title>`.
- `alt` on the picture says what it shows. Leave it empty only when the headline's `aria-label` already covers it.
- Links go somewhere real, or are listed for the user as placeholders. `check.mjs` lists the ones that go nowhere.
