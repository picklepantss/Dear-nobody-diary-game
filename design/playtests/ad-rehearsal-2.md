# Art director: rehearsal-play.html, pass 2 (2026-12-21)

**Verdict:** the ink is better and the hair is now hatched, but the page reads as a chat log sitting over two drawings by different hands. It is not alive yet.

Paper 6 · Colour 6 · Line 5 · Lettering 4 · Composition 4 · Character 4 · Animation 5

I played it on an iPhone 13 and at 1440×900, with angry, then sad with a tear, then happy. Shots are in /tmp/claude-0/s/445919092116/scratchpad/ad2 (s1.png, s2.png, s_fl_strip.png, c_mix.png, c_shout.png, out/desk.png).

## Since pass 1
- **Fixed:** solid black fills are now hatched. The tape is yellowed with torn ends. The shout no longer hits the frame.
- **Remains:** the lettering is still one font with no glyph variation. The pen is still a white stylus. The punch holes are still flat dots. Otis's hair is still a clip-art crown. Bea is still a pole with ball hands.
- **New:** the hall hatching has become a row of rounded closed loops. The reactions stack up into a transcript.

## 5 biggest problems
1. **The hall hatching looks computer-made** (c_mix.png). The zigzag `hatch()` with mess 6 draws rounded parallelogram loops behind Otis, and that is the most mechanical thing on screen. Fix: draw separate pencil ticks that lift between strokes, 20–60 units long at about 62°, 5–9 apart, stopping 6–10 short of the frame. Leave a few gaps.
2. **The top half is a transcript** (s2.png). By the end, nine lines of text fill y 100–340 and nothing is drawn there. This is the "too writing-heavy" problem again. Fix: at most two lines per reaction. Swap one line per round for a drawing: a scribble of her own face, a tiny Otis doodle, a crossed-out word. The pencil asides at 19 units with #6a5d4d are readable, so keep them.
3. **The flinch reads as "fight me"** (s_fl_strip.png). She snaps from standing to a boxer's crouch with fists up in 2 frames, then holds dead still for about 1 s. Fix: one frame of anticipation (rise 2 units). Then recoil with the head back, shoulders up and arms crossed in front of her chest, with no fists. Overshoot 1 frame, then settle over 3 frames. During the hold, the ponytail should keep swinging for another 4 frames.
4. **The shout is a red font** (c_shout.png). "BEA! PHONE! IT'S OTIS!" is perfect typeset Nanum in #cf3840, laid over his shirt. Nobody on this page owns a red pen. Fix: Bea writes it in ink, fast and badly, as one line of uneven letters 30–48 units high, drawn on as strokes in 0.6 s, with "OTIS" underlined twice. Keep red for nothing, or for a single mark.
5. **Two illustrators** (10turn_angry.png). Bea is a 160-unit stick with a 17-unit head and 1 px features. Otis is a chunky bust whose head is 108 wide. Fix: both get redesigned in one line family (below).

## Smaller notes
- My sad face with a tear under one eye was read as "weird" because the tear counted as a third eye. Check tears before eyes.
- "(thanks though.)" at y≈372 touches "otis:" at y418. Keep 20 units clear around labels.
- The patch is a 15-sided polygon. Use 40 points with scissor jags.
- On desktop the page floats in a dark void. Add a sliver of a second page under it, offset 3/5 units.
- The pen cursor is still a white stylus. Make it a clear Bic with a blue cap.

## Protect
- The real-time drawing-on, and her pen travelling to the blank face.
- The warm page, red margin and pencil-grey asides.
- The idea that your face is his answer. It is the heart of the game.

## Redesign briefs
**Bea** (feet 0, up negative, height 172). The head becomes r 24 at (6,-150), so it is about 1/3.6 of torso+head. A 14-year-old draws herself big-headed. Her neck is two lines 8 apart, 10 long.
- **Glasses:** r 11 and r 10, centres 22 apart. Trace them twice, 0.8 offset, the way a ballpoint goes round twice. The bridge sits low. Add brows (6-unit strokes 3 above the frames). They are her main expression tool: up, flat and knitted.
- **Hair:** a high scrunchie (3 bumps, r 4) at (-12,-172). The ponytail is 6–8 separate curved strands, 60–80 long, that split into 2–3 tips. It is not a filled lozenge. It trails the head by 2 frames.
- **Top:** boxy and hip-length. It has 5 bands, and every second band is hatched, so it reads as striped at phone size.
- **Hands (the one detail):** sleeves pulled over her hands as "sweater paws". Each is a mitten bump 7×6 with a thumb nick. No balls at the wrists.
- **Jeans:** hatched, with one knee highlight only. A slight flare covers the shoe tops. The trainers are chunky, with a sole line and 2 lace crosses.
- **Line weights:** outline 2.0, interior 1.4, face 1.2, hatch 0.8.

**Otis.** Keep the face zone OFACE r54.
- **Head:** a slightly squashed potato, 116 wide and 104 tall, with the jaw wider than the crown. It should not be a circle.
- **Hair:** cut the spike polygon. Use 14–18 single flicks of 10–28 units radiating from a crown at (300,450). Add one 30-unit cowlick standing straight up.
- **Ears:** 16 wide, sticking out at 20°.
- **Neck and shoulders:** a short, thick neck 40 wide. Low, soft shoulders in an oversized hoodie, with the hood bunched behind the neck as a 3-bump curve.
- **The one detail:** two drawstrings, the left one 40 long and the right one chewed short (18, with a zigzag end).
- **Lizard:** keep the lizard, but make it smaller (30 wide) and put it on the hoodie pocket.
- **Line weights:** same ink and weights as Bea. Drop the grey 'otis' pen, because she drew him.

## Bold push
Let her draw, not narrate. Each reaction should be one sentence plus one quick doodle that answers your face.
