# Dear Nobody

Read this first. It overrides every older plan, bible, handoff and rulebook in this repo.

## What this is now

**A game.** On 22 December 2026 the owner chose to go back to Vi's street and build on it. The older rule that said "it is not a game" is retired.

**The game lives in `street/`.** Three plain files, no libraries, no build step: `index.html` (the page and fonts), `art.js` (how people, paper, chalk, handwriting and sound are made) and `play.js` (the game). **The whole design is in `street/DESIGN.md`. Read it before adding anything.**

`old/walk-36.html` is the earlier walk to school that the art came from. Keep it, don't build on it. `old/walk.html` is older still.

The website is still the Bea diary (`diary/`, built into the root `index.html`). Leave both alone unless asked. Their rules are in `diary/BEA-NOTES.md`.

## The idea

Vi, a dry, tired, emo teenager, writes to "dear nobody" while she waits for her friend. **You are Nobody.** You can only touch things. Over four mornings she finds out you're real.

- **One verb: touch.** Grab it, fling it, knock on it. No joystick, no buttons, no score.
- **You never control a person.** Only things. People decide what to do about it.
- **People blame whoever is closest to the evidence.** It can't be you. This is the core of the play.
- **People have habits you can see coming.** That's what makes a prank possible.
- **One scene is one fixed drawing** with everything on screen at once. Nobody walks away from a joke.
- **Everything answers.** No touch is ignored. Doing nothing is an answer too.
- **Funny first, then true.** Vi never explains how she feels.

The cast: Jess, her best friend, who is hiding something. Leo, a goof on a skateboard. Brad, at the bus stop, who calls her "morticia". Mrs. Kowalski, who watches.

## The look

Dark grey paper and chalk. The owner chose dark grey over brown on 22 December 2026. It should feel like a chalk drawing on a big sheet of dark sugar paper.

- The paper is plain and neutral grey (`--paper` in `index.html`, texture in `PAPERTEX` in `art.js`): fibres, flecks, two old folds. No brown tint. No facets, planks, gradients, glows or vignettes.
- People are coloured in with solid chalk and outlined in white. They are the brightest thing on screen.
- The street is rubbed on roughly with the side of the chalk. Far houses are one thin pale line.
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

Later. The owner wants the writing and the play finished first. New lines are silent handwriting with a little babble. The 295 old clips belong to the old walk's exact wording and are not in the repo.

## Where things are in `street/play.js`

| what | where |
| --- | --- |
| places on the street | `fit()`, `U()`, `P` |
| things: size, weight, bounce, material | `KIND`, `mk()` |
| how things move, land and get worn | `stepBod`, `hat`, `bonk`, `spill` |
| who gets blamed | `closest`, `kowBlame` |
| habits | `kowLoop`, `leoLoop` + `stepLeo`, `jessLoop`, `dogLoop`, `viLoop` (each is a generator you can interrupt with `run`) |
| what Vi writes, first time a thing happens | `jot(key, line)` |
| the "are you there" scene | `theAsk`, `listen`, `knocks` |
| the list at the end | `list()` |
| your finger | `down`, `move`, `drop` |

To check it: serve `street/` over http, look at 390x844, 375x640 and 1280x720. `tick(1/60)` steps the game, so a script can play it faster than real time.

## Next

Tuesday scene 1 is built. Waiting for the owner to play it. Then follow "Order" at the end of `street/DESIGN.md`.
