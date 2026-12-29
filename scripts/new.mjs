#!/usr/bin/env node
// Start a page. First ask for a hand of choices, then build a page that already works from the ones you pick.
//   node scripts/new.mjs "Business name"
//   node scripts/new.mjs <page-dir> --name "Business name" --scene soft --layout stands --light fresh-mint --from "upper right" --font chango \
//        --headline "Two|parts" --line "What this is, in twelve words." --action "Do it" [--body figtree] [--lang en] [--because "why not from the hand"]
import { execFileSync } from 'node:child_process';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { FONTS, FROM, hand, LAYOUTS, LIGHTS, WORN } from './choices.mjs';
import { browser, die, open, options, ROOT, serve } from './lib.mjs';

const SCENES = { metal: 'turned or cast things, metal, glass and wood', soft: 'things that grew, were baked or were kneaded; stone, wax, clay', surface: 'flat or cut-open things seen straight on', strands: 'things made of threads, hair, petals, grass or lights', graphic: 'crisp flat shapes, paper, print, toys' };
const o = options(process.argv.slice(2)), first = o._[0] || die('usage: new.mjs "Business name"');

if (!o.layout) {
  const h = hand(first), pad = (s, n = 24) => String(s).padEnd(n);
  console.log(`Your hand for "${first}". Pick one from each list. They fit no gallery page, and another business gets other ones.\n`);
  console.log('light'); for (const k of h.lights) console.log(`  ${pad(k)}${pad(LIGHTS[k].say, 28)}${LIGHTS[k].stops.join(' ')}`);
  console.log('from (where the light comes from)'); for (const k of h.from) console.log(`  ${k}`);
  console.log('font'); for (const f of h.fonts) console.log(`  ${pad(f.id)}${f.kind}`); console.log(`  See your headline in all of them: node scripts/specimen.mjs "Your headline" ${h.fonts.map((f) => f.id).join(' ')}`);
  console.log('layout'); for (const k of h.layouts) console.log(`  ${pad(k)}${LAYOUTS[k].say}. Suits ${LAYOUTS[k].suits}`);
  console.log('scene (choose by the object, not from a hand)'); for (const [k, v] of Object.entries(SCENES)) console.log(`  ${pad(k)}${v}`);
  console.log(`\nThen: node scripts/new.mjs <page-dir> --name "${first}" --scene … --layout … --light … --from … --font … --headline "…" --line "…" --action "…"`);
  process.exit(0);
}

const need = (k, list) => { const v = o[k]; if (!v || v === true) die(`--${k} is missing${list ? `. Choose from: ${list.join(', ')}` : ''}`); if (list && !list.includes(v)) die(`--${k} "${v}" does not exist. Choose from: ${list.join(', ')}`); return v; };
const name = need('name'), scene = need('scene', Object.keys(SCENES)), layout = need('layout', Object.keys(LAYOUTS)), light = need('light', Object.keys(LIGHTS)), from = need('from', Object.keys(FROM)), font = need('font'), headline = need('headline'), line = need('line'), action = need('action');
const h = hand(name), dealt = { light: h.lights, font: h.fonts.map((f) => f.id), layout: h.layouts, from: h.from }, L = LAYOUTS[layout], C = LIGHTS[light];
const strays = Object.entries(dealt).filter(([k, list]) => !list.includes({ light, font, layout, from }[k])).map(([k]) => k);
if (strays.length && (!o.because || o.because === true)) die(`Not in the hand for "${name}": ${strays.join(', ')}. The hand exists because agents left alone all choose the same things. If yours is truly better, say why with --because "…"`);
if (WORN.includes(font) && strays.includes('font') && !o.because) die(`${font} is worn out`);
const parts = headline.split('|').map((s) => s.trim()).filter(Boolean);
if (parts.length !== L.parts) die(`"${layout}" needs a headline in ${L.parts} part${L.parts > 1 ? 's, split with |, such as "Warm|by seven"' : ', without |'}`);
if (layout === 'letter' && (parts[0].match(/_/g) || []).length !== 1) die('In "letter" one letter of the headline is the object. Write _ in its place and say the whole word in --name or change the aria-label later, such as "Gl_be"');
if (await access(path.join(first, 'scene.js')).then(() => true, () => false)) die(`${first} already has a page. Choose another folder`);

// Colours: the shadow is the ink's hue, deepened.
const body = o.body || h.body[0], esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), px = (n) => `calc(${Math.round(n * 10) / 10}*var(--u))`;
await mkdir(first, { recursive: true });
const face = (id) => execFileSync(process.execPath, [path.join(ROOT, 'scripts/font.mjs'), first, id], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const faces = [face(font), face(body)];

// On a phone a one-part headline breaks into two rows: at the space nearest the middle, or between two letters.
const halves = (() => { if (L.parts > 1) return parts; const t = parts[0], cuts = [...t].map((c, i) => i).filter((i) => (t.includes(' ') ? t[i] === ' ' : i > 0)); if (!cuts.length || (!t.includes(' ') && layout !== 'letter')) return [t]; const cut = cuts.sort((a, b) => Math.abs(a - t.length / 2) - Math.abs(b - t.length / 2))[0]; return [t.slice(0, cut).trim(), t.slice(cut).trim()]; })();
// Measure the words in the chosen font, so that they fill their boxes exactly.
await writeFile(path.join(first, 'index.html'), `<!doctype html><style>${faces.join('')}</style><p style="font-family:'${font}'">${esc(headline)}</p>`);
const site = await serve(first), b = await browser(); let M, H;
try { const { page } = await open(b, `${site.url}/page/index.html`, [800, 600]);
  const sizes = (list) => page.evaluate(([id, list]) => { const c = document.createElement('canvas').getContext('2d'); c.font = `1000px "${id}"`; return list.map((t) => { const m = c.measureText(t.replace('_', '')), caps = c.measureText(t.replace('_', '')); return { w: m.width / 1000, up: caps.actualBoundingBoxAscent / 1000, down: caps.actualBoundingBoxDescent / 1000, asc: m.fontBoundingBoxAscent / 1000, desc: m.fontBoundingBoxDescent / 1000 }; }); }, [font, list]);
  M = await sizes(parts); H = await sizes(halves);
} finally { await b.close(); site.close(); }
const place = (view) => { const V = L[view], M_ = view === 'tall' ? H : M, text = view === 'tall' ? halves : parts; if (L.curve) return null;
  const hole = (i) => (text[i].includes('_') ? 1.06 : 0), caps = Math.max(...M_.map((m) => m.up));                   // the object is as tall as the letters, plus air
  let sizes = V.rows.slice(0, text.length).map(([, , w, ht], i) => Math.min(w / (M_[i].w + hole(i) * caps), ht / M_[i].up)); if (text.length > 1) { const s = Math.min(...sizes); sizes = sizes.map(() => s); }
  return V.rows.slice(0, text.length).map(([x, y, w, ht, align], i) => { const s = sizes[i], m = M_[i], base = (0.92 - (m.asc + m.desc)) / 2 + m.asc, foot = layout === 'stands' ? y - i * (92 - m.up * s) + m.up * s : layout === 'splits' ? y + (ht + m.up * s) / 2 : y + ht; return { x, w, align, size: s, top: foot - base * s, top_: foot - m.up * s, foot, up: m.up, wide: m.w * s, down: m.down * s }; }); };
const W = place('wide'), T = place('tall');
const rule = (r, i) => `.r${i + 1}{left:${px(r.x)};width:${px(r.w)};top:${px(r.top)};font-size:${px(r.size)};text-align:${r.align}}`;
const below = (view, rows) => { let [x, y, w] = L[view].line; if (!y) y = rows.at(-1).foot + Math.min(rows.at(-1).down, 60) + (view === 'wide' ? 34 : 24); return `.words{left:${px(x)};top:${px(y)};width:${px(w)}${L[view].centred ? ';text-align:center' : ''}}`; };
const arcs = (view) => { const rows = L[view].arc, text = rows.length > 1 && halves.length > 1 ? halves : parts, m = text === halves ? H : M, [w, ht] = view === 'wide' ? [1600, 900] : [390, 844];
  const room = (r) => 2 * r * Math.asin(Math.min(0.94, (w / 2 - 24) / (r * 1.08)));                                       // the arc that stays on the screen
  const size = Math.min(L[view].size, ...text.map((t, i) => room(rows[i][2]) / m[i].w));
  return `<svg class="${view}" viewBox="0 0 ${w} ${ht}" aria-hidden="true">${text.map((t, i) => { const [cx, cy, r] = rows[i]; return `<path id="${view}${i}" d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none"/><text font-size="${size.toFixed(1)}"><textPath href="#${view}${i}" startOffset="50%" text-anchor="middle">${esc(t)}</textPath></text>`; }).join('')}</svg>`; };
const said = layout === 'letter' ? name : parts.join(' ');
// One row on a wide screen, two on a phone.
const whole = (show) => `<span class="r r1">${halves.map((t) => `<span>${show(t)}</span>`).join(layout === 'letter' ? '' : ' ')}</span>`;
const html = L.curve ? `<h1 class="at cp-headline" aria-label="${esc(said)}">${arcs('wide')}${arcs('tall')}</h1>`
  : layout === 'letter' ? `<h1 class="cp-headline" aria-label="${esc(said)}">${whole((t) => esc(t).replace('_', '<img src="art/letter.webp" alt="">'))}</h1>`
  : L.parts === 1 ? `<h1 class="cp-headline">${whole(esc)}</h1>`
  : `<h1 class="cp-headline">${parts.map((t, i) => `<span class="r r${i + 1}">${esc(t)}</span>`).join(' ')}</h1>`;
const css = L.curve ? `.cp-headline{left:0;top:0;width:100%;height:100%;pointer-events:none}.cp-headline svg{width:100%;height:100%;overflow:visible;display:block}.cp-headline text{fill:currentColor;font-family:var(--cp-display)}.cp-headline .tall{display:none}
${below('wide')}
@media (max-aspect-ratio:1/1){.cp-headline .tall{display:block}.cp-headline .wide{display:none}${below('tall')}}`
  : `.r{position:absolute;display:block;white-space:nowrap}
${layout === 'letter' ? `.r img{height:${(M[0].up * 1.0).toFixed(3)}em;width:auto;margin:0 ${(M[0].up * 0.03).toFixed(3)}em;vertical-align:baseline}\n` : ''}${W.map(rule).join('\n')}
${below('wide', W)}
@media (max-aspect-ratio:1/1){${L.parts === 1 && T.length > 1 ? `.r1{position:static}.r1 span{position:absolute;display:block;left:${px(24)};width:${px(342)};font-size:${px(T[0].size)};text-align:${T[0].align}}${T.map((r, i) => `.r1 span:nth-child(${i + 1}){top:${px(r.top)}}`).join('')}` : T.map(rule).join('')}${below('tall', T)}}`;
const bodyText = L.wideLine ? '.cp-line{text-wrap:wrap}' : '';
await writeFile(path.join(first, 'index.html'), `<!doctype html><html lang="${esc(o.lang === true || !o.lang ? 'en' : o.lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}</title>
<link rel="icon" href="art/kit.webp"><link rel="stylesheet" href="../engine/page.css"><style>
${faces.join('\n')}
:root{--cp-display:"${font}",serif;--cp-body:"${body}",sans-serif;--cp-ground:${C.stops[1]};--cp-ink:${C.ink};--cp-accent:${C.accent};--cp-on-accent:${C.on};--cp-round:.4em}
.words{position:absolute}${bodyText}
/* Positions are page pixels (1600 x 900, and 390 x 844 on a phone). Capitals run exactly from the top to the foot of their box. */
${css}
</style></head><body><main class="cp">
<picture><source media="(max-aspect-ratio:1/1)" srcset="art/art-tall.webp"><img class="cp-art" src="art/art-wide.webp" alt="Say what the picture shows"></picture>
<header class="cp-top"><a class="cp-brand" href="#">${esc(name)}</a><nav class="cp-nav" id="nav"><a href="#" aria-current="page">One</a><a href="#">Two</a><a href="#">Three</a></nav><button class="cp-menu" aria-expanded="false" aria-controls="nav">Menu</button></header>
<div class="cp-stage">${html}<div class="words"><p class="cp-line">${esc(line)} <br><a class="cp-action cp-button" href="#">${esc(action)}</a></p></div></div>
</main>
<!-- A home page or landing page goes on here. See references/below-the-first-screen.md
<section class="cp-scene" style="--cp-ground:${C.stops[2]}"><h2>One thought</h2><p>The answer to the customer's next question.</p></section>
-->
<script>const t=document.querySelector(".cp-top"),b=t.querySelector(".cp-menu");b.onclick=()=>b.setAttribute("aria-expanded",t.classList.toggle("open"))</script></body></html>
`);

const spot = (view) => { const V = L[view]; if (!V.object) return null; let [x, y, r] = V.object; if (layout === 'stands') { const rows = view === 'wide' ? W : T; y = rows[0].top_ - r * 0.93; x = Math.round(Math.min(x, rows[0].x + rows[0].wide * 0.7)); } return [x, Math.round(y), r]; };
const views = `{ wide: { object: ${JSON.stringify(spot('wide'))} }, tall: { object: ${JSON.stringify(spot('tall'))} } }`;
const source = FROM[from] || (() => { const s = spot('wide'); return s ? [+(s[0] / 1600).toFixed(2), +(s[1] / 900).toFixed(2)] : [0.5, 0.45]; })();
const js = (await readFile(path.join(ROOT, 'assets/scenes', `${scene}.js`), 'utf8')).replace('/*VIEWS*/', `${views},   // [x, y, radius] in page pixels`.replace(/,(\s+\/\/)/, '$1')).replace('/*GROUND*/', JSON.stringify({ stops: C.stops, from: source }).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'")).replaceAll('/*SHADE*/', parseInt(C.ink.slice(3, 5), 16) > 128 ? '#0a0208' : C.ink)
  .replace('  /*LETTER*/\n', layout === 'letter' ? '  letter: { size: [420, 420], draw: (stage) => object(stage, [210, 210, 204]) },\n' : '');
await writeFile(path.join(first, 'scene.js'), js.replace(/views: (\{.*\})\s+\/\/ (.*),\n/, 'views: $1, // $2\n'));
const plan = (await readFile(path.join(ROOT, 'assets/PLAN.md'), 'utf8')).replace('**Light.** Where it comes from and what time it feels like. Gradient. Display font and body font.', `**Light.** ${C.say}, from ${from === 'behind the object' ? from : `the ${from}`.replace('the straight', 'straight').replace('the low', 'low')}. ${C.stops.join(' ')}. Headline font ${font}, body font ${body}.${strays.length ? ` Not from the hand (${strays.join(', ')}): ${o.because}` : ''}`)
  .replace('**Relation.** How the text and the object need each other. Wide: … Phone: …', `**Relation.** ${layout}: ${L.say.toLowerCase()}. Wide: … Phone: …`).replace('**Words.** Headline / sentence / action.', `**Words.** ${parts.join(' ')} / ${line} / ${action}`);
await writeFile(path.join(first, 'PLAN.md'), plan);
console.log(`${first} is a working page with a placeholder object. Look at it now:\n  node scripts/render.mjs ${first} --draft\nThen replace the object in scene.js, one part at a time, and render after each part.`);
