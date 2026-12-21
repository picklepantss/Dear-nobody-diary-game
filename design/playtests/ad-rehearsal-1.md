# Art director — rehearsal-play.html, pass 1 (2026-12-21)

**Verdict:** the drawing-on is charming and the idea lands, but the marks look like one clean vector tool and a font, not a girl with a ballpoint. Tidy, not alive.

Paper 6 · Colour 6 · Line 4 · Lettering 4 · Composition 5 · Character 4 · Animation 6

Played at iPhone 13 (390×664, page scale 0.85) and 1280×800. Three turns: smile, angry, crying open mouth. Shots in /tmp/claude-0/s/445919092116/scratchpad/ad1

## 5 biggest problems
1. **Line is vector-perfect.** (/tmp/claude-0/s/445919092116/scratchpad/ad1/cu_sheet.png) Otis's face circle, smile, frown and Bea's glasses are even-width, smooth, closed curves. Ballpoint skips, blobs at stroke starts, thins on fast curves. Fix: pressure taper (0.6× at ends, 1.3× at slow points), 1–2 px gaps every ~40 px, a darker blob at each pen-down, and strokes that overshoot their joins by 2–4 px. Boil at 8 fps (on twos), amplitude 0.4 px, never more.
2. **Flat black fills.** Bea's hair, her trousers and Otis's zigzag hair are solid #222 shapes, the heaviest thing on the page and the most computer-made. Fix: fill with dense scribble or hatching (lines 1.5 px apart, 2–3 directions) so paper shows through; Otis's hair: cut the clip-art spikes and draw 15–20 loose flicks.
3. **The tape is a transparent polygon.** (/tmp/claude-0/s/445919092116/scratchpad/ad1/cu_otis_angry.png) Straight edges, flat ~40% cream, no torn ends. It reads as a Photoshop selection. Fix: zigzag torn short ends (5–7 teeth), a yellowed tint (#e9dcae, 70% alpha), a 1 px lighter top edge, the face lines under it slightly greyed, and lift one corner. Also cut the patch count to one per redo.
4. **The lettering is a font.** (/tmp/claude-0/s/445919092116/scratchpad/ad1/cu_letter.png) Every "t" and "e" is identical, and the baselines sit dead on the rules. The pencil asides are ~9 css px and grey on tan. That's too small and too faint on a phone in daylight. Fix: 2–3 glyph variants with ±1.5 px baseline jitter and ±2° rotation per word. Asides go to 11 px minimum at #6b5a48 or darker. The red shout "BEA! IT'S OTIS! PHONE!" collides with the mirror frame and "ring.": move it into the clear area above or beside, and let it be scrawled (variable size, one letter bigger).
5. **The character design is generic.** (/tmp/claude-0/s/445919092116/scratchpad/ad1/cu_sheet.png) Bea is a stick neck, ball hands and a pole body, with thin and heavy lines fighting each other. Otis's blank face is a Charlie Brown circle. Fix: one weight family for everything (1.6–2.4 px). Give Bea one memorable drawn detail she'd actually draw: chewed sleeve cuffs, a hair tie, mittened hands. Draw the neck as two lines.

## Smaller notes
- The pen cursor is a white plastic stylus with a drop shadow, which reads as UI. Make it a clear Bic: translucent barrel, blue cap, no shadow, or a 15% one.
- The mirror hatching is evenly spaced parallel lines. Vary the spacing (4–9 px) and stroke length, and let it stop short of the edges.
- The paper holes are flat black dots. Show the dark desk through them with a 1 px torn rim. The rules are too even; vary them ±8% in opacity.
- On the cover, a grey dim muddies the page (it goes khaki). Drop the overlay. The name label is a flat cream rectangle, so give it torn tape corners.
- Composition: Bea's feet touch the bottom on phone, and "otis:" crowds the frame top. Raise the figures 20 px and give the label 12 px of clearance.

## Protect
- Drawing in real time, stroke by stroke, with the pen. Pacing and order feel like her hand.
- The warm tan page with a red margin and its overall restraint: one ink, one pencil grey, red only for the shout.
- Bea's recoil poses between turns: the lean-back holds read clearly.

## Bold push
Make the ink itself the star. Every mark, including hers, yours and the tape's shadow, should come from one ballpoint simulation with pressure, skips and blobs. Once the line is alive, the fonts and flat fills will look wrong next to it, and you'll cut them yourself.
