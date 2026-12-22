# Context

**Read this after `FIRST-REACTIONS.md` is written.** It was written by the Claude that made these versions, so it's biased towards the last one. Three kinds of things are in here, and they're kept apart: what the owner said, what happened, and what that Claude thinks.

## What the owner wants, in their words

- "we just want a diary game where the flow is nice and the art and animations are awesome and a good storytelling that's sooooo immersive and engaging"
- "I have no rules", "we can be creative"
- They like "typical teens and college kids movies, tv series and books esp 90s 80s 2000s", snowballing trouble, deadlines, suspense, dark secrets and real mysteries.
- "I typically like something that feels focused like new girl arriving and she introduces herself and her day starts and shit happens"
- They want honesty and no flattery: don't agree with everything, and don't flip just because they push back.

They call it "the game", but turned down interaction: asked about it, they'd "rather keep it just a story". They also turned down paper that crumples ("too cgi").

They skim, and say so. Most viewers will too.

## The five versions, and how the owner reacted

| | what it is | what they said |
| --- | --- | --- |
| **1** | Six entries. Bea writes that she's fine while her drawing shows the truth | About the Wednesday page: "that's amazing exactly". About Thursday: "I love this so much". Later, about the idea behind it: "I don't like her writing something and the drawing does another" |
| **2** | A rough cut of a new seven-day story: "did he read it?" | "the flow is so much better". Then, reading a summary: "there is no hook or real story here" |
| **3** | A summer camp prank. She sees a light in a locked shed and says nothing | "I don't understand what's going on". "parts of this turn into a 2d game / show" |
| **4** | A new girl looks like somebody. Told as staged pages | "it's so engaging I want to see what's next". They agreed it still felt like a 2D show |
| **5** | The same story as 4, told inside one real diary page, with a camera that follows her pen | "Awesome" |

Be careful with that last row. "Awesome" came in the same message as a request for voices, so it's thin evidence. **Nobody but the owner has watched any version.** No friend, no stranger.

Two things in that table pull against each other: they loved Wednesday and Thursday, and later disliked the idea those pages are built on. It's worth asking them about it.

## Stories we talked about and didn't build

About fifteen in one night. These got a reaction:

- **Norway**: Bea is mistaken for the exchange student and says yes. "gary", the name of a lizard, becomes "good morning". The owner: "Yes I love that! Haha", but "the stakes aren't that big". With bigger stakes: "I love this".
- **The locker notes**: "i know what you did" goes in every locker as a joke. Then Bea gets one, and it's in her own handwriting. The owner: "it sounds gripping". They then parked it and asked for something better.
- **The prank student**: friends invent a kid called Gary, and he goes missing. First "the story is good!!!", then "it's a stupid prank".
- **The surprise party**: Bea plans revenge on friends who are secretly planning her party. "I love this idea but I want suspense and adventure too".
- **Notes from 1996**: a girl in the same bedroom writes back in the diary. "I don't like this".

## The story behind versions 4 and 5 (spoilers)

Bea looks like **Nora**, a tall girl who disappeared a year ago. Everyone loved Nora, and nobody has ever loved Bea, so Bea starts to become her: the hair, the seat, dinner with Nora's mom, and slowly **Nora's handwriting** in her own diary.

Otis, who dropped his tray, is Nora's little brother and lives next door. His mom leaves the porch light on for Nora. Maya's group takes Bea in, and they were with Nora the night she died: she fell through the ice on a dare, they ran, and they agreed to say they never saw her. A prank where Bea stands in the dark looking like Nora makes one of them say "we said we'd never tell". On Friday there's a memorial. Bea can keep the only friends she's had, or tell Otis his sister isn't coming home. The porch light goes off.

The owner agreed to try this with "Ok let's try it, why not". **Only Monday exists.** Everything after it is a proposal they've heard and not approved.

Not worked out: who writes "stop" in her diary and tears out a page, how Bea proves anything, which day the prank happens, and what Nora's handwriting looks like.

## What the last Claude thinks. Argue with it

- Version 5 is the right way to tell it, because everything on screen could really be in a diary.
- Nora is the strongest story so far, because the question starts early and it's about wanting to be somebody else.
- Its doubts: friends hiding a death is a familiar plot. The mystery takes about 40 seconds to start in version 5. It may have lost some of the warmth and jokes that made Wednesday good. It has never been tested on anyone.
- It kept calling the newest idea the best one, and the owner noticed: "I honestly can't trust you". Weigh its enthusiasm with that in mind.
- It thinks the project suffers more from restarting than from weak ideas. That's a reason to be careful about proposing a new story, and not a reason to hide it if you think this one is wrong.

## Facts, whatever you decide

- `main` is the live website and shows something older than version 1. Pushing there needs a clear yes from the owner. The repo is public, so a pushed branch can be read by anyone, endings included.
- Voices cost the owner money. Ask before recording.
- The OpenRouter key is never printed, saved, committed or asked for in chat.

**The voice.** The owner asked for Gemini 3.8 voices for version 5. The 25 lines and directions are in `version-5-source/vo/lines.json`. From that folder, `python3 tools/record.py` lists them and shows what the key has spent, for free. `--go` records them. `python3 tools/build.py` puts them in the page, and each line is then written for as long as she takes to say it. Bea is Leda, the voice from version 1. Otis is Puck, a guess. This was tested with beeps, never with real speech. It only makes sense to record if version 5 is the one you both keep.

**The code.** Each file in `versions/` is complete, with its code inside. Version 5 also has its source: `src/fresh.js` is the diary (`script()` is Monday in order), and `src/diary.html` is the older drawing and sound toolkit it uses. Its `index.html` is generated by `tools/build.py`. `tools/shots.js` takes stills and `tools/livecap.js` plays it in real time. Both need Playwright with Chromium.
