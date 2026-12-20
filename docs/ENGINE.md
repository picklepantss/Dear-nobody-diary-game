# The engine: how to write a chapter

Dear Nobody is one page (`index.html`), built from:

| file | what it is |
| --- | --- |
| `src/game.html` | the engine: paper, pens, her hand, Bea's rig, the flight, gates, sound, save. Edit it for anything that isn't a chapter. |
| `src/*.js` | shared modules the chapters use (`src/gary.js`: doodle Gary), built in before the chapters. Not `*.gen.js`. |
| `src/chapters/*.js` | one file per chapter, in story order: `prologue.js`, `ch1.js`, `ch2.js` ... `build.py` puts them in that order. |
| `src/vo-table.gen.js` | the voice table. **Generated** by `tools/vo-measure.py`. Never edit it. |
| `vo/<chapter>/<id>.mp3` | her lines, named by the bible's line ids in lower case: `vo/prologue/p01.mp3`, `vo/ch1/c116y.mp3`, `vo/ch2/c201.mp3`. |
| `vo/lines.tsv` | id, chapter, words, direction: made from the bible's D4 table by `tools/vo-placeholders.py`. |
| `src/legacy/bea-prototype.html` | the old four-entry prototype, kept for reference (`python3 tools/build.py --legacy out.html`). |

```sh
python3 tools/vo-placeholders.py   # a silent placeholder mp3 for every line in the bible that has no recording yet
python3 tools/vo-measure.py        # time every mp3 (length, pauses) into src/vo-table.gen.js
python3 tools/build.py             # index.html
tools/check.sh                     # the release check: run it (and it must pass) before anything is shown
```

**Scope.** The build wraps every module and chapter file in its own function, so a name declared at the top of
a chapter is that chapter's alone: it can't replace an engine function (ch2 once nearly replaced `drawGary`) or
clash with another chapter's `page2`. A module that has to give the chapters something says so on a line of its
own, `// export: LIZARD` (several: `// export: A, B`); the build makes exactly those names global, and fails if
one is already the engine's. Chapters export nothing: they talk to each other through `FLAGS` and `KEPT`.

**The build refuses** (and writes nothing) when:
- a `//` note is in the middle of a code line and what follows it reads like code (`a(); // note b();` never
  runs `b()`: it has eaten code twice). Put the note at the end of the line, or use `/* ... */` mid-line.
- a chapter or module calls `MUSIC`, `SOUND` or `BED` with a name the engine doesn't have (`SEC` and `DAMP`, `SFX`,
  `BEDS`), gives a gate a `music:`/`waitMusic:` that isn't a section, or uses `SFX.<name>` that doesn't exist;
- a `SAY` or `SPEAK` names a line that isn't in `vo/lines.tsv`.
Only string literals can be checked; `MUSIC`, `SOUND` and `BED` also throw at run time on a name they don't know.

Run `vo-measure.py` whenever an mp3 is added or replaced, then `build.py`. Placeholders are marked `ph` in the
table: she writes those lines at the placeholder's pace (about 0.45 s a word) and babbles them. Drop a real
recording over the placeholder file, measure, build: the pen then follows the real voice, pauses and all.

## Coordinates

Everything is in **page units**: the page is `PW = 390` wide and `PH = 780` tall, scaled to fit the screen.
On a phone the paper runs off the sides; nothing you place matters outside `0..390`.

- Ruled lines at `y = 82 + 32 k` (82, 114, 146 ... 754). Writing sits **on** a line: give text the line's `y`.
  The first line under the top margin is 114; `SAY` puts a sentence's later lines 32 below each other.
- The red margin is at `x = 46`. Writing starts at about `x = 60..64`.
- Keep clear: top right (`sound: on`, about x 298..390, y 20..48), the tally (x 60..300, y 58..82, from ch1 on)
  and the countdown (bottom right, ending at x 374, y 768).
- The ground for a standing Bea is `GY = 716` (or 704, nearer the bottom, at size 1.22).
- Her strokes are in her own space: feet at (0, 0), up is negative, about 156 tall plus head; `DRAW_BEA(x, y, s)`
  places that at page (x, y) at scale s.

## A chapter file

```js
// src/chapters/ch3.js
CHAPTER('ch3', { title: 'monday', days: 6, build() {
  SAY('c301', null, 60, 114, 30);                     // she writes and says it (wrapped to fit)
  MUSIC('plan');
  DRAW_BEA(300, 716, 1.12, { look: [-1, -.3] }, { wake: true });
  const word = TXT('fake gary', 90, 400, 34, { mute: 1 });
  GATE({ id: 'fake', kind: 'cross', targets: [{ id: 'word', text: word }],
    react: { cross: ['c305', null, 62, 466, 23], tick: ['c306', null, 62, 466, 23], _: ['c305', null, 62, 466, 23] },
    then(res) {
      SET('fakeMark', res.kind);
      TURN();                                         // a new page (the old one is screwed up and thrown away)
      SAY(...VAR('lies', { 0: ['c310', null, 60, 114, 24], _: ['c311', null, 60, 114, 24] }));
      TALLY();
      END_CHAPTER();                                  // turns the page to the next chapter (or closes the book)
    } });
} });
```

- `CHAPTER(id, { title, days, tally, build })`. `days`: the countdown she writes in the corner of every page
  of the chapter (`OTIS BACK: SUN 6PM · 8 days`); leave it out for none. `tally`: show the lie tally on this
  chapter's pages (default: every chapter after the first). `build()` writes the chapter onto the timeline.
- `build()` runs when the chapter starts (so `FLAGS` hold everything earlier chapters did). It writes up to the
  first `GATE`; whatever follows a gate goes in that gate's `then(res)`, because it can depend on what you did.
  Writing anything after a `GATE()` in the same build throws: *nothing can follow GATE(...) ... put it in the gate's then()*.
- The chapter ends with `END_CHAPTER()`, at the end of the last `then()` (or of `build()` if it has no gate).
  The page turns over (a leaf turn, not a crumple), she writes the next chapter's countdown, and the next
  chapter's `build()` runs. After the last chapter `END_CHAPTER()` closes the book instead.
- Every chapter starts on a fresh page (the first page of the diary, or the page the leaf turn left).
- Errors in a `build()` are caught and logged (`console.error`); `tools/play.js` fails on them.

### The save

`localStorage['dearnobody.v1'] = { ch, flags, kept, seen, finished }`, written when each chapter **starts**
(with the flags as they were then). Quitting mid-chapter and coming back opens at that chapter's start, with
those flags. The cover shows a red ribbon when there's a chapter to go back to. Chapters are added to `seen` when
they end. After the last chapter the save is cleared and the next open starts again from the prologue.

URL parameters, for testing: `?ch=ch2` (start there), `?flags=lies:3,routePlaces:chip|pond,foundFrog`
(numbers, `true`/`false`, `a|b` lists), `?fresh` (forget the save), `?nosave`, `?seen=all` (hold-to-skip as on a replay).

## Timeline helpers

Everything is placed on one clock. Each helper adds at the end (`TEND`) and moves it on.

| helper | what |
| --- | --- |
| `SAY(key, lines, x, y, size, o)` | She writes and says voice line `key`. `lines`: strings, one per ruled line from `y` (32 apart, `o.lh`), or `[text, x, y, tilt]` items to place each; `null` uses the line's own words (`vo/lines.tsv`) wrapped to `o.maxw` (default to the page edge). The pen follows the voice: it writes while she talks and stops in her pauses, which land on the punctuation. `o.col` (e.g. `RED`). A key with no recording is written and babbled. `size` default 23. |
| `SPEAK(key)` | She says it, writes nothing. |
| `WRITE(text, x, y, size, o)` | Silent writing (`{flag}` filled in from `FLAGS`). `o.col`, `o.tilt`, `o.cps` (letters a second, 15). |
| `TXT(s, x, y, size, o)` | Writing, no template; `o.mute: 1` for silent, otherwise she babbles it. Returns the item (use it as a gate target). |
| `S(pen, P, o)` | One stroke through points `P` (`[x, y, x, y ...]`). Pens: `pencil`, `ink` (her black gel pen), `fine`, `fill`, `red` (crossing out), `blue` (water only), `green`. Page strokes need `pg(o)`: `S('ink', P, pg({ speed: 1.4, gap: .2, wob: 1 }))`. `o.speed` (x), `o.gap` (pause before, s), `o.wob` (shakiness), `o.w` (width x), `o.clean` (no wobble), `o.min` (shortest duration), `o.solid` (no skips in the ink: on something drawn big a skip shows as a grey seam; doodle Gary's strokes are solid). |
| `W(t)` | Wait `t` seconds. |
| `DRAW_BEA(x, y, s, q, o)` | The pen draws her, feet at page (x, y), size `s` (1.12 usual, 1.22 big). `q`: the pose she's drawn in (fields of `base()`: `look [x, y]`, `head`, `lean`, `armL`/`armR` [shoulder, elbow], `hip`, `mouth` 0..3, `blink`, `fL`/`fR`). `o.sp` speed, `o.gp` pause between lines, `o.wob`, `o.stop: { strokeIndex: seconds }`, `o.wake: 1` (the ink wakes up: crouch, jump, arms out, reads). Once drawn she breathes and blinks; at a gate she watches you. |
| `ACT(fn, post)` | How she acts on this page: `fn(q, t, w)` changes pose `q` at game time `t` (`w`: seconds since she was finished). Use `LN('words')` (when the line starting with those words starts) to hang acting off her lines, and `sm(t, a, b)` to ease. Poses spring: set targets, she eases into them. `post(q, t, w)`: the same, but after a flight's own posing, so it still acts once she's landed (arms folded after `FLY({ land: 1 })`). Another `ACT` on the same page replaces both. |
| `FLY(o)` | On a page she's drawn on: her drawing takes the pen, (scribbles over `o.scribble` first,) draws herself wings, tries them, and flies. `o.path` (points her middle passes through, page units; default up, round the page and away), `o.dur` (seconds in the air, 7), `o.land: 1` (comes back down where she started), `o.from` (where the pen is). Music `rise` then `wings` (her four notes and the flight, ending on the B that doesn't resolve; `MUSIC('fly')` just before `FLY()` for the one that comes home to C, kept for ch8) and the wing noises come with it; after the flight it's quiet until a `MUSIC()` after the `FLY()`; letters she passes get knocked a little crooked, about one on every other line, and drift most of the way back (`o.scatter: 1` for the old way: a few a line, some right off the page). Takes about 6 + dur seconds. |
| `TURN()` | She screws the page up and throws it away; the next page is underneath. Music stops (let it ring) until the next `MUSIC()`. |
| `DROP(x, y)` / `GRAB(x, y, d)` / `LEAVE()` | Her hand puts the pen down / comes back for it / goes, keeping it. (`GATE` does the drop and the grab for you.) |
| `CALL(fn)` | Run `fn(T)` at this moment (for anything the helpers don't cover). |
| `NOSKIP(seconds or fn)` | What `fn` writes (or the next `seconds`) can't be skipped on a first read. For Gary's moments. |
| `PROP(fn, o)` | Draw something on this page every frame: `fn(boil, T, now)`, `o.z: 'under'` (default) or `'over'` her strokes. `ctx` is set to page units. |
| `LAYERS.push(fn)` | Something that lives in the book, not on one page (doodle Gary): `fn(boil, T, now, cur, turn)` is drawn on every page, every frame, under her strokes and over the page's `PROP`s. `now` is the wall clock in ms (alive while a gate stops hers), `cur` the page showing, `turn` the page turn in progress (or null). Errors are caught and logged. |
| `drawIn(parts, map, o)` | The pen draws a parts-list drawing (Otis, Gary, the frog...) stroke by stroke, where `map(x, y)` puts it on the page. Returns the strokes; set `it.off = t` on them to hide them when a `PROP` takes over and makes it move. |
| `TAPED(o)` | Somebody else's paper taped onto the page (the care sheet). `o: { x, y, w, h, rot, size, lines: [[text, x, y, size]], boxes: [{ id, x, y, label }], box (the tick boxes' size, 15), fold, tape: 2 or 4 }` (lines and boxes in the sheet's own units). The tape is pencil-hatched. Returns `{ boxes: [{ id, box, cx, cy }] }`: ready-made gate targets. |
| `TALLY()` | One more lie: a black-pen mark in the top margin (she writes `lies:` the first time). Silent. Five-bar gates. Never a number. Every later page shows the marks so far. `FLAGS.lies` is the count. |
| `CORNER(text)` | She writes the countdown in the corner now (`cornerText(days)` makes the words; `cornerText()` is just `OTIS BACK: SUN 6PM`). Chapters with `days` do this themselves on their first page. |
| `MUSIC(name)` | The score from now on: a section name (below), `null` (let it ring out at the end of the bar), `'cut'` (a hand on the strings, at once) or `'hush'` (about a second). |
| `SOUND(name, ...args)` | One noise, now (not if you skipped past it). Names below. |
| `BED(name, level)` | A sound that stays on until changed: `hum` (the lamp), `rain`, `crickets` (chirps now and then), `room` (on at 1 by default). `level` 0..1. Every chapter starts with them off (room on). |

## Gates

```js
GATE({ id, kind, targets, places, need, penAt, aside, aside2, asideAt, timeout, react, then, save, settle, music, waitMusic, auto, draw, onMark })
```

At a gate she puts the pen down and the page waits; the pen is yours. Her clock stops (she still breathes,
blinks, watches you). Grammar: the pen rolls a little now and then; at ~7 s she pencils `aside` next to an arrow
to the target; at ~22 s the smaller `aside2`; at `timeout` (45 s) she does it herself, a little worse. **There are no
fail states: any mark that lands on a target counts**, whatever kind it is.

| option | |
| --- | --- |
| `kind` | what she's asking for: `cross`, `tick`, `route`, `circle`, `scribble`, `write`, `mark` (anything). It picks what she draws herself, what the key-pen draws, and how the arrow and settle behave. |
| `targets` | `[{ id, box: [x0, y0, x1, y1] }]`, or `{ id, text: item }` (a `TXT`/`WRITE` item: its words' box), or `{ id, at: [x, y, r] }`, or `TAPED(...).boxes`. Default: the whole page. |
| `taps` | a tap (a dot) counts as a mark. Without it a tap never does: at every other gate the mark has to be one you drew (and holding a key down to skip doesn't become the key-pen at a gate: you let go and press again). |
| `pen` | `false`: she keeps her pen (her hand just goes). Nothing rolls to you, your finger leaves no ink, a key press is a touch. For a page that's only waiting to be turned. |
| `adopt` | `true`: pencil you drew on this page while she was writing, since the last gate (a second tick, a beat too late), counts at this gate, and is inked. |
| `places` | for a `route`: places it can pass through, same forms. `res.places` lists them in the order the route reached them. |
| `need` | how many targets must get a mark (1; `'all'`). |
| `penAt` | where she puts the pen down (`[288, 652]`). |
| `aside`, `aside2`, `asideAt` | her pencilled notes (`'go on.'`, `'(anything. really.)'`; `null` for none) and where (`[x, y]`; default: the first free ruled line under the targets). `arrow: false` for no arrow. A mark that misses (or a tap) brings them back if they'd faded, and brings the next one forward. |
| `timeout` | seconds of nothing (from the start or your last lift) before she does it herself (45). |
| `react` | what she says to the mark, by its **kind** (not the gate's): `{ tick: [SAY args], cross: [...], _: [...anything else], timeout: [...] }`, or a function `res => ...` for any entry (use `VAR` in it for variants). |
| `then(res)` | build what follows. |
| `save` | keep the mark's strokes under this name: `KEPT[name]` (saved). |
| `settle` | seconds of stillness after your last lift before she takes the pen back (0.9; route 1.2). |
| `music`, `waitMusic` | the section while waiting (default: whatever was playing), and after 14 s of nothing (`'more3'`; `null` for none). |
| `auto(g, res)` | build what she does on a timeout, instead of her drawing the mark herself. |
| `draw(g, now)`, `onMark(mark, g)` | hooks: every frame while waiting; every finished mark. |
| `read` | she reads along what you write (on for `write`). |

`res = { id, kind, target, hits, places, marks, strays, timedOut, path, ms }`: `kind` is the kind of the last
mark that counted (`timedOut`: the gate's kind), `hits` the target ids marked, `strays` how many marks missed,
`path` the strokes (page units), `ms` how long you took.

**Marks.** Strokes that start within 0.8 s of the last one lifting are one mark. The classifier is geometry only:
`dot`, `scribble` (back and forth 4+ times, or dense), `circle` (closed, goes round), `tick` (down a little, a corner,
a longer leg going up), `cross` (one straight line through it, two lines across each other, or a zigzag through it),
`route` (long and open; at a route gate a shorter line counts), `drawing` (3+ strokes), `other`.
`node tools/classify-test.js` checks it.

**Off target.** A mark that hits no target is a stray: it stays, it doesn't count, and on the next page it shows
through faintly. After two strays she pencils a line under the target. A pencil doodle made while she's writing is
yours and stays too.

**Input.** Any finger or mouse. Already holding when the gate opens: the pen starts from your finger (and has to
move: a tap isn't a mark, except at a gate with `taps: true`). Pressing Space (or Enter) at a gate draws the gate's
own mark with your pen, a mark at a time; a key that was already held down to skip does nothing there until it's let
go and pressed again. At a `pen: false` gate a key press is a touch.

## Memory: flags and variants

| | |
| --- | --- |
| `FLAGS` | everything you did, saved with the chapter. Plain values: numbers, strings, booleans, lists. |
| `FLAG(k, default)` | read one (0 if unset). |
| `SET(k, v)` / `ADD(k, n)` / `ADDTO(k, v)` | set; add to a number; append to a list. |
| `VAR(flagOrValue, table)` | pick from `table` by value. A string names a flag; lists count as their length. Keys: an exact value (`0`, `'chip'`), a range (`'1-2'`), at least (`'3+'`), `yes`/`no`, `_` for anything else. Return a whole `SAY` argument list and spread it: `SAY(...VAR('lies', { 0: ['c401', ...], _: ['c402', ...] }))`. |
| `tpl(s)` / `WRITE` | `'lies: {lies}'` with flags filled in (lists joined with commas). |
| `ONCE(id)` | true the first time in this chapter (e.g. "you're worse than gary.", once per chapter). |
| `KEPT[name]` | a gate's saved strokes (`save:`), as lists of points: draw them again later with `S('you', P, pg())`. |

Bible flags so far: `lies`, `truthTicks`, `heldPage`, `foundFrog`, `garyTrust`, `routePlaces`, `routeStroke`,
`posterInk`, `posterStroke`, `prologueStroke` (the stubs set `prologueMark`, `careTicks`, `routePlaces`).

## Hold to skip

A held finger (or Space) runs her clock at x3.2; a tap doesn't; a moving finger draws in pencil instead.
The first time through a chapter it **never cuts a voiced line** (it waits out each line, then carries on), never
skips a gate or her asking you, and never skips a `NOSKIP`. In a chapter in `seen` it skips anything but a gate.

## Voice loading

The prologue's mp3s are inside `index.html`. Every other chapter's are fetched from `vo/<chapter>/` when a chapter
starts: that chapter's first, then the next one's, three at a time (so the next chapter's are in long before it
starts: all of ch1's about 30 s into the prologue on a slow 3G connection). Coming back to a chapter, the lines up to its
first gate start downloading while the cover waits for the tap (`voEarly`); they're decoded once the tap has started the
sound. Lines from chapters behind you are let go (`voForget`). Opened from disk (`file://`) the browser
refuses `fetch`, so those lines load into `<audio>` elements instead (checked in Chromium from disk); if that
fails too, or a line isn't loaded yet, or it's a placeholder, or the sound is off, she babbles it. For one file that
works anywhere with every line: `python3 tools/build.py --inline-all`.

## Sound

**SFX** (`SOUND(name)`): `click` (Gary's lid, **the** click: rendered from fixed numbers, identical every time, for
ch7), `tap` (the lid set down but not shut: dull, no snap), `buzz` (phone on the desk, twice), `car` (pulling away,
~3.8 s), `rustle` (crickets in their tub), `chirp` (one cricket), `paper` (a sheet put down), `page` (a page turned),
`pop` (something appears), `thud`, `ribbit`, `jeer`, `sigh`, `lift` (feet leave the page), `open`, `close`, `last`
(the book's last chord).

**Music** (`MUSIC(name)`), a uke, a felt piano, a toy glockenspiel and a bass in the next room. The slice's sections:
`prologue` (light and a little wry: the felt piano with the uke under it), `saturday` (a bright plucked morning, G
major), `night` (nothing but one held note, the B of her wings, that doesn't go on to C; a second note comes and goes
if the page stays open), `map` (the search: muted uke, a walking bass, a pencil tapping; at a gate it thins down to
the bass and the pencil and waits with you), `chase` (the map gathering itself up over about 16 s, louder and a
notch faster, so a `cut` lands from the top of it), `close` (a chapter's last pages: one soft held chord, Am7 then
Fmaj7; it keeps playing through a page turn and goes when the book shuts or on `MUSIC(null)`, slowly, with no last
strum), `wings` (the flight's music; `FLY()` brings it itself; `MUSIC('wings')` on a page with no flight plays the
four notes and the flight on their own), `fly` (the flight that comes home to C: ch8). `prologue`, `saturday`,
`map` and `chase` never play the same thing twice running (`GEN` in `src/game.html`: 4-bar phrases, several tunes
each, picked fresh). `MUSIC('cut')` is a dead stop that takes the room's ring with it (the bus); `MUSIC('hush')` a hand
settling on the strings (about a second); `MUSIC(null)` lets it finish the beat and ring out.

Older sections, still there: `draw`, `alive` (her theme), `moving`, `plan` (chopped, thinking), `old`, `newme`, `wood`,
`monday`, `more3` (a bare loop: the default `waitMusic` at a gate after 14 s), `relief`, `calm`, `tues`, `walk`,
`otis`, `blank`, `after`, `fin` / `fin2` (a signing-off chord), `rise` (the flight sets it itself).

New sections go in `SEC` in `src/game.html` (bars of chords and a melody line, or `GEN({...})`; see the comments
there). A section with `thru: 1` keeps playing through page turns (a turn normally stops the music until the next
`MUSIC()`). A section with `own: 1` decides for itself what it does at a gate. Her voice ducks the music (and dips
it around 1.7 kHz, where her words are) and the pen.

**What the sound costs** (measured, see Performance): the piano's notes and the plucked strings are pure arithmetic
(`pnoData`, `ksData`: 10-40 ms each on a slow phone, 100-190 ms for the lowest piano note), so a worker does them
ahead of time (`swStart`, `swAsk`): the piano's 34 notes when the diary opens (about 6 MB), and the strings a section
can pluck about 15 s before it plays (`ksAhead` looks at the timeline, the gates' `music`/`waitMusic` and the next
flight; `ksWarm(name)` lists a section's strings). About 0.35 MB a string, 26 by the end of ch2. Without a worker
the same jobs run on the page one every 25 ms, and a string nobody asked for is still worked out the moment it's
plucked, as before. A new section needs nothing extra unless it plucks strings `ksWarm` can't see (a `hook`, or
notes worked out while it plays): then ask for them with `swAsk(['k', note, 'u'])`. Her decoded lines are
about 0.45 MB each, and only this chapter's and the next one's are kept.

## Bea and friends (drawing helpers)

- Poses: `base(x)` gives a standing pose; useful arm angles `CHIN`, `SELF`, `FACE`, `TOP`, `PUSH` (`reach(x, y)` makes
  more), `HOLD` (holding the pen up), `SIDE`. `blinks(t)`, `sway(t)`, `bounce(t, hz, amt)`, `takePen(q, g)`,
  `wakeUp(q, a)`, `stride(q, d, D)`, `walkIn(q, w, X, te, v, td, w0, o)` (from off the left edge to X by time te).
- Others (parts lists in the same pen): `otisParts(o)` and `drawOtis(x, hop, o, boil, liz)` (o: `arm` idle|point|
  shrug|talk, `mouth` grin|laugh|smile|flat|o, `brow` none|smug|up, `look`, `flip`), `lizParts()` (Gary),
  `frogParts(blink, air, throat)`, `parts(key, make)` (cache), `drawParts(ps, x, y, s, flip, boil)`,
  `drawBub(b, i, boil, t)` (a speech bubble `{x, y, w, h, s, tip}`).
- Geometry (all return flat point lists): `line`, `poly`, `bez`, `arc(cx, cy, rx, ry, deg0, deg1)`, `join`, `smooth`,
  `hatch(P, gap, ang, seed, mess)` (colouring in), `wob`, `loops`, `rr` (rounded box), `resample`.
- Colours: `INK`, `RED`, `BLUE`, `GREEN`, `GRAPHITE`, `PAPER`; `FONT` (her handwriting).

## Doodle Gary

`src/gary.js` (built in before the chapters). The lizard she drew in her margin. He lives in the book, not on one
page: on every new page he walks in from the binding (just after the turn) and sits on the red margin line, head up,
between two holes, clear of anything written there. He blinks, looks about, breathes. He comes to your finger
(or a mouse resting on the page): slowly, in wary little bursts, stopping short at first, closer if you keep still,
quicker and closer the more he trusts you. A quick finger makes him freeze. Hold your finger on him for about a
second and he blinks at you: `garyTrust` goes up by one (once a page, at most 6) and `garyMet` counts it. A finger
held near him doesn't skip and doesn't draw. He gets out of the way of her pen (to another gap on the line), and
comes back when it's gone. Scribble on him and he runs to the nearest word and sits there with his back to you for a
while; a big scribble costs a point of `garyTrust`. He's drawn under her strokes, on the wall clock (alive while a
gate has stopped hers). `garyTrust`/`garyMet` are saved with the chapter.

Everything is `LIZARD.*` (`GARY` is the engine's flag for the lizard on the cover label at the end). These go on the
timeline like `SAY` (they happen when `T` gets there):

| call | what |
| --- | --- |
| `LIZARD.draw(o)` | She draws him with her pen on the margin line (`o.y`: 214, 310, 406 (default), 502, 598, 694: the gaps between the holes; or `o.x, o.y, o.a` anywhere, and he stays there) and he comes alive and blinks. `o.scale` (his size; the lines stay a pen's width), `o.stay` (he sits still there), `o.blink` (seconds to his first blink, a slow one you can see; default a quick one at .6 s). Moves `TEND` on by the drawing (about 2 s at `o.speed` 1). Returns `{ t, strokes }`. From now on he's in the book. |
| `LIZARD.show(o)` | He's in the book from now on (a chapter that starts with him): he walks in on this page. `o.now`: he's simply there. |
| `LIZARD.gone(o)` | He's gone: no page has him from now on (the empty margin). `o.walk`: he walks off the left edge of this page first (about 90 units a second), then he's gone. |
| `LIZARD.home(y or {x, y, a, stay})` | Where he sits from now on: a gap on the margin line, or a spot on this page (`a` his heading, `-Math.PI/2` is head up; `stay`: he sits exactly there and comes to nobody: no finger, no fleeing her pen, no sulking). Ends a path. |
| `LIZARD.at(x, y, a, o)` | He's just there now, at (x, y) heading `a` (radians, 0 = facing right), and sits there (and comes back there after your finger). `o.ink`: he draws himself in (no hand), with the scratch of a pen. `o.stay`: as in `home`. `o.scale`: his size (1, the margin's, about 62 long; e.g. .6 on the map). |
| `LIZARD.path(pts, dur, o)` | He runs along a line (`[x, y, ...]` or `[[x, y], ...]`, e.g. the player's route stroke) over `dur` seconds of game time, then sits where it ends. `o.ease`, `o.stay` (sits still there after, as in `home`), `o.wait` (the timeline waits for him), `o.scale` (his size from now on; left out, it stays what it was), `o.scaleTo` (he grows or shrinks to this along the way). |
| `LIZARD.trust(n)` | `garyTrust` + n (default 1) at this moment. |

To look (any time, e.g. inside a `PROP`, `CALL` or a gate's `then`): `LIZARD.state()` gives `{ mode: 'off'|'live'|'gone',
act: 'rest'|'enter'|'approach'|'leave'|'path', visible, x, y, a, center, nose, trust }`; `LIZARD.near(x, y, r)` is
whether he's within `r` (30) of a point; `LIZARD.parts(o)` is his drawing as a parts list (`drawIn`-ready; `o.ph`,
`o.step` 0..1 walking, `o.bl` blink, `o.tw` tail, `o.look` head turn), facing +x, centred on his middle, about 62 long.

Engine hooks he uses (`src/game.html`): `LAYERS`, a list of `fn(boil, T, now, cur, turn)` drawn on every page every
frame under her strokes.

Every call above clears what he was in the middle of (a scurry from her pen, a sulk, a walk off). A new page always puts
him back to scale 1, on the margin. `LIZARD.state().scale` is his size now.

## Adding a page

`TURN()` mid-chapter. The new page is blank (the ruled paper, the tally, the countdown). Draw her again with
`DRAW_BEA` if she's on it (each page's drawing is its own). `PROP`, `ACT` and `FLY` belong to the page they're
called on.

## Performance

Measured with `node tools/perf.js` (Chromium at 390x844, 3x, touch; the CPU slowed 4x and 6x, about a mid-range
and a cheap Android phone). Headless Chromium draws the canvas in software on the page's own thread, so its frame
rates include the work a phone's GPU does (copying the ink and paper layers): read `fps` as a floor. `js` is the
engine's own time a frame, the part a phone can't hand to its GPU.

| moment, 4x CPU | fps | js median / p95 / worst (ms) | longest stall (ms) |
| --- | --- | --- | --- |
| opening the diary (the tap, the sound starting) | 11 | 5.6 / 21 / 54 | 321 (was 578) |
| her writing | 14 | 6.9 / 12 / 48 | 220 |
| the wings flight | 11-15 | 10-14 / 23-36 / 78-98 | 190-255 (was 650-760) |
| a page turn | 6 | 17 / 68 / 68 | 396 |
| the map being drawn | 15 | 9.4 / 24 / 44 | 172 (was 733) |
| your route at the map gate | 15 | 11 / 24 / 66 | 174 |
| the chase | 12-15 | 10-13 / 21-30 / 45-60 | 166-206 (was 520-710) |

At 1x every moment's js median is 0.6-2.9 ms (p95 under 7.5). At 6x the js medians are 9-24 ms and the worst
frames 50-115 ms. What was fixed: the sound starting up in one go in the tap (220 ms at 4x: now spread over the
next frames), the piano notes and strings worked out in the middle of frames (now in a worker, ahead), the paper
being redrawn from scratch when the resolution drops (now scaled: `shrinkPaper`), the paper's grain drawn at twice
the cost it needed, and the flight's trail and the letters it knocks worked out in the frame it takes off (now while
she draws her wings, and the knock test looks only at the part of the flight near each line). What's left over 100
ms at 4x is the canvas copying itself in software (a phone does that on its GPU) and the page turn's 3D fold.
Resolution adapts (`PACE`): under load it drops to about 1.25x the CSS pixels, and climbs back.

Memory at the end of ch2: JS heap about 18 MB; sound buffers about 10 MB (piano 1.5, strings 8.5) plus about 7 MB
worked out and waiting; her voice about 5 MB (it peaks around 27 MB while the prologue's and ch1's are both kept).
First load: `index.html` is 968 KB (579 KB gzipped), 623 KB of it the prologue's 28 lines inside the page; on
4G 1.4 s to the cover, fast 3G 6.4 s, slow 3G 22 s. Serving the prologue's voice from `vo/` like the others would
cut the page to about 345 KB, at the cost of her first lines arriving over the network after the tap.

## Testing

| | |
| --- | --- |
| `tools/check.sh` | **the release check**: everything below that checks something, in one go, with a summary. Must pass before anything is shown. `--quick` skips the full first-read playthrough. |
| `node tools/play.js --out /tmp/play` | plays the whole game, drawing each gate's own mark with the mouse; lists chapters, gates and results; fails on any error, a gate that never opens, or a run that doesn't reach its end. `--ch ch2`, `--flags lies:2`, `--miss` (a stray first), `--route <name>` (one of a gate's `tries`; `none`: she does it), `--seen` (skips like a replay), `--one` (stops when its chapter ends), `--speed real`. |
| `node tools/perf.js` | frame times, stalls and memory at phone size with the CPU slowed (`--rates 1,4,6`); `--net` for load time and voice readiness on slow connections. `node tools/profile.js --moment flight --rate 4` says where the time goes. |
| `node tools/devices.js --out /tmp/devices` | phones, tablet, desktop: fit, tap to open, hold to skip and let go, pencil doodle, sound switch, the first gate by touch, the flight. |
| `node tools/save-test.js` | save at each chapter, resume after reload, `?ch=`/`?flags=`, the hold-to-skip rule, voice fetched over http and from disk. |
| `node tools/classify-test.js` | the mark classifier, 40 hand-made marks of each kind. |
| `node tools/record-audio.js --ch ch1 --open-gates 1 --from "..." --secs 20 --out /tmp/rec` then `python3 tools/audio-report.py /tmp/rec` | what you'd hear. |
| `node tools/filmstrip.js --from "FLIGHTS[CURPAGE].fly" ...` | frames of a moment. |

In the page (tools, or the browser console): `T` (game seconds; set it to jump), `TL`, `TEND`, `GA` (the gate it's
waiting at, or the next), `GATES`, `CURPAGE`, `FLAGS`, `KEPT`, `SAVE`, and `DBG.chapter()`, `DBG.classify(strokes)`,
`DBG.gatePath(GA)`, `DBG.solveGate()` (answers the gate as if you had).
