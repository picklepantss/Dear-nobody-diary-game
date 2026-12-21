#!/usr/bin/env bash
# Re-downloads everything under models/ (git-ignored). Hugging Face was blocked from the test machine,
# so these are the mirrors that worked. Run from proto/ai-test.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p models && cd models
QD=https://storage.googleapis.com/quickdraw_dataset/full/simplified   # Quick Draw, CC BY 4.0
GAME="cat dog fish bird snake crocodile house tree sun flower star smiley%20face cloud moon umbrella car key circle triangle square"

# 1. Universal Sentence Encoder lite (TF.js, Apache-2.0) + uint8 copy
mkdir -p use && (cd use && B=https://storage.googleapis.com/tfjs-models/savedmodel/universal_sentence_encoder
  curl -sO $B/model.json && curl -sO $B/vocab.json
  for p in $(python3 -c "import json;print(' '.join(p for m in json.load(open('model.json'))['weightsManifest'] for p in m['paths']))"); do curl -sO $B/$p; done)
python3 ../quantize-use.py use use-q8

# 2. all-MiniLM-L6-v2 ONNX (Apache-2.0) from Chroma's public mirror; int8 copy needs `pip install onnxruntime onnx`
mkdir -p all-MiniLM-L6-v2/onnx tmp && curl -s https://chroma-onnx-models.s3.amazonaws.com/all-MiniLM-L6-v2/onnx.tar.gz | tar -xz -C tmp
cp tmp/onnx/{config.json,tokenizer.json,tokenizer_config.json,special_tokens_map.json,vocab.txt} all-MiniLM-L6-v2/
cp tmp/onnx/model.onnx all-MiniLM-L6-v2/onnx/ && rm -rf tmp
python3 -c "from onnxruntime.quantization import quantize_dynamic, QuantType as Q; quantize_dynamic('all-MiniLM-L6-v2/onnx/model.onnx','all-MiniLM-L6-v2/onnx/model_quantized.onnx',weight_type=Q.QInt8)" || echo "skip MiniLM int8 (needs onnxruntime)"

# 3. DoodleNet (ml5, MIT)
mkdir -p doodlenet && (cd doodlenet && B=https://raw.githubusercontent.com/ml5js/ml5-data-and-models/main/models/doodlenet
  curl -sO $B/model.json && curl -sO $B/group1-shard1of1.bin)

# 4. Quick Draw: training slices (file heads) and held-out test (file tails -> test.json)
mkdir -p quickdraw/train && (cd quickdraw && for c in $GAME; do f=${c//%20/_}
  curl -s -r 0-4500000 "$QD/$c.ndjson" -o "train/$f.ndjson"
  sz=$(curl -sI "$QD/$c.ndjson" | grep -i content-length | head -1 | tr -dc 0-9); curl -s -r $((sz-250000))-$((sz-1)) "$QD/$c.ndjson" -o "$f.part"
  sz=$(curl -sI "https://storage.googleapis.com/quickdraw_dataset/full/numpy_bitmap/$c.npy" | grep -i content-length | head -1 | tr -dc 0-9)
  curl -s -r $((sz-78400))-$((sz-1)) "https://storage.googleapis.com/quickdraw_dataset/full/numpy_bitmap/$c.npy" -o "$f.npytail"; done
  for c in squiggle line zigzag camouflage spider bicycle hand eye apple face guitar lightning hurricane "paper clip" "The Mona Lisa" scorpion; do
    curl -s -r 0-400000 "$QD/${c// /%20}.ndjson" -o "train/other_${c// /_}.ndjson"; done
  python3 - <<'PY'
import json, base64
classes = ["cat","dog","fish","bird","snake","crocodile","house","tree","sun","flower","star","smiley_face","cloud","moon","umbrella","car","key","circle","triangle","square"]
out = {"classes": classes, "strokes": {}, "bitmaps": {}}
for c in classes:
    ds = [json.loads(l) for l in open(c + ".part").read().split("\n")[1:] if l.strip().endswith("}")][-100:]
    out["strokes"][c] = [{"r": d["recognized"], "s": d["drawing"]} for d in ds]
    out["bitmaps"][c] = base64.b64encode(open(c + ".npytail", "rb").read()).decode()
json.dump(out, open("test.json", "w"))
PY
  rm -f *.part *.npytail)
echo "done. Own doodle model: node train-doodle.mjs (needs @tensorflow/tfjs-node)"
