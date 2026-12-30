// What new.mjs deals out. Left alone, most agents choose the same dark ground, cream serif and amber button, with the words
// on the left and the object on the right. Dealing a few good, different options from the business name prevents that.
import { able, extra, quiet, rightToLeft } from './languages.mjs';
import { variantsOf } from './compose.mjs';
import { mix as mixLights } from './light.mjs';
import { MADE } from './moments.mjs';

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
export const WORN = ['young-serif', 'abril-fatface', 'alfa-slab-one', 'dm-serif-display', 'instrument-serif', 'playfair-display', 'yeseva-one', 'fredoka', 'dynapuff', 'italiana', 'fraunces', 'sofia-sans', 'shippori-mincho', 'anton', 'righteous', 'shrikhand', 'sansita-swashed', 'berkshire-swash', 'elsie-swash-caps', 'unbounded', 'bagel-fat-one', 'syne', 'caprasimo', 'newsreader', 'rokkitt', 'gloock', 'bodoni-moda', 'rozha-one', 'tilt-neon', 'league-gothic', 'sofia-sans-extra-condensed', 'chango', 'chonburi', 'caveat-brush', 'inter', 'poppins', 'space-grotesk'];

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
  hangs: { say: 'The object comes in from above and leaves the screen there, and the headline lies large beneath it. For things that hang, drop, pour or grow downwards', shapes: ['tall', 'round'], parts: 1 },
  column: { say: 'One word on each line, very large, and the object as high as the screen beside them', shapes: ['tall', 'round', 'wide'], parts: 1 },
};

/** Same name, same hand. */
export const hand = (name, { shape = 'round', feel = 'warm', colour: object, of, sets = [] } = {}) => {
  let h = 2166136261; for (const c of name.toLowerCase().trim()) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  const next = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const mix = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // One font from each group that can carry the feeling; when the groups run out, a second one from them.
  const from = sets.length ? { ...Object.fromEntries(Object.entries(FONTS).map(([kind, list]) => [kind, Object.fromEntries(able(Object.keys(list), sets).map((id) => [id, list[id]]))])), 'made for this writing': extra(sets) } : FONTS, some = Object.values(from).flatMap((l) => Object.values(l)).filter((f) => f.split(' ').includes(feel)).length > 1;   // a language with few fonts gets all of them, whatever their feeling
  const groups = mix(Object.entries(from)).map(([kind, list]) => ({ kind, ids: mix(Object.keys(list).filter((id) => !some || list[id].split(' ').includes(feel))) })), fonts = (sets.length ? [0, 1, 2, 3, 4, 5] : [0, 1]).flatMap((i) => groups.filter((g) => g.ids[i]).map((g) => ({ kind: g.kind, id: g.ids[i] }))).slice(0, 6);
  let layouts = mix(Object.keys(LAYOUTS).filter((k) => LAYOUTS[k].shapes.includes(shape) && !(k === 'letter' && sets.some((x) => !/^(latin-ext|vietnamese|cyrillic|greek)$/.test(x))) && !(k === 'curves' && rightToLeft(sets)))).slice(0, 2).map((k) => `${k}/${mix(variantsOf(k))[0]}`);   // the first is theirs, the second is for an object that cannot do the first
  if (layouts[0].startsWith('face')) layouts = layouts.reverse();   // words on the object need a calm object, and a small sentence there is hard to read: only when asked for
  return { fonts, body: sets.length ? quiet(sets, mix(BODY)).ids.slice(0, 2) : mix(BODY).slice(0, 2), layouts, from: mix(Object.keys(FROM)).slice(0, 2), lights: mixLights(next, { feel, object: /^#[0-9a-f]{6}$/i.test(object) ? object : undefined }), moments: MADE[of] ? mix(MADE[of]).slice(0, 2) : [], seed: 1 + Math.floor(next() * 40) };
};
