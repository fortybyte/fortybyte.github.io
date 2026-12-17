# Reproduce the Tiny BERT traces

The lecture packages a small derived slice only. Download model.safetensors, vocab.txt and config.json from the [Google Tiny BERT revision 30b0a37](https://huggingface.co/google/bert_uncased_L-2_H-128_A-2/tree/30b0a37) to one directory; do not replace the pinned SHA-256 `7fb69ad9f6866d8983183c930e33828f326470bf6ad8bbb2ad4ed957a92e9414`. The checkpoint is Apache-2.0. NumPy is the only required Python dependency. Run:

```sh
python3 reproduce_bert.py PATH_TO_MODEL_FILES ./bert-data.js
```

The script parses safetensors directly, tokenizes two fixed authored English sentences, sums token/position/type embeddings and LayerNorm, then applies the original layer-0 query/key/value projections and computes scaled logits, row probabilities and weighted output. No dropout, no token padding, no training. Coordinate 2 is selected for visual clarity; the frozen artifact contains all 64 per head. The two trace output coordinates should be about -0.285842122156684 and 1.293853000827795. Code execution is optional to view the talk.

