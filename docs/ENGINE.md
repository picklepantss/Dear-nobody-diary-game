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
- a boot lands on a surface the engine doesn't have (`SOUND('step', 'ice')`, `SFX.run('mud')`: `FXSURF`), or `fxWarm` names a
  2003 noise or bed that isn't in `FXK`;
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
      TURN();                                         // a new page (the leaf turns over; TURN({ crumple: 1 }) screws it up)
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

`localStorage['dearnobody.v1'] = { ch, flags, kept, seen, finished, contents, snaps }`, written when each chapter **starts**
(with the flags as they were then). Quitting mid-chapter and coming back opens at that chapter's start, with
those flags. The cover shows a red ribbon when there's a chapter (or the contents page) to go back to. Chapters are added to `seen` when
they end. `snaps[id]`: each chapter's flags and kept strokes as it began, the first time (a replay starts from them).
After `THE_END` the save is cleared and the next open starts again from the prologue; after `CONTENTS_END` it is
kept (`contents: true, finished: true`) and the next open is the contents page (below). A replay writes nothing.

URL parameters, for testing: `?ch=ch2` (start there), `?flags=lies:3,routePlaces:chip|pond,foundFrog`
(numbers, `true`/`false`, `a|b` lists), `?fresh` (forget the save), `?nosave`, `?seen=all` (hold-to-skip as on a replay), `?ch=contents` (open at the contents page, if one is registered).

### The contents page

The slice ends with the book left open on its contents page, not closed.

| call | what |
| --- | --- |
| `CONTENTS(fn)` | Registers the contents page: call it at the **top level** of the chapter file, so a reload can open the book there without playing the chapter. `fn()` draws the page and ends in its gate (`pen: false, taps: true, timeout` large, `aside: null, waitMusic: null`); the gate's `then(res)` calls `REPLAY(id)` for a ticked day. The page should read `SAVE.seen` (and `SAVE.flags`), not `FLAGS`, for what to show. |
| `CONTENTS_END(fn, o)` | In place of `END_CHAPTER()` at the end of the slice: the chapter is marked read, the leaf turns, and the contents page is built (`fn`, or the registered one; `o.wait` 1.4 s first). As the page turns the save becomes `{ contents: true, finished: true }`, keeping the flags and strokes. |
| `REPLAY(id)` | From the contents gate's `then`: chapter `id` again from its start, with the flags and kept strokes it began with the first time (`SAVE.snaps`). Nothing is saved while it plays (marks made in it aren't kept), holding skips as on any replay, and its `END_CHAPTER()` (or `CONTENTS_END()`) brings the book back to the contents page, with the flags as they were. |
| `atContents()` | True while the contents gate is waiting: the end of a run for `tools/play.js`. |

After a reload with that save, the cover opens straight to the contents page. `node tools/engine-test.js` plays all
of this with a small test chapter of its own.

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
| `TURN(o)` | The leaf turns over (1.5 s); the next page is underneath. `TURN({ crumple: 1 })`: she screws the page up and throws it away instead (1.3 s). Music stops (let it ring) until the next `MUSIC()`. Beds (`BED('hum')`) carry on across either. |
| `DROP(x, y)` / `GRAB(x, y, d)` / `LEAVE()` | The pen is put down (it lies on the page) / stands up again where it lay / she keeps it, and it moves off the line it wrote and waits. (`GATE` does the drop and the grab for you.) See "The pen on its own". |
| `HOVER(x, y, secs, o)` | The pen goes to (x, y) and holds there for the whole of `secs`, with its small wobble (waiting is acting: the empty margin where he'd be). The trip there is extra time before the hold: `o.travel` seconds, by default from how far it is (0.3 to 1.1). |
| `MARK(str, x, y, s, o)` / `MARKSAY(key, str, ...)` | The marker: the one phrase a page. See "The marker". |
| `PIECE(o)`, `ON(piece, text, u, v)`, `ONS(piece, pen, P)` | Other people's paper, taped in, and writing on it in their hand. See "Pieces". |
| `KEEP_PAGE(name)` / `SHOW_PAGE(name, x, y, w, o)` | A page that stays. See "Pages that stay". |
| `NOTE(text, x, y, o)` / `noteAt(...)` | A pencil note outside a gate. See "Notes". |
| `CALL(fn)` | Run `fn(T)` at this moment (for anything the helpers don't cover). |
| `NOSKIP(seconds or fn)` | What `fn` writes (or the next `seconds`) can't be skipped on a first read. For Gary's moments. |
| `PROP(fn, o)` | Draw something on this page every frame: `fn(boil, T, now)`, `o.z: 'under'` (default) or `'over'` her strokes. `ctx` is set to page units. |
| `LAYERS.push(fn)` | Something that lives in the book, not on one page (doodle Gary): `fn(boil, T, now, cur, turn)` is drawn on every page, every frame, under her strokes and over the page's `PROP`s. `now` is the wall clock in ms (alive while a gate stops hers), `cur` the page showing, `turn` the page turn in progress (or null). Errors are caught and logged. |
| `drawIn(parts, map, o)` | The pen draws a parts-list drawing (Otis, Gary, the frog...) stroke by stroke, where `map(x, y)` puts it on the page. Returns the strokes; set `it.off = t` on them to hide them when a `PROP` takes over and makes it move. |
| `TAPED(o)` | The care sheet: a `PIECE` with its old defaults (cream paper, a folded corner). `o: { x, y, w, h, rot, size, lines: [[text, x, y, size]], boxes: [{ id, x, y, label }], box (the tick boxes' size, 15), fold, tape: 2 or 4 }` (lines and boxes in the sheet's own units). Returns `{ it, boxes: [{ id, box, cx, cy }], piece }`: the boxes are ready-made gate targets; `piece` is for `ON`. |
| `TALLY()` | One more lie: a black-pen mark in the top margin (she writes `lies:` the first time). Silent. Five-bar gates. Never a number. Every later page shows the marks so far. `FLAGS.lies` is the count. |
| `CORNER(text)` | She writes the countdown in the corner now (`cornerText(days)` makes the words; `cornerText()` is just `OTIS BACK: SUN 6PM`). Chapters with `days` do this themselves on their first page. |
| `MUSIC(name)` | The score from now on: a section name (below), `null` (let it ring out at the end of the bar), `'cut'` (a hand on the strings, at once) or `'hush'` (about a second). |
| `SOUND(name, ...args)` | One noise, now (not if you skipped past it). Names below. |
| `BED(name, level)` | A sound that stays on until changed: `hum` (the lamp), `rain`, `crickets` (chirps now and then), `room` (on at 1 by default), and the 2003 places: `street`, `cafeteria`, `idle` (a bus at the curb), `tape` (tape hiss out of a small speaker), and `walkman` (her headphones: 1 both ears on, .5 one ear off; see Sound). `level` 0..1. Every chapter starts with them off (room on). |

## Gates

```js
GATE({ id, kind, targets, places, need, penAt, aside, aside2, asideAt, timeout, react, then, save, settle, music, waitMusic, auto, draw, onMark, hit, until, help })
```

At a gate she puts the pen down and the page waits; the pen is yours. Her clock stops (she still breathes,
blinks, watches you). Grammar: the pen rolls a little now and then; at ~7 s she pencils `aside` next to an arrow
to the target; at ~22 s the smaller `aside2`; at `timeout` (45 s) she does it herself, a little worse. **There are no
fail states: the game reads where you touched, never how well you drew.** Any touch on or near a target counts for it,
whatever its shape: a tick, a cross, a scribble, a squiggle, a tap, a press-and-hold (see "Where you touched").
The mark's `kind` is still reported, so a chapter can answer it ("you ticked it. like it's correct?"), but it never
rejects anything.

| option | |
| --- | --- |
| `kind` | what she's asking for: `cross`, `tick`, `route`, `circle`, `scribble`, `write`, `mark` (anything). It picks what she draws herself, what the key-pen draws, and how the arrow and settle behave. |
| `targets` | `[{ id, box: [x0, y0, x1, y1] }]`, or `{ id, text: item }` (a `TXT`/`WRITE` item: its words' box), or `{ id, at: [x, y, r] }`, or `TAPED(...).boxes`. Default: the whole page. |
| `taps` | (no longer needed: a tap always counts now.) Kept so old gates still read. Before: a tap (a dot) counts as a mark. Without it a tap never does: at every other gate the mark has to be one you drew (and holding a key down to skip doesn't become the key-pen at a gate: you let go and press again). |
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
| `hit(mark, g)` | the gate's own test of what a mark landed on, in place of "30% of its ink on a target box": return a list of ids (targets or places). `mark = { kind, strokes, pts, box, hit, places }`. `RING.hit(places)` makes one for a search (below). |
| `until(g, now)` | the gate ends when this returns true (checked every frame while waiting): as `closeGate`. |
| `help` | `false`: a stray brings no aside forward and no line goes under the target (a search: a wrong guess is an answer, not a mistake). |

`closeGate(g, o)` (from a `CALL`, a `PROP`, a hook): the chapter ends a waiting gate (her voice ran out, the lie went).
At the next frame it opens as if you'd left it: her `auto` runs, `res.closed` and `res.timedOut` are set. `o.auto: false`:
nothing is done for you, she just goes on (`res.closed`, not `timedOut`). A gate that isn't waiting yet closes the moment it starts.

**Rings (the circle search).** `RING.hit(places)` is a `hit` for a gate where you ring places on a map.
`places: [{ id, box, anchors: [[x, y], ...], weak }]` (the anchors: the label and the drawing). What a mark takes in:
every place it rings: 13 or more of 18 sectors (20 degrees each) round any anchor hold ink between 10 and 110 away
(or at any distance: a big loop round several places takes in each). A loop with a 100 degree gap always fills 13; one with
a 150 degree gap, a half circle and a straight line past a place don't. If it rings nothing: every place with 40% of its ink
on it (a cross, a scribble); if none: the place a straight line (40+ long, straightness 0.6+) ends on. `weak` places
(the canal's water points) count only when nothing else is taken in. A mark under 24 across (a tap) takes in the place
it's on or within 20 of (nothing on empty paper); any other mark whose middle is on or near a place takes it in when
nothing above did (so a C, a half circle or a line across the pond is the pond: where you drew, not how). Ids come
nearest the middle of the mark first; `m.ring` is set when it was a ring. `RING.round(pts, a, r1)`, `RING.on(pts, box)`,
`RING.lineTo(strokes, box)` are the three tests. A gate's strokes are only its own: the route and her ribbon on the
same page never confuse it.

`res = { id, kind, target, hits, places, marks, strays, timedOut, path, ms }`: `kind` is the kind of the last
mark that counted (`timedOut`: the gate's kind), `hits` the target ids marked, `strays` how many marks missed,
`path` the strokes (page units), `ms` how long you took.

**Where you touched.** `nearHits(targets, pts, box, route)` is the rule for every gate without its own `hit`: a mark
counts for a target if a fifth of its ink is within `NEAR` (20) of it, or its middle is (a tap, a hold, a small tick or
cross beside the box). A small mark (under 40 across) counts for the one target nearest its middle only, so a tap
between two boxes of a list picks one. A route counts for anything it passes (2% of its ink). A mark that touches nothing
is a stray: no wrong state, nothing to redo; she just keeps waiting (and at `timeout` does it herself). Two touches
never count as marks: a pen tip held still off every target to call Gary, and the finger that was holding to skip when
the gate opened, lifted where it was (a tap that was never meant).

**Marks.** Strokes that start within 0.8 s of the last one lifting are one mark. The classifier is geometry only:
`dot`, `scribble` (back and forth 4+ times, or dense), `circle` (closed, goes round), `tick` (down a little, a corner,
a longer leg going up), `cross` (one straight line through it, two lines across each other, or a zigzag through it),
`route` (long and open; at a route gate a shorter line counts), `drawing` (3+ strokes), `other`.
`node tools/classify-test.js` checks it.

**Off target.** A mark that hits no target is a stray: it stays, it doesn't count, and on the next page it shows
through faintly. After two strays she pencils a line under the target. A pencil doodle made while she's writing is
yours and stays too.

**Input.** Any finger or mouse. Already holding when the gate opens: the pen starts from your finger (and has to
move: lifting it where it was isn't a mark). Pressing Space (or Enter) at a gate draws the gate's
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

**2003** (the period and the living scenes). All of these are worked out ahead in the sound worker (`fxData`) and played from buffers, and none of them is the lid click. Args are optional.

| name | what | args |
|---|---|---|
| `ring` | the kitchen phone: two bells and a clapper, 2 s on and 4 s off, as US phones rang | `ring(n, far)`: `n` rings (1), each 6 s after the last; `far` 1: one floor away (the contents page's faint ring) |
| `pickup` | the wall phone's handset lifted off the hook. It stops a ring in progress | |
| `machine` | the answering machine picks up: a relay, the little cassette motor, then hiss. Follow with `BED('tape', 1)` while the message plays (her words on the page) and while the line is silent | |
| `beep` | the machine's beep, out of its small speaker | |
| `hangup` | the line going dead on the machine's speaker: a far clunk, then the line's click | |
| `dial` | the US dial tone (350 + 440 Hz) on the machine's speaker | `dial(sec)`, 4 s by default |
| `brick` | mom's old emergency phone on vibrate, twice, with the battery cover rattling | |
| `t9` | keys thumbed into the brick: a rubber key and its beep | `t9(n, gap)`: `n` keys (1), about `gap` s apart (.17, uneven like a thumb) |
| `walkman` | her Walkman's play key (heavy, then the motor). `walkman(0)`: the stop key | `walkman(on)` |
| `step`, `run` | a boot in snow. Six takes of `step` and four of `run` per surface, never the same take twice running, a few % of pitch either way. `run` is shorter and heavier, with powder kicked up | `step(surface, loud, pan, at)`: `surface` `'snow'` (fresh, it crunches) or `'packed'` (the plowed sidewalk at 15°F, it squeaks), `loud` (1), `pan` -1..1, `at` (s from now). A scene calls `SFX.step('packed', .8, -.2)` itself as each boot lands (on twos: every other drawing) |
| `faceplant` | into a snowbank: a muffled whump, the bank giving way, powder sifting down for a second and a half | |
| `flash` | the disposable camera: the button, the shutter, the flash, and its whine climbing as it charges again (3 s) | |
| `winder` | the disposable's thumb wheel: two strokes of a ratchet and the lock at the end | |
| `bus` | a city bus pulling out: the brakes let go (pssht), first gear, a change, and away (7 s) | |
| `doors` | the bus doors: an air hiss, the panels folding, rubber meeting rubber | |

`step`, `run`, `faceplant`, `flash`, `winder`, `bus`, `doors` and the beds `street`, `cafeteria` and `idle` go through **the world** (`Snd.wd`), which her headphones muffle; the room's echo isn't on it (the room is hers). The phones and the machine are in the house's room.

The beds: `street` (a residential street in February: the main road a few blocks off, a car hissing through slush now and then, wind along the banks; and now and then, from out of sight, a crow, someone shovelling, the town's plow), `cafeteria` (a middle-school lunchroom from inside: everyone talking at once and nobody you can make out, the fans; and now and then a tray put down, a chair dragged, the radiator clanking), `idle` (a diesel bus at the curb), `tape` (hiss and a faint capstan motor out of a small speaker). The now-and-then noises are picked fresh each time (`FXAMB`), so a long scene doesn't loop audibly.

**The Walkman** (`BED('walkman', level)`): at 1 the score is heard as it sounds through cheap foam headphones (thinner, a slight tape wow, the `tape` hiss under it) and the world is muffled under it. At .5 (one headphone slid off) the music drops into one ear, quieter and thinner, and the world comes back. 0 is off. Switch with `SOUND('walkman', 1)` and `BED('walkman', 1)` on the same beat; play the score with `MUSIC()` as usual.

Asking ahead: everything on the timeline (`SOUND`, `BED`) is asked for about 15 s before it plays (`fxAhead`), so it's ready. A bed that isn't ready yet comes in when it is. A scene that calls `SFX.step()` and the like itself should call `fxWarm('step', 'run', 'faceplant')` when it's set up, at least a few seconds before; `fxWarm('street')` also warms `step` and `run`. A noise asked for cold is worked out on the spot (about 5–30 ms on a desktop, several times that on a slow phone), except the long ones (`bus`, the beds), which wait for the worker. The build checks `SOUND('step', '<surface>')`, `SFX.step('<surface>')` and `fxWarm('<name>')` against `FXSURF` and `FXK`. Memory: about 4 MB if every 2003 noise and bed has been used (the beds are worked out at a quarter of the sample rate; they're dull enough).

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

## The marker

The one phrase a page, in her thick marker, drawn letter by letter from a stroke alphabet (lower case, digits,
`. , ' ! ? - : ; " + ( ) /`; a capital is its lower case drawn taller). Pens: `marker` (4.0 wide, the full size)
and `mk2` (3.3, the second size, used below size 1.5).

| call | what |
| --- | --- |
| `MARK(str, x, y, s, o)` | She writes it silently at about 6 letters a second. `x, y`: where it starts, on a ruled line. `s`: size (`MARKO.s` 1.72: small letters 17 tall; `MARKO.s2` 1.25). `o.pen`, `o.cps`, `o.min` (seconds at least), `o.rot`, `o.slant` (.1), `o.wob` (.5), `o.w`, `o.seed`. Returns `{ strokes, w, t0, t1 }`. |
| `MARKSAY(key, str, x, y, s, o)` | The same with her voice: each letter lands as she says it. The pen starts `o.lead` (0.3 s) before her voice and finishes `o.tail` (0.45 s) after; `o.min` makes it take at least that long (the tail grows). `str` can be the whole line or its end (`"it's a brand."` of p11): then the marker takes that part of the line's time and the voice starts before the pen. Times are worked out when it's built (nothing is re-timed later). Returns `{ strokes, w, t0, t1, voice }`. The build checks `key`. |
| `MARKW(str, s)` | How wide a phrase will be. |
| `MARKO` | The defaults: `{ s, s2, cps: 6, lead: .3, tail: .45, min: 0 }`. Change them for the whole book; pass `o` for one phrase. |

## The pen on its own

The default: no hand. The pen is drawn alone, at a fixed lean; where the hand would be empty, nothing is drawn
(`?hand=1` brings the old hand back, for comparison). `DROP`: the pen goes to the spot and lies down there. `GRAB`:
it stands up where it lay. `LEAVE`: she keeps it; it moves off the line it wrote and waits there (58 below the line's
end, or in the margin). After writing, and in any pause over 1.6 s, the waiting pen moves off the last line too, and
comes back for the next. `HOVER` holds for the full time asked; the trip there is added before it. Gary's gate dot and
the chase still read: the pen lies at `penAt`, and doodle Gary gets out of the way of the waiting pen as of the writing one.

## Pieces

`PIECE(o)`: a piece of flat paper held on with masking tape. It lies on top of everything already on its page, and
under anything added after it (the page is drawn in layers, cut at each piece). One type covers them all:

| option | |
| --- | --- |
| `x, y, w, h, rot` | its top-left corner on the page, its size, a tilt (.02 to .09; default .03) |
| `col` | the paper (default `#f1dfbf`) |
| `rule`, `gap`, `top` | a colour for printed rules (or `null`), their spacing (14), the first rule (30) |
| `margin: 'legal'` | the double red line |
| `torn` | `'top'`, `'bottom'`, `'left'`, `'right'`, or a list: ragged where it came off |
| `tape` | `[[u, v, angle, length], ...]`; default two strips at the top corners; `[]` for none |
| `fold` | a turned corner, its size |
| `print(ctx, piece)` | draw its printed content, in its own units, clipped to it |
| `lines` | `[[text, u, v, size, 'print' or 'hand']]` (`print`: a typewriter face) |
| `boxes`, `box` | tick boxes `[{ id, x, y, label }]` and their size (15) |
| `size`, `ink`, `sound` | the lines' size, what they're printed in, the noise it makes going on (`'paper'`; `null`) |

Returns `{ it, at(u, v), box(u0, v0, u1, v1), boxes, rot, o }`: `at` puts a point of the piece on the page, `box` a
part of it (a gate target), `boxes` the tick boxes as gate targets. Writing on it in its owner's hand: `ON(piece,
text, u, v, s, o)` is `MARK` in Otis's soft pencil (`o.pen`) on the piece's tilt; `ONS(piece, pen, P, o)` is a stroke
in its units. `TAPED` is a piece with the care sheet's defaults.

## Pages that stay

`KEEP_PAGE(name)` on a page marks it as one that can be seen again. `SHOW_PAGE(name, x, y, w, o)` on a later page
shows it small (`w` wide, tilted `o.rot` .04, the part `o.from` [0, 60, PW, PH - 40]), live: what was on it and
anything added since (the care sheet's ticks so far). Returns `{ at(x, y), box(b) }`: a point or box of the kept page on
this one, for a gate target. A page drawn on across several actions (the map's afternoon) simply stays open: draw,
gate, draw again; nothing turns until `TURN`. (Turning back to a kept page in a later session is not built.)

## Toys

The page as something to play with, never a test. `RUB`, `PEEL` and `LIFT` are gates of their own kind (`'rub'`,
`'peel'`, `'lift'`): she keeps her pen, your finger leaves no ink, and the page waits (her clock stops). Nothing can be
done wrong, and each is optional: left alone (`o.timeout`, 25 s) she does it herself (`res.timedOut`), or with
`o.auto: false` the story just goes on. A key press does it for you (`res.helped`). `o.then(res)` (or `onDone`,
`onPeel`, `onLift`) builds what follows, as for any gate; other gate options (`id`, `music`, `aside`, `asideAt`...) pass
through. What a toy leaves stays on its page (the rubbing, the half-peeled corner). None of it is saved.

| call | what |
| --- | --- |
| `RUB(region, o)` | A pencil rubbing (frottage) over `region` `[x0, y0, x1, y1]`: rubbing back and forth lays down graphite with the paper's grain in it, and whatever is hidden there comes up darker where you've rubbed, in proportion. `o.reveal`: the hidden marks, as strokes `[[x, y, x, y ...], ...]` or `fn(ctx)` (page units). `o.need` (.5 of the region), `o.brush` (14), `o.width` (2.6, the hidden lines). Rub some and stop for `o.idle` (3 s) and she rubs the rest (`res.helped`). `res.cov`: how much was rubbed. |
| `PEEL(piece, o)` | A taped `PIECE` peels back by a corner (`o.corner`: `'br'`, `'bl'`, `'tr'`, `'tl'`): drag it and it curls back over itself (its back, `o.back`, a light along the crease, a shadow) and shows what's under it (`o.under(ctx)`, page units, clipped to the bare part). Let go past `o.half` (.45 of its shorter side) and it settles half-peeled and stays; short of that it flops back, nothing counted. `res.peeled`. |
| `LIFT(flap, o)` | Lift something to look under it, without turning the page; it drops back when you let go. `flap`: a corner of the page (`'br'` or `'corner'`, `'bl'`, `'tr'`, `'tl'`), or a drawn flap `{ poly: [x, y ...], hinge: [ax, ay, bx, by], front(ctx) }` (`front` draws the flap's own ink as it tips up on its hinge; without it, its outline). `o.under(ctx)`. `o.peek`: how far is a look (70 for a corner; .55 of the way up for a flap). Ends when you let go having looked (`res.looked`). |

**Several at once: `TOYS(toys, o)`.** For a page you search in any order (the map, the room). `toys`: made with
`RUB.make(...)`, `PEEL.make(...)`, `LIFT.make(...)` (the same arguments; give each `o.id`), all live together.

| option | |
| --- | --- |
| `extra` | `[{ id, box }]` (or `text`, `at`): plain things to touch. A touch there is a find, at once. |
| `onThing(id, res)` | each find: build her answer on the timeline. `res: { id, kind ('rub', 'peel', 'lift', 'extra'), helped, auto, cov / peeled / looked }`. Then the page waits again, everything still there (a found toy stays as it was left and isn't found again; a rubbing can still be rubbed). |
| `idle` | seconds without a touch (8) before `onIdle(st)` builds what she does; it may call `st.next()` (she does the next toy in `order` herself, and it counts as found). By default she does the next toy herself (`onThing(id, { auto: true, helped: true })`). So with nobody there she works through them in order to the same end. A key press: the same, now. |
| `until(st)`, `need` | when it's over: `until` returns true, or `need` finds (extras count), or by default every toy found. Then `then(st)`. `st: { found: [ids in order], n, idles, next() }`. |
| `order` | the ids in the order she does them herself (default: as given). |

A press that starts on a toy (generously: 52 round a corner, 10 to 20 round a rubbing or a flap) is that toy's, at
once: no choosing first, no second touch. A press anywhere else is your pencil: it leaves grey pencil, isn't a find,
and is a free mark (`FREEMARK`, so doodle Gary's cricket and hiding work here too). While she answers a find the page
is hers (her clock runs); it is live again as soon as she's done. Each wait is a gate of kind `'toys'` (`GA.multi`: the
toys), so `DBG.gatePath` gives the next toy's path and `play.js` plays them one per wait (`--route none`: she does each).

`DBG.gatePath(GA)` gives each toy's path for the tools (back and forth over a rubbing, a corner pulled half way, a
flap lifted and let go); `tools/toys-chapter.js` is a page of each (and a page of `TOYS`), which `tools/check.sh` plays both ways
(`play.js --extra tools/toys-chapter.js --ch toys [--route none]`).

## Free marks

What you draw outside a gate (your pencil doodles), read where you drew it.

| call | what |
| --- | --- |
| `THING(id, target)` | Name something on this page (`[x0, y0, x1, y1]`, a `TXT`/`SAY` item, or `{ at: [x, y, r] }`), so a mark can say what it's near. |
| `FREEMARK(fn, o)` | `fn(mark)` for every mark you make outside a gate, once you've lifted (strokes 0.6 s apart are one mark): on this page only (the one being built), or `o.chapter: true` (anywhere in this chapter), or `o.always: true` (every page from now on). |

`mark = { strokes, pts, box, c (its middle), size, len, kind (the classifier's), closed (ends where it began), blob
(small, and closed or scribbled in), near: [{ id, d }] (named things within 60, nearest first), thing (the nearest, or
null), page, T, at }`. For example, Bea answering a doodle by the shoe:

```js
const t = SAY('c301', ['the shoe.'], 62, 300); THING('shoe', t);
FREEMARK(m => { if (m.thing === 'shoe' && ONCE('notme')) { TEND = Math.max(TEND, T); SPEAK('c302'); } }); // ...that wasn't me.
```

(A `FREEMARK` handler runs on the wall clock, outside the timeline: to have her say something, put it on the timeline
from `T`, or use `noteAt` for a pencil note.) Doodle Gary listens too (below).

## Notes

`noteAt(text, x, y, o)`: a note in her pencil, written in now on the wall clock (no hand, like a gate's aside), on
the page that's open; it stays until the page goes. `o.near: [x, y]` places it within about 30 of the point, on clear
paper, never over her writing (x, y ignored). `o.size` (20), `o.delay` (seconds), `o.rot`. `NOTE(...)` is the same on
the timeline.

## Doodle Gary

`src/gary.js` (built in before the chapters). The lizard she drew in her margin. He lives in the book, not on one
page: on every new page he walks in from the binding (just after the turn) and sits on the red margin line, head up,
between two holes, clear of anything written there. He blinks, looks about, breathes. He comes to your finger
(or a mouse resting on the page): slowly, in wary little bursts, stopping short at first, closer if you keep still,
quicker and closer the more he trusts you. A quick finger makes him freeze.

**Companion rules.** A finger (or a mouse, or at a gate a pen tip) held still (moving under 40 a second): at 0.35 s
he notices (a blink, his head turns), at 0.8 s he sets off, in little bursts, along the nearest word if there is one
within 70, to stop with his nose just short of it. If it moves he stops and watches; still again for 0.4 s and he goes
on. Reaching you: a slow blink, his tail curls, two small pats; `garyTrust` + 1 (once a page, at most 6) and `garyMet`
counts it; the first time in the game her pencil writes `(he likes you. rude.)` beside him (after her voice line, if
she's talking). He stays 2.5 s after you lift. At a gate, the dot your held pen tip made is not a mark and not a
stray. Her pen within 60 of him: he tucks under the nearest "gary" she's written (or along the margin), peeks after
0.9 s and comes out after 2.1 s. In pauses he does small things on his own every 4 to 7 s. On a first read, a resting
finger while he's on the page is calling him, not skipping (`SKIPBLOCK`). A finger held near him doesn't draw. He gets out of the way of her pen (to another gap on the line), and
comes back when it's gone. Scribble on him and he runs to the nearest word and sits there with his back to you for a
while; a big scribble costs a point of `garyTrust`. A small closed blob drawn near him (within 220) is a cricket: he goes
straight to it, nose to it, and his tail flicks. A scribble near him (not on him) is somewhere to hide: he goes and
sits under it for 5 s. (Not while he's shy.) He's drawn under her strokes, on the wall clock (alive while a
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
| `LIZARD.shy(on)` | He only edges toward a finger (60 at most, stopping 30 short) and can't reach you (the prologue). `shy(false)`: the full rules. |
| `LIZARD.visit(to, o)` | On his own he leaves the margin for a word or a place and sits there: `to` a `TXT`/`SAY` item (with `o.word`: that word) or `{ x, y, a }`. `o.via: [{ x, y, hold }]` stops on the way, `o.speed` (70), `o.dur` (then he goes home). |
| `LIZARD.reach(x, y)` | He steps over to (x, y), puts his nose on it and looks up at you: that counts as reaching you (the care sheet's tick). |

To look (any time, e.g. inside a `PROP`, `CALL` or a gate's `then`): `LIZARD.state()` gives `{ mode: 'off'|'live'|'gone',
act: 'rest'|'enter'|'come'|'by'|'visit'|'leave'|'path', visible, x, y, a, center, nose, trust }`; `LIZARD.near(x, y, r)` is
whether he's within `r` (30) of a point; `LIZARD.parts(o)` is his drawing as a parts list (`drawIn`-ready; `o.ph`,
`o.step` 0..1 walking, `o.bl` blink, `o.tw` tail, `o.look` head turn), facing +x, centred on his middle, about 62 long.

Engine hooks he uses (`src/game.html`): `LAYERS`, a list of `fn(boil, T, now, cur, turn)` drawn on every page every
frame under her strokes; `SKIPBLOCK`, a list of functions: while any returns true, holding doesn't skip; `noteAt`.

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
| `node tools/play.js --out /tmp/play` | plays the whole game, drawing each gate's own mark with the mouse; lists chapters, gates and results; fails on any error, a gate that never opens, or a run that doesn't reach its end. `--ch ch2`, `--flags lies:2`, `--miss` (a stray first), `--route <name>` (one of a gate's `tries`; `none`: she does it), `--seen` (skips like a replay), `--one` (stops when its chapter ends), `--speed real`, `--extra file.js` (run a script in the page first: `tools/toys-chapter.js` with `--ch toys`). A toy gate is played by its own path. |
| `node tools/perf.js` | frame times, stalls and memory at phone size with the CPU slowed (`--rates 1,4,6`); `--net` for load time and voice readiness on slow connections. `node tools/profile.js --moment flight --rate 4` says where the time goes. |
| `node tools/devices.js --out /tmp/devices` | phones, tablet, desktop: fit, tap to open, hold to skip and let go, pencil doodle, sound switch, the first gate by touch, the flight. |
| `node tools/save-test.js` | save at each chapter, resume after reload, `?ch=`/`?flags=`, the hold-to-skip rule, voice fetched over http and from disk. |
| `node tools/classify-test.js` | the mark classifier, 40 hand-made marks of each kind. |
| `node tools/engine-test.js` | the engine's pieces on pages built for the test (`TOYDIR=folder`: screenshots of each toy): the marker's timing, the pen on its own, leaf turns and beds, piece layering (by pixel), kept pages, notes, `hit`/`until`/`closeGate`/`help`, the ring cases of the play spec, doodle Gary's companion rules, and the contents page (`CONTENTS_END`, reopening there, `REPLAY`). |
| `node tools/record-audio.js --ch ch1 --open-gates 1 --from "..." --secs 20 --out /tmp/rec` then `python3 tools/audio-report.py /tmp/rec` | what you'd hear. |
| `node tools/filmstrip.js --from "FLIGHTS[CURPAGE].fly" ...` | frames of a moment. |

In the page (tools, or the browser console): `T` (game seconds; set it to jump), `TL`, `TEND`, `GA` (the gate it's
waiting at, or the next), `GATES`, `CURPAGE`, `FLAGS`, `KEPT`, `SAVE`, and `DBG.chapter()`, `DBG.classify(strokes)`,
`DBG.gatePath(GA)`, `DBG.solveGate()` (answers the gate as if you had).
