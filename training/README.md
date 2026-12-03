# Training (Day 3–4)

The Python pipeline that trains the pre-trained ASL alphabet model will live here.

Plan:
1. `extract_landmarks.py`: run MediaPipe Hands over an openly licensed ASL alphabet image dataset and
   write the 63-value features. These **must match `src/features.ts` exactly**: wrist-relative, left
   hand mirrored on x, and scaled by the max distance from the wrist.
2. `train.py`: train a small MLP (63 → 128 → 64 → 26), then report accuracy and the confusion matrix.
3. `export.py`: write the weights to `public/models/asl_mlp.json` for the browser.

Datasets and intermediate files go in `training/data/`, which is gitignored.
