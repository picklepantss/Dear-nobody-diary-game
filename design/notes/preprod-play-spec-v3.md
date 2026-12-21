# Dear Nobody: THE GARY SITUATION. Play spec for bible v3

From the game designer, 20 Dec 2026. This says exactly how the new player actions in game-bible v3 behave, so a builder can build each one without guessing. It adds to `design/game-bible.md` (v3) and `docs/ENGINE.md`; it changes no words of the script.

**Units.** `u` is one design unit; the page is 390 × 780 u. On a phone 390 px wide, 1 u is about 1 CSS px, and a fingertip covers about 44 u.

**Words.** Any aside marked **[W]** is a placeholder. The writer owns the wording.

**Engine.** Every new engine piece is listed once in section 8, for the engine lead. Builders do not add them themselves.

---

## Decisions at a glance

| # | Action | Decision |
|---|---|---|
| 1 | Circle search | A place is chosen when your ink goes about two-thirds of the way round it. Open loops, double loops and two-stroke loops all count. Any other mark on a place also counts, and she rings it herself. One loop round two places: she goes to the one she can live with. Refusals don't use up a look. The afternoon ends after three looks, or 15 s of nothing after a look. |
| 2 | Veto | Any cross or scribble that touches the lie or "send →" stops it. So does any mark on her crossed-out "i lost him". A tick on the lie sends it at once. Her hand stops while a finger is down. First send moment: 12 s; later ones: about 8 s; the night one: about 11 s. |
| 3 | Trip string | Near enough is fine. She ties any loose end herself. Under 1.7 times the straight distance and no loop: "...professional." Over that, or any loop: "that's a lot of string." |
| 4 | Gary | A finger still for 0.8 s anywhere on the page calls him. He looks at you at 0.35 s. On a first play a resting finger never skips while he is on the page. His walk to the care sheet fires at the end of C109. He is found by movement in the pauses, by walking into the writing once a page, and by looking at every touch. |
| 5 | Ch8 | From 5:58 until the green pen rolls to you, your finger draws nothing at all. Doodle Gary turns his head to look at your touch. That is the page's only answer. |
| 6 | Contents page | A tap on any unticked day pencils "(not yet.)" beside Monday, once. A tap on a ticked day replays it without changing the save. |
| 7 | Other | The Sunday map sheet is never crumpled (ch7 and ch8 need it back). See 1.0 and section 7. |

---

## 0. Rules that hold everywhere (unchanged, restated)

- You never fail. Any drawn mark on the target counts. If you do nothing she pencils an aside at about 7 s, a smaller one at about 22 s, and does it herself at 45 s.
- A tap is never a mark, except on the cover and the contents page.
- Nothing in this spec adds a menu, a button, a bar, a glow, an arrow that isn't her pencil, a countdown or a sound whose job is to hurry you.
- Her pencil asides are her voice. They may tease or grumble. They never read like instructions from the game.

---

## 1. Circle search (ch2, afternoon)

### 1.0 Which sheet this happens on (v3 contradicts itself; I need the director's ruling)

v3 says the map page crumples after the bus, then says the afternoon is on "the same map, with your route and the chase ribbon still on it". Ch7 and ch8 both go back to "the Sunday map" too. A crumpled page can't come back.

**My decision for play: the map is one sheet, and it is never crumpled.** The afternoon happens on the same sheet as the morning. When the day is over the sheet is turned like a leaf, not thrown.

Why it matters for play:
- The ribbon passing the canal and Dean's has to be on the page while she refuses to go there. That is the fair clue.
- A page that fills up all day (plan, town, your pencil route, her wild ribbon, your rings, her findings, her strikes through your canal rings) is the messy private diary the user asked for.
- The player's own morning marks must not vanish and reappear.

What the art director and the ch2 builder need to solve, with my constraints:

| Constraint | Number |
|---|---|
| Labels and drawings stay exactly where they were in the morning | 0 u of movement |
| Each of the three drawn findings (wing place, pond, bus station) | at least 90 × 80 u of clear paper, within 60 u of its place |
| Full sentences of page text | size 20 or more |
| Bracketed notes by a place | size 16 or more |
| Nothing is written across a street line, a label or the ribbon | |
| OTIS'S (empty) is on the map (it is in D3 but not in the built map) | its centre at least 70 u from any other place's centre |

One layout that fits, for the art director to accept or replace:
- Move the SUNDAY. PLAN. list to the first page, under "me: very.". The map sheet's top block (the five ruled lines from y 114 to y 242) is then free.
- In the afternoon the top block takes "afternoon. the real search." and the two long sentences (the fryer, and "frozen. there's a wood frog under the ice. not moving.").
- The short lines sit beside their places: "that's normal. that's what they do.", "(why) (because he'll be on it.)", "(empty. i knew that. i just wanted to look.)", "(looked. 40 times.)".
- Free blocks on the built map for the drawings: under THE WING PLACE (x 50–150, y 530–640), the middle block (x 158–255, y 370–495), above the bus (x 272–386, y 505–598).
- "8pm. maybe maine doesn't have phones." goes on the next page after the leaf turn. That page needs a drawing that does something (v3 rule); that is the writer's and art director's call.

**Fallback if it will not fit:** a leaf turn to a fresh page with the whole morning sheet stamped onto it at the same coordinates (not redrawn by the pen). The rules below are the same either way.

Doodle Gary has to leave the bus without a crumple: when her pen starts the word "afternoon", he drops off the far side of the bus and off the right edge (0.8 s). The margin is empty again.

### 1.1 The rule

Draw round a place and doodle Bea goes there and looks. She will not go to CANAL (NO) or DEAN'S (NO NO NO). Up to three looks, then it's 8pm.

### 1.2 The writer's questions, answered

| Question | Answer |
|---|---|
| How closed must a circle be? | About two-thirds closed. A gap of up to 100° always counts; a half circle never does (the exact test is in 1.3). An overshoot, going round twice, a square, a wobbly bean and a ring made of two strokes all count. This is more forgiving than the classifier's `circle` (which wants about 290° and a small gap), so the gate does not use the classifier's answer. |
| One circle round two labels? | She goes to **one**. A place she will go to and hasn't searched beats a refused or searched one. Among equals, the one nearest the middle of your loop. So ring DEAN'S and THE POND together and she walks to the pond: she reads your mark the way she can live with. No comment, and it is not a refusal. |
| A circle round everything? | Same rule. If it takes in four or more places, or is over 220 u across, she picks the unsearched allowed place nearest to where she is standing, after a small shrug. |
| The same place twice? | No second look. The first time you ring a searched place she turns to it and its drawing does one small thing again (1.5 s at most, silent): the fryer guy shakes his head, she knocks on the ice and nothing happens, the timetable line gets a third underline. It doesn't use up a look. After that, more marks on that place are just ink. |
| Confused by the morning's route and ribbon? | The detector cannot be. It only ever sees strokes drawn at this gate. The route belongs to the morning's gate and the ribbon is her ink. A loop is judged only against the places' anchor points, so running along or over old lines changes nothing. Do **not** set `adopt` here: a doodle made during the chase must not become a choice. For the player's eye: your morning route is in her brown pencil and stays; your afternoon marks are in black ink, so the new ring is always the strongest mark of yours on the page. |
| Does doodle Bea walk the roads? | Yes: along the drawn streets, across the canal only on the two bridges (where the streets at x 153 and x 267 cross the water), never through a building. She may leave the road for the last 40 u. She starts from wherever she is standing and stays at the place she searched. |
| How does the player learn to circle without words? | See 1.4. The strongest teacher: any other mark on a place works, and she rings the place herself before going, so the page shows a ring by the second look. |
| A tap? | Not a mark. Doodle Bea turns her head to the tapped place and back to you, and the pencil aside comes at once (the engine already brings it forward). |
| A line to the place? | Counts. If a fairly straight line ends on a place, she rings the place herself and goes. The same for a tick, a cross, an underline or a scribble on a place. |

### 1.3 Numbers

**Places.** Each place has a body (its drawing's box joined with its label's box) and two anchors (the middle of the drawing, the middle of the label). Ring either one, or both.

| Place | Anchors, from the built map (approximate; the builder takes them from the real boxes) | Goes? |
|---|---|---|
| OUR HOUSE | (73, 286) and (87, 320) | yes |
| OTIS'S (empty) | new; see 1.0 | yes |
| THE WING PLACE | (75, 478) and (100, 515) | yes |
| THE POND | (210, 568) and (214, 608) | yes |
| BUS STATION | (320, 626) and (326, 660); "(bus station — check?)" is part of the body | yes |
| DEAN'S (NO NO NO) | (307, 422) and (328, 478) | no |
| CANAL (NO) | the label (95, 387), and a point on the water every 40 u | no |

The water points only count when the loop takes in no other place, so a loop round DEAN'S that clips the bend is DEAN'S.

**Is a place taken in?**

| Test | Number |
|---|---|
| Round: split the directions around an anchor into 18 sectors of 20°. Count the sectors holding any of the mark's ink between 10 and 110 u from the anchor. | 13 or more of 18 |
| On (when nothing is round): share of the mark's ink inside the body grown by 6 u | 40% or more |
| Line to: a mark at least 40 u long, straightness (end-to-end distance ÷ length) 0.6 or more, whose last point is inside the body grown by 14 u | |
| Smallest mark considered | 24 u across |
| Marks grouped into one | strokes starting within 0.8 s (engine) |
| Settle after your last lift | 0.9 s (engine default) |

Why 13: a loop with a 100° gap always fills at least 13 sectors, a loop with a 150° gap fills 12 at most, and a straight line past a place fills 10 at most. So a route-like line is never read as a ring.

**Looks and time.**

| Thing | Number |
|---|---|
| Looks allowed | 3 (every searched place counts, including OUR HOUSE and OTIS'S) |
| Refusals | unlimited; never use up a look |
| First wait | asides at 7 s and 22 s; at 45 s she rings the wing place herself |
| Later waits (after look 1 and after look 2) | no aside; after 15 s with no stroke, she takes the pen and it's 8pm |
| Her walk | length ÷ 100 seconds, never under 1.4 s or over 4.0 s |
| A voiced look, from your lift to the pen coming back | 10–14 s |
| A silent look (OTIS'S, OUR HOUSE) | 6–7 s |
| A refusal | 3.8 s with the voice line, 2.2 s silent |
| Whole afternoon with three looks | 75–120 s |

**I am replacing "about 40 s after the first look" with "15 s of nothing after a look".** A fixed 40 s cuts off a slow or careful player in the middle of choosing, which is a hidden timer. The idle rule ends the day when the player has stopped, and never before.

**Once-a-chapter lines.** C210 plays at the first refusal only if the route didn't already use it. C211 plays at the 45 s timeout only if the route's timeout didn't use it; otherwise she rings the wing place in silence. C212 may play once, after a look, if the chapter has 3 or more stray marks or 500 u of stray ink and the route gate didn't use it.

**Remembered.** `searchPlaces`: the places searched, in order. `searchRefused`: each refused place in order, repeats kept, at most 6.

### 1.4 What the player sees and hears

**Before the pen comes.**
1. She writes "afternoon. the real search." Thin daylight room tone. No music.
2. Her hand, still holding the pen, makes one slow loop in the air over the middle of the map: no ink, about 60 u across, 1.6 s. It reads as not knowing where to start. Then she puts the pen down and it rolls to you. (If the art director finds the loop stagey, drop it; step 4 below is the safety net.)
3. Doodle Bea looks out at you, then from place to place.
4. At 7 s, in pencil on clear paper, no arrow: *(circle one.)* At 22 s, smaller: *(draw round it.)* **[W]**. The bible gives no second aside for this gate.

**A good loop.**
1. Your ring stays, in black ink. Pen scratch only.
2. Her hand takes the pen (1 s). At the same time doodle Bea turns and sets off along the streets. Sound: the pencil-walking sound.
3. The canal lies between OUR HOUSE and the wing place, the pond and the bus station, so most walks cross a bridge. The first time she crosses one, she walks half as fast again for 30 u with her head turned away from the water, and the blue wobbles 1.5 u under her. Later crossings: head turned away only. No words. This is the bait: it shows she's avoiding the canal, and it makes players want to ring it.
4. She arrives, stops, looks (0.4 s). Her pen draws the finding (2.5–3.5 s), the finding does its one action, the page text is written, and the voice line plays (C214, C215 or C216). The pond's knock is a new sound, `knock`.
5. The pen rolls back to you. No aside this time.

Nothing inside a finding can be touched. This is not a hidden-object page.

**A refused place.**
1. Your ring stays.
2. Her hand comes down fast (0.35 s), takes the pen, and strikes your ring with one hard straight line: 0.22 s, slightly downhill, overshooting your mark by 10 u each side, heavier than her writing. A hard pen scratch. No thud, no buzzer.
3. Doodle Bea doesn't move, except to turn her back to that place.
4. The first time in the chapter: C210, "i said NO NO NO." Every later time: the strike only.
5. She puts the pen down again (0.6 s). The page is yours.

She strikes every refused ring, the first included, so a struck ring always means no.

**Any other mark on a place.** She draws the ring round the place herself (0.6 s, wobbly, her ink), then everything goes as for a good loop. For a refused place she strikes your mark as above.

**Nothing for 45 s.** She rings the wing place herself. C211 if unused. The wing place look plays and counts as look 1. Then the pen comes back with the 15 s rule.

**The end.** After look 3 the pen doesn't come back. After 15 s of nothing she takes it. Either way there's no line about it: the day is over, the sheet turns.

### 1.5 Wrong attempts

| The player does | What happens |
|---|---|
| Taps a place | Doodle Bea glances at it; the aside comes now. |
| Rings empty map, or doodle Bea | A stray. The ink stays. She looks at you. Asides come forward. |
| Rings a searched place a second time | The 1.5 s repeat, once. Not a stray, not a look. |
| Rings the canal four times | Four strikes. Nothing else changes. |
| Draws a new route all over town | A stray, unless its last point lands on a place (then she rings that place and goes). |
| Rings a place while she is still walking or drawing | It is pencil, like any doodle made while she's busy, and doesn't count. Ring it again when the pen is back. |
| Holds Space | The pen draws a ring round the first target in the gate's list (engine behaviour). The builder lists unsearched allowed places first, so the keyboard and the test tools get a look, not a refusal. |

### 1.6 Engine

- A chain of ordinary gates, one per mark: `GATE({ kind: 'circle', need: 1, targets: all seven places, aside, aside2, arrow: false, timeout: 45 (first) or 15 (later), auto, waitMusic: null })`, each one opened from the last one's `then()`. `adopt` off.
- **New, small (8.1):** a `hit(mark, g)` option that replaces the default test ("30% of the ink is on the box"). A ring's ink is all *outside* the label's box, so the default test fails on exactly the marks this gate wants.
- **New, small (8.3):** `help: false` for the later gates in the chain, so strays there don't draw the pencil underline.
- The walker along the streets and the findings are the ch2 builder's (D2 piece 16).
- Her loop in the air needs her hand to travel without ink (8.4).
- A leaf turn in the middle of a chapter (8.9).

### 1.7 How to test

- 8 in 10 new players send her somewhere within 15 s of the pen stopping. 5 in 10 do it before the 7 s aside.
- 8 in 10 second marks are loops (the first may be a line; she models the ring).
- 6 in 10 try CANAL or DEAN'S at least once. Of those, 8 in 10 can say afterwards, in their own words, that she's avoiding those places.
- No more than 1 in 20 marks sends her somewhere the player didn't mean (ask after each session).
- No more than 1 in 10 reaches the 45 s timeout.
- Nobody says they ran out of time.
- `tools/classify-test.js` gains these hand-made marks, and all must resolve as listed: a closed ring; a C with a 100° gap (counts); a C with a 150° gap (doesn't); twice round; two strokes like brackets; a square; a ring round the label only; a ring round the drawing only; a ring round DEAN'S and THE POND (pond); a ring round the whole town; a line ending on the pond (pond); a line passing the pond and ending on empty paper (stray); a cross on THE WING PLACE (wing place); a ring that follows the ribbon round DEAN'S (DEAN'S).

---

## 2. The veto (ch3–5, the five send moments)

### 2.1 The rule

She writes the lie and puts the pen down by you. Her bare hand drifts toward the drawn "send →". Cross out the lie and it never goes; leave it and it goes. Her hand stops whenever your finger is on the page.

### 2.2 The writer's questions, answered

| Question | Answer |
|---|---|
| What counts as crossing out? | **Either.** The lie's words and "send →" are one target. A mark counts if 30 u of its ink, or 15% of it, lies on that line (the line's box grown by 10 u). A strike, an X, a zigzag, a scribble and a messy drawing over it all count. At moment 2 the target is the photo and its "send →". |
| Should her hand pause while your finger is down? | **Yes, always.** The drift only moves while nothing is touching the page. A finger down anywhere (or a mouse button) eases the hand to a stop in 0.15 s. It stays stopped as long as you hold. It is never a reflex test: to buy time you only have to touch the page. |
| How do you keep the drift from reading as a timer? | See 2.4: it moves like a hand, it hesitates, it never speeds up, nothing counts, and there is no sound that rises. |
| A tick on the lie? | A tick means yes. Her hand goes straight to "send →" (the rest of the way in 0.8 s) and it goes. A tally mark, no veto. No line. Only a clear tick does this: its corner inside the lie's box and none of its ink on "i lost him". **When in doubt, a mark stops the lie.** No lie is ever sent because the game misread you. |
| A scribble on the lie? | A cross-out. The same as a strike. |
| A circle round the lie? | Nothing. The ink stays, the hand resumes. A ring could mean "this one" or "not this"; guessing wrong either way would feel unfair. |
| A mark on her crossed-out "i lost him"? | **It stops the lie, the same as crossing it out.** Any mark there says "this one", and she can't send the lie with your finger on the truth. She also goes over her own crossing-out once more, harder (0.3 s, silent). She still doesn't send the truth. `vetoes` + 1. |
| How does the first one teach itself? | See 2.5. |
| How long is the drift? | See 2.3. |

### 2.3 Numbers

| Stage | Moment 1 (the first in the game) | Moments 2, 4, 5 | Moment 3 (22:51) |
|---|---|---|---|
| Pen rolls to you | 0.8 s | 0.8 s | 0.8 s |
| Her hand waits before moving | 1.2 s | 1.2 s | 1.2 s |
| Drift to the brink (fingertip 12 u short of "send →"), hesitation included | 5 s | 5 s | 8 s |
| Hover at the brink | 5 s | 0.8 s (2.5 s while `vetoes` is still 0) | 0.8 s (2.5 s while `vetoes` is still 0) |
| The press | 0.35 s | 0.35 s | 0.35 s |
| Total if the page is never touched | about 12.3 s | about 8.2 s (9.9 s) | about 11.2 s (12.9 s) |

Other numbers:

| Thing | Number |
|---|---|
| Distance her fingertip travels | 150–220 u, on a shallow curve, not a straight line |
| Hesitation on the way | one full stop of 0.5 s between 40% and 50% of the way; her fingers curl a little |
| After you lift from a mark that doesn't stop it | the hand waits 0.8 s, then carries on from where it was |
| During the press | a touch still stops it: her finger lifts back to the brink |
| After the whoosh | too late. Marks on the lie are just ink. |
| "send →" and the lie line | text size 26 or more; target at least 44 u tall |
| Between "i lost him" and the lie | at least 30 u of clear paper (two ruled lines apart, or set off sideways), so a mark on one is never taken for a mark on the other |
| A mark that touches both | belongs to whichever holds more of its ink; either way it stops the lie |
| Where the pen is put down | at least 60 u from "send →", fully on the page |
| Pencil drawn while she was still writing the lie | counts when the gate opens (`adopt: true`), so a player who is ahead of her isn't punished |

5 s is the bible's number and I'm keeping it, with three additions: the 1.2 s wait, the stop-on-touch, and the brink hover. Without them a first-time player has about 5 s to learn a rule nobody has stated.

**Remembered.** `vetoes` (0–5). `send1` … `send5`: `sent`, `vetoed` or `ticked`, so each of Otis's next texts can be picked. The tally is drawn by `TALLY()` as now.

### 2.4 Why it won't read as a timer

- **No clock of any kind:** no bar, no number, no shrinking or filling shape, no ticking, no heartbeat, no rising note, no music change tied to the hand.
- **It moves like a hand:** eased, curved, a little unsteady, with one hesitation. It never speeds up near the end.
- **It obeys you:** it stops the instant you touch the page and waits as long as you like.
- **Sound:** skin on paper, very quiet, only while it moves. Silence when it stops.
- **Moment 5 (wet ink):** her wet hand must not leave a continuous damp trail toward "send →". A line growing toward a target is a progress bar. Use separate drips.

### 2.5 How the first one teaches itself

1. **She does the gesture first.** One line above, she writes "i lost him" and crosses it out with her own pen. The verb and its meaning (crossed out means not sent) are on the page a second before you need them.
2. **The pen rolls to you.** Since the prologue that has meant the page is yours.
3. **Her hand is bare.** The pen (the honest thing) is with you; the lie is done with an empty hand.
4. **The long hover.** At moment 1 her finger stops 12 u short of "send →" and stays there for 5 s. It is the same held hover as the one over "beanpole" in the prologue, which the first playtest called tense and good.
5. **One aside, once in the game.** 1.5 s into that hover, in pencil: *(don't.)* **[W]**. She would never ask you to stop her, so the aside can't say "cross it out". Telling you not to is in character, and it tells you that you could. No aside at moments 2–5.
6. **Whatever happens teaches.** If it goes, you see the whoosh, hear "sent." and watch a tally mark appear. The next send moment is four hours later on the same day, and now you know what the hand is for.

### 2.6 What the player sees and hears

**Stopped.** Your strike lands. Her hand, already still, lifts off the paper and goes back to her side (0.6 s). "send →" stays on the page, unsent. No tally mark. The first time in the game: "...fine. nothing, then." Later: pencil, silent, *(didn't send it.)* Then she picks the pen up and copies in Otis's worried text.

**Sent.** Her fingertip presses "send →"; the arrow smudges a little. A soft whoosh. The first time in the game: "sent." Later: the whoosh only. She takes the pen from beside you and adds the tally mark, silent.

**Wrong attempts.**

| The player does | What happens |
|---|---|
| Rests a finger anywhere | The hand stops for as long as it rests. Nothing else. |
| Taps | The hand stops for the tap and 0.8 s after. |
| Marks Otis's bubble, the tally or empty paper | The ink stays. The hand resumes 0.8 s after the lift. No underline, no aside (she would not help you). |
| Crosses out only "send →" | Stopped. |
| Ticks the lie | Sent, at once. |
| Marks the lie after it has gone | Ink only. |
| Holds Space | The pen crosses out the lie (engine behaviour): stopped. |

### 2.7 Engine

- One gate: `GATE({ kind: 'cross', targets: [lie, truth], adopt: true, aside: null, timeout: none, auto: the send, react, then })`.
- **New, small (8.1):** `hit(mark, g)`, for the 30 u rule and for telling a tick from a strike on the target.
- **New, small (8.2):** a way for the chapter to end the gate as "she did it herself" when her finger lands. The engine's `timeout` restarts on every lift, so it can't do the pause-and-resume.
- **New, small (8.3):** `help: false`: no stray underline and no aside brought forward.
- **New (8.4):** her bare hand, placed by the gate's `draw` hook while the gate waits, with a resting pose and a pressing pose.
- New sounds, for the sound owner: `whoosh`, and skin on paper.

### 2.8 How to test

- At moment 1, 6 in 10 new players either stop the lie or touch the page on purpose during the drift.
- After moment 2, 9 in 10 can say what the hand was doing and that they could stop it.
- At moment 3, 8 in 10 say afterwards that what happened was what they meant.
- 0 in 10 use the words "timer", "too slow" or "not fast enough". If anyone does, lengthen the 1.2 s wait before touching anything else.
- Nobody stops a lie by accident. Check that Gary touches and stray doodles never count.
- Scripted: a strike through the words only; through "send →" only; an X; a scribble; a tick (sends); a ring (nothing); a mark on "i lost him" (stops); a finger held for 30 s (the hand doesn't move); a strike begun during the press (stops).

---

## 3. The trip string (ch4)

### 3.1 The rule

Draw a line in the gap between the stick and the bell and it becomes the string. If it doesn't reach, she ties the loose ends herself.

### 3.2 The writer's questions, answered

| Question | Answer |
|---|---|
| Must it connect the stick to the bell? | **No. Near enough is fine.** Any drawn line with some ink in the gap counts. An end within 22 u of the stick or the bell is attached: she adds a tiny knot there. An end further away: she draws the join from that end, a little crooked, and knots it. Your line is always the string, and the string always ends up tied at both ends. |
| What separates the two lines? | How much string. Compare the length of your ink with the straight distance from stick to bell. Table below. |

### 3.3 Numbers

Call the straight distance from the stick's tie point to the bell's ring D. The layout must make D between 120 and 160 u, with at least 60 u of clear paper above and below the gap, and the two ends within 30 u of the same height.

| Your line | `trapString` | Her reaction |
|---|---|---|
| Reaches both ends (within 22 u), under 1.7 × D, no loop, one or two strokes | `neat` | "...professional." |
| 1.7 × D or longer, or it crosses itself, or it's a scribble, or three or more strokes | `long` | "that's a lot of string." |
| Shorter than that but doesn't reach an end | `short` | No line. She finishes it with her joins and knots. |
| Nothing for 45 s | `hers` | She draws it, a little crooked. "fine. i'll do it." (P10x) |

`short` is a third state the bible doesn't have. A stub of a line is neither professional nor a lot of string, so neither recorded line fits. Her finishing it is the reaction. The writer may add a pencil note for it; none is needed.

Asides: *(you're better at lines.)* at 7 s (the bible's). At 22 s, smaller: *(stick to bell.)* **[W]**.

### 3.4 What the player sees and hears

1. The diagram is drawn and labelled. "string:" is written, with the gap after it. The pen rolls to you.
2. You draw. Your line is black ink.
3. She takes the pen, adds a knot at each end (and a join if you fell short): 0.3 s each, a small tight scratch.
4. **She tests it.** She flicks the string at the stick end. Your line shivers along its length (2–3 u, dying away in 0.5 s) and the bell tings, the one `ting` in the chapter. The shiver travels at 600 u a second, so a very long string tings late. Then her line.
5. On to "Setting it."

**Wrong attempts.**

| The player does | What happens |
|---|---|
| Taps | Nothing. The aside comes forward. |
| Scribbles on the cricket or the lamp | A stray. It stays. |
| Draws from the stick to somewhere else | It counts if any of it is in the gap. She joins the far end to the bell. It will usually come out `long`. |
| Draws bell to stick, right to left | The same as left to right. |

### 3.5 Engine

Nothing new. `GATE({ kind: 'route', targets: [the gap box: stick to bell, grown 16 u sideways and 30 u up and down], places: [{ id: 'stick', at: [x, y, 22] }, { id: 'bell', at: [x, y, 22] }], aside, aside2, timeout: 45, auto, then })`. A route gate already counts a short line with 2% of its points in the box, and `res.places` says which ends it reached. The length, the loop test and the joins are the ch4 builder's. New sound: `ting`.

### 3.6 How to test

- 8 in 10 draw a line in the gap within 12 s with no aside.
- 7 in 10 of those lines reach both ends within 22 u. If fewer, widen to 30 u.
- 8 in 10 agree with the line they got ("was that a lot of string?").
- Scripted: a straight line (neat); a sagging line at 1.5 × D (neat); a line with one loop (long); a zigzag at 2 × D (long); a 40 u stub from the stick (short, joined to the bell); bell to stick (neat).

---

## 4. Gary as companion (ch1 onward)

### 4.1 The rule

Rest a finger on the page and keep it still, and the lizard in the margin looks at you, trots over, and sits on the word nearest your finger. When her pen comes near he hides behind the nearest "gary". He comes to you; he never goes to her.

### 4.2 The writer's questions, answered

| Question | Answer |
|---|---|
| How long must a finger rest? | Still means moving slower than 40 u a second. At **0.35 s** still he lifts and turns his head to you and blinks. At **0.8 s** he sets off. |
| The mouse equivalent? | A cursor at rest over the page for 0.8 s, button up or down, that has moved within the last 6 s. A cursor parked longer is forgotten, so he doesn't cross the page to a mouse nobody is holding. |
| When does his walk to the care sheet fire? | At the end of voice line C109 ("...it's really good.") plus 0.2 s, if he has never yet reached you (`garyMet` is 0) and he isn't on his way to you right then. Details in 4.5. |
| How does he stay findable with no UI? | Seven things, all his own behaviour, in 4.4. |
| What happens the first time he reaches you? | He stops, looks up at your finger, blinks slowly, and his tail curls once. 0.6 s later the pencil writes *(he likes you. rude.)* beside him. Details in 4.6. |

### 4.3 Numbers

| Thing | Number |
|---|---|
| His size in ch1 | at least 70 u long and 14 u wide, both eye dots visible (the playtest read the 40 u one as a twig) |
| He sees a touch | head turned to it within 0.2 s, any touch or mouse move, anywhere on the page |
| He notices a still finger | 0.35 s |
| He sets off | 0.8 s |
| How far he will come | anywhere on the page |
| Trot speed | 110 u a second, or distance ÷ 4 if that is faster; never more than 4.5 s for the trip |
| Lizard gait | bursts of 0.35–0.5 s with stops of 0.2 s; at least two stops on any trip over 120 u |
| If your finger moves while he's coming | over 40 u a second: he stops and watches. Still again for 0.4 s: he carries on. Over 420 u a second within 110 u of him: he freezes for 0.7 s (already built). |
| Where he stops | on top of the nearest finished word within 70 u of your finger, lying along it, facing you. If there's no word, with his nose 24 u from your touch. Never under the fingertip, or you couldn't see him. |
| After you lift | he stays 2.5 s, looking about, then walks home |
| Her pen or hand within 60 u of him | he runs (200 u a second) to the nearest finished "gary" that is at least 80 u from her pen, and tucks under it with his tail sticking out. If there's no "gary", he scurries along the margin as now. |
| Coming out | when her pen has been more than 90 u away for 0.9 s he peeks; 1.2 s later he comes out. If your finger is still resting, he comes back to you. |
| Trust | +1 the first time he reaches you on each page, at most 6. (Today it needs a finger held on him for 0.9 s; change that to his arrival.) High trust for ch8 is 3 or more; tune that when ch3–5 exist. |

**At a gate** the same rule holds: a pen tip held still for 0.8 s (moved less than 6 u since it touched) calls him. The dot it leaves is not a mark and not a stray.

**The prologue** is different on purpose: there he only edges toward a finger (60 u at most, stopping at least 30 u short). He can't "reach" you until ch1, so the pencil line belongs to Saturday.

### 4.4 How he stays findable, without ever being pointed at

1. **He is big enough to be a lizard**, not a twig.
2. **He moves when nothing else does.** In any pause of 1 s or more between her lines, he does one small thing: a head turn to the word she just wrote, a tail flick, two steps, a throat flick. One every 4–7 s. Never in the first second of a voiced line.
3. **He comes in on every page of ch1**, slowly, with the small scratch of feet (built for the first four pages; make it every ch1 page). The sound comes from where he is.
4. **He watches her pen.** His head follows her nib. Everyone's eye is on the nib, and his is too.
5. **Once a page he walks into the writing.** On each ch1 page before 6pm, in one pause of 1.5 s or more, he leaves the margin for a named word, unprompted, unless your finger is down. Page 1: after "and loud." he trots to "crickets" and sits on it, staring. When her pen comes back for the next line he bolts under "gary" in "gary arrived.", tail out, peeks, and goes home. That shows two of his three habits in the first 30 s, exactly where the player is looking. Page 2: the care sheet walk (4.5).
6. **He looks at you.** Every time a finger lands anywhere, his head turns to it. A thing at the edge of your eye that moves when you touch is the strongest "it sees me" there is.
7. **The page talks about him:** "TALK TO HIM (HE LIKES IT)".

Never: a glow, a pulse, an arrow, sparkles, a bounce for attention, a note about him before the player has met him.

### 4.5 The care sheet walk

- **When:** the end of C109 + 0.2 s, only if `garyMet` is 0.
- **What:** he walks from the margin onto the taped sheet at 70 u a second. He stops for 0.8 s at the sheet's good drawing of Gary and looks at it, while she says "i'm kind of annoyed." Then he goes on to "TALK TO HIM (HE LIKES IT)" and sits on the words, at least 10 u clear of the tick box. The whole walk takes 4 s at most and is over before C111 ends, so it's done before the pen rolls to you.
- **He stays there** until you reach him, the gate ends, or her pen comes within 60 u (she ticks LID on the next line, so he hides under the sheet's "gary").
- **The invitation:** to tick that box your pen has to pass within 45 u of him. When your tick is done he steps to it, puts his nose on it, and looks up at you. **That counts as reaching you**, and the pencil line fires (4.6).
- A player who has already met him never sees this walk.

### 4.6 The first time he reaches you

"Reaching you" is either of:
- he comes to rest with his nose within 20 u of a finger that has been still for 0.8 s, or on a word within 70 u of it; or
- the care sheet case above.

Then, in order:
1. He stops, looks up at your finger, and blinks slowly (0.42 s, both eyes). His tail curls once.
2. Two tiny foot-pats on paper, at the level of his walking scratch. No chime.
3. 0.6 s later the pencil writes *(he likes you. rude.)*, size 20, on clear paper within 30 u of him, never over writing. No hand; it appears the way the gate asides do. If she is in the middle of a voiced line, it waits for the line to end (4 s at most), so the player's eye is free.
4. The note stays on the page until the page goes.
5. `garyMet` = 1, `garyTrust` + 1.

Once in the whole game. Every later arrival is the slow blink only.

### 4.7 A resting finger and hold-to-skip

A resting finger now means two things: "come here, Gary" and "skip". The rule:

- **On a first play, a resting finger never skips while doodle Gary is on the page.** It calls him.
- **On the two empty-margin pages of ch1 (9:34pm and 9:51pm), a resting finger also never skips, and nothing comes.** A player who rests a finger there to call him gets nothing at all. That is the empty margin, felt in the hand.
- On a replayed chapter, holding skips as now, unless the finger went down within 80 u of him (already built).

Hold-to-skip barely helps on a first play anyway (it waits out every voiced line), so little is lost.

### 4.8 Wrong attempts

| The player does | What happens |
|---|---|
| Swipes at him fast | He freezes (already built). |
| Scribbles on him | He runs behind a word and turns his back; a big scribble costs a point of trust (already built). |
| Draws near him | He watches the line being drawn. He doesn't run from your pen, only from hers. |
| Rests a finger while her pen is right there | He hides from her first, then comes to you when she moves away. |
| Never touches the page | He does his once-a-page trip into the writing, and the care sheet walk. |

### 4.9 Engine

All of this is `src/gary.js` (D2 piece 15), plus:
- **New, small (8.5):** a pencil note written on the wall clock at a given place, outside a gate.
- **New, small (8.7):** the hold-to-skip rule in 4.7.
- `LIZARD.gone()` at the 6pm crumple, as built. Mark the 9:34pm and 9:51pm pages `NOSKIP`.

### 4.10 How to test

- **7 in 10** new players have `garyMet` 1 or more by 6pm on Saturday. (The bible's bar is "over half". He carries chapters 3–8, so I'm raising it.) At least 4 in 10 by resting a finger, not only by the care sheet tick.
- 9 in 10 answer yes to "did anything on the page notice you?"
- 6 in 10 notice the empty margin at 9:34pm without being asked: they say so, or they touch the margin. Log touches in the margin strip on those two pages.
- 0 in 10 say something was highlighted or pointed out.
- With a mouse: he never walks to a cursor that hasn't moved for 6 s.
- Scripted: still for 0.3 s (nothing); 0.4 s (head turn only); 0.9 s (he comes); a far corner (he arrives within 4.5 s); the finger moving at 60 u a second while he's coming (he stops); her pen within 60 u (he's under "gary" within 1 s).

---

## 5. Ch8: from the doorbell to the green pen

### 5.1 The rule

From the doorbell at 5:58 until the diary's green pen rolls to you, your finger draws nothing. Not ignored ink: no ink.

### 5.2 The decision

**Not drawn at all.** If pencil still appeared, a player could scribble across her confession, and the page would be saying "you are still part of this". The point of the scene is that she doesn't need your hand.

But a screen that does nothing reads as frozen. So the page gives one small, honest answer: **doodle Gary, sitting still in the margin, turns his head and looks at your touch, then looks back at her.** He doesn't come. You and the lizard are both just there, listening.

**How long.** The bible says "until Otis's ok.". I am extending the no-ink span to the moment the green pen rolls to you (beat 11). Otherwise your first mark after the silence could be a grey pencil doodle during "i saw the posters from the bus", and the green would not be the first thing your hand does.

### 5.3 Numbers

| Thing | Number |
|---|---|
| Starts | the doorbell (5:58). Doodles made on the clock page before the bell stay; they are already on the paper. |
| Ends | the green pen coming to rest by you (beat 11) |
| Your touch | no ink, no pencil, no sound, no skip on a first play |
| Old strays showing through from the page before | off for these pages; the paper is clean |
| Gary | pinned in the margin; head turns to a touch within 0.2 s, holds 1 s, turns back |
| Asides | none |
| The `sound: on` switch | still works |

### 5.4 Engine

- **New, small (8.6):** a switch on the timeline, off at 5:58 and on at beat 11: a moving finger draws nothing, old strays don't show through, and holding doesn't skip on a first play.
- **New, small (8.8):** Gary can be told to stay put but still look at a touch (`stay` today also stops him looking).

### 5.5 How to test

- No more than 1 in 10 think it froze.
- 7 in 10 don't touch the screen at all between the doorbell and "ok.". That is the real bar: they're listening.
- Asked "why couldn't you draw?", 6 in 10 give an answer like "it was her turn".
- Scripted: draw across the page at 6:00 (nothing appears); hold for 10 s (nothing skips); at beat 11 the first stroke is green.

---

## 6. The contents page

### 6.1 The rule

Tap a ticked day to read it again. Tap any other day and her pencil writes *(not yet.)* beside Monday.

### 6.2 The decision

| The player taps | In the slice | In the full game |
|---|---|---|
| A ticked day (fri, sat, sun) | It replays from its start. The save isn't changed: flags and kept strokes stay as they were on the first play, marks made in the replay aren't kept, and hold-to-skip works as on any replay. At its end the book comes back to this page. | the same |
| The ribbon day (mon) | Pencil, beside "mon": *(not yet.)* | The book opens to that chapter. |
| A later day (tue … sun — 6pm) | The same single *(not yet.)* beside "mon", if it isn't there already. | Nothing. You can't read ahead. |
| The same again | Nothing more. The note is already on the page. | |
| Anywhere else | Nothing. | Nothing. |

One note, written once, always beside the ribbon. So a tester who taps Wednesday learns the same thing as one who taps Monday: the next page is Monday, and it isn't here yet.

### 6.3 Numbers

| Thing | Number |
|---|---|
| A day's tap target | its word and its tick, at least 44 u tall and 120 u wide |
| Space between rows | at least 44 u. Ten rows don't fit on every ruled line (32 u apart): use every second line, or two columns of five. |
| A drawn mark on a day | the same as a tap on it |
| The note | size 20, appears over 0.55 s, stays |
| Waiting | forever. No asides, no timeout, no music change. The one held note fades after 20 s to room tone. |

### 6.4 Engine

`GATE({ kind: 'mark', pen: false, taps: true, targets: the ten days, aside: null, timeout: none, waitMusic: null })`. The page itself is D2 piece 14. **The save must not be cleared at the end of the slice** (the first playtest's bug 13): the book reopens to this page. Replays must not write to the save (8.10).

### 6.5 How to test

- 9 in 10 testers, asked "is there more?", say yes, starting Monday.
- 8 in 10 tap a day without being told to.
- Scripted: tap sat (replays, returns here, `FLAGS` and `KEPT` unchanged); tap wed (the note is by mon); tap mon (nothing more); reload (opens here, ticks intact).

---

## 7. Other things in v3 a builder would have to guess

| # | Where | The gap | My rule |
|---|---|---|---|
| 1 | Ch2 | Is the map crumpled? | Never. See 1.0. The first page (8am, "very.") can still be crumpled. |
| 2 | Ch2 | OTIS'S (empty) is searchable, but it isn't on the built map. | Add it to the town and to the route gate's places, so `routePlaces` can hold it. |
| 3 | Ch2 | Where is doodle Bea when the afternoon starts? | Where the morning left her, glass in hand. She doesn't go home between looks. |
| 4 | Ch2 | When does doodle Gary leave the bus? | As her pen starts "afternoon" (1.0). |
| 5 | Ch2 | Which stroke does ch8 fly if the route timed out? | Her own short loop: `routeStroke` holds it. |
| 6 | Prologue | Pamela "watches the margin", then "watches him go". | Before Gary is drawn, her eyes go to the margin gap where he will live (y 406). After, they follow where he really is, including beside your finger. |
| 7 | Prologue | How much does Gary respond? | He only edges toward a finger (4.3). The pencil line can't fire before ch1. |
| 8 | Ch1 | Is it "the first time he reaches you" if the player met him in a replay? | The line is once per save. A replay never writes it again. |
| 9 | Ch3–5 | `truthTicks` is still listed in ENGINE.md. | It is `vetoes` now. Add `send1`–`send5`, `searchPlaces`, `searchRefused`, `trapString`, `garyMet`. |
| 10 | Ch3 | Moment 2: what exactly is the target? | The drawn photo (at least 110 × 90 u) and its "send →". Its crossed-out caption is the truth target. |
| 11 | Ch5 | The trap must be found (it sets up the second flashlight), but the other finds are optional. | It is the one required find. Doodle Gary's glowing run passes it. If your light hasn't held on it for 0.6 s after 60 s in the yard, the match lights the yard dimly and it shows. If it still isn't lit when the match dies, she sees it herself and the line plays. The second flashlight starts 2.5 s after "(not my cricket either.)". |
| 12 | Ch5 | How does the player know it was moved? | The scene must show the empty porch first. I suggest the extension cord runs off the porch into the dark and your light can follow it to the fence. Writer's and art director's call. |
| 13 | Ch5 | The optional suspects page. | If it's built, use section 1's ring rule with four targets, one mark, no refusals, no reaction. |
| 14 | All | When can "you're worse than gary." fire? | Ch2 onward, once a chapter, after a gate, when the chapter has 3 or more stray marks or 500 u of stray ink. Never in ch1 after 6pm, never in ch8. |
| 15 | All | Stray marks at gates where she wouldn't help you. | No underline and no aside brought forward at send moments and at the later search gates (8.3). |

---

## 8. Engine asks, for the engine lead

| # | Piece | Size | Needed by |
|---|---|---|---|
| 8.1 | `hit(mark, g)` gate option: returns the target ids a mark landed on, in place of the default 30% test | a few lines in `makeMark` | search, suspects, veto |
| 8.2 | A way for a chapter to end a waiting gate as "she did it herself": an `until(g, now)` option that returns true, or a `closeGate(g)` call | a few lines in `gateTick` | veto |
| 8.3 | `help: false` gate option: strays draw no underline and bring no aside forward | small | veto, later search gates |
| 8.4 | Her bare hand as something a gate's `draw` hook can place and pose (rest, press) on the wall clock; and her hand travelling with the pen lifted (no ink) on the timeline | medium | veto; the loop in the air |
| 8.5 | A pencil note written on the wall clock at a place on the page, outside a gate | small | Gary's first arrival; "(not yet.)" |
| 8.6 | A timeline switch: your finger draws nothing, old strays don't show through, no skip on a first play | small | ch8 |
| 8.7 | Hold-to-skip: on a first play, not while doodle Gary is on the page | a line in `skipOK` | Gary |
| 8.8 | `gary.js`: the v3 habits (section 4), and "stay but look" | medium (D2 piece 15) | ch1 on; ch8 |
| 8.9 | A leaf turn in the middle of a chapter, for a page that is kept | small | ch2 |
| 8.10 | Replays from the contents page don't write to the save; the save isn't cleared when the slice ends | small | contents page |
| 8.11 | `classify-test.js`: the marks listed in 1.7, 2.8 and 3.6 | small | all |

Nothing new is needed for the trip string.

---

## 9. Where I disagree with the writer or the director

1. **"About 40 s after the first look" (ch2).** I've replaced it with 15 s of nothing after a look. A fixed cap is a hidden timer.
2. **"The page crumples" (ch2, twice).** The map sheet can't be crumpled; ch7 and ch8 need it. It needs the director's ruling and the art director's layout (1.0).
3. **Refusals.** The bible is silent on whether a refusal uses up a look. It doesn't. Trying the canal has to be free, or players will stop trying, and the refusal is the point of the afternoon.
4. **Finding the refusal.** Nothing in v3 makes a player ring the canal. I've added the bridge crossing (1.4) as bait, and a bar for it (6 in 10 try).
5. **The veto's 5 s.** Kept, but with a 1.2 s wait, stop-on-touch, a long hover the first time, and one pencil aside at the first moment only. The bible has no aside at send moments; I think the first one needs it. The writer owns the words.
6. **A tick on the lie sends it.** New. The bible says only "cross it out, or let it go".
7. **A mark on "i lost him" stops the lie.** New. The director's review cut the lines for this; my version needs no line.
8. **Ch8.** No ink until the green pen, not just until "ok.".
9. **The Gary bar.** 7 in 10, not "over half". And the care sheet tick, with him sitting on the label, counts as him reaching you.
10. **Hold-to-skip.** Off while Gary is on the page on a first play.
11. **The trip string has a third outcome** (`short`) with no line.
12. **Looks.** I kept the bible's three, all counting. A player who uses looks on OUR HOUSE and OTIS'S can miss the frog and the bus time. Those plants are optional by design, so I've left it, but it is worth watching in the playtest.

**Words I need from the writer:** the search's second aside (placeholder *(draw round it.)*); the first send moment's aside (placeholder *(don't.)*); the trip string's second aside (placeholder *(stick to bell.)*).
