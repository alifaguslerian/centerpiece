// Numbers about a picture that a person would notice: is it dark, is it dull, does the object catch any light?
import { open, SCREENS } from './lib.mjs';

/** Runs in the page. Everything is 0 to 1. */
export const numbers = async ({ picture, kit }) => {
  const read = async (src, w, h) => { const i = new Image(); i.src = src; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0, w, h); return c.getImageData(0, 0, w, h).data; };
  const L = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255, two = (v) => Math.round(v * 100) / 100, out = {};
  { const d = await read(picture, 320, 180); let light = 0, dark = 0, colour = 0; const n = d.length / 4; for (let i = 0; i < d.length; i += 4) { const l = L(d, i); light += l; dark += l < 0.16; colour += (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255; } Object.assign(out, { light: two(light / n), dark: two(dark / n), colour: two(colour / n) }); }
  if (kit) { const d = await read(kit, 200, 200), all = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 240) all.push(L(d, i)); all.sort((a, b) => a - b); const at = (q) => all[Math.floor((all.length - 1) * q)] ?? 0; if (all.length > 400) Object.assign(out, { range: two(at(0.98) - at(0.04)), top: two(at(0.98)) }); }
  return out;
};

export async function pictureNumbers(b, url) {
  const { page } = await open(b, `${url}/page/index.html`, SCREENS.wide);
  await page.addStyleTag({ content: '.cp-top,.cp-line,.cp-action{visibility:hidden!important}.cp *{color:transparent!important}.cp svg text,.cp svg textPath{fill:transparent!important}' });
  const picture = 'data:image/png;base64,' + (await page.screenshot()).toString('base64');
  const kit = await page.evaluate(() => fetch('/page/art/kit.webp').then((r) => (r.ok ? r.blob() : null)).then((f) => f && new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(f); })).catch(() => null));
  const n = await page.evaluate(numbers, { picture, kit }); await page.close(); return n;
}
