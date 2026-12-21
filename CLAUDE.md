# Dear Nobody

Read this first. It overrides every older plan, bible, handoff, agent file and rulebook in this repo. *The Gary Situation*, the toys, the gates, the lie counter and the chapter plan are retired. Don't take tasks or rules from them.

## What this is

An animated diary. You open it, turn the pages, and it plays. **It is not a game: no choices, puzzles, toys or gates.** If something touchable ever comes back, it changes nothing in the story.

It's the diary of Bea Poole, 14, tall, awkward, called "beanpole" at school.

**The finished example is `wednesday/`.** The owner watched it and said "that's amazing exactly". Watch it before you write anything. When this file and that page seem to disagree, copy the page.

## The one idea

**Bea writes one thing. Her drawing does another.**

There are two characters: Bea, whom we only see as a hand and handwriting, and the drawing of her. Bea says she's fine. The drawing shows what really happened. They fight over the page, and over the pen.

- The drawing never talks and never writes words. She acts, and she draws.
- The words never describe what the drawing is doing. If both say the same thing, cut the words.
- They can swap sides. On Wednesday the drawing is the honest one until "and i said", and then she's the one trying to hide it.
- They're the same girl, so they always end up a little closer.

## What makes a page work

1. **One small, true, embarrassing thing happened.** Wednesday: he said "he likes you" about his lizard, and she said "you too". No big plot, no lesson, no lost pet.
2. **Bea denies it in the first line.** "nothing happened today."
3. **The drawing takes over.** At some point she takes the pen and draws something herself. This is the heart of it, and what she draws is always different.
4. **What she draws is the joke.** "it was a normal table" gets a table so long that Otis is a speck at the far end. Draw the feeling, exaggerated, as a thing.
5. **Each action causes the next.** The long table means she has to haul him back in. The hole is there because she needs to hide.
6. **Stop dead after the punchline.** Nobody moves. A blink. She looks at him, then at you. Don't fill it.
7. **End warm and small.** No moral. Nobody explains what they learned.

Before building, write the page as a short script of written lines and *(what the drawing does)*. If the words alone are funny but the drawing adds nothing, start again.

## How to think up a page

This is how Wednesday was found. Use the thinking, not the results.

1. **Start with the moment she'd least want written down.** Not a theme, not a plot. "He said 'he likes you' and I said 'you too'."
2. **Ask what she'd write to avoid it.** "nothing happened today."
3. **Ask what it felt like, then make that a real thing on paper.** Lunch felt far apart, so the table is enormous. She wanted to disappear, so there's a hole.
4. **Take each thing literally and see what it causes.** The drawing has the only black pen, so Bea is stuck with the red one, so she complains about it. The table is too long, so someone has to pull him back.
5. **Look for the moment they'd swap sides.** The drawing had told the truth all page. What would make even her want to hide it? That gave the best beat: she scribbles out Bea's words.
6. **Find an ending nobody asked for that was there all along.** "move over." was Bea talking to her drawing. She makes room, and Otis gets in too. His "ok." comes from Tuesday.
7. **Throw out the first idea if you've seen it before.** The first plot for this story was a lost pet, a lie, a confession and a lesson. The owner called it generic and boring, and was right.

Test: tell it in one breath. "She said 'you too' about a lizard, so her drawing dug a hole and got in." If that isn't funny or a little painful, find another moment.

**Don't make Wednesday again.** No second giant table, no second hole, and she can't steal the pen the same way each time. Maybe Bea hides the pen. Maybe the drawing refuses to be drawn, or won't come out, or is kinder than Bea deserves. Change the shape of the page too: some are loud, some are nearly empty, some are short. What stays the same is the two of them, and that the drawing can't lie for long.

## Bea's voice

Lower case, short, dry, defensive. She corrects herself. She's funny because she's trying not to tell you.

- Like her: "hey. that's my good pen." / "it was a normal table. a NORMAL table." / "i'm taller in real life. it doesn't help."
- Not her: explaining a feeling, being wise, being quirky on purpose, summing up.

About ten short lines a page. Otis is easy-going and says very little. His word is "ok."

## The look

Keep it exactly as it is in `wednesday/`: warm tan lined paper, black ink, her handwriting, scribbled-in hair and jeans, glasses too big for her face.

- One black pen. Red is only the pen she's left with, or crossing out.
- No gradients, glows, particles, confetti, UI, buttons, instructions or captions.
- Everything visible was drawn by a pen. New things appear stroke by stroke, with the pen touching the line.
- She has weight: crouch before a jump, bend on landing, hair arriving late, eyes moving before the head.
- Her hand really holds the pen, and really touches what she pulls or draws. Check this up close.

## How to work with the owner

- **One page at a time.** Build it, show it, stop. Wait for the reaction before starting another.
- **Never add to fix.** The project went bad when "make it better" was answered with more mechanics, more systems and more length. If a page is weak, cut it or replace the idea.
- **Examples show a feeling.** Don't build them literally. Say in one line what you think they want, then make it.
- **Show, don't describe.** They decide from something they can watch. No long plans, pitch documents or option lists.
- Don't launch teams of agents, write bibles or run review rounds unless asked.
- Don't change a page they love, including `wednesday/`, unless they ask.
- Ask before publishing or pushing to `main`.

## How Wednesday is built

One canvas, one timeline, no libraries. Edit `wednesday/src/game.html`, never `wednesday/index.html`, which is generated.

```
python3 wednesday/tools/build.py                                   # makes index.html
node wednesday/tools/strip.js /tmp/a "K.leap" "K.land" 12 6 310    # 12 frames of a moment, in /tmp/a.png
node wednesday/tools/live.js wednesday/index.html                  # plays it in real time at phone size, reports errors
```

The two `node` tools need Playwright with Chromium.

Everything for this page is in the block that starts `// ---------- WEDNESDAY`:

| part | what it does |
| --- | --- |
| `buildWed()` | the script: what is written and drawn, in order. `TXT` writes a line, `W` waits, `K.name = TEND` marks a moment |
| `poseW(t)` | her acting, as a function of time, hung on the `K` moments |
| `HS()` | a stroke drawn with the pen in **her** hand. `toTip()` puts her arm and the pen on it |
| `drawOtisW`, `drawTable`, `drawLizW` | the others and the props |
| `heldPen`, `herPenDraw` | the pen while she has it, and when she throws it |
| `musW`, `sfxW` | which music plays when, and the noises |

The file still holds the older Monday and Tuesday code, because Bea's body, the hand, the paper and the sound live there. Leave it alone.

For a new page, copy `wednesday/` to a new folder and replace that block. Then look at frames of every fast moment before showing anyone: still pictures catch floating pens and hands that miss.

## Still missing

- **Bea's voice on Wednesday.** The new lines only have babble sounds. Her recorded voice is **Leda** (Gemini TTS, American). Read each line dry and close, like she's muttering while she writes. Ask the owner before spending anything on it.
- When recordings go in, writing takes as long as speaking. The `K` moments move by themselves, but the small timings inside `poseW` need checking again.
- **The sound hasn't been checked by ear.** Ask the owner how it sounds.
