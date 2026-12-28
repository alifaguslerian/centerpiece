import { linear } from '/engine/canvas.js';

// The object. Two functions describe it; where it sits is decided per view below.
const shape = /* glsl */ `
vec2 shape(vec3 p){return vec2(length(p)-1.,1.);}`;
const material = /* glsl */ `
Mat material(float id,vec3 p,vec3 n){return glaze(hex(0x3f6fd8));}`;
const object = (stage, place) => stage.solid({ shape, material, eye: [0, 0.25, 1], light: [-0.55, 0.85, 0.65], ...place });

export const layers = {
  art: {
    // Page pixels. Wide is 1600x900 and tall is 390x844; both are painted past those edges for other screens.
    views: { wide: { at: [1080, 470], unit: 300 }, tall: { at: [195, 300], unit: 150 } },
    draw(stage, place) {
      const [w, h] = stage.safe, [ox, oy] = stage.origin;
      stage.fill(linear(stage.ctx, -ox, -oy, w + ox, h + oy, [[0, '#f4efe6'], [1, '#d9c9b0']]));
      object(stage, place);
    },
  },
  // The object alone on a transparent background, for icons and inner pages.
  kit: { size: [256, 256], draw: (stage) => object(stage, { at: [128, 128], unit: 116 }) },
};
