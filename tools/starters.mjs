#!/usr/bin/env node
// For people changing this skill: build six pages from the defaults alone, with the starting objects untouched, and show them in docs/starters.webp.
//   node tools/starters.mjs [--out test.webp]
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser, options } from '../skills/centerpiece/scripts/lib.mjs';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SHOPS = [
  ['Ringer', 'tall', 'precise', '#b8862e', 'metal', 'metal', 'en', 'Come in now', 'Hand bells cast in Sheffield, tuned by ear.', 'Order one'],
  ['Kebun Pagi', 'round', 'warm', '#d9a23a', 'food', 'soft', 'id', 'Matang hari Jumat', 'Buah dari satu lembah, diantar tiap minggu.', 'Pesan sekotak'],
  ['Timber', 'round', 'loud', '#c99a5b', 'wood', 'surface', 'en', 'Ninety summers', 'Tables from trees that fell by themselves.', 'See tables'],
  ['Yumak', 'round', 'playful', '#d8452f', 'cloth', 'strands', 'tr', 'Kışa hazır mısın?', 'Kırk koyunun yünü, elde boyanmış.', 'Renk seç'],
  ['Aloft', 'tall', 'playful', '#e0452f', 'paper', 'graphic', 'en', 'Up before the birds', 'Balloon flights at dawn, breakfast included.', 'Book a morning'],
  ['梨园', 'round', 'calm', '#c8a53a', 'plant', 'soft', 'zh', '慢慢熟，刚刚好', '一座山谷的水果，每周送到门口。', '订一箱']];
const o = options(process.argv.slice(2)), out = path.resolve(typeof o.out === 'string' ? o.out : path.join(REPO, 'docs/starters.webp')), dir = await mkdtemp(path.join(os.tmpdir(), 'starters-')), run = (n, ...a) => execFileSync(process.execPath, [path.join(REPO, 'skills/centerpiece/scripts', `${n}.mjs`), ...a], { stdio: ['ignore', 'pipe', 'inherit'] }), shots = [];
for (const [i, [name, shape, feel, colour, of, scene, lang, headline, line, action]] of SHOPS.entries()) { const p = path.join(dir, String(i)); run('new', p, '--name', name, '--shape', shape, '--feel', feel, '--colour', colour, '--of', of, '--scene', scene, '--lang', lang, '--headline', headline, '--line', line, '--action', action); run('render', p); shots.push('data:image/png;base64,' + (await readFile(path.join(p, 'shots/wide.png'))).toString('base64')); console.log(name); }
const b = await browser();
try { const page = await b.newPage(), data = await page.evaluate(async (list) => { const W = 600, H = 337, G = 6, c = Object.assign(document.createElement('canvas'), { width: 3 * W + 2 * G, height: 2 * H + G }), k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.imageSmoothingQuality = 'high'; for (const [i, s] of list.entries()) { const m = new Image(); m.src = s; await m.decode(); k.drawImage(m, (i % 3) * (W + G), Math.floor(i / 3) * (H + G), W, H); } return c.toDataURL('image/webp', 0.86); }, shots); await writeFile(out, Buffer.from(data.split(',')[1], 'base64')); console.log(out); }
finally { await b.close(); await rm(dir, { recursive: true, force: true }); }
