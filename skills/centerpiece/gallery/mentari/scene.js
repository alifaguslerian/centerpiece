// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { random, seeds, shuffle, radial } from '/engine/canvas.js';

const D = 262; // radius of the seed head
function petal(c, rnd, a, L, W, front) {
  c.save(); c.rotate(a); c.shadowColor = 'rgba(110,40,0,.42)'; c.shadowBlur = 14; c.shadowOffsetY = 5;
  const b = (rnd() - 0.5) * 26, y = -D * 0.86, tip = y - L, hue = front ? 0 : -6;
  const outline = () => { c.beginPath(); c.moveTo(-W * 0.3, -D * 0.8); c.bezierCurveTo(-W * 0.72, y - L * 0.38, -W * 0.52 + b * 0.6, y - L * 0.8, b, tip); c.bezierCurveTo(W * 0.52 + b * 0.6, y - L * 0.8, W * 0.72, y - L * 0.38, W * 0.3, -D * 0.8); c.closePath(); };
  outline(); let g = c.createLinearGradient(0, -D * 0.8, 0, tip);
  [[0, 26, 96, front ? 44 : 36], [0.28, 38, 100, front ? 51 : 44], [0.75, 46, 100, front ? 57 : 49], [1, 50, 100, front ? 66 : 55]].forEach(([o, h, s, l]) => g.addColorStop(o, `hsl(${h + hue} ${s}% ${l}%)`));
  c.fillStyle = g; c.fill(); c.shadowColor = 'transparent'; outline(); c.clip();
  g = c.createLinearGradient(-W * 0.5, 0, W * 0.5, 0); g.addColorStop(0, 'rgba(255,250,190,.34)'); g.addColorStop(0.48, 'rgba(255,255,255,0)'); g.addColorStop(0.52, 'rgba(170,70,0,.2)'); g.addColorStop(1, 'rgba(150,60,0,.26)');
  c.fillStyle = g; c.fillRect(-W, tip - 10, W * 2, L + D);
  for (let i = -6; i <= 6; i++) { c.strokeStyle = i % 2 ? 'rgba(176,82,0,.2)' : 'rgba(255,246,180,.24)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(i * W * 0.045, -D * 0.8); c.quadraticCurveTo(i * W * 0.11, y - L * 0.45, b + i * W * 0.02, tip + 6); c.stroke(); }
  c.restore();
}
function sunflower(c, x, y, k) {
  const rnd = random(12); c.translate(x, y); c.scale(k, k);
  for (const [n, L, W, o, front] of [[36, 196, 84, 0, 0], [34, 186, 80, 0.09, 1], [30, 158, 74, 0.02, 1]])
    for (const i of shuffle([...Array(n).keys()], rnd)) petal(c, rnd, (i / n) * 6.2832 + o + (rnd() - 0.5) * 0.07, L * (0.9 + rnd() * 0.2), W * (0.9 + rnd() * 0.2), front);
  const disc = (style) => { c.fillStyle = style; c.beginPath(); c.arc(0, 0, D * 1.02, 0, 7); c.fill(); };
  disc(radial(c, 0, 0, D * 1.02, [[0, '#5d6a1e'], [0.3, '#5a3a12'], [0.62, '#2e1507'], [0.9, '#6e3508'], [1, 'rgba(120,60,8,0)']], 20));
  seeds(1500, D * 0.985, (sx, sy, q, i, a) => {
    const s = 3.3 + q * 5.4; let h, sat, l; if (q < 0.34) { h = 66; sat = 52; l = 30 + rnd() * 12 + q * 20; } else if (q < 0.8) { h = 22; sat = 52; l = 9 + rnd() * 9 + (q - 0.34) * 8; } else { h = 33 + rnd() * 8; sat = 92; l = 34 + rnd() * 22; }
    c.save(); c.translate(sx, sy); c.rotate(a + Math.PI / 2); c.fillStyle = 'rgba(18,6,0,.6)'; c.beginPath(); c.ellipse(0.8, 1.6, s * 0.62, s * 0.98, 0, 0, 7); c.fill();
    c.fillStyle = radial(c, 0, 0, s, [[0, `hsl(${h} ${sat}% ${l + 24}%)`], [0.5, `hsl(${h} ${sat}% ${l}%)`], [1, `hsl(${h} ${sat}% ${l * 0.5}%)`]], 0.4, -s * 0.2, -s * 0.4); c.beginPath(); c.ellipse(0, 0, s * 0.55, s * 0.92, 0, 0, 7); c.fill(); c.restore();
  });
  disc(radial(c, 0, 0, D, [[0, 'rgba(255,225,150,.2)'], [1, 'rgba(30,8,0,.28)']], 10, -70, -120));
}

export const layers = {
  art: {
    views: { wide: { at: [800, 880], size: 1 }, tall: { at: [195, 822], size: 0.45 } },
    draw(stage, { at, size }) {
      const reach = Math.hypot(...stage.bleed) * 0.62, rim = (458 * size) / reach; // the light ends where the lettering starts
      stage.fill(radial(stage.ctx, ...at, reach, [[0, '#c9f5da'], [rim, '#6fd6bb'], [rim * 1.13, '#0a6c6b'], [1, '#03454b']]));
      stage.draw((c) => sunflower(c, ...at, size));
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.draw((c) => sunflower(c, 128, 128, 0.27)) },
};
