---
name: centerpiece
description: Design and build a landing page or home page around one large centerpiece, drawn in code, that fuses with the headline, with at most one moment around it, such as a splash, steam or falling petals. Each page gets its own object, light, gradient, typeface and copy, with a separate phone composition. Use whenever the user asks for a landing page, home page, hero section, launch page, coming-soon page, brand page, title screen or 404 page, or says a site looks generic, templated, boring or AI-made, or wants something distinctive without stock photos or interactive 3D, even if they never name this skill. Draws with shaders and canvas, renders to static images, then checks the result by measuring it and looking at it. Not for dashboards, admin screens, data tables, long forms, documentation or checkout flows.
license: MIT
compatibility: Needs Node 20+, npm, and Chrome, Edge or Chromium. Judging the result needs an agent that can open images.
---

# Centerpiece

One page. One centerpiece. Drawn in code.

You are making the front door of a product: one big thing, a few words that need it, and nothing without a reason. Code draws it once and saves an image, so visitors download a picture, not a program.

`$CP` below means the full path of the folder this file is in. Before you start, look at `$CP/gallery/all.webp`: 27 example pages that set the bar. If you cannot open images, first read **When something is missing** at the end.

## When not to use it

- **Pages for finishing a task:** dashboards, tables, long forms, catalogues, checkout. A giant object is in the way there. Offer to make the front page and give the inner pages the kit from step 8.
- **Goods that must look exactly like the real item.** Use the user's photos.
- **Real people's faces, characters someone owns, other companies' logos.** Choose another object.

## The seven rules

Each has a reason, so you can judge cases nobody wrote down.

1. **One centerpiece, and at most one moment.** The eye lands on one object. Around it something may just have happened: it splashed, steamed, was cut, lost its petals. Everything loose on the page comes from **one cause that you can say in one sentence**. Whatever has no cause goes. A page may also be still.
2. **The object comes from the product, and makes it believable.** Swap in a business from another field. If the picture still fits, it is decoration, so choose again. If it is a joke that hides what people come for, choose again too.
3. **The words and the object need each other, and the words win.** Every letter of the headline stays whole and readable at a glance. When the object gets in the way, the object moves. Text beside a picture is the layout everyone has seen. If the composition survives without the object, there is no relation yet.
4. **The first screen has one headline, one sentence, one action.** Five words, twelve words, three words at most. The headline may play; the **sentence says in plain words what this is**, and the action looks like something you can press. Everything else goes below.
5. **No divider lines, no boxes, no cards.** Space and size already separate things. Lines that belong to the object, such as threads, are fine. The one filled shape is the button.
6. **Its own light, gradient and headline font.** The page generator deals you a hand of these, because agents left alone all choose the same: dark ground, cream serif, amber button. Never reuse the pairing of a gallery page.
7. **Not seen means not finished.** Most mistakes only show in the render. Open the images, wide and phone.

## Set up once

```sh
node "$CP/scripts/setup.mjs"
```

It works from any folder and uses the Chrome or Edge that is already there. Only without one does it download a browser, and that can take many minutes. **Wait until it says "Ready".** Every script below needs it, and a page made by hand in the meantime is not what the user asked this skill for.

## The eight steps

Finish steps 1 to 4 before you write any drawing code. A good drawing cannot rescue the wrong object. `<page>` below is a new folder in the user's project.

### 1. Understand the product

What it is, who it is for, how it should feel, which language its customers read. Use names, prices and texts from the request exactly as given. If it does not say what the product is, ask one question. Otherwise decide, and write it down.

Decide how long the page is: a hero, a teaser, a login or a title screen is one screen; a **home page or landing page goes on below it**, with two to four scenes (`references/below-the-first-screen.md`).

### 2. Choose the object

Read `references/choosing-the-object.md`. Write five candidates from five directions, score them, take the winner. The first idea is nearly always the one everybody has. Name three things the winner could be mistaken for. Then decide its **moment**: what has just happened to it, or why it should stay still.

### 3. Take your hand

```sh
node "$CP/scripts/new.mjs" "Business name" --shape tall --feel calm --colour "#b5542e" --of ceramic --lang en
```

`--shape` is your object from the side you show: `tall`, `round` or `wide`. `--feel` is what a stranger should feel: `calm` (they hand over something they care about), `precise`, `warm`, `playful` or `loud`. `--colour` is the main colour of the object in life, and `--of` what it is made of. `--lang` is the language of the page, so that the fonts have all its letters. From these it mixes four lights for this business alone, and deals six headline fonts, a layout and a moment.

- **Layout: take the first one,** even if it is not the one you would choose. Every agent chooses the same two, and then all pages look alike. The second is for an object that cannot do the first: only things that hang can hang.
- **Light:** the one that sets the object off best. Take another than the blue one, if there is one.
- **Moment:** the first one, if your object can show its cause. Otherwise the second, another from the list, or `still`.
- **Font:** look at your real headline in all six with the `specimen.mjs` command it prints. Open the picture; do not choose by name.

You may leave the hand with `--because`. "It looks elegant" is no reason.

### 4. Write the words, build the page

Read the part about words in `references/color-type-copy.md`. Then build:

```sh
node "$CP/scripts/new.mjs" <page> --name "…" --shape tall --feel warm --colour "#…" --of plant --scene soft --light … --font … --headline "…" --line "…" --action "…" --lang en
node "$CP/scripts/render.mjs" <page> --draft
```

`--headline` may have `|` where it splits. For the layout `letter`, put the letter the object replaces in brackets, as in `B[O]LD`; a round object can only be an O or a 0. What you leave out is the first of its list. The command fetches the fonts and writes `PLAN.md`, `index.html` and `scene.js`.

`--scene` is the technique, and decides the object you start from:

| Your object | `--scene` | Then read | Gallery pages to learn from |
| --- | --- | --- | --- |
| Turned, cast, forged, or made of wood | `metal` | `references/drawing-solid.md` | tungku, hallam |
| Grown, cooked, kneaded, worn, matte | `soft` | `references/drawing-solid.md` | bolong, gelato-nona, kembang, raut |
| Flat, cut open, or seen from straight above | `surface` | `references/drawing-surface.md` | peras, akik, seduh, kakao-kita |
| Threads, hair, petals, grass, drops, lights | `strands` | `references/drawing-strands.md` | merak, mentari, palung, warung-malam |
| Crisp flat shapes, paper, print | `graphic` | `references/drawing-strands.md` | sahabat-pena |
| Clear liquid | `soft`, then `stage.liquid` | `references/drawing-solid.md` | lebah-rimba, byur |
| The letters themselves | any | `references/drawing-lettering.md` | tenun, warung-malam |

Open `shots/wide.png` and `shots/phone.png`. The page already works, with a moment drawn; only the object is wrong. Fill in the rest of `PLAN.md`: the candidates, the lookalikes, the moment, and, if the page goes on, the customer's questions. `gallery/hallam/PLAN.md` shows a finished one.

Tell the user in two or three lines what the object, layout and headline are. Carry on without waiting, unless they asked to approve the plan first.

### 5. Turn the placeholder into your object

**Do not start from an empty file, and do not rewrite `scene.js` in one go.** Keep the starter's light, shadow and surface, and exchange one thing at a time. Render after every line of this list, and open the picture:

1. **Outline.** Replace `shape` (or the paths) with three to six simple parts. In flat drawings, everything round or straight comes from `engine/shapes.js`, not from numbers typed by hand. Fill the circle the layout gives you: the object reaches from -1 to 1. Stop when `shots/glance.png` says what it is. **Then compose the page around it:** `node "$CP/scripts/fit.mjs" <page>` measures your object, makes it as large as the screen allows and sets the words against its real edge. Run it again whenever the outline changes. **If the object looks modest, it is too small:** let it leave the screen.
2. **Edges and joins.** Nothing real has a perfectly sharp edge. Round them and blend the joins with `smin`.
3. **The part only this object has:** a rim, a seam, a hinge, a stalk, a thread. Without one it looks like a toy brick.
4. **Surface.** Put pores, grain, engraving or stitches in `relief`, not in the colour. Then take a `--crop`: does it look real, or like a toy? Metal parts of a solid look like real metal with `real: true` in `stage.solid`; leave it out for a softer, drawn look. For flat drawings see **Real metal** in `references/drawing-surface.md`.
5. **Colour.** Three or four tones that change for a reason: worn edges, a ripe side, a burnt rim. Never one flat colour with noise on it.
6. **Light.** One clear bright highlight, one side in shade, and a contact shadow that touches the object.
7. **The moment.** `moment(stage, 'steam', …)` is already in `scene.js`. It finds the edge of your object and the free room by itself. Change its kind, colour or place (`at: 2` is two o'clock), and **draw the cause on the object**: the cut, the open rim, the gap. More in `references/drawing-effects.md`. If nothing fits, delete the line and write in the plan why the page is still.

```sh
node "$CP/scripts/render.mjs" <page> --draft                 # half size, quick
node "$CP/scripts/render.mjs" <page> --shots                 # after changing only text or CSS
node "$CP/scripts/render.mjs" <page> --crop 400,300,500,280  # close-up, in page pixels
node "$CP/scripts/render.mjs" <page>                         # full size
```

The `scene.js` of the closest gallery page shows how a part is built. Do not copy its object, colours or layout. Coordinates: `references/layout-and-phone.md`.

### 6. Fit the words to it

`node "$CP/scripts/fit.mjs" <page> --take 2` shows another arrangement of the same layout. Look at two before you settle; adjust by hand if needed. `--all` lists every layout that fits, for when yours truly fails. The phone is a second composition, not a crop. Then replace the nav, the links and the alt text, and build the scenes below the first screen with the same colours, parts and light. `gallery/hallam` is the complete example.

### 7. Look, then measure

Open `shots/wide.png` and `shots/phone.png`, then a close-up of the object and of every drawn letter. At least three times. Each time, add a numbered line under Rounds in `PLAN.md`: the ugliest part, and what you changed. Answer these questions as if you had never seen the code:

1. Open `shots/glance.png` first: the picture alone, thumbnail size. What are the first three things it could be? If a snack or a famous logo comes before the right answer, change the colour, the crop or the object.
2. Did you see the object first? Now cover the brand name: what does this business do, and what would you press? If a stranger cannot say within five seconds, rewrite the sentence or make the action plainer. Would they trust this business, or only smile at the joke?
3. What is happening in the picture? If you cannot say it in one sentence, remove pieces until you can. Is there a shape nobody intended, such as a face, a heart or blood?
4. Do the light and every shadow agree?
5. What is the ugliest part? There is always one. Fix that first.
6. Which gallery page is it most like? If the answer comes quickly, change something big.

If you can start a second agent, give it only the two screenshots and these questions. You will like your own drawing more than a stranger does. `references/mistakes.md` lists what usually goes wrong and why.

When the picture is good, draw it at full size and measure it:

```sh
node "$CP/scripts/render.mjs" <page>
node "$CP/scripts/check.mjs" <page>
```

Fix everything marked `x`. That includes an unfinished plan and fewer than three rounds, because the first render is never the best one. Answer everything marked `!` in `PLAN.md`. If the page goes on below, open `shots/wide-full.png` and `shots/phone-full.png` and ask what a customer still does not know. Then open `shots/all.png`, which shows every screen side by side. The tablet and the short phone are where text and object drift apart. A pass means nothing is broken. It does not mean the page is good.

**After three rounds that still do not convince you, go back to step 2 and change the object.** Polishing a weak idea is the most expensive mistake here.

### 8. Hand it over

```sh
node "$CP/scripts/export.mjs" <page> --out <folder>
```

It opens the result on its own and stops if anything is missing. It never replaces files that it did not write, so give it a new folder, or the one from last time. The folder holds the finished website, plus `kit/`: colours, type and a cut-out of the object for inner pages. In a React, Vue or similar project, move the markup into a component, load `page.css` with it, and put `art/` and `fonts/` with the other static files. Keep the class names and the `--u` unit, because the words are placed with them.

Tell the user:

- what the object is and why it belongs to their product, in one sentence
- where the files are
- what you invented, such as a name, a fact or a link, so they can replace it
- anything you could not check

## The user decides

If the user says it is ugly, it is ugly, even when every check passes. Ask what bothers them only if you cannot tell. Then change the thing they mean instead of defending it.

## When something is missing

- **You cannot open images.** You can still build the page, because the scripts measure it. Stay close to the starting object and change it in small steps. Under Rounds in `PLAN.md` write `Not seen: I cannot open images`, instead of rounds you did not do. Then check and export work. Do not say the page is finished: give the user `shots/all.png` and `shots/glance.png`, say that nobody has looked at them yet, and ask what they see.
- **There is no browser,** and `CHROME_PATH` does not help either. Say so. Do not deliver a page that has never been drawn.
- **You have an image generator and the object is hard to draw in code.** Code comes first. The end of `references/drawing-strands.md` shows how to place a generated object. Ask the user before you use it, because it can cost money, and say afterwards which part was generated.
- **The user wants movement.** Nothing moves by default. If they ask, move one thing slowly with CSS and switch it off under `prefers-reduced-motion`.
