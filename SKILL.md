---
name: centerpiece
description: Design and build a landing page or home page around one large object, drawn in code, that fuses with the headline. Each page gets its own object, light, gradient, typeface and copy, with a separate phone composition. Use whenever the user asks for a landing page, home page, hero section, launch page, coming-soon page, brand page, title screen or 404 page, or says a site looks generic, templated, boring or AI-made, or wants something distinctive without stock photos or interactive 3D, even if they never name this skill. Draws with shaders and canvas, renders to static images, then checks the result by measuring it and looking at it. Not for dashboards, admin screens, data tables, long forms, documentation or checkout flows.
license: MIT
compatibility: Needs Node 20+, npm, and Chromium through Playwright. Judging the result needs an agent that can open images.
---

# Centerpiece

One page. One object. Drawn in code.

You are making the front door of a product: one big thing, a few words that need it, and nothing else. The object is drawn once by code and saved as an image, so visitors download a picture, not a program.

`$CP` below means the folder this file is in. Look at `$CP/docs/gallery.webp` before you start. It shows the 24 example pages, and it sets the bar.

## When not to use it

- **Pages for finishing a task:** dashboards, tables, long forms, catalogues, checkout. A giant object is in the way there. Offer to make the front page and give the inner pages the kit from step 8.
- **Goods that must look exactly like the real item.** Use the user's photos.
- **Real people's faces, characters someone owns, other companies' logos.** Choose another object.

## The seven rules

Each has a reason, so you can judge cases nobody wrote down.

1. **One object.** The eye should know where to land. If you need two nouns to say what is on the page, remove one.
2. **The object comes from the product.** Swap in a business from another field. If the picture still fits, it is decoration, so choose again.
3. **The words and the object need each other.** Text beside a picture is the layout everyone has seen. Slide the object away in your head. If the composition survives, there is no relation yet.
4. **One headline, one sentence, one action.** Five words, twelve words, three words at most. A front door opens; it does not explain.
5. **No divider lines, no boxes, no cards.** Space and size already separate things. Lines that belong to the object, such as threads, are fine.
6. **Its own light, gradient and headline font.** Never reuse the pairing of a gallery page or of the last page you made.
7. **Not seen means not finished.** Most mistakes only show in the render. Open the images, both wide and phone.

## Set up once

```sh
cd "$CP" && npm install && npx playwright install chromium
```

If the browser download is blocked, go on anyway: the scripts look for a Chrome that is already installed. If that folder is read-only, copy `engine`, `scripts`, `assets` and `package.json` to a writable folder and use that as `$CP`.

## The eight steps

Finish steps 1 to 4 before you write any drawing code. A good drawing cannot rescue the wrong object.

### 1. Understand the product

What it is, who it is for, how it should feel, which language its customers read. If the request does not say what the product is, ask one question. Otherwise decide, and write it down.

```sh
cp -r "$CP/assets/starter" <work>/<page-name>
```

`<work>` is any folder in the user's project. Steps 1 to 5 fill in `PLAN.md` there.

### 2. Choose the object

Read `references/choosing-the-object.md`. Write five candidates from five directions, score them, take the winner. The first idea is nearly always the one everybody has.

### 3. Choose the relation

Read `references/text-object-relations.md`. Decide how the words and the object need each other, for the wide screen and for the phone. This comes before drawing, because the camera and the empty space follow from it.

### 4. Write the words, choose the light and the type

Read `references/color-type-copy.md`. Fetch two fonts:

```sh
node "$CP/scripts/font.mjs" <page> <fontsource-id>
```

It saves the font and its licence, and prints an `@font-face` line to paste into `index.html`.

Then tell the user in two or three lines what the object, relation and headline are. Carry on without waiting, unless they asked to approve the plan first.

### 5. Choose the technique

| The object is | Technique | Read | Gallery pages to learn from |
| --- | --- | --- | --- |
| Solid, with volume and a shadow | Raymarched solid | `references/drawing-solid.md` | bolong, tungku, gelato-nona, hallam |
| Clear and liquid | Liquid | `references/drawing-solid.md` | lebah-rimba |
| Flat, cut open, wet, or seen from straight above | Surface shader | `references/drawing-surface.md` | peras, akik, seduh, kakao-kita |
| Many strands, drops, petals or lights | Canvas | `references/drawing-strands.md` | merak, mentari, palung, warung-malam |
| Graphic, with crisp flat shapes | Canvas | `references/drawing-strands.md` | sahabat-pena |

Open the `preview.webp` and `scene.js` of the one gallery page whose technique is closest. Learn how it is built. Do not copy its object, its colours or its layout. `gallery/hallam/PLAN.md` shows what a finished plan with its rounds looks like.

### 6. Draw

Read `references/layout-and-phone.md` for the coordinates, then write `scene.js` and the words in `index.html`. Work from big to small: silhouette, then light, then material, then detail. Stay in draft until the shape is right.

```sh
node "$CP/scripts/render.mjs" <page> --draft                 # half size, quick
node "$CP/scripts/render.mjs" <page> --only art --view tall  # one layer, one view
node "$CP/scripts/render.mjs" <page> --shots                 # after changing only text or CSS
node "$CP/scripts/render.mjs" <page>                         # full size
```

Draw the phone version at the same time, not at the end. It is a second composition of the same object, not a crop.

### 7. Look, then measure

Open `shots/wide.png` and `shots/phone.png`. Answer these in `PLAN.md` under Rounds, as if you had never seen the code:

1. What is this thing? If you hesitate, so will everyone.
2. What did you see first? Was it the object?
3. Is there a shape nobody intended, such as a face?
4. Do the light and every shadow agree?
5. What is the ugliest part? There is always one. Fix that first.
6. Which gallery page is it most like? If the answer comes quickly, change something big.

If you can start a second agent, give it only the two screenshots and these questions. You will like your own drawing more than a stranger does. `references/mistakes.md` lists what usually goes wrong and why.

When the picture is good, measure it:

```sh
node "$CP/scripts/check.mjs" <page>
```

Fix everything marked `x`, then open `tablet.png` and `phone-short.png` too, because those are where text and object drift apart. A pass means nothing is broken. It does not mean the page is good.

**After three rounds that still do not convince you, go back to step 2 and change the object.** Polishing a weak idea is the most expensive mistake here.

### 8. Hand it over

```sh
node "$CP/scripts/export.mjs" <page> --out <folder>
```

The folder holds plain HTML, CSS, images and fonts, plus `kit/`: colours, type and a transparent cut-out of the object for icons, empty states and inner pages. In a React, Vue or similar project, move the markup into a component, load `page.css` with it, and put `art/` and `fonts/` with the other static files. Keep the class names and the `--u` unit, because the words are placed with them.

Tell the user:

- what the object is and why it belongs to their product, in one sentence
- where the files are
- what you invented, such as a name, a fact or a link, so they can replace it
- anything you could not check

## The user decides

If the user says it is ugly, it is ugly, even when every check passes. Ask what bothers them only if you cannot tell. Then change the thing they mean instead of defending it.

## When something is missing

- **You cannot open images.** Do not say the page is finished. Give the user the screenshots and say nobody has looked at them yet.
- **There is no browser.** `render.mjs` tries Playwright's Chromium, then `CHROME_PATH`, then an installed Chrome. If all fail, say so. Do not deliver a page that has never been drawn.
- **You have an image generator and the object is hard to draw in code.** Code comes first. If you do use the generator, make one whole object on a plain background with no lettering, save it in the page folder as `source/object.png`, and place it from `scene.js` as shown at the end of `references/drawing-strands.md`. Everything else stays code. Tell the user which part was generated, because it can cost money.
- **The user wants movement.** Pages are still by default. If they ask, move one thing slowly with CSS and switch it off under `prefers-reduced-motion`.
