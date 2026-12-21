# Handoff — The Gary Situation (end of session, 21 Dec 2026)

Read this first in a new session. Then `design/game-bible.md` (story, v4 = 2003), `design/team.md` (roles, rules), `docs/ENGINE.md` (API).
The detailed working notes from this session are in `design/notes/` (copied from a scratchpad that is now gone).

## Where things are

- **Website (GitHub Pages, built from `main`)**: the slice as of 59390ab: prologue, Saturday, Sunday and the contents page, with the old gestures (tick, cross out, circle). Published with the user's OK.
- **Working branch `claude/gracious-albattani-87gs56`**: everything since, not yet on the website.
  - The diary is a toy, never a test.
    - Forgiving gates: any touch near a thing counts, and nothing needs redoing.
    - Toys: RUB, PEEL, LIFT and TOYS (several live at once), plus FREEMARK. Gary reacts to free marks: a blob is a cricket, a scribble is somewhere to hide.
  - Natural-look engine:
    - hand-cut taped pieces;
    - see-through torn tape;
    - a bending leaf turn in six held drawings;
    - peel/lift folds;
    - `smudge()` shadows, no blur.
  - 2003 setting.
    - Bible v4.
    - The 2003 sounds: phone bell, answering machine, dial tone, brick phone, T9, Walkman filter, snow steps and run, faceplant, camera, bus, street, cafeteria.
    - New voice lines: c217 "wait. wait wait wait.", c218 "...it was a glove.", and c129 "fine." re-recorded for the kitchen phone.
  - Cuts: the prologue is about 3:30, and "the tank is empty." lands at about 6:00.
  - Sunday:
    - the map search is TOYS (lift the wings box, rub the pond ice, peel the timetable; CANAL/DEAN'S slam);
    - mom asks in person at 8am;
    - the 8pm ending is the answering machine, "(i'm not picking up.)".
  - Not merged: see "Unfinished" below.
- **Run `bash tools/check.sh --quick -j 2` before any merge or publish.**

## What the user wants (the meaning, not the words)

The user gives examples to show a feeling. **Do not build the example literally.** Name the goal, pick what serves it, and say in one line why. They have been tired by literal readings; see `memory: feedback-examples-not-literal`.

- **Bea's voice and the writing are loved.** Keep them. The best lines: the wrong boy, Pamela, "misted", the lid, "I TICKED it".
- **The diary should feel alive.**
  - Bea's sketches and scribbles carry as much story as her words.
  - Drawings come alive as hand-drawn animation inside the story's own days (the break), not as a camera tour.
  - Handmade, warm and natural everywhere; nothing that looks computer-made.
  - The warm page colour stays.
- **Drama, comedy and some adventure** live in the everyday moments, not in bolted-on set-pieces.
- **Play** means being part of her diary. It's subtle and creative, never generic mechanics, and never a test that can fail or needs repeating.
- **Set in winter 2003**, February break, snow. No smartphones. A cherished-old-notebook feel.
  - The user once called it a "spring holiday"; it's unconfirmed whether they want spring. Default: keep winter. Ask once, briefly.
- **"Masterpiece"** means fewer things, each done beautifully. It does not mean more features.

## Next step the user agreed to

Before building more: judge every page of the slice against the meanings above, not against the user's literal words. Then show the user a short plain-language summary, "this is what I think you want, and this is what changes", and let them react. Only then build.

The table from the last message, which the user is to react to:

| User said | We built | Likely meaning |
|---|---|---|
| messiness, drawing wings to herself | one flying page | she daydreams on paper; drawings drift into fantasy often |
| seeing her walk in the suburbs | a walk to school | the story's own days feel alive |
| sticky notes / page flip look CGI | fixed those items | everything feels handmade and warm |
| old paper feel | a list of effects | a cherished old notebook: mood, not effects |
| drama, comedy, adventure | a bus chase, a faceplant | everyday moments funnier, tenser, more surprising |
| fun, not generic | rub, peel, lift | being part of her diary, not a list of mechanics |
| masterpiece | more features | fewer things, each beautiful |

## Unfinished at handover (in agent worktrees; may be lost if the container is gone)

- **Animation lead: `src/scene.js` living sketches.**
  - The proof was prologue page 2, the walk to school: commit 9be4cfb on branch `worktree-agent-a0d543a332a3b4b7a`. It was reviewed (`design/notes/scenes-review-review.md`) and rejected as literal and too stiff.
  - A redo was in progress: key poses, Dean redesigned with an open-paper face (no mask), Mom never showing her face, an imperfect kit, stroke sketch-in, no camera pan.
  - Next proof: a scene inside the break, e.g. Otis dragging the tank on a sled, or the goodnight-to-empty-tank.
- **Builder A: Saturday toy pages.**
  - the 9:34 room search through TOYS;
  - the evening page: drawings become crickets, rub to mist, tap the lid;
  - the beanpole smear, the page-four flap;
  - the 9:51 kitchen landline;
  - the WANTED Pamela poster and the sled labels.
- **Engine lead:**
  - natural-look step 5: one shadow recipe everywhere;
  - then the old-paper layer, and the ballpoint/gel pens;
  - FLY's shorter lead-in, so the tank lands nearer 5:40.
- **Builder B, waiting on scenes:**
  - the bus chase (c217/c218, "(a really good glove.)", the camera photo with the shed window);
  - the Sunday walk;
  - the rubbed frog drawing needs a pass;
  - the phone sounds are placeholders: swap in `ring/machine/beep/hangup/dial` and `BED('tape')`.
- **Not yet done:**
  - a fresh blind playtest of the toy build;
  - a real-time timing run.

## Working rules that held up

- **Team:** a producer (the main session) with a game director, art director, writer, animation lead, engine lead, builders A (prologue/ch1/gary.js) and B (ch2), sound owner, voice director, and blind playtesters. Directors review before the user sees anything. Only the engine lead edits `src/game.html`.
- **Voice:**
  - Gemini TTS voice **Leda** (American), via OpenRouter.
  - Every paid request carries `max_tokens` in the script itself, and requests run one at a time.
  - Judge takes one clip per request.
  - For action lines (running, the faceplant), describe the scene in the prompt instead of "reading her diary in bed".
  - Key usage was $3.81 of the $8 limit after the 2003 lines.
- **Build:**
  - `python3 tools/build.py`; no mid-line `//` comments;
  - export shared names with `// export: NAME`;
  - after merging, rebuild `index.html` rather than trusting a merged one.
- **Look:**
  - no `shadowBlur`, gradients or smooth glides;
  - hold drawings on twos;
  - line boil only on living figures;
  - hatching, not fills;
  - black ballpoint and blue gel; **green is saved for the last chapter**.
- **Story rules:** Gary got out through the door to the shed (the bible's truth). The player is "nobody", whom Bea notices. Nothing on the page tells the player what to do.
- **Ask the user before publishing to `main`.**
