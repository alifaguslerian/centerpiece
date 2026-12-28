# Light, colour, type and words

## Light first, colour second

Decide where the light comes from and what time it feels like. The gradient follows from that, and so does everything else. "Low sun behind mist" gives you pale green at the centre and deeper green at the edges. "Teal to purple" gives you nothing.

- **Separate the object from the background** by lightness or by hue, and preferably both. Red grapefruit disappears on orange and jumps off yellow-green.
- **Let the light have a source.** The brightest part of the gradient is where the light is, and it should agree with the highlights on the object.
- **Three or four stops, unevenly spaced.** Evenly spaced stops look like a stripe chart. Shift the hue as well as the lightness: light areas lean warm, dark areas lean cool, or the other way round if the scene says so.
- **One action colour,** taken from the object.
- **`--cp-ground`** is the solid colour behind the picture and behind the open phone menu. Pick it from the picture, and make sure `--cp-ink` reads on it.

Looks to avoid unless the object truly asks for them, because they appear on every generated page: violet-to-blue glow, cream paper with a thin serif and terracotta, near-black with one neon colour, pastel mesh gradients.

### Contrast

Small text needs 4.5:1 and large text 3:1, measured at the worst spot behind the letters. `check.mjs` measures it. When it fails, try these in order:

1. Move the words to where the picture is already calm.
2. Change the picture there: a deeper fold, a longer shadow, less aurora. `kakao-kita` and `sahabat-pena` do this.
3. Change the colour of the text.

Do not put a translucent panel, a blur or a text shadow behind the words. That is a box with soft edges.

## Type

One headline font with a character, one quiet font for everything small. That is all.

Ask what the object would look like as a letter: plump, dripping, stitched, chiselled, thin as a horizon.

| The object is | Look for | Try on Fontsource |
| --- | --- | --- |
| Round, soft, edible | Fat and rounded | `titan-one`, `chango`, `lilita-one`, `modak`, `gluten`, `chicle` |
| Tall, heavy, industrial | Condensed and heavy | `oswald`, `six-caps`, `big-shoulders-display`, `bowlby-one` |
| Precious, formal | High-contrast serif | `abril-fatface`, `chonburi`, `gravitas-one`, `cinzel`, `young-serif` |
| Thin, quiet, far away | Hairline | `poiret-one`, `julius-sans-one`, `megrim`, `cormorant` |
| Old, carved, printed | Slab, wood type or blackletter | `ultra`, `bevan`, `rye`, `sancreek`, `pirata-one`, `grenze-gotisch` |
| Painted by hand | Brush | `caveat-brush`, `londrina-solid`, `yuji-boku`, `reggae-one` |
| Electric, mechanical | Inline, stencil or pixel | `monoton`, `tourney`, `saira-stencil-one`, `silkscreen`, `pixelify-sans` |
| Strange | Distorted | `climate-crisis`, `kablammo`, `dela-gothic-one` |

Quiet partners: `figtree`, `instrument-sans`, `onest`, `schibsted-grotesk`, `be-vietnam-pro`, `hanken-grotesk`.

Used by the gallery as headline fonts, so choose something else: Yeseva One, Fredoka, DynaPuff, Italiana, Fraunces, Sofia Sans, Shippori Mincho, Anton, Righteous, Shrikhand, Sansita Swashed, Berkshire Swash, Elsie Swash Caps, Unbounded, Bagel Fat One, Syne, Caprasimo, Newsreader, Rokkitt, Gloock, Bodoni Moda, Rozha One, Tilt Neon, League Gothic.

Before you settle:

- Render your actual headline. Many display fonts have a weak hyphen, comma or question mark, or no accented letters.
- `font.mjs` fetches the Latin file. For another script, pick a font that covers it and add the file and its licence by hand.
- In CSS, the family name is the Fontsource id, such as `"titan-one"`.
- Set the headline as large as the relation allows. When in doubt, go larger.

## Words

Write in the language the customers read.

| Part | Limit | What it does | Example |
| --- | --- | --- | --- |
| Headline | 5 words | Speaks about the object and the product at once | "Sisi gelapnya juga bagus" (the dark side is lovely too), for a moon calendar |
| Sentence | 12 words | One concrete fact, no praise | "Donat hangat, habis sebelum siang." (warm doughnuts, gone before noon) |
| Action | 3 words | A verb and what you get | "Pesan selusin" (order a dozen) |
| Nav | 3 links | Sections this business would really have | "Donat, Kedai, Pesanan besar" |

**Test the headline.** Take the picture away. The line should still be sensible, only flatter. If it loses nothing, it does not need the object. If it makes no sense at all, it is a riddle.

Headlines that sound like nobody: "Elevate your…", "The future of…", "… reimagined", "Where X meets Y", "Not just X". Say what a person at the counter would say.

**Do not invent claims.** No prices, awards, customer numbers or quotes the user did not give you. Mention any small fact you had to make up, so they can correct it.
