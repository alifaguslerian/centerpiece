// What leaves the workshop has to work on a host that has nothing but that folder.
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { change, finished, folder, put, read, run, SOAP } from './help.mjs';
import { linksIn } from '../skills/centerpiece/scripts/site.mjs';

test('a page that links to itself and to a second page keeps its layout', async (t) => {
  const dir = await folder(t), page = await finished(dir), html = await read(page, 'index.html'); assert.match(html, /href="index\.html"/);
  await put(page, { 'about/index.html': html.replaceAll('"art/', '"../art/').replaceAll('url(fonts/', 'url(../fonts/').replace('../engine/page.css', '../../engine/page.css').replaceAll('href="index.html"', "href='../index.html'").replaceAll(' srcset="art/', ' srcset="../art/') });
  await change(path.join(page, 'index.html'), '<a class="cp-brand" href="index.html"', '<a class="cp-brand" href="about/"');
  const out = path.join(dir, 'site'), r = await run('export', page, '--out', out); assert.equal(r.code, 0, r.said);
  assert.match(await read(out, 'index.html'), /href="page\.css"/); assert.match(await read(out, 'about/index.html'), /href="\.\.\/page\.css"/);
});

test('only fonts that are used are exported, with their licence, and no notes', async (t) => {
  const dir = await folder(t), page = await finished(dir), out = path.join(dir, 'site'); await put(page, { 'fonts/notes.txt': 'private', 'fonts/bevan-latin-400-normal.woff2': 'tried', 'fonts/bevan-LICENSE.txt': 'x' });
  const r = await run('export', page, '--out', out); assert.equal(r.code, 0, r.said);
  for (const n of ['fonts/notes.txt', 'fonts/bevan-latin-400-normal.woff2', 'fonts/bevan-LICENSE.txt', 'PLAN.md', 'scene.js']) assert.equal(await read(out, n), null, n);
  assert.ok(await read(out, 'fonts/league-gothic-LICENSE.txt'));
});

test('a missing file is found, whatever the quotes', async (t) => {
  const page = await finished(await folder(t)); await change(path.join(page, 'index.html'), '<a class="cp-brand" href="index.html"', "<a class=\"cp-brand\" href='nope.html'");
  const r = await run('check', page); assert.equal(r.code, 1); assert.match(r.said, /x links\s+nope\.html does not exist/);
});

test('links are read from every kind of attribute, and not from scripts or comments', () => {
  assert.deepEqual(linksIn(`<!-- <a href="no1"> --><a href=a.html title="x > y"><img srcset="b.webp 1x, c.webp 2x" src='d.webp'><p style="background:url('e.png')"><style>i{src:url(f.woff2)}</style><script src="g.js">'<a href="no2">'</script>`).sort(), ['a.html', 'b.webp', 'c.webp', 'd.webp', 'e.png', 'f.woff2', 'g.js']);
});

test('drafts and pictures of an older drawing do not pass', async (t) => {
  const page = await finished(await folder(t)), art = ['--only', 'art'];
  assert.equal((await run('render', page, ...art, '--draft')).code, 0);
  let r = await run('check', page); assert.equal(r.code, 1); assert.match(r.said, /half-size draft/);
  assert.equal((await run('render', page, ...art)).code, 0); await change(path.join(page, 'scene.js'), '// One U-shaped line', '// A new remark. One U-shaped line');
  r = await run('check', page); assert.equal(r.code, 0, r.said);
  await change(path.join(page, 'scene.js'), "'#ffdcc0'", "'#ffd0b0'"); r = await run('check', page); assert.equal(r.code, 1); assert.match(r.said, /older than scene\.js/);
  const shots = await run('render', page, '--shots'); assert.match(shots.said, /drawing again first/); r = await run('check', page); assert.equal(r.code, 0, r.said);
});

test('an agent that cannot see says so, and can still hand the page over', async (t) => {
  const dir = await folder(t), page = await finished(dir), plan = await read(page, 'PLAN.md'), head = plan.split('## Rounds')[0];
  await put(page, { 'PLAN.md': `${head}## Rounds\n\n1. Looked fine.\n` }); assert.match((await run('check', page)).said, /x plan\s+PLAN\.md has 1 rounds/);
  await put(page, { 'PLAN.md': `${head}## Rounds\n\nNot seen: I cannot open images.\n` });
  const r = await run('export', page, '--out', path.join(dir, 'site')); assert.equal(r.code, 0, r.said); assert.match(r.said, /! unseen\s+.*nobody has looked/);
});

test('pictures that no page uses stay behind, and the icon is small', async (t) => {
  const dir = await folder(t), page = await finished(dir), out = path.join(dir, 'site'); await put(page, { 'art/tried.webp': 'private' });
  const r = await run('export', page, '--out', out); assert.equal(r.code, 0, r.said); assert.equal(await read(out, 'art/tried.webp'), null); assert.ok(await read(out, 'art/art-tall.webp')); assert.ok(await read(out, 'art/strings.webp'));
  assert.match(await read(out, 'index.html'), /rel="icon" href="kit\/icon\.webp"/); assert.ok((await read(out, 'kit/icon.webp')).length < 12000); assert.ok(await read(out, 'kit/object.webp'));
});

test('each font needs its own licence', async (t) => {
  const page = await finished(await folder(t)); await rm(path.join(page, 'fonts/league-gothic-LICENSE.txt'));
  const r = await run('check', page); assert.equal(r.code, 1); assert.match(r.said, /x fonts\s+fonts\/league-gothic\S+ has no licence beside it/); assert.doesNotMatch(r.said, /schibsted\S+ has no licence/);
});

test('an error of the checker reaches the reader', async (t) => { const dir = await folder(t), r = await run('export', dir, '--out', path.join(dir, 'x')); assert.equal(r.code, 1); assert.match(r.said, /has no index\.html/); });

test('what a script prints can be pasted anywhere', async (t) => {
  const dir = await folder(t), page = path.join(dir, 'my page'), r = await run('new', page, ...SOAP, '--headline', 'Swim, then soap'); assert.equal(r.code, 0, r.said);
  const lines = r.said.match(/^\s*node .*$/gm); assert.equal(lines.length, 2); for (const l of lines) { assert.doesNotMatch(l, /node scripts\//); execSync(l.trim(), { cwd: dir, stdio: 'pipe' }); }
});
