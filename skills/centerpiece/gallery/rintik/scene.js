// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { random, linear, radial } from '/engine/canvas.js';

const LAMPS = ['255,170,70', '255,120,50', '255,70,60', '90,200,210', '255,215,150', '120,150,255', '255,190,90'];
/** The street, sharp. It is drawn blurred behind the glass and upside down inside every drop. */
function street(w, h, k, rnd) {
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = cv.getContext('2d');
  c.fillStyle = linear(c, 0, 0, 0, h, [[0, '#16304f'], [0.42, '#2f5573'], [0.62, '#6a5a72'], [0.78, '#5a3440'], [1, '#0d1524']]); c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 160; i++) { const x = rnd() * w, y = h * (0.6 + (rnd() + rnd() - 1) * 0.34), r = (14 + rnd() * 46 * (rnd() > 0.6 ? 1 : 0.5)) * k, l = LAMPS[Math.floor(rnd() * LAMPS.length)], a = 0.16 + rnd() * 0.42;
    c.fillStyle = radial(c, x, y, r, [[0, `rgba(${l},${a * 0.75})`], [0.86, `rgba(${l},${a})`], [1, `rgba(${l},0)`]]); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  return cv;
}
function drop(c, view, x, y, r, seed) {
  const h = r * (1.06 + r * 0.006), W = view.width, H = view.height;
  const outline = () => { c.beginPath(); for (let i = 0; i <= 26; i++) { const a = (i / 26) * 6.2832, q = 1 + 0.055 * Math.sin(a * 2 + seed) + 0.04 * Math.sin(a * 3 + seed * 2); c.lineTo(x + Math.cos(a) * r * q, y + Math.sin(a) * h * q * (Math.sin(a) > 0 ? 1.04 : 0.98)); } c.closePath(); };
  c.save(); c.shadowColor = 'rgba(4,8,18,.55)'; c.shadowBlur = r; c.shadowOffsetY = r * 0.5; outline(); c.fillStyle = '#22384f'; c.fill(); c.restore();
  c.save(); outline(); c.clip(); const k = r > 7 ? 9 : 15, sw = Math.min(W, r * 2 * k), sh = Math.min(H * 0.95, h * 1.6 * k);
  c.save(); c.translate(x, y); c.scale(-1, -1); c.drawImage(view, Math.max(0, Math.min(W - sw, x - sw / 2)), Math.max(0, Math.min(H - sh, H * 0.56 - sh / 2)), sw, sh, -r * 1.12, -h * 1.12, r * 2.24, h * 2.24); c.restore();
  c.fillStyle = linear(c, 0, y - h, 0, y + h, [[0, 'rgba(4,10,24,.62)'], [0.45, 'rgba(4,10,24,.05)'], [1, 'rgba(225,240,255,.34)']]); c.fillRect(x - r * 1.3, y - h * 1.3, r * 2.6, h * 2.6);
  c.fillStyle = radial(c, x, y, r * 1.16, [[0, 'rgba(4,8,20,0)'], [1, 'rgba(4,8,20,.55)']], r * 0.55); c.fillRect(x - r * 1.3, y - h * 1.3, r * 2.6, h * 2.6); c.restore();
  if (r > 2.6) { c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.ellipse(x - r * 0.34, y - h * 0.42, r * 0.17, r * 0.1, -0.6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(x + r * 0.2, y + h * 0.62, r * 0.36, r * 0.1, -0.2, 0, 7); c.fill(); }
}

export const layers = {
  art: { quality: 0.68, scale: 1.4,
    // quiet: boxes [x0, y0, x1, y1] where only the finest mist may fall.
    views: { wide: { k: 1, quiet: [[-300, 540, 830, 810], [810, 690, 1900, 835], [-300, -200, 1900, 112]] }, tall: { k: 0.72, quiet: [[-200, 552, 640, 1000], [-200, -100, 640, 84]] } },
    draw(stage, { k, quiet }) {
      const rnd = random(23), [W, H] = stage.bleed, [ox, oy] = stage.origin, view = street(W, H, k, rnd);
      stage.draw((c) => {
        c.translate(-ox, -oy); c.filter = `blur(${26 * k}px)`; c.drawImage(view, -60, -60, W + 120, H + 120); c.filter = 'none';
        c.fillStyle = 'rgba(150,180,205,.10)'; c.fillRect(0, 0, W, H); c.fillStyle = linear(c, 0, oy + stage.safe[1] * 0.42, 0, oy + stage.safe[1] * 0.92, [[0, 'rgba(8,14,28,0)'], [1, 'rgba(8,14,28,.74)']]); c.fillRect(0, 0, W, H); c.fillStyle = linear(c, 0, oy, 0, oy + 150, [[0, 'rgba(8,14,28,.42)'], [1, 'rgba(8,14,28,0)']]); c.fillRect(0, 0, W, oy + 150);
        const drops = [], clear = (x, y, r) => !drops.some((d) => Math.abs(d[0] - x) < d[2] + r + 3 && Math.hypot(d[0] - x, d[1] - y) < (d[2] + r) * 1.12);
        const calm = (x, y) => quiet.some(([a, b, e, f]) => x - ox > a - 14 && x - ox < e + 14 && y - oy > b - 14 && y - oy < f + 14), area = (W * H) / (1600 * 900) / (k * k);
        for (const [n, a, z] of [[46, 22, 46], [150, 11, 24], [650, 4, 11], [3600, 0.9, 3.4]]) for (let i = 0; i < n * area; i++) { const r = (a + rnd() * rnd() * (z - a)) * k, x = rnd() * W, y = rnd() * H; if (calm(x, y)) continue; if (clear(x, y, r)) drops.push([x, y, r]); }
        drops.sort((a, b) => a[2] - b[2]).forEach(([x, y, r]) => drop(c, view, x, y, r, rnd() * 9));
      });
    },
  },
  kit: { size: [256, 256], draw(stage) { const rnd = random(23), view = street(1600, 900, 1, rnd); stage.draw((c) => drop(c, view, 128, 120, 74, 2)); } },
};
