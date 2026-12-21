# Bea's lines for the rehearsal test moment: Gemini TTS, voice Leda, through OpenRouter (one request at a time).
import csv, json, os, subprocess, sys, urllib.request
BASE = ("Bea, a dry, deadpan, funny 14-year-old American girl, tall and awkward, alone in her bedroom at night, "
        "practising telling her best friend something awful. Natural, unpolished, not a performer, not a narrator voice. "
        "Her accent is plain, everyday American, the way an ordinary teenager sounds talking to herself: not performed, "
        "not a regional caricature, never a newsreader or announcer voice. ")
here = os.path.dirname(os.path.abspath(__file__))
for row in csv.reader(open(os.path.join(here, 'lines.tsv')), delimiter='\t'):
    vid, _, spoken, direction = row
    mp3 = os.path.join(here, vid + '.mp3')
    if os.path.exists(mp3) and '--force' not in sys.argv: continue
    body = json.dumps({'model': 'google/gemini-3.8-flash-tts', 'voice': 'Leda', 'input': spoken,
                       'instructions': BASE + direction, 'response_format': 'wav', 'max_tokens': 2000}).encode()
    req = urllib.request.Request('https://openrouter.ai/api/v1/audio/speech', body, {'Content-Type': 'application/json', 'Authorization': 'Bearer x'})
    try: data = urllib.request.urlopen(req, timeout=90).read()
    except Exception as e: print(vid, 'FAILED', e, getattr(e, 'read', lambda: b'')()[:300]); continue
    wav = mp3[:-4] + '.wav'; open(wav, 'wb').write(data)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-af', 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse', '-ac', '1', '-b:a', '64k', mp3], check=True)
    os.remove(wav); print(vid, 'ok', os.path.getsize(mp3))
