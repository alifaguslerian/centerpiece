#!/usr/bin/env node
// Put many finished pages in one picture, with their numbers. For comparing test runs, or for showing them to somebody.
//   node tools/sheet.mjs <folder with pages somewhere inside> [--out sheet.png]
// It uses the screenshots that render.mjs left in each page's shots/ folder.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { browser, die, files, options } from '../skills/centerpiece/scripts/lib.mjs';
import { numbers } from '../skills/centerpiece/scripts/picture.mjs';

const o = options(process.argv.slice(2)), root = o._[0] || die('usage: sheet.mjs <folder> [--out sheet.png]');
const found = (await files(root)).filter((f) => /[\\/]shots[\\/]wide\.png$/.test(f) && !/node_modules/.test(f)).sort();
if (!found.length) die(`no shots/wide.png under ${root}. Run render.mjs on each page first`);
const url = async (f) => 'data:image/png;base64,' + (await readFile(f)).toString('base64'), b = await browser(), rows = [];
try {
  const page = await b.newPage();
  for (const f of found) {
    const dir = path.dirname(path.dirname(f)), report = await readFile(path.join(dir, 'report.json'), 'utf8').then(JSON.parse, () => null);
    const html = await readFile(path.join(dir, 'index.html'), 'utf8').catch(() => ''), plan = await readFile(path.join(dir, 'PLAN.md'), 'utf8').catch(() => '');
    rows.push({ name: path.relative(root, dir) || path.basename(path.resolve(dir)), wide: await url(f), phone: await url(path.join(dir, 'shots/phone.png')).catch(() => null), font: html.match(/--cp-display:\s*["']?([^"',;]+)/)?.[1] || '?',
      rounds: (plan.split(/^## Rounds/m)[1] || '').split(/^## /m)[0].split('\n').filter((l) => /^\s*(\d+[.)]|[-*]|#{3,})\s*\S/.test(l)).length, check: !report ? 'not run' : report.passed ? 'passed' : `${report.fails.length} to fix`, notes: report ? report.warnings.filter((w) => /picture|house look/.test(w.screen)).map((w) => w.msg.split(':')[0]).join('; ') : '' });
  }
  for (const r of rows) Object.assign(r, await page.evaluate(numbers, { picture: r.wide }));
  const data = await page.evaluate(async (list) => {
    const W = 640, H = 360, P = 166, G = 14, T = 30, cols = list.length > 1 ? 2 : 1, c = Object.assign(document.createElement('canvas'), { width: cols * (W + P + G * 2) + G, height: Math.ceil(list.length / cols) * (H + T + G) + G }), k = c.getContext('2d');
    k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.imageSmoothingQuality = 'high'; k.font = '16px sans-serif';
    for (const [i, r] of list.entries()) { const x = G + (i % cols) * (W + P + G * 2), y = G + Math.floor(i / cols) * (H + T + G); k.fillStyle = '#111'; k.fillText(`${r.name}   (${r.font})`, x, y + 18, W);
      for (const [src, dx, w] of [[r.wide, 0, W], [r.phone, W + G / 2, P]]) if (src) { const im = new Image(); im.src = src; await im.decode(); k.drawImage(im, x + dx, y + T, w, H); } }
    return c.toDataURL('image/png');
  }, rows);
  const out = path.resolve(o.out && o.out !== true ? o.out : path.join(root, 'sheet.png')); await writeFile(out, Buffer.from(data.split(',')[1], 'base64'));
  console.log('| Page | Font | Light | Colour | Nearly black | Rounds | Check | Remarks |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of rows) console.log(`| ${r.name} | ${r.font} | ${r.light} | ${r.colour} | ${Math.round(r.dark * 100)}% | ${r.rounds} | ${r.check} | ${r.notes} |`);
  const mean = (k) => (rows.reduce((s, r) => s + r[k], 0) / rows.length).toFixed(2), fonts = new Set(rows.map((r) => r.font)).size;
  console.log(`\nAverage: light ${mean('light')}, colour ${mean('colour')}, nearly black ${Math.round(mean('dark') * 100)}%. ${fonts} different fonts in ${rows.length} pages.\nPicture: ${out}`);
} finally { await b.close(); }
