# Dear Nobody

## Newest: `trevor/`, and all six nights of it

**Her mom reads her diary, so Dot put a boyfriend in it. Now she can't get rid of him.** It runs from sunday to friday, about 22 minutes. The whole script is `trevor/week.md`. **Play it before you change anything.** When the script and the game disagree, copy the game.

On 30 December 2026 the owner asked for the whole thing: *"let's just do the prior one the boyfriend and mom one and the school drama it's good but make the writing feel atmospheric and focused. Finish the entire game and use open router Gemini 3.8 to make the voices."* And then: *"I feel like you are a better writer and game director!! Please be free to do whatever you feel is right."* So it isn't one night at a time any more, and no night's off limits. But they love how it looks (*"I love the simple messy scribbles of a teen vibe"*) and they love the story, so don't start it over.

| night | where she's hiding | what happens |
| --- | --- | --- |
| **sunday** | under the covers | Her mom reads her diary, so she made up a nice boyfriend for her mom to read about. Now mom wants him over for dinner, so he has to die. He's a stick figure, and he can read. |
| **monday** | an empty bathtub | Her mom told one person. By lunch it's the whole school, and suddenly everybody wants to sit with her. |
| **tuesday** | the closet | Courtney wants Trevor at her party. Dot gives her the number of a pay phone, and Lou picks up and says yeah, until the one time it has to be yeah. Then Courtney asks who that is, and Dot says "Nobody." That's your name. |
| **wednesday** | by the radiator, in the snow | Doug's new, and he really is Canadian. "Yeah. We played hockey together." He takes her skating, and Lou sees. |
| **thursday** | under the bleachers | She says a moose did it. The school holds a memorial. She tells them something true about him by accident, and it's about Lou. Then Courtney finds the notebook and reads you out loud. |
| **friday** | the top of the stairs | She writes to her mom in the pink one. Her mom writes back. Everybody comes to dinner. She lets him go home. Then somebody knocks. |

### What holds it together

- **One problem and one cost.** The problem's Trevor. The cost is Lou. If something isn't about one of those, it goes.
- **It's one sandwich.** "He always saves me half." It was never Trevor who did that. You know before she does.
- **She whispers for six nights, and she's loud once.** It's on the last page. Don't let her be loud before that.
- **You're Nobody.** You've got two eyes in the o's. Everybody in the story ends up needing somebody, and she needs you first.
- **We never leave the notebook.** School's only ever what she scribbles that night. That's what stops it being a normal teen movie.
- **It has to be clear.** They once said *"I don't know what's going on"* and *"She is just talking and his character moves."* So she tells it in order, says who everybody is, and writes it next to them. What she's saying is what's being drawn. He stands still unless the story does something to him, or you do. Never keep a secret from whoever's playing.
- **One picture at a time.** When she moves on to somewhere new, turn the page. Somebody who'd never seen it got lost wherever one scene was still lying there under the next one, or two bits of writing sat on top of each other.
- **It has to be quiet sometimes.** She waits at least 0.4 seconds between lines, and only "yeah" comes straight back. The best bits are when she's stopped talking.

### What you do

*"Just forget agency or play. Let's just go with the best story and add delightful opportunities that doesn't stop the story."* So the story never waits for you, nobody asks you to do anything, and it always gets to the end by itself. There's one thing you can do, which is pick him up, and it means something else every night:

sunday you're saving him. monday, whatever you do to him is what she tells them. tuesday you can get him in the way of the wrong answer, and pick up a phone when it rings. wednesday you skate him, and he leaves lines on the ice. thursday you can hold him in front of what the page says. **friday you have to let go.**

Everybody does something if you poke them, too. Dot was really there, so you can't move her.

**What didn't work,** so nobody tries it again: fetching words for him ("a chore or a task"), tic-tac-toe with Lou ("gimmicky"), her undoing whatever you move, helping her lie, choices, a pen in your finger, clouds that rain on people ("weird and out of no where and didn't mean anything"). Pitching one play idea after another ended with *"Should I just give up ?"* So don't pitch. Make it, and let them play it.

### The look

- **Stick figures in thin cream gel pen on flat black paper.** *"natural scribbles of a teen closer to hand drawn stick figure"*, and *"I don't want anything that looks like cgi."* Quick, wobbly, a bit wrong, mistakes crossed out. No light, shine, shadow, stickers or gradients. If a drawing looks professional, do it again worse.
- **Pink is only ever mom's:** her diary, her hearts, her laugh, the bow on the chair, her shouting up the stairs.
- The page is the whole thing. No hand, no pen, no buttons, no menus, no score, no instructions. If you couldn't do it to a real notebook, you can't do it here.
- What she draws stays between 0 and 100 across. People can go off the sides and keep going (`Ink.X` is how much paper there is out there).
- **She's Dot.** It's short for Dorothy, which she'd never admit. Courtney calls her Spot, until she doesn't.
- **Lou is never a he or a she.** Write around it.

### The voices

- **They're meant to be Gemini 3.8, through OpenRouter,** and the owner's said yes to paying for that for this game. It's about a tenth of a cent a line. **But first they're playing it, and then they'll decide:** *"Or wait until the game finishes then decide to add voice then ?"* The saved key has run out, so it'll need a new one from them, with no expiration on it, in the environment's settings. Don't ask again until they've played it. Dot is **Leda**. `record.py` has the whole recipe, and who everybody else is.
- **Until those are in, there's a free stand-in for everybody,** made on this computer by `standin.py`. `voice.py` uses a proper take whenever there's one that says what the script says now, so you can swap them over a few at a time.
- Ask before paying for anything else.
- A line with no voice at all gets written along the bottom, so you can try a night out before it's recorded.
- Every drawing's hung on a word: `talk('u10', { sandwich: () => ... })`. `voice.py` finds out when each word gets said, so if you record a line again the drawings move with it. If you change a line, `cues.py` tells you which drawings are waiting for a word that isn't in it any more.

```
python3 trevor/tools/build.py                          # makes trevor/index.html and the front page. never edit those by hand
node trevor/tools/play.js idle                         # plays it all without waiting. also: random, pest
node trevor/tools/play.js idle /tmp/a.png 40,98 phone  # stills at those seconds. also: small, side, desk
node trevor/tools/play.js "101:him>40,75@6"            # at 101 seconds pick him up and take him there for 6
DAY=friday node trevor/tools/play.js idle              # every one of these does another night if you ask like this
DAY=friday node trevor/tools/everybody.js              # all sorts of people play it, and it says who got stuck or bored
DAY=tuesday node trevor/tools/everybody.js heckler 36  # somebody butts in on each of the first 36 lines. then: heckler 72 37
node trevor/tools/ways.js                              # gets all eleven answers to "what's he like?" out of her on monday
DAY=friday node trevor/tools/touch.js phone            # real fingers, with an iphone's rules about sound. also: mouse, frame
DAY=friday node trevor/tools/film.js /tmp/a 90 30 idle # films it with sound, and says if you can hear her
DAY=friday node trevor/tools/when.js                   # what's being drawn while she says each line, and how long she's quiet before it
python3 trevor/tools/cues.py                           # is every word a drawing's waiting for still in the line
python3 trevor/tools/record.py                         # records whatever's missing. then voice.py, then build.py
python3 trevor/tools/standin.py                        # or gives it a free voice
```

| in `trevor/src/` | what it is |
| --- | --- |
| `hand.js`, `pen.js` | her handwriting; then a pen that presses, skips and flicks |
| `ink.js` | the flat paper, what's written on it, and how the page sits on the screen |
| `people.js`, `school.js` | Trevor, mom and Dot: joints, faces, poses, walking, climbing; then everybody at school |
| `things.js`, `call.js` | words that come off the page; then the phones, the line between them, and speech bubbles |
| `home.js` | things all the later nights use: the dog, snow, skates, standing about |
| `story.js` | how a night gets told: `talk`, `tell`, `put`, `scrawl`, `label` |
| `sunday.js` to `friday.js` | one night each, in order |
| `sound.js`, `main.js` | sound and voices; the first page, which nights you've read, and your finger |

It all ends up in one script, so two nights can't call something by the same name. The build stops if they do. `tools/noises.py` makes every noise from nothing, so there's nothing to license.

`notebook/` is the page before it: white ink for mom, black ink that only shows in the light. It's finished with unless the owner brings it up.

### The website

**This is the website now.** On 30 December 2026 the owner said *"Push it to the website"*, so the front page is Trevor. The site's made from `main`, and `trevor/tools/build.py` writes the root `index.html` it serves as well as `trevor/index.html`. Work on `living-diary`, and ask before every push to `main`: a yes is for that one time.

What used to be there is kept: `old/diary-six-entries.html` is the six pages that play by themselves, exactly as they were, and `old/saturday.html` is saturday. Nothing on the front page links to them.

It's about 6.5 MB to download, so there's a handwritten "hang on..." in `page.html` that shows until the notebook's drawn over it.

Everything below is about **saturday**, a different girl and a different game, which still works.

---

# Saturday

This replaces every older plan, bible, handoff, agent file and rulebook in this repo, and the earlier version of this file, which said the diary must never be playable. That rule is gone. The owner asked for the diary to be reimagined as something you're *in*.

## Where things are

- **`main`** is the live website, and it's Trevor. Don't push to it without asking.
- **`living/`** is saturday. It builds `old/saturday.html`.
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

One canvas, no libraries, one file. **Never edit `old/saturday.html`**, it's generated.

```
python3 living/tools/build.py                       # makes old/saturday.html
node living/tools/pace.js                           # seven pretend people play the whole story, in about 20 seconds
node living/tools/sheet.js /tmp/a.png donuts 20 40 1 good   # a contact sheet of any moment
node living/tools/film.js /tmp/a pond 40 good       # films the real page, with sound
node living/tools/mix.js pond 60                    # can you hear them over the frogs?
```

The `node` tools need Playwright with Chromium. **Don't run `diary/tools/build.py` or `tools/build.py`**: they would put an older page back on the front of the website.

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
