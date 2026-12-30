// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

import { random, noise, fbm, linear } from '/engine/canvas.js';

const aurora = /* glsl */ `
vec4 paint(vec2 at){
  vec2 u=at/u_page;vec3 c=mix(hex(0x0a1a48),hex(0x1f4687),smoothstep(0.,.75,u.y));
  vec2 g=at/11.;float s=hash2(floor(g)+2.);if(s>.982)c+=smoothstep(.15,.03,length(fract(g)-.5-.4*(hash22(floor(g))-.5)))*(.25+.75*hash2(floor(g)+8.));
  for(int i=0;i<3;i++){float f=float(i),x=at.x/u_k+f*97.;
    float y=u_top+u_k*(f*74.+46.*sin(x/210.+f*1.7)+90.*(fbm2(vec2(x/190.,f*5.))-.5)),up=(y-at.y)/u_k;
    float ray=(.45+.9*noise1(x/9.+f*30.)*noise1(x/31.+f*9.))*(.5+fbm2(vec2(x/60.,f)));
    vec3 k=i==0?hex(0x9df5bd):i==1?hex(0x41d9a0):hex(0x35a9c9);c+=k*smoothstep(-26.,14.,up)*exp(-max(up,0.)/(150.*ray+30.))*(.60-.1*f)*(1.-.80*smoothstep(1.25,.35,length((at-u_quiet.xy)/u_quiet.zw)))*(1.-.86*smoothstep(230.*u_k,60.*u_k,at.y));}
  return vec4(c,1.);}`;
/** A rectangle whose edge has been torn along a row of holes. */
function perforated(c, x, y, w, h, pitch, r) {
  c.beginPath(); c.moveTo(x, y); const side = (len, dx, dy) => { const n = Math.round(len / pitch), p = len / n; for (let i = 0; i < n; i++) { const a = Math.atan2(dy, dx), mx = x + dx * p * (i + 0.5), my = y + dy * p * (i + 0.5); c.lineTo(mx - dx * r, my - dy * r); c.arc(mx, my, r, a + Math.PI, a, true); } x += dx * len; y += dy * len; c.lineTo(x, y); };
  side(w, 1, 0); side(h, 0, 1); side(w, -1, 0); side(h, 0, -1); c.closePath();
}
function house(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k); const shape = (color, pts) => { c.fillStyle = color; c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.fill(); };
  shape('#d5372b', [[0, 0], [0, -24], [20, -42], [40, -24], [40, 0]]); shape('#a32519', [[40, 0], [40, -24], [24, -42], [60, -42], [78, -24], [78, 0]]); shape('#7d1b12', [[50, -44], [50, -56], [57, -56], [57, -44]]);
  shape('#f4f9fc', [[20, -46], [60, -46], [83, -22], [44, -22], [22, -43]]); shape('#ffffff', [[-5, -21], [20, -46], [24, -46], [45, -23], [41, -20], [21, -40], [-1, -19]]);
  c.shadowColor = '#ffc24d'; c.shadowBlur = 16; for (const [a, b, w, h] of [[8, -18, 9, 9], [24, -18, 9, 9], [52, -16, 9, 8]]) { c.fillStyle = '#ffc94d'; c.fillRect(a, b, w, h); } c.restore();
}
function tree(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); const tri = (color, pts) => { c.fillStyle = color; c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.fill(); }; tri('#12304f', [[-2, 3], [2, 3], [2, -4], [-2, -4]]); tri('#1c4470', [[0, -34], [9, -16], [4, -16], [12, -3], [-12, -3], [-4, -16], [-9, -16]]); tri('#fff', [[0, -34], [4, -25], [-1, -27], [-4, -23]]); c.restore(); }
function land(c, stage, v) {
  const [ox, oy] = stage.origin, [W, B] = stage.bleed, ridge = (y, amp, wave, seed, color) => { const n = noise(seed); c.fillStyle = color; c.beginPath(); c.moveTo(-ox, B); for (let x = -ox; x <= W - ox; x += 3) c.lineTo(x, y - Math.abs(fbm(n, x / wave + 40, 4)) * amp * 2); c.lineTo(W - ox, B); c.fill(); };
  ridge(v.ground - 30 * v.k, 150 * v.k, 150 * v.k, 17, '#39649f'); ridge(v.ground, 96 * v.k, 190 * v.k, 23, '#cfe2f0');
  c.fillStyle = linear(c, 0, v.ground - 30 * v.k, 0, stage.safe[1], [[0, '#e6f1f8'], [1, '#b7d1e5']]); c.beginPath(); c.moveTo(-ox, v.ground + 6 * v.k); c.bezierCurveTo(stage.safe[0] * 0.3, v.ground - 40 * v.k, stage.safe[0] * 0.6, v.ground + 40 * v.k, W - ox, v.ground - 24 * v.k); c.lineTo(W - ox, B); c.lineTo(-ox, B); c.fill();
  v.trees.forEach(([x, y, k]) => tree(c, x, y, k)); house(c, ...v.house);
}

export const layers = {
  art: { quality: 0.74,
    views: {
      wide: { k: 1.5, top: 150, quiet: [420, 310, 620, 260], ground: 640, margin: 36, inset: 22, pitch: 30, hole: 9.5, house: [1120, 668, 2.7], trees: [[1010, 690, 2.2], [1068, 668, 1.5], [1392, 666, 1.8], [1456, 676, 2.4]], mark: [1440, 772, 74] },
      tall: { k: 0.9, top: 280, quiet: [195, 170, 330, 150], ground: 590, margin: 17, inset: 9, pitch: 18, hole: 5.6, house: [196, 612, 1.75], trees: [[84, 618, 1.5], [118, 606, 1], [346, 616, 1.4]], mark: [318, 770, 46] },
    },
    async draw(stage, v) {
      await stage.font('courier-prime', 'courier-prime-latin-700-normal.woff2');
      const [w, h] = stage.safe, [ox, oy] = stage.origin, [W, B] = stage.bleed;
      stage.shader(aurora, { k: v.k, top: v.top, quiet: v.quiet, page: stage.safe }, { aa: 1 });
      stage.draw((c) => {
        land(c, stage, v);
        // Lift the picture off, lay the table and the paper down, then print the picture back on the paper.
        const print = document.createElement('canvas'); print.width = stage.canvas.width; print.height = stage.canvas.height; print.getContext('2d').drawImage(stage.canvas, 0, 0);
        c.fillStyle = '#bcd0df'; c.fillRect(-ox, -oy, W, B);
        c.save(); c.shadowColor = 'rgba(24,48,92,.45)'; c.shadowBlur = v.inset * stage.scale; c.shadowOffsetY = v.inset * 0.3 * stage.scale; perforated(c, v.inset, v.inset, w - 2 * v.inset, h - 2 * v.inset, v.pitch, v.hole); c.fillStyle = '#fbf8ee'; c.fill(); c.restore();
        const a = v.inset + v.margin; c.save(); c.beginPath(); c.rect(a, a, w - 2 * a, h - 2 * a); c.clip(); c.drawImage(print, -ox, -oy, W, B); c.restore();
        // postmark
        const [x, y, r] = v.mark; c.save(); c.translate(x, y); c.rotate(-0.2); c.globalAlpha = 0.86; c.strokeStyle = c.fillStyle = '#142c60'; c.lineWidth = r * 0.034; for (const q of [1, 0.63]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.stroke(); }
        c.textAlign = 'center'; c.font = `700 ${r * 0.34}px courier-prime`; c.fillText('28 DES', 0, r * 0.04); c.font = `700 ${r * 0.24}px courier-prime`; c.fillText('2026', 0, r * 0.32); [...'YOGYAKARTA'].forEach((ch, i, s) => { c.save(); c.rotate((i - (s.length - 1) / 2) * 0.235); c.fillText(ch, 0, -r * 0.74); c.restore(); }); c.restore();
      });
    },
  },
  kit: { size: [256, 256], draw(stage) {
    stage.shader(aurora, { k: 0.62, top: 70, quiet: [-900, 0, 1, 1], page: [256, 256] });
    stage.draw((c) => { land(c, stage, { k: 0.5, ground: 178, trees: [[70, 200, 1.1], [94, 192, 0.8]], house: [128, 196, 1.1] }); c.globalCompositeOperation = 'destination-in'; c.fillRect(38, 26, 180, 204); c.globalCompositeOperation = 'destination-over'; perforated(c, 24, 12, 208, 232, 16, 4.6); c.fillStyle = '#fbf8ee'; c.fill(); });
  } },
};
