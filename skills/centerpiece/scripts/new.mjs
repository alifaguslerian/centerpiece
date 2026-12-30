#!/usr/bin/env node
// Start a page. First ask for a hand of choices, then build a page that already works from the ones you pick.
//   node scripts/new.mjs "Business name" --shape tall --feel calm --colour "#c96a2e" --of ceramic
//   node scripts/new.mjs <page-dir> --name "Business name" --shape tall --feel calm --colour "#c96a2e" --of ceramic --scene soft --layout stands/left --light mint-morning \
//        --from "upper right" --font marcellus --headline "Two|parts" --line "What this is, in twelve words." --action "Do it" \
//        [--body figtree] [--lang en] [--because "why not from the hand"]
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { FEELS, FONTS, FROM, hand, LAYOUTS, SHAPES, WORN } from './choices.mjs';
import { VARIANTS, variantsOf } from './compose.mjs';
import { forms, letterOf, measure, plan, rank, write, wrong } from './fit.mjs';
import { browser, die, options, ROOT } from './lib.mjs';
import { KIND_NAMES, own } from './light.mjs';
import { able, extra, join, needs, quiet, rightToLeft } from './languages.mjs';
import { MADE, momentCode, MOMENTS } from './moments.mjs';

const SCENES = { metal: 'turned or cast things, metal, glass and wood', soft: 'things that grew, were baked or were kneaded; stone, wax, clay', surface: 'flat or cut-open things seen straight on', strands: 'things made of threads, hair, petals, grass or lights', graphic: 'crisp flat shapes, paper, print, toys' };
const o = options(process.argv.slice(2)), first = o._[0] || die('usage: new.mjs "Business name" --shape tall|round|wide --feel calm|precise|warm|playful|loud --colour "#rrggbb" --of metal|wood|…');
const list = (all) => Object.entries(all).map(([k, v]) => `  ${k.padEnd(10)}${v}`).join('\n');
if (!SHAPES[o.shape]) die(`--shape is missing. How is the object you chose, from the side you will show?\n${list(SHAPES)}`);
if (!FEELS[o.feel]) die(`--feel is missing. What should a stranger feel about this business?\n${list(FEELS)}`);

if (!/^#[0-9a-f]{6}$/i.test(o.colour || '')) die('--colour is missing. What is the main colour of your object, as it is in life? Six digits, such as "#c96a2e" for fired clay. The ground and the button are mixed to suit it');
if (!MADE[o.of]) die(`--of is missing. What is your object made of? The closest of: ${Object.keys(MADE).join(', ')}`);

if (!o.headline) {
  const h = hand(first, { ...o, sets: needs('', o.lang) }), pad = (s, n = 24) => String(s).padEnd(n);
  console.log(`Your hand for "${first}", ${o.feel}, with an object that is ${SHAPES[o.shape]}. It was mixed for this name and this colour: nobody else gets it. Pick one from each list.\n`);
  console.log('light'); for (const l of h.lights) console.log(`  ${pad(l.id)}${pad(l.say, 58)}${l.stops.join(' ')}`);
  console.log('from (where the light comes from)'); for (const k of h.from) console.log(`  ${k}`);
  console.log('font'); for (const f of h.fonts) console.log(`  ${pad(f.id)}${f.kind}`); console.log(`  See your headline in all of them: node scripts/specimen.mjs "Your headline" ${h.fonts.map((f) => f.id).join(' ')}`);
  console.log('layout (take the first; the second is only for an object that cannot do the first)'); for (const k of h.layouts) { const [a, b] = k.split('/'); console.log(`  ${pad(k)}${LAYOUTS[a].say}. Here: ${VARIANTS[a][b]}`); }
  console.log('moment (what has just happened to it; the page starts with the first one drawn)'); for (const k of h.moments) console.log(`  ${pad(k)}${MOMENTS[k][0]}. The object must show it: ${MOMENTS[k][1]}`); console.log(`  ${pad('still')}nothing. For a thing that people should find calm or precious`);
  console.log('scene (choose by the object, not from a hand)'); for (const [k, v] of Object.entries(SCENES)) console.log(`  ${pad(k)}${v}`);
  console.log(`\nThen: node scripts/new.mjs <page-dir> --name "${first}" --shape ${o.shape} --feel ${o.feel} --colour "${o.colour}" --of ${o.of} --font … --light … --headline "…" --line "…" --action "…" --lang ${o.lang && o.lang !== true ? o.lang : '…'}\nWhatever you leave out (--layout, --light, --from, --font, --moment, --scene) is the first of its list.`);
  process.exit(0);
}

const need = (k, list) => { const v = o[k]; if (!v || v === true) die(`--${k} is missing${list ? `. Choose from: ${list.join(', ')}` : ''}`); if (list && !list.includes(v)) die(`--${k} "${v}" does not exist. Choose from: ${list.join(', ')}`); return v; };
const SCENE = { metal: 'metal', wood: 'metal', paper: 'graphic', cloth: 'strands', glass: 'metal', ceramic: 'metal', stone: 'soft', plant: 'soft', food: 'soft', drink: 'metal', plastic: 'soft', ice: 'soft' }, sets = needs([o.name, o.headline, o.line, o.action].join(' '), o.lang), rtl = rightToLeft(sets), first_ = hand(String(o.name), { ...o, sets });
o.scene ||= SCENE[o.of]; o.layout ||= first_.layouts[0].startsWith('letter') && !String(o.headline).includes('[') ? first_.layouts[1] : first_.layouts[0]; o.light ||= first_.lights[0].id; o.from ||= first_.from[0]; const chosen = o.font; o.font ||= first_.fonts[0].id;
let font = need('font'); const name = need('name'), scene = need('scene', Object.keys(SCENES)), light = need('light'), from = need('from', Object.keys(FROM)), said = need('headline'), line = need('line'), action = need('action');
const h = hand(name, { ...o, sets }), event = o.moment || h.moments[0], [layout, asked] = need('layout').split('/'); if (!LAYOUTS[layout]) die(`--layout "${layout}" does not exist. Choose from: ${Object.keys(LAYOUTS).join(', ')}`); if (asked && !variantsOf(layout).includes(asked)) die(`"${layout}" has no "${asked}". Choose from: ${variantsOf(layout).join(', ')}`);
const variant = asked || h.layouts.find((k) => k.startsWith(`${layout}/`))?.split('/')[1] || variantsOf(layout)[0], C = h.lights.find((l) => l.id === light) || own(light, o.colour) || die(`--light "${light}" was not dealt. Choose from: ${h.lights.map((l) => l.id).join(', ')}. Your own is a hue in degrees and a kind, such as 150-clay, with --because. Kinds: ${KIND_NAMES.join(', ')}`), L = LAYOUTS[layout];
const dealt = { light: h.lights.map((l) => l.id), font: h.fonts.map((f) => f.id), layout: h.layouts.map((k) => k.split('/')[0]), from: h.from }, strays = Object.entries(dealt).filter(([k, list]) => !list.includes({ light, font, layout, from }[k])).map(([k]) => k);
if (strays.length && (!o.because || o.because === true)) die(`Not in the hand for "${name}": ${strays.join(', ')}. The hand exists because agents left alone all choose the same things. If yours is truly better, say why with --because "…"`);
const headline = forms(said)[layout] ?? said;   // some layouts want two parts, some one: the words stay the same
const known = Object.values(FONTS).some((g) => g[font]) || extra(needs('', o.lang))[font]; if (known && !able([font], needs(said, o.lang)).length) die(`${font} does not have all the letters of "${said}", so a browser would mix in another font. These have them: ${h.fonts.map((f) => f.id).join(', ')}`);
const feels = Object.values(FONTS).find((g) => g[font])?.[font]; if (feels && !sets.length && !feels.split(' ').includes(o.feel)) die(`${font} feels ${feels.replace(' ', ' and ')}, not ${o.feel}. Take one from the hand`);
const bad = wrong(layout, headline); if (bad) die(bad);
if (event !== 'still' && !MOMENTS[event]) die(`--moment "${event}" does not exist. Choose from: ${h.moments.join(', ')}, still. Others: ${Object.keys(MOMENTS).filter((k) => !h.moments.includes(k)).join(', ')}`);
if (layout === 'letter' && o.shape === 'round' && !/[oO0]/.test(letterOf(headline))) die(`People will read "O" where the "${letterOf(headline)}" should be: a round object can only be an O or a 0. Take a word that has one, or another layout from the hand: ${h.layouts.filter((k) => !k.startsWith('letter')).join(', ')}`);
if (`${path.resolve(first)}${path.sep}`.startsWith(ROOT + path.sep)) die(`${path.resolve(first)} is inside the skill itself, and would be lost with the next update. Make the page in the user's project`);
const there = (await readdir(first).catch((e) => (e.code === 'ENOENT' ? [] : die(`${first} cannot be used as a folder: ${e.message}`)))).filter((f) => !/^(\.DS_Store|Thumbs\.db|\.gitkeep)$/.test(f));
if (there.length) die(`${first} is not empty: it has ${there.slice(0, 5).join(', ')}${there.length > 5 ? ` and ${there.length - 5} more` : ''}. Nothing was changed. Give the page a new folder of its own, such as ${path.join(first, 'landing')}`);

if (rtl && /^(letter|curves)$/.test(layout)) die(`"${layout}" does not work with joined letters or from right to left. Take another layout: ${h.layouts.join(', ')}`);
const body = o.body || h.body[0], { system } = quiet(sets, [body]), esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), parts = headline.split('|').map((s) => s.trim()).filter(Boolean);
// Build it somewhere else. It only moves to its folder when it is whole, so a page that fails leaves nothing behind and touches nothing.
const work = await mkdtemp(path.join(os.tmpdir(), 'page-')); process.on('exit', () => rmSync(work, { recursive: true, force: true }));
const face = (id, text, ...more) => execFileSync(process.execPath, [path.join(ROOT, 'scripts/font.mjs'), work, id, `--text=${text}`, ...more], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
// A font may know a language and still lack one of its letters. Then the next one of the hand takes its place.
let title, lack; for (const id of chosen ? [font] : h.fonts.map((f) => f.id)) try { title = face(id, `${name} ${parts.join(' ')}`, '--strict'); font = id; break; } catch (e) { if (e.status !== 2) process.exit(1); lack = `${id} has no ${[...String(e.stdout).trim().slice(5)].join(' ')}`; }
if (!title) die(`${lack}, so a browser would mix in another font. ${chosen ? `Take another one: ${h.fonts.map((f) => f.id).filter((id) => id !== font).join(', ')}` : 'No font of this hand has all the letters. Choose one at fontsource.org, and say so with --font … --because "…"'}`);
const faces = [title, face(body, system.length ? 'Menu' : `${line} ${action}`)];
await writeFile(path.join(work, 'index.html'), `<!doctype html><html lang="${esc(o.lang === true || !o.lang ? 'en' : o.lang)}"${rtl ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}</title>
<link rel="icon" href="art/kit.webp"><link rel="stylesheet" href="../engine/page.css"><style>
${faces.join('\n')}
:root{--cp-display:"${font}",serif;--cp-body:"${body}",${system.map((f) => `"${f}",`).join('')}sans-serif;--cp-ground:${C.stops[1]};--cp-ink:${C.ink};--cp-accent:${C.accent};--cp-on-accent:${C.on};--cp-round:.4em}
/* layout: written by fit.mjs, in page pixels (1600 x 900, and 390 x 844 on a phone). Run it again when the object or the headline changes. */
.words{position:absolute}
/* end of layout */
</style></head><body><main class="cp">
<picture><source media="(max-aspect-ratio:1/1)" srcset="art/art-tall.webp"><img class="cp-art" src="art/art-wide.webp" alt="Say what the picture shows"></picture>
<header class="cp-top"><a class="cp-brand" href="#">${esc(name)}</a><nav class="cp-nav" id="nav"><a href="#" aria-current="page">One</a><a href="#">Two</a><a href="#">Three</a></nav><button class="cp-menu" aria-expanded="false" aria-controls="nav">Menu</button></header>
<div class="cp-stage"><h1 class="cp-headline">${esc(join(parts).replace(/[[\]]/g, ''))}</h1><div class="words"><p class="cp-line">${esc(line)} <br><a class="cp-action cp-button" href="#">${esc(action)}</a></p></div></div>
</main>
<!-- A home page or landing page goes on here. See references/below-the-first-screen.md
<section class="cp-scene" style="--cp-ground:${C.stops[2]}"><h2>One thought</h2><p>The answer to the customer's next question.</p></section>
-->
<script>const t=document.querySelector(".cp-top"),b=t.querySelector(".cp-menu");b.onclick=()=>b.setAttribute("aria-expanded",t.classList.toggle("open"))</script></body></html>
`);

// The scene, with the object anywhere for now, in shadows of the ink's hue.
const js = (await readFile(path.join(ROOT, 'assets/scenes', `${scene}.js`), 'utf8')).replace('/*VIEWS*/', '{ wide: { object: [800, 450, 250] }, tall: { object: [195, 420, 130] } }').replace('/*GROUND*/', `{ stops: [${C.stops.map((c) => `'${c}'`).join(', ')}], from: [${(FROM[from] || [0.5, 0.45]).join(', ')}] }`).replaceAll('/*SHADE*/', parseInt(C.ink.slice(3, 5), 16) > 128 ? '#0a0208' : C.ink);
const alone = "const thing = stage.blank(); object(thing, o); stage.put(thing);   // on its own stage first, so that the moment can find its edge", spare = event === 'parts' ? "\n// One loose part of the object, for the moment. Replace it with a real part: a link, a tooth, a card.\nconst part = (stage, { at, size, blur, shadow }) => stage.piece((s) => object(s, [...at, size]), { blur, shadow });\n" : '';
const acted = (event === 'still' ? js : js.replace(/if \(o\) object\(stage, o\);/, 'if (!o) return;\n      object(stage, o);').replace(/const ball = stage\.blank\(\); object\(ball, o\); stage\.put\(ball\);[^\n]*|(?<=\n      )object\(stage, o\);/, `${alone}\n      // The moment: ${MOMENTS[event][0]}. Add \`at: 2\` to move it to two o'clock, or \`size: 1.3\`. The object must show the cause: ${MOMENTS[event][1]}.\n      ${momentCode(event, { of: o.of, object: o.colour, seed: h.seed })}`)
  .replace(/(from '\/engine\/canvas\.js';\n)/, "$1import { moment } from '/engine/effects.js';\n").replace('\nexport const layers', `${spare}\nexport const layers`))
  .replace(/stage\.solid\(\{ shape, material,/, o.of === 'metal' && o.feel !== 'playful' ? "stage.solid({ real: true, /* real metal; leave this out for a softer, drawn look */ shape, material," : '$&');
await writeFile(path.join(work, 'scene.js'), acted.replace(/views: (\{.*\}),\n/, 'views: $1, // [x, y, radius] in page pixels, written by fit.mjs\n'));
// Compose around the placeholder, so that the page works from the start. fit.mjs does it again with the real object.
const note = { name, ...(rtl && { rtl }), ...(o.lang && o.lang !== true && { lang: o.lang }), layout, variant, headline, font, from, shape: o.shape, feel: o.feel, ink: C.ink, lightest: C.dark ? C.stops.at(-1) : C.stops[0], spare: h.layouts.find((k) => !k.startsWith(`${layout}/`) && !k.startsWith('letter')) }, b = await browser(); let done = null, others = [];
// If the layout cannot hold these words, take the other one from the hand, instead of sending the agent back.
const spare_ = h.layouts.map((k) => k.split('/')).filter(([k]) => k !== layout && k !== 'letter'), tries = [[layout, variant], ...spare_];
try { let m; for (const [k, v0] of tries) { note.layout = k; note.headline = forms(said)[k] ?? said; m = await measure(b, work, note); for (const v of [v0, ...variantsOf(k).filter((q) => q !== v0)]) { const p = plan(m, k, v, note.headline, name); if (!p) continue; note.variant = v; await write(work, note, m, p, { starter: true }); done = p; break; } if (done) break; } if (!done) others = rank(m, headline).slice(0, 4).map((r) => `${r.layout}/${r.variant}`); } finally { await b.close(); }
if (!done) die(`"${layout}" cannot hold this headline in ${font} beside such an object. Shorten the headline, take a narrower font${others.length ? `, or choose a layout that can: ${others.join(', ')}` : ''}`);
const text = (await readFile(path.join(ROOT, 'assets/PLAN.md'), 'utf8')).replace('**Light.** Where it comes from and what time it feels like. Gradient. Display font and body font.', `**Light.** ${C.say}, from ${from === 'behind the object' ? from : `the ${from}`.replace('the straight', 'straight').replace('the low', 'low')}. ${C.stops.join(' ')}. Headline font ${font}, body font ${body}.${strays.length ? ` Not from the hand (${strays.join(', ')}): ${o.because}` : ''}`)
  .replace('**Relation.** How the text and the object need each other. Wide: … Phone: …', `**Relation.** ${note.layout}/${note.variant}: ${LAYOUTS[note.layout].say.toLowerCase()}; ${VARIANTS[note.layout][note.variant]}. Wide: … Phone: …`).replace('**Words.** Headline / sentence / action.', `**Words.** ${join(parts).replace(/[[\]]/g, '')} / ${line} / ${action}`)
  .replace(/\*\*Moment\.\*\*[^\n]*/, event === 'still' ? '**Moment.** Still, because …' : layout === 'letter' ? '**Moment.** Still, because the object is a letter here, and a letter has to stand.' : `**Moment.** ${MOMENTS[event][0][0].toUpperCase()}${MOMENTS[event][0].slice(1)} (${event}). On the object you see: …`);
await writeFile(path.join(work, 'PLAN.md'), text); await writeFile(path.join(work, '.gitignore'), '# Photographs and reports for whoever makes the page. render.mjs and check.mjs write them again.\nshots/\nreport.json\n');
await mkdir(first, { recursive: true }); await cp(work, first, { recursive: true });
console.log(`${first} is a working page with a placeholder object${event !== 'still' && layout !== 'letter' ? ` and a moment: ${MOMENTS[event][0]}` : ''}${note.variant !== variant || note.layout !== layout ? ` (${note.layout}/${note.variant}, because ${layout}/${variant} cannot hold these words)` : ''}. Look at it now:\n  node scripts/render.mjs ${first} --draft\nThen replace the object in scene.js, one part at a time. As soon as its outline is right:\n  node scripts/fit.mjs ${first}\nIt measures your object and composes the page around it. Until then the layout belongs to the placeholder.\nThis folder is the workshop. export.mjs makes the website from it.`);
