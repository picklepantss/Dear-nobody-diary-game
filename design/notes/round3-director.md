# Round 3: director's build spec (toy, never test)

Base: d384144. Timings come from the scheduled timeline (prologue P1 = 35.6 s, P2 to the gate = 28.5 s; ch1 P1 36.6, P2 21.0, P3 15.0, P4 25.1) and from the review-2 play log.

Rules for every item:
- No new voice: only takes already in vo/lines.tsv.
- New text is pencil, unvoiced, and sparing.
- Owners: **A** = builder A (prologue, ch1, gary.js), **B** = builder B (ch2), **E** = engine lead (RUB, PEEL, LIFT, free-mark), **S** = sound owner.

**Engine contract I'm assuming (E, must-have).** A `TOY({ id, things: [{ id, box, kind: 'rub'|'peel'|'lift'|'tap'|'draw', on(res) }], idle, cap, her })` page state:
- Any touch on a thing fires `on`. There is no recognition and no retry.
- A touch on nothing is a free mark: it stays on the page, and Gary may react to it.
- If no thing is touched for `idle` seconds (default 6), `her()` does the next thing herself.
- The page moves on when every thing is done or after `cap` seconds, whichever comes first.
- Every touched thing sets a flag, so marks can come back later.

This replaces `GATE` for everything below, except the contents page.

---

## 1. Cut list: prologue about 2:35, "the tank is empty." at about 5:05 (must-have, A)

The current state: the prologue runs 4:04, ch1 starts at 245 s, and c120 lands at about 440 s. Most of the time is in unvoiced lines, pauses, the car page and the three care-tick gates, not in her takes.

**Voiced lines.**
- **Cut:** p07 (fresh start, along with its unvoiced "new town. new school."); p10t (the tick variant, which has no gate now).
- **Optional cuts if still over:** p05 ("that's me."; p06 stands alone), then c103 ("and loud.").
- **Keep:** every other voiced line in the prologue and ch1.
- **Protected:** p11–p15 (wrong boy), p21–p22 (pamela), c105–c106 and c116/c116y (lid), c113 (misted), c124–c126.

### Prologue

| Page | Now → target | What changes |
|---|---|---|
| P1 day eleven | 35.6 → 27 s | `W(2.3)` before p05 becomes 0.9. Speed up `DRAW_BEA` (sp 1.9 → 2.6). |
| P2 beanpole | 28.5 + gate → 20 s + toy | Cut p07 and "new town. new school." p09's tail `W(3)` becomes 1.2. The gate becomes the smear toy (§3). |
| P3 wrong boy | ~32 → 26 s | Cut the unvoiced "like it was never a big deal." Final `W(1.4)` becomes 0.8. Keep the full beat before p13. |
| P4 wings | ~27 → 21 s | The big `DRAW_BEA` goes from about 9 s to about 5 s (sp .95 → 1.7). The wings and p16 stay as they are. |
| P5 otis/dean | ~38 → 30 s | Cut "boys are weird." Keep "otis didn't say anything." Keep the Dean walk-past, but tStop–tGo goes from 3.4 to 2.6 s. |
| P6 maine/pamela | ~36 → 20 s | Cut "today was the last day before / february break.", "for 9 days. the top part." and "it's mostly trees." Keep the p20 line with the "maine (far)" arrow, p21, the cat, p22, both boxes and "(in maine)". |
| P7 gary | ~35 → 28 s | Lizard draw `W(3)` becomes 2. The path to the margin goes from 3 s to 2.2 s, and `W(3.2)` becomes 1.5. The p26 marker, music out and `W(2.5)` stay. |

Prologue total is about 2:32 plus the player's time at the toy.

### Ch1

| Page | Now → target | What changes |
|---|---|---|
| 1 8am | 36.6 → 29 s | Gary's stare at "crickets" `W(1.8)` becomes 1.0. Tank thumbnail `W(1.4)` becomes .6. |
| 2 rule one | 21 → 19 s | Trim `W(1.6)` after c108 to 1.0. Nothing else. |
| 3 the car | 15 → **0** | **Cut the page.** "no signal at his nana's" is already said on the 9:51 page. |
| 4 care sheet | 25 → 21 s | c109–c111 stay. She ticks LAMP herself. No gate. |
| 5 evening (new toy page) | ~70 (3 tick gates plus write-ups) → about 38 s | See §3. Lines c112–c116 are fired by toys or by her when idle. |
| 6 6pm | 22 → 15 s | Cut "i don't know what normal is for him." and "i've known him one day." |
| 7 9:34pm | 15 → 12 s | `HOVER` 4.4 becomes 3.0. |
| 8 the tank | 13 s | Unchanged, because it is the beat. |

Ch1 to c120 is about 134 s, plus about 20 s of player play. That puts "the tank is empty." at about 5:05 of real play. If it measures over 5:20, take the two optional cuts above.

**Check:** builder A runs `play.js --speed real` and logs T at c120. Target T ≤ 310.

---

## 2. The prototype page: Saturday 9:34pm, the search (must-have, A + E + S)

This page replaces ch1 page9's scheduled list. It is a **drawing of her room**, not a list.

**Layout.** One page, drawn fast by her pen during c121 (about 5 s, "fast and low, building"). She writes each label beside its thing as c121 names it:
- the tank, top right, with the lid drawn on;
- the bed, left;
- her sneakers, middle;
- mom's boots by the bedroom door, bottom right, with a gap under the door;
- the radiator beside the door;
- the cricket tub, a deli tub with masking tape on the lid, on the desk, bottom left.

"behind the radiator" stays in pencil.

Then the music stays out, the hum bed plays, and the page is a TOY with idle 6 s and cap 40 s. The order is free.

| Place | You can | Found | Bea |
|---|---|---|---|
| **under the bark** (in the tank) | **lift** the bark flap | His **shed skin**, Gary-shaped, pale pencil. For half a second it's him. | Pen jolts toward it, stops. Pencil: "(skin. just his skin.)". `SET('foundSkin')` |
| **under the bed** | **lift** the bedspread hem | Dark hatching: a sock, a library book. If you drew crickets on the evening page, **your crickets are here**, in your stroke, alive and twitching. | "(yours. not him.)" if your crickets are there. Otherwise "(a sock. hi sock.)" |
| **my shoes** | **lift** the sneaker tongue, or **rub** inside it | A rubbing comes up: "10". | "(10. don't.)" The beanpole joke, said only to you. |
| **mom's shoes** | **lift** a boot | Under it, a dusty floor patch. | Pen pokes. Nothing. "(nothing.)" |
| **behind the radiator** / the floor | **rub** anywhere along the floor line | **Gary's footprints, as a pencil rubbing**: from the tank's leg to the radiator (a little smudge where he warmed) to mom's boots and under the door gap. Only the part you rub appears. | Her pen follows your rubbing to the door gap and stops. "(the door)". She strikes it out herself: "(~~the door~~ no.)" `SET('trailSeen', fraction rubbed)` |
| **the cricket tub** | **peel** the masking tape | The lid pops. Two crickets jump out across the page, and one lands on "LID." | c122 "the cricket tub." plays as your finger or her pen reaches the tape, before it opens. c123 "...no." follows when only crickets come out. Then "(please no)" in pencil. |

**Free marks.** If you draw anything on this page (a cricket, say), nothing comes for it. Pencil, once: "(he'd have had that.)" This is the loss, felt through a toy that has stopped working.

**Doing nothing.** Every 6 s idle, her pen does the next place itself: bark, bed, shoes, boots, tub. It **never rubs the floor**: the trail is only ever found by you. The whole page then runs about 32 s and ends the same way.

**Ending (always the same, cap or tub).**
- The tub is always last. Touching it early ends the search; any places left over get a single hard line through them in her pen, with no lines spoken.
- Then the hum, and "the lid." Her pen goes to the tank's lid drawn at the top. "LID. SHUT." in ink.
- c124 "i ticked it." She points at her tick on the care sheet. If `lidYou`, she points at **your tap mark** on the evening page, shown as a small inset.
- c125 "I TICKED it.", smaller.
- `W(2.4)`.
- c126 "...you too?" WHISPER.
  - If `lidYou`, her pen hovers toward the **middle of the page**, toward you, and not the margin.
  - Otherwise it goes to the empty margin, as now.
- Crumple.

**Sound (S).** Every lift, peel and rub has a paper sound under the hum: a lift flick, tape tearing, pencil-on-paper rasp. Crickets chirp twice when the tub opens. There is **no click** anywhere (the click belongs to ch7).

---

## 3. Every other gate: keep, replace or drop (ranked)

1. **Care ticks (3 tick gates) → replace (A, must-have).** The "evening" toy page: Gary drawn **big** (scale 2.2) in an open tank drawing. Cap 25 s, idle 6 s.
   - **Draw:** any blob or dot you draw becomes a cricket. It hops; Gary stalks and eats it. The first time, c112 "three crickets. they were not ready." Uneaten ones flee off the bottom of the page. That's where the bed is at 9:34, and they come back in §2.
   - **Rub** the tank glass: mist dots bead up and Gary does a slow, offended blink. c113.
   - **Idle:** she does crickets, then mist, herself. Then c114 and one pencil fact line: "wood frogs freeze solid all winter. then they thaw out." That plants ch2's pond. Then c115 always.
   - **The lid** is drawn a hair open. A tap on it plays `tap` (no click) → c116y and `lidYou`. Untouched for 6 s, she does it → c116.
   - She ticks the care-sheet thumbnail boxes herself, quickly, as each happens.
   - **This is the only care decision, and it is the one that comes back in §2.**
2. **Search circles (3 circle gates, ch2) → replace (B, must-have).** A TOY on the map:
   - **THE WING PLACE:** lift the takeout-box flap; c214.
   - **THE POND:** rub the ice hatching. The frozen frog comes up as a rubbing; c215. It pays off c114's fact.
   - **BUS STATION:** peel the timetable taped on; 5:40 underneath; c216. This is always last, as the tub is.
   - **CANAL and DEAN'S:** touching them, her pen slams "(NO NO NO)" heavier. c210 plays once and `searchRefused` is set. Not searchable.
   - Idle 8 s: she does them in the order wing, pond, bus.
   - Drop `again`/`look` and the ring hit-testing.
3. **Beanpole (cross gate) → replace (A, must-have).** The marker word is the toy. Any touch on it **smears** it: rub on marker means a graphite-grey drag of your finger. She then strikes through the smear in one line and p10 "thanks." plays, WHISPER, the first time she notices nobody. Timeout 8 s, no aside: p10x "fine. i'll do it." Drop p10t. `SET('prologueMark', 'smear'|'hers')`. Bonus: the next page shows beanpole's **reversed indentation**, faint. Rubbing it brings it up (later, A).
4. **Route (ch2) → keep as a free mark (B, must-have).** Any stroke counts, with no route parsing beyond which places it passes (for c210). She flies it in ch8, so it is remembered. c211 on timeout stays. c212 "you're worse than gary." moves to the first free mark you make on the **plan** page, once.
5. **Leave (ch1 page corner) → keep (A).** It is already a lift. Lifting the corner shows the next page's first word ("8am.") underneath, then it turns.
6. **Facts flap on the care sheet (new, A, must-have).** Lift page four's folded corner: it springs back, and **she tapes it down with a second strip**, "(later.)". It is never readable. ch8 payoff (writer): she peels **your** strip.
7. **Contents (taps) → keep (B).**

---

## 4. Mess and rhythm, per page (A for prologue/ch1, B for ch2)

Pencil is unvoiced. ★ marks a place to break write-pause-write.

**Prologue**
- **P1:** beside the 100-tall self-portrait, a height arrow and "(not to scale)".
- **P2:** ★ the smear toy *is* the break. Keep "beanpole" pressed hard.
- **P3:**
  - Mess: a scribbled blob-face labelled "(right boy)" with an arrow, crossed out, beside drawn Otis "(wrong boy)".
  - ★ p14 and p15 run back to back with no pause.
- **P4:** wings, unchanged. ★ already the break.
- **P5:**
  - Mess: in the right margin, the **eleven questions**, tiny and numbered, fast cps. Some get Otis's one-word answer in his caps. "1. does he bite — NO. 4. middle name? — GARY. 9. can i hold him — LATER." The rest are a column of "?"s; draw them as written. This builds Otis.
  - Dean: when he stops, she adds an arrow and "(that's him. first-day one.)". Dean is now the beanpole boy, on screen, and he knows about Gary. *(A, must-have: it fixes "Dean is thin" at no cost.)*
- **P6:** under "(in maine)": "(4 birds. 1 hamster. allegedly.)".
- **P7:** after p26, margin Gary walks onto "i said ok." and sits on the "o". He is scale 1.4 in the margin from now on, not a squiggle.

**Ch1**
- **8am:** "- otis" gets " (for 5 min)" added after a beat.
- **Rule one:**
  - Mess: "rule two?" then "(there is no rule two. i asked.)".
  - ★ The click page stays as it is, because its silence is the break.
- **Care sheet:**
  - Otis's drawing of Gary restored (the art director's fix 8).
  - Bea annotates in pencil with an arrow to the double underline: "(he underlined his own name. twice. with a ruler.)"
  - On "talk to him (he likes it)", Otis's small add: "(anything. he likes facts.)". That is Otis's voice, and it sets up c114.
- **Evening toy:** ★ the whole page is the break. She stops writing; you play.
- **6pm:** Gary drawn large, from behind, facing the wall, tail curled. This replaces the two cut lines.
- **9:34 / tank:** keep empty. The emptiness is the mess.
- **Search:** ★ player-paced; her lines fire on your touches.
- **9:51 phone:** see §5.

**Ch2**
- **8am:**
  - Mess: "very." underlined three times, then the underlines are scratched out.
  - ★ c201 lands *on top of* the end of the question with no pause (TOO QUICK).
- **Plan:** ★ c202 overlaps the tail of "until something happens." Keep the bad lizard-thought bubble.
- **Map:** no new mess (it needs decluttering, per the art director). Gary stays absent: the 9:34 rule holds.
- **Afternoon:**
  - ★ The toy search.
  - Mess: at the bus, her doodle self holds the magnifying glass up to the timetable.
- **8pm:** see §5.

---

## 5. Lies tally and ending: quick wins (must-have)

1. **Lies tally (A in ch1, B in ch2).** The mark is made **on the lie first**. She texts "fine.", her pen puts one short stroke right after "fine.", then writes "lies:" in the top margin and moves the stroke there. A thin pencil arrow from "fine." to the tally stays on the page. On Sunday the same happens on "very." with a second stroke and arrow. No words and no number: the player reads "this counts her lies" from the arrows. The rule that the tally is never a score still holds.
2. **Ending (B + S).**
   - 8pm page: after the tap on the empty phone, wait 1.5 s. The phone **buzzes once** (S: the existing `buzz`), and the screen lights as a pencil glow. She doesn't look at it.
   - Pencil, last line: "(i'm not looking.)" This is the theme in four words: she holds things in. It sets up ch3's 9:14 snowbank text without spoiling it.
   - Then the contents page as now, "(not yet.)" beside mon.
   - Final hold: one more faint buzz under the held chord at about 6 s.
3. **Later (writer):** payoffs for `foundSkin`, `trailSeen`, `searchRefused`, `searchPlaces` and your crickets.
   - `trailSeen` feeds ch7's "he went PAST the canal": the trail went under the door, so a returning player saw he left the house on night one.

---

## Ranked build order

**Must-have this round**
1. E: the TOY contract (rub/peel/lift/tap/draw, idle `her()`, cap, flags). Everything depends on it.
2. A: the 9:34 search page (§2), with S's paper sounds.
3. A: the evening toy page, replacing the care ticks; big Gary; the lid tap (§3.1).
4. A: the prologue and ch1 cuts to time (§1). Verify c120 at T ≤ 310.
5. B: the ch2 search as a toy (§3.2).
6. A: the beanpole smear (§3.3), the facts flap (§3.6), and Dean "(that's him. first-day one.)".
7. A/B: tally arrows; the 8pm buzz plus "(i'm not looking.)" (§5).
8. A/B: mess items marked must-have, plus the eleven questions list and the care-sheet annotations.
9. B: route as a free mark; c212 moved to the plan page.

**Later**
- 10. A: beanpole's reversed indentation, rubbable on P3.
- 11. A/B: the remaining mess items (P1 height arrow, P6 allegedly, rule two, "very." underlines).
- 12. Writer: flag payoffs (§5.3) and the ch8 tape peel.
- 13. Producer: a blind real-time playtest. The target is that **no stretch runs longer than 45 s without something for the hand**. Today's worst gap is about 90 s.

**Definition of done**
- `play.js --route none` finishes with the same ending, so nothing can fail.
- Real-time c120 ≤ 5:20.
- Every page that has a toy says nothing to the player: no asides, no "(tick it.)".
