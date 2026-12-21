# transcribe each take and flag any whose words differ from the script
import base64, csv, json, re, urllib.request
norm = lambda s: re.sub(r'[^a-z ]', '', s.lower().replace('p.m.', 'pm').replace('6', 'six')).split()
for vid, _, spoken, _ in csv.reader(open('lines.tsv'), delimiter='\t'):
    b = base64.b64encode(open(vid + '.mp3', 'rb').read()).decode()
    body = json.dumps({'model': 'google/gemini-3.8-flash', 'max_tokens': 400, 'messages': [{'role': 'user', 'content': [
        {'type': 'text', 'text': 'Transcribe exactly what is said. Output only the words.'},
        {'type': 'input_audio', 'input_audio': {'data': b, 'format': 'mp3'}}]}]}).encode()
    try: r = json.loads(urllib.request.urlopen(urllib.request.Request('https://openrouter.ai/api/v1/chat/completions', body, {'Content-Type': 'application/json', 'Authorization': 'Bearer x'}), timeout=60).read())['choices'][0]['message']['content'].strip()
    except Exception as e: print(vid, 'ERR', e); continue
    if norm(r) != norm(spoken): print(vid, 'MISMATCH:', repr(r), 'vs', repr(spoken))
print('done')
