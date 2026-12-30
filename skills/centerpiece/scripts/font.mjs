#!/usr/bin/env node
// Fetch an open-licence font from Fontsource into <page>/fonts, with its licence, and print the @font-face.
//   node scripts/font.mjs <page> fredoka [--italic] [--weight=700] [--axes=full]
//   node scripts/font.mjs <page> fredoka --text "Işık"      with the letters of this text. Without --text, those of the words in <page>/index.html
//                                                         and with --strict nothing is fetched if one letter is missing
//   node scripts/font.mjs <page> fredoka --add "ğş"         add letters to a font that the page already has, and write them into its HTML
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { command, die, files, options } from './lib.mjs';
import { npm } from './npm.mjs';
import { covers, follow, lettersIn } from './site.mjs';

const o = options(process.argv.slice(2)), [dir, id] = o._; if (!dir || !id) die('usage: font.mjs <page-dir> <font-id> [--italic] [--weight=400] [--text "words"] [--add "letters"]');
if (!/^[a-z0-9-]+$/.test(id)) die(`"${id}" is not a Fontsource id. Ids look like "bodoni-moda"`);
const tmp = await mkdtemp(path.join(os.tmpdir(), 'font-')), style = o.italic ? 'italic' : 'normal', weight = o.weight || '400', notes = []; process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
const pages = await follow(dir).then((f) => f.pages, () => new Map()), text = typeof o.add === 'string' ? o.add : typeof o.text === 'string' ? o.text : [...pages.values()].map((h) => h.replace(/<(style|script)[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>/g, ' ')).join(' ');

for (const scope of o.weight ? ['@fontsource'] : ['@fontsource-variable', '@fontsource']) {
  const box = path.join(tmp, scope), pack = path.join(box, 'package'); await mkdir(box);
  try { const tgz = npm(['pack', `${scope}/${id}`, '--silent'], { cwd: box, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').pop(); execFileSync('tar', ['xzf', tgz], { cwd: box }); } catch { continue; }
  // Every file of the font says in the CSS which letters it holds.
  const variable = scope.endsWith('variable'), css = (await Promise.all((await files(pack)).filter((f) => f.endsWith('.css') && path.dirname(f) === pack).map((f) => readFile(f, 'utf8')))).join('\n'), list = (await files(path.join(pack, 'files'))).map((f) => path.basename(f)).filter((f) => f.endsWith('.woff2'));
  const axis = variable ? (o.axes ? [o.axes] : ['wght', 'wdth', 'opsz', 'full']).find((a) => list.some((f) => new RegExp(`-${a}-${style}(-\\d+)?\\.woff2$`).test(f))) : weight, parts = new Map();
  for (const [face] of css.matchAll(/@font-face\s*{[^}]*}/g)) { const file = face.match(/files\/([^)'"]+\.woff2)/)?.[1]; if (file && list.includes(file) && new RegExp(`-${axis}-${style}(-\\d+)?\\.woff2$`).test(file)) parts.set(file, { file, range: face.match(/unicode-range:\s*([^;}]+)/)?.[1].trim(), weight: face.match(/font-weight:\s*([^;}]+)/)?.[1].trim(), stretch: face.match(/font-stretch:\s*([^;}]+)/)?.[1].trim() }); }
  if (!axis || !parts.size) { notes.push(`no ${style} file${variable ? '' : ` at weight ${weight}`} in ${scope}/${id}. Available: ${list.filter((f) => /-latin-/.test(f)).slice(0, 12).join(', ')}`); continue; }
  const pkg = JSON.parse(await readFile(path.join(pack, 'package.json'), 'utf8')); if (!/OFL|Apache|MIT|UFL/i.test(pkg.license || '')) die(`${id} is licensed "${pkg.license}". Choose a font you may ship`);

  const latin = [...parts.values()].find((p) => p.file.startsWith(`${id}-latin-${axis}-`)), take = new Set(latin && !o.add ? [latin] : []), lost = [];
  for (const c of new Set(text)) { if (/\s/.test(c) || [...take].some((p) => covers(p.range, c))) continue; const p = [...parts.values()].filter((q) => covers(q.range, c)).sort((a, b) => (b === latin) - (a === latin) || /-extra-/.test(a.file) - /-extra-/.test(b.file))[0]; if (p) take.add(p); else if (lettersIn(c).length) lost.push(c); }
  if (o.strict && lost.length) { console.log(`lost ${lost.join('')}`); process.exit(2); }
  if (!take.size) die(`${id} has none of these letters: ${text.trim().slice(0, 20)}. Choose a font that was made for this writing: ${command('new', 'Business name')} … --lang …`);
  const licence = await readFile(path.join(pack, 'LICENSE')).catch(() => die(`${id} comes without its licence text, and a font may not be passed on without it. Choose another one`));
  await mkdir(path.join(dir, 'fonts'), { recursive: true }); for (const p of take) await copyFile(path.join(pack, 'files', p.file), path.join(dir, 'fonts', p.file));
  await writeFile(path.join(dir, 'fonts', `${id}-LICENSE.txt`), licence);
  // The first file answers for everything, the later ones for their own letters.
  const out = [...take].map((p, i) => `@font-face{font-family:"${id}";src:url(fonts/${p.file}) format("woff2");font-weight:${variable ? p.weight || '400' : weight};font-style:${style};${p.stretch && /-(wdth|full)-/.test(p.file) ? `font-stretch:${p.stretch};` : ''}font-display:swap${p.range && (i || o.add || p !== latin) ? `;unicode-range:${p.range.replace(/\s+/g, '')}` : ''}}`);
  if (lost.length) console.error(`! ${id} has no ${lost.slice(0, 12).join(' ')}. A browser will show ${lost.length > 1 ? 'them' : 'it'} in another font`);
  if (o.add) { let n = 0; for (const [name, html] of pages) { const up = '../'.repeat(name.split('/').length - 1), had = [...html.matchAll(/@font-face\s*{[^}]*}/g)].filter((m) => new RegExp(`font-family:\\s*["']?${id}["';]`).test(m[0])).at(-1); if (!had) continue; const at = had.index + had[0].length, fresh = out.filter((f) => !html.includes(f.match(/fonts\/[^)]+/)[0])).map((f) => f.replace('url(fonts/', `url(${up}fonts/`)); if (!fresh.length) continue; await writeFile(path.join(dir, name), `${html.slice(0, at)}\n${fresh.join('\n')}${html.slice(at)}`); n++; } console.log(n ? `${id} now has ${lettersIn(text).filter((c) => !lost.includes(c)).join(' ')} in ${n} page${n > 1 ? 's' : ''}` : `Nothing to add: no page here uses ${id}, or it has these letters already`); }
  else console.log(out.join('\n'));
  process.exit(lost.length && o.add ? 1 : 0);
}
die(notes.join('\n') || `could not fetch "${id}" from npm. Is there a font with this id at fontsource.org, and can this computer reach the npm registry?`);
