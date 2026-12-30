// The skill folder is what people install. It has to be complete, and free of what only this repository needs.
import assert from 'node:assert/strict';
import { access, readdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { carried } from '../tools/examples.mjs';
import { read, run, SKILL, SOAP } from './help.mjs';

const all = async (dir) => (await readdir(dir, { withFileTypes: true, recursive: true })).filter((e) => e.isFile()).map((e) => path.relative(SKILL, path.join(e.parentPath ?? e.path, e.name)).split(path.sep).join('/')).filter((f) => !f.startsWith('node_modules/'));

test('the examples and the licence in the skill are the ones in the repository', async () => {
  const want = await carried(); for (const [name, text] of Object.entries(want)) assert.equal(await read(SKILL, name), text, `${name} is old. Run npm run examples`);
  assert.deepEqual((await all(path.join(SKILL, 'gallery'))).filter((f) => !(f in want)), ['gallery/all.webp']);
});

test('the skill is small, and has no test requests in it', async () => { const list = await all(SKILL); assert.ok(list.length < 120, `${list.length} files`); assert.deepEqual(list.filter((f) => /evals|CONTRIBUTING|\.test\./.test(f)), []); });

test('every file that the instructions name exists', async () => {
  const docs = ['SKILL.md', ...(await readdir(path.join(SKILL, 'references'))).filter((f) => f.endsWith('.md')).map((f) => `references/${f}`)], lost = [];
  for (const d of docs) for (const [, f] of (await read(SKILL, d)).matchAll(/(?<![\w/.-])((?:references|scripts|gallery|assets|engine)\/[\w./-]+\.\w+)/g)) await access(path.join(SKILL, f)).catch(() => lost.push(`${d}: ${f}`));
  assert.deepEqual(lost, []);
});

test('no page is made inside the skill', async () => { const r = await run('new', path.join(SKILL, 'my-page'), ...SOAP, '--headline', 'Swim, then soap'); assert.equal(r.code, 1); assert.match(r.said, /inside the skill/); });
