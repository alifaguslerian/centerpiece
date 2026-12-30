// Nobody may lose a file to this skill. Each of these once happened.
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { change, finished, folder, put, read, run, SOAP } from './help.mjs';

const MINE = { 'index.html': 'mine', 'PLAN.md': 'mine', 'layout.json': 'mine', 'art/logo.svg': 'mine', 'fonts/own.woff2': 'mine' };
const untouched = async (dir, files = MINE) => { for (const [n, v] of Object.entries(files)) assert.equal(await read(dir, n), v, `${n} was touched`); };

test('new.mjs refuses a folder that is in use', async (t) => {
  const dir = await folder(t); await put(dir, MINE);
  const r = await run('new', dir, ...SOAP, '--headline', 'Swim, then soap');
  assert.equal(r.code, 1); assert.match(r.said, /is not empty/); await untouched(dir);
});

test('new.mjs leaves nothing behind when the words do not fit', async (t) => {
  const dir = await folder(t), page = path.join(dir, 'page');
  const r = await run('new', page, ...SOAP, '--headline', 'Extraordinarily incomprehensible disproportionately|uncharacteristically overwhelming misunderstandings everywhere');
  assert.equal(r.code, 1); assert.match(r.said, /cannot hold this headline/); assert.deepEqual(await readdir(dir), []);
});

test('new.mjs makes a page, and keeps its photographs out of git', async (t) => {
  const page = path.join(await folder(t), 'page'), r = await run('new', page, ...SOAP, '--headline', 'Swim, then soap');
  assert.equal(r.code, 0, r.said); for (const n of ['index.html', 'scene.js', 'PLAN.md', 'layout.json']) assert.ok(await read(page, n), n);
  assert.match(await read(page, '.gitignore'), /^shots\/$/m);
});

test('export.mjs neither deletes nor replaces a file it did not write', async (t) => {
  const dir = await folder(t), page = await finished(dir), out = path.join(dir, 'public'); await put(out, MINE);
  const r = await run('export', page, '--out', out);
  assert.equal(r.code, 1); assert.match(r.said, /Nothing was written[\s\S]*index\.html/); await untouched(out); assert.equal(await read(out, 'page.css'), null);
});

test('export.mjs may be repeated, lives beside other files, and respects later edits', async (t) => {
  const dir = await folder(t), page = await finished(dir), out = path.join(dir, 'public'), others = { 'robots.txt': 'mine', 'art/logo.svg': 'mine' }; await put(out, others);
  assert.equal((await run('export', page, '--out', out)).code, 0); await untouched(out, others);
  await change(path.join(page, 'index.html'), 'Book a visit', 'Plan a visit');
  const again = await run('export', page, '--out', out); assert.equal(again.code, 0, again.said); assert.match(await read(out, 'index.html'), /Plan a visit/); await untouched(out, others);
  await put(out, { 'index.html': 'edited by hand' });
  const third = await run('export', page, '--out', out); assert.equal(third.code, 1); assert.match(third.said, /changed index\.html since the last export/); assert.equal(await read(out, 'index.html'), 'edited by hand');
});

test('export.mjs never writes outside its folder', async (t) => {
  const dir = await folder(t), page = await finished(dir); await put(dir, { 'brochure.txt': 'theirs', 'public/brochure.txt': 'mine' });
  await change(path.join(page, 'index.html'), 'href="index.html"', 'href="../brochure.txt"');
  const r = await run('export', page, '--out', path.join(dir, 'public/site')); assert.equal(r.code, 0, r.said); assert.match(r.said, /leads out of the page folder/); assert.equal(await read(dir, 'public/brochure.txt'), 'mine');
});
