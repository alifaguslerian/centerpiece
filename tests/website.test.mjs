// The online gallery is published without anybody looking, so it has to be whole.
import assert from 'node:assert/strict';
import { access, readdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { linksIn } from '../skills/centerpiece/scripts/site.mjs';
import { build, inkFor } from '../tools/website.mjs';
import { folder, read, REPO } from './help.mjs';

test('the online gallery has every page, and no link in it leads nowhere', async (t) => {
  const out = path.join(await folder(t), 'site'), pages = (await readdir(path.join(REPO, 'gallery'), { withFileTypes: true })).filter((e) => e.isDirectory()).map((e) => e.name), lost = [];
  assert.equal(await build(out), pages.length); const home = await read(out, 'index.html'); for (const n of pages) assert.ok(home.includes(`href="${n}/"`), `${n} is not on the front page`);
  for (const p of ['', ...pages]) {
    const html = await read(out, p, 'index.html'); assert.doesNotMatch(html, /href="#"|mailto:|engine\/|{{/, p);
    for (const l of linksIn(html)) { if (/^https:/.test(l)) continue; if (l.startsWith('#')) { if (!html.includes(`id="${l.slice(1)}"`)) lost.push(`${p}: ${l}`); continue; } const f = path.join(out, p, l); assert.ok(f.startsWith(out), `${p}: ${l}`); await access(l.endsWith('/') ? path.join(f, 'index.html') : f).catch(() => lost.push(`${p}: ${l}`)); }
  }
  assert.deepEqual(lost, []);
});

test('the note below an example can be read', () => { assert.equal(inkFor('--cp-ground:#fff;--cp-ink:#111111'), 'var(--cp-ink)'); assert.equal(inkFor('--cp-ground:#0b3a2c;--cp-ink:#06281e'), '#fff'); assert.equal(inkFor('--cp-ground:#ffee99;--cp-ink:#fff'), '#000'); });
