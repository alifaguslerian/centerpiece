# Test results

28 and 29 December 2026, with version 0.3 and Claude Opus 5.6 as the agent. Every request in this folder was given word for word to a new agent that knew nothing about the project, once with the skill installed and once without. Both sides had the same tools and could look at their own screenshots. We used the first result each time.

## Does it trigger?

Seven of seven page requests used the skill, including "my site looks like an AI template", which never mentions a landing page. The warehouse dashboard did not use it, as it should.

## Is it better?

Four other agents judged the seven pairs without knowing what was being tested. Half of them saw left and right swapped.

| | First version | After the fixes |
| --- | --- | --- |
| Would choose the page made with the skill | 9 of 28 | **19 of 28** |
| Would choose the page made without it | 19 of 28 | 9 of 28 |
| Skill page is more memorable | 27 of 28 | 23 of 28 |
| Skill page is clearer about what to do | 0 of 28 | 0 of 28 |

| Request | Judges for the skill, first version | After the fixes |
| --- | --- | --- |
| Data backup | 4 of 4 | 4 of 4, same page |
| Fix a generic site | 4 of 4 | 4 of 4, same page |
| Short film festival | 1 of 4 | 4 of 4 |
| Slow hiking club | 0 of 4 | 4 of 4 |
| Student budget app | 0 of 4 | 3 of 4 |
| Watch repair | 0 of 4 | 0 of 4 |
| Home sourdough | 0 of 4 | 0 of 4 |

![The seven pairs. In each pair, without the skill on the left and with it on the right](../docs/blind-test.webp)

## What a person said

The project's owner voted on the same seven pairs, without labels, and chose the page made with the skill **4 times out of 7**. That is a coin toss. He was not a neutral voter: he had seen some of the pages before.

He disagreed with the judges on three pairs, and his reasons were better than theirs:

- **Data backup.** All four judges chose the shredded sheet of paper. He saw French fries. At thumbnail size, so do we.
- **Slow hiking club.** All four judges chose the snail with a mountain on its back. He trusted the page with a real mountain more, because a mountain is what people come for.
- **Watch repair.** No judge chose the skill. He found the two pages equally good, and picked it.

On the bread he voted for the other page, but wrote that the skill's page looked more like bread, so that vote may have been a slip.

This led to two new rules, *believable comes before clever* and *what else could it be?*, and to a thumbnail of the picture alone that agents must look at first. **These changes have not been tested with new runs yet.**

## What the first round taught us

The pages were remembered and not chosen. Visitors could not tell what the business was, the action was a line of coloured text, and nothing came after the first screen. The skill now asks for a sentence that names the business, a real button, and two to four scenes below the first screen of a home page. The agents' own complaints led to the lettering recipes, pictures in shaders, close-ups, and a stricter checker.

## Another agent, another model

The owner then gave the seven requests to a different AI, with version 0.3.1. The ideas were believable and the headlines were readable. The pictures were weaker, and alike:

| Average of seven first screens | Other AI | Ours | Gallery |
| --- | --- | --- | --- |
| Lightness | 0.43 | 0.66 | 0.67 |
| Colour | 0.16 | 0.36 | 0.28 |
| Nearly black | 39% | 7% | 10% |

Four of the seven used the same headline font, and most had cream words and an amber button on a dark ground. Version 0.4.0 answers with a hand of choices for each business, five working starting objects, six measured layouts, and a checker that refuses an unfinished plan and points out the house look.

## The same AI again, with newer versions

The owner compared new pages with the 0.3.1 pages from the same AI and the same request, side by side and without labels. One run for each request.

| Request | Version | Chosen |
| --- | --- | --- |
| Home sourdough | 0.4.0 | The new page |
| Data backup | 0.4.0 | **The old page.** The object was small, and the layout was still the one of the starting object |
| Data backup | 0.5.0, unfinished | The new page |
| Watch repair | 0.5.0, unfinished | **The old page,** by a little. Both watches looked like toys, which costs trust |
| Data backup | 0.5.0 | No choice: both |
| Student budget | 0.5.0 | No choice: both |

The first loss led to layouts that follow the real outline of the object. The second led to the recipe for real metal. The owner had already seen the old backup page before its second round, so that vote was not fully blind. With 0.5.0 the owner liked the fonts, the words and how they were set, and called the objects half-hearted. The numbers agree. The keys covered 7% of the screen, where the gallery's median is 29%. Every page this AI had made since 0.4.0 had a blue ground, three of the last four had the same layout, and neither page used the ready-made effects. The skill had offered all of it, and offering was not enough.

Version 0.6.0 therefore moves these choices into the tools: the light is mixed instead of listed, one layout is dealt instead of three, and a moment is drawn from the start. Pages we built from the defaults alone differ clearly from each other. That proves little, because we built them.

## Version 0.6.0, with two other AIs

The owner gave two requests to Gemini and to the free GitHub Copilot, one run each, and looked at the results without a second page to choose from. So this is an opinion, not a vote.

| Request | AI | What happened |
| --- | --- | --- |
| Short film festival | Gemini | Liked. A large metal reel on a peach ground |
| Slow hiking club | Gemini | Liked. A pile of stones over 45% of the screen, on green |
| Short film festival | Copilot Free | **The skill was not used to the end.** An ordinary page |
| Slow hiking club | Copilot Free | Liked for its colour, font and layout. The mountain itself is plain |

![Three pages made with the skill: a film reel and a pile of stones by Gemini, a mountain by Copilot](../docs/other-agents.webp)

No page was blue, and no two shared a layout or a font. None used an effect: each plan says why its page is still.

The failure was ours. Copilot had read the instructions and tried twice to build the page, but the setup was still downloading a browser, which took 14 minutes, although the computer had Chrome. In the end it wrote a page by hand. It also turned out that its second page was delivered as a half-size draft, with older light than the scene described, and that no check had noticed.

Two outside audits of 0.6.0, by Gemini and ChatGPT, then found that `new.mjs` and `export.mjs` could overwrite or delete a user's files. Version 0.7.0 repairs all of this, and `tests/` holds each case.

## The failed run again, with version 0.7.0

The film festival request went to Copilot Free once more. The setup took five seconds, and this time it followed the skill to the exported website in about 15 minutes. The checker stopped overlapping words, a pale button and one that the keyboard could not reach.

**The picture is still bad.** It was meant to be a film reel and looks like a lunch tray: its circles were typed by hand as curves and came out dented. The headline broke after one word, a quarter of the screen was empty, and the button led back to the same page.

Part of that is the model, which looked at its picture and was content. Part of it was the skill, whose flat starting object taught it to type curves. Version 0.7.1 therefore has exact circles, bands, slices, teeth and holes, breaks lopsided headlines anew, and reports an action that leads nowhere. We drew the same parts with the new shapes ourselves and got a reel, which shows that the tool works, not that another AI will use it. No other AI has used the new shapes yet.

A second round of the two audits found two narrow ways in which an export could still delete a file, and several smaller faults. Version 0.7.2 repairs them, each with a test. **No other AI has made a page with 0.7.2 yet.**

Some of the owner's other skills were installed during the first Copilot runs and were read as well, so those pages are not the work of this skill alone.

## What it still does badly

- **Clarity.** The judges found the ordinary page clearer every single time, even when they preferred the other one.
- **Food that should look delicious.** The bread was compared to a plate, a pie and a varnished board.
- **An object that hides letters.** The snail covers the tops of the headline, although the skill says not to. The checker missed it, because of a bug that skipped some headlines altogether. It catches it now.

## Read these numbers with care

- The judges are the same model as the makers. They may share its taste. Only one person has voted, and he owns the project.
- Seven requests is a small test. A different day could give a different score.
- The five failed requests were repeated after the fixes, with the same words. The ordinary pages were not made again. That favours the second round.
- Two requests appeared as examples in the first version of the instructions. The examples were replaced and the runs repeated, before any judging.

## Run it yourself

Each folder here has a `prompt.md`. Start a new session for each one, paste the text under the settings block, and do not mention the skill. These are real runs and use your quota: one page took an agent about 155,000 to 270,000 tokens.
