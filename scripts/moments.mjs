// What can have happened to an object, by what it is made of. new.mjs deals two of these and draws one, so the page has a moment from its first picture.

import { colour, read } from './light.mjs';

/** kind for fx.moment: [what the visitor sees, what the object must show, colour of it when the object does not decide] */
export const MOMENTS = {
  leaves: ['a few leaves have come loose', 'the twig or stalk they came from', ['#2f6b1e', '#8fbf45']], petals: ['a few petals have come loose', 'the flower they came from'], sheets: ['some sheets have flown off', 'the pile, the folder or the machine they left', '#fdfaf2'],
  swing: ['it has just been hung up, and still swings', 'the ring, hook or cord it hangs from', null], parts: ['some of its parts have come loose', 'the gap they left'], shavings: ['it has just been planed, cut or sharpened', 'the fresh cut'], splinters: ['it has just been split or sawn', 'the notch or the broken edge'], shards: ['a piece has just broken off', 'the break'], lumps: ['pieces have just broken off', 'the bite or the broken edge'],
  sparks: ['it has just been struck or ground', 'the point where it was hit', null], powder: ['a puff of powder has just left it', 'powder on the object itself'], drops: ['it has just been squeezed, shaken or rinsed', 'the wet place the drops left'], bubbles: ['it has just been in the suds', 'foam or a wet shine'],
  steam: ['it is still hot', 'an opening, a fresh cut or a warm surface', '#ffffff'], splash: ['something has just dropped into it', 'an open rim with liquid in it'], dew: ['it has just come out of the cold', 'a smooth, cold skin', null], frost: ['it is still frozen', 'a cold skin', null], dust: ['it has just been worked on, and the dust has fallen', 'the worked place'], mist: ['cold mist rolls off it', 'its foot on the ground', '#ffffff'],
};
/** What the object is made of, and what may happen to it. `parts` is never dealt: it needs a part that the agent has drawn, or small copies of the whole object fly about. */
export const MADE = {
  metal: ['sparks', 'drops', 'dew', 'swing'], wood: ['shavings', 'splinters', 'dust', 'leaves'], paper: ['sheets', 'dust', 'swing'], cloth: ['bubbles', 'petals', 'swing'], glass: ['dew', 'drops', 'splash', 'bubbles', 'frost'], ceramic: ['steam', 'splash', 'shards', 'dust'],
  stone: ['lumps', 'dust', 'mist', 'leaves'], plant: ['leaves', 'petals', 'dew', 'drops'], food: ['steam', 'powder', 'lumps', 'drops'], drink: ['splash', 'drops', 'dew', 'bubbles'], plastic: ['bubbles', 'drops', 'powder'], ice: ['frost', 'mist', 'drops', 'dew'],
};

/** The call that draws it, in the colours of this object. */
export function momentCode(kind, { of, object, seed }) {
  const { L, C, h } = read(object), pale = colour(Math.min(0.95, L + 0.16), C * 0.7, h), deep = colour(Math.max(0.2, L - 0.16), C, h), wet = ['plant', 'food', 'drink'].includes(of), said = MOMENTS[kind][2];
  const color = said !== undefined ? said : { drops: wet ? object : '#cfeaf5', shavings: [deep, pale], splinters: [pale, object], shards: [pale, object], lumps: [pale, object], splash: object, powder: object, dust: deep, bubbles: null }[kind];
  const extra = [`seed: ${seed}`, ...(kind === 'drops' && !wet ? ['clear: 0.6'] : []), ...(kind === 'shavings' ? [`edge: '${object}'`] : []), ...(kind === 'parts' ? ['part'] : [])], show = Array.isArray(color) ? `[${color.map((c) => `'${c}'`).join(', ')}]` : `'${color}'`;
  return `moment(stage, '${kind}', { on: thing, place: o, ${color ? `color: ${show}, ` : ''}${extra.join(', ')} });`;
}
