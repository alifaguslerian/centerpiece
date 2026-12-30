#!/usr/bin/env node
// Wide and phone side by side in one picture, for a README, a pull request or a post. Uses the photographs in shots/.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { browser, die, options } from './lib.mjs';
const dirs = options(process.argv.slice(2))._; if (!dirs.length) die('usage: preview.mjs <page-dir> [more pages]');
const b = await browser(), page = await b.newPage();
try {
  for (const dir of dirs) {
    const shot = async (name) => 'data:image/png;base64,' + (await readFile(path.join(dir, `shots/${name}.png`)).catch(() => die(`${dir} has no shots/${name}.png yet. Run render.mjs first`))).toString('base64');
    const data = await page.evaluate(async (list) => { const [w, p] = await Promise.all(list.map(async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; })), h = 720, a = Math.round((h * w.width) / w.height), k = Math.round((h * p.width) / p.height), c = Object.assign(document.createElement('canvas'), { width: a + 16 + k, height: h }), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(w, 0, 0, a, h); x.drawImage(p, a + 16, 0, k, h); return c.toDataURL('image/webp', 0.84); }, [await shot('wide'), await shot('phone')]);
    await writeFile(path.join(dir, 'preview.webp'), Buffer.from(data.split(',')[1], 'base64')); console.log(path.join(dir, 'preview.webp'));
  }
} finally { await b.close(); }
