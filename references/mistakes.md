# What goes wrong

All of this happened while the gallery was being made. Look for the symptom, not the cause, because the symptom is what you can see.

## In the picture

| Symptom | Why | Fix |
| --- | --- | --- |
| The jellyfish is smiling | Two bright spots above a curve read as a face | One glow. Break the symmetry |
| Craters look like bumps | Light from below | Keep the light above, on the phone version too |
| Dunes have saw teeth | The ray steps are too long | Lower the step. The shape is fine |
| Smoke looks like bubbles | Round puffs with clean edges | Bend them with noise and fade the edges |
| Ice looks low-poly | Only flat cuts | Wear them down with noise and add cracks inside |
| The object looks pasted on | Its light does not match the gradient | Tint `sky` and `ground` with the page's colours, add a contact shadow |
| Expensive detail, and it still looks cheap | No clear highlight | One sharp, bright reflection before any more texture |
| The colours are burnt out | Sun, sky and highlight all at full strength | Lower `sky` first, then `sun` |
| A grey fringe around a cut-out edge | The shadow was drawn from a shape with holes in it | Draw table, shadow, paper and print separately, in that order |
| Carved letters look piped on | The dark wall is on the wrong side | In a cut, the wall nearest the light is dark |
| A drawn word says something else | It was broken over two lines, or a crack crosses a letter | Read every line on its own, aloud. Break it elsewhere |
| At first glance it is a different thing | Its colours and rough shape belong to something more familiar | Check `shots/glance.png`. Change the colour or the crop before the detail |
| Funny, but nobody would hire them | The joke replaced what people come for | Show the real thing from an unusual angle |
| Metal looks like yellow plastic | One flat colour, nothing to mirror | `metal(…)` with polish above .7, rounded edges that catch the lamp, a dark `ground` |
| It looks like a toy, and people have to trust it | Soft reflection, fat edges, pure colours, one finish on every part | **Real metal** in `drawing-surface.md`. For a cheerful business, leave it |
| The surface looks like worms or crumpled foil | One noise at one size, stretched or too strong | Two sizes, one coarse and one fine, in `relief`, at a third of the strength |
| Holes and pores look printed on | They were painted, not dug | Put them in `relief` or cut them out of `shape`, and vary the size |
| Patches or facets on something round | The step is too long, or the shape has hard cuts | `step: .6`, and `smax` instead of `max` |
| Food does not look edible | Gloss all over, one flat brown | Mostly matte with a few small highlights, three or four browns, crumbs and broken edges |
| A turned object spells nonsense | It carries lettering, and the phone version rotated it | Turn the object without its lettering, or move the light and the crop instead |
| Two pieces side by side became the eyes of a monster | Equal pieces above a curve, a drip or a rim | Move one, and make it smaller |
| Juice looks like blood | Dark red that runs down or lies in a pool | A lighter red, fewer runs, no pool |
| Loose pieces look like confetti | They have no cause, or the object does not show it | One sentence for all of them, and a mark on the object. See The moment in `choosing-the-object.md` |
| It could be anything | The angle hides the silhouette | Turn it until its outline alone tells you what it is |

## In the layout

| Symptom | Why | Fix |
| --- | --- | --- |
| It looks like a template | The words are beside the object | Go back to the relation. Do not add decoration |
| It feels crowded | A second idea crept in: a badge, a statistic, a second button | Remove it. The page is allowed to be empty |
| People remember it and still do not act | The picture is clear, the business is not | Name the trade in the sentence, make the action a button, answer the next question below |
| It feels empty | The object is too small | Make it larger, until it almost leaves the screen |
| The headline is cut off on some screens | Letters drawn into the picture reach into the bleed | `stage.keepInside(...)`, and a smaller size or a line break |
| Words float next to the thing they should touch | Text placed in `rem` or `vw` | Place it in `--u` inside `.cp-stage` |
| The nav vanishes over the object | The object passes under it | Calm the picture there, or give the nav the colour that works on the object |
| Covered letters | An object in front of the words hides their tops | Letters are recognised by their upper half. Cover feet, never tops |
| Good on wide, cramped on the phone | The wide layout was squeezed | Compose again. See `layout-and-phone.md` |
| The hyphen or the question mark looks broken | The display font drew it badly | Reword, or choose another font |

## In the process

- **Starting from an empty file.** The first hour then goes into light and shadow that `new.mjs` already gives you.
- **The house look.** Dark ground, cream serif, amber button, object on the right. Seven different businesses came out nearly the same this way.
- **Polishing too early.** Texture on a wrong silhouette is wasted. Stay in `--draft` until the outline is right.
- **Defending the first object.** Three rounds, then change it.
- **Trusting the checker.** It cannot see ugly.
- **Judging from far away.** A texture that is wrong for the material, a seam through a letter: these show in a close-up. Use `render.mjs <page> --crop 400,300,500,280`.
- **Judging from the code.** You know what it is meant to be. Look at the image and describe what is there.
- **Copying the nearest gallery page.** Two pages with the same object, gradient or headline font are one page.
- **Checking only two screens.** The tablet and the short phone are where it falls apart.
