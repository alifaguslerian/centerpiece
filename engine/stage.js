// The stage: one drawing surface measured in page pixels.
// (0,0) is the top-left of the safe area. Anything negative, or past the safe area, is bleed: it is only seen on
// screens with a different shape, but it must be painted.
import { COMMON } from './glsl.js';
import { MATERIALS } from './materials.js';
import { SOLID, SOLID_DEFAULTS } from './solid.js';
import { LIQUID, LIQUID_DEFAULTS } from './liquid.js';

export const VIEWS = {
  wide: { safe: [1600, 900], bleed: [2100, 1200], scale: 1.5 },
  tall: { safe: [390, 844], bleed: [640, 960], scale: 2 },
};

const uniformLine = (k, v) => {
  if (typeof v === 'number') return `uniform float u_${k};`;
  if (typeof v === 'string') return `uniform vec3 u_${k};`;
  if (Array.isArray(v) && v.length >= 2 && v.length <= 4) return `uniform vec${v.length} u_${k};`;
  throw new Error(`uniform "${k}" must be a number, a #hex colour, or 2 to 4 numbers`);
};
const linear = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.pow(c / 255, 2.2));
};

export class Stage {
  constructor({ safe, bleed, scale }, draft = 1) {
    this.safe = safe; this.bleed = bleed; this.scale = scale * draft;
    this.origin = [(bleed[0] - safe[0]) / 2, (bleed[1] - safe[1]) / 2];
    this.canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bleed[0] * this.scale), height: Math.round(bleed[1] * this.scale) });
    this.ctx = this.canvas.getContext('2d');
    this.resetTransform();
  }
  resetTransform() { this.ctx.setTransform(this.scale, 0, 0, this.scale, this.origin[0] * this.scale, this.origin[1] * this.scale); }

  /** Canvas 2D in page pixels. */
  draw(fn) { this.ctx.save(); fn(this.ctx, this); this.ctx.restore(); return this; }

  /** Fill everything, bleed included, with a colour, gradient or CSS-like stops. */
  fill(style) { return this.draw((c) => { c.fillStyle = style; c.fillRect(-this.origin[0], -this.origin[1], ...this.bleed); }); }

  /**
   * Flat shader. `body` defines `vec4 paint(vec2 at)`: `at` is in page pixels, y down; return linear rgb + alpha.
   * Uniforms are declared for you as u_<name>. `aa` supersamples: 2 is right for hard edges.
   */
  shader(body, uniforms = {}, { aa = 2 } = {}) {
    const frag = `#version 300 es
precision highp float;out vec4 _o;uniform vec2 _size;uniform float _scale;uniform vec2 _origin;
${Object.entries(uniforms).map(([k, v]) => uniformLine(k, v)).join('\n')}
${COMMON}
${body}
void main(){vec4 s=vec4(0);for(int y=0;y<${aa};y++)for(int x=0;x<${aa};x++){
  vec2 f=gl_FragCoord.xy-.5+(vec2(x,y)+.5)/float(${aa});vec4 c=paint(vec2(f.x,_size.y-f.y)/_scale-_origin);c=max(c,0.);s+=vec4(min(c.rgb,4.)*c.a,c.a);}
  s/=float(${aa * aa});_o=s.a>0.?vec4(toSRGB(s.rgb/s.a)*s.a,s.a):vec4(0);}`;
    this.#run(frag, uniforms, body);
    return this;
  }

  /** Raymarched solid. See solid.js for what `shape` and `material` must define. */
  solid({ shape, material, finish, aa = 2, uniforms = {}, ...place }) {
    const u = { ...SOLID_DEFAULTS, ...place, ...uniforms };
    const last = finish || 'vec4 finish(vec3 c,vec3 p,vec3 n,float t){return vec4(c,1.);}';
    return this.shader(`${MATERIALS}\n${shape}\n${material}\n${last}\n${SOLID}`, u, { aa });
  }

  /** Clear liquid: honey, syrup, juice, glass. `shape` returns a plain distance. See liquid.js. */
  liquid({ shape, aa = 1, uniforms = {}, ...place }) {
    return this.shader(`${shape}\n${LIQUID}`, { ...LIQUID_DEFAULTS, ...place, ...uniforms }, { aa });
  }

  /** Lettering drawn into the picture is invisible to check.mjs, so say how far it reaches. Stops the render if it leaves the safe area. */
  keepInside(label, left, right, margin = 12) { const [w] = this.safe; if (left < margin || right > w - margin) throw new Error(`"${label}" runs from ${Math.round(left)} to ${Math.round(right)}, but only ${margin} to ${w - margin} is visible on every screen. Make it smaller or break the line`); }

  /** Load a page font so it can be drawn into the picture. Call before draw(). */
  async font(family, file, descriptors = {}) { const f = new FontFace(family, `url(/page/fonts/${file})`, descriptors); document.fonts.add(await f.load()); return family; }

  #run(frag, uniforms, body) {
    const cv = document.createElement('canvas'); cv.width = this.canvas.width; cv.height = this.canvas.height;
    const g = cv.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: true, antialias: false });
    if (!g) throw new Error('WebGL2 is not available in this browser');
    if (g.drawingBufferWidth !== cv.width) throw new Error(`canvas ${cv.width}x${cv.height} is larger than this GPU allows`);
    const compile = (type, src) => {
      const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error('shader did not compile\n' + excerpt(g.getShaderInfoLog(s), src));
      return s;
    };
    const p = g.createProgram();
    g.attachShader(p, compile(g.VERTEX_SHADER, `#version 300 es\nvoid main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,0,1);}`));
    g.attachShader(p, compile(g.FRAGMENT_SHADER, frag)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('shader did not link: ' + g.getProgramInfoLog(p));
    g.useProgram(p); g.viewport(0, 0, cv.width, cv.height);
    const loc = (n) => g.getUniformLocation(p, n);
    g.uniform2f(loc('_size'), cv.width, cv.height); g.uniform1f(loc('_scale'), this.scale); g.uniform2f(loc('_origin'), ...this.origin);
    for (const [k, v] of Object.entries(uniforms)) {
      const a = typeof v === 'number' ? [v] : typeof v === 'string' ? linear(v) : v;
      g[`uniform${a.length}f`](loc('u_' + k), ...a);
    }
    // Small tiles keep software renderers and weak GPUs from hitting their time limit on heavy shaders.
    g.enable(g.SCISSOR_TEST);
    for (let y = 0; y < cv.height; y += 192) for (let x = 0; x < cv.width; x += 192) { g.scissor(x, y, 192, 192); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); }
    this.ctx.save(); this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.drawImage(cv, 0, 0); this.ctx.restore();
    g.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

const excerpt = (log, src) => {
  const lines = src.split('\n');
  return log.trim().split('\n').slice(0, 6).map((l) => {
    const n = +(l.match(/ERROR: \d+:(\d+)/)?.[1] || 0);
    return n ? `${l}\n    > ${lines[n - 1]?.trim().slice(0, 220)}` : l;
  }).join('\n');
};
