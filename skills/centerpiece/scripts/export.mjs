#!/usr/bin/env node
// Copy only what a website needs, plus a small kit so inner pages can belong to the same world.
//   node scripts/export.mjs <page> --out <folder>
// The website is built and opened somewhere else first. Only when nothing is missing does it go to <folder>, and it never replaces or deletes a file that an earlier export did not put there.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, realpath, rm, rmdir, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { browser, die, files, kb, open, options, ROOT, SCREENS, serve } from './lib.mjs';
import { follow, hash } from './site.mjs';

const o = options(process.argv.slice(2)), dir = o._[0] || die('usage: export.mjs <page-dir> [--out dir]'), out = path.resolve(typeof o.out === 'string' ? o.out : path.join(dir, 'dist'));
if (out === path.resolve(dir) || path.resolve(dir).startsWith(out + path.sep)) die('choose an output folder that is not the page folder or its parent');
try { const said = String(execFileSync(process.execPath, [path.join(ROOT, 'scripts/check.mjs'), dir], { stdio: 'pipe', encoding: 'utf8' })); for (const l of said.split('\n')) if (l.startsWith('!')) console.log(l); } catch (e) { die(`The page does not pass its checks yet:\n${(e.stdout || '').trim() || (e.stderr || '').trim() || e.message}`); }

const work = await mkdtemp(path.join(os.tmpdir(), 'export-')); process.on('exit', () => rmSync(work, { recursive: true, force: true }));
const put = async (name, data) => { const f = path.join(work, name); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, data); }, copy = async (from, name = from) => put(name, await readFile(path.join(dir, from)));

// Pages: the first one and every page it leads to. They get the plain stylesheet, and the object as a small icon.
const { pages, files: used, outside } = await follow(dir), html = pages.get('index.html'), KIT = 'art/kit.webp', hasKit = await stat(path.join(dir, KIT)).then(() => true, () => false), icon = (text) => text.replace(/<link\b[^>]*\brel\s*=\s*["']?(?:shortcut )?(?:icon|apple-touch-icon)\b[^>]*>/gi, (l) => l.replaceAll(KIT, 'kit/icon.webp'));
for (const [name, text] of pages) await put(name, icon(text).replace(/(href\s*=\s*["']?)[^"'\s>]*engine\/page\.css/g, `$1${'../'.repeat(name.split('/').length - 1)}page.css`).replaceAll(KIT, 'kit/object.webp'));
await put('page.css', await readFile(path.join(ROOT, 'engine/page.css')));
// Only what a page uses. Pictures that were tried and left out stay behind.
for (const n of used) if (n !== KIT) await copy(n);
const b = await browser();
if (hasKit) { await copy(KIT, 'kit/object.webp'); const p = await b.newPage(), small = await p.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: 96, height: Math.round((96 * i.height) / i.width) }), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.86); }, 'data:image/webp;base64,' + (await readFile(path.join(dir, KIT))).toString('base64')); await p.close(); await put('kit/icon.webp', Buffer.from(small.split(',')[1], 'base64')); }
// A font travels with its licence. Fonts that were only tried stay behind.
const fonts = [...used].filter((n) => n.startsWith('fonts/')); for (const f of await files(path.join(dir, 'fonts'))) { const n = path.basename(f), id = n.match(/^(.+)-LICENSE/i)?.[1]; if (id && fonts.some((u) => path.posix.basename(u).startsWith(`${id}-`))) await copy(`fonts/${n}`); }

const vars = [...new Map([...html.matchAll(/(--cp-[\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]))], faces = html.match(/@font-face\s*{[^}]+}/g) || [];
await put('kit/tokens.css', `/* Colours and type of this world, for the pages behind the front door. */\n${faces.join('\n').replace(/url\((["']?)fonts\//g, 'url($1../fonts/')}\n:root{\n${vars.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`);
await put('kit/README.md', `# Using this world on inner pages

- Load \`tokens.css\`. Use \`--cp-ground\`, \`--cp-ink\` and \`--cp-accent\` for background, text and the one thing to press.
- Set page titles in \`--cp-display\`. Everything people read or type stays in \`--cp-body\`.
- \`object.webp\` is the object on a transparent background. Use it small: loading, empty states, 404. \`icon.webp\` is the same for the browser tab.
- Do not repeat the big picture. A catalogue, a table or a checkout is there to be finished quickly, so keep it plain.
- Photos of things for sale stay real photos.
- This website is yours, for any use. \`page.css\` comes from Centerpiece and needs no credit. The fonts keep their own licences, which lie beside them.
- \`files.json\` lists what the export wrote, so that the next export replaces its own files and no others.
`);

// Open it the way a host would serve it: this folder and nothing else.
const site = await serve(work, { alone: true }), broken = new Set();
try { for (const name of pages.keys()) for (const size of [SCREENS.wide, SCREENS.phone]) { const { page, errors } = await open(b, `${site.url}/page/${name.split('/').map(encodeURIComponent).join('/')}`, size); for (const e of errors) broken.add(`${name}: ${e.replace(/^(\d+): \/page/, '$1: ')}`); await page.close(); } } finally { await b.close(); site.close(); }
if (broken.size) die(`Nothing was written to ${out}, because the finished website would be broken:\n${[...broken].map((l) => `x ${l}`).join('\n')}`);

// Whose file is it? Only what an earlier export wrote down, inside this folder, and unchanged since, may be replaced or removed.
const LIST = 'kit/files.json', read = (n) => readFile(path.join(out, n)).catch(() => null), made = {}; for (const f of await files(work)) made[path.relative(work, f).split(path.sep).join('/')] = hash(await readFile(f));
const inside = (n) => !path.isAbsolute(n) && path.resolve(out, n).startsWith(out + path.sep), before = await read(LIST), list = (() => { try { const l = JSON.parse(String(before)); return l?.['made by'] === 'centerpiece' && l.files && typeof l.files === 'object' ? l.files : null; } catch { return null; } })(), old = Object.fromEntries(Object.entries(list || {}).filter(([n]) => inside(n))), theirs = before && !list ? [LIST] : [], edited = [], twins = new Set();
for (const [n, h] of Object.entries(made)) { const now = await read(n); if (!now) continue; if (hash(now) === h) { if (!old[n]) twins.add(n); continue; } if (!old[n]) theirs.push(n); else if (hash(now) !== old[n]) edited.push(n); }
const few = (l) => l.slice(0, 6).join(', ') + (l.length > 6 ? ` and ${l.length - 6} more` : '');
if (theirs.length || edited.length) die(`Nothing was written.${theirs.length ? `\n${out} already has ${few(theirs)}, and no export put ${theirs.length > 1 ? 'them' : 'it'} there. Choose a new folder with --out` : ''}${edited.length ? `\nSomebody has changed ${few(edited)} since the last export. Make that change in ${dir} instead, or choose a new folder with --out` : ''}`);
const home = await realpath(out).catch(() => out);
for (const [n, h] of Object.entries(old)) if (!made[n]) { const f = path.join(out, n), now = await read(n); if (!now || hash(now) !== h || !(await realpath(f)).startsWith(home + path.sep)) continue; await rm(f); if (path.dirname(f) !== out) await rmdir(path.dirname(f)).catch(() => {}); }
// A file that was here before and happens to be the same stays theirs, so it is not on the list.
await writeFile(path.join(work, LIST), JSON.stringify({ 'made by': 'centerpiece', files: Object.fromEntries(Object.entries(made).filter(([n]) => !twins.has(n))) }, null, 1)); await mkdir(out, { recursive: true }); await cp(work, out, { recursive: true, force: true });

for (const l of outside) console.log(`! ${l} leads out of the page folder, so it was not copied`);
let total = 0; for (const n of [...Object.keys(made)].sort()) { const k = await kb(path.join(out, n)); total += k; console.log(`${String(k).padStart(5)} KB  ${n}`); } console.log(`${String(total).padStart(5)} KB  total, in ${out}. Opened on its own: nothing is missing.`);
