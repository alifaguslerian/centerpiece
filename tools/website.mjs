#!/usr/bin/env node
// The online gallery: every gallery page as a visitor gets it, behind one page that shows them all. GitHub Pages runs this after a push to main.
//   node tools/website.mjs                     build it in site/. Needs only Node
//   node tools/website.mjs --photos [byur …]   photograph the pages again, all or some. Needs the browser
//   node tools/website.mjs --look              build it, and open it on http://127.0.0.1
// Changes nothing in gallery/. The pictures of the pages are in website/shots/.
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { follow } from '../skills/centerpiece/scripts/site.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), GALLERY = path.join(REPO, 'gallery'), WEB = path.join(REPO, 'website');
const HOME = 'https://alifaguslerian.github.io/centerpiece/', CODE = 'https://github.com/alifaguslerian/centerpiece';
/** [column, row] of the upper left cell of a large picture, five columns wide. The words take the first three columns of the first two rows. */
export const LARGE = { byur: [4, 1], kembang: [2, 3], bolong: [4, 4], 'lantai-dua': [1, 5], hallam: [3, 6], raut: [1, 8], palung: [4, 8], kutub: [2, 10], layang: [4, 11] };
/** The small ones flow around them in this order, so that neighbours differ in colour. */
export const ORDER = ['tungku', 'rintik', 'mentari', 'purnama', 'gelato-nona', 'kolam', 'merak', 'peras', 'kawah', 'sahabat-pena', 'rimba', 'kafilah', 'akik', 'warung-malam', 'seduh', 'tenun', 'lebah-rimba', 'kakao-kita'];

const safe = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const names = async () => (await readdir(GALLERY, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name);

/** What a visitor of an example should know, below the page itself. Buttons that led nowhere, or to an invented address, lead here. */
const NOTE = 'an-example';
const light = (hex) => { const [r, g, b] = hex.match(/\w\w/g).map((v) => { const x = parseInt(v, 16) / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/** The ink of a page belongs on its picture, which may be light while the ground behind it is dark. */
export function inkFor(html) { const [ground, ink] = ['ground', 'ink'].map((n) => { const v = html.match(new RegExp(`--cp-${n}:\\s*#([0-9a-f]{3,6})\\b`, 'i'))?.[1]; if (!v) throw new Error(`no --cp-${n}`); return v.length === 3 ? v.replace(/./g, '$&$&') : v; }); return contrast(ground, ink) >= 4.5 ? 'var(--cp-ink)' : contrast(ground, 'ffffff') >= 4.5 ? '#fff' : '#000'; }
const note = (name, title, next, nextTitle, ink) => `<style>
html{scroll-behavior:smooth}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
.eg{padding:clamp(4rem,9vw,8rem) var(--edge);background:var(--cp-ground);color:${ink};font-family:var(--cp-body)}
.eg h2{font:400 clamp(2.5rem,6vw,5.5rem)/1 var(--cp-display);max-width:12em;text-wrap:balance}
.eg p{font-size:clamp(1.0625rem,1.5vw,1.375rem);line-height:1.5;max-width:32em;margin-top:1.2em}
.eg nav{display:flex;flex-wrap:wrap;gap:.4em 2em;margin-top:1.6em;font-size:clamp(1.0625rem,1.5vw,1.375rem);font-weight:700}
.eg a{color:inherit;padding:.4em 0;text-underline-offset:.25em}.eg a:focus-visible{outline:3px solid currentColor;outline-offset:4px}
</style><footer class="eg" id="${NOTE}" lang="en"><h2>${safe(title)} is made up.</h2>
<p>This is an example page, so its buttons end here. An AI agent drew the picture in code, with a free skill called Centerpiece.</p>
<nav aria-label="Centerpiece"><a href="../">See all the pages</a><a href="../${next}/">Next: ${safe(nextTitle)}</a><a href="${CODE}/tree/main/gallery/${name}">How it was drawn</a></nav></footer>
<script>document.querySelectorAll('.cp-nav a').forEach((a)=>a.addEventListener('click',()=>{const t=a.closest('.cp-top');t.classList.remove('open');t.querySelector('.cp-menu')?.setAttribute('aria-expanded','false')}))</script>`;

const replaced = (text, from, to, what) => { if (!text.includes(from)) throw new Error(`${what} has no ${from}`); return text.replace(from, () => to); };

export async function build(out) {
  const all = await names(), order = [...Object.keys(LARGE), ...ORDER], lost = order.filter((n) => !all.includes(n)), added = all.filter((n) => !order.includes(n));
  if (lost.length || added.length) throw new Error(`website.mjs ${lost.length ? `still places ${lost.join(', ')}` : `does not place ${added.join(', ')} yet`}. Correct LARGE and ORDER`);
  const about = {}; for (const n of all) { const t = await readFile(path.join(GALLERY, n, 'README.md'), 'utf8'); about[n] = { title: t.match(/^# (.+)$/m)[1].trim(), object: t.match(/^\*\*Object\.\*\* (.+)$/m)[1].trim(), product: t.match(/^\*\*Product\.\*\* (.+)$/m)[1].trim() }; }
  const put = async (name, data) => { const f = path.join(out, name); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, data); };

  await put('page.css', await readFile(path.join(REPO, 'skills/centerpiece/engine/page.css')));
  await cp(path.join(WEB, 'shots'), path.join(out, 'shots'), { recursive: true }); await cp(path.join(WEB, 'fonts'), path.join(out, 'fonts'), { recursive: true }); await cp(path.join(WEB, 'social.jpg'), path.join(out, 'social.jpg'));

  // Neighbours on the wall are neighbours here too.
  const round = [...ORDER]; Object.keys(LARGE).forEach((n, i) => round.splice(i * 3, 0, n));
  for (const n of all) {
    const dir = path.join(GALLERY, n), { pages, files, missing } = await follow(dir), next = round[(round.indexOf(n) + 1) % round.length], a = about[n]; if (missing.length) throw new Error(`${n} misses ${missing.join(', ')}`);
    for (const [name, html] of pages) {
      let text = replaced(html, '../engine/page.css', `${'../'.repeat(name.split('/').length)}page.css`, `${n}/${name}`).replace(/href="(#|mailto:[^"]*)"/g, `href="#${NOTE}"`);
      text = replaced(text, '</head>', `<meta name="description" content="${safe(a.product)}"><meta property="og:title" content="${safe(a.title)}, an example made with Centerpiece"><meta property="og:description" content="${safe(a.object)} Drawn in code."><meta property="og:image" content="${HOME}shots/${n}.webp"><meta name="twitter:card" content="summary_large_image"></head>`, `${n}/${name}`);
      await put(`${n}/${name}`, replaced(text, '</body>', `${note(n, a.title, next, about[next].title, inkFor(pages.get('index.html')))}</body>`, `${n}/${name}`));
    }
    for (const f of files) await put(`${n}/${f}`, await readFile(path.join(dir, f)));
    for (const f of await readdir(path.join(dir, 'fonts'))) if (/LICENSE/i.test(f)) await put(`${n}/fonts/${f}`, await readFile(path.join(dir, 'fonts', f)));
  }

  const tile = (n, i) => { const at = LARGE[n], broad = i === 0, lazy = i > 6 ? ' loading="lazy"' : ''; return `<a href="${n}/"${at ? ` class="large${broad ? ' broad' : ''}" style="--c:${at[0]};--r:${at[1]}"` : ''}><picture>${broad ? `<source media="(max-width:600px)" srcset="shots/${n}.webp">` : ''}<source media="(max-aspect-ratio:1/1)" srcset="shots/${n}-phone.webp" width="585" height="1266"><img src="shots/${n}.webp" width="960" height="540" alt="${safe(`${about[n].title}. ${about[n].object}`)}"${lazy}></picture></a>`; };
  let home = await readFile(path.join(WEB, 'index.html'), 'utf8'); for (const [k, v] of Object.entries({ '{{pages}}': round.map(tile).join('\n'), '{{count}}': String(all.length) })) { if (!home.includes(k)) throw new Error(`website/index.html has no ${k}`); home = home.replaceAll(k, () => v); }
  await put('index.html', home); return all.length;
}

async function photos(only) {
  const { browser, open, serve } = await import('../skills/centerpiece/scripts/lib.mjs'), b = await browser(); await mkdir(path.join(WEB, 'shots'), { recursive: true });
  try { for (const n of only.length ? only : await names()) { const site = await serve(path.join(GALLERY, n)); for (const [end, size, scale, W, H] of [['', [1600, 900], 1, 960, 540], ['-phone', [390, 844], 2, 585, 1266]]) {
    const { page, errors } = await open(b, `${site.url}/page/index.html`, size, scale); if (errors.length) throw new Error(`${n}: ${errors.join(' | ')}`); const shot = (await page.screenshot()).toString('base64');
    const small = await page.evaluate(async ({ shot, W, H }) => { const i = new Image(); i.src = `data:image/png;base64,${shot}`; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(i, 0, 0, W, H); return c.toDataURL('image/webp', 0.84); }, { shot, W, H });
    await page.close(); await writeFile(path.join(WEB, 'shots', `${n}${end}.webp`), Buffer.from(small.split(',')[1], 'base64')); } site.close(); console.log(n); } } finally { await b.close(); }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2), out = path.join(REPO, 'site');
  if (args.includes('--photos')) await photos(args.filter((a) => !a.startsWith('--')));
  // site/ is made by this script alone, and git ignores it. Anything else that lies there stays.
  const theirs = await stat(out).then(() => stat(path.join(out, 'shots')).then(() => false, () => true), () => false); if (theirs) { console.error(`${out} was not made by this script. Move it away first`); process.exit(1); }
  await rm(out, { recursive: true, force: true }); console.log(`${await build(out)} pages in ${out}`);
  if (args.includes('--look')) { const { serve } = await import('../skills/centerpiece/scripts/lib.mjs'), s = await serve(out, { alone: true }); console.log(`${s.url}/page/index.html   Ctrl+C ends it`); }
}
