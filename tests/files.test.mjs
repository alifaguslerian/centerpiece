// Nobody may lose a file to this skill. Each of these once happened.
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { change, finished, folder, put, read, REPO, run, SOAP } from './help.mjs';
import { hash } from '../skills/centerpiece/scripts/site.mjs';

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

test('a list of files that points outside the folder deletes nothing there', async (t) => {
  const dir = await folder(t), page = await finished(dir), out = path.join(dir, 'site'); await put(dir, { 'victim.txt': 'theirs', 'elsewhere/victim.txt': 'theirs' });
  await put(out, { 'kit/files.json': JSON.stringify({ 'made by': 'centerpiece', files: { '../victim.txt': hash('theirs'), '..\\elsewhere\\victim.txt': hash('theirs'), [path.join(dir, 'victim.txt')]: hash('theirs'), 'art/../../victim.txt': hash('theirs') } }) });
  const r = await run('export', page, '--out', out); assert.equal(r.code, 0, r.said); assert.equal(await read(dir, 'victim.txt'), 'theirs'); assert.equal(await read(dir, 'elsewhere/victim.txt'), 'theirs');
  await put(out, { 'kit/files.json': '{ broken' }); assert.match((await run('export', page, '--out', out)).said, /Nothing was written[\s\S]*kit\/files\.json/);
});

test('a file that was there first stays, even if it is the same as ours', async (t) => {
  const dir = await folder(t), page = await finished(dir), out = path.join(dir, 'site'), index = path.join(page, 'index.html'), html = await readFile(index, 'utf8'); await put(page, { 'paper.txt': 'same words' }); await put(out, { 'paper.txt': 'same words' });
  await change(index, '<a class="cp-brand" href="index.html"', '<a class="cp-brand" href="paper.txt"'); assert.equal((await run('export', page, '--out', out)).code, 0);
  await put(page, { 'index.html': html }); await rm(path.join(page, 'paper.txt')); const r = await run('export', page, '--out', out); assert.equal(r.code, 0, r.said); assert.equal(await read(out, 'paper.txt'), 'same words');
});

test('our own leftovers do go', async (t) => {
  const dir = await folder(t), page = await finished(dir), out = path.join(dir, 'site'), index = path.join(page, 'index.html'), html = await readFile(index, 'utf8'); await put(page, { 'paper.txt': 'ours' }); await change(index, '<a class="cp-brand" href="index.html"', '<a class="cp-brand" href="paper.txt"');
  assert.equal((await run('export', page, '--out', out)).code, 0); assert.equal(await read(out, 'paper.txt'), 'ours'); await put(page, { 'index.html': html }); assert.equal((await run('export', page, '--out', out)).code, 0); assert.equal(await read(out, 'paper.txt'), null);
});

test('check.mjs and specimen.mjs leave files alone that are not theirs', async (t) => {
  const dir = await folder(t), page = await finished(dir), site = path.join(dir, 'other'); await put(site, { 'index.html': '<h1>Mine</h1>', 'report.json': 'mine' });
  let r = await run('check', site); assert.equal(r.code, 1); assert.match(r.said, /is not a page made by new\.mjs/); assert.equal(await read(site, 'report.json'), 'mine');
  await put(page, { 'report.json': '{"coverage": 80}' }); r = await run('check', page); assert.equal(r.code, 0, r.said); assert.equal(await read(page, 'report.json'), '{"coverage": 80}');
  await put(dir, { 'specimen.png': 'mine' }); await new Promise((done) => execFile(process.execPath, [path.join(REPO, 'skills/centerpiece/scripts/specimen.mjs'), 'Halo', 'prata'], { cwd: dir }, done)); assert.equal(await read(dir, 'specimen.png'), 'mine'); assert.ok(await read(dir, 'specimen-2.png'));
});

test('the tools for maintainers delete and replace nothing of anybody', async (t) => {
  const dir = await folder(t), copy = path.join(dir, 'repo'), work = path.join(dir, 'work'); for (const f of ['tools', 'gallery', 'skills/centerpiece/gallery', 'evals', 'LICENSE']) await cp(path.join(REPO, f), path.join(copy, f), { recursive: true, filter: (p) => !/[\\/](art|fonts|shots)$/.test(p) });
  await put(copy, { 'skills/centerpiece/gallery/notes/keep.txt': 'mine', 'package.json': '{"type":"module"}' }); const said = String(execFileSync(process.execPath, [path.join(copy, 'tools/examples.mjs')])); assert.equal(await read(copy, 'skills/centerpiece/gallery/notes/keep.txt'), 'mine'); assert.match(said, /keep\.txt does not belong there/);
  const place = () => new Promise((done) => execFile('bash', [path.join(copy, 'evals/fix-generic-site/place-files.sh').replaceAll('\\', '/')], { cwd: work }, (e, out, err) => done({ code: e ? e.code : 0, said: out + err })));
  await mkdir(work); let r = await place(); if (r.code === 'ENOENT') return t.diagnostic('no bash here'); assert.equal(r.code, 0, r.said); assert.ok((await read(work, 'index.html')).length > 1000); await put(work, { 'index.html': 'mine' }); r = await place(); assert.notEqual(r.code, 0); assert.equal(await read(work, 'index.html'), 'mine');
});
