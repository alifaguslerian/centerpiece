# Centerpiece

**One page. One centerpiece. Drawn in code.**

A skill that teaches AI coding agents to build a landing page around one big thing, with the words built into it. No cards, no boxes, no divider lines. Something may have just happened to it, such as a splash or a falling petal, and everything loose on the page comes from that one cause. All of it is drawn by code: no photos and no stock images. If your agent has an image generator and an object is too hard to draw, it asks you first.

![Twenty-seven home pages, each built around one large object](skills/centerpiece/gallery/all.webp)

## Install

```sh
npx skills add alifaguslerian/centerpiece -g
```

This works with Claude Code, Codex, Cursor and the other agents that the [skills CLI](https://github.com/vercel-labs/skills) supports. `-g` installs it once for all your projects. Without it, the skill lands inside the project you are in, about 90 files and 1.3 MB that show up in git. That is useful when a team wants to share it.

By hand, copy the folder `skills/centerpiece` to where your agent looks for skills, such as `~/.claude/skills/`.

You need Node 20 or newer. The first time, your agent runs one setup command, which installs Playwright (20 MB) and uses your Chrome or Edge. Only if you have neither does it download a browser, about 140 MB on Windows. New pages fetch their fonts from the npm registry.

## Use

Ask for a page in your own words.

> Make a landing page for a piano tuner who visits people at home.

> My site looks like every other AI-made site. Fix the home page.

> Home page for a shop that sells second-hand cameras. In French, please.

The agent writes down five candidate objects, picks one, and decides what has just happened to it, or why it should stay still. It decides how the words and the object need each other, then draws, looks at the result, fixes the worst part and measures the rest. A home page goes on below the first screen, with scenes that answer a customer's next questions. You get plain HTML, CSS and images, about 180 KB for a visitor on a wide screen and 140 KB on a phone. That is the median of the gallery, and its heaviest page is 500 KB. Visitors never run the drawing code.

Its choices are in a file called `PLAN.md`, so you can disagree before the drawing starts. Say so if you want to approve the plan first.

**Not only English.** The fonts are chosen by the letters your words need, from Turkish and Vietnamese to Chinese, Hindi and Arabic, and pages that read from the right are composed from the right.

**Your files are safe.** A page gets a new folder of its own. The export never replaces or deletes a file that it did not write.

## Phones get their own composition

Same object, same idea, composed again for a tall screen.

![Seven of the same pages on a phone](docs/phone.webp)

## When not to use it

Dashboards, tables, long forms, catalogues and checkouts. People come to those to finish something, and a giant object is in the way. Use Centerpiece for the front door and let the pages behind it borrow its colours and type. The export includes a small kit for that.

It also will not draw real people, characters someone owns or other companies' logos.

## Does it work?

It depends on the AI you give it to. The skill brings the layout, the light, the fonts, the words and the checks. The object is drawn by your agent, and a stronger model draws a better one. Here are three pages that other AIs made with version 0.6.0, in one run each: two by Gemini, and on the right one by the free GitHub Copilot, whose mountain is plain while everything around it fits.

![Three pages made by Gemini and GitHub Copilot with the skill](docs/other-agents.webp)

**The blind test, with version 0.3.** We gave seven page requests to agents that had never seen this project, with and without the skill. Four other agents picked the page they would take, without knowing which was which. In each pair below, the page on the right was made with the skill.

![Seven pairs of pages made from the same request](docs/blind-test.webp)

They found the skill's page more memorable 23 times out of 28, and would take it 19 times. They also called the ordinary page clearer every single time. The one person who voted, the project's owner, split 4 to 3. So expect pages that people remember, not pages that always win. This test has not been repeated with later versions. The [full results](evals/RESULTS.md) include the losses and what we changed because of them.

**What it costs.** One page takes a while, because the agent draws, looks and draws again. In our tests that was 155,000 to 270,000 tokens. An agent that cannot open images can still build a page, but then you are the one who has to look.

## Gallery

The businesses are invented, and most of the words are Indonesian. These pages show the look: most of their buttons lead nowhere, and many plans are older than today's rules, so the checker is gentler with them than with yours. Each folder has a preview, the plan, the drawing code and the finished art.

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
| `skills/centerpiece/` | The skill, and all that gets installed |
| `skills/centerpiece/SKILL.md` | What the agent reads first: seven rules and eight steps |
| `skills/centerpiece/references/` | How to choose, compose, colour and draw, read one at a time |
| `skills/centerpiece/engine/` | Solids, clear liquids, materials, light, strand drawing and ready-made effects |
| `skills/centerpiece/scripts/` | Set up, build, compose, draw, check, fetch fonts, export |
| `gallery/` | The 27 examples, complete |
| `evals/` | The test requests and the results |
| `tests/`, `tools/` | For people who change the skill. Start with `CONTRIBUTING.md` |

## It does not start from nothing

Left alone, agents make the same page for every business: dark ground, cream serif, amber button, object on the right. So `scripts/new.mjs` mixes the light of each business from the colour of its object, deals it a layout, fonts and something that has just happened, and builds a page that already works. The agent then turns the placeholder object into the right one, and `scripts/fit.mjs` measures it and sets the words against its real edge. These six are untouched: nobody has drawn anything yet, and three of them are not in English.

![Six starting pages, in English, Indonesian, Turkish and Chinese](docs/starters.webp)

## Without an agent

Everything also works by hand. First see it work, with a page from the gallery:

```sh
git clone https://github.com/alifaguslerian/centerpiece && cd centerpiece
npm run setup
node skills/centerpiece/scripts/export.mjs gallery/hallam --out hallam-site
```

`hallam-site` is a finished website that you can put on any host. Now one of your own:

```sh
node skills/centerpiece/scripts/new.mjs my-page --name "Sea Soap" --shape round --feel calm --colour "#e8dcc4" --of plastic --headline "Swim, then soap" --line "Soap that lathers in salt water." --action "See soaps"
node skills/centerpiece/scripts/render.mjs my-page --draft
```

Open `my-page/shots/wide.png`. The page works, with a pear where your soap should be. What is left is yours:

1. Draw the object in `my-page/scene.js`, then run `fit.mjs my-page`, which composes the page around it, and `render.mjs my-page`.
2. In `my-page/index.html`, replace the menu, the links and the description of the picture.
3. Fill in `my-page/PLAN.md`: five objects you considered, what has just happened to yours, and at least three rounds of looking and improving.
4. `check.mjs my-page` lists what is missing. When it is content, `export.mjs my-page --out site` writes the website.

`check.mjs` measures contrast, overlaps, fonts, links, file sizes and the length of the words, on seven screens. It does not know whether the page is any good, and it is no full accessibility test. That is for your eyes. `skills/centerpiece/references/layout-and-phone.md` explains the coordinates.

## Licence

The skill and the gallery art: [MIT](LICENSE). **The pages you make are yours,** for any use, without credit, including the small stylesheet that comes with them. Fonts keep their own open licences, stored beside each font file, so leave those files where they are.
