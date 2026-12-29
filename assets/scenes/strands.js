import { backdrop, contact, random, radial } from '/engine/canvas.js';

// STARTER OBJECT: a ball of wool. It shows how things made of many threads are built: every thread is drawn dark, then coloured
// by how much it faces the light, then given a thin highlight. Replace the body of object() with your object.
const HUE = 6, SAT = 80;
export const object = (stage, [x, y, r]) => stage.draw((c) => {
  const rnd = random(7), L = norm([-0.55, -0.7, 0.62]);          // the light: left, up, towards you
  c.translate(x, y); c.lineCap = 'round';
  c.fillStyle = `hsl(${HUE},${SAT}%,20%)`; c.beginPath(); c.arc(0, 0, r * 0.95, 0, 7); c.fill();
  const width = r * 0.052;
  for (let b = 0; b < 30; b++) {                                   // bundles wound at different angles, the last ones on top
    const last = b > 21, axis = norm([rnd() - 0.5, rnd() - 0.5, (rnd() - 0.5) * 0.9]), u = norm(cross(axis, [0.3, 0.9, 0.2])), v = cross(axis, u), mid = (rnd() - 0.5) * (last ? 0.7 : 1.2), n = last ? 9 : 12;
    for (let i = 0; i < n; i++) {
      const h = mid + (i - n / 2) * 0.047; if (Math.abs(h) > 0.93) continue;
      const q = Math.sqrt(1 - h * h), R = r * (0.94 + 0.05 * (b / 30)), tone = (rnd() - 0.5) * 7, points = [];
      for (let k = 0; k <= 72; k++) { const a = (k / 72) * Math.PI * 2, s = Math.cos(a) * q, t = Math.sin(a) * q; points.push([0, 1, 2].map((j) => axis[j] * h + u[j] * s + v[j] * t)); }
      const line = (w, color, dx = 0, dy = 0) => { for (let k = 0; k < 72; k++) { const p = points[k], e = points[k + 1]; if (p[2] < 0.02 || e[2] < 0.02) continue; const lit = Math.max(0, p[0] * L[0] + p[1] * L[1] + p[2] * L[2]); c.strokeStyle = color(lit, k); c.lineWidth = w; c.beginPath(); c.moveTo(p[0] * R + dx, p[1] * R + dy); c.lineTo(e[0] * R + dx, e[1] * R + dy); c.stroke(); } };
      line(width * 1.28, (l) => `hsla(${HUE - 8},${SAT}%,${10 + l * 20}%,.7)`, width * 0.10, width * 0.16);
      line(width, (l) => `hsl(${HUE + l * 7},${SAT + l * 8}%,${27 + l * 42 + tone}%)`);
      line(width * 0.34, (l, k) => `hsla(${HUE + 14},${SAT + 8}%,${52 + l * 38}%,${0.2 + 0.65 * l * (k % 2)})`, -width * 0.16, -width * 0.2);   // the twist catches light in dashes
    }
  }
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = radial(c, 0, 0, r * 1.02, [[0, 'rgba(0,0,0,0)'], [0.72, 'rgba(40,0,10,0)'], [1, 'rgba(40,0,10,.45)']], 0, -r * 0.2, -r * 0.24);
  c.beginPath(); c.arc(0, 0, r * 1.02, 0, 7); c.fill();
});
const norm = (a) => { const l = Math.hypot(...a); return a.map((k) => k / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const layers = {
  art: {
    quality: 0.88, // smooth grounds show steps below this
    views: /*VIEWS*/,
    draw(stage, { object: o, onLetters }) {
      backdrop(stage, /*GROUND*/);
      if (!o) return;
      // The shadow on the floor. An object that stands on the headline has no floor.
      if (!onLetters) contact(stage, o, { color: '/*SHADE*/', y: 0.97, width: 0.8 });
      const ball = stage.blank(); object(ball, o); stage.put(ball);   // its own stage, so the dark rim stays on the object
    },
  },
  kit: { size: [256, 256], draw: (stage) => object(stage, [128, 128, 118]) },
};
