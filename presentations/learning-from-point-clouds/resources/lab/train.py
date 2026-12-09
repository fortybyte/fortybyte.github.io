"""Paired rotation-augmentation experiment. Run: python train.py --out ./results
Requires Python 3.10+, numpy and torch. Runs on CPU with one thread.
"""
import argparse
import csv
import json
import platform
from pathlib import Path
import numpy as np
import torch
from torch import nn

POINTS, EPOCHS, BATCH = 96, 24, 32
SEEDS = [13, 29, 41]
TRAIN_IDS, TEST_IDS = 320, 192


def shape_set(n, seed):
    """Independent objects. Half elongated rods, half square plates. Sample box surface by area."""
    rng = np.random.default_rng(seed)
    labels = np.arange(n, dtype=np.int64) % 2
    points = []
    for label in labels:
        lengths = np.array([1., .24 if label == 0 else .85, .16])
        lengths *= rng.uniform(.82, 1.18, 3)
        weights = np.prod(lengths) / lengths
        axes = rng.choice(3, POINTS, p=weights / weights.sum())
        p = rng.uniform(-.5,.5,(POINTS,3))
        p[np.arange(POINTS),axes] = rng.choice([-.5,.5],POINTS)
        p *= lengths
        p -= p.mean(0)
        points.append(p / np.linalg.norm(p,axis=1).max())
    return torch.from_numpy(np.array(points,dtype=np.float32)),torch.from_numpy(labels)


def rotations(n, rng):
    """Haar-uniform SO(3) rotations via unit quaternions from normalized Gaussians."""
    q = rng.normal(size=(n,4))
    w,x,y,z = (q / np.linalg.norm(q,axis=1,keepdims=True)).T
    rows = [1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]
    return torch.from_numpy(np.stack(rows,axis=1).reshape(n,3,3).astype('float32'))


class Classifier(nn.Module):
    def __init__(self):
        super().__init__()
        self.shared = nn.Sequential(nn.Linear(3,32), nn.ReLU(), nn.Linear(32,64), nn.ReLU())
        self.head = nn.Sequential(nn.Linear(64,32),nn.ReLU(),nn.Linear(32,2))

    def forward(self,x):
        return self.head(self.shared(x).amax(dim=1))


@torch.no_grad()
def scores(model,points,labels):
    model.eval()
    logits = model(points)
    return (logits.argmax(1)==labels).float().mean().item(),logits


def run(out):
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    out.mkdir(parents=True,exist_ok=True)
    train,ytrain = shape_set(TRAIN_IDS,1701)
    test,ytest = shape_set(TEST_IDS,1702)
    # Reserve the test set for the predeclared final epoch.
    val,yval = shape_set(96,1703)
    tilted = test @ rotations(len(test),np.random.default_rng(1710))
    val_tilted = val @ rotations(len(val),np.random.default_rng(1711))
    history, summary = [], []
    for seed in SEEDS:
        for augmentation in ['none','SO(3)']:
            torch.manual_seed(seed)
            model = Classifier()
            optim = torch.optim.Adam(model.parameters(),lr=.001)
            order = torch.Generator().manual_seed(seed+1)
            aug_rng = np.random.default_rng(seed+2)
            for epoch in range(1,EPOCHS+1):
                model.train()
                loss_sum = 0.
                for idx in torch.randperm(len(train),generator=order).split(BATCH):
                    x=train[idx]
                    if augmentation=='SO(3)':
                        x=x @ rotations(len(x),aug_rng)
                    optim.zero_grad(set_to_none=True)
                    loss=nn.functional.cross_entropy(model(x),ytrain[idx])
                    loss.backward()
                    optim.step()
                    loss_sum+=loss.item()*len(idx)
                acc_val,_=scores(model,val,yval)
                acc_rot,_=scores(model,val_tilted,yval)
                history.append([seed,augmentation,epoch,loss_sum/len(train),acc_val,acc_rot])
            clean,_=scores(model,test,ytest)
            rot,logits=scores(model,tilted,ytest)
            shuffled,_logits=scores(model,tilted[:,torch.arange(POINTS-1,-1,-1)],ytest)
            summary.append(dict(seed=seed,augmentation=augmentation,canonical_accuracy=clean,rotated_accuracy=rot,
                                shuffled_accuracy=shuffled,max_abs_shuffle_logit_delta=(_logits-logits).abs().max().item()))
            torch.save(model.state_dict(),out/f"seed-{seed}-{'aug' if augmentation!='none' else 'plain'}.pt")
    with (out/'curves.csv').open('w',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(['seed','augmentation','epoch','train_cross_entropy','val_canonical_accuracy','val_rotated_accuracy'])
        writer.writerows(history)
    record=dict(pytorch=torch.__version__,numpy=np.__version__,python=platform.python_version(),device='CPU, one thread',
                train_objects=TRAIN_IDS,validation_objects=len(val),test_objects=TEST_IDS,points=POINTS,
                epochs=EPOCHS,batch=BATCH,optimizer='Adam, lr 0.001, default betas, no weight decay',loss='cross entropy',
                seeds=SEEDS,parameters=sum(p.numel() for p in model.parameters()),runs=summary)
    (out/'results.json').write_text(json.dumps(record,indent=2)+'\n')
    print(json.dumps(record,indent=2))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,default=Path('results'))
    run(parser.parse_args().out)
