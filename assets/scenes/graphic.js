import { backdrop, linear } from '/engine/canvas.js';

// STARTER OBJECT: a hot-air balloon cut from paper. It shows how crisp, flat things get depth: every piece is its own sheet
// with its own shadow and one lit edge. Replace the pieces inside object() with your object.
const COLORS = ['#e8432f', '#ffc83a', '#fff4df', '#1f7a8c', '#ffc83a', '#e8432f'];
const object = (stage, [x, y, r]) => {
  const sheet = (color, path, { dx = r * 0.012, dy = r * 0.022, blur = r * 0.02 } = {}) => {     // one piece of paper
    const s = stage.blank();
    s.draw((c) => { c.translate(x, y); c.scale(r, r); const p = new Path2D(path); c.fillStyle = color; c.fill(p); c.clip(p);
      c.lineWidth = 0.016; c.strokeStyle = 'rgba(255,255,255,.55)'; c.translate(0.006, 0.008); c.stroke(p); });
    stage.shadow(s, { dx, dy, blur, color: 'rgba(40,16,20,.38)' }).put(s);
  };
  sheet('#8a4a22', 'M-.17 .74L.17 .74L.13 .98Q0 1.01-.13 .98Z');
  for (const k of [-1, 1]) sheet('#5b2c14', `M${k * 0.145} .75L${k * 0.20} .42L${k * 0.215} .42L${k * 0.165} .75Z`, { dx: 0, dy: r * 0.008, blur: r * 0.006 });
  // Gores: outside first, so the middle ones lie on top.
  const edge = [-0.74, -0.52, -0.24, 0.04, 0.32, 0.56, 0.74];
  for (const i of [0, 5, 1, 4, 2, 3]) { const a = edge[i], b = edge[i + 1], lit = Math.round(12 - i * 6);
    sheet(shade(COLORS[i], lit), `M0 -1C${a * 1.02} -1 ${a * 1.45} -.22 ${a * 0.32} .46L${b * 0.32} .46C${b * 1.45} -.22 ${b * 1.02} -1 0 -1Z`); }
  sheet('#7c1a22', 'M-.25 .42Q0 .50 .25 .42L.22 .52Q0 .59-.22 .52Z');
  sheet('#ffffff', 'M-.07 -.985Q0 -1.03 .07 -.985L.05 -.93Q0 -.95-.05 -.93Z', { dy: r * 0.01 });
};
const shade = (hex, by) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) + by)).toString(16).padStart(2, '0')).join('');

export const layers = {
  art: {
    quality: 0.88, // smooth grounds show steps below this
    views: /*VIEWS*/,
    draw(stage, { object: o }) {
      backdrop(stage, /*GROUND*/);
      if (o) object(stage, o);
    },
  },
  kit: { size: [256, 256], draw: (stage) => object(stage, [128, 128, 118]) },
  /*LETTER*/
};
