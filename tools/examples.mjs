#!/usr/bin/env node
// The skill carries only what an agent reads: how each gallery page was drawn, and two whole pages. The finished pages stay in gallery/.
//   node tools/examples.mjs           after changing a gallery page
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SKILL = path.join(REPO, 'skills/centerpiece'), WHOLE = { hallam: ['PLAN.md', 'index.html'], mentari: ['index.html'] };
/** Path inside the skill, and the text it should have. */
export async function carried() {
  const out = { LICENSE: await readFile(path.join(REPO, 'LICENSE'), 'utf8') };
  for (const e of await readdir(path.join(REPO, 'gallery'), { withFileTypes: true })) if (e.isDirectory()) for (const f of ['scene.js', ...(WHOLE[e.name] || [])]) out[`gallery/${e.name}/${f}`] = await readFile(path.join(REPO, 'gallery', e.name, f), 'utf8');
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  for (const e of await readdir(path.join(SKILL, 'gallery'), { withFileTypes: true })) if (e.isDirectory()) await rm(path.join(SKILL, 'gallery', e.name), { recursive: true });
  const all = Object.entries(await carried()); for (const [n, text] of all) { const f = path.join(SKILL, n); await mkdir(path.dirname(f), { recursive: true }); await writeFile(f, text); } console.log(`${all.length} files in skills/centerpiece`);
}
