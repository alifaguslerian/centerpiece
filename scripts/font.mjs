#!/usr/bin/env node
// Fetch an open-licence font from Fontsource into <page>/fonts, with its licence, and print the @font-face.
//   node scripts/font.mjs <page> fredoka [--italic] [--weight=700] [--axes=full]
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { mkdtemp, mkdir, copyFile, readFile, rm, access } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { options, die, files } from './lib.mjs';
const o = options(process.argv.slice(2)), [dir, id] = o._; if (!dir || !id) die('usage: font.mjs <page-dir> <font-id> [--italic] [--weight=400]');
if (!/^[a-z0-9-]+$/.test(id)) die(`"${id}" is not a Fontsource id. Ids look like "bodoni-moda"`);
const tmp = await mkdtemp(path.join(os.tmpdir(), 'font-')), style = o.italic ? 'italic' : 'normal', weight = o.weight || '400';
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
let done = false; const notes = []; const win = process.platform === 'win32';
for (const scope of o.weight ? ['@fontsource'] : ['@fontsource-variable', '@fontsource']) {
  try { const tgz = execFileSync(win ? 'npm.cmd' : 'npm', ['pack', `${scope}/${id}`, '--silent'], { cwd: tmp, shell: win, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').pop(); execFileSync('tar', ['xzf', tgz], { cwd: tmp }); } catch { continue; }
  const list = (await files(path.join(tmp, 'package/files'))).map((f) => path.basename(f)), variable = scope.endsWith('variable');
  const pick = variable ? (o.axes ? [o.axes] : ['full', 'opsz', 'wdth', 'wght']).map((a) => `${id}-latin-${a}-${style}.woff2`).filter((f) => list.includes(f)).at(-1) : list.find((f) => f === `${id}-latin-${weight}-${style}.woff2`);
  if (!pick) { notes.push(`no latin ${style} file${variable ? '' : ` at weight ${weight}`} in ${scope}/${id}. Available: ${list.filter((f) => /-latin-/.test(f) && f.endsWith('woff2')).slice(0, 12).join(', ')}`); await rm(path.join(tmp, 'package'), { recursive: true, force: true }); continue; }
  const pkg = JSON.parse(await readFile(path.join(tmp, 'package/package.json'), 'utf8')); if (!/OFL|Apache|MIT|UFL/i.test(pkg.license || '')) die(`${id} is licensed "${pkg.license}". Choose a font you may ship`);
  await mkdir(path.join(dir, 'fonts'), { recursive: true }); await copyFile(path.join(tmp, 'package/files', pick), path.join(dir, 'fonts', pick));
  await access(path.join(tmp, 'package/LICENSE')).then(() => copyFile(path.join(tmp, 'package/LICENSE'), path.join(dir, 'fonts', `${id}-LICENSE.txt`)));
  const css = await readFile(path.join(tmp, 'package', variable ? 'index.css' : `${weight}.css`), 'utf8').catch(() => ''), stretch = css.match(/font-stretch:\s*([\d.]+% [\d.]+%)/)?.[1], range = variable ? (css.match(/font-weight:\s*(\d+(?: \d+)?)/)?.[1] || '400') : weight;
  console.log(`@font-face{font-family:"${id}";src:url(fonts/${pick}) format("woff2");font-weight:${range};font-style:${style};${stretch && /-(wdth|full)-/.test(pick) ? `font-stretch:${stretch};` : ''}font-display:swap}`); done = true; break;
}
if (!done) die(notes.join('\n') || `could not fetch "${id}" from npm`);
