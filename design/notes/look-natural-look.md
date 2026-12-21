# The natural look: audit, rules, old paper and 2003, and sketch-led storytelling

From the art director, 21 Dec. Read-only work on the session branch. Stills were rendered from the built game (`grab.js`), plus the toy strips in scratchpad/toy/. I looked at stills, not motion; RUB I did not examine. Sizes are page units (page 390 × 780).

**The diagnosis in one line.** Everything Bea draws looks hand-made. Everything the *engine* draws (paper pieces, tape, shadows, turns, curls, the phone, the timetable) is clean vector with a blurred drop shadow and a smooth tween, and that is the part that reads as computer-made.

Mocks (canvas only, drawn over real stills; `mock.js` here has the code):
- mock1-taped-sheet.png: the care sheet and its tape. Shows the direction.
- mock3-peel.png: the peeled corner. Shows the direction.
- mock2-leaf-turn.png: the leaf turn. **Only partly successful**: it shows the bend as bunched strips but does not yet read as a turning sheet. Treat the written spec below as the brief, not the picture.
- In mocks 1 and 3 my smudge-shadow strokes are too coarse and too regular; the real one should be finer (see 2.6).

---

## 1. Audit: what reads as computer-made, and the fix

| # | element | what gives it away | exact fix | owner |
|---|---|---|---|---|
| 1 | **Taped sheets (care sheet, notes, PIECE)** | A perfect rectangle of one flat yellow; ruler-straight rules at one alpha; a Gaussian drop shadow all the way round, so it floats like a UI card. | Outline from 40 to 50 points with 0.9 wobble; one edge torn. Paper tone varies (14 soft blotches at 5 to 7%) and has grain (2.2). Rules drawn as hand lines whose alpha varies 0.30 to 0.46 along the sheet. One faint fold crease across. **No blur shadow**: a pencil-smudge shadow on the bottom and right edges only, and only along the 40% of the edge nearest a lifted corner. One corner bent, shown as a lighter triangle and a dark crease. | engine |
| 2 | **Tape** | An opaque cream lozenge, same on every piece, zigzag ends too regular. | See-through: draw with `multiply`, `rgba(222,196,128,.55)` (yellowed, 2003), so rules and paper edge show through it. Ends torn with 7 irregular teeth. 5 uneven sheen bands across it at 10 to 24% white. 1 or 2 wrinkle lines. A 0.6 dark line on its lower edge only. Length 30 to 46, never two the same angle. | engine |
| 3 | **Leaf turn** | A rigid flat card rotating about the spine, tinted one even grey, eased smoothly: a 3D card flip. | A sheet that bends. Split the page snapshot into 48 to 60 vertical strips; the free edge leads, the strips two thirds out bunch up (the bow), the 46 nearest the spine stay flat until the last third. Shade each strip by its slope, not the whole sheet. Lay a soft band of shadow 80 wide on the page beneath, beside the fold, strongest mid-turn (26%). The top corner leads the bottom by 0.08 s (it is turned from the top corner). **Play it as 6 held drawings on twos** (1.5 s total: 2 slow, 2 fast, 1 overshoot, 1 settle), not a continuous tween. The back of the leaf shows the page's ink mirrored at 8%. | engine |
| 4 | **Crumple** | The best of the set, but the facets are flat-shaded polygons with straight edges and it tweens at 60 fps. | Keep the shape. Play on twos. Add grain to the facets and a hand line (0.7) on a third of the crease edges. Shadow under the ball: smudge, not blur. | engine |
| 5 | **PEEL curl** | A cone with a smooth yellow gradient and a soft shadow: the stock "page curl" of web design. | A flat fold. The peeled corner is a triangle folded back, showing the back of the sheet (paler, no rules, more grain). The fold is a pencil-dark line; inside the fold, 16 short hatch strokes instead of a gradient. It moves in 4 held positions as the finger drags, not continuously. | engine |
| 6 | **LIFT flap** | A grey gradient triangle and a flat grey shadow polygon under the flap. | Same as 5: flat fold, hatch in the fold, smudge shadow. The flap's underside is the paper's back (4% lighter, mirrored ink at 8%). | engine |
| 7 | **Timetable** | Crisp system fonts (Arial, Courier) at perfect registration on a flat fill. | Print it badly: text drawn to an offscreen canvas, then stamped with ±0.3 jitter per row, 6% dropout specks, a 0.4 offset ghost in the header band. Paper with grain and one vertical fold. Make it a 2003 folded timetable panel (section 3). | engine + builder B |
| 8 | **Phone** | A smartphone, in ruler-straight rounded rectangles. Wrong period and an app icon. | Replace (section 3): her drawing of the kitchen cordless or a brick phone, wobble 1.0, drawn twice over on one side. | builders A, B |
| 9 | **Red ribbon** | A flat maroon bar with a blur shadow. | A woven ribbon: edges with 0.5 wobble, cross-weave as 1-unit diagonal ticks at 10%, a frayed V end (5 threads), one gentle S-bend. Smudge shadow on one side. | builder B |
| 10 | **Shadows everywhere** | `shadowBlur`: a perfect soft halo. Nothing on paper casts one. | One shadow recipe for every real object (2.6). Remove `shadowBlur` from pieces, tape, pen, ribbon, crumple. | engine |
| 11 | **Gradients** | Linear gradients on the pen barrel, curls, vignette. | Allowed only at 12% or less and over 150 units or more (paper tone). Everything else is hatching or two flat tones with a hand line between. | engine |
| 12 | **Smooth tweening** | Things glide at 60 fps with ease curves. | Twos and holds (2.3). Real objects move in 3 to 6 held positions. | engine |
| 13 | **Perfect geometry** | `arc()` circles, `rect()` boxes: the tally circle, tick boxes, map streets, the door, the phone. | Every shape through the hand-line function (2.1). A circle closes with a 4 to 8 overshoot or a gap. A box's fourth side misses the first corner by 1 to 2. | builders, engine helper |
| 14 | **Uniform fades** | Pencil asides and erasures fade as one alpha ramp. | Pencil appears by being drawn. Erasing leaves a ghost at 10% and crumbs (6 to 10 specks) that stay 2 s. Nothing cross-fades. | engine |
| 15 | **Paper texture** | Evenly mottled, same on every page, creases identical on every page. | Per-book and per-page marks (section 3). The two creases stay (they are the book's); everything else varies by page seed. | engine |
| 16 | **The pen** | Clean barrel with gradient and blur shadow. | Two flat tones, a hand outline that boils when it moves, smudge shadow. | engine |
| 17 | **Printed fonts on pieces** ("LOST: one lizard") | Perfect Courier. | A typed or photocopied look: per-letter baseline jitter ±0.4, 1 letter in 12 heavier, toner specks. Or her marker, if she made it. | engine |

---

## 2. Natural-look rules (for the engine; all implementable in canvas 2D)

### 2.1 The hand line
- Every line is a polyline with a point every 5 to 8 units, each displaced by noise: amplitude 0.5 for careful lines, 0.9 normal, 1.6 fast.
- Width varies along the stroke: ×0.75 at the start, ×1.1 in the middle third, ×0.6 at the flick end.
- Lines overshoot corners by 1 to 3. Long straight lines are drawn in two goes that overlap by 6 to 10.
- Important outlines are gone over twice, the second pass offset up to 1.2. One in three, not all.

### 2.2 Grain
- One 256 × 256 noise tile, made once, drawn with `multiply` at 6% over the page and 8% over taped paper, offset by the page seed.
- Ink is not solid: pen strokes at 92 to 100% alpha varying along the length; pencil 35 to 55% with the grain tile knocked out of it at 30% (`destination-out`), so paper shows through.
- Filled blacks (hair, trousers) are scribble fills: back-and-forth strokes that leave 3 to 6% of the paper showing at the edges.

### 2.3 Time: twos, holds, boil
- **Drawings that are alive boil**: 3 versions of each line (different noise seeds), cycled at 8 a second. Amplitude 0.5.
- **Drawings that are not alive do not boil at all.** Dead still. The contrast is the effect.
- **Coming alive:** the boil starts on the eyes only for 0.4 s, then the whole figure; first move is an anticipation (2 drawings the wrong way), then the action on twos (12 drawings a second).
- **Freezing back:** the action ends on a held pose for 6 frames, the boil drops to the outline only for 0.5 s, then stops on the cleanest of the three versions. A figure never fades out; it walks off, is crossed out, or is rubbed out.
- **Holds:** every action has a held key pose of at least 0.25 s. Nothing drifts.
- **Real objects** (paper, tape, pen, ribbon) move on twos too, in 3 to 6 positions, with one overshoot and settle. They never boil.
- Camera: none. The page never zooms, pans or shakes.

### 2.4 Hatching instead of fills
- Shade with parallel pencil strokes: spacing 3 to 4, angle about 35° (she is right-handed: strokes rise to the right), length varying ±30%, 2 in 10 strokes missing.
- Darker: a second layer at 60 to 70° to the first. Never a third.
- Colour areas (blue water, the last green): the same hatching in that pen, never a flat fill.

### 2.5 Imperfect geometry
- No `arc`, `rect`, `roundRect` or `ellipse` for anything drawn. No two repeated things identical (windows, tick boxes, tally marks): vary size ±8% and tilt ±0.04.
- Lettering sits on the ruled line ±1.5 and drifts up to 3 over a long line.
- Taped pieces tilt 0.02 to 0.09. Nothing is square to the page.

### 2.6 Light and shadow on paper
- Light comes from the top left, always.
- **The smudge shadow:** 120 to 200 very short strokes (2 to 4 long, 0.8 to 1.4 wide, 4 to 8% alpha, the grain knocked out) within 3 units of the bottom and right edges, densest where the object lifts. Drawn once and cached. It should read as graphite rubbed with a finger, not as dashes.
- A lifted edge gets a thin light line (white at 20%) on top and the smudge below.
- Paper under a turning leaf darkens in a band; paper never glows.

### 2.7 Wear from the hand
- Where she has written a full line, a faint smear trails right of pencil text (2% over 30 units). Ballpoint: see 3.

---

## 3. Old paper and winter 2003

**The page colour does not change.** All of this sits on the same warm tan.

### 3.1 Per book (the same on every page)
| mark | recipe | keep it subtle by |
|---|---|---|
| Yellowed edges | 60 units in from the outer and bottom edges, `rgba(150,105,40)` rising to 10 to 12% | never on the spine side |
| Backpack crease | the existing soft horizontal crease; add a light line above and a dark line below it, 10 to 16% | one crease only |
| Faded blue rules | rule colour to `#a9a79a` at 70% (a blue that has gone grey-tan), alpha varying ±15% along each line; a few rules break for 4 to 10 units | do not go bluer; the warm page must stay warm |
| Dog-eared corner | bottom right, 30 units, a folded triangle with a crease line; it is also what the player lifts to turn | one corner, always the same |

### 3.2 Per page (seeded; most pages get one or none)
| mark | how often | recipe |
|---|---|---|
| Foxing specks | every page, 15 to 26 specks | ellipses 0.5 to 2.7, `rgba(140,92,40)` 10 to 26%, clustered toward the edges |
| Cocoa ring | **once in the whole game** (suggest Saturday 9:51pm, the night page) | three rings of radius 34, widths 1.6 / 3.5 / 0.8, alphas 13 / 7 / 5%, open for 40° of the circle |
| Pencil smear | on pages with a lot of pencil | 2 to 3.5% grey drag to the right of the pencil lines |
| Torn perforation | only on a page she rips out (the crumple) | the stub stays at the spine: 20 to 28 torn tabs, and stubs accumulate through the book |
| Ballpoint blob and skip | 1 blob per 2 pages, 1 skip per page | blob: a dot 1.6× the line width at a stroke start; skip: 3 to 6 units of a stroke at 30% alpha, then she goes over it |
| A sticker | at most one a chapter, hers, from 2003 (a gold star, a fruit sticker, a price label) | flat, slightly misregistered print, one corner lifting; never a character from anything real |

- **Her pens, 2003:** the black is a ballpoint (blobs, skips, a groove you could feel). The blue is a gel pen: slightly milky, lays down wetter, and is the only gel colour she owns. No new ink colours; green is still saved for the end.
- **Tape** is yellowed masking tape (audit 2). Older pieces can have tape that has let go at one end.
- This amends the first rulebook's "no stickers": one plain sticker a chapter is allowed. Patterned tape, glitter and craft-shop decoration stay out.

### 3.3 Period props, as she draws them
| prop | where | how it is drawn |
|---|---|---|
| **Her phone** (replaces the smartphone on Saturday 9:51pm and Sunday 8pm) | "mom: how's the lizard? / me: fine." | No texting in her pocket in 2003 unless she has a brick phone. Two options for the writer: (a) a chunky brick phone, 150 tall, tiny 5-line screen, big keypad, stub aerial, with the texts as its screen's blocky lines; (b) a note on the fridge and the kitchen phone. For the look, (a) keeps the script. |
| Corded kitchen phone | Sunday 8pm ("maybe maine doesn't have phones.") | Wall phone with a long curly cord that sags to the floor; the cord is one continuous hand line with 30 loops. The pen taps the receiver; nothing happens. |
| Answering machine | Monday onward | A box with a tape window and one light. The light is the only thing that boils: a red dot blinking on twos. "0" in a seven-segment window. |
| Paper bus timetable | Sunday afternoon | A folded panel, salmon, two folds, typewriter rows, a staple hole (audit 7). |
| Polaroids / disposable camera | posters chapter | A white-bordered square with a thick bottom margin, taped in; the image is her pencil drawing of a photo, since we cannot have a photo. A disposable camera drawn with its cardboard sleeve and thumb wheel. |
| CRT TV | home scenes | A deep box, curved glass, two knobs or a button row, rabbit-ear aerial; screen hatched, with a pencil glare stroke. |
| Cars | street scenes | Boxy late-80s and 90s saloons and one minivan: three-box shapes, square lamps, wing mirrors on stalks. Drawn in 8 to 12 lines. No modern rounded SUVs. |

### 3.4 The 2003 world kit (for the living scenes)
- Street: wooden utility poles with sagging wires, mailboxes on posts, chain-link, salt-stained snowbanks ploughed to the kerb, a payphone outside the wing place, newspaper boxes, a video rental shop sign with no real name.
- Kids: backpacks worn on both straps and hanging low, puffy coats, hats with pom-poms, a Discman with wired headphones, a scooter.
- Home: kitchen wall phone, fridge with magnets and a paper calendar, VHS tapes in a stack, a boxy desktop computer nobody uses in the story.
- Never: a flat screen, earbuds without wires, a logo or character from anything real.

---

## 4. Sketch-led storytelling: a visual language

**Rule of thumb for the game director: on any page, if a sentence describes something she could have drawn faster, she draws it and the sentence goes.** Target: half the beats of a chapter are carried by a drawing, and no more than two pages in a row are words only.

| device | what it is in a real 13-year-old's notebook | what it can carry in the slice, instead of written lines |
|---|---|---|
| **Margin doodles that react** | Small figures in the margin that look at, point at or hide from the words. | Doodle Gary already does this. Add: little Bea in the margin reacting to her own sentences (covers her face at "it was the wrong boy."; an eye-roll at "fresh start"). Replaces "boys are weird." and similar asides. |
| **Quick thumbnails** | Three or four tiny sketches in a row, 50 wide each, to show a sequence. | Saturday's ticks: instead of "three crickets. they were not ready." and "i misted him. he looked at me like i'd misted him.", two thumbnails each (cricket before / cricket gone; Gary dry / Gary damp and offended). Keep the voice lines; drop the written ones. |
| **Diagrams with arrows and labels** | A thing drawn large with arrows: "lid", "his sun", "(loud)". | Saturday 8am: the list "a tank / a lamp (his sun) / crickets (alive) (loud)" becomes one labelled diagram of the tank with arrows. "rule one" is an arrow to the lid with "CLICK". The empty tank at 9:34 is then the same diagram with nothing in it. |
| **Comic-strip panels** | Three or four hand-ruled boxes with stick figures and one bubble each. | Prologue "so at lunch i walked up and said 'yeah. beanpole. that's me.' / it was the wrong boy. / he said 'ok.'": three panels (she walks up; she says it; Otis: "ok."). The Dean walk-past is a fourth panel. Replaces five written lines. |
| **A sketch drawn over and corrected** | A first try crossed out or drawn over heavier beside it. | Otis's Gary on the care sheet against her attempt next to it, crossed out ("it's really good. i'm kind of annoyed." needs no second sentence). Also chapter 4's poster. |
| **Scribbled-out faces** | A face drawn and then scribbled over hard. | Dean: every time he is drawn in the first chapters his face is scribbled out by her, until Friday, when she draws it properly. The boy who said "beanpole" on page 1 gets a scribble for a head. Replaces "(dean)" explanations. |
| **Before / after** | Two drawings side by side with "before" and "after". | The tank Saturday 8am / 9:34pm on facing halves of the big-moment page. Sunday morning: "the plan" (Bea with magnifying glass, heroic) / "what happened" (Gary on the bus). |
| **Maps** | Home-made maps with NO and arrows. | Already the heart of Sunday. Add a small one in the prologue: "maine (far)" as a tiny map of two dots and a very long dotted line, replacing "the top part. it's mostly trees." |
| **A sketch that takes over the page** | A doodle that grows across lines and over the writing. | The wings (already). Sunday's chase ribbon (already). Add Saturday night: the search is not six fragments of text but her own pen line running to each place in a drawn room (bed, shoes, radiator, cricket tub), the words written along the line as it goes. |
| **Tallies, lists and countdowns** | Marks kept in a corner. | The lies tally and OTIS BACK already. Add the "eleven questions" as eleven question marks crammed in the margin, replacing "~~i asked one question~~ ...i asked eleven questions." as text. |
| **Living scenes** (the animation lead's system) | A drawn place that moves for a few seconds and freezes. | One per chapter at the start, to get out of the bedroom: the walk to school (prologue), the car leaving for the bus station (Saturday), walking the map route for real along one street (Sunday). Each ends frozen as a drawing she "made", and the writing starts beside it. |

**Guard rails.** A drawing replaces a written line only when the voice line still plays (the story must not lose words she says). Panels and diagrams are hand-ruled and wobbly, at most 4 panels a page, and they obey the air rule: a third of the page stays empty.

---

## 5. Ranked fix list

**Before the user sees the next build**
| rank | fix | owner | period? |
|---|---|---|---|
| 1 | Taped pieces: irregular outline, grain, varied rules, no blur shadow, smudge shadow, bent corner (audit 1, 10) | engine (PIECE / TAPED) | |
| 2 | Tape: see-through, yellowed, torn ends, sheen bands (audit 2) | engine | yes |
| 3 | Leaf turn: bending sheet, shadow band, six held drawings on twos (audit 3) | engine | |
| 4 | Replace the smartphone on Saturday 9:51pm and Sunday 8pm (3.3). Needs the writer's call on brick phone or kitchen phone. | builders A and B, writer | **yes** |
| 5 | PEEL and LIFT: flat fold with hatching, held positions (audit 5, 6) | engine | |
| 6 | One shadow recipe; remove `shadowBlur` from pen, ribbon, crumple (audit 10, 16) | engine | |
| 7 | Sketch-led pass on the slice: the tank diagram, the lunch comic strip, the search as a drawn line (section 4) | game director, then builders A and B | |

**Next**
| rank | fix | owner | period? |
|---|---|---|---|
| 8 | Old-paper layer: yellowed edges, foxing, faded rules, dog-ear; the one cocoa ring (3.1, 3.2) | engine | yes |
| 9 | Twos and holds for all real objects; boil only on living drawings (2.3) | engine, animation lead | |
| 10 | Hand-line helper, and every `arc` / `rect` in chapter art through it (audit 13) | engine helper, builders | |
| 11 | Timetable as a badly printed folded panel; printed text on pieces jittered (audit 7, 17) | engine, builder B | yes |
| 12 | Ballpoint blobs and skips; gel-pen blue (3.2) | engine | yes |
| 13 | Ribbon woven and frayed (audit 9) | builder B | |
| 14 | Crumple on twos with grain and hand-line creases; torn stub left at the spine (audit 4, 3.2) | engine | yes |
| 15 | Erasing leaves a ghost and crumbs; no cross-fades (audit 14) | engine | |
| 16 | 2003 world kit for living scenes (3.4) | animation lead | yes |
