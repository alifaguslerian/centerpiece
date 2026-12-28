# Centerpiece

**One page. One object. Drawn in code.**

A page made of one big thing, with the words built around it. No cards, no boxes, no divider lines. Every object below is drawn by code. There are no photos, no stock images and no image generator.

![Twenty-three home pages, each built around one large object](docs/gallery.webp)

Every page has a second composition for phones, not a squeezed copy of the wide one.

![Seven of the same pages on a phone](docs/phone.webp)

## Status

Centerpiece is becoming a skill for AI coding agents. The drawing engine, the scripts and the 23 example pages work today. The instructions that teach an agent to do this alone (`SKILL.md`) are **not written yet**, so you cannot install it as a skill for now.

## Try it

You need Node 20 or newer.

```sh
npm install
npx playwright install chromium

node scripts/render.mjs gallery/bolong     # draw the object, then photograph the page
node scripts/check.mjs gallery/bolong      # measure everything that can be measured
```

The photographs land in `gallery/bolong/shots/`.

## Make a page

1. Copy the empty page and fill in its `PLAN.md`: the product, five candidate objects, and how the words need the object.

   ```sh
   cp -r assets/starter gallery/my-page
   ```

2. Fetch a font. The script saves the file with its licence and prints an `@font-face` line. Paste that line into `index.html`, then put the font's name in `--cp-display` or `--cp-body`.

   ```sh
   node scripts/font.mjs gallery/my-page fredoka
   ```

3. Draw the object in `scene.js`, once for wide screens and once for phones. Put the words in `index.html`: a headline, one sentence, one action.

4. Render, look at the picture, fix the worst thing, repeat. Drop `--draft` for the final size.

   ```sh
   node scripts/render.mjs gallery/my-page --draft
   ```

5. Check it, then export it.

   ```sh
   node scripts/check.mjs gallery/my-page
   node scripts/export.mjs gallery/my-page --out site
   ```

The exported folder is plain HTML, CSS and images. Visitors never run the drawing code.

## What the checker measures

`check.mjs` opens the page at seven screen sizes and fails it when:

- text has too little contrast against the picture behind it, measured at the letters themselves
- text overlaps other text, leaves the screen or gets too small
- the headline is over five words, the sentence over twelve or the action over three
- the picture is too heavy, or a border or a box has crept in
- a font is missing its licence

A pass means nothing is broken. Whether the page is any good is still for your eyes.

## Gallery

The brands are invented and the words are Indonesian. Each folder has the plan, the drawing code and the finished art.

| Page | Object | How it is drawn |
| --- | --- | --- |
| [Akik](gallery/akik) | A slice of green agate with a pale crystal hollow | Surface |
| [Bolong](gallery/bolong) | Iced doughnuts from slightly above, one pink and one cocoa | Solid |
| [Gelato Nona](gallery/gelato-nona) | A cone with pistachio on strawberry | Solid |
| [Kafilah](gallery/kafilah) | Dunes at sunset | Solid |
| [Kakao Kita](gallery/kakao-kita) | Melted chocolate, mid-swirl, filling the whole screen | Surface |
| [Kawah](gallery/kawah) | A volcano cut open | Surface |
| [Kolam](gallery/kolam) | Two koi seen from above, circling | Surface |
| [Kutub](gallery/kutub) | One iceberg, cut by the waterline | Solid |
| [Lantai Dua](gallery/lantai-dua) | A mirror ball, close | Surface |
| [Layang](gallery/layang) | A patchwork hot-air balloon | Solid |
| [Lebah Rimba](gallery/lebah-rimba) | Honey running down from the top edge | Clear liquid |
| [Mentari](gallery/mentari) | One sunflower head rising from the bottom edge | Strands |
| [Merak](gallery/merak) | A peacock tail, opened | Strands |
| [Palung](gallery/palung) | One glowing jellyfish | Strands |
| [Peras](gallery/peras) | One slice of ruby grapefruit seen flat, too big for the screen | Surface |
| [Purnama](gallery/purnama) | The moon, close enough to see craters, half in shadow | Surface |
| [Rimba](gallery/rimba) | One red-capped mushroom seen from the height of a beetle | Solid |
| [Rintik](gallery/rintik) | A window with rain on it, city lights behind | Strands |
| [Sahabat Pena](gallery/sahabat-pena) | A postage stamp | Surface and flat shapes |
| [Seduh](gallery/seduh) | A latte from straight above | Surface |
| [Tenun](gallery/tenun) | A cloth still on its threads | Strands |
| [Tungku](gallery/tungku) | A thrown vase with blue glaze running over raw clay | Solid of revolution |
| [Warung Malam](gallery/warung-malam) | A neon sign on a rough wall | Strands |

## What is in here

| Folder | What it does |
| --- | --- |
| `engine/` | Solids, clear liquids, materials, light and strand drawing |
| `scripts/` | Render, check, fetch a font, export |
| `assets/starter/` | The empty page you copy to begin |
| `gallery/` | The 23 examples |

## When not to use it

Dashboards, tables, long forms and checkouts. People come to those to finish something, and a giant object is in the way. Use Centerpiece for the front door, then let the pages behind it borrow its colours and type. `export.mjs` writes a small kit for that.

## Licence

Code and art: [MIT](LICENSE). Fonts keep their own open licences, stored beside each font file.
