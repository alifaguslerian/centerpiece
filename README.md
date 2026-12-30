# Centerpiece

**One page. One centerpiece. Drawn in code.**

A skill that teaches AI coding agents to build a landing page around one big thing, with the words built into it. No cards, no boxes, no divider lines. Something may have just happened to it, such as a splash or a falling petal, and everything loose on the page comes from that one cause. All of it is drawn by code: no photos, no stock images, no image generator.

![Twenty-seven home pages, each built around one large object](skills/centerpiece/gallery/all.webp)

## Install

```sh
npx skills add alifaguslerian/centerpiece
```

This works with Claude Code, Codex, Cursor and the other agents that the [skills CLI](https://github.com/vercel-labs/skills) supports. To install by hand for Claude Code:

```sh
git clone https://github.com/alifaguslerian/centerpiece ~/.claude/skills/centerpiece
```

You need Node 20 or newer. The first time it runs, your agent installs Playwright and its Chromium.

## Use

Ask for a page in your own words.

> Make a landing page for a piano tuner who visits people at home.

> My site looks like every other AI-made site. Fix the home page.

> Home page for a shop that sells second-hand cameras. In French, please.

The agent writes down five candidate objects, picks one, and decides what has just happened to it, or why it should stay still. It decides how the words and the object need each other, then draws, looks at the result, fixes the worst part and measures the rest. A home page goes on below the first screen, with scenes that answer a customer's next questions. You get plain HTML, CSS and images. Visitors never run the drawing code.

Its choices are in a file called `PLAN.md`, so you can disagree before the drawing starts. Say so if you want to approve the plan first.

## Phones get their own composition

Same object, same idea, composed again for a tall screen.

![Seven of the same pages on a phone](docs/phone.webp)

## When not to use it

Dashboards, tables, long forms, catalogues and checkouts. People come to those to finish something, and a giant object is in the way. Use Centerpiece for the front door and let the pages behind it borrow its colours and type. The export includes a small kit for that.

It also will not draw real people, characters someone owns or other companies' logos.

## Does it work?

We gave seven page requests to agents that had never seen this project, with and without the skill. Four other agents picked the page they would take, without knowing which was which. In each pair below, the page on the right was made with the skill.

![Seven pairs of pages made from the same request](docs/blind-test.webp)

They found the skill's page more memorable 23 times out of 28, and would take it 19 times. They also called the ordinary page clearer every single time. The one person who has voted so far, the project's owner, split 4 to 3. So expect pages that people remember, not pages that always win. The [full results](evals/RESULTS.md) include the losses and what we changed because of them.

## Gallery

The businesses are invented, and most of the words are Indonesian. Each folder has a preview, the plan, the drawing code and the finished art.

| Page | Object | How it is drawn |
| --- | --- | --- |
| [Akik](gallery/akik) | A slice of green agate with a pale crystal hollow | Surface |
| [Bolong](gallery/bolong) | Iced doughnuts from slightly above, one pink and one cocoa | Solid |
| [Byur](gallery/byur) | A glass of watermelon juice, one second after a slice fell in | Solid |
| [Gelato Nona](gallery/gelato-nona) | A cone with pistachio on strawberry | Solid |
| [Hallam](gallery/hallam) | A steel tuning fork, seen straight on, taller than the screen | Solid |
| [Kafilah](gallery/kafilah) | Dunes at sunset | Solid |
| [Kakao Kita](gallery/kakao-kita) | Melted chocolate, mid-swirl, filling the whole screen | Surface |
| [Kawah](gallery/kawah) | A volcano cut open | Surface |
| [Kembang Pagi](gallery/kembang) | A pink garden flower losing a few petals to the wind | Solid |
| [Kolam](gallery/kolam) | Two koi seen from above, circling | Surface |
| [Kutub](gallery/kutub) | One iceberg, cut by the waterline | Solid |
| [Lantai Dua](gallery/lantai-dua) | A mirror ball, close | Surface |
| [Layang](gallery/layang) | A patchwork hot-air balloon | Solid |
| [Lebah Rimba](gallery/lebah-rimba) | Honey running down from the top edge | Clear liquid |
| [Mentari](gallery/mentari) | One sunflower head rising from the bottom edge | Strands |
| [Merak](gallery/merak) | A peacock tail, opened | Strands |
| [Palung](gallery/palung) | One glowing jellyfish | Strands |
| [Peras](gallery/peras) | One slice of ruby grapefruit seen flat, just opened by a knife | Surface and solid |
| [Purnama](gallery/purnama) | The moon, close enough to see craters, half in shadow | Surface |
| [Raut](gallery/raut) | A freshly sharpened pencil at the end of its first line | Solid and strands |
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
| `SKILL.md` | What the agent reads first: seven rules and eight steps |
| `references/` | How to choose, compose, colour and draw, read one at a time |
| `engine/` | Solids, clear liquids, materials, light, strand drawing and ready-made effects |
| `scripts/` | Render, check, fetch a font, export |
| `assets/scenes/` | Five working objects that every new page starts from |
| `gallery/` | The 27 examples |
| `evals/` | The test requests and the results |
| `CONTRIBUTING.md` | How to change the skill itself |

## It does not start from nothing

Left alone, agents make the same page for every business: dark ground, cream serif, amber button, object on the right. So `scripts/new.mjs` mixes the light of each business from the colour of its object, deals it a layout, fonts and something that has just happened, and builds a page that already works. The agent then turns the placeholder object into the right one, and `scripts/fit.mjs` measures it and sets the words against its real edge. Five of these are the starting objects, untouched. The candle is what one of them became.

![Five starting pages and one finished page](docs/starters.webp)

## Without an agent

Everything also works by hand. `references/layout-and-phone.md` explains the coordinates.

```sh
npm install && npx playwright install chromium
node scripts/new.mjs "Sea Soap" --shape round --feel calm --colour "#e8dcc4" --of plastic    # mixes light, deals fonts, a layout and a moment
node scripts/new.mjs my-page --name "Sea Soap" --shape round --feel calm --colour "#e8dcc4" --of plastic --scene soft \
  --headline "Swim, then soap" --line "Soap that lathers in salt water." --action "See soaps"
node scripts/fit.mjs my-page                 # after you change the object: measures it, composes the page around it
node scripts/render.mjs my-page --draft      # draws, then photographs seven screen sizes
node scripts/check.mjs my-page               # contrast, overlaps, fonts, file size, copy length
node scripts/export.mjs my-page --out site   # plain files, ready to host
```

A pass from `check.mjs` means nothing is broken. Whether the page is any good is still for your eyes.

If you change the engine or a drawing recipe, run `node scripts/recipes.mjs`. It draws every recipe straight from the documentation.

## Licence

Code and art: [MIT](LICENSE). Fonts keep their own open licences, stored beside each font file.
