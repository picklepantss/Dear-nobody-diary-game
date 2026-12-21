# Working on Dear Nobody

- **Chapters are `src/chapters/*.js`; the engine is `src/game.html`.** `docs/ENGINE.md` says how to write a chapter.
  Then run `python3 tools/build.py` to make `index.html`. `index.html` is what the website serves; it is generated
  (the font, the chapters, the voice table and the prologue's recorded lines are inlined into it), so never edit it by hand.
- Bea's recordings are `vo/<chapter>/<line id>.mp3` (ids from the game bible, lower case). `python3 tools/vo-placeholders.py`
  makes silent stand-ins for lines not recorded yet; `python3 tools/vo-measure.py` times them all into `src/vo-table.gen.js`.
  The old prototype's voice is in `vo/legacy/` (`python3 tools/build.py --legacy out.html` builds it).
- The handwriting font is `assets/`. The website is GitHub Pages, built from `index.html` on `main`.

## Testing (headless Chromium, nothing to install)

**Before anything is shown to anyone: `tools/check.sh` must pass.** It runs everything below that checks something
(build and voice table up to date, the classifier, save/resume, six screens, the whole game as a first read, every
chapter on its own with and without a stray mark, and every authored test route), prints a summary, and exits
non-zero if anything failed. About 10 minutes; `--quick` leaves out the full first read (about 5). It stops
everything it started (by pid, through a marker in their environment) when it's done or interrupted.

The build itself refuses code hidden behind a mid-line `//` note, and sound or voice names that don't exist
(docs/ENGINE.md, "Scope" and "The build refuses"). The same mid-line check runs over the tools' own JavaScript
(`python3 tools/jscheck.py tools/*.js`, part of the release check): it caught one in perf.js that had silently turned
off the CPU slow-down.

| what | command |
| --- | --- |
| **the release check** | `tools/check.sh` (`--quick`, `-j 2`) |
| play it all, drawing each gate's mark | `node tools/play.js --out /tmp/play` (`--ch ch2`, `--flags lies:2`, `--miss`, `--route deans` (a gate's test route; `none`: she does it), `--seen` (skip as on a replay), `--one` (stop when the chapter ends)) |
| play the toys (RUB, PEEL, LIFT) on a test page of each | `node tools/play.js --extra tools/toys-chapter.js --ch toys` (`--route none`: she does each herself) |
| how it runs on a slow phone (CPU slowed 4x, 6x) | `node tools/perf.js --rates 1,4,6` (`--only flight,chase`; `--net` for the first load and voice over slow connections) |
| where the time goes in one moment | `node tools/profile.js --moment chase --rate 4` |
| save, resume, `?ch=`, hold-to-skip rule, voice loading | `node tools/save-test.js` |
| the mark classifier | `node tools/classify-test.js` |
| the engine's pieces (marker, pen alone, leaf turn, pieces, kept pages, notes, gate hooks, rings, forgiving gates, toys and TOYS, free marks, doodle gary, the contents page and replays) | `node tools/engine-test.js` |
| phones, tablet, desktop: fit, touch, skip, pencil doodle, sound switch, gate, flight | `node tools/devices.js --out /tmp/devices` |
| frames of a moment | `node tools/filmstrip.js --from "GA.t0 - 2" --n 16 --every 300 --out /tmp/s.png` |
| record the sound | `node tools/record-audio.js --ch ch1 --open-gates 1 --secs 30 --out /tmp/rec` |
| loudness + spectrogram | `python3 tools/audio-report.py /tmp/rec` |
| is index.html / the voice table up to date | `python3 tools/build.py --check`, `python3 tools/vo-measure.py --check` |

Game time is the page's global `T`; jump with `T = <expr>`. Markers: `TL` timeline, `TEND`, `GA` (the gate),
`GATES`, `CURPAGE`, `FLAGS`, `KEPT`, `SAVE`, `M` (the flight on this page), `CHSPAN` (where each chapter starts), and
`DBG` (`chapter()`, `classify()`, `gatePath(GA)`, `solveGate()`). URL: `?ch=ch2`, `?flags=lies:3`, `?fresh`, `?nosave`, `?seen=all`.

`tools/lib.js` `open()` takes `w`, `h`, `dpr`, `touch`, `mobile`, `rm` (reduced motion), `args` (Chromium flags), `query`;
`touchScribble`, `touchHold`, `touchPath` use real touch events; `gatePaths(page)` is the gate's own mark in screen pixels.
