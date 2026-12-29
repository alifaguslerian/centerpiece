# Below the first screen

The first screen makes people stop. On its own it often leaves them with a question: what is this exactly, how does it work, why should I trust it? In blind tests, one-screen pages were remembered far better than ordinary ones, and still lost, because the visitor did not know what to do next.

## Does this page need it?

| Request | Answer |
| --- | --- |
| Home page, landing page, "fix my site" | **Yes.** Two to four scenes |
| Hero section, coming soon, launch teaser, login, 404, title screen | **No.** One screen, done well |

If the user said one screen, it is one screen.

## Scenes, not sections

A scene is one thought, set large, with room around it. Write down the questions a customer would ask at the counter, in the order they would ask them, and give each one a scene:

1. **What happens when I use this?** Show it, do not list features.
2. **Why should I believe you?** Show the work, the material, the care. Never invent numbers or quotes.
3. **What do I need to know?** Days, area, what to bring, what it costs. Only facts you were given.
4. **All right, how do I start?** The same action as at the top, in the same words.

Merge or drop what this business does not need. Four is the most.

## Keep it one world

- **The object goes on.** It is taken apart, turned over, seen closer, used up. Draw one or two extra pictures of its parts as layers with a `size`. Do not start a second object, and do not repeat the first picture.
- **The light goes on.** Later in the day, further down, deeper in. Let the colour of a scene follow from the one above. `render.mjs` prints the colour along the bottom edge of each picture: use it for the first scene, so there is no seam.
- **The same two fonts.** Headings in the display font, very large. Everything else in the body font.
- **Still no cards, no icons in circles, no lines, no rows of three.** Steps are sentences, one after the other, in large type. Facts are a sentence, not a table.
- **Change the composition.** Left, then right, then across. Two scenes with the same layout look like a template.

## One thing that works

One working part can replace a paragraph: a message that writes itself, a sound to play, a slider that shows the difference, a date that is really the next one. It must help a customer decide or act. Plain JavaScript, small, usable with a keyboard, and the page still makes sense without it. If you cannot think of one that helps, leave it out.

## The markup

After `</main>`:

```html
<section class="cp-scene" style="--cp-ground:#e05a3c">
  <h2>A piano slips a little every year</h2>
  <p>Weather does it, not you. …</p>
</section>
```

`.cp-scene` sets the padding, the large heading and a readable line length. Change `--cp-ground`, `--cp-ink` and `--cp-accent` on each scene. `check.mjs` measures the text in scenes as well. `gallery/hallam` is a complete example.

## Facts you do not have

Never show an empty box, a dashed line or "address here" to visitors. Leave the fact out, let the action lead to a person who knows it, and list it for the user.
