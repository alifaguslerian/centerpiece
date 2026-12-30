// From the gallery, and older than your page. Learn from it how the parts are built. Your own scene.js keeps the frame that new.mjs gave it, with
// `export const object = (stage, [x, y, r]) => …`, because fit.mjs measures that.

const wall = /* glsl */ `
float height(vec2 v){return fbm2(v*1.3)*1.1+.40*fbm2(v*5.)-.5*smoothstep(.56,.62,fbm2(v*.7+9.));}
vec3 lit(vec3 n,vec2 at,vec4 lamp,vec3 c){vec3 d=vec3(lamp.xy-at,90.);float r=length(d);return c*max(dot(n,d/r),0.)*lamp.w/(1.+pow(r/lamp.z,2.2));}
vec4 paint(vec2 at){
  vec2 q=at*.011;const float e=.012;float h=height(q);vec3 n=normalize(vec3((h-height(q+vec2(e,0)))/e*.24,(h-height(q+vec2(0,e)))/e*.24,1.));
  vec3 a=mix(hex(0x6b5a68),hex(0x9a8590),fbm2(q*2.+3.))*(.85+.3*fbm2(q*6.)),pink=vec3(1.,.10,.36),cyan=vec3(.08,.72,1.),amber=vec3(1.,.42,.08);
  vec3 l=vec3(.018,.014,.030)+lit(n,at,u_p1,pink)+lit(n,at,u_p2,pink)+lit(n,at,u_c1,cyan)+lit(n,at,u_c2,cyan)+lit(n,at,u_a1,amber);
  return vec4(a*l,1.);}`;
/** One neon tube. `trace` adds the path or draws the text; kind says how. */
function tube(c, color, core, w, trace) {
  const pass = (width, style, blur, alpha, dx = 0, dy = 0) => { c.save(); c.translate(dx, dy); c.globalAlpha = alpha; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = style; if (blur) c.filter = `blur(${blur}px)`; trace(c); c.restore(); };
  pass(w * 1.1, '#05020a', 5, 0.75, 9, 13); c.globalCompositeOperation = 'lighter'; pass(w * 2.5, color, 40, 0.55); pass(w * 1.7, color, 16, 0.7); pass(w * 1.2, color, 6, 0.9); c.globalCompositeOperation = 'source-over';
  pass(w, color, 0, 1); pass(w * 0.54, core, 1.4, 1); pass(w * 0.3, '#fff', 0, 0.95);
}
const sign = (text, x, y, size) => (c) => { c.font = `400 ${size}px tilt-neon`; c.lineWidth *= 0.5; c.strokeText(text, x, y); c.fillText(text, x, y); };
const PINK = ['#ff2d78', '#ffd3e2'], CYAN = ['#22c8ff', '#d8f6ff'], AMBER = ['#ff9a2e', '#ffe6bd'];
function bowl(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k); const path = (f) => (g) => { g.beginPath(); f(g); g.stroke(); };
  tube(c, ...AMBER, 12, path((g) => { g.moveTo(-177, 0); g.lineTo(177, 0); g.moveTo(-157, 26); g.bezierCurveTo(-149, 140, -85, 190, -61, 194); g.lineTo(63, 194); g.bezierCurveTo(89, 190, 149, 140, 157, 26); }));
  tube(c, ...PINK, 12, path((g) => { for (const s of [-79, -1, 77]) { g.moveTo(s, -38); g.bezierCurveTo(s - 34, -70, s + 34, -98, s, -134); g.bezierCurveTo(s - 18, -154, s - 6, -174, s + 6, -184); } }));
  tube(c, ...CYAN, 12, path((g) => { g.moveTo(117, -26); g.lineTo(225, -200); g.moveTo(149, -24); g.lineTo(263, -178); })); c.restore();
}

export const layers = {
  art: { quality: 0.6,
    views: {
      wide: { tilt: -0.03, words: [['Buka', 108, 408, 300, PINK], ['sampai pagi', 118, 634, 158, CYAN]], bowl: [1275, 500, 1], lamps: { p1: [330, 300, 210, 1.15], p2: [640, 300, 200, 1.0], c1: [340, 560, 200, 0.75], c2: [760, 555, 210, 0.8], a1: [1275, 560, 220, 1.0] } },
      tall: { tilt: -0.04, words: [['Buka', 24, 232, 142, PINK], ['sampai', 28, 340, 92, CYAN], ['pagi', 32, 440, 92, CYAN]], bowl: [196, 612, 0.56], lamps: { p1: [120, 170, 130, 1.1], p2: [280, 180, 120, 0.9], c1: [150, 310, 130, 0.75], c2: [170, 430, 130, 0.7], a1: [196, 640, 130, 0.95] } },
    },
    async draw(stage, v) {
      await stage.font('tilt-neon', 'tilt-neon-latin-full-normal.woff2');
      stage.shader(wall, v.lamps, { aa: 1 });
      stage.draw((c) => {
        for (const [text, x, , size] of v.words) { c.font = `400 ${size}px tilt-neon`; stage.keepInside(text, x, x + c.measureText(text).width); }
        c.save(); c.rotate(v.tilt); for (const [text, x, y, size, col] of v.words) tube(c, ...col, Math.max(8, size * 0.05), sign(text, x, y, size)); c.restore(); bowl(c, ...v.bowl); });
    },
  },
  kit: { size: [256, 256], draw: (stage) => stage.draw((c) => bowl(c, 112, 134, 0.47)) },
};
