// What new.mjs deals out. Left alone, most agents choose the same dark ground, cream serif and amber button, with the words
// on the left and the object on the right. Dealing a few good, different options from the business name prevents that.
import { variantsOf } from './compose.mjs';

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

/** How the business should feel to a stranger. Every font below says which of these it can carry. */
export const FEELS = { calm: 'people hand over something they care about, or come to rest', precise: 'exact work, instruments, technique', warm: 'made by a person, close by', playful: 'cheap, sweet, for fun', loud: 'an event, a sale, a dare' };

/** Headline fonts by character. The hand takes one from each group that has the right feel. All are on Fontsource under an open licence. */
export const FONTS = {
  'fat and round': { 'titan-one': 'playful loud', 'lilita-one': 'playful warm', modak: 'playful', gluten: 'playful warm', chicle: 'playful', 'rammetto-one': 'playful loud' },
  'tall and narrow': { 'six-caps': 'precise loud', 'big-shoulders-display': 'precise calm', 'londrina-solid': 'playful loud' },
  'wide and heavy': { 'bowlby-one': 'loud', 'rubik-mono-one': 'loud', bungee: 'loud' },
  'sharp contrast': { prata: 'calm precise', oranienbaum: 'calm precise', rufina: 'calm warm', vidaloka: 'warm', 'gravitas-one': 'loud', limelight: 'loud', 'emilys-candy': 'playful', almendra: 'warm' },
  'thin and quiet': { 'poiret-one': 'calm precise', 'julius-sans-one': 'calm precise', cormorant: 'calm', aboreto: 'calm', 'antic-didone': 'calm precise', megrim: 'precise', syncopate: 'precise' },
  'open and even': { marcellus: 'calm warm', 'tenor-sans': 'calm precise', philosopher: 'calm warm', federo: 'warm', belleza: 'calm' },
  'like a good book': { 'fjord-one': 'calm warm', 'kaisei-tokumin': 'calm warm', 'gowun-batang': 'calm', corben: 'warm', oldenburg: 'warm playful' },
  'printed or carved': { ultra: 'loud', bevan: 'loud warm', rye: 'loud playful', sancreek: 'loud', 'pirata-one': 'loud', 'grenze-gotisch': 'precise warm', metamorphous: 'warm' },
  'brushed by hand': { 'yuji-boku': 'warm', 'reggae-one': 'playful loud', 'potta-one': 'playful warm', 'carter-one': 'playful loud' },
  'machine made': { michroma: 'calm precise', 'krona-one': 'calm precise', 'stardos-stencil': 'precise warm', 'saira-stencil-one': 'precise loud', tourney: 'precise', 'pixelify-sans': 'playful', monoton: 'loud' },
  strange: { 'climate-crisis': 'loud', 'dela-gothic-one': 'loud', fascinate: 'playful', 'spicy-rice': 'playful loud', 'rampart-one': 'playful' },
};
export const BODY = ['figtree', 'instrument-sans', 'onest', 'schibsted-grotesk', 'be-vietnam-pro', 'hanken-grotesk'];

/** Used by the gallery, or chosen by nearly every agent that was left to choose. */
export const WORN = ['young-serif', 'abril-fatface', 'alfa-slab-one', 'dm-serif-display', 'instrument-serif', 'playfair-display', 'yeseva-one', 'fredoka', 'dynapuff', 'italiana', 'fraunces', 'sofia-sans', 'shippori-mincho', 'anton', 'righteous', 'shrikhand', 'sansita-swashed', 'berkshire-swash', 'elsie-swash-caps', 'unbounded', 'bagel-fat-one', 'syne', 'caprasimo', 'newsreader', 'rokkitt', 'gloock', 'bodoni-moda', 'rozha-one', 'tilt-neon', 'chango', 'chonburi', 'caveat-brush', 'inter', 'poppins', 'space-grotesk'];

/** Where the light on the ground comes from, in parts of the screen. */
export const FROM = { 'upper left': [0.12, 0.05], 'upper right': [0.9, 0.05], 'straight above': [0.5, -0.1], 'low on the left': [0, 0.85], 'low on the right': [1, 0.85], 'behind the object': null };

/** How wide the object is for its height, seen from the side we look at. fit.mjs measures the real one later. */
export const SHAPES = { tall: 'clearly higher than wide', round: 'about as wide as it is high', wide: 'clearly wider than high' };

/** How the words and the object belong together. The positions come from compose.mjs, which measures the object first. Each has variants. */
export const LAYOUTS = {
  splits: { say: 'The object stands between two parts of the headline', shapes: ['tall', 'round'], parts: 2 },
  letter: { say: 'The object is a letter of the headline: put that letter in brackets, as in "B[O]LD". The object must have the shape of the letter, and a round one can only be O or 0. For a word of up to seven letters', shapes: ['round'], parts: 1 },
  giant: { say: 'The object is so big that it leaves the screen, and the words sit against its edge', shapes: ['round', 'wide', 'tall'], parts: 2 },
  stands: { say: 'The object stands on the letters of the headline. It needs something to stand on: a foot, a base, a flat side', shapes: ['tall', 'wide', 'round'], parts: 1 },
  face: { say: 'The object fills the screen and carries the headline on its calm middle', shapes: ['round', 'wide'], parts: 2 },
  curves: { say: 'The headline follows the outline of the object', shapes: ['round', 'wide'], parts: 1 },
};

/** Same name, same hand. */
export const hand = (name, { shape = 'round', feel = 'warm' } = {}) => {
  let h = 2166136261; for (const c of name.toLowerCase().trim()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  const next = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mix = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lights = mix(Object.keys(LIGHTS)), dark = lights.filter((k) => LIGHTS[k].dark).slice(0, next() < 0.35 ? 1 : 0), bright = lights.filter((k) => !LIGHTS[k].dark);
  // One font from each group that can carry the feeling; when the groups run out, a second one from them.
  const groups = mix(Object.entries(FONTS)).map(([kind, list]) => ({ kind, ids: mix(Object.keys(list).filter((id) => list[id].split(' ').includes(feel))) })), fonts = [0, 1].flatMap((i) => groups.filter((g) => g.ids[i]).map((g) => ({ kind: g.kind, id: g.ids[i] }))).slice(0, 6);
  const layouts = mix(Object.keys(LAYOUTS).filter((k) => LAYOUTS[k].shapes.includes(shape))).slice(0, 3).map((k) => `${k}/${mix(variantsOf(k))[0]}`);
  return { lights: [...bright.slice(0, 4 - dark.length), ...dark], fonts, body: mix(BODY).slice(0, 2), layouts, from: mix(Object.keys(FROM)).slice(0, 2) };
};
