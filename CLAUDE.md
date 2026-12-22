# Dear Nobody

Read this first. It overrides every older plan, bible, handoff and rulebook in this repo.

## What this is now

**A game.** On 22 December 2026 the owner chose to go back to Vi's street and build on it. The older rule that said "it is not a game" is retired.

**The game lives in `street/index.html`.** One file, one canvas, no libraries. Edit it directly. It is built on version 36 of the Vi walk, which the owner supplied; `old/walk.html` is version 18, much older. Don't use it.

The website is still the Bea diary (`diary/`, built into the root `index.html`). Leave both alone unless asked. Their rules are in `diary/BEA-NOTES.md`.

## The idea

Vi, a dry, tired, emo teenager, writes to "dear nobody" on her way to school. **You are Nobody.** Nobody can see you, but you can touch anything on her street, and what you do has consequences. Vi gets blamed.

- **One verb: touch the world.** Grab it, fling it, poke it, draw on it. No joystick, no buttons, no score.
- **You never control a person.** Only things. People decide what to do about it.
- **Vi walks to school by herself.** She stops to look when you mess with something. Tap the street to send her somewhere.
- **Everything answers.** No touch is ignored. Doing nothing is also fine.
- **The world runs on rules** (wet, asleep, startled, mad, in love, blamed) and they chain. Prefer a new consequence to a new scripted scene.
- **Funny first, then true.** Vi never explains how she feels.

The cast: Jess, her best friend, who is hiding something. Leo, a goof on a skateboard. Brad, at the bus stop, who calls her "morticia". Mrs. Kowalski, who watches.

## The look

Brown paper and chalk. It should feel like a kid's chalk drawing on a big sheet of kraft paper.

- The paper is plain kraft: fibres, flecks, two old folds. No facets, planks, gradients, glows or vignettes.
- People are coloured in with solid chalk and outlined in white. They are the brightest thing on screen.
- The street is rubbed on roughly with the side of the chalk. Far houses are one thin tan line.
- Coal black is for Vi's hair and clothes, faces' features and the road. Violet is Vi's. Red is for crossing out and lips.
- The top of the page is for her handwriting. Keep it quiet.
- Words never cover a face.

## How to work with the owner

- One thing at a time. Build it, show it, stop, wait for the reaction.
- Show something playable. No long plans or option lists. Short, plain replies.
- If something is weak, cut it or replace the idea. Don't add systems to fix it.
- Examples show a feeling. Don't build them literally.
- Nobody has checked the sound by ear except the owner. Say so.
- `main` is the live website. Ask before pushing to it. Ask before spending money on voices.

## Voices

295 recorded clips (Vi and the cast) are packed in `street/voices.json`, as `{ key: base64 mp3 }`. The key comes from the exact wording of a line (`voKey`), so changing a line's words loses its clip. The file is not in the repo until the owner says it can be public. Without it the game still runs, silently written.

## Where things are in `street/index.html`

| what | where |
| --- | --- |
| colours | the CSS variables at the top, `COAL`, `SKIN` |
| paper, chalk grain, rubbed chalk, sky | `PAPERTEX`, `SKIP`, `rubTex` / `rubIn`, `drawSky` |
| size of the page on a phone or computer | `fit()` |
| the people | `drawVi`, `drawJess2`, `drawLeo2`, `drawBrad2`, `drawKow2` |
| what happens as she walks | `STORY.triggers`, `STOPS`, `WISHES` |
| things you can grab | `allHops`, `mkBod`, `initToybox` |
| the rules that chain | "the rules", after "the living block" |

To check it: serve `street/` over http, open at 390x844 and at 1280x720, and look at stills of what you changed.

## Next

1. The look: waiting for the owner's reaction.
2. The first minute: more things worth grabbing, with weight and a sound each.
3. Blame: Vi pays for what you did, on the spot.
4. That night's diary page, written from what you actually did.
