#!/usr/bin/env python3
"""Builds index.html (the page the website serves) from src/diary.html.

Edit src/diary.html, never index.html. This script inlines the handwriting font
(assets/nanum-pen-script.woff2), the later days
(src/wednesday.js, src/thursday.js) and Bea's recorded lines (vo/*.mp3), so the page
works as a single file anywhere, with no other files beside it.

    python3 diary/tools/build.py          # writes index.html
    python3 diary/tools/build.py --check  # fails if index.html is out of date
"""
import base64, glob, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'src/diary.html'), encoding='utf-8').read()
src = src.replace('//DAYS//', '\n'.join(open(os.path.join(ROOT, 'src', d + '.js'), encoding='utf-8').read() for d in ('turns', 'wednesday', 'thursday')))
font = base64.b64encode(open(os.path.join(ROOT, 'assets/nanum-pen-script.woff2'), 'rb').read()).decode()
vod = {os.path.basename(f)[:-4]: base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(os.path.join(ROOT, 'vo/*.mp3')))}
for tok in ('__FONT_B64__', '__VOD_JSON__'):
    assert src.count(tok) == 1, f'{tok} must appear exactly once in src/diary.html'
out = src.replace('__FONT_B64__', font).replace('__VOD_JSON__', json.dumps(vod, separators=(',', ':')))
dst = os.path.join(os.path.dirname(ROOT), 'index.html') # the website serves this one
if '--check' in sys.argv:
    same = os.path.exists(dst) and open(dst, encoding='utf-8').read() == out
    print('index.html is up to date' if same else 'index.html is OUT OF DATE: run python3 diary/tools/build.py'); sys.exit(0 if same else 1)
open(dst, 'w', encoding='utf-8').write(out)
print(f'index.html: {len(out):,} bytes ({len(vod)} voice lines inlined)')
