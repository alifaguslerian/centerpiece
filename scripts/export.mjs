#!/usr/bin/env node
// Copy only what a website needs, plus a small kit so inner pages can belong to the same world.
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { options, die, files, kb, localLinks, ROOT } from './lib.mjs';
const o = options(process.argv.slice(2)), dir = o._[0] || die('usage: export.mjs <page-dir> [--out dir]'), out = path.resolve(o.out || path.join(dir, 'dist'));
try { const said = String(execFileSync(process.execPath, [path.join(ROOT, 'scripts/check.mjs'), dir], { stdio: 'pipe' })); for (const l of said.split('\n')) if (l.startsWith('!')) console.log(l); } catch (e) { die('The page does not pass its checks yet:\n' + e.stdout); }
if (out === path.resolve(dir) || path.resolve(dir).startsWith(out + path.sep)) die('choose an output folder that is not the page folder or its parent');
await rm(path.join(out, 'art'), { recursive: true, force: true }); await mkdir(path.join(out, 'kit'), { recursive: true });
const html = await readFile(path.join(dir, 'index.html'), 'utf8'), css = await readFile(path.join(ROOT, 'engine/page.css'), 'utf8');
await writeFile(path.join(out, 'page.css'), css); await writeFile(path.join(out, 'index.html'), html.replace(/(href=")[^"]*engine\/page\.css"/, '$1page.css"').replaceAll('art/kit.webp', 'kit/object.webp'));
await cp(path.join(dir, 'fonts'), path.join(out, 'fonts'), { recursive: true, filter: (f) => path.basename(f) !== '.gitkeep' });
// Anything else the page links to beside itself: a second page, a calendar file, a picture.
for (const l of localLinks(html)) if (!/^(art|fonts|kit)\//.test(l) && !l.includes('engine/')) { await mkdir(path.dirname(path.join(out, l)), { recursive: true }); await cp(path.join(dir, l), path.join(out, l)); }
for (const f of await files(path.join(dir, 'art'))) { const n = path.basename(f); if (n === '.gitkeep') continue; await cp(f, n === 'kit.webp' ? path.join(out, 'kit/object.webp') : path.join(out, 'art', n)); }
const vars = [...new Map([...html.matchAll(/(--cp-[\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]))], faces = html.match(/@font-face\s*{[^}]+}/g) || [];
await writeFile(path.join(out, 'kit/tokens.css'), `/* Colours and type of this world, for the pages behind the front door. */\n${faces.join('\n').replaceAll('url(fonts/', 'url(../fonts/')}\n:root{\n${vars.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`);
await writeFile(path.join(out, 'kit/README.md'), `# Using this world on inner pages

- Load \`tokens.css\`. Use \`--cp-ground\`, \`--cp-ink\` and \`--cp-accent\` for background, text and the one thing to press.
- Set page titles in \`--cp-display\`. Everything people read or type stays in \`--cp-body\`.
- \`object.webp\` is the object on a transparent background. Use it small: loading, empty states, 404, the favicon.
- Do not repeat the big picture. A catalogue, a table or a checkout is there to be finished quickly, so keep it plain.
- Photos of things for sale stay real photos.
`);
let total = 0; for (const f of await files(out)) { const n = await kb(f); total += n; console.log(`${String(n).padStart(5)} KB  ${path.relative(out, f)}`); } console.log(`${String(total).padStart(5)} KB  total`);
