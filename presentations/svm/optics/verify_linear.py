"""Verify the exam example on the original study-hour and practice-point axes."""

import json
import sys
from pathlib import Path

import numpy as np
from numpy.testing import assert_allclose, assert_array_equal
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC


def main(path):
    source = path.read_text(encoding="utf-8")

    def read(name):
        data = source.split(f"window.{name}", 1)[1].split("=", 1)[1].split(";", 1)[0]
        return np.asarray(json.loads(data), dtype=float)

    rows, query = read("students"), read("studentQuery")[None, :]
    assert rows.shape == (17, 3) and set(rows[:, 2]) == {0, 1}
    assert_array_equal(query, [[4, 6]])
    X, y = rows[:, :2], 2 * rows[:, 2] - 1
    sums = X.sum(axis=1)
    assert sums[y < 0].max() == 7 and sums[y > 0].min() == 11
    for cutoff, forecast, gap in [(10.5, -1, 0.5), (9, 1, 2)]:
        distances = y * (sums - cutoff) / np.sqrt(2)
        assert np.all(distances > 0)
        assert_allclose(distances.min(), gap / np.sqrt(2))
        assert np.sign(query.sum() - cutoff) == forecast
        print(f"h+p={cutoff:g}  17/17 correct  margin={distances.min():.6f}  query={forecast:+d}")

    svm = SVC(kernel="linear", tol=1e-9).fit(X, y)
    w, b = svm.coef_[0], svm.intercept_[0]
    assert_allclose([*w, b], [0.5, 0.5, -4.5])
    margin = np.min(y * (X @ w + b)) / np.linalg.norm(w)
    assert_allclose([margin, 1 / np.linalg.norm(w)], np.sqrt(2))

    order = np.argsort(svm.support_)
    support = svm.support_[order]
    signed = svm.dual_coef_[0, order]
    assert_array_equal(X[support], [[5, 6], [2, 5], [4, 3]])
    assert_allclose(signed, [0.25, -0.125, -0.125])
    assert_allclose(signed @ X[support], w)
    score = signed @ (X[support] @ query[0]) + b
    assert_allclose([score, svm.decision_function(query).item()], 0.5)
    assert svm.predict(query).item() == 1
    print(f"w={w}  b={b:g}  signed weights={signed}  score={score:g}  SVM predicts pass")

    knn = KNeighborsClassifier(n_neighbors=3, algorithm="kd_tree").fit(X, y)
    distances, indices = knn.kneighbors(query, n_neighbors=4)
    assert_array_equal(indices[0, :3], support)
    assert_allclose(distances[0], np.sqrt([1, 5, 9, 10]))
    assert_array_equal(y[support], [1, -1, -1])
    assert knn.predict(query).item() == -1
    print(f"3-NN distances={distances[0, :3]}  votes={y[support]}  3-NN predicts fail")


if __name__ == "__main__":
    default = Path(__file__).resolve().parents[1] / "calibration.js"
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else default)
