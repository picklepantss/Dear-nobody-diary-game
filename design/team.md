# The team and how a chapter gets made

Who owns what on Dear Nobody: The Gary Situation, and the order work goes in. The user is the final judge of everything, and the only human player.

## Roles

| Role | Owns | Decides |
|---|---|---|
| **Producer / lead** | The plan, the schedule, merging, budget, what the user sees and when | Order of work; what is ready to show |
| **Game director** | The whole experience: does the built game deliver the bible's intent | Story and play disagreements; what a chapter must make you feel |
| **Art director** | The look: page, pens, characters, colour, how big moments are staged | What is removed, added or changed visually; the visual rulebook |
| **Writer** | Script, page text, voice directions | Every word Bea writes or says |
| **Game designer** | What the player does and why it is enjoyable; gates, hints, memory of choices | How each interaction works; the playtest bars |
| **Voice director** | Recording, take choice, loudness, accent | Which take ships; flags weak lines to the user |
| **Sound owner** | Music, sound effects, the mix, silence | Every cue's sound; nothing fights the voice |
| **Engine lead** | `src/game.html`, `tools/`, the build, saves, performance | All engine changes; test tools; the release check |
| **Character artist** | One shared set of drawings for Bea, Otis, Dean, Mom's phone, Gary | How each character is drawn, so chapters match |
| **Chapter builders** | One chapter each, `src/chapters/<chapter>.js` | Layout and timing inside their chapter, within the rulebook |
| **Playtesters** | A blind first play (eyes) and an audio pass (ears), fresh each round | Nothing; they report |

## Rules that came out of the first slice

1. **Directors review the build, not only the plan.** The game director and the art director each look at every finished chapter before the user does.
2. **Engine changes go through the engine lead.** Builders ask for what they need; they do not edit `src/game.html` themselves. This avoids clashing edits.
3. **Characters come from the shared set.** Builders do not redraw Bea, Otis or Gary.
4. **Script is locked before voice is recorded.** A changed line costs a re-record.
5. **Every paid request has a cap in the script itself** (length limit and a spend check), not only in the brief.
6. **One check before anything is shown:** `tools/check.sh` must pass.
7. **Nothing goes to the website without the user saying so.**

## A chapter, in order

1. **Design.** Writer, game designer and game director lock the chapter's script and what the player does. The art director marks how its big moment is staged.
2. **Voice.** The voice director records the locked lines.
3. **Build.** One builder makes the chapter with the shared characters and the rulebook. The sound owner adds cues.
4. **Check.** The engine lead's release check: full run, phones, save and resume, speed.
5. **Playtest.** One blind player, one audio pass.
6. **Review.** Game director and art director each give a short list: keep, fix, cut.
7. **Fix round**, then the user plays it.
