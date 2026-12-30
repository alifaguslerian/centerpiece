# Working on Centerpiece

This is for people and agents who change the skill itself. If you only want to make a page, read `skills/centerpiece/SKILL.md`.

Everything in `skills/centerpiece/` lands on people's computers, and nothing else does. Notes for maintainers, test requests and finished artwork stay outside it, or they leak into somebody's landing page. That is also why there is no `CLAUDE.md` here.

## Set up

```sh
npm run setup
node skills/centerpiece/scripts/check.mjs gallery/tungku      # should end with "Nothing is broken"
npm test                                                      # about four minutes
```

## How it fits together

The first rows are inside `skills/centerpiece/`.

| Part | What to know |
| --- | --- |
| `SKILL.md` | The only file an agent surely reads. Keep it short. Every rule has its reason beside it |
| `references/` | Read one at a time, when a step asks for it |
| `scripts/choices.mjs` | Fonts and layouts that `new.mjs` deals out. One layout is meant to be used, the second is a spare: with three to choose from, every agent took the same one. The business name is the seed, so the same name gets the same hand. Fonts are labelled by feeling, layouts by the shape of object they suit |
| `scripts/languages.mjs` | Which letters a text needs, which fonts have them, and words in writing without spaces. If a font joins the hand, add it to `COVERS`: [api.fontsource.org](https://api.fontsource.org/v1/fonts/prata) lists its subsets. `fit.mjs` composes pages from right to left in a mirror |
| `scripts/light.mjs` | Mixes gradient, ink and button from the object's colour and the business name. There is no list of palettes, because agents copied the same pale blue from it. Blue comes to one business in five |
| `scripts/moments.mjs` | What may happen to an object, by its material, and the line of code that draws it |
| `scripts/compose.mjs` | The eight layouts and their variants. Pure arithmetic: it gets an outline, letters and boxes, proposes placements and keeps the best |
| `scripts/fit.mjs` | Measures the object (`silhouette.mjs`), the letters and the nav in the browser, asks `compose.mjs`, and writes the answer into the page. `new.mjs` uses it too |
| `scripts/new.mjs` | Prints a hand, or builds a working page from the choices. It builds in a temporary folder and never writes into one that is in use |
| `scripts/setup.mjs` | Installs Playwright and finds a browser. `launch()` in `lib.mjs` decides which |
| `scripts/site.mjs` | Follows the links of a page, and knows whether its pictures are drafts or older than `scene.js` |
| `scripts/export.mjs` | Builds the website elsewhere, opens it on its own, and only then copies it. It replaces nothing that it did not write |
| `scripts/words.mjs` | Boxes around every letter and button on the first screen, for all screen sizes. `render.mjs` gives them to scenes that use `scatter`, and writes where the pieces landed to `pieces.json` |
| `assets/scenes/` | The five starting objects. `/*VIEWS*/`, `/*GROUND*/` and `/*SHADE*/` are filled in by `new.mjs` |
| `engine/` | Runs in the browser while drawing. Visitors never download it, except `page.css` |
| `engine/shapes.js` | Exact parts for flat drawings, as path strings. The starting object `graphic.js` shows them, because agents copy what is there |
| `scripts/check.mjs` | What can be measured. `picture.mjs` holds the numbers about light, colour, size and empty space |
| `gallery/` in the skill | Copies of each `scene.js`, two whole pages and one overview, for agents to learn from. Never edit them: `npm run examples` writes them |

The rest stays in the repository.

| Part | What to know |
| --- | --- |
| `gallery/` | 27 finished pages. The drawings are committed, the screenshots are not |
| `evals/` | Eight test requests and the results |
| `tests/` | What must never happen again: lost files, broken exports, an incomplete skill |
| `website/` | The front page of the [online gallery](https://alifaguslerian.github.io/centerpiece/) and a photo of every page. `tools/website.mjs` joins them with `gallery/`, and GitHub publishes the result after each push to main |
| `tools/` | `examples`, `gallery`, `starters` and `recipes` write pictures and copies again (`npm run recipes -- --check` only looks); `sheet` compares many pages |

## After a change

| You changed | Run |
| --- | --- |
| Anything | `npm test` |
| `engine/`, or code in `references/drawing-*.md` | `npm run recipes`, then look at `references/recipes-*.webp` |
| `engine/` | Copy a gallery page that uses it, render the copy, and compare it with the original |
| A page in `gallery/` | `npm run examples`, `npm run gallery` for the overview, and `npm run website -- --photos <page>` for the online gallery |
| `website/` | `npm run website -- --look`, then open it wide and as a phone |
| `scripts/check.mjs` or `page.css` | `check.mjs` on all 27 gallery pages. None may show an `x` |
| `choices.mjs`, `compose.mjs`, `fit.mjs`, `new.mjs` or a starting object | Build each layout with a narrow font and a wide one, a short headline and a long one. Then `npm run sheet -- <folder>` puts them in one picture |

Always open the pictures. Every serious mistake in this project passed the checks.

## Rules that keep the skill honest

- **Quality belongs in the tools.** Many different agents use this, small ones too. If one skips a rule, do not write the rule larger: make the script do it. Pages made by whoever wrote the skill prove nothing.

- **The test requests stay out of the instructions.** Never use a business or an object from `evals/` as an example in `SKILL.md`, `references/`, `scripts/` or `assets/`. It happened twice, and the runs had to be repeated.
- **A page made to test the skill never sees `evals/`.** Test with the packed version, which leaves that folder out, in a folder outside this repository.
- **Fix causes, not test cases.** If one page fails, ask what in the instructions allowed it.
- **`RESULTS.md` keeps the losses.** Say what was not tested.
- **Fonts need an open licence,** and the licence file goes beside the font. `font.mjs` does this.
- **A layout never covers a letter.**

## Traps

- GLSL cannot choose a struct with `? :`. Use `if (…) return …;`.
- A picture that covers everything grows fast in size. Limits are 300 KB wide and 250 KB tall. Lower `quality` before `scale`.
- `check.mjs` cannot read letters drawn into a picture.
- `README.md` is written by hand now. If a gallery page is added, add its picture to the table in README.md, place it in `tools/gallery.mjs` and `tools/website.mjs`, then run `npm run examples`, `npm run gallery` and `npm run website -- --photos <page>`.

## Release

1. Raise `version` in `skills/centerpiece/package.json` and commit.
2. `npm run pack` writes `centerpiece.skill` from the last commit. Uncommitted changes are not in it. It is `skills/centerpiece/` and nothing else. Claude accepts at most 200 files.
3. Unzip it somewhere else and build one page with it.
4. Write what changed into `CHANGELOG.md`, push, and make a release on GitHub with `centerpiece.skill` attached.
