# Can the game "understand" the player in the browser? Test results

Date: 2026-12-21. Everything ran in headless Chromium (WASM backend), served like GitHub Pages
(no special headers, so single-threaded WASM). "Phone" = the same with CPU throttled 4x.
Load times are from localhost, so they leave out the network. On a phone the download is the slow part.

## Short answer

| Job | Can the game rely on it? | What to ship |
|---|---|---|
| Reading the mood of a short typed answer (6 buckets) | **Yes, with a "not sure" fallback.** About 4 answers in 5 get a confident reading, and about 94% of those are right. The rest get a neutral line. | Simple rules first (emoji, question words, keyboard mashing), then **Universal Sentence Encoder lite, shrunk to uint8 (7 MB)**, comparing the answer to example sentences |
| Recognising rough finger doodles | **Yes if each scene offers a short list (3–5 things). Not as an open "draw anything" guesser.** | **Our own small model trained here (0.4 MB)**, not DoodleNet. DoodleNet breaks down on wobbly drawings. |
| A real chatbot or LLM in the page | **No, not for this game.** (Not tested: Hugging Face is blocked here, see below.) | — |

Download for both jobs together is about **10 MB**: tf.min.js 1.5 MB, WASM 0.4 MB, USE-q8 7 MB, doodle model 0.4 MB, vocab 0.2 MB.
Both run on one runtime (TF.js). After loading, each read takes **about 10 ms (about 50 ms at 4x throttle)** for text
and **under 1 ms (2 ms throttled)** for a doodle.

## 1. Typed answers ("I lost Gary" → the friend's reaction)

Buckets: angry, hurt, kind, joking, question, other. Test answers are in `text-data.js`: 63 "dev" answers, which I
used while writing the rules, and 34 "blind" answers, written after everything was frozen. They include slang, typos,
sarcasm, one-word answers and emoji. "Right" also accepts a second label where an answer is honestly ambiguous
("no worries lol" = kind or joking). For nonsense, a neutral reaction counts as right.

| Approach (all in browser, WASM) | Download | Load / load at 4x | Per answer / at 4x | Model only | + rules | + rules, "sure" only: answered → right |
|---|---|---|---|---|---|---|
| **USE lite uint8** (TF.js) | **9.4 MB** | 0.13 s / 0.7 s | 11 ms / 48 ms | 68% | **84%** (blind 88%) | **81% → 94%** (blind 79% → 100%) |
| USE lite float (original) | 30 MB | 0.25 s / 1.0 s | 8 ms / 42 ms | 68% | 84% | 82% → 94% |
| all-MiniLM-L6-v2 int8 (Transformers.js 4.3) | 52 MB (27 MB is the ONNX Runtime WASM) | 1.0 s / 3.8 s | 6 ms / 28 ms | 71% | 84% | 66% → 95% |
| all-MiniLM-L6-v2 fp32 | 119 MB | 1.8 s | 10 ms | 71% | 84% | — |

The best way to score was to compare the answer with the **average of each bucket's example sentences** (the centroid).
Taking the single nearest example was 5–10 points worse.

**What it gets wrong** (confusions from the full 97-answer run, USE-q8):
- **Negation and comfort read as anger.** "i'm not mad, promise" → angry. "hey dont beat yourself up" → angry.
  Kind→angry is the worst kind of mistake, because Bea would react to anger that wasn't there.
  These models notice which words appear, not whether a sentence negates them.
- **Hurt vs angry blur together.** "why would this happen to me" and "please tell me ur joking" → angry.
- **Sarcasm is mostly lost.** "ok. cool. whatever." and "great. just great." usually come out "not sure", which is the safe failure.
- **Emoji alone mean nothing to either model.** 😡, 😭 and ❤️ all came out "other". The rules handle them.
- **Short questions without "?"** ("how", "what do we do now", "have u told ur mom") were misread by the model. The rules handle them.

**"Not sure" check (USE-q8):** `sure = (best centroid similarity − second best) ≥ 0.03`. The score floor of 0.40 hardly ever
triggers with USE. Raising the margin to 0.05 gives about 97% right but only about 68% answered. For MiniLM, use best ≥ 0.40 as well.
When not sure, play the neutral line ("…okay. I'll just say it.").
The rules in `text-data.js → rules()` always answer: 18 of 63 dev and 7 of 34 blind answers, all correct. They were partly
written with the dev set in view, so expect them to be somewhat worse in the wild.

**Make it safer in the game:**
1. Write 8–10 example sentences per bucket for each moment, in the friend's voice. Prototypes are cheap and each moment gets its own.
2. Add a small "comfort" keyword rule ("not mad", "don't worry", "it's ok", "forgive") that runs before the model.
3. Write reactions so that a near-miss still works (angry and hurt can share a beat).
4. Never make an important story branch depend on one typed answer.

## 2. Doodles

Test data: Quick Draw (Google, **CC BY 4.0**). For each of 20 game things (cat, dog, fish, bird, snake, crocodile as a
lizard stand-in, house, tree, sun, flower, star, smiley face, cloud, moon, umbrella, car, key, circle, triangle, square), I took
100 drawings from the **end** of each class file. Training used only the **start** of the files.

Sloppy versions were made from those (`doodle-synth.js`):
- *mild*: ±2% hand-shake, slight tilt
- *wobbly*: ±4–6% shake, ±14° tilt, ±20% squash
- *70%*: only the first 70% of the ink
- *wobbly+75%*: both together, which is very rough

There were also 34 hand-built rough shapes (2 per thing for 17 things) and 15 junk inputs (scribbles, a single line, a dot, hatching, tangles).

| Model | Size | Load / per drawing (4x) | clean | mild | wobbly | 70% ink | wobbly+75% | hand-built rough |
|---|---|---|---|---|---|---|---|---|
| DoodleNet (ml5, 345 classes, MIT), choosing among the 20 | 2.2 MB | 0.06 s / 1.3 ms (6 ms) | 91% (top-3 97%) | 80% | 52% | 73% | 23% | 18% |
| **Own tiny CNN (20 things + "other"), trained here** | **0.4 MB** | 0.03 s / 0.3 ms (2 ms) | 87% (95%) | 85% | **79% (92%)** | **75%** | **60%** | **76%** |

If a scene only offers a short menu (a random k-option menu that includes the right answer; top-1 shown):

| Own model | 3 options | 5 options | 8 options |
|---|---|---|---|
| wobbly | 94% | 91% | 87% |
| wobbly + 75% ink (very rough) | 89% | 81% | 73% |
| hand-built rough shapes | 93% | 89% | 85% |
| …"sure" only (≥70% within the menu): right when sure, 5 options | wobbly 97%, very rough 92%, hand-built 99% | | |

For comparison, DoodleNet with a 5-option menu scored 77% on wobbly, 50% on very rough and 52% on hand-built.

**Failure modes:**
- **DoodleNet is brittle.** It only works when the line is drawn about as thick as Google drew its training images (16 px on a 256 canvas).
  At 12 px it falls from 91% to 74%, and at 8 px to 23%. A bumpy circle becomes "cloud" or "octagon", and a sun with rays becomes "bird".
  Its own top-1 over all 345 classes on clean data is only 61% (75% on Google's own bitmaps). Ml5's
  preprocessing (`floor` binarisation) cuts Google's bitmaps from 75% to 32%, so don't use ml5's helper as is.
- **Own model** confusions on very rough drawings: tree→flower, snake→crocodile, smiley→circle, dog→cat, moon→smiley.
  Avoid putting these pairs in the same menu. Dog vs cat is weak (34%) whatever you do.
- **Junk:** with the rule below, 15 of 15 junk drawings were rejected by both models. The junk test uses the same kinds of shapes
  as the own model's training junk (with different random seeds), so real-world rejection will be lower.

**"Not sure" check (own model):** `sure = p(other) < 0.5 AND best ≥ 0.7`, where best is the top probability renormalised over the
scene's menu. (DoodleNet: game-class mass ≥ 0.15 and best ≥ 0.6.) When not sure, Bea reacts to the drawing as a drawing
("…is that a potato? I love it") instead of naming it. That's a good use of the neutral fallback.

**Input pipeline (matters as much as the model):** record the finger strokes as points, then use `raster.js`. It is pure JS,
crops to the drawing, centres it, draws an anti-aliased 28×28 image, and runs the same way in Node training and the browser.
Don't screenshot the canvas.

## 3. Practical notes

- **Hosts:** Hugging Face, jsdelivr and unpkg were **blocked** from this machine, so Transformers.js could not fetch models.
  These worked: npm registry, `storage.googleapis.com` (TF.js models, Quick Draw), `raw.githubusercontent.com` (ml5 models), and
  Chroma's S3 mirror of MiniLM. For the game, **self-host the model files on GitHub Pages** next to the game anyway:
  no third-party CDN at runtime, and it works offline once cached. `fetch-models.sh` re-downloads everything.
- **Transformers.js gotchas:** `env.localModelPath` must be a *relative* path (a full URL is ignored), and you need `allowLocalModels = true`.
  ONNX Runtime's WASM file is 27 MB (6.7 MB gzipped). That alone makes it heavier than the whole TF.js setup.
- **WebGPU / WebGL** in headless Chromium are software-emulated, so they were *slower* than WASM: 150 ms and 60 ms per answer.
  These models are so small that WASM is enough on phones. Don't bother with GPU.
- **Load it early.** 10 MB is about 5–10 s on mobile data. Start fetching on the title screen, cache it (service worker or HTTP cache),
  and if it hasn't loaded or fails, every moment uses its neutral or keyword-only path. The game must never wait on the model.
- **Bigger "real AI" (a small LLM in the page, WebLLM etc.):** not tested (Hugging Face blocked). These models are 0.5–2 GB,
  need WebGPU (still patchy on phones, especially older iPhones), take tens of seconds to start, and their free-text output can't
  be voiced anyway. Not reliable enough for this game.
- **Licences:** Quick Draw data CC BY 4.0. Credit it ("Quick, Draw! dataset © Google, CC BY 4.0"), and the own model is trained on it.
  USE lite, TF.js and Transformers.js: Apache-2.0. MiniLM: Apache-2.0. DoodleNet / ml5: MIT. ONNX Runtime: MIT.

## Files

- `text.html`: MiniLM via Transformers.js (`?dtype=q8|fp32&device=wasm|webgpu`)
- `use.html`: USE lite via TF.js (`?backend=wasm&q8=1`)
- `doodle.html`: doodle tests plus a drawing pad (`?model=own|doodlenet&backend=wasm`; add `&test=0` to just draw)
- `text-data.js`: buckets, prototypes, dev and blind test answers, rules
- `text-eval.js`: shared classifier, including `classify()` as the game would call it
- `doodle-synth.js`: sloppiness and synthetic shapes
- `raster.js`: 28×28 rasteriser
- `train-doodle.mjs`: trains the own model, about 6 min on CPU (100k params, val acc 78% on augmented data)
- `run-*.mjs` and `analyze-*.mjs`: headless runs and the numbers
- `serve.mjs`: static server: `node serve.mjs`, then open http://localhost:8123/doodle.html?model=own&test=0
- `models/`: git-ignored. Rebuild with `./fetch-models.sh`, then `node train-doodle.mjs`.
