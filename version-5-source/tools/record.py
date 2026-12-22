"""Records Bea's lines (vo/lines.json) with Gemini TTS through OpenRouter, one at a time.
  python3 tools/record.py            only shows what it would record and what has been spent on the key. free
  python3 tools/record.py --go       records every line that has no clip yet
  python3 tools/record.py --go m03   records just these again
The key is read from OPENROUTER_API_KEY. If the environment adds it by itself, leave that unset. It is never printed or saved."""
import json, os, subprocess, sys, urllib.request
VO = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'vo'); API = 'https://openrouter.ai/api/v1/'
HEAD = {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + os.environ.get('OPENROUTER_API_KEY', 'x')}
MODEL = 'google/gemini-3.8-flash-tts'; VOICE = {'Bea': 'Leda', 'Otis': 'Puck'}
BASE = {'Bea': "Bea, a dry, deadpan, funny 14-year-old American girl, tall and awkward, muttering to herself in her bedroom as she writes in her diary. Close to the mic, quiet, natural, unpolished. Plain everyday American accent. Never a narrator, presenter or performer. This line: ",
        'Otis': "Otis, a quiet 13-year-old American boy in a school cafeteria. Natural, young, not a performer. This line: "}
def spent():
    try: d = json.loads(urllib.request.urlopen(urllib.request.Request(API + 'key', None, HEAD), timeout=30).read())['data']; return f"${d.get('usage', 0):.4f} used, limit {d.get('limit')}"
    except Exception as e: return f'could not read the balance ({e})'
want = [a for a in sys.argv[1:] if a != '--go']; lines = json.load(open(os.path.join(VO, 'lines.json'), encoding='utf-8'))
todo = [l for l in lines if (l['id'] in want if want else not os.path.exists(os.path.join(VO, l['id'] + '.mp3')))]
print('before:', spent()); print(len(todo), 'lines,', sum(len(l['spoken']) for l in todo), 'characters')
for l in todo:
    if '--go' not in sys.argv: print(' ', l['id'], l['who'], '|', l['spoken']); continue
    body = json.dumps({'model': MODEL, 'voice': VOICE[l['who']], 'input': l['spoken'], 'instructions': BASE[l['who']] + l['direction'], 'response_format': 'wav', 'max_tokens': 2000}).encode()
    try: data = urllib.request.urlopen(urllib.request.Request(API + 'audio/speech', body, HEAD), timeout=90).read()
    except Exception as e: print(l['id'], 'FAILED', e, getattr(e, 'read', lambda: b'')()[:300]); sys.exit('stopped at the first failure, so nothing is paid for twice')
    wav = os.path.join(VO, l['id'] + '.wav'); mp3 = wav[:-4] + '.mp3'; open(wav, 'wb').write(data); trim = 'silenceremove=start_periods=1:start_threshold=-50dB'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-af', f'{trim},areverse,{trim},areverse,loudnorm=I=-19:TP=-2', '-ar', '44100', '-ac', '1', '-b:a', '64k', mp3], check=True); os.remove(wav); print(l['id'], 'ok')
if '--go' in sys.argv: print('after:', spent())
