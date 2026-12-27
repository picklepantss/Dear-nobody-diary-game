# Dear Nobody

## Newest: start in `trevor/`

The owner called the last try (`notebook/`) "meh", and a first redraw of it "scary and weird". What they asked for, in their words: **"natural scribbles of a teen closer to hand drawn stick figure"** and **"I don't want anything that looks like cgi"**.

`trevor/` is that. **They love it:** *"That's amazing!!! I love it exactly! That's the direction I wanted"* (27 December 2026). So how it looks, moves, sounds and plays is settled. Don't redo it, polish it or make it fancier unless they ask. New pages are made the same way, **one at a time, and shown to them before the next.**

| page | what happens | |
| --- | --- | --- |
| **sunday** (`page1.md`) | Her mom reads her diary, so she made up a nice boyfriend for her mom to read about. Now mom wants him over for dinner, so he has to die. He's a stick figure, and he can read. | **Settled.** Don't change a thing |
| **monday** (`page2.md`) | Her mom told one person. By lunch it's the whole school, and suddenly everybody wants to sit with her. | **They love it too:** *"I'm loving this soo much you did a great job!!!"* Leave it alone |
| **tuesday** (`page3.md`) | Whatever anybody says about him sticks to him, and the more there is of him the less nice he gets. By lunch he's parked in front of Lou and won't move. Then she calls Lou "nobody", which is your name, and you peel it off. | **Not right yet, made twice.** They played the second one: *"It's beautiful and pleasant to press and move and the animations but I feel like it's more like a chore or a task ? Idk but maybe I didn't understand it"*. Being thought out again (see "watch it or play it"), so don't polish this one, and don't record the rest of her lines for it. Her voice stops at lunch |
| wednesday | A new kid, who really is Canadian. Everybody asks if he knows Trevor. He looks right at her: "Yeah. We played hockey together." After school he takes her skating and asks why she made him up. | |
| thursday | She tells everybody a moose killed him. The school holds a memorial in the gym and mom brings a lasagna. Then somebody finds this notebook, with you in it, and you have to hide what you can. | |
| friday | Mom always knew, and brought the lasagna anyway. A few people turn up for dinner, and there aren't enough chairs. | |

They asked for "teenage drama school... those teen movies and shows with an angsty or sarcastic character narrating her life", and said yes to that week. The risk is that it turns into a normal teen movie, so **we never leave the notebook. School is only ever what she scribbles that night.**

- **She's Dot.** The owner picked it. It's short for Dorothy, which she'd never admit. Courtney calls her Spot. Trevor has got it right every time.
- **Lou is never a he or a she.** Write around it.
- **It's stick figures in thin cream gel pen on flat black paper.** *"I love the simple messy scribbles of a teen vibe."* Quick, wobbly, a bit wrong, mistakes crossed out. No light, shine, shadow, stickers or gradients. If a drawing looks professional, do it again worse.
- **Pink is only ever mom's:** her diary, her hearts, her laugh, the bow on the chair.
- The page is the whole thing. No rooms, no camera, no hand, no pen, no instructions. It gets sketched while she talks. What she draws stays between 0 and 100 across. From tuesday on people can go off the sides and keep going (`Ink.X` is how much paper there is out there); before that they're cut off.
- **No buttons, no menus, no score, nothing that looks like a game.** They asked, and thought not too: *"I'm thinking a typical game ui would not be ideal ? Are there creative ways to play using a diary ?"* The rule is: if you couldn't do it to a real notebook, you can't do it here. There was a plan to give every night its own new thing to do. It's out, and so is tic-tac-toe with Lou: *"I don't want to fill the game with gimmicky games."*
- **Watch it or play it?** They asked: *"I'm asking a more fundamental question should this be a passive watch or is there anyway to make it a great play ? Think about that"*. The first answer was that you put people back where they should have been and she argues with you. They said *"Idk what do you think? Look at the idea honestly and judge it as a player"*, and honestly it's half an idea, because having everything you do undone is another chore. What they've been told since, **and haven't said yes to yet**: **you help her lie, and then you both have to live with it.** Mostly it's a show, with two or three moments a night that are really yours. She's stuck, she writes "nobody help me", and then she puts the comma in: "nobody, help me." Whatever you do with Trevor is what she says, the same as monday, and it comes back, so on tuesday he turns up wearing what you made up. "Who told you that?" "Nobody." is a secret joke between you and her, until Lou comes over and it's the same word. On friday, when it's all over: "Nobody helped me." If nobody touches it, it still has to be a good show.
- **You're a finger.** She notices what you do, and says so. If nobody touches anything it still gets to the end. Trevor's made up, so you can put him anywhere. She was really there, so you can't move her.
- **They want to play it, not only watch it:** *"will it mostly be a passive watch? Can play and watch work together ??"* Monday only stops and waits for you once. Tuesday lets you all the way through and still gets to the end by itself. Keep doing that.
- **Keep it simple.** *"Sometimes complexity etc makes ppl bored, so try to find the perfect balance and think of great play for the story."* And: *"We want the play to be so pleasant and complements the story instead of tasks and the game asking you to do shit you don't want to do."* So one person and one thing on the page at a time, and nobody ever gives you a job: somebody you like wants something, and you can do it, or not, or do something funnier. The first tuesday was a toy box with a story lost in it, and half of it came out. If a night needs explaining, cut it.
- **You're partners.** *"my word isn't the final say, if you have good ideas how to make the game good and make play amazing I'm open we are partners so be free to explore."* So bring ideas and build them. It's still one night at a time, and sunday and monday still stay as they are.
- She never talks over herself, and everything you need to hear can also be seen.
- Dot's voice is a free stand-in. Ask before paying for a proper one. The free one does 1000 takes a day and starts again at midnight UTC. `record.py` gets three takes of every line in `voice/lines.tsv` that hasn't got any, you choose in `voice/picks.json`, and `voice.py` levels them. **A line with no recording is written along the bottom instead,** so a night can be played before she's finished it.

```
python3 trevor/tools/build.py                          # makes trevor/index.html. never edit that by hand
node trevor/tools/play.js idle                         # plays it all without waiting. also: random, pest
node trevor/tools/play.js idle /tmp/a.png 40,98 phone  # stills at those seconds. also: small, side, desk
node trevor/tools/play.js "101:him>40,75@6"            # at 101 seconds pick him up and take him there for 6
node trevor/tools/touch.js phone                       # real fingers, with an iphone's rules about sound. also: mouse, frame
node trevor/tools/film.js /tmp/a 90 30 idle            # films it with sound, and says if you can hear her
DAY=tuesday node trevor/tools/play.js idle             # play, touch and film all do another night if you ask like this. also: monday
DAY=tuesday node trevor/tools/everybody.js             # all sorts of people play it, 22 of them, and it says who got stuck or bored
node trevor/tools/rare.js                              # tuesday: does everything she only says if you do something odd really come out
node trevor/tools/dress.js /tmp/a.png him              # everything that can stick to somebody, on whoever you like
node trevor/tools/ways.js                              # monday: every answer she can give, got out of her on purpose
node trevor/tools/same.js /tmp/old.html                # sunday and monday have to come out the same as they were, pixel for pixel. do this every time
```

| in `trevor/src/` | what it is |
| --- | --- |
| `hand.js`, `pen.js` | her handwriting; then a pen that presses, skips and flicks |
| `ink.js` | the flat paper, what's written on it, and how the page sits on the screen |
| `people.js`, `school.js` | Trevor, mom and Dot: joints, faces, poses, walking, climbing, hanging by the hair; then everybody at school |
| `things.js` | words that come off the page, and the eighteen things they turn into |
| `story.js`, `monday.js`, `tuesday.js` | each page in order, and what he makes of things you hold him up to |
| `sound.js`, `main.js` | sound and voices; the first page, which nights you've read, and your finger |

`notebook/` is the page before it: white ink for mom, black ink that only shows in the light. It's finished with unless the owner brings it up.

Everything below is about **saturday**, which is still at the root and still works. Nothing on this branch has gone to `main`.

---

# Saturday

This replaces every older plan, bible, handoff, agent file and rulebook in this repo, and the earlier version of this file, which said the diary must never be playable. That rule is gone. The owner asked for the diary to be reimagined as something you're *in*.

## Where things are

You're on the branch `living-diary`. It's separate on purpose.

- **`main`** is the live website and the original: six entries that play by themselves. Don't touch it from here. Don't merge or publish until the owner has played this and says so.
- **`living/`** is the new thing. It builds this branch's `index.html`.
- **`diary/`** is the original's source, unchanged. `old/diary-six-entries.html` is that page exactly as it was, and the new cover links to it ("mon. to fri."). Its own guide is `diary/GUIDE.md`. If the owner wants a change to those six pages, work from that guide.

## What this is

The secret diary of Bea Poole, 14, five foot ten, called "beanpole", new in a small canal town in upstate New York, some time before anybody had a phone in their pocket. You are Nobody, who she's writing to.

What it should feel like: you found a real girl's diary, got absorbed in it, and remember her later like an old friend. *As Told by Ginger*, *Daria*, *The Wonder Years*, *Wimpy Kid*, for how they make you feel, never for how they look.

There's one entry so far, **saturday**, about 13 minutes. The script is `living/saturday.md`. **Play it before you write anything.** When this file and the game disagree, copy the game.

## The one idea

**She has the pen. You have the light.**

It's 1:49 in the morning, she's under her blanket with wet hair, writing down what happened tonight. She needs a hand free, so she gives you the flashlight. She can only draw what you're lighting.

- It's happening now. The page sketches itself in while she mutters. She draws things badly, scribbles them out, does them again, runs out of room. **No hand and no pen on screen.** The owner asked for that.
- You never decide who she is or what she writes. You decide what gets looked at, and she does what Bea would do about it.
- She still writes one thing while her drawing does another. The drawing can't lie for long.

## What makes it worth playing

- **One thing to do, and it means something new in every place.** The light is a toy, then a way to listen, then something to sneak with. It freezes frogs. Then the best thing you can do is switch it off.
- **Whatever you touch is somebody.** Gary chases the light like a cat. The drawing shoves it out of her face. Hold really still and the frogs come to you. If touching a thing only makes it move, cut it.
- **What she denies is the only instruction.** *"i did not open that box."* No buttons, hints, meters, scores or collectibles.
- **You can't be wrong and you can't get stuck.** If nobody touches anything it still plays to the end. Seven pretend people check that (`living/tools/players.js`).
- **She remembers.** Creaks, puddles and frogs get written down at the end, and she's defensive about them. It changes what she admits, never what happened.

## How to think up another one

1. **Start with what she'd least want written down.** Then ask what she'd write to avoid it.
2. **Ask what it felt like, and make that a real thing on paper.** Being tall helped for once, so she unfolds until her head is over the clouds.
3. **Ask what you'd be holding.** Not a flashlight again. One thing, from her world, that only makes sense in this story.
4. **Find the moment you'd want to do the opposite.** All night you hold the light. Then "turn it off. turn it off."
5. **Let something true surprise you.** Wood frogs really do freeze solid and get up again.
6. **Find the ending that was there all along.** There's a small green light on the first page. It isn't explained until the last one.
7. **Throw out the first idea if you've seen it before.**

Tell it in one breath. *He made her promise to tell nobody, so she tells Nobody.* If that isn't funny or a little painful, find another night.

**Don't make saturday again.** No second flashlight, no second walk in the dark. Change the shape as well: the next one could be four minutes long and happen in one room.

## Bea

Lower case, short, dry, defensive. She corrects herself. She's funny because she's trying not to tell you.

- Like her: "it was a normal table. a NORMAL table." / "puddles: 2. accidents." / "he's short. i don't know if i mentioned that."
- Not her: explaining a feeling, being wise, being quirky on purpose, summing up.
- **Let her be fourteen.** She's sometimes unfair, vain, wrong about people, and doesn't notice. No lessons, no therapy words, nothing a grown-up writer would be proud of.

Otis is easy-going and says "ok." Dean is short, blunt, and scared somebody will find out he's kind. Mom laughs one second after the tv does.

## The look

It's how a teenager draws when nobody's going to see: fast, simple, a bit wrong. Not illustration.

- Warm tan lined paper, one black pen, red for crossing out. Hair and jeans scribbled in, glasses too big for her face. At night the dark is her own scribbling, and the light is where the paper shows through.
- Twelve drawings a second at most, lines that never sit quite still, poses that snap. She has weight: crouch, land, hair arriving late, eyes before head.
- No gradients, glows, particles, smooth sliding or interface. Everything visible was drawn by a pen, or stuck on with tape. (Subtitles are a tick box on the cover, *written down*, in her own correction pen.)
- Her words are written at the speed she says them, and stop where she stops. Mouths follow the recordings.

## The sound

As important as the picture. Rain through a blanket, a sitcom through a floor, one clarinet that never gets to the end of the song. **No constant music.** Every noise is made from nothing by the scripts in `living/tools`, so there's nothing to license. When somebody speaks the world leans back: each line sits about 10 dB clear of it.

| voice | what it is |
| --- | --- |
| Bea | **Recorded.** Leda (Gemini TTS), American, close and muttered. The recipe is in `record.py`. Keep it exactly. |
| Dean, mom, the driver | **Placeholders**, free voices in `living/voice/standins`. They need casting. |

**Ask the owner before spending anything on voices.** All of Bea in saturday, with second and third takes, cost about 12 cents.

## Working with the owner

- **Show, don't describe.** They decide from something they can play. No long plans, pitch documents or lists of options.
- **One thing at a time.** Build it, show it, stop, and wait.
- **Never add to fix.** If something's weak, cut it or replace the idea.
- **Examples show a feeling.** Don't build them literally. Say in one line what you think they want, then make it.
- Don't change something they love unless they ask. Don't launch teams of agents or write bibles.

## How it's built

One canvas, no libraries, one file. **Never edit `index.html`**, it's generated.

```
python3 living/tools/build.py                       # makes index.html
node living/tools/pace.js                           # seven pretend people play the whole story, in about 20 seconds
node living/tools/sheet.js /tmp/a.png donuts 20 40 1 good   # a contact sheet of any moment
node living/tools/film.js /tmp/a pond 40 good       # films the real page, with sound
node living/tools/mix.js pond 60                    # can you hear them over the frogs?
```

The `node` tools need Playwright with Chromium. **On this branch don't run `diary/tools/build.py` or `tools/build.py`**: they would put an older page back in `index.html`.

| in `living/` | what it is |
| --- | --- |
| `src/order.txt` | the order the parts are joined in |
| `src/core.js`, `ink.js` | sums, springs, noise; then the pen, the scribbled dark, words, sketches that draw themselves |
| `src/people.js`, `critters.js` | how Bea, Dean, mom, the frogs and Gary are drawn and move |
| `src/engine.js`, `stage.js`, `hand.js` | the light, the camera, the script runner; the page a scene happens on; what shows when she writes |
| `src/sound.js` | noises, voices, mouths, captions |
| `src/s1_page.js` to `s11_last.js` | one file per place. `*script()` is the scene in order: `yield 1` waits a second, `yield* say('a03')` says a line, `yield until(...)` waits for you, always with a time limit |
| `src/main.js` | the cover, saving, going back in halfway |
| `voice/lines.tsv` | every spoken line: who, what, how to say it |
| `tools/record.py`, `voice.py` | record Bea (costs money); then level the takes and measure the mouths |
| `tools/kit.py`, `frogs.py`, `beds.py`, `fx.py`, `music.py`, `sound.py` | where every noise comes from |

**To change a line:** edit `saturday.md` and `voice/lines.tsv`, record it, run `voice.py`, build, then run `pace.js` and look at the moment with `sheet.js`.

## Still open

- **Nobody has checked the sound by ear.** It's measured, not heard. Ask the owner.
- Dean, mom and the driver need real casting.
- It hasn't been on a real iPhone yet, only on a screen the size of one.
