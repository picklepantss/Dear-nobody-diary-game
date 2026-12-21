# Rewrites the TF.js Universal Sentence Encoder lite weights as uint8 (TF.js's built-in
# weight quantization: per-tensor affine, dequantized on load). 28 MB -> ~7 MB.
# usage: python3 quantize-use.py models/use models/use-q8
import json, sys, os, numpy as np
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
m = json.load(open(f'{src}/model.json'))
raw = b''.join(open(f'{src}/{p}', 'rb').read() for g in m['weightsManifest'] for p in g['paths'])
off, out, specs = 0, bytearray(), []
for g in m['weightsManifest']:
    for w in g['weights']:
        n = int(np.prod(w['shape'])) if w['shape'] else 1
        assert w['dtype'] in ('float32', 'int32') and 'quantization' not in w
        a = np.frombuffer(raw, dtype=np.float32 if w['dtype'] == 'float32' else np.int32, count=n, offset=off)
        off += n * 4
        w = dict(w)
        if w['dtype'] == 'float32' and n >= 256:
            lo, hi = float(a.min()), float(a.max())
            scale = (hi - lo) / 255 or 1.0
            q = np.round((a - lo) / scale).clip(0, 255).astype(np.uint8)
            w['quantization'] = {'dtype': 'uint8', 'min': lo, 'scale': scale}
            out += q.tobytes()
        else:
            out += a.tobytes()
        specs.append(w)
open(f'{dst}/group1-shard1of1.bin', 'wb').write(out)
m['weightsManifest'] = [{'paths': ['group1-shard1of1.bin'], 'weights': specs}]
json.dump(m, open(f'{dst}/model.json', 'w'))
os.system(f'cp {src}/vocab.json {dst}/vocab.json')
print('bytes', len(raw), '->', len(out))
