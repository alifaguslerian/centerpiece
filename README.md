# Centerpiece

**One page. One centerpiece. Drawn in code.**

[![Release](https://img.shields.io/github/v/release/alifaguslerian/centerpiece?color=c8442e)](https://github.com/alifaguslerian/centerpiece/releases/latest) [![License: MIT](https://img.shields.io/badge/license-MIT-2f7d6b)](LICENSE)

A skill that teaches AI coding agents to build a landing page around one big thing, with the words built into it. No cards, no boxes, no divider lines, no stock photos. The object is drawn by code and saved as a picture, so visitors get a fast, ordinary website.

[![Twenty-seven home pages, each built around one large object](skills/centerpiece/gallery/all.webp)](https://alifaguslerian.github.io/centerpiece/)

**[Open all 27 pages](https://alifaguslerian.github.io/centerpiece/)** in your browser, on a computer or a phone.

[Start](#start) · [What you get](#what-you-get) · [How it works](#how-it-works) · [Your own project](#in-a-project-you-already-have) · [Does it work?](#does-it-work) · [Gallery](#gallery) · [Questions](#questions)

## Start

**1. Install it.** You need [Node](https://nodejs.org) 20 or newer.

```sh
npx skills add alifaguslerian/centerpiece -g
```

**2. Ask your agent for a page,** in your own words and your own language.

> Make a landing page for a piano tuner who visits people at home.

> My site looks like every other AI-made site. Fix the home page.

> Home page for a shop that sells second-hand cameras. In French, please.

**3. Look at it.** The agent tells you where the website is. If something bothers you, say so. "The object is ugly" is a good answer: it is told to change it, not to defend it.

A good request says what the business does, for whom, and what visitors should do. Names, dates and prices are used as you give them.

## Why

Left alone, agents make the same page for every business: dark ground, cream serif, amber button, object on the right. Centerpiece takes those choices away from them.

- **An object that belongs to the product.** The agent writes down five candidates and scores them. If the picture would suit another business as well, it is thrown out.
- **Words and object need each other.** The object becomes a letter, carries the headline or stands on it. A script measures its real outline and sets the words against it.
- **Every business gets its own hand** of light, fonts and layout, mixed from its name and the colour of its object.
- **At most one thing happens.** A splash, a falling petal, some steam: everything loose on the page comes from one cause.
- **The phone gets its own composition,** not a squeezed desktop.

![Seven of the same pages on a phone](docs/phone.webp)

## What you get

A folder with a finished website that you can put on any host.

```text
site/
├── index.html     real text, real links, one stylesheet
├── page.css
├── art/           the picture, once for wide screens and once for phones
├── fonts/         each with its licence
└── kit/           colours, type and the object cut out, for your other pages
```

- **Light:** about 180 KB for a visitor on a wide screen and 140 KB on a phone. That is the median of the gallery, and its heaviest page is 500 KB. The drawing code never reaches a visitor.
- **Measured:** contrast, overlaps, fonts, links, file sizes and the length of the words, on seven screens. A page that fails is not exported. This is no full accessibility test.
- **Yours:** use it for anything, without credit.

A home page goes on below the first screen, with scenes that answer a customer's next questions:

<img src="docs/whole-page.webp" alt="The whole home page of a piano tuner, on a wide screen and on a phone" width="480">

## How it works

1. **Choose.** Five objects from five directions, scored. What could the winner be mistaken for? What has just happened to it?
2. **Start from something that works.** A script mixes the light, deals the fonts and a layout, and builds a working page with a placeholder object.
3. **Draw.** The agent turns the placeholder into the right object, one part at a time, and looks at the picture after each.
4. **Fit.** The object is measured and the page composed around it, for wide screens and for phones.
5. **Look and improve,** at least three times: name the ugliest part, fix it, look again.
6. **Check and export.** The finished website is opened on its own before you get it.

Everything it decides is in a file called `PLAN.md`. If you want to approve the plan before any drawing, say so in your request.

These six are what step 2 gives, before anybody has drawn anything:

![Six starting pages, in English, Indonesian, Turkish and Chinese](docs/starters.webp)

## In a project you already have

The page is made in a new folder of its own, and the export never replaces or deletes a file that it did not write. So nothing changes in your project until you, or your agent, bring the page in:

| Your project | What happens |
| --- | --- |
| Plain HTML | Copy the exported folder to where your site lives |
| React, Next.js, Vue, Svelte | The skill tells the agent to move the markup into a component, load `page.css` with it, and put `art/` and `fonts/` with the static files |
| Inner pages | Use the colours, fonts and cut-out object in `kit/`, and keep those pages plain |

Moving a page into a framework is an instruction for the agent, and nobody has tested it in a real project yet. Look at the result with care, and [tell us](https://github.com/alifaguslerian/centerpiece/issues) if it goes wrong.

## When not to use it

Dashboards, tables, long forms, catalogues and checkouts. People come to those to finish something, and a giant object is in the way. Use Centerpiece for the front door.

It also will not draw real people, characters someone owns or other companies' logos. For goods that must look exactly like the real thing, use your photos.

## Does it work?

It depends on the AI you give it to. The skill brings the layout, the light, the fonts and the checks. The object is drawn by your agent, and a stronger model draws a better one. Here are three pages that other AIs made with version 0.6.0, in one run each: two by Gemini, and on the right one by the free GitHub Copilot, whose mountain is plain while everything around it fits.

![Three pages made by Gemini and GitHub Copilot with the skill](docs/other-agents.webp)

**A blind test, with version 0.3.** We gave seven page requests to agents that had never seen this project, with and without the skill. Four other agents picked the page they would take, without knowing which was which. In each pair below, the page on the right was made with the skill.

![Seven pairs of pages made from the same request](docs/blind-test.webp)

| Out of 28 votes | With the skill | Without |
| --- | --- | --- |
| Which page is more memorable? | **23** | 5 |
| Which would you take? | **19** | 9 |
| Which is clearer about what to do? | 0 | **28** |

The one person who voted, the project's owner, split 4 to 3. So expect pages that people remember, not pages that always win. This test has not been repeated with later versions. The [full results](evals/RESULTS.md) include the losses, a run that failed completely, and what we changed because of them.

## Install, update, remove

| To | Do this |
| --- | --- |
| Install for all your projects | `npx skills add alifaguslerian/centerpiece -g` |
| Install in one project, to share it with a team | `npx skills add alifaguslerian/centerpiece` (about 90 files, 1.3 MB) |
| Update | `npx skills update centerpiece -g` |
| Remove | `npx skills remove centerpiece -g` |
| By hand | Copy the folder `skills/centerpiece` to where your agent looks for skills, such as `~/.claude/skills/` |

The [skills CLI](https://github.com/vercel-labs/skills) supports Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and many others.

**What it needs**

| Part | Which |
| --- | --- |
| Node | 20 or newer |
| A browser | Your Chrome or Edge. Only if you have neither is one downloaded, about 140 MB on Windows |
| Playwright | 20 MB, installed the first time |
| An agent | It has to run commands. If it can open images as well, it can judge its own drawing |
| Tested on | Windows. macOS and Linux should work, but nobody has tried yet |

**What it does on your computer.** The scripts run on your machine. They get Playwright and fonts from the npm registry, open a small server that only your computer can reach, and draw in a browser without a window. They send nothing about you or your page anywhere. The skills CLI counts installs anonymously. Set `DISABLE_TELEMETRY=1` if you do not want that.

## Gallery

[Open them as a visitor would](https://alifaguslerian.github.io/centerpiece/), or click a picture here for the plan, the drawing code and the finished art. The businesses are invented, and most of the words are Indonesian. These pages show the look: most of their buttons lead nowhere, and many plans are older than today's rules, so the checker is gentler with them than with yours.

<table>
<tr>
<td width="33%" valign="top"><a href="gallery/akik"><img src="gallery/akik/preview.webp" alt="Akik: a slice of green agate with a pale crystal hollow" width="100%"></a><br><b><a href="gallery/akik">Akik</a></b><br>A slice of green agate with a pale crystal hollow. <i>Surface</i></td>
<td width="33%" valign="top"><a href="gallery/bolong"><img src="gallery/bolong/preview.webp" alt="Bolong: iced doughnuts from slightly above, one pink and one cocoa" width="100%"></a><br><b><a href="gallery/bolong">Bolong</a></b><br>Iced doughnuts from slightly above, one pink and one cocoa. <i>Solid</i></td>
<td width="33%" valign="top"><a href="gallery/byur"><img src="gallery/byur/preview.webp" alt="Byur: a glass of watermelon juice, one second after a slice fell in" width="100%"></a><br><b><a href="gallery/byur">Byur</a></b><br>A glass of watermelon juice, one second after a slice fell in. <i>Solid</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/gelato-nona"><img src="gallery/gelato-nona/preview.webp" alt="Gelato Nona: a cone with pistachio on strawberry" width="100%"></a><br><b><a href="gallery/gelato-nona">Gelato Nona</a></b><br>A cone with pistachio on strawberry. <i>Solid</i></td>
<td width="33%" valign="top"><a href="gallery/hallam"><img src="gallery/hallam/preview.webp" alt="Hallam: a steel tuning fork, seen straight on, taller than the screen" width="100%"></a><br><b><a href="gallery/hallam">Hallam</a></b><br>A steel tuning fork, seen straight on, taller than the screen. <i>Solid</i></td>
<td width="33%" valign="top"><a href="gallery/kafilah"><img src="gallery/kafilah/preview.webp" alt="Kafilah: dunes at sunset" width="100%"></a><br><b><a href="gallery/kafilah">Kafilah</a></b><br>Dunes at sunset. <i>Solid</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/kakao-kita"><img src="gallery/kakao-kita/preview.webp" alt="Kakao Kita: melted chocolate, mid-swirl, filling the whole screen" width="100%"></a><br><b><a href="gallery/kakao-kita">Kakao Kita</a></b><br>Melted chocolate, mid-swirl, filling the whole screen. <i>Surface</i></td>
<td width="33%" valign="top"><a href="gallery/kawah"><img src="gallery/kawah/preview.webp" alt="Kawah: a volcano cut open" width="100%"></a><br><b><a href="gallery/kawah">Kawah</a></b><br>A volcano cut open. <i>Surface</i></td>
<td width="33%" valign="top"><a href="gallery/kembang"><img src="gallery/kembang/preview.webp" alt="Kembang Pagi: a pink garden flower losing a few petals to the wind" width="100%"></a><br><b><a href="gallery/kembang">Kembang Pagi</a></b><br>A pink garden flower losing a few petals to the wind. <i>Solid</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/kolam"><img src="gallery/kolam/preview.webp" alt="Kolam: two koi seen from above, circling" width="100%"></a><br><b><a href="gallery/kolam">Kolam</a></b><br>Two koi seen from above, circling. <i>Surface</i></td>
<td width="33%" valign="top"><a href="gallery/kutub"><img src="gallery/kutub/preview.webp" alt="Kutub: one iceberg, cut by the waterline" width="100%"></a><br><b><a href="gallery/kutub">Kutub</a></b><br>One iceberg, cut by the waterline. <i>Solid</i></td>
<td width="33%" valign="top"><a href="gallery/lantai-dua"><img src="gallery/lantai-dua/preview.webp" alt="Lantai Dua: a mirror ball, close" width="100%"></a><br><b><a href="gallery/lantai-dua">Lantai Dua</a></b><br>A mirror ball, close. <i>Surface</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/layang"><img src="gallery/layang/preview.webp" alt="Layang: a patchwork hot-air balloon" width="100%"></a><br><b><a href="gallery/layang">Layang</a></b><br>A patchwork hot-air balloon. <i>Solid</i></td>
<td width="33%" valign="top"><a href="gallery/lebah-rimba"><img src="gallery/lebah-rimba/preview.webp" alt="Lebah Rimba: honey running down from the top edge" width="100%"></a><br><b><a href="gallery/lebah-rimba">Lebah Rimba</a></b><br>Honey running down from the top edge. <i>Clear liquid</i></td>
<td width="33%" valign="top"><a href="gallery/mentari"><img src="gallery/mentari/preview.webp" alt="Mentari: one sunflower head rising from the bottom edge" width="100%"></a><br><b><a href="gallery/mentari">Mentari</a></b><br>One sunflower head rising from the bottom edge. <i>Strands</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/merak"><img src="gallery/merak/preview.webp" alt="Merak: a peacock tail, opened" width="100%"></a><br><b><a href="gallery/merak">Merak</a></b><br>A peacock tail, opened. <i>Strands</i></td>
<td width="33%" valign="top"><a href="gallery/palung"><img src="gallery/palung/preview.webp" alt="Palung: one glowing jellyfish" width="100%"></a><br><b><a href="gallery/palung">Palung</a></b><br>One glowing jellyfish. <i>Strands</i></td>
<td width="33%" valign="top"><a href="gallery/peras"><img src="gallery/peras/preview.webp" alt="Peras: one slice of ruby grapefruit seen flat, just opened by a knife" width="100%"></a><br><b><a href="gallery/peras">Peras</a></b><br>One slice of ruby grapefruit seen flat, just opened by a knife. <i>Surface and solid</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/purnama"><img src="gallery/purnama/preview.webp" alt="Purnama: the moon, close enough to see craters, half in shadow" width="100%"></a><br><b><a href="gallery/purnama">Purnama</a></b><br>The moon, close enough to see craters, half in shadow. <i>Surface</i></td>
<td width="33%" valign="top"><a href="gallery/raut"><img src="gallery/raut/preview.webp" alt="Raut: a freshly sharpened pencil at the end of its first line" width="100%"></a><br><b><a href="gallery/raut">Raut</a></b><br>A freshly sharpened pencil at the end of its first line. <i>Solid and strands</i></td>
<td width="33%" valign="top"><a href="gallery/rimba"><img src="gallery/rimba/preview.webp" alt="Rimba: one red-capped mushroom seen from the height of a beetle" width="100%"></a><br><b><a href="gallery/rimba">Rimba</a></b><br>One red-capped mushroom seen from the height of a beetle. <i>Solid</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/rintik"><img src="gallery/rintik/preview.webp" alt="Rintik: a window with rain on it, city lights behind" width="100%"></a><br><b><a href="gallery/rintik">Rintik</a></b><br>A window with rain on it, city lights behind. <i>Strands</i></td>
<td width="33%" valign="top"><a href="gallery/sahabat-pena"><img src="gallery/sahabat-pena/preview.webp" alt="Sahabat Pena: a postage stamp" width="100%"></a><br><b><a href="gallery/sahabat-pena">Sahabat Pena</a></b><br>A postage stamp. <i>Surface and flat shapes</i></td>
<td width="33%" valign="top"><a href="gallery/seduh"><img src="gallery/seduh/preview.webp" alt="Seduh: a latte from straight above" width="100%"></a><br><b><a href="gallery/seduh">Seduh</a></b><br>A latte from straight above. <i>Surface</i></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="gallery/tenun"><img src="gallery/tenun/preview.webp" alt="Tenun: a cloth still on its threads" width="100%"></a><br><b><a href="gallery/tenun">Tenun</a></b><br>A cloth still on its threads. <i>Strands</i></td>
<td width="33%" valign="top"><a href="gallery/tungku"><img src="gallery/tungku/preview.webp" alt="Tungku: a thrown vase with blue glaze running over raw clay" width="100%"></a><br><b><a href="gallery/tungku">Tungku</a></b><br>A thrown vase with blue glaze running over raw clay. <i>Solid of revolution</i></td>
<td width="33%" valign="top"><a href="gallery/warung-malam"><img src="gallery/warung-malam/preview.webp" alt="Warung Malam: a neon sign on a rough wall" width="100%"></a><br><b><a href="gallery/warung-malam">Warung Malam</a></b><br>A neon sign on a rough wall. <i>Strands</i></td>
</tr>
</table>

## Questions

**How long does a page take, and what does it cost?** The agent draws, looks and draws again. In our tests that took 155,000 to 270,000 tokens a page. The free Copilot needed about 15 minutes.

**It says that the skill is not set up.** Run the command it prints, and wait for "Ready". It works from any folder.

**The object looks wrong or cheap.** Say what it looks like to you: "this looks like a plate of food, not a film reel". If a second try is no better, ask for another object. Polishing a weak idea costs the most.

**My agent built an ordinary page instead.** Ask for the skill by name: "Use the centerpiece skill."

**Which languages?** The fonts are chosen by the letters your words need, from Turkish and Vietnamese to Chinese, Hindi and Arabic. Pages in Arabic and Hebrew are composed from the right. In Chinese, Japanese and Korean the headline has its own font, and small text uses the one on the visitor's device.

**Can it move?** Nothing moves by default. Ask for it, and one thing will, slowly. Visitors who prefer less motion see it still.

**Does it use an image generator?** No. If your agent has one and an object is too hard to draw, it asks you first, because it can cost money.

**Can I use my own font, colour or photo?** Yes, say so in your request. A font of your own needs a file with its terms beside it, or the checker complains.

<details>
<summary><b>Working by hand, without an agent</b></summary>

First see it work, with a page from the gallery:

```sh
git clone https://github.com/alifaguslerian/centerpiece
cd centerpiece
npm run setup
node skills/centerpiece/scripts/export.mjs gallery/hallam --out hallam-site
```

`hallam-site` is a finished website. Now one of your own:

```sh
node skills/centerpiece/scripts/new.mjs my-page --name "Sea Soap" --shape round --feel calm --colour "#e8dcc4" --of plastic --headline "Swim, then soap" --line "Soap that lathers in salt water." --action "See soaps"
node skills/centerpiece/scripts/render.mjs my-page --draft
```

Open `my-page/shots/wide.png`. The page works, with a pear where your soap should be. What is left is yours:

1. Draw the object in `my-page/scene.js`, then run `fit.mjs my-page`, which composes the page around it, and `render.mjs my-page`.
2. In `my-page/index.html`, replace the menu, the links and the description of the picture.
3. Fill in `my-page/PLAN.md`: five objects you considered, what has just happened to yours, and at least three rounds of looking and improving.
4. `check.mjs my-page` lists what is missing. When it is content, `export.mjs my-page --out site` writes the website.

[layout-and-phone.md](skills/centerpiece/references/layout-and-phone.md) explains the coordinates.

</details>

<details>
<summary><b>What is in this repository</b></summary>

| Folder | What it holds |
| --- | --- |
| [`skills/centerpiece/`](skills/centerpiece) | The skill, and all that gets installed |
| [`skills/centerpiece/SKILL.md`](skills/centerpiece/SKILL.md) | What the agent reads first: seven rules and eight steps |
| [`skills/centerpiece/references/`](skills/centerpiece/references) | How to choose, compose, colour and draw, read one at a time |
| [`skills/centerpiece/engine/`](skills/centerpiece/engine) | Solids, clear liquids, materials, light, strands, exact shapes and ready-made effects |
| [`skills/centerpiece/scripts/`](skills/centerpiece/scripts) | Set up, build, compose, draw, check, fetch fonts, export |
| [`gallery/`](gallery) | The 27 examples, complete |
| [`evals/`](evals) | The test requests and the results |
| [`website/`](website) | The front page of the [online gallery](https://alifaguslerian.github.io/centerpiece/) |
| [`tests/`](tests), [`tools/`](tools) | For people who change the skill |

</details>

## Help it get better

The most useful thing you can send is a page that went wrong: your request, the AI you used and a screenshot, in an [issue](https://github.com/alifaguslerian/centerpiece/issues). To change the skill itself, start with [CONTRIBUTING.md](CONTRIBUTING.md). What changed is in the [changelog](CHANGELOG.md).

## Licence

The skill and the gallery art: [MIT](LICENSE). **The pages you make are yours,** for any use, without credit, including the small stylesheet that comes with them. Fonts keep their own open licences, stored beside each font file, so leave those files where they are.
