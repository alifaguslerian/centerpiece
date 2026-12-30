# Changelog

## 0.7.3

- **`fit.mjs` works when the skill is installed as a link,** as `npx skills add` may do. Before, it did nothing and did not say so, and the words were never set against the new object.
- A page cannot be made inside the skill through such a link either.

## 0.7.2

The first public release.

- **Exports are careful with your files.** A file that was in the folder before stays yours, even if it is the same as ours, and nothing outside the folder is ever touched.
- **Exports are leaner.** Pictures that no page uses stay behind, and the icon in the browser tab is a few kilobytes instead of up to 100.
- **Every font needs its own licence** beside it before a page passes.
- **Installed inside a project, the skill keeps its `node_modules` out of git.**
- **Commands that a script prints can be pasted anywhere.** They carry the full path.
- The checker leaves other people's `report.json` alone, and says so when a page is not one of ours.

## 0.7.1

- Exact circles, bands, slices, teeth and holes for flat drawings, in `engine/shapes.js`.
- Lopsided headlines are broken where the halves are alike.
- A button that leads nowhere is reported.

## 0.7.0

- `new.mjs` and `export.mjs` no longer overwrite or delete your files. A finished website is opened on its own before it is copied.
- One setup command that uses your Chrome or Edge.
- The skill moved to `skills/centerpiece`, so an install brings about 90 files instead of 442.
- Fonts with all the letters of your language, and pages composed from the right for Arabic and Hebrew.
- An honest path for agents that cannot open images.

## Before that

0.1 to 0.6 were made and tested in the open. What was tried, and what failed, is in [evals/RESULTS.md](evals/RESULTS.md).
