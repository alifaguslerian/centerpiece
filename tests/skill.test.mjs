// The skill folder is what people install. It has to be complete, and free of what only this repository needs.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { access, cp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { carried } from '../tools/examples.mjs';
import { folder, read, REPO, run, SKILL, SOAP } from './help.mjs';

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

const windows = async (dir) => { for (const e of await readdir(dir, { withFileTypes: true, recursive: true })) { const f = path.join(e.parentPath ?? e.path, e.name); if (e.isFile() && /\.(m?js|md|html|css|json)$/.test(f) && !f.includes('node_modules')) await writeFile(f, (await readFile(f, 'utf8')).replace(/\r?\n/g, '\r\n')); } };

test('the package has plain line ends', async () => {
  const [, ...args] = JSON.parse(await read(REPO, 'package.json')).scripts.pack.split(' '), i = args.indexOf('-o'); args.splice(i, 2); const tar = execFileSync('git', args.map((a) => a.replace('=zip', '=tar')), { cwd: REPO, maxBuffer: 1e8 }); assert.ok(tar.includes('# Centerpiece\n')); assert.ok(!tar.includes('# Centerpiece\r\n'));
});

test('Windows line ends break neither the skill nor a page', async (t) => {
  const dir = await folder(t), copy = path.join(dir, 'skill'), page = path.join(dir, 'page'); await cp(SKILL, copy, { recursive: true }); await windows(copy);
  const go = (name, ...a) => execFileSync(process.execPath, [path.join(copy, 'scripts', `${name}.mjs`), ...a], { encoding: 'utf8' });
  go('new', page, ...SOAP, '--headline', 'Swim, then soap'); assert.match(await read(page, 'scene.js'), /import \{ moment \}/); go('render', page, '--draft'); await windows(page); go('fit', page); go('render', page, '--draft');
});

test('the scripts work through a link to the skill, as installers make them', async (t) => {
  const dir = await folder(t), link = path.join(dir, 'link'), page = path.join(dir, 'page'), inside = path.join(link, 'my-page'); await symlink(SKILL, link, 'junction'); t.after(() => rm(path.join(SKILL, 'my-page'), { recursive: true, force: true }));
  const go = (name, ...a) => { const r = spawnSync(process.execPath, [path.join(link, 'scripts', `${name}.mjs`), ...a], { encoding: 'utf8' }); return { code: r.status, said: r.stdout + r.stderr }; };
  for (const name of ['check', 'export', 'fit', 'font', 'new', 'preview', 'render', 'specimen']) assert.notEqual(go(name).said, '', `${name} says nothing`);
  assert.equal(go('new', page, ...SOAP, '--headline', 'Swim, then soap').code, 0); const before = await read(page, 'index.html'), fit = go('fit', page, '--take', '2'); assert.equal(fit.code, 0, fit.said); assert.match(fit.said, /the object covers/); assert.notEqual(await read(page, 'index.html'), before);
  const bad = go('new', inside, ...SOAP, '--headline', 'Swim, then soap'); assert.equal(bad.code, 1); assert.match(bad.said, /inside the skill/);
});

test('what setup installs stays out of the git of whoever installs the skill', async () => { assert.match(await read(SKILL, '.gitignore'), /^node_modules\/$/m); });
