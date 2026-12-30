// Which letters a text needs, and which fonts have them. Most display fonts know English and little else, and a browser fills the gaps with another font without a word.

/** Letters from one of these need fonts that were made for them. */
const SCRIPTS = { cyrillic: 'Cyrillic', greek: 'Greek', arabic: 'Arabic', hebrew: 'Hebrew', thai: 'Thai', devanagari: 'Devanagari', bengali: 'Bengali', tamil: 'Tamil', telugu: 'Telugu', gujarati: 'Gujarati', gurmukhi: 'Gurmukhi', kannada: 'Kannada', malayalam: 'Malayalam', sinhala: 'Sinhala', khmer: 'Khmer', lao: 'Lao', myanmar: 'Myanmar', georgian: 'Georgian', armenian: 'Armenian', ethiopic: 'Ethiopic', korean: 'Hangul' };
const TESTS = Object.entries(SCRIPTS).map(([k, v]) => [k, new RegExp(`\\p{Script=${v}}`, 'u')]), HAN = /\p{Script=Han}/u, KANA = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
const TONGUES = { 'latin-ext': 'tr az pl cs sk hu ro hr bs sl lt lv et sq mt eo cy tk ku yo ig ha', vietnamese: 'vi', cyrillic: 'ru uk bg sr mk be kk ky mn tg', greek: 'el', arabic: 'ar fa ur ps ckb ug', hebrew: 'he yi', thai: 'th', devanagari: 'hi mr ne', bengali: 'bn as', tamil: 'ta', telugu: 'te', gujarati: 'gu', gurmukhi: 'pa', kannada: 'kn', malayalam: 'ml', sinhala: 'si', khmer: 'km', lao: 'lo', myanmar: 'my', georgian: 'ka', armenian: 'hy', ethiopic: 'am ti', japanese: 'ja', korean: 'ko' };
const chinese = (tag) => (/hant|-(tw|hk|mo)\b/.test(tag) ? 'chinese-traditional' : 'chinese-simplified');

/** The sets of letters beyond English that this text needs. Without a text, those of the language. */
export function needs(text = '', lang = '') {
  const tag = String(lang).toLowerCase(), tongue = tag.split('-')[0], out = new Set(TESTS.filter(([, r]) => r.test(text)).map(([k]) => k)), own = tongue === 'zh' ? chinese(tag) : Object.entries(TONGUES).find(([, l]) => l.split(' ').includes(tongue))?.[0];
  if (KANA.test(text) || (HAN.test(text) && tongue === 'ja')) out.add('japanese'); else if (HAN.test(text) && tongue !== 'ko') out.add(chinese(tag));
  if (/[ăđơưĂĐƠƯ\u1EA0-\u1EF1]/.test(text) && !['ro', 'hr', 'bs', 'sl', 'sr'].includes(tongue)) out.add('vietnamese'); else if (/[\u0100-\u0130\u0132-\u0151\u0154-\u024F\u1E00-\u1EFF]/.test(text)) out.add('latin-ext');
  if (own && (!text || own === 'latin-ext' || own === 'vietnamese')) out.add(own);
  return [...out];
}
export const rightToLeft = (sets) => sets.some((s) => s === 'arabic' || s === 'hebrew');

/** What the fonts in choices.mjs can do beyond English. */
const COVERS = {
  'latin-ext': 'titan-one lilita-one modak gluten chicle rammetto-one big-shoulders-display rubik-mono-one bungee oranienbaum rufina limelight emilys-candy almendra poiret-one julius-sans-one cormorant aboreto marcellus tenor-sans philosopher belleza kaisei-tokumin gowun-batang corben oldenburg bevan rye sancreek pirata-one grenze-gotisch metamorphous yuji-boku reggae-one potta-one michroma krona-one saira-stencil-one tourney pixelify-sans climate-crisis dela-gothic-one fascinate spicy-rice rampart-one figtree instrument-sans onest schibsted-grotesk be-vietnam-pro hanken-grotesk',
  vietnamese: 'gluten big-shoulders-display bungee prata poiret-one cormorant philosopher gowun-batang bevan grenze-gotisch potta-one saira-stencil-one tourney dela-gothic-one onest be-vietnam-pro hanken-grotesk',
  cyrillic: 'rubik-mono-one prata oranienbaum poiret-one cormorant tenor-sans philosopher kaisei-tokumin yuji-boku reggae-one pixelify-sans climate-crisis dela-gothic-one rampart-one onest',
  greek: 'dela-gothic-one', hebrew: 'rubik-mono-one', devanagari: 'modak', korean: 'gowun-batang', japanese: 'kaisei-tokumin yuji-boku reggae-one potta-one dela-gothic-one rampart-one',
};
/**
 * More headline fonts, by feeling, and what to set small text in. A font with every Chinese, Japanese or Korean sign weighs megabytes, so small text uses
 * the good one that each computer already has, and only the headline is fetched, a few signs at a time.
 */
const MORE = {
  cyrillic: { head: { forum: 'calm precise', alice: 'warm playful', 'kelly-slab': 'precise loud', 'ruslan-display': 'loud playful', pattaya: 'playful warm' }, body: ['onest', 'golos-text'] },
  greek: { head: { 'gfs-didot': 'calm precise', literata: 'calm warm', eczar: 'warm precise', 'advent-pro': 'precise loud', 'zen-antique': 'warm playful' }, body: ['commissioner', 'geologica'] },
  arabic: { head: { amiri: 'calm precise', 'aref-ruqaa': 'calm warm', 'reem-kufi': 'precise calm', 'el-messiri': 'warm calm', marhey: 'playful warm', lalezar: 'loud playful', rakkas: 'loud warm' }, body: ['vazirmatn', 'noto-sans-arabic'] },
  hebrew: { head: { 'frank-ruhl-libre': 'calm precise', 'suez-one': 'warm calm', 'secular-one': 'precise warm', karantina: 'loud playful' }, body: ['heebo', 'assistant'] },
  thai: { head: { trirong: 'calm precise', charm: 'calm warm', pridi: 'warm precise', itim: 'playful warm', kanit: 'loud precise', mitr: 'playful loud' }, body: ['noto-sans-thai'] },
  devanagari: { head: { eczar: 'calm precise', 'yatra-one': 'warm loud', tillana: 'calm warm playful', 'baloo-2': 'playful loud', khand: 'precise loud' }, body: ['noto-sans-devanagari'] },
  'chinese-simplified': { head: { 'zcool-xiaowei': 'calm precise', 'noto-serif-sc': 'calm precise warm', 'ma-shan-zheng': 'warm loud', 'liu-jian-mao-cao': 'warm playful', 'zcool-kuaile': 'playful', 'zcool-qingke-huangyou': 'loud precise' }, system: ['PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', 'Noto Sans CJK SC'] },
  'chinese-traditional': { head: { 'noto-serif-tc': 'calm precise warm', 'cactus-classical-serif': 'calm precise', 'lxgw-wenkai-tc': 'warm calm playful', 'chocolate-classical-sans': 'precise playful loud' }, system: ['PingFang TC', 'Microsoft JhengHei', 'Noto Sans TC', 'Noto Sans CJK TC'] },
  japanese: { head: { 'zen-antique': 'calm warm', 'noto-serif-jp': 'calm precise', 'mochiy-pop-one': 'playful loud' }, system: ['Hiragino Sans', 'Yu Gothic', 'Noto Sans JP', 'Noto Sans CJK JP'] },
  korean: { head: { 'song-myung': 'calm precise', 'noto-serif-kr': 'calm precise warm', gaegu: 'warm playful', jua: 'playful warm', 'do-hyeon': 'precise loud', 'black-han-sans': 'loud precise' }, system: ['Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', 'Noto Sans CJK KR'] },
};
const noto = (set) => ({ head: { [`noto-serif-${set}`]: 'calm precise warm playful loud' }, body: [`noto-sans-${set}`] }), more = (set) => MORE[set] || (SCRIPTS[set] ? noto(set) : { head: {} });
const all = (list, sets) => sets.filter((s) => s !== 'latin-ext' || sets.length === 1).reduce((left, s) => left.filter((id) => COVERS[s]?.split(' ').includes(id) || more(s).head[id] || more(s).body?.includes(id)), list);

/** Of these fonts, the ones that have all the letters. `extra` adds the fonts made for that writing, with their feelings. */
export const able = (list, sets) => (sets.length ? all(list, sets) : list);
export const extra = (sets) => { const has = Object.assign({}, ...sets.map((s) => more(s).head)); return Object.fromEntries(all(Object.keys(has), sets).map((id) => [id, has[id]])); };
/** Fonts for small text, and families of the computer that may stand in. */
export const quiet = (sets, usual) => { const system = [...new Set(sets.flatMap((s) => more(s).system || []))], ids = system.length ? usual : able([...new Set([...usual, ...sets.flatMap((s) => more(s).body || [])])], sets); return { ids: ids.length ? ids : usual, system }; };

// ------------------------------------------------------------------------------------------ words, for writing without spaces
const DENSE = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Thai}\\p{Script=Lao}\\p{Script=Khmer}\\p{Script=Myanmar}\\u3000-\\u303F\\uFF00-\\uFFEF]', dense = new RegExp(DENSE, 'u'), starts = new RegExp(`^${DENSE}`, 'u'), ends = new RegExp(`${DENSE}$`, 'u');
/** The space between two parts of a sentence. Chinese, Japanese and Thai have none. */
export const between = (a, b) => (ends.test(a) && starts.test(b) ? '' : ' ');
export const join = (list) => list.reduce((a, b) => (a ? a + between(a, b) + b : b), '');
/** Words, also where nobody writes a space. A mark stays with the word before it. */
export function words(text, lang) {
  return text.trim().split(/\s+/).filter(Boolean).flatMap((w) => { if (!dense.test(w)) return [w]; const out = []; for (const { segment, isWordLike } of new Intl.Segmenter(lang || undefined, { granularity: 'word' }).segment(w)) if (isWordLike || !out.length) out.push(segment); else out[out.length - 1] += segment; return out; });
}
/** For code that runs in the page. */
export const DENSE_SOURCE = DENSE;
