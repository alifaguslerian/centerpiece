# Light, colour, type and words

`scripts/new.mjs` mixes four lights from the colour of your object and the name of the business, and deals six fonts. Read this to choose well among them, or to know when you have a reason to leave them.

## Light first, colour second

Decide where the light comes from and what time it feels like. The gradient follows from that, and so does everything else. "Low sun behind mist" gives you pale green at the centre and deeper green at the edges. "Teal to purple" gives you nothing.

- **Separate the object from the background** by lightness or by hue, and preferably both. Red grapefruit disappears on orange and jumps off yellow-green.
- **Let the light have a source.** The brightest part of the gradient is where the light is, and it should agree with the highlights on the object.
- **Three or four stops, unevenly spaced.** Evenly spaced stops look like a stripe chart. Shift the hue as well as the lightness: light areas lean warm, dark areas lean cool, or the other way round if the scene says so.
- **One action colour,** taken from the object. `new.mjs` does that for you.
- **Your own light:** `--light 150-clay`, a hue in degrees and a kind, with `--because`. The kinds are `morning` (pale), `noon` (full colour), `dusk` (turns into its neighbour), `clay` (earthy), `poster` (strong, light words) and `velvet` (dark, never black). Think twice before you take blue: it goes with everything, so it is on every page.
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

First ask how the business should feel, then what the object would look like as a letter: plump, stitched, chiselled, thin as a horizon. **A fat, funny font says that nothing serious happens here.** That is right for sweets and wrong for anyone who keeps something that matters to you.

| `--feel` | For | Fonts that carry it |
| --- | --- | --- |
| `calm` | People hand over something they care about, or come to rest | `big-shoulders-display`, `prata`, `oranienbaum`, `rufina`, `poiret-one`, `julius-sans-one`, `cormorant`, `aboreto`, `antic-didone`, `marcellus`, `tenor-sans`, `philosopher`, `belleza`, `fjord-one`, `kaisei-tokumin`, `gowun-batang`, `michroma`, `krona-one` |
| `precise` | Exact work, instruments, technique | `six-caps`, `big-shoulders-display`, `prata`, `oranienbaum`, `poiret-one`, `julius-sans-one`, `antic-didone`, `megrim`, `syncopate`, `tenor-sans`, `grenze-gotisch`, `michroma`, `krona-one`, `stardos-stencil`, `saira-stencil-one`, `tourney` |
| `warm` | Made by a person, close by | `lilita-one`, `gluten`, `rufina`, `vidaloka`, `almendra`, `marcellus`, `philosopher`, `federo`, `fjord-one`, `kaisei-tokumin`, `corben`, `oldenburg`, `bevan`, `grenze-gotisch`, `metamorphous`, `yuji-boku`, `potta-one`, `stardos-stencil` |
| `playful` | Cheap, sweet, for fun | `titan-one`, `lilita-one`, `modak`, `gluten`, `chicle`, `rammetto-one`, `londrina-solid`, `emilys-candy`, `oldenburg`, `rye`, `reggae-one`, `potta-one`, `carter-one`, `pixelify-sans`, `fascinate`, `spicy-rice`, `rampart-one` |
| `loud` | An event, a sale, a dare | `titan-one`, `rammetto-one`, `six-caps`, `londrina-solid`, `bowlby-one`, `rubik-mono-one`, `bungee`, `gravitas-one`, `limelight`, `ultra`, `bevan`, `rye`, `sancreek`, `pirata-one`, `reggae-one`, `carter-one`, `saira-stencil-one`, `monoton`, `climate-crisis`, `dela-gothic-one`, `spicy-rice` |


| The object is | Look for | Try on Fontsource |
| --- | --- | --- |
| Round, soft, edible | Fat and rounded | `titan-one`, `lilita-one`, `modak`, `gluten`, `chicle` |
| Tall, heavy, industrial | Condensed and heavy | `six-caps`, `big-shoulders-display`, `bowlby-one` |
| Precious, formal | High-contrast serif | `prata`, `oranienbaum`, `vidaloka`, `gravitas-one`, `limelight` |
| Thin, quiet, far away | Hairline | `poiret-one`, `julius-sans-one`, `megrim`, `cormorant` |
| Old, carved, printed | Slab, wood type or blackletter | `ultra`, `bevan`, `rye`, `sancreek`, `pirata-one`, `grenze-gotisch` |
| Painted by hand | Brush | `yuji-boku`, `reggae-one`, `potta-one`, `carter-one` |
| Electric, mechanical | Inline, stencil or pixel | `monoton`, `tourney`, `saira-stencil-one`, `pixelify-sans` |
| Strange | Distorted | `climate-crisis`, `rampart-one`, `dela-gothic-one` |

Quiet partners: `figtree`, `instrument-sans`, `onest`, `schibsted-grotesk`, `be-vietnam-pro`, `hanken-grotesk`.

Used by the gallery as headline fonts, so choose something else: Yeseva One, Fredoka, DynaPuff, Italiana, Fraunces, Sofia Sans and its condensed cuts, Shippori Mincho, Anton, Righteous, Shrikhand, Sansita Swashed, Berkshire Swash, Elsie Swash Caps, Unbounded, Bagel Fat One, Syne, Caprasimo, Newsreader, Rokkitt, Gloock, Bodoni Moda, Rozha One, Tilt Neon, League Gothic, Chango, Chonburi, Caveat Brush. Worn out, because agents choose them for every business: Young Serif, Abril Fatface, Playfair Display, DM Serif Display, Instrument Serif, Space Grotesk, Inter, Poppins.

Before you settle:

- Compare your actual headline in three or four of them: `node "$CP/scripts/specimen.mjs" "Your headline" ultra bevan rye --out specimen.png`. It also prints how tall the capitals are and how wide the headline runs, which you need for placing it. Many display fonts have a weak hyphen, comma or question mark, or no accented letters.
- `font.mjs` takes `--weight=900` for a font without a variable version, `--italic`, and `--axes=full` for all the axes of a variable font.
- **Other letters than English.** Give `new.mjs` the language with `--lang`. Then it deals only fonts that have its letters, from Turkish and Vietnamese to Chinese, Arabic and Hindi, and turns the page around for writing from the right. When `check.mjs` says that a font is shown without some letters, they came later: `font.mjs <page> <font> --add "ğş"` fetches them. In Chinese, Japanese and Korean only the headline has its own font, because a complete one weighs megabytes.
- In CSS, the family name is the Fontsource id, such as `"titan-one"`.
- Set the headline as large as the relation allows. When in doubt, go larger.

## Words

Write in the language the customers read.

| Part | Limit | What it does | Example |
| --- | --- | --- | --- |
| Headline | 5 words | Speaks about the object and the product at once | "Sisi gelapnya juga bagus" (the dark side is lovely too), for a moon calendar |
| Sentence | 12 words | Says what this is, with one concrete fact and no praise | "Donat hangat, habis sebelum siang." (warm doughnuts, gone before noon) |
| Action | 3 words | A verb and what you get | "Pesan selusin" (order a dozen) |
| Nav | 0 to 3 links | Sections this business would really have. None is fine for a page with nowhere else to go | "Donat, Kedai, Pesanan besar" |

**Test the sentence.** Read it to someone who has not seen the picture. They should be able to say what is for sale.

**Test the headline.** Take the picture away. The line should still be sensible, only flatter. If it loses nothing, it does not need the object. If it makes no sense at all, it is a riddle.

Headlines that sound like nobody: "Elevate your…", "The future of…", "… reimagined", "Where X meets Y", "Not just X". Say what a person at the counter would say.

### Where everything else goes

People will miss something: a price, an address, opening hours, a date. Do not squeeze it into the first screen, and do not leave it out without saying so.

- **The one fact people came for** takes the sentence. A museum that opens only at night says so.
- **An event** may have two short lines instead of one sentence: what and when, then what happens next. Date and place are the content there, so set them large. The checker counts them as one sentence, so keep both in `.cp-line`.
- **How it works, prices, area, contact** go below the first screen. See `below-the-first-screen.md`.
- **Facts you do not have** are left out and listed for the user. Never fill them in.

### The action

Make it one filled button: `class="cp-action cp-button"`, with `--cp-accent` for the shape, `--cp-on-accent` for its text and `--cp-round` for the corners. Take the colour from the object and the corners from its character. It is the only filled shape on the first screen. In blind tests, text links were overlooked every time, so use one only when there is nothing to do yet but read on, and then underline it.

If the place it leads to does not exist yet, use the best real thing you have (WhatsApp, email, a calendar file) and tell the user what to replace. Never leave them to discover a dead link.

**Do not invent claims.** No prices, awards, customer numbers or quotes the user did not give you. Mention any small fact you had to make up, so they can correct it.
