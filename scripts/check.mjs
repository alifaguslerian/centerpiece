#!/usr/bin/env node
// Everything about a page that can be measured. Passing means nothing is broken; it does not mean the page is good.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { serve, browser, options, open, SCREENS, files, kb, die } from './lib.mjs';

const o = options(process.argv.slice(2)), dir = o._[0] || die('usage: check.mjs <page-dir>');
const fails = [], warns = [], seen = new Set();
const add = (list) => (screen, msg) => { const k = screen + msg; if (!seen.has(k)) { seen.add(k); list.push({ screen, msg }); } };
const fail = add(fails), warn = add(warns);

// Runs in the page.
const measure = () => {
  const q = (s) => [...document.querySelectorAll(s)], vis = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && r.width > 0 && r.height > 0; };
  const words = (s) => s.trim().split(/\s+/).filter(Boolean).length, name = (e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim();
  const kind = (e) => e?.getAttribute('class').split(' ').find((c) => /^cp-/.test(c)) || 'other';
  const out = { texts: [], problems: [], copy: {} };
  const pen = document.createElement('canvas').getContext('2d');
  const glyphs = (text, s) => { pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; return pen.measureText(s.textTransform === 'uppercase' ? text.toUpperCase() : s.textTransform === 'lowercase' ? text.toLowerCase() : text); };
  const walk = document.createTreeWalker(document.querySelector('.cp') || document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) {
    if (!n.data.trim() || !vis(n.parentElement) || n.parentElement.closest('.cp-drawn,script,style')) continue;
    const s = getComputedStyle(n.parentElement), range = document.createRange(); range.selectNodeContents(n);
    const role = n.parentElement.closest('.cp-headline,.cp-line,.cp-action,.cp-nav,.cp-brand,.cp-menu');
    // Glyph boxes: a line box is taller than its letters, so measure from the top of the tallest letter to the bottom of the lowest one.
    const svg = n.parentElement.closest('text');
    if (svg) { // Curved text: measure each letter, because the box around an arc covers most of the picture.
      const m = svg.getScreenCTM(), k = Math.hypot(m.a, m.b), rects = []; for (let i = 0; i < svg.getNumberOfChars(); i++) { const c = svg.getExtentOfChar(i), a = (svg.getRotationOfChar(i) * Math.PI) / 180, st = svg.getStartPositionOfChar(i), en = svg.getEndPositionOfChar(i), up = c.height * 0.32, cx = (st.x + en.x) / 2 + Math.sin(a) * up, cy = (st.y + en.y) / 2 - Math.cos(a) * up, r = Math.min(c.width, c.height) * 0.4; rects.push({ x: m.a * (cx - r) + m.e, y: m.d * (cy - r) + m.f, w: 2 * r * k, h: 2 * r * k }); }
      out.texts.push({ text: n.data.trim().slice(0, 40), role: kind(role), color: s.fill, size: parseFloat(s.fontSize) * k, bold: +s.fontWeight >= 700, family: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), rects }); continue;
    }
    const size = parseFloat(s.fontSize), g = glyphs(n.data, s), rects = [...range.getClientRects()].filter((r) => r.width > 1).map((r) => { const base = r.top + (r.height * g.fontBoundingBoxAscent) / (g.fontBoundingBoxAscent + g.fontBoundingBoxDescent); return { x: r.left, y: base - g.actualBoundingBoxAscent, w: r.width, h: g.actualBoundingBoxAscent + g.actualBoundingBoxDescent }; });
    out.texts.push({ text: n.data.trim().slice(0, 40), role: kind(role), color: s.webkitTextFillColor || s.color, size, bold: +s.fontWeight >= 700, family: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), rects });
  }
  const headline = q('.cp-headline'), line = q('.cp-line'), action = q('.cp-action');
  out.copy = { headlines: headline.length, h1: headline[0]?.closest('h1') ? 1 : q('h1').length, headline: headline[0] ? words(name(headline[0])) : 0, lines: line.length, line: line[0] ? words([...line[0].childNodes].filter((c) => !(c.classList?.contains('cp-action'))).map((c) => c.textContent).join(' ')) : 0, actions: action.length, action: action[0] ? words(name(action[0])) : 0, nav: q('.cp-nav a').length };
  for (const e of q('.cp *, .cp')) {
    if (!vis(e) || e.closest('svg,.cp-drawn')) continue; const s = getComputedStyle(e);
    const border = ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== 'none' && !/rgba\(.*, 0\)|transparent/.test(s[`border${d}Color`]));
    if (border || e.tagName === 'HR') out.problems.push(`<${e.tagName.toLowerCase()} class="${e.className}"> draws a line. Separate with space or size instead`);
    if (s.boxShadow !== 'none' || (e !== document.querySelector('.cp') && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) && e.tagName !== 'BUTTON' && e.children.length)) out.problems.push(`<${e.tagName.toLowerCase()} class="${e.className}"> draws a box`);
  }
  for (const i of q('img')) { if (!i.hasAttribute('alt')) out.problems.push(`image ${i.getAttribute('src')} has no alt attribute`); if (!i.naturalWidth) out.problems.push(`image ${i.getAttribute('src')} did not load`); }
  if (!document.documentElement.lang) out.problems.push('<html> has no lang');
  if (!document.querySelector('meta[name=viewport]')) out.problems.push('no viewport meta tag');
  out.fonts = [...document.fonts].map((f) => ({ family: f.family.replace(/["']/g, ''), status: f.status }));
  out.scroll = document.documentElement.scrollWidth - innerWidth;
  return out;
};
// Runs in the page: look only at the pixels behind the letters themselves, and return the contrast at the worst 3%.
const contrast = async ({ png, mask, texts, scale }) => {
  const load = async (src) => { const img = new Image(); img.src = src; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); return x; };
  const x = await load(png), ink = await load(mask), c = x.canvas;
  const L = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const whole = x.getImageData(0, 0, c.width, c.height).data; let lo = 1, hi = 0; for (let i = 0; i < whole.length; i += 4 * 397) { const l = L(whole[i], whole[i + 1], whole[i + 2]); lo = Math.min(lo, l); hi = Math.max(hi, l); }
  return { flat: hi - lo < 0.01, ratios: texts.map((t) => { const [r, g, b] = t.color.match(/[\d.]+/g).map(Number), lt = L(r, g, b), all = [];
    for (const k of t.rects) { const X = Math.max(0, Math.floor(k.x * scale)), Y = Math.max(0, Math.floor(k.y * scale)), W = Math.min(c.width - X, Math.ceil(k.w * scale)), H = Math.min(c.height - Y, Math.ceil(k.h * scale)); if (W < 1 || H < 1) continue; const d = x.getImageData(X, Y, W, H).data, m = ink.getImageData(X, Y, W, H).data; for (let i = 0; i < d.length; i += 4) { if (m[i] > 110) continue; const lb = L(d[i], d[i + 1], d[i + 2]); all.push((Math.max(lt, lb) + 0.05) / (Math.min(lt, lb) + 0.05)); } }
    all.sort((a, b) => a - b); return all.length ? all[Math.floor(all.length * 0.03)] : 99; }) };
};

const site = await serve(dir), b = await browser();
try {
  for (const [name, size] of Object.entries(SCREENS)) {
    const { page, errors } = await open(b, `${site.url}/page/index.html`, size);
    for (const e of errors) fail(name, e);
    const m = await page.evaluate(measure);
    if (name === 'wide') {
      const k = m.copy;
      if (k.headlines !== 1) fail('copy', `needs exactly one .cp-headline, found ${k.headlines}`); if (!k.h1) fail('copy', 'the headline is not an <h1>');
      if (k.headline > 5) fail('copy', `headline has ${k.headline} words, the limit is 5`); if (k.lines !== 1) fail('copy', `needs exactly one .cp-line, found ${k.lines}`);
      if (k.line > 12) fail('copy', `the sentence has ${k.line} words, the limit is 12`); if (k.actions !== 1) fail('copy', `needs exactly one .cp-action, found ${k.actions}`);
      if (k.action > 3) fail('copy', `the action has ${k.action} words, the limit is 3`); if (k.nav > 3) fail('copy', `nav has ${k.nav} links, the limit is 3`);
      const loaded = new Set(m.fonts.filter((f) => f.status === 'loaded').map((f) => f.family));
      for (const f of new Set(m.texts.map((t) => t.family))) if (!loaded.has(f)) fail('fonts', `"${f}" did not load, so a fallback is showing`);
    }
    for (const p of m.problems) fail(name, p);
    if (m.scroll > 1) fail(name, `the page scrolls sideways by ${m.scroll}px`);
    const [W, H] = size;
    for (const t of m.texts) { const out = t.rects.find((r) => r.x < -1 || r.x + r.w > W + 1 || r.y < -1 || r.y + r.h > H + 1); if (out) fail(name, `"${t.text}" runs off the screen`); if (t.size < 15.5) fail(name, `"${t.text}" is ${t.size.toFixed(1)}px, the minimum is 16`); }
    for (let i = 0; i < m.texts.length; i++) for (let j = i + 1; j < m.texts.length; j++) { const p = m.texts[i], r = m.texts[j]; const same = p.role === 'cp-headline' && r.role === p.role; // Tight lines may touch; letters may not sit on letters.
      if (p.rects.some((s) => r.rects.some((t) => Math.min(s.x + s.w, t.x + t.w) - Math.max(s.x, t.x) > 2 && Math.min(s.y + s.h, t.y + t.h) - Math.max(s.y, t.y) > (same ? 0.4 * Math.min(s.h, t.h) : 2)))) fail(name, `"${p.text}" and "${r.text}" overlap`); }
    await page.addStyleTag({ content: '.cp *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}.cp svg text,.cp svg textPath{fill:transparent!important}' });
    const shot = async () => 'data:image/png;base64,' + (await page.screenshot()).toString('base64'), png = await shot();
    await page.addStyleTag({ content: 'body,.cp,.cp *{background:#fff!important}.cp img{visibility:hidden!important}.cp *{color:#000!important;-webkit-text-fill-color:#000!important}.cp svg text,.cp svg textPath{fill:#000!important}' });
    const c = await page.evaluate(contrast, { png, mask: await shot(), texts: m.texts, scale: 1 });
    if (c.flat) fail(name, 'the picture is blank');
    m.texts.forEach((t, i) => { const need = t.size >= 24 || (t.size >= 18.66 && t.bold) ? 3 : 4.5; if (c.ratios[i] < need) fail(name, `"${t.text}" has contrast ${c.ratios[i].toFixed(1)}:1 at its worst, it needs ${need}:1`); });
    await page.close();
  }
  { // Keyboard focus, and the menu on a phone.
    const { page } = await open(b, `${site.url}/page/index.html`, SCREENS.wide);
    await page.focus('.cp-action').catch(() => {}); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
    if (!await page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return e.classList.contains('cp-action') && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; })) fail('keyboard', 'the action does not show a focus ring, or cannot be reached with Tab');
    await page.addStyleTag({ content: 'html{font-size:200%}' }); const big = await page.evaluate(measure);
    for (const t of big.texts) if (t.rects.some((r) => r.x + r.w > SCREENS.wide[0] + 1 || r.y + r.h > SCREENS.wide[1] + 1)) warn('text at 200%', `"${t.text}" runs off the screen`);
    await page.close();
    const p = (await open(b, `${site.url}/page/index.html`, SCREENS.phone)).page; const btn = p.locator('.cp-menu');
    if (await btn.count()) { await btn.click(); if (!await p.locator('.cp-nav a').first().isVisible()) fail('phone', 'the Menu button does not open the nav'); }
    await p.close();
  }
  for (const f of await files(path.join(dir, 'art'))) { const n = await kb(f), limit = /-tall/.test(f) ? 250 : 300; if (n > limit) fail('size', `${path.basename(f)} is ${n} KB, the limit is ${limit}`); }
  if (!(await files(path.join(dir, 'fonts'))).some((f) => /LICENSE/i.test(f))) fail('fonts', 'no license file next to the fonts');
} finally { await b.close(); site.close(); }

await writeFile(path.join(dir, 'report.json'), JSON.stringify({ passed: !fails.length, fails, warnings: warns }, null, 2));
for (const f of fails) console.log(`x ${f.screen.padEnd(13)} ${f.msg}`); for (const w of warns) console.log(`! ${w.screen.padEnd(13)} ${w.msg}`);
console.log(fails.length ? `\n${fails.length} to fix` : '\nNothing is broken. Now open shots/wide.png and shots/phone.png and judge the picture.');
process.exit(fails.length ? 1 : 0);
