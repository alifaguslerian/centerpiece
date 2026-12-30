#!/usr/bin/env node
// For people changing this skill: draw every recipe in references/drawing-*.md, straight from the text, into one sheet per file.
//   node tools/recipes.mjs            write the sheets again
//   node tools/recipes.mjs --check    only see whether every recipe still draws
// A recipe that does not compile stops here, so the documentation cannot drift away from the engine.
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { serve, browser, ROOT } from '../skills/centerpiece/scripts/lib.mjs';

const LOOKS = [['glaze(hex(0x2c6e8f))', 'glaze(hex(0x2c6e8f))'], ['pastry(hex(0xd98f45),p)', 'icing(hex(0xf2a0b5))'], ['glaze(hex(0xc4231b))', 'matte(hex(0x4a7a2c))'], ['fruit(hex(0xe57a1f),p)', 'fruit(hex(0xe57a1f),p)'], ['fruit(hex(0xe88fb4),p)', 'fruit(hex(0xf0c040),p)'], ['fruit(hex(0xd42a2a),p)', 'icing(hex(0xf6d780))'], ['clay(hex(0xb8683c),p)', 'glaze(hex(0xe9dcc0))'], ['ice(hex(0x8cc4d6),p)', 'ice(hex(0x8cc4d6),p)'], ['cloth(hex(0xf2ece0),p)', 'cloth(hex(0xf2ece0),p)']];
const KINDS = {
  solid: (code, i) => `size:[256,256],draw:(stage)=>stage.solid({shape:${JSON.stringify(code)},material:${JSON.stringify(`Mat material(float id,vec3 p,vec3 n){if(id<1.5)return ${LOOKS[i][0]};return ${LOOKS[i][1]};}`)},at:[128,130],unit:82,eye:[0.1,0.75,1],step:0.6,sky:[0.75,0.78,0.86]})`,
  surface: (code) => `size:[256,256],draw:(stage)=>stage.shader(${/\bplace\(/.test(code) ? 'FINE_METAL+' : ''}${JSON.stringify(code)})`,
  strands: (code) => `size:[256,256],draw:(stage)=>{${code}}`,
  effects: (code) => `size:[256,256],draw:(stage)=>{${code}}`,
  lettering: (code) => `size:[256,256],draw:(stage)=>{${code}}`,
};
const b = await browser();
try {
  for (const [kind, wrap] of Object.entries(KINDS)) {
    const text = await readFile(path.join(ROOT, `references/drawing-${kind}.md`), 'utf8'), recipes = text.split(/^## Recipes$/m)[1].split(/^## /m)[0];
    const blocks = [...recipes.matchAll(/\*\*(.+?)\*\*[\s\S]*?```(?:glsl|js)\n([\s\S]*?)```/g)].map((m) => ({ name: m[1], code: m[2] }));
    const dir = await mkdtemp(path.join(os.tmpdir(), 'recipes-'));
    await writeFile(path.join(dir, 'scene.js'), `import { random, noise, fbm, through, seeds, shuffle, linear, radial, glow } from '/engine/canvas.js';\nimport { FINE_METAL } from '/engine/finemetal.js';\nimport { around, box, cut, disc, gear, oval, poly, ring, row, star, wedge } from '/engine/shapes.js';\nimport * as fx from '/engine/effects.js';\nexport const layers = {${blocks.map((x, i) => `r${i}:{${wrap(x.code, i)}}`).join(',\n')}};`);
    const s = await serve(dir), pictures = [];
    for (let i = 0; i < blocks.length; i++) {
      const page = await b.newPage(); await page.goto(`${s.url}/engine/stage.html?scene=/page/scene.js&layer=r${i}&view=&draft=0.75`); await page.waitForFunction(() => window.result, null, { timeout: 300000 });
      const r = await page.evaluate(() => window.result); await page.close(); if (r.error) throw new Error(`${kind}, "${blocks[i].name}":\n${r.error}`); pictures.push(r.data); console.log(`${kind.padEnd(8)} ${blocks[i].name}  ${r.ms} ms`);
    }
    const page = await b.newPage(), sheet = await page.evaluate(async (list) => { const n = { 5: 5, 6: 3, 9: 3, 17: 6, 18: 6 }[list.length] || 4, c = Object.assign(document.createElement('canvas'), { width: n * 384, height: Math.ceil(list.length / n) * 384 }), x = c.getContext('2d'); x.fillStyle = '#ece7de'; x.fillRect(0, 0, c.width, c.height); for (let i = 0; i < list.length; i++) { const m = new Image(); m.src = list[i]; await m.decode(); x.drawImage(m, (i % n) * 384, Math.floor(i / n) * 384); } return c.toDataURL('image/webp', 0.85); }, pictures);
    await page.close(); if (!process.argv.includes('--check')) await writeFile(path.join(ROOT, `references/recipes-${kind}.webp`), Buffer.from(sheet.split(',')[1], 'base64')); s.close(); await rm(dir, { recursive: true, force: true });
  }
} finally { await b.close(); }
