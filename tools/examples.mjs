#!/usr/bin/env node
// The skill carries only what an agent reads: how each gallery page was drawn, and two whole pages. The finished pages stay in gallery/.
//   node tools/examples.mjs           after changing a gallery page
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SKILL = path.join(REPO, 'skills/centerpiece'), WHOLE = { hallam: ['PLAN.md', 'index.html'], mentari: ['index.html'] };
const OLDER = '// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with\n// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.\n\n';
/** Path inside the skill, and the text it should have. */
export async function carried() {
  const out = { LICENSE: await readFile(path.join(REPO, 'LICENSE'), 'utf8') };
  for (const e of await readdir(path.join(REPO, 'gallery'), { withFileTypes: true })) if (e.isDirectory()) for (const f of ['scene.js', ...(WHOLE[e.name] || [])]) { const text = await readFile(path.join(REPO, 'gallery', e.name, f), 'utf8'); out[`gallery/${e.name}/${f}`] = f === 'scene.js' && !/export const object\b/.test(text) ? OLDER + text : text; }
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const all = Object.entries(await carried()); for (const [n, text] of all) { const f = path.join(SKILL, n); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, text); } console.log(`${all.length} files in skills/centerpiece`);
  // Nothing is deleted here: it may be work that nobody has committed yet.
  const known = new Set([...all.map(([n]) => n), 'gallery/all.webp']); for (const e of await readdir(path.join(SKILL, 'gallery'), { withFileTypes: true, recursive: true })) { const n = path.relative(SKILL, path.join(e.parentPath ?? e.path, e.name)).split(path.sep).join('/'); if (e.isFile() && !known.has(n)) console.log(`! ${n} does not belong there. Move or delete it yourself`); }
}
