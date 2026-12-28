#!/usr/bin/env node
// Draw the object to art/*.webp, then photograph the page. Look at the pictures in shots/ before you judge the page.
//   node scripts/render.mjs <page>             full size
//   node scripts/render.mjs <page> --draft     half size, for working on shape and light
//   node scripts/render.mjs <page> --only art --view tall     one layer, one view
//   node scripts/render.mjs <page> --shots     photograph only, after changing text or CSS
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { serve, browser, options, open, SCREENS, die } from './lib.mjs';

const o = options(process.argv.slice(2)), dir = o._[0] || die('usage: render.mjs <page-dir> [--draft] [--only layer] [--view wide|tall] [--shots]');
const site = await serve(dir), b = await browser();
let failed = false;
try {
  if (!o.shots) {
    const probe = await b.newPage(); await probe.goto(`${site.url}/engine/page.css`);
    const layers = await probe.evaluate(async (u) => { const s = await import(u); return Object.entries(s.layers).map(([name, l]) => ({ name, views: l.size ? [''] : ['wide', 'tall'] })); }, `${site.url}/page/scene.js`).catch((e) => die('scene.js did not load:\n' + e.message));
    await probe.close();
    await mkdir(path.join(dir, 'art'), { recursive: true });
    for (const { name, views } of layers) for (const view of views) {
      if ((o.only && o.only !== name) || (o.view && view && o.view !== view)) continue;
      const page = await b.newPage();
      await page.goto(`${site.url}/engine/stage.html?scene=/page/scene.js&layer=${name}&view=${view}&draft=${o.draft ? 0.5 : 1}`);
      await page.waitForFunction(() => window.result, null, { timeout: 600000 });
      const r = await page.evaluate(() => window.result); await page.close();
      const label = view ? `${name}-${view}` : name;
      if (r.error) { failed = true; console.error(`x ${label}\n${r.error}`); continue; }
      const buf = Buffer.from(r.data.split(',')[1], 'base64');
      await writeFile(path.join(dir, 'art', `${label}.webp`), buf);
      console.log(`${label.padEnd(16)} ${r.width}x${r.height}  ${Math.round(buf.length / 1024)} KB  ${r.ms} ms${o.draft ? '  (draft)' : ''}`);
    }
  }
  if (!failed) {
    await mkdir(path.join(dir, 'shots'), { recursive: true });
    for (const [name, size] of Object.entries(SCREENS)) {
      const { page, errors } = await open(b, `${site.url}/page/index.html`, size, name === 'phone' ? 2 : 1);
      await page.screenshot({ path: path.join(dir, 'shots', `${name}.png`) }); await page.close();
      if (errors.length) console.error(`! ${name}: ${[...new Set(errors)].join(' | ')}`);
    }
    console.log(`shots: ${Object.keys(SCREENS).join(', ')}`);
  }
} finally { await b.close(); site.close(); }
process.exit(failed ? 1 : 0);
