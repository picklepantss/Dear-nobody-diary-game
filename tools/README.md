# Working on Dear Nobody

- **Edit `src/game.html`**, then run `python3 tools/build.py` to make `index.html`.
  `index.html` is what the website serves; it is generated (the font and Bea's
  recorded lines are inlined into it), so never edit it by hand.
- Bea's recordings are `vo/*.mp3`; the handwriting font is `assets/`.
- The website is GitHub Pages, built from `index.html` on `main`.

## Testing (headless Chromium, nothing to install)

| what | command |
| --- | --- |
| play it all, scribbling at the gates | `node tools/play.js --out /tmp/play` |
| frames of a moment | `node tools/filmstrip.js --from "M.grab - .5" --n 16 --every 300 --out /tmp/s.png` |
| record the sound | `node tools/record-audio.js --secs 90 --out /tmp/rec` |
| loudness + spectrogram | `python3 tools/audio-report.py /tmp/rec` |
| phones, tablet, desktop: fit, touch, skip, pencil doodle, sound switch, gate | `node tools/devices.js --out /tmp/devices` |

Game time is the page's global `T`; jump with `T = <expr>`. Markers: `M` (entry one),
`N` (two), `N3` (three), `N4` (four), `TL` timeline, `TEND`, `GATE`, `CURPAGE`.

`tools/lib.js` `open()` takes `w`, `h`, `dpr`, `touch`, `mobile`, `rm` (reduced motion), `args` (Chromium flags);
`touchScribble(page, x, y, w, h)` and `touchHold(page, x, y, on)` use real touch events.
