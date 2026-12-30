# How the words and the object need each other

Choose the relation before you draw. It decides the camera, the empty space and the length of the headline.

`new.mjs` and `fit.mjs` build eight of these for you, placed along the real outline of your object. Each has a few variants, and the phone version is composed on its own. The rest of the catalogue you place yourself.

| Relation | Variants |
| --- | --- |
| `splits` | `down`: the first part high, the second part low; `up`: the first part low, the second part high; `aside`: the object stands off centre and leaves through the bottom, so one part gets more room |
| `letter` | `line`: the word fills one line; `low`: the word lies low, and the object grows up out of it; `grown`: the object outgrows the other letters; `stack`: the word goes down a step in the middle, larger than ever |
| `giant` | `right`: leaves through the lower right corner; `left`: leaves through the lower left corner; `below`: the headline runs across the top, and the object rises from the bottom beneath it; `above`: comes in from the upper left, and the brand moves to the right |
| `stands` | `right`: on the right end of the headline, the sentence under it; `left`: on the left end, and the sentence follows the headline on the right; `middle`: in the middle, all words centred; `storeys`: on the second line, beside the first |
| `face` | `middle`: object in the middle; `rising`: the object rises from the bottom edge |
| `curves` | `rising`: the object rises from the bottom, the words go over it; `right`: the object leaves on the right, the words climb its shoulder; `left`: the object leaves on the left, the words run down its shoulder; `smile`: the object is whole, and all words hang under it |
| `hangs` | `middle`, `left`, `right`: the object comes in through the top edge, and the headline lies large beneath it or beside its end. No shadow on the floor |
| `column` | `left`, `right`: one word on each line, very large; the object fills the other side and may leave through any edge |

`face` needs an object that is calm and even in the middle. The checker measures the contrast there: make that part of the object plainer, lighter or darker until it passes.

## The catalogue

| Relation | How it works | Gallery | Watch out for |
| --- | --- | --- | --- |
| **Becomes a letter** | The object replaces a letter it already looks like. Round is only O or 0, very slender is I, l or 1. `fit.mjs` compares the two shapes and refuses the rest | bolong, hallam | The word must still read. Give the `h1` an `aria-label` |
| **The words are the object** | The letters are made of the material: tubes, thread, smoke | warung-malam, tenun | Keep the real `h1` in the HTML with class `cp-drawn` |
| **Part of the material** | The words are buried in the object or lit by it | kawah | The words need the strongest contrast on the page |
| **Becomes the page** | The screen itself is the object: a stamp, a ticket, a label | sahabat-pena | Leave a margin so its edge is visible |
| **Splits** | The object stands between two words | gelato-nona, tungku | Never cover a letter. Use the narrowest part of the object as the gap |
| **Frames** | The words sit in a hollow | akik | The hollow must be calm and even |
| **Embraces** | Two parts hold the words from both sides | kolam | Two short words at most |
| **Shelters** | The object is a roof and the words stand under it | rimba | The words take the light of the place they stand in |
| **Hangs over** | Something reaches down and fades where the words begin | palung | Fade it out before the letters |
| **Stands on the words** | The headline is the ground, the slope being climbed, or the ground just left | layang | One long line works better than two |
| **Curves** | The words follow the outline | mentari | About 25 letters at most. Generous letter size |
| **Divides the world** | A natural edge cuts the sentence, and the meaning, in two | kutub | Both halves must mean something different |
| **Dark side** | The words lie on the unlit part of the object | purnama | Measure contrast where the light begins |
| **Cropped giant** | The object is so big that it leaves the screen, and the words answer from the opposite corner | peras, seduh, lantai-dua | What remains must still be recognisable |
| **Enters from the edge** | The object grows or drips in from outside | lebah-rimba, merak | The nav must stay readable on top of it |
| **Landscape** | One word as wide as the horizon | kafilah | Only for four to six letters |
| **Full texture** | The material fills the screen, and the words lie in its darkest fold | kakao-kita, rintik | Darken that area in the drawing, not with a box |

The words made of the material are the most tempting of these, and cannot be edited later. Take that one when the material really makes letters in life, not out of habit.

Text beside the object is what is left when none of these fit. If you end up there, write in `PLAN.md` why every other relation failed.

New relations are welcome. The test is the same: move the object, and the words should look lost.

## Which one suits which object

- **Round:** becomes a letter, curves, cropped giant, frames
- **Tall and narrow:** splits, shelters, hangs over
- **Wide and low:** stands on the words, landscape, divides the world
- **No outline, only material:** full texture, part of the material, the words are the object
- **Flat, made of paper or cloth:** becomes the page, the words are the object

## The markup for each

Everything fused to the object goes inside `.cp-stage` and is placed in page pixels, so it scales with the picture. `layout-and-phone.md` explains the units.

**One block at a point.** Most relations need only this.

```html
<div class="cp-stage"><div class="at words"><h1 class="cp-headline">Two<br>words</h1><p class="cp-line">…</p></div></div>
```

**Two words with the object between them.** Pin each word to its own side of the gap, so a longer word grows outward and never into the object.

```css
.cp-headline{left:0;top:0;width:100%;height:100%;pointer-events:none}
.cp-headline span{position:absolute;top:calc(478*var(--u));font-size:calc(100*var(--u));white-space:nowrap}
.cp-headline .a{right:calc(966*var(--u))}  /* ends 966 px from the right edge of the stage */
.cp-headline .b{left:calc(966*var(--u))}
```

**An object as a letter.** Draw it as its own layer with a `size`, then set it in the line like a character.

```html
<h1 class="at cp-headline" aria-label="Bolong"><span>B<img src="art/pink.webp" alt=""></span>…</h1>
```
```css
.cp-headline img{width:.7em;height:.7em;vertical-align:-.115em}
```

**Along a curve.** Use SVG text, with one `svg` for wide and one for tall. See `gallery/mentari/index.html`.

**On a slope.** SVG text on a straight, sloping path: `<path id="hill" d="M40 850L1580 470"/>`. Make the path longer than the words, because letters past its end vanish without a warning.

**Letters drawn into the picture.** `drawing-lettering.md` has the method and recipes for cut, stitched, printed, written and torn letters. In the HTML, write `<h1 class="cp-headline cp-drawn">` with the same words. People who cannot see the picture, and search engines, read that one. `check.mjs` cannot see drawn letters, so judge them yourself.

**An object in front of the words.** Give `scene.js` a second layer with the same `views` and no background, for example `front`. It is saved as `front-wide.webp` and `front-tall.webp`. Place it after the stage, and it lines up by itself, because both pictures share the same coordinates:

```html
<picture><source media="(max-aspect-ratio:1/1)" srcset="art/front-tall.webp"><img class="cp-art" src="art/front-wide.webp" alt="" style="pointer-events:none"></picture>
```

Cover the edge of a letter, never its middle. The checker does not know that a letter is covered, so read the word yourself.
