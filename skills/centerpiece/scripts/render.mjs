#!/usr/bin/env node
// Draw the object to art/*.webp, then photograph the page. Look at the pictures in shots/ before you judge the page.
//   node scripts/render.mjs <page>             full size
//   node scripts/render.mjs <page> --draft     half size, for working on shape and light
//   node scripts/render.mjs <page> --only art --view tall     one layer, one view
//   node scripts/render.mjs <page> --shots     photograph only, after changing text or CSS. If scene.js has changed too, it draws first
//   node scripts/render.mjs <page> --crop 400,300,500,280 [--view tall]     close-up, three times the size, in shots/crop.png
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { serve, browser, options, open, SCREENS, die } from './lib.mjs';
import { drawing, pictures } from './site.mjs';
import { wordBoxes } from './words.mjs';

const o = options(process.argv.slice(2)), dir = o._[0] || die('usage: render.mjs <page-dir> [--draft] [--only layer] [--view wide|tall] [--shots]');
// A photograph of an old drawing misleads whoever looks at it. So if scene.js has changed since, draw again, as large as last time.
const last = await pictures(dir), again = (o.shots || o.crop) && last.old.length > 0;
if (again) { o.draft = last.old.every((n) => last.list[n].draft); delete o.only; console.log(`scene.js has changed since ${last.old.join(', ')} ${last.old.length > 1 ? 'were' : 'was'} drawn, so drawing again first`); }
const site = await serve(dir), b = await browser();
let failed = false;
try {
  if (again || (!o.shots && !o.crop)) {
    const probe = await b.newPage(); await probe.goto(`${site.url}/engine/page.css`);
    const layers = await probe.evaluate(async (u) => { const s = await import(u); return Object.entries(s.layers).map(([name, l]) => ({ name, views: l.size ? [''] : ['wide', 'tall'] })); }, `${site.url}/page/scene.js`).catch((e) => die('scene.js did not load:\n' + e.message));
    await probe.close();
    // Loose pieces stay away from the words, so measure those first. The list of what was put where lets check.mjs notice when the words have moved since.
    const scattered = /\b(scatter|moment)\s*\(/.test(await readFile(path.join(dir, 'scene.js'), 'utf8')), words = scattered ? await wordBoxes(b, site.url) : {}, note = path.join(dir, 'pieces.json'), placed = scattered ? JSON.parse(await readFile(note, 'utf8').catch(() => '{}')) : {};
    await mkdir(path.join(dir, 'art'), { recursive: true }); const drawn = o.only || (o.view && !again) ? last.list : {}, scene = await drawing(dir);
    for (const { name, views } of layers) for (const view of views) {
      if ((o.only && o.only !== name) || (!again && o.view && view && o.view !== view)) continue;
      const page = await b.newPage(); await page.addInitScript((w) => { window.words = w; }, words);
      await page.goto(`${site.url}/engine/stage.html?scene=/page/scene.js&layer=${name}&view=${view}&draft=${o.draft ? 0.5 : 1}&most=${view === 'tall' ? 245 : 295}`);
      await page.waitForFunction(() => window.result, null, { timeout: 600000 });
      const r = await page.evaluate(() => window.result); await page.close();
      const label = view ? `${name}-${view}` : name;
      if (r.error) { failed = true; console.error(`x ${label}\n${r.error}`); continue; }
      const buf = Buffer.from(r.data.split(',')[1], 'base64');
      await writeFile(path.join(dir, 'art', `${label}.webp`), buf); drawn[label] = { scene, ...(o.draft && { draft: true }) };
      console.log(`${label.padEnd(16)} ${r.width}x${r.height}  ${Math.round(buf.length / 1024)} KB  ${r.ms} ms${o.draft ? '  (draft)' : ''}${name === 'art' ? `  bottom edge ${r.bottom}` : ''}${r.quality < r.asked ? `  quality ${r.quality} instead of ${r.asked}, to stay under the limit` : ''}${r.pieces.length ? `  ${r.pieces.length} loose pieces` : ''}`);
      if (scattered && name === 'art') placed[view] = r.pieces;
    }
    if (scattered) await writeFile(note, JSON.stringify(placed)); await writeFile(path.join(dir, 'drawn.json'), JSON.stringify(drawn, null, 1));
  }
  if (o.crop) {
    const [x, y, width, height] = String(o.crop).split(',').map(Number); if (![x, y, width, height].every(Number.isFinite)) die('--crop needs x,y,width,height in page pixels, such as 400,300,500,280');
    await mkdir(path.join(dir, 'shots'), { recursive: true }); const { page } = await open(b, `${site.url}/page/index.html`, SCREENS[o.view === 'tall' ? 'phone' : 'wide'], 3);
    await page.screenshot({ path: path.join(dir, 'shots/crop.png'), clip: { x, y, width, height } }); console.log('shots/crop.png');
  } else {
    await mkdir(path.join(dir, 'shots'), { recursive: true }); for (const n of ['phone-menu', 'wide-full', 'phone-full']) await rm(path.join(dir, `shots/${n}.png`), { force: true });   // the page may have lost its menu or its scenes since
    let menu = false; for (const [name, size] of Object.entries(SCREENS)) {
      const { page, errors } = await open(b, `${site.url}/page/index.html`, size, name === 'phone' ? 2 : 1);
      await page.screenshot({ path: path.join(dir, 'shots', `${name}.png`) }); if (/^(wide|phone)$/.test(name) && await page.locator('.cp-scene').count()) await page.screenshot({ path: path.join(dir, 'shots', `${name}-full.png`), fullPage: true }); await page.close();
      if (errors.length) console.error(`! ${name}: ${[...new Set(errors)].join(' | ')}`);
    }
    { // The open menu on a phone: nobody remembers to look at it.
      const { page } = await open(b, `${site.url}/page/index.html`, SCREENS.phone, 2), btn = page.locator('.cp-menu');
      if (await btn.count() && await btn.isVisible()) { await btn.click(); await page.screenshot({ path: path.join(dir, 'shots/phone-menu.png') }); menu = true; } await page.close();
    }
    { // One glance: the picture alone, without words, as small as a thumbnail. What does it look like now?
      const { page } = await open(b, `${site.url}/page/index.html`, SCREENS.wide); await page.addStyleTag({ content: '.cp-top,.cp-line,.cp-action{visibility:hidden!important}.cp *{color:transparent!important}.cp svg text,.cp svg textPath{fill:transparent!important}' });
      const src = 'data:image/png;base64,' + (await page.screenshot()).toString('base64'), data = await page.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: 240, height: 135 }), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(i, 0, 0, 240, 135); return c.toDataURL('image/png'); }, src);
      await writeFile(path.join(dir, 'shots/glance.png'), Buffer.from(data.split(',')[1], 'base64')); await page.close();
    }
    { // Every screen in one picture.
      const names = [...Object.keys(SCREENS), 'phone-menu'], list = []; for (const n of names) list.push(await readFile(path.join(dir, `shots/${n}.png`)).then((f) => 'data:image/png;base64,' + f.toString('base64')).catch(() => null));
      const page = await b.newPage(), data = await page.evaluate(async (src) => { const im = await Promise.all(src.filter(Boolean).map(async (s) => { const i = new Image(); i.src = s; await i.decode(); return i; })), H = 440, W = 2000, g = 12, at = []; let x = 0, y = 0; for (const i of im) { const w = Math.round((H * i.width) / i.height); if (x + w > W) { x = 0; y += H + g; } at.push([i, x, y, w]); x += w + g; } const c = Object.assign(document.createElement('canvas'), { width: W, height: y + H }), k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, W, c.height); k.imageSmoothingQuality = 'high'; for (const [i, a, d, w] of at) k.drawImage(i, a, d, w, H); return c.toDataURL('image/png'); }, list);
      await writeFile(path.join(dir, 'shots/all.png'), Buffer.from(data.split(',')[1], 'base64')); await page.close();
    }
    console.log(`shots: ${Object.keys(SCREENS).join(', ')}${menu ? ', phone-menu' : ''}, all of them together in shots/all.png, and the picture alone as a thumbnail in shots/glance.png`);
  }
} finally { await b.close(); site.close(); }
process.exit(failed ? 1 : 0);
