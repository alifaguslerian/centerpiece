// A page in any language keeps its own font, down to the last letter.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { change, finished, folder, read, run } from './help.mjs';
import { hand } from '../skills/centerpiece/scripts/choices.mjs';
import { able, join, needs, words } from '../skills/centerpiece/scripts/languages.mjs';

const make = (page, lang, name, headline, line, action) => run('new', page, '--name', name, '--shape', 'round', '--feel', 'calm', '--colour', '#e8dcc4', '--of', 'plastic', '--lang', lang, '--headline', headline, '--line', line, '--action', action);

test('the letters of a text decide which fonts are dealt', () => {
  assert.deepEqual(needs('Kursi kayu, café'), []); assert.deepEqual(needs('Işık ağır', 'tr'), ['latin-ext']); assert.deepEqual(needs('Chậm thôi', 'vi'), ['vietnamese']); assert.deepEqual(needs('Мыло'), ['cyrillic']);
  assert.deepEqual(needs('慢慢洗', 'zh'), ['chinese-simplified']); assert.deepEqual(needs('慢慢洗', 'zh-TW'), ['chinese-traditional']); assert.deepEqual(needs('海でも'), ['japanese']); assert.deepEqual(needs('', 'ar'), ['arabic']);
  for (const lang of ['tr', 'vi', 'ru', 'el', 'ar', 'he', 'th', 'hi', 'bn', 'zh', 'zh-TW', 'ja', 'ko']) for (const feel of ['calm', 'precise', 'warm', 'playful', 'loud']) { const sets = needs('', lang), h = hand('Any name', { feel, sets }), ids = h.fonts.map((f) => f.id); assert.ok(ids.length, `${lang} ${feel}`); assert.deepEqual(able(ids, sets), ids); assert.ok(h.body.length); }
});

test('sentences without spaces still have words', () => { assert.ok(words('海でも泡立つ', 'ja').length > 1); assert.equal(join(words('慢慢洗，别着急', 'zh')), '慢慢洗，别着急'); assert.equal(join(['Two', 'parts']), 'Two parts'); });

for (const [lang, ...text] of [['tr', 'Köpük', 'Işık ağır ağır', "Şişli'de küçük bir sabun atölyesi.", 'Şimdi gör'], ['zh', '海皂', '慢慢洗，别着急', '在海水里也能起泡的肥皂。', '看看肥皂'], ['ar', 'رغوة', 'صابون يحب البحر', 'صابون يرغو في الماء المالح.', 'شاهد الصابون']]) test(`a page in ${lang} is drawn in the font it names`, async (t) => {
  const page = path.join(await folder(t), 'page'), r = await make(page, lang, ...text); assert.equal(r.code, 0, r.said); assert.equal(/dir="rtl"/.test(await read(page, 'index.html')), lang === 'ar');
  assert.equal((await run('render', page, '--draft')).code, 0); assert.doesNotMatch((await run('check', page)).said, /^x fonts/m);
});

test('a font that lacks one letter gives way to the next, unless somebody chose it', async (t) => {
  const dir = await folder(t), ask = (page, ...more) => run('new', page, '--name', 'Yumak', '--shape', 'round', '--feel', 'playful', '--colour', '#d8452f', '--of', 'cloth', '--lang', 'tr', '--headline', 'Kışa hazır mısın?', '--line', 'Kırk koyunun yünü.', '--action', 'Renk seç', ...more);
  let r = await ask(path.join(dir, 'a')); assert.equal(r.code, 0, r.said); assert.doesNotMatch(await read(dir, 'a/index.html'), /--cp-display:"rye"/);
  r = await ask(path.join(dir, 'b'), '--font', 'rye', '--because', 'a test'); assert.equal(r.code, 1); assert.match(r.said, /rye has no ş/); assert.equal(await read(dir, 'b/index.html'), null);
});

test('borrowed letters are found, and can be added', async (t) => {
  const page = await finished(await folder(t)); await change(path.join(page, 'index.html'), 'Book a visit', 'Işık ağır');
  let r = await run('check', page); assert.equal(r.code, 1); assert.match(r.said, /x fonts\s+schibsted-grotesk is shown without its own ş ğ/);
  r = await run('font', page, 'schibsted-grotesk', '--add', 'şğ'); assert.equal(r.code, 0, r.said); r = await run('check', page); assert.equal(r.code, 0, r.said);
});
