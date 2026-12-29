// What new.mjs deals out. Left alone, most agents choose the same dark ground, cream serif and amber button, with the words
// on the left and the object on the right. Dealing a few good, different options from the business name prevents that.

/** Ground from the light outwards, ink, button, text on the button, and the tint of light for solids. `dark` is dealt rarely. */
export const LIGHTS = {
  'pool-at-noon': { say: 'Swimming pool at noon', stops: ['#e2fcff', '#8fe4ec', '#3fb4d0'], ink: '#052c38', accent: '#05323f', on: '#ffe45c' },
  'strawberry-milk': { say: 'Strawberry milk', stops: ['#fff1f3', '#ffc4d1', '#f58fab'], ink: '#47081f', accent: '#a30f3a', on: '#ffffff' },
  'ripe-mango': { say: 'Ripe mango', stops: ['#fff3bd', '#ffca45', '#f89a2a'], ink: '#3a1400', accent: '#3a1400', on: '#ffd45c' },
  'fresh-mint': { say: 'Fresh mint', stops: ['#f0fff7', '#b6f1d4', '#70d1ad'], ink: '#05352a', accent: '#5b1d8c', on: '#ffffff' },
  'peach-into-lilac': { say: 'Peach fading into lilac', stops: ['#ffe6d6', '#ecc3e2', '#bda3ea'], ink: '#2b1150', accent: '#4d1a94', on: '#ffffff' },
  'tomato-soup': { say: 'Tomato soup', stops: ['#ffd0b8', '#ff9270', '#f56c50'], ink: '#38060e', accent: '#38060e', on: '#ffe6d8' },
  'cut-grass': { say: 'Cut grass in sun', stops: ['#f5ffc4', '#c4e763', '#86c244'], ink: '#142d08', accent: '#a31545', on: '#ffffff' },
  'winter-sky': { say: 'Clear winter sky', stops: ['#f3fbff', '#aeddff', '#63b4ec'], ink: '#05284a', accent: '#b02f0c', on: '#ffffff' },
  'theatre-curtain': { say: 'Red theatre curtain', stops: ['#c92338', '#96102a', '#5e081c'], ink: '#ffeadb', accent: '#ffeadb', on: '#5e081c', dark: true },
  'blue-poster': { say: 'Electric blue poster', stops: ['#3b67f0', '#1f49df', '#1331aa'], ink: '#ffffff', accent: '#ffe14a', on: '#0b1c5c' },
  'roof-tiles': { say: 'Warm roof tiles at five', stops: ['#ffdcb8', '#f5a875', '#e08358'], ink: '#371006', accent: '#0d4f50', on: '#ffffff' },
  'sea-glass': { say: 'Sea glass', stops: ['#e9fff9', '#a4e1d5', '#62b9b4'], ink: '#052f35', accent: '#7a1f5c', on: '#ffffff' },
  'ice-lolly': { say: 'Ice lolly', stops: ['#ffe48f', '#ffb991', '#ff9fc2'], ink: '#46082a', accent: '#1c41b8', on: '#ffffff' },
  'kite-weather': { say: 'Kite weather', stops: ['#fff4cc', '#cfeaff', '#8ccbfb'], ink: '#0a284d', accent: '#0a284d', on: '#ffd84a' },
  'cut-fig': { say: 'A fig cut open', stops: ['#8b2a5b', '#5c1547', '#320c34'], ink: '#ffe6ef', accent: '#ff8fb4', on: '#320c34', dark: true },
  'moss-after-rain': { say: 'Moss after rain', stops: ['#dbecb0', '#a3c77c', '#75a56b'], ink: '#0c200d', accent: '#0c200d', on: '#eaff9e' },
  'deep-lake': { say: 'Deep lake', stops: ['#1f7590', '#0f4a66', '#092c42'], ink: '#eefaff', accent: '#a8f0dc', on: '#092c42', dark: true },
  'pink-plaster': { say: 'Sun on pink plaster', stops: ['#fff2ec', '#f6d3c5', '#e2b0a0'], ink: '#381717', accent: '#1a5243', on: '#ffffff' },
  'lemon-sherbet': { say: 'Lemon sherbet', stops: ['#fffde2', '#fff19a', '#f7de4d'], ink: '#362900', accent: '#1746c9', on: '#ffffff' },
  'cherry-on-ice': { say: 'Cherry on ice', stops: ['#f5fbff', '#d2e8f6', '#a2c8e5'], ink: '#48050f', accent: '#b80f2b', on: '#ffffff' },
};

/** Headline fonts by character. One is dealt from each of six groups. All are on Fontsource under an open licence. */
export const FONTS = {
  'fat and round': ['titan-one', 'chango', 'lilita-one', 'modak', 'gluten', 'chicle', 'rammetto-one'],
  'tall and heavy': ['six-caps', 'big-shoulders-display', 'bowlby-one', 'rubik-mono-one', 'londrina-solid', 'bungee'],
  'sharp contrast': ['chonburi', 'gravitas-one', 'limelight', 'emilys-candy', 'almendra'],
  'thin and quiet': ['poiret-one', 'julius-sans-one', 'megrim', 'cormorant', 'syncopate'],
  'printed or carved': ['ultra', 'bevan', 'rye', 'sancreek', 'pirata-one', 'grenze-gotisch', 'metamorphous'],
  'brushed by hand': ['caveat-brush', 'yuji-boku', 'reggae-one', 'potta-one', 'carter-one'],
  'machine made': ['monoton', 'tourney', 'saira-stencil-one', 'stardos-stencil', 'pixelify-sans', 'michroma', 'krona-one'],
  strange: ['climate-crisis', 'dela-gothic-one', 'fascinate', 'spicy-rice', 'rampart-one'],
};
export const BODY = ['figtree', 'instrument-sans', 'onest', 'schibsted-grotesk', 'be-vietnam-pro', 'hanken-grotesk'];

/** Used by the gallery, or chosen by nearly every agent that was left to choose. */
export const WORN = ['young-serif', 'abril-fatface', 'alfa-slab-one', 'dm-serif-display', 'instrument-serif', 'playfair-display', 'yeseva-one', 'fredoka', 'dynapuff', 'italiana', 'fraunces', 'sofia-sans', 'shippori-mincho', 'anton', 'righteous', 'shrikhand', 'sansita-swashed', 'berkshire-swash', 'elsie-swash-caps', 'unbounded', 'bagel-fat-one', 'syne', 'caprasimo', 'newsreader', 'rokkitt', 'gloock', 'bodoni-moda', 'rozha-one', 'tilt-neon', 'inter', 'poppins', 'space-grotesk'];

/** Where the light on the ground comes from, in parts of the screen. */
export const FROM = { 'upper left': [0.12, 0.05], 'upper right': [0.9, 0.05], 'straight above': [0.5, -0.1], 'low on the left': [0, 0.85], 'low on the right': [1, 0.85], 'behind the object': null };

/**
 * Compositions in page pixels, already fused. `object` is a circle [x, y, radius] the object should fill. `rows` are the boxes
 * for the parts of the headline, [x, y, width, height, align], where the capitals run from y to y + height.
 * `line` is [x, y, width] for the sentence and the button.
 */
export const LAYOUTS = {
  splits: { say: 'The object stands between two parts of the headline', suits: 'tall or round objects', parts: 2,
    wide: { object: [800, 458, 274], rows: [[64, 270, 446, 170, 'right'], [1092, 430, 444, 170, 'left']], line: [1092, 662, 420] },
    tall: { object: [195, 372, 150], rows: [[24, 116, 342, 84, 'left'], [24, 546, 342, 84, 'right']], line: [24, 672, 342] } },
  letter: { say: 'The object is a letter of the headline: put _ where it goes, as in "B_LD"', suits: 'round things or things shaped like a letter, in a word of up to seven letters', parts: 1,
    wide: { rows: [[64, 210, 1472, 440, 'center']], line: [64, 730, 760] }, tall: { rows: [[24, 130, 342, 200, 'center'], [24, 372, 342, 200, 'center']], line: [24, 640, 330] } },
  giant: { say: 'The object is so big that it leaves the screen, and the headline sits in the curve it leaves', suits: 'round or flat things with detail', parts: 2,
    wide: { object: [1240, 640, 490], rows: [[64, 372, 560, 150, 'left'], [64, 540, 610, 150, 'left']], line: [64, 0, 440] }, tall: { object: [290, 282, 205], rows: [[24, 500, 342, 70, 'left'], [24, 582, 342, 70, 'left']], line: [24, 0, 320] } },
  stands: { say: 'The object stands on the headline, which runs the whole width', suits: 'things with a flat bottom', parts: 1,
    wide: { object: [1010, 292, 236], rows: [[64, 508, 1472, 186, 'left']], line: [64, 0, 900], wideLine: true }, tall: { object: [225, 312, 164], rows: [[24, 438, 342, 92, 'left'], [24, 546, 342, 92, 'left']], line: [24, 0, 330] } },
  face: { say: 'The object fills the screen and carries the headline on its calm middle', suits: 'round, flat or folded things seen from the front', parts: 2, onObject: true,
    wide: { object: [800, 450, 520], rows: [[430, 270, 740, 140, 'center'], [430, 432, 740, 140, 'center']], line: [560, 622, 480], centred: true }, tall: { object: [195, 420, 300], rows: [[34, 268, 322, 78, 'center'], [34, 360, 322, 78, 'center']], line: [44, 470, 302], centred: true } },
  curves: { say: 'The headline follows the outline of the object', suits: 'round things rising from the bottom edge', parts: 1, curve: true,
    wide: { object: [800, 860, 500], arc: [[800, 860, 540]], size: 190, line: [64, 200, 290] }, tall: { object: [195, 830, 262], arc: [[195, 830, 356], [195, 830, 290]], size: 84, line: [24, 122, 342] } },
};

/** Same name, same hand. */
export const hand = (name) => {
  let h = 2166136261; for (const c of name.toLowerCase().trim()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  const next = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mix = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lights = mix(Object.keys(LIGHTS)), dark = lights.filter((k) => LIGHTS[k].dark).slice(0, next() < 0.35 ? 1 : 0), bright = lights.filter((k) => !LIGHTS[k].dark);
  return { lights: [...bright.slice(0, 4 - dark.length), ...dark], fonts: mix(Object.entries(FONTS)).slice(0, 6).map(([kind, list]) => ({ kind, id: mix(list)[0] })), body: mix(BODY).slice(0, 2), layouts: mix(Object.keys(LAYOUTS)).slice(0, 3), from: mix(Object.keys(FROM)).slice(0, 2) };
};
