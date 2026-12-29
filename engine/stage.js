// The stage: one drawing surface measured in page pixels.
// (0,0) is the top-left of the safe area. Anything negative, or past the safe area, is bleed: it is only seen on
// screens with a different shape, but it must be painted.
import { COMMON } from './glsl.js';
import { MATERIALS } from './materials.js';
import { SOLID, SOLID_DEFAULTS, TUMBLE } from './solid.js';
import { LIQUID, LIQUID_DEFAULTS } from './liquid.js';

export const VIEWS = {
  wide: { safe: [1600, 900], bleed: [2100, 1200], scale: 1.5 },
  tall: { safe: [390, 844], bleed: [640, 960], scale: 2 },
};

const isPicture = (v) => v instanceof HTMLCanvasElement || v instanceof HTMLImageElement || v instanceof ImageBitmap || v instanceof Stage;
const uniformLine = (k, v) => {
  if (isPicture(v)) return `uniform sampler2D u_${k};`;
  if (typeof v === 'number') return `uniform float u_${k};`;
  if (typeof v === 'string') return `uniform vec3 u_${k};`;
  if (Array.isArray(v) && v.length >= 2 && v.length <= 4) return `uniform vec${v.length} u_${k};`;
  throw new Error(`uniform "${k}" must be a number, a #hex colour, 2 to 4 numbers, or a canvas, image or stage`);
};
const linear = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.pow(c / 255, 2.2));
};

export class Stage {
  constructor({ safe, bleed, scale }, draft = 1) {
    this.safe = safe; this.bleed = bleed; this.scale = scale * draft;
    this.words = []; this.pieces = [];   // where people read, from render.mjs; and what scatter() has put down
    this.origin = [(bleed[0] - safe[0]) / 2, (bleed[1] - safe[1]) / 2];
    this.canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bleed[0] * this.scale), height: Math.round(bleed[1] * this.scale) });
    this.ctx = this.canvas.getContext('2d');
    this.resetTransform();
  }
  resetTransform() { this.ctx.setTransform(this.scale, 0, 0, this.scale, this.origin[0] * this.scale, this.origin[1] * this.scale); }

  /** An empty stage of the same size: draw a part on its own, then use it as a layer, a shadow or a texture. */
  blank() { return Object.assign(new Stage({ safe: this.safe, bleed: this.bleed, scale: this.scale }), { words: this.words, pieces: this.pieces }); }

  /** Lay another stage on top of this one. `filter` is a CSS filter; dx and dy are page pixels. */
  put(other, { dx = 0, dy = 0, alpha = 1, blend = 'source-over', filter = 'none' } = {}) {
    const c = this.ctx; c.save(); c.setTransform(1, 0, 0, 1, dx * this.scale, dy * this.scale); c.globalAlpha = alpha; c.globalCompositeOperation = blend; c.filter = filter; c.drawImage(other.canvas, 0, 0); c.restore(); return this;
  }

  /** The shadow another stage casts on what is already here. It follows the real outline, holes included. Call before put(). */
  shadow(other, { dx = 10, dy = 16, blur = 14, color = 'rgba(0,0,0,.45)' } = {}) {
    const s = other.blank(); s.put(other); s.ctx.globalCompositeOperation = 'source-in'; s.fill(color); return this.put(s, { dx, dy, filter: `blur(${blur * this.scale}px)` });
  }

  /** Canvas 2D in page pixels. */
  draw(fn) { this.ctx.save(); fn(this.ctx, this); this.ctx.restore(); return this; }

  /** Fill everything, bleed included, with a colour, gradient or CSS-like stops. */
  fill(style) { return this.draw((c) => { c.fillStyle = style; c.fillRect(-this.origin[0], -this.origin[1], ...this.bleed); }); }

  /**
   * Flat shader. `body` defines `vec4 paint(vec2 at)`: `at` is in page pixels, y down; return linear rgb + alpha.
   * Uniforms are declared for you as u_<name>: a number, a '#hex' colour, 2 to 4 numbers, or a picture (canvas, image, stage).
   * Read a picture with ink(u_name, uv), or a stage with onStage(u_name, at). `aa` supersamples: 2 is right for hard edges.
   */
  shader(body, uniforms = {}, { aa = 2, box } = {}) {
    const frag = `#version 300 es
precision highp float;out vec4 _o;uniform vec2 _size;uniform float _scale;uniform vec2 _origin;
${Object.entries(uniforms).map(([k, v]) => uniformLine(k, v)).join('\n')}
${COMMON}
// A drawn picture, in linear colour. uv runs 0 to 1 from the top left; outside it is empty.
vec4 ink(sampler2D s,vec2 uv){if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return vec4(0);vec4 c=texture(s,uv);return vec4(c.a>0.?pow(c.rgb/c.a,vec3(2.2)):vec3(0),c.a);}
// The same for a stage of this size: ask by page pixel.
vec4 onStage(sampler2D s,vec2 at){return ink(s,(at+_origin)*_scale/vec2(_size.x,_size.y));}
${body}
void main(){vec4 s=vec4(0);for(int y=0;y<${aa};y++)for(int x=0;x<${aa};x++){
  vec2 f=gl_FragCoord.xy-.5+(vec2(x,y)+.5)/float(${aa});vec4 c=paint(vec2(f.x,_size.y-f.y)/_scale-_origin);c=max(c,0.);s+=vec4(min(c.rgb,4.)*c.a,c.a);}
  s/=float(${aa * aa});_o=s.a>0.?vec4(toSRGB(s.rgb/s.a)*s.a,s.a):vec4(0);}`;
    this.#run(frag, uniforms, box);
    return this;
  }

  /** Raymarched solid. See solid.js for what `shape` and `material` must define. */
  solid({ shape, material, finish, aa = 2, uniforms = {}, ...place }) {
    const u = { ...SOLID_DEFAULTS, ...place, ...uniforms };
    const last = finish || 'vec4 finish(vec3 c,vec3 p,vec3 n,float t){return vec4(c,1.);}';
    const define = /float\s+relief\s*\(/.test(shape + material) ? '#define RELIEF\n' : '';
    const far = (u.unit * u.reach * u.distance) / Math.max(1, u.distance - u.reach), box = [u.at[0] - far, u.at[1] - far, far * 2, far * 2];
    return this.shader(`${define}${MATERIALS}\n${TUMBLE}\n${shape}\n${material}\n${last}\n${SOLID}`, u, { aa, box });
  }

  /** Clear liquid: honey, syrup, juice, glass. `shape` returns a plain distance. See liquid.js. */
  liquid({ shape, aa = 1, uniforms = {}, ...place }) {
    return this.shader(`${shape}\n${LIQUID}`, { ...LIQUID_DEFAULTS, ...place, ...uniforms }, { aa });
  }

  /**
   * fillText for lettering that people must be able to read. Works under any translate, rotate or scale, and stops the render
   * if a corner of the text leaves the safe area. Pass { stroke: true } to outline instead of fill.
   */
  write(c, text, x, y, { stroke = false, margin = 8 } = {}) {
    const m = c.measureText(text), t = c.getTransform(), [w, h] = this.safe;
    for (const [a, b] of [[-m.actualBoundingBoxLeft, -m.actualBoundingBoxAscent], [m.actualBoundingBoxRight, -m.actualBoundingBoxAscent], [-m.actualBoundingBoxLeft, m.actualBoundingBoxDescent], [m.actualBoundingBoxRight, m.actualBoundingBoxDescent]]) {
      const p = t.transformPoint(new DOMPoint(x + a, y + b)), px = p.x / this.scale - this.origin[0], py = p.y / this.scale - this.origin[1];
      if (px < margin || py < margin || px > w - margin || py > h - margin) throw new Error(`"${text}" reaches (${Math.round(px)}, ${Math.round(py)}), outside the ${w} x ${h} that every screen shows. Make it smaller or break the line`);
    }
    c[stroke ? 'strokeText' : 'fillText'](text, x, y); return m;
  }

  /** Lettering drawn into the picture is invisible to check.mjs, so say how far it reaches. Stops the render if it leaves the safe area. */
  keepInside(label, left, right, margin = 12) { const [w] = this.safe; if (left < margin || right > w - margin) throw new Error(`"${label}" runs from ${Math.round(left)} to ${Math.round(right)}, but only ${margin} to ${w - margin} is visible on every screen. Make it smaller or break the line`); }

  /** A piece on its own layer: `paint(layer)` draws it, `blur` puts it out of focus (page pixels), `shadow` is passed to shadow(). */
  piece(paint, { blur = 0, shadow, alpha = 1 } = {}) { const s = this.blank(); paint(s); if (shadow) this.shadow(s, shadow); return this.put(s, { alpha, filter: blur ? `blur(${blur * this.scale}px)` : 'none' }); }

  /** Load a page font so it can be drawn into the picture. Call before draw(). */
  async font(family, file, descriptors = {}) { const f = new FontFace(family, `url(/page/fonts/${file})`, descriptors); document.fonts.add(await f.load()); return family; }

  #run(frag, uniforms, box) {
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
    let unit = 0;
    for (const [k, v] of Object.entries(uniforms)) {
      if (isPicture(v)) {
        g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, v instanceof Stage ? v.canvas : v); g.generateMipmap(g.TEXTURE_2D);
        for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
        g.uniform1i(loc('u_' + k), unit++); continue;
      }
      const a = typeof v === 'number' ? [v] : typeof v === 'string' ? linear(v) : v;
      g[`uniform${a.length}f`](loc('u_' + k), ...a);
    }
    // Small tiles keep software renderers and weak GPUs from hitting their time limit on heavy shaders.
    g.enable(g.SCISSOR_TEST);
    // `box` [x, y, w, h] in page pixels: nothing is drawn outside it, so a small piece costs little.
    const [bx, by, bw, bh] = box ? [(box[0] + this.origin[0]) * this.scale, cv.height - (box[1] + box[3] + this.origin[1]) * this.scale, box[2] * this.scale, box[3] * this.scale] : [0, 0, cv.width, cv.height];
    for (let y = 0; y < cv.height; y += 192) for (let x = 0; x < cv.width; x += 192) { if (x > bx + bw || x + 192 < bx || y > by + bh || y + 192 < by) continue; g.scissor(x, y, 192, 192); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); }
    this.ctx.save(); this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.drawImage(cv, 0, 0); this.ctx.restore();
    g.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

const excerpt = (log, src) => {
  const lines = src.split('\n');
  const hint = /ternary/.test(log) ? '\n    A Mat cannot be chosen with ?: . Write: if (id < 1.5) return metal(...); return wood(...);' : '';
  return log.trim().split('\n').slice(0, 6).map((l) => {
    const n = +(l.match(/ERROR: \d+:(\d+)/)?.[1] || 0);
    return n ? `${l}\n    > ${lines[n - 1]?.trim().slice(0, 220)}` : l;
  }).join('\n') + hint;
};
