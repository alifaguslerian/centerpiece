// Exact parts are exact, and headlines break where a person would break them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { change, finished, folder, put, read, run } from './help.mjs';
import { around, box, cut, disc, gear, poly, ring, row, star, wedge } from '../skills/centerpiece/engine/shapes.js';
import { even } from '../skills/centerpiece/scripts/fit.mjs';
import { browser } from '../skills/centerpiece/scripts/lib.mjs';

test('parts have the size they are asked for, and cuts are holes', async () => {
  const b = await browser(), page = await b.newPage();
  const area = (d) => page.evaluate((d) => { const N = 600, c = Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d'); c.translate(N / 2, N / 2); c.scale(N / 2.4, N / 2.4); c.fill(new Path2D(d)); let n = 0; const a = c.getImageData(0, 0, N, N).data; for (let i = 3; i < a.length; i += 4) n += a[i] / 255; return n / (N / 2.4) ** 2; }, d);
  const like = async (d, want, what) => { const got = await area(d); assert.ok(Math.abs(got - want) < 0.012, `${what}: ${got.toFixed(3)} instead of ${want.toFixed(3)}`); };
  try {
    await like(disc(0, 0, 1), Math.PI, 'disc'); await like(ring(0, 0, 1, 0.5), Math.PI * 0.75, 'ring'); await like(box(0, 0, 1, 0.5), 0.5, 'box'); await like(box(0, 0, 1, 0.5, 0.25), 0.25 + Math.PI / 16, 'pill'); await like(box(0.1, 0.1, 1, 0.5, 0.1, 30), 0.5 - 0.04 + Math.PI * 0.01, 'turned box');
    await like(wedge(0, 0, 1, 0.5, 0, 90), (Math.PI * 0.75) / 4, 'quarter'); await like(wedge(0, 0, 1, 0, 0, 270), Math.PI * 0.75, 'three quarters'); await like(poly([[0, 0], [0, 1], [1, 1], [1, 0]]) + cut.poly([[0.25, 0.25], [0.75, 0.25], [0.75, 0.75], [0.25, 0.75]]), 0.75, 'either direction');
    for (const [d, n, r] of [[cut.disc, 5, 0.2]]) await like(disc(0, 0, 1) + around(n, 0.6, (x, y) => d(x, y, r)), Math.PI * (1 - n * r * r), 'five holes');
    await like(box(0, 0, 2, 1) + cut.wedge(0, 0, 0.4, 0.2, 20, 200) + row(3, [-0.8, 0], [-0.5, 0], (x, y) => cut.box(x, y, 0.1, 0.1)), 2 - Math.PI * 0.12 / 2 - 0.03, 'wedge and row of holes');
    for (const d of [gear(0, 0, 1, 0.8, 12, 0.02), star(0, 0, 1, 0.5, 5, 0.05)]) { const a = await area(d); assert.ok(a > 1 && a < Math.PI, `${a}`); }
  } finally { await b.close(); }
});

test('a lopsided headline is broken anew, a deliberate short one is not', () => {
  for (const [from, to] of [['One|small step, one leap', 'One small step,|one leap'], ['Swim,|then soap', 'Swim,|then soap'], ['Hujan?|Ayo keluar', 'Hujan?|Ayo keluar'], ['Slow|down', 'Slow|down'], ['No split at all here', 'No split at all here']]) assert.equal(even(from), to);
});

test('an action that leads nowhere is reported', async (t) => {
  const page = await finished(await folder(t)), html = await read(page, 'index.html'), at = html.search(/class="[^"]*cp-action/); assert.ok(at > 0); const tag = html.slice(html.lastIndexOf('<a', at), html.indexOf('>', at) + 1), as = (href) => put(page, { 'index.html': html.replace(tag, tag.replace(/href="[^"]*"/, `href="${href}"`)).replace('<main class="cp"', '<main id="top" class="cp"') });
  await as('#top'); assert.match((await run('check', page)).said, /! action\s+"[^"]+" does nothing when it is pressed/);
  await as('#nothing-here'); assert.match((await run('check', page)).said, /does nothing when it is pressed/);
  await as('mailto:a@b.co'); assert.doesNotMatch((await run('check', page)).said, /does nothing when it is pressed/);
});

test('photographs of a menu that is gone are removed', async (t) => {
  const page = await finished(await folder(t)); await put(page, { 'shots/phone-menu.png': 'old' }); await change(path.join(page, 'index.html'), /class="cp-menu"/, 'class="cp-menu" hidden style="display:none"');
  const r = await run('render', page, '--shots'); assert.equal(await read(page, 'shots/phone-menu.png'), null); assert.doesNotMatch(r.said, /phone-menu/);
});
