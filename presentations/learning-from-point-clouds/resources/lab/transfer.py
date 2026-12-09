"""Evaluate saved models on a predeclared new point-count configuration; no fitting."""
import argparse, importlib.util, json
from pathlib import Path

def evaluate(lab):
    import numpy as np
    import torch
    spec = importlib.util.spec_from_file_location('trial', lab / 'train.py')
    trial = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(trial)
    torch.set_num_threads(1)
    x, y = trial.shape_set(192, 1702)
    x = x @ trial.rotations(192, np.random.default_rng(1710))
    # Same deterministic subset for every model. Preserve original normalization.
    indices = np.sort(np.random.default_rng(1901).choice(96, 48, replace=False))
    subset = x[:, indices]
    runs = []
    for seed in [13, 29, 41]:
        for aug, suffix in [('none', 'plain'), ('SO(3)', 'aug')]:
            model = trial.Classifier()
            model.load_state_dict(torch.load(lab / 'results' / f'seed-{seed}-{suffix}.pt', map_location='cpu', weights_only=True))
            accuracy, _ = trial.scores(model, subset, y)
            runs.append(dict(seed=seed, augmentation=aug, accuracy=accuracy))
    return dict(status='measured checkpoint evaluation; no retraining', configuration='48 of the original 96 points; fixed random subset, same indices for every object and model; preserve 96-point centering and radius normalization', objects=192, object_seed=1702, rotation_seed=1710, subset_seed=1901, point_indices=indices.tolist(), limitation='Same held-out objects as main trial; this probes point-count shift, not unseen shape families or independent object generalization. Post hoc exercise, not model selection.', runs=runs)

if __name__ == '__main__':
    p=argparse.ArgumentParser(); p.add_argument('--lab', type=Path, required=True); p.add_argument('--out', type=Path, required=True)
    a=p.parse_args(); a.out.parent.mkdir(parents=True,exist_ok=True); a.out.write_text(json.dumps(evaluate(a.lab),indent=2)+'\n')
