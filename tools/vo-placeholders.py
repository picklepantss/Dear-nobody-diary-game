#!/usr/bin/env python3
"""Makes the voice line list and silent stand-in recordings, so the voice pipeline works before the real lines arrive.

    python3 tools/vo-placeholders.py           # vo/lines.tsv from the bible's line list, plus a silent mp3 for every line that has no file yet
    python3 tools/vo-placeholders.py --lines   # only rewrite vo/lines.tsv

The line list is the table in design/game-bible.md, Part D4 (ID | line | tag + note). IDs become lowercase file names:
P01 -> vo/prologue/p01.mp3, C101 -> vo/ch1/c101.mp3, C201 -> vo/ch2/c201.mp3 (C3xx -> ch3, and so on).

A stand-in is silence of a plausible length (0.45 s a word, plus a breath), in the same format as the real lines
(mp3, mono, 24 kHz, 48 kb/s). tools/vo-measure.py sees that it is silent all the way through and marks it ph: 1, and
the page then writes the line at her normal pace and babbles it. A real recording dropped in over it simply replaces it
(this script never overwrites a file that exists). Then run tools/vo-measure.py and tools/build.py.
"""
import os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BIBLE = os.path.join(ROOT, 'design', 'game-bible.md')

def chapter(i):
    i = i.lower()
    if i.startswith('p'): return 'prologue'
    m = re.match(r'c(\d)\d\d', i)
    return f'ch{m.group(1)}' if m else None

def parse():
    txt = open(BIBLE, encoding='utf-8').read(); d4 = txt[txt.index('## D4.'):]
    rows = []
    for ln in d4.splitlines():
        m = re.match(r'\|\s*([PC]\d+[a-z]?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*$', ln)
        if m: rows.append((m.group(1).lower(), chapter(m.group(1)), m.group(2), m.group(3)))
    return rows

def silent(path, secs):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', f'{secs:.2f}',
                    '-c:a', 'libmp3lame', '-b:a', '48k', '-ac', '1', '-ar', '24000', path], check=True)

if __name__ == '__main__':
    rows = parse()
    with open(os.path.join(ROOT, 'vo', 'lines.tsv'), 'w', encoding='utf-8') as f:
        f.write('id\tchapter\tline\tdirection\n')
        for i, ch, line, tag in rows: f.write(f'{i}\t{ch}\t{line}\t{tag}\n')
    print(f'vo/lines.tsv: {len(rows)} lines')
    if '--lines' in sys.argv: sys.exit(0)
    made = 0
    for i, ch, line, _ in rows:
        p = os.path.join(ROOT, 'vo', ch, i + '.mp3')
        if os.path.exists(p): continue
        words = len(re.findall(r"[a-z0-9']+", line.lower()))
        silent(p, max(0.6, 0.45 * words + 0.25)); made += 1
    print(f'{made} silent stand-ins made ({len(rows) - made} lines already have a file)')
