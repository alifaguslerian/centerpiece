#!/usr/bin/env node
// Compare headline fonts by setting your real words in each. Nothing is saved in the page.
//   node scripts/specimen.mjs "Back in one piece" bevan ultra caprasimo [--out specimen.png]
import { execFileSync } from 'node:child_process';
import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { browser, die, open, options, ROOT, serve } from './lib.mjs';
const o = options(process.argv.slice(2)), [text, ...ids] = o._; if (!text || !ids.length) die('usage: specimen.mjs "headline" <font-id> [more font-ids] [--out file.png]');
const dir = await mkdtemp(path.join(os.tmpdir(), 'specimen-')), faces = [], esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const id of ids) try { faces.push([id, String(execFileSync(process.execPath, [path.join(ROOT, 'scripts/font.mjs'), dir, id, `--text=${text}`], { stdio: ['ignore', 'pipe', 'pipe'] })).trim()]); } catch (e) { console.error(`x ${id}: ${String(e.stderr).trim()}`); }
await writeFile(path.join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><style>${faces.map((f) => f[1]).join('\n')}body{margin:32px;background:#fff;color:#111;font:16px sans-serif}p{margin:24px 0 0}div{white-space:nowrap;line-height:1.15;width:max-content}</style>${faces.map(([id]) => `<p>${id}</p><div data-id="${id}" style="font-family:'${id}';font-size:120px">${esc(text)}</div>`).join('')}`);
const site = await serve(dir), b = await browser();
try {
  const { page } = await open(b, `${site.url}/page/index.html`, [1600, 900]);
  const rows = await page.evaluate(() => [...document.querySelectorAll('div')].map((d) => { const c = document.createElement('canvas').getContext('2d'); c.font = `100px "${d.dataset.id}"`; const h = (t) => c.measureText(t).actualBoundingBoxAscent / 100, w = d.getBoundingClientRect().width / 120; if (w > 12.6) d.style.fontSize = 1520 / w + 'px'; return { id: d.dataset.id, capitals: h('H'), small: h('x'), width: w }; }));
  for (const r of rows) console.log(`${r.id.padEnd(24)} capitals ${Math.round(r.capitals * 100)}% of the font size, x-height ${Math.round(r.small * 100)}%, headline is ${r.width.toFixed(2)} x the font size wide`);
  let out = path.resolve(typeof o.out === 'string' ? o.out : 'specimen.png'); if (!o.out) for (let i = 2; await access(out).then(() => true, () => false); i++) out = path.resolve(`specimen-${i}.png`); await page.screenshot({ path: out, fullPage: true }); console.log(out);
} finally { await b.close(); site.close(); await rm(dir, { recursive: true, force: true }); }
