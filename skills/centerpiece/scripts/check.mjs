#!/usr/bin/env node
// Everything about a page that can be measured. Passing means nothing is broken; it does not mean the page is good.
import { readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { serve, browser, options, open, SCREENS, files, kb, command, die, ROOT, text } from './lib.mjs';
import { WORN } from './choices.mjs';
import { follows } from './compose.mjs';
import { BLOCK, letterOf, placesIn } from './fit.mjs';
import { pictureNumbers, roomNumbers } from './picture.mjs';
import { alone, drift, misread, signature, silhouette } from './silhouette.mjs';
import { covers, follow, lettersIn, pictures } from './site.mjs';

const o = options(process.argv.slice(2)), dir = o._[0] || die('usage: check.mjs <page-dir>');
const fails = [], warns = [], seen = new Set();
const add = (list) => (screen, msg) => { const k = screen + msg; if (!seen.has(k)) { seen.add(k); list.push({ screen, msg }); } };
const fail = add(fails), warn = add(warns);

// Runs in the page.
const measure = () => {
  const q = (s) => [...document.querySelectorAll(s)], vis = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && r.width > 0 && r.height > 0; };
  const words = (s) => s.trim().split(/\s+/).filter(Boolean).flatMap((w) => (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u.test(w) ? [...new Intl.Segmenter(document.documentElement.lang || undefined, { granularity: 'word' }).segment(w)].filter((x) => x.isWordLike) : [w])).length, name = (e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim();
  const kind = (e) => e?.getAttribute('class').split(' ').find((c) => /^cp-/.test(c)) || 'other';
  const out = { texts: [], problems: [], copy: {} };
  const pen = document.createElement('canvas').getContext('2d');
  const glyphs = (text, s) => { pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; return pen.measureText(s.textTransform === 'uppercase' ? text.toUpperCase() : s.textTransform === 'lowercase' ? text.toLowerCase() : text); };
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = walk.nextNode())) {
    if (!n.data.trim() || !vis(n.parentElement) || n.parentElement.closest('.cp-drawn,script,style,noscript,template,option')) continue;
    const s = getComputedStyle(n.parentElement), range = document.createRange(); range.selectNodeContents(n);
    const role = n.parentElement.closest('.cp-headline,.cp-line,.cp-action,.cp-nav,.cp-brand,.cp-menu');
    // Glyph boxes: a line box is taller than its letters, so measure from the top of the tallest letter to the bottom of the lowest one.
    const svg = n.parentElement.closest('text');
    if (svg) { // Curved text: measure each letter, because the box around an arc covers most of the picture.
      const m = svg.getScreenCTM(), k = Math.hypot(m.a, m.b), rects = []; for (let i = 0; i < svg.getNumberOfChars(); i++) { const c = svg.getExtentOfChar(i), a = (svg.getRotationOfChar(i) * Math.PI) / 180, st = svg.getStartPositionOfChar(i), en = svg.getEndPositionOfChar(i), up = c.height * 0.32, cx = (st.x + en.x) / 2 + Math.sin(a) * up, cy = (st.y + en.y) / 2 - Math.cos(a) * up, r = Math.min(c.width, c.height) * 0.4; rects.push({ x: m.a * (cx - r) + m.e, y: m.d * (cy - r) + m.f, w: 2 * r * k, h: 2 * r * k }); }
      out.texts.push({ first: !!svg.closest('.cp'), text: n.data.trim().slice(0, 40), role: kind(role), color: s.fill, size: parseFloat(s.fontSize) * k, bold: +s.fontWeight >= 700, family: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), rects }); continue;
    }
    const size = parseFloat(s.fontSize), g = glyphs(n.data, s), rects = [...range.getClientRects()].filter((r) => r.width > 1).map((r) => { const base = r.top + (r.height * g.fontBoundingBoxAscent) / (g.fontBoundingBoxAscent + g.fontBoundingBoxDescent); return { x: r.left, y: base - g.actualBoundingBoxAscent, w: r.width, h: g.actualBoundingBoxAscent + g.actualBoundingBoxDescent }; });
    out.texts.push({ first: !!n.parentElement.closest('.cp'), text: n.data.trim().slice(0, 40), role: kind(role), color: s.webkitTextFillColor || s.color, size, bold: +s.fontWeight >= 700, family: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(), rects });
  }
  const headline = q('.cp-headline'), line = q('.cp-line'), action = q('.cp-action');
  out.copy = { headlines: headline.length, h1: headline[0]?.closest('h1') ? 1 : q('h1').length, headline: headline[0] ? words(name(headline[0])) : 0, lines: line.length, line: line[0] ? words((() => { const c = line[0].cloneNode(true); c.querySelectorAll('.cp-action').forEach((e) => e.remove()); return c.textContent; })()) : 0, actions: action.length, action: action[0] ? words(name(action[0])) : 0, nav: q('.cp-nav a').length };
  for (const e of q('body *')) {
    if (!vis(e) || e.closest('svg,.cp-drawn,input,select,textarea,button,dialog')) continue; const s = getComputedStyle(e);
    const border = ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== 'none' && !/rgba\(.*, 0\)|transparent/.test(s[`border${d}Color`]));
    if (border || e.tagName === 'HR') out.problems.push(`<${e.tagName.toLowerCase()} class="${e.className}"> draws a line. Separate with space or size instead`);
    if (s.boxShadow !== 'none' || (!e.matches('.cp,.cp-scene') && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) && e.tagName !== 'BUTTON' && !e.closest('.cp-button') && e.children.length)) out.problems.push(`<${e.tagName.toLowerCase()} class="${e.className}"> draws a box`);
  }
  for (const i of q('img')) { if (!i.hasAttribute('alt')) out.problems.push(`image ${i.getAttribute('src')} has no alt attribute`); if (!i.naturalWidth) out.problems.push(`image ${i.getAttribute('src')} did not load`); }
  if (!document.documentElement.lang) out.problems.push('<html> has no lang');
  if (!document.querySelector('meta[name=viewport]')) out.problems.push('no viewport meta tag');
  out.below = [...document.body.children].filter((e) => !e.matches('.cp,.cp-scene,script,style,template') && vis(e) && e.textContent.trim()).length; out.drawn = q('.cp-drawn').length;
  // A link inside the page has to lead to something, and the action to something else than the screen it is on.
  const nowhere = (a) => { const h = a.getAttribute('href') || ''; if (h === '' || h === '#') return true; if (h[0] !== '#') return false; const to = document.getElementById(decodeURIComponent(h.slice(1))); return !to ? h !== '#top' || a.matches('.cp-action') : a.matches('.cp-action') && to.contains(a); };
  out.links = q('a').map((a) => ({ text: name(a), href: a.getAttribute('href') || '', nowhere: nowhere(a), action: a.matches('.cp-action') }));
  { const a = action[0], s = a && getComputedStyle(a); out.actionLooks = !a || s.textDecorationLine.includes('underline') || !/rgba\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor) ? 'fine' : 'text'; }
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
    all.sort((a, b) => a - b); return all.length ? all[Math.floor(all.length * 0.03)] : null; }) };
};

const covered = async ({ mask, front, texts }) => {
  const read = async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); };
  const a = await read(mask), f = await read(front);
  return texts.map((rects) => { let worst = null; for (const r of rects) { let ink = 0, hid = 0, top = 0, topHid = 0;
    for (let y = Math.max(0, Math.floor(r.y)); y < Math.min(a.height, r.y + r.h); y++) for (let x = Math.max(0, Math.floor(r.x)); x < Math.min(a.width, r.x + r.w); x++) { const k = (y * a.width + x) * 4; if (a.data[k] > 100) continue; const h = Math.abs(f.data[k] - a.data[k]) + Math.abs(f.data[k + 1] - a.data[k + 1]) + Math.abs(f.data[k + 2] - a.data[k + 2]) > 60, up = y < r.y + r.h / 2; ink++; hid += h; if (up) { top++; topHid += h; } }
    if (ink > 20) { const v = { all: hid / ink, top: topHid / Math.max(1, top), single: rects.length > 1 }; if (!worst || v.top > worst.top) worst = v; } } return worst; });
};

// Runs in the page: how much of each headline letter lies on the object? `mask` is the page with black words on white.
const runsInto = async ({ mask, object, texts }) => { const read = async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height); }, a = await read(mask), o = await read(object);
  return texts.filter((t) => { let hit = 0; for (const r of t.rects) for (let y = Math.max(0, Math.floor(r.y)); y < Math.min(a.height, o.height, r.y + r.h); y++) for (let x = Math.max(0, Math.floor(r.x)); x < Math.min(a.width, o.width, r.x + r.w); x++) if (a.data[(y * a.width + x) * 4] < 110 && o.data[(y * o.width + x) * 4 + 3] > 190) hit++; return hit > (a.width > 800 ? 20 : 2); }).map((t) => t.text); };

/** Is every letter drawn in the font that the page asks for? A browser borrows missing ones elsewhere, and says nothing. */
async function fonts(page) {
  const LATIN = 'U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122', { faces, texts } = await page.evaluate(() => { const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), at = new Map(); let n;
    while ((n = walk.nextNode())) { const e = n.parentElement; if (!n.data.trim() || e.closest('script,style,noscript,template') || getComputedStyle(e).display === 'none') continue; at.set(e, (at.get(e) || '') + n.data); }
    return { faces: [...document.fonts].map((f) => ({ family: f.family.replace(/["']/g, ''), range: f.unicodeRange, status: f.status })), texts: [...at].map(([e, text], i) => { e.dataset.asked = i; const c = getComputedStyle(e); return { text: c.textTransform === 'uppercase' ? text.toLocaleUpperCase(document.documentElement.lang || undefined) : text, stack: c.fontFamily.split(',').map((f) => f.replace(/["']/g, '').trim()) }; }) }; });
  const cdp = await page.context().newCDPSession(page); await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); const { root } = await cdp.send('DOM.getDocument', { depth: 0 }), lost = new Map();
  for (const [i, { text, stack: [family, ...others] }] of texts.entries()) {
    const own = faces.filter((f) => f.family === family), has = (c) => own.some((f) => covers(/^U\+0-10FFFF$/i.test(f.range) ? LATIN : f.range, c)), letters = lettersIn(text), missing = letters.filter((c) => !has(c));
    if (!own.length || (letters.some(has) && !own.some((f) => f.status === 'loaded'))) { fail('fonts', `"${family}" did not load, so a fallback is showing`); continue; }
    if (!missing.length) continue;
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-asked="${i}"]` }), used = (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts.filter((f) => !f.isCustomFont && !others.some((o) => f.familyName.toLowerCase().startsWith(o.toLowerCase())));
    if (used.length) lost.set(family, new Set([...(lost.get(family) || []), ...missing]));
  }
  for (const [family, set] of lost) { const l = [...set].join(''); fail('fonts', `${family} is shown without its own ${[...set].slice(0, 10).join(' ')}${set.size > 10 ? ' …' : ''}, so other fonts are mixed in. Run: ${command('font', dir, family, '--add', l.slice(0, 60))}   If the font does not have them, take one that does: new.mjs "Business name" … --lang … lists some`); }
  await cdp.detach();
}

if (!await stat(path.join(dir, 'index.html')).catch(() => null)) die(`${dir} has no index.html`);
if (!/class\s*=\s*["'][^"']*\bcp-headline\b/.test(await text(path.join(dir, 'index.html')))) die(`${dir} is not a page made by new.mjs, so there is nothing to compare it with. Nothing was changed`);
const REPO = path.join(ROOT, '../..'), inGallery = path.resolve(dir).startsWith(path.join(REPO, 'gallery') + path.sep) && !!await stat(path.join(REPO, 'evals')).catch(() => null), note = JSON.parse(await readFile(path.join(dir, 'layout.json'), 'utf8').catch(() => 'null')), loose = JSON.parse(await readFile(path.join(dir, 'pieces.json'), 'utf8').catch(() => 'null')), site = await serve(dir), b = await browser();
try {
  for (const [name, size] of Object.entries(SCREENS)) {
    const { page, errors } = await open(b, `${site.url}/page/index.html`, size);
    for (const e of errors) fail(name, e);
    const m = await page.evaluate(measure), rtl = await page.evaluate(() => getComputedStyle(document.documentElement).direction === 'rtl');
    if (name === 'wide') {
      const k = m.copy;
      if (k.headlines !== 1) fail('copy', `needs exactly one .cp-headline, found ${k.headlines}`); if (!k.h1) fail('copy', 'the headline is not an <h1>');
      if (k.headline > 5) fail('copy', `headline has ${k.headline} words, the limit is 5`); if (k.lines !== 1) fail('copy', `needs exactly one .cp-line, found ${k.lines}`);
      if (k.line > 12) fail('copy', `the sentence has ${k.line} words, the limit is 12`); if (k.actions !== 1) fail('copy', `needs exactly one .cp-action, found ${k.actions}`);
      if (k.action > 3) fail('copy', `the action has ${k.action} words, the limit is 3`); if (k.nav > 3) fail('copy', `nav has ${k.nav} links, the limit is 3`);
      const dead = m.links.filter((l) => l.nowhere && !l.action).map((l) => `"${l.text}"`), stuck = m.links.find((l) => l.nowhere && l.action); if (dead.length) warn('links', `${dead.join(', ')} go${dead.length > 1 ? '' : 'es'} nowhere yet. Tell the user`);
      if (stuck) warn('action', `"${stuck.text}" does nothing when it is pressed, and it is the one thing to press. Lead it to a scene below, a form, a mail address, or a calendar file (.ics) for a date to come. If you do not know where, tell the user that it is missing`);
      for (const l of m.links) if (/example\.(com|org|net)|\.example\b|\b0{6,}/.test(l.href)) warn('links', `"${l.text}" points to a placeholder: ${l.href}`);
      const { missing, outside } = await follow(dir); for (const l of missing) fail('links', `${l} does not exist`);
      for (const l of outside) warn('links', `${l} leads out of the page folder, so export.mjs will not copy it. Will it be there on the finished website?`);
      if (m.drawn) warn('drawn words', 'the headline is part of the picture, so nobody has measured it. Look at shots/wide.png and shots/phone.png: is every letter whole, clear and inside the screen, and does it say only what it should?');
      if (m.below) warn('below', 'there is content outside <main class="cp">, and this check does not measure it');
      await fonts(page);
    }
    for (const p of m.problems) fail(name, p);
    if (m.scroll > 1) fail(name, `the page scrolls sideways by ${m.scroll}px`);
    const [W, H] = size;
    for (const t of m.texts) { const out = t.rects.find((r) => r.x < -1 || r.x + r.w > W + 1 || (t.first && (r.y < -1 || r.y + r.h > H + 1))); if (out) fail(name, `"${t.text}" runs off the screen`); if (t.size < 15.5) fail(name, `"${t.text}" is ${t.size.toFixed(1)}px, the minimum is 16`); }
    for (let i = 0; i < m.texts.length; i++) for (let j = i + 1; j < m.texts.length; j++) { const p = m.texts[i], r = m.texts[j]; const same = p.role === 'cp-headline' && r.role === p.role; // Tight lines may touch; letters may not sit on letters.
      if (p.rects.some((s) => r.rects.some((t) => Math.min(s.x + s.w, t.x + t.w) - Math.max(s.x, t.x) > 2 && Math.min(s.y + s.h, t.y + t.h) - Math.max(s.y, t.y) > (same ? 0.4 * Math.min(s.h, t.h) : 2)))) fail(name, `"${p.text}" and "${r.text}" overlap`); }
    await page.addStyleTag({ content: 'body *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important}svg text,svg textPath{fill:transparent!important}::placeholder{color:transparent!important}' });
    const shot = async () => 'data:image/png;base64,' + (await page.screenshot({ fullPage: true })).toString('base64'), png = await shot();
    await page.addStyleTag({ content: 'html,body{background:#fff!important}body *{background:transparent!important}img,video,canvas{visibility:hidden!important}body *{color:#000!important;-webkit-text-fill-color:#000!important}svg text,svg textPath{fill:#000!important}' });
    const mask = await shot(), c = await page.evaluate(contrast, { png, mask, texts: m.texts, scale: 1 });
    // A picture placed after the stage lies in front of the words. How much of the letters does it hide?
    if (await page.locator('.cp-stage ~ picture img, .cp-stage ~ img').count()) {
      await page.addStyleTag({ content: '.cp-stage ~ picture img,.cp-stage ~ img{visibility:visible!important}' });
      const hidden = await page.evaluate(covered, { mask, front: await shot(), texts: m.texts.map((t) => (t.first ? t.rects : [])) });
      const worst = {}; m.texts.forEach((t, i) => { if (hidden[i] && hidden[i].top > (worst[t.text]?.top ?? -1)) worst[t.text] = hidden[i]; });
      for (const [text, h] of Object.entries(worst)) if (h.top > 0.12 || h.all > 0.2) fail(name, `the picture in front hides ${Math.round(h.all * 100)}% of ${h.single ? `a letter in "${text}"` : `"${text}"`}, and ${Math.round(h.top * 100)}% of its upper half. Letters are recognised by their tops, so move the object or the words`);
    }
    if (c.flat) fail(name, 'the picture is blank');
    // The words may touch the object, but not lie on it, unless that is the idea of the layout.
    if (note && note.layout !== 'face' && (name === 'wide' || name === 'phone')) { const object = await alone(b, site.url, name === 'wide' ? 'wide' : 'tall').catch(() => null); if (object) for (const t of await page.evaluate(runsInto, { mask, object, texts: m.texts.filter((t) => t.first && /headline|line|action/.test(t.role)) })) fail(name, `the object runs into "${t}". Move it until it only touches the letters: run fit.mjs again, or try --take`); }
    if (loose) { const s = await page.evaluate(() => { const r = document.querySelector('.cp-stage').getBoundingClientRect(); return { x: r.left, y: r.top, u: r.width / (innerWidth > innerHeight ? 1600 : 390) }; });
      for (const [x, y, r] of loose[size[0] > size[1] ? 'wide' : 'tall'] || []) { const X = s.x + x * s.u, Y = s.y + y * s.u, R = r * s.u * 0.9; for (const t of m.texts) if (t.first && t.rects.some((k) => Math.hypot(Math.max(k.x - X, 0, X - k.x - k.w), Math.max(k.y - Y, 0, Y - k.y - k.h)) < R)) fail(name, `a loose piece lies on "${t.text}". The words have moved since the picture was drawn: run render.mjs again`); } }
    // Headline, sentence, button: in this order, and near each other. The gallery is older than this rule.
    if (!inGallery && (name === 'wide' || name === 'phone')) { const of = (role) => m.texts.filter((t) => t.first && t.role === role).flatMap((t) => t.rects), head = of('cp-headline'), line = of('cp-line'), press = of('cp-action'), turn = (l) => (rtl ? l.map((r) => ({ ...r, x: -r.x - r.w })) : l), around = (l) => { const x = Math.min(...l.map((r) => r.x)), y = Math.min(...l.map((r) => r.y)); return { x, y, w: Math.max(...l.map((r) => r.x + r.w)) - x, h: Math.max(...l.map((r) => r.y + r.h)) - y }; };
      if (head.length && line.length && press.length) { const block = around(turn([...line, ...press])), title = turn(head), curved = await page.locator('.cp-headline svg').count(), slack = curved ? Math.max(...head.map((r) => r.h)) : 0;
        if (around(press).y < around(line).y) fail(name, 'the button comes before the sentence. People read the headline, then the sentence, then the button');
        if (!follows(title, block, 1e9, slack)) fail(name, 'the sentence and the button come before the headline, or beside its middle. Put them under its last line, or after its end');
        else if (!follows(title, block, name === 'wide' ? 130 : 72, slack)) fail(name, 'the sentence is far from the headline, so the words fall apart into two groups. Move it up to the last line of the headline'); } }
    if (name === 'wide' && !await page.locator('.cp-scene').count()) warn('one screen', 'the page ends after the first screen. Right for a hero, a teaser or a login; for a home page or landing page, read references/below-the-first-screen.md');
    if (name === 'wide' && m.actionLooks === 'text') warn('action', 'the action is plain text. Will a stranger see within five seconds that it can be pressed?');
    m.texts.forEach((t, i) => { const need = t.size >= 24 || (t.size >= 18.66 && t.bold) ? 3 : 4.5; if (c.ratios[i] === null) return warn(name, `"${t.text}" could not be measured. Look at it yourself`); if (c.ratios[i] < need) fail(name, `"${t.text}" has contrast ${(Math.floor(c.ratios[i] * 100) / 100).toFixed(2)}:1 at its worst, it needs ${need}:1`); });
    await page.close();
  }
  { // Keyboard focus, and the menu on a phone.
    const { page } = await open(b, `${site.url}/page/index.html`, SCREENS.wide);
    await page.focus('.cp-action').catch(() => {}); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
    if (!await page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return e.classList.contains('cp-action') && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2; })) fail('keyboard', 'the action does not show a focus ring, or cannot be reached with Tab');
    await page.addStyleTag({ content: 'html{font-size:200%}' }); const big = await page.evaluate(measure);
    for (const t of big.texts) if (t.rects.some((r) => r.x + r.w > SCREENS.wide[0] + 1 || (t.first && r.y + r.h > SCREENS.wide[1] + 1))) warn('text at 200%', `"${t.text}" runs off the screen`);
    await page.close();
    const p = (await open(b, `${site.url}/page/index.html`, SCREENS.phone)).page; const btn = p.locator('.cp-menu');
    if (await btn.count() && await btn.isVisible()) { await btn.click(); if (!await p.locator('.cp-nav a').first().isVisible()) fail('phone', 'the Menu button does not open the nav');
      const r = await p.evaluate(() => { const L = (s) => { const [r, g, b] = s.match(/[\d.]+/g).map(Number).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, a = L(getComputedStyle(document.querySelector('.cp-nav a')).color), g = L(getComputedStyle(document.querySelector('.cp-nav')).backgroundColor); return (Math.max(a, g) + 0.05) / (Math.min(a, g) + 0.05); });
      if (r < 3) fail('phone', `the open menu has contrast ${r.toFixed(2)}:1. Change --cp-ground, or the colour of the nav when it is open`); }
    await p.close();
  }
  for (const f of await files(path.join(dir, 'art'))) { const size = await kb(f), limit = /-tall/.test(f) ? 250 : 300; if (size > limit) fail('size', `${path.basename(f)} is ${size} KB, the limit is ${limit}`); }
  { // Every font that a page uses travels with its own licence.
    const { files: used } = await follow(dir), beside = (await files(path.join(dir, 'fonts'))).map((f) => path.basename(f).match(/^(.+)-LICEN[SC]E/i)?.[1]).filter(Boolean);
    for (const n of used) if (/\.(woff2?|ttf|otf)$/i.test(n) && !beside.some((id) => path.basename(n).startsWith(`${id}-`) || path.parse(n).name === id)) fail('fonts', `${n} has no licence beside it. font.mjs fetches both. For a font of your own, put its terms into fonts/${path.parse(n).name}-LICENSE.txt`); }
  { // Is this the drawing that scene.js describes, at full size?
    const { old, drafts } = await pictures(dir), are = (l) => `${l.join(', ')} ${l.length > 1 ? 'are' : 'is'}`;
    if (old.length) fail('picture', `${are(old)} older than scene.js, so the page does not show your last changes. Run render.mjs again`); else if (drafts.length) fail('picture', `${are(drafts)} still a half-size draft. Run render.mjs without --draft, and look at it once more`); }
  // The picture in numbers, against the gallery. These are questions, not faults: a night sky may be dark.
  const n = await pictureNumbers(b, site.url);
  if (!inGallery) {
    if (n.colour < 0.14) warn('picture', `dull: colour ${n.colour}, and 25 of the 27 gallery pages have more. A stronger ground or a purer object colour fixes this`);
    if (n.dark > 0.33 || (n.light < 0.4 && n.colour < 0.25)) warn('picture', `dark: lightness ${n.light}, and ${Math.round(n.dark * 100)}% of the screen is nearly black. Most gallery pages are light. Does this product live in the dark? If not, choose a lighter ground from the hand`);
    if (n.range !== undefined && n.range < 0.36) warn('picture', `the object is flat: its darkest and lightest parts are only ${n.range} apart. Raise the sun, lower the ground light, or give the material more shine`);
    const { page } = await open(b, `${site.url}/page/index.html`, SCREENS.wide);
    const look = await page.evaluate(() => { const hsl = (s) => { const [r, g, b] = s.match(/[\d.]+/g).map((v) => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; return { h: !d ? 0 : M === r ? (((g - b) / d + 6) % 6) * 60 : M === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60, s: d, l: (M + m) / 2 }; }, a = document.querySelector('.cp-action'), h = document.querySelector('.cp-headline'); return { ink: hsl(getComputedStyle(h).color), button: a && hsl(getComputedStyle(a).backgroundColor), family: getComputedStyle(h).fontFamily.split(',')[0].replace(/["']/g, '').trim() }; });
    // Size and empty space, against 27 finished pages. Only Bolong has a picture this small, and there it is a letter of a huge word.
    const m = await roomNumbers(b, site.url), isLetter = await page.locator('.cp-headline img').count();
    for (const [screen, r, small, short, hole] of [['wide', m.wide, 0.15, 0.78, 0.18], ['phone', m.phone, 0.13, 0.54, 0.18]]) {
      if (!isLetter && r.size < small && r.reach < short) fail(screen, `the object is small: it covers ${Math.round(r.size * 100)}% of the screen and reaches across ${Math.round(r.reach * 100)}% of it. Run fit.mjs, or --all to find a layout that lets it grow`);
      if (r.empty > hole) warn(screen, `a rectangle of ${Math.round(r.empty * 100)}% of the screen holds neither picture nor words, and nearly every gallery page leaves less. Is it calm on purpose, or left over? Move or enlarge the object`);
    }
    if (n.light < 0.4 && n.colour < 0.4 && look.ink.l > 0.8 && look.button && look.button.s > 0.3 && look.button.h > 20 && look.button.h < 58) warn('house look', 'dark ground, cream words and an amber button: that is what most agents make for any business. Change at least two of the three');
    if (WORN.includes(look.family)) warn('house look', `${look.family} is in the gallery or on every second generated page. Take a font from the hand: ${command('new', 'Business name')} --shape … --feel …`);
    await page.close();
    // Work that was skipped shows in the picture, so it is a fault.
    const html = await text(path.join(dir, 'index.html')), scene = await text(path.join(dir, 'scene.js')).catch(() => ''), plan = await text(path.join(dir, 'PLAN.md')).catch(() => '');
    if (/STARTER OBJECT/.test(scene)) fail('object', 'scene.js still says STARTER OBJECT. Draw the object this business needs, then describe it in that comment');
    if (/alt="(Say )?what the picture shows"/i.test(html)) fail('copy', 'the alt text is still the placeholder'); if (/>One<\/a><a[^>]*>Two</.test(html)) fail('copy', 'the nav still says One, Two, Three');
    { // Is this composition made for this object, or still for the placeholder?
      if (note?.start && placesIn(scene) === note.start.places && html.match(BLOCK)?.[2] === note.start.css) fail('layout', 'the words and the object are still where new.mjs put them for the placeholder. Run fit.mjs: it measures your object and composes the page around it');
      else if (note) { const now = await silhouette(b, site.url, 'wide').catch((e) => { fail('object', e.message); }); if (now && drift(signature(now), note.outline) > 0.05) fail('layout', 'the outline of the object has changed since the page was composed around it. Run fit.mjs again'); }
      if (note?.layout === 'letter') { const bad = await misread(b, site.url, note.font, letterOf(note.headline)).catch(() => null); if (bad) fail('letter', `${bad}. Take a word with a letter that fits, or another layout`); }
    }
    const rows = plan.split('\n').filter((l) => /^\|(?!\s*(Object|:?-))/.test(l) && l.split('|')[1]?.trim()).length, notes = (plan.split(/^## Rounds/m)[1] || '').split(/^## /m)[0], unseen = /^\W*not seen\b/im.test(notes), rounds = notes.split('\n').filter((l) => /^\s*(\d+[.)]|[-*]|#{3,})\s*\S/.test(l)).length;
    if (!plan) fail('plan', 'there is no PLAN.md'); else {
      if (rows < 5) fail('plan', `PLAN.md has ${rows} candidates, step 2 asks for five`); if (/Three things it could be mistaken for, and why/.test(plan)) fail('plan', 'the lookalikes are not filled in: what else could this object be?');
      if (!inGallery) { // What has just happened, or why nothing has.
        const moment = plan.match(/\*\*Moment\.?\*\*\.?([\s\S]*?)(?=\n\s*\n|\n\*\*|\n#|$)/)?.[1].trim() || '', still = /^still\b/i.test(moment), acts = /engine\/effects\.js/.test(scene), most = Math.max(0, ...Object.values(loose || {}).map((l) => l.length));
        if (moment.split(/\s+/).length < 5 || /…\s*$|^What has just happened, in one sentence/.test(moment)) fail('plan', 'the Moment is not filled in: what has just happened to the object, in one sentence? Or write "Still, because …"');
        else if (still && acts) fail('plan', 'the Moment says that the page is still, but scene.js draws effects. Change one of them');
        if (most > 8) warn('moment', `${most} loose pieces. Three to seven are a moment, more are confetti`); }
      if (unseen) warn('unseen', 'PLAN.md says that whoever made this page cannot open images, so nobody has looked at it yet. Give the user shots/all.png and shots/glance.png, and say so'); else if (rounds < 3) fail('plan', `PLAN.md has ${rounds} rounds, and the first render is never the best one. Look, name the ugliest part, fix it, render again; at least three times`); }
  }
} finally { await b.close(); site.close(); }

{ // Somebody else's report.json is not ours to replace.
  const f = path.join(dir, 'report.json'), there = await readFile(f, 'utf8').catch(() => null), ours = there === null || (() => { try { const r = JSON.parse(there); return Array.isArray(r.fails) && Array.isArray(r.warnings); } catch { return false; } })();
  if (ours) await writeFile(f, JSON.stringify({ passed: !fails.length, fails, warnings: warns }, null, 2)); else console.log('! report.json here belongs to something else, so it was left alone'); }
for (const f of fails) console.log(`x ${f.screen.padEnd(13)} ${f.msg}`); for (const w of warns) console.log(`! ${w.screen.padEnd(13)} ${w.msg}`);
console.log(fails.length ? `\n${fails.length} to fix` : '\nNothing is broken. Now open shots/wide.png and shots/phone.png and judge the picture.');
process.exit(fails.length ? 1 : 0);
