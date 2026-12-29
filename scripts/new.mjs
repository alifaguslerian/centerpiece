#!/usr/bin/env node
// Start a page. First ask for a hand of choices, then build a page that already works from the ones you pick.
//   node scripts/new.mjs "Business name" --shape tall --feel calm
//   node scripts/new.mjs <page-dir> --name "Business name" --shape tall --feel calm --scene soft --layout stands/left --light fresh-mint \
//        --from "upper right" --font marcellus --headline "Two|parts" --line "What this is, in twelve words." --action "Do it" \
//        [--body figtree] [--lang en] [--because "why not from the hand"]
import { execFileSync } from 'node:child_process';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { FEELS, FONTS, FROM, hand, LAYOUTS, LIGHTS, SHAPES, WORN } from './choices.mjs';
import { VARIANTS, variantsOf } from './compose.mjs';
import { letterOf, measure, plan, rank, write, wrong } from './fit.mjs';
import { browser, die, options, ROOT } from './lib.mjs';

const SCENES = { metal: 'turned or cast things, metal, glass and wood', soft: 'things that grew, were baked or were kneaded; stone, wax, clay', surface: 'flat or cut-open things seen straight on', strands: 'things made of threads, hair, petals, grass or lights', graphic: 'crisp flat shapes, paper, print, toys' };
const o = options(process.argv.slice(2)), first = o._[0] || die('usage: new.mjs "Business name" --shape tall|round|wide --feel calm|precise|warm|playful|loud');
const list = (all) => Object.entries(all).map(([k, v]) => `  ${k.padEnd(10)}${v}`).join('\n');
if (!SHAPES[o.shape]) die(`--shape is missing. How is the object you chose, from the side you will show?\n${list(SHAPES)}`);
if (!FEELS[o.feel]) die(`--feel is missing. What should a stranger feel about this business?\n${list(FEELS)}`);

if (!o.layout) {
  const h = hand(first, o), pad = (s, n = 24) => String(s).padEnd(n);
  console.log(`Your hand for "${first}", ${o.feel}, with an object that is ${SHAPES[o.shape]}. Pick one from each list. They fit no gallery page, and another business gets other ones.\n`);
  console.log('light'); for (const k of h.lights) console.log(`  ${pad(k)}${pad(LIGHTS[k].say, 28)}${LIGHTS[k].stops.join(' ')}`);
  console.log('from (where the light comes from)'); for (const k of h.from) console.log(`  ${k}`);
  console.log('font'); for (const f of h.fonts) console.log(`  ${pad(f.id)}${f.kind}`); console.log(`  See your headline in all of them: node scripts/specimen.mjs "Your headline" ${h.fonts.map((f) => f.id).join(' ')}`);
  console.log('layout'); for (const k of h.layouts) { const [a, b] = k.split('/'); console.log(`  ${pad(k)}${LAYOUTS[a].say}. Here: ${VARIANTS[a][b]}`); }
  console.log('scene (choose by the object, not from a hand)'); for (const [k, v] of Object.entries(SCENES)) console.log(`  ${pad(k)}${v}`);
  console.log(`\nThen: node scripts/new.mjs <page-dir> --name "${first}" --shape ${o.shape} --feel ${o.feel} --scene … --layout … --light … --from … --font … --headline "…" --line "…" --action "…"`);
  process.exit(0);
}

const need = (k, list) => { const v = o[k]; if (!v || v === true) die(`--${k} is missing${list ? `. Choose from: ${list.join(', ')}` : ''}`); if (list && !list.includes(v)) die(`--${k} "${v}" does not exist. Choose from: ${list.join(', ')}`); return v; };
const name = need('name'), scene = need('scene', Object.keys(SCENES)), light = need('light', Object.keys(LIGHTS)), from = need('from', Object.keys(FROM)), font = need('font'), headline = need('headline'), line = need('line'), action = need('action');
const h = hand(name, o), [layout, asked] = need('layout').split('/'); if (!LAYOUTS[layout]) die(`--layout "${layout}" does not exist. Choose from: ${Object.keys(LAYOUTS).join(', ')}`); if (asked && !variantsOf(layout).includes(asked)) die(`"${layout}" has no "${asked}". Choose from: ${variantsOf(layout).join(', ')}`);
const variant = asked || h.layouts.find((k) => k.startsWith(`${layout}/`))?.split('/')[1] || variantsOf(layout)[0], C = LIGHTS[light], L = LAYOUTS[layout];
const dealt = { light: h.lights, font: h.fonts.map((f) => f.id), layout: h.layouts.map((k) => k.split('/')[0]), from: h.from }, strays = Object.entries(dealt).filter(([k, list]) => !list.includes({ light, font, layout, from }[k])).map(([k]) => k);
if (strays.length && (!o.because || o.because === true)) die(`Not in the hand for "${name}": ${strays.join(', ')}. The hand exists because agents left alone all choose the same things. If yours is truly better, say why with --because "…"`);
const feels = Object.values(FONTS).find((g) => g[font])?.[font]; if (feels && !feels.split(' ').includes(o.feel)) die(`${font} feels ${feels.replace(' ', ' and ')}, not ${o.feel}. Take one from the hand`);
const bad = wrong(layout, headline); if (bad) die(bad);
if (layout === 'letter' && o.shape === 'round' && !/[oO0]/.test(letterOf(headline))) die(`People will read "O" where the "${letterOf(headline)}" should be: a round object can only be an O or a 0. Take a word that has one, or another layout from the hand: ${h.layouts.filter((k) => !k.startsWith('letter')).join(', ')}`);
if (await access(path.join(first, 'scene.js')).then(() => true, () => false)) die(`${first} already has a page. Choose another folder`);

const body = o.body || h.body[0], esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), parts = headline.split('|').map((s) => s.trim()).filter(Boolean);
await mkdir(first, { recursive: true });
const face = (id) => execFileSync(process.execPath, [path.join(ROOT, 'scripts/font.mjs'), first, id], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const faces = [face(font), face(body)];
await writeFile(path.join(first, 'index.html'), `<!doctype html><html lang="${esc(o.lang === true || !o.lang ? 'en' : o.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}</title>
<link rel="icon" href="art/kit.webp"><link rel="stylesheet" href="../engine/page.css"><style>
${faces.join('\n')}
:root{--cp-display:"${font}",serif;--cp-body:"${body}",sans-serif;--cp-ground:${C.stops[1]};--cp-ink:${C.ink};--cp-accent:${C.accent};--cp-on-accent:${C.on};--cp-round:.4em}
/* layout: written by fit.mjs, in page pixels (1600 x 900, and 390 x 844 on a phone). Run it again when the object or the headline changes. */
.words{position:absolute}
/* end of layout */
</style></head><body><main class="cp">
<picture><source media="(max-aspect-ratio:1/1)" srcset="art/art-tall.webp"><img class="cp-art" src="art/art-wide.webp" alt="Say what the picture shows"></picture>
<header class="cp-top"><a class="cp-brand" href="#">${esc(name)}</a><nav class="cp-nav" id="nav"><a href="#" aria-current="page">One</a><a href="#">Two</a><a href="#">Three</a></nav><button class="cp-menu" aria-expanded="false" aria-controls="nav">Menu</button></header>
<div class="cp-stage"><h1 class="cp-headline">${esc(parts.join(' ').replace(/[[\]]/g, ''))}</h1><div class="words"><p class="cp-line">${esc(line)} <br><a class="cp-action cp-button" href="#">${esc(action)}</a></p></div></div>
</main>
<!-- A home page or landing page goes on here. See references/below-the-first-screen.md
<section class="cp-scene" style="--cp-ground:${C.stops[2]}"><h2>One thought</h2><p>The answer to the customer's next question.</p></section>
-->
<script>const t=document.querySelector(".cp-top"),b=t.querySelector(".cp-menu");b.onclick=()=>b.setAttribute("aria-expanded",t.classList.toggle("open"))</script></body></html>
`);

// The scene, with the object anywhere for now, in shadows of the ink's hue.
const js = (await readFile(path.join(ROOT, 'assets/scenes', `${scene}.js`), 'utf8')).replace('/*VIEWS*/', '{ wide: { object: [800, 450, 250] }, tall: { object: [195, 420, 130] } }').replace('/*GROUND*/', `{ stops: [${C.stops.map((c) => `'${c}'`).join(', ')}], from: [${(FROM[from] || [0.5, 0.45]).join(', ')}] }`).replaceAll('/*SHADE*/', parseInt(C.ink.slice(3, 5), 16) > 128 ? '#0a0208' : C.ink);
await writeFile(path.join(first, 'scene.js'), js.replace(/views: (\{.*\}),\n/, 'views: $1, // [x, y, radius] in page pixels, written by fit.mjs\n'));
// Compose around the placeholder, so that the page works from the start. fit.mjs does it again with the real object.
const note = { name, layout, variant, headline, font, from, shape: o.shape, feel: o.feel, ink: C.ink, lightest: C.dark || light === 'blue-poster' ? C.stops.at(-1) : C.stops[0] }, b = await browser(); let done = null, others = [];
try { const m = await measure(b, first, note); for (const v of [variant, ...variantsOf(layout).filter((k) => k !== variant)]) { const p = plan(m, layout, v, headline, name); if (!p) continue; note.variant = v; await write(first, note, m, p, { starter: true }); done = p; break; } if (!done) others = rank(m, headline).slice(0, 4).map((r) => `${r.layout}/${r.variant}`); } finally { await b.close(); }
if (!done) { for (const f of ['index.html', 'scene.js', 'art', 'fonts']) await rm(path.join(first, f), { recursive: true, force: true }); die(`"${layout}" cannot hold this headline in ${font} beside such an object. Shorten the headline, take a narrower font${others.length ? `, or choose a layout that can: ${others.join(', ')}` : ''}`); }
const text = (await readFile(path.join(ROOT, 'assets/PLAN.md'), 'utf8')).replace('**Light.** Where it comes from and what time it feels like. Gradient. Display font and body font.', `**Light.** ${C.say}, from ${from === 'behind the object' ? from : `the ${from}`.replace('the straight', 'straight').replace('the low', 'low')}. ${C.stops.join(' ')}. Headline font ${font}, body font ${body}.${strays.length ? ` Not from the hand (${strays.join(', ')}): ${o.because}` : ''}`)
  .replace('**Relation.** How the text and the object need each other. Wide: … Phone: …', `**Relation.** ${layout}/${note.variant}: ${L.say.toLowerCase()}; ${VARIANTS[layout][note.variant]}. Wide: … Phone: …`).replace('**Words.** Headline / sentence / action.', `**Words.** ${parts.join(' ').replace(/[[\]]/g, '')} / ${line} / ${action}`);
await writeFile(path.join(first, 'PLAN.md'), text);
console.log(`${first} is a working page with a placeholder object${note.variant !== variant ? ` (${layout}/${note.variant}, because ${variant} cannot hold these words)` : ''}. Look at it now:\n  node scripts/render.mjs ${first} --draft\nThen replace the object in scene.js, one part at a time. As soon as its outline is right:\n  node scripts/fit.mjs ${first}\nIt measures your object and composes the page around it. Until then the layout belongs to the placeholder.`);
