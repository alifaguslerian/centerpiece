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
| It could be anything | The angle hides the silhouette | Turn it until its outline alone tells you what it is |

## In the layout

| Symptom | Why | Fix |
| --- | --- | --- |
| It looks like a template | The words are beside the object | Go back to the relation. Do not add decoration |
| It feels crowded | A second idea crept in: a badge, a statistic, a second button | Remove it. The page is allowed to be empty |
| It feels empty | The object is too small | Make it larger, until it almost leaves the screen |
| The headline is cut off on some screens | Letters drawn into the picture reach into the bleed | `stage.keepInside(...)`, and a smaller size or a line break |
| Words float next to the thing they should touch | Text placed in `rem` or `vw` | Place it in `--u` inside `.cp-stage` |
| The nav vanishes over the object | The object passes under it | Calm the picture there, or give the nav the colour that works on the object |
| Good on wide, cramped on the phone | The wide layout was squeezed | Compose again. See `layout-and-phone.md` |
| The hyphen or the question mark looks broken | The display font drew it badly | Reword, or choose another font |

## In the process

- **Polishing too early.** Texture on a wrong silhouette is wasted. Stay in `--draft` until the outline is right.
- **Defending the first object.** Three rounds, then change it.
- **Trusting the checker.** It cannot see ugly.
- **Judging from the code.** You know what it is meant to be. Look at the image and describe what is there.
- **Copying the nearest gallery page.** Two pages with the same object, gradient or headline font are one page.
- **Checking only two screens.** The tablet and the short phone are where it falls apart.
