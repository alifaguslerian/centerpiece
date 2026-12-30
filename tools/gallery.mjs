#!/usr/bin/env node
// For people changing this skill: photograph every gallery page and lay them out in skills/centerpiece/gallery/all.webp.
//   node tools/gallery.mjs                  after adding or redrawing a gallery page
//   node tools/gallery.mjs --out test.webp  look first
// Six columns. A large page takes two by two cells, and the others flow around it in the order below, so that neighbours differ in colour.
import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { browser, die, kb, open, options, ROOT, SCREENS, serve } from '../skills/centerpiece/scripts/lib.mjs';

const GALLERY = path.join(ROOT, '../../gallery'), COLUMNS = 6, GAP = 8, CELL = 332;
/** [column, row] of the upper left cell. */
const LARGE = { byur: [0, 0], kembang: [3, 1], 'lantai-dua': [1, 3], raut: [4, 3], bolong: [2, 5] };
const ORDER = ['hallam', 'rintik', 'peras', 'kutub', 'purnama', 'gelato-nona', 'tungku', 'layang', 'merak', 'kolam', 'kafilah', 'rimba', 'palung', 'sahabat-pena', 'mentari', 'kawah', 'tenun', 'akik', 'kakao-kita', 'seduh', 'warung-malam', 'lebah-rimba'];

const o = options(process.argv.slice(2)), out = path.resolve(typeof o.out === 'string' ? o.out : path.join(ROOT, 'gallery/all.webp'));
const pages = (await readdir(GALLERY, { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name), missing = [...Object.keys(LARGE), ...ORDER].filter((n) => !pages.includes(n));
if (missing.length) die(`gallery.mjs still places ${missing.join(', ')}, but there is no such page in gallery/`);
const added = pages.filter((n) => !LARGE[n] && !ORDER.includes(n)); if (added.length) console.log(`! ${added.join(', ')} not in ORDER yet, so placed last`);

const taken = new Set(), at = [], place = (name, x, y, size) => { for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) taken.add(`${x + i},${y + j}`); at.push({ name, x, y, size }); };
for (const [name, [x, y]] of Object.entries(LARGE)) place(name, x, y, 2);
let cell = 0; for (const name of [...ORDER, ...added]) { while (taken.has(`${cell % COLUMNS},${Math.floor(cell / COLUMNS)}`)) cell++; place(name, cell % COLUMNS, Math.floor(cell / COLUMNS), 1); }
const rows = Math.max(...at.map((p) => p.y + p.size)), holes = rows * COLUMNS - taken.size; if (holes) console.log(`! ${holes} empty cell${holes > 1 ? 's' : ''}. One more large page fills three cells`);

const b = await browser();
try {
  for (const p of at) { const site = await serve(path.join(GALLERY, p.name)), { page, errors } = await open(b, `${site.url}/page/index.html`, SCREENS.wide); p.shot = 'data:image/png;base64,' + (await page.screenshot()).toString('base64'); await page.close(); site.close(); if (errors.length) die(`${p.name}: ${errors.join(' | ')}`); }
  const page = await b.newPage(), data = await page.evaluate(async ({ at, rows, COLUMNS, GAP, CELL }) => {
    const H = Math.round((CELL * 9) / 16), c = Object.assign(document.createElement('canvas'), { width: COLUMNS * (CELL + GAP) - GAP, height: rows * (H + GAP) - GAP }), k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.imageSmoothingQuality = 'high';
    for (const p of at) { const i = new Image(); i.src = p.shot; await i.decode(); k.drawImage(i, p.x * (CELL + GAP), p.y * (H + GAP), p.size * (CELL + GAP) - GAP, p.size * (H + GAP) - GAP); }
    return c.toDataURL('image/webp', 0.86); }, { at, rows, COLUMNS, GAP, CELL });
  await writeFile(out, Buffer.from(data.split(',')[1], 'base64')); console.log(`${at.length} pages, ${rows} rows, ${await kb(out)} KB: ${out}`);
} finally { await b.close(); }
