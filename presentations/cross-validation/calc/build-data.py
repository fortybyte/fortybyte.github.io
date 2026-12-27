"""Runs examples.py panel by panel and writes data.js, so the slides show exactly what the code prints."""
import base64, contextlib, io, json, pathlib, re, warnings
import numpy as np
from sklearn.model_selection import StratifiedKFold, StratifiedShuffleSplit, cross_val_predict, cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
root = pathlib.Path(__file__).resolve().parent.parent
parts = re.split(r'^# --- (\w+)\n', (root / 'examples.py').read_text(), flags=re.M)[1:]
env, code = {}, {}
for name, src in zip(parts[::2], parts[1::2]):
    out = io.StringIO()
    with contextlib.redirect_stdout(out): exec(src, env)
    code[name] = {'src': src.rstrip(), 'out': out.getvalue().rstrip()}
    print('==', name); print(code[name]['out'])
X, y, Xt, yt, KS = env['X_train'], env['y_train'], env['X_test'], env['y_test'], env['grid']['knn__n_neighbors']
S = StandardScaler().fit(X); Z = S.transform(X)
knn = lambda k: make_pipeline(StandardScaler(), KNeighborsClassifier(k))
folds = list(StratifiedKFold(5).split(X, y)); order = np.concatenate([v for _, v in folds]); fold = np.empty(len(y), int)
for i, (_, v) in enumerate(folds): fold[v] = i
# order the tumors by fold, so that piece i of the strip is fold i
wrong1 = cross_val_predict(knn(1), X, y, cv=5) != y
D = dict(n=len(y), test=len(yt), ks=KS, y=y[order].tolist(), z=np.round(Z[order], 3).tolist(), wrong=wrong1[order].astype(int).tolist(),
         testy=yt.tolist(), mean=S.mean_.tolist(), sd=S.scale_.tolist(), code=code)
D['folds'] = [[round(float(v), 4) for v in cross_val_score(knn(k), X, y, cv=5)] for k in KS]
D['cv'] = [round(float(np.mean(f)), 4) for f in D['folds']]; D['seen'] = [round(float(knn(k).fit(X, y).score(X, y)), 4) for k in KS]
D['testscore'] = round(float(env['search'].score(Xt, yt)), 4); D['testright'] = int((env['search'].predict(Xt) == yt).sum())
D['testwrong'] = (env['search'].predict(Xt) != yt).astype(int).tolist()
# vote maps in standardized units, equal scale on both axes
x0, x1, y0, y1, W, H = -2.3, 4.4, -2.4, 4.0, 268, 256
gx, gy = np.meshgrid(x0 + (np.arange(W) + .5) / W * (x1 - x0), y1 - (np.arange(H) + .5) / H * (y1 - y0)); G = np.c_[gx.ravel(), gy.ravel()]
raw = S.inverse_transform(G); enc = lambda p: base64.b64encode(np.round(p * 200).astype(np.uint8).tobytes()).decode()
D['box'] = [x0, x1, y0, y1, W, H]
D['maps'] = [enc(knn(k).fit(X, y).predict_proba(raw)[:, 1]) for k in KS]
D['hidmap'] = enc(knn(1).fit(X[fold != 0], y[fold != 0]).predict_proba(raw)[:, 1])
D['fit0'] = [round(float(X[fold != 0, 0].mean()), 1), round(float(X[fold != 0, 0].std()), 1)]
D['outside'] = int(((Z[:, 0] < x0) | (Z[:, 0] > x1) | (Z[:, 1] < y0) | (Z[:, 1] > y1)).sum())
# the luck of one cut against the average of five, 100 reshuffles each
one = [knn(1).fit(X[a], y[a]).score(X[b], y[b]) for a, b in StratifiedShuffleSplit(100, test_size=91, random_state=0).split(X, y)]
five = [cross_val_score(knn(1), X, y, cv=StratifiedKFold(5, shuffle=True, random_state=r)).mean() for r in range(100)]
D['one'] = [round(float(v), 4) for v in one]; D['five'] = [round(float(v), 4) for v in five]
# 100 people guess on a true-or-false quiz of 91 questions, then on a second quiz
rng = np.random.default_rng(0); q = rng.integers(0, 2, (2, 91)); g = rng.integers(0, 2, (2, 100, 91)); right = (g == q[:, None]).sum(2)
D['quiz'] = right.tolist()
(root / 'data.js').write_text('window.DATA=' + json.dumps(D, separators=(',', ':')) + ';\n')
b = int(np.argmax(right[0])); print('ks', KS); print('cv', D['cv']); print('seen', D['seen']); print('test', D['testscore'], D['testright'], len(yt))
print('one', min(one), max(one), np.std(one), 'five', min(five), max(five), np.std(five)); print('quiz best', right[0].max(), (right[0] == right[0].max()).sum(), 'then', right[1][b], 'mean', right.mean(1))
print('wrong per fold', [int(wrong1[fold == i].sum()) for i in range(5)], 'outside', D['outside'], 'benign', int(y.sum()), 'maligant', int((1 - y).sum()))
