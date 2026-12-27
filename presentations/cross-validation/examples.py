# Every code panel in the lecture, in order. Run it as it is: python examples.py
# --- split
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split

X, y = load_breast_cancer(return_X_y=True)
X = X[:, :2]    # radius and texture

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=0)
# --- noise
import numpy as np
from sklearn.feature_selection import SelectKBest
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

rng = np.random.default_rng(0)
noise = rng.normal(size=(200, 10_000))
coins = rng.integers(0, 2, size=200)
# --- wrong
best = SelectKBest(k=25).fit_transform(noise, coins)

scores = cross_val_score(
    KNeighborsClassifier(), best, coins, cv=5)

print(scores.mean().round(2))
# --- right
from sklearn.pipeline import Pipeline

pipe = Pipeline([
    ("pick", SelectKBest(k=25)),
    ("knn", KNeighborsClassifier()),
])
scores = cross_val_score(pipe, noise, coins, cv=5)

print(scores.mean().round(2))
# --- pipe
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier

pipe = Pipeline([
    ("scale", StandardScaler()),
    ("knn", KNeighborsClassifier(n_neighbors=1)),
])
# --- cv
from sklearn.model_selection import cross_val_score

scores = cross_val_score(pipe, X_train, y_train, cv=5)

print(scores.round(2))
print(scores.mean().round(2))
# --- grid
from sklearn.model_selection import GridSearchCV

grid = {"knn__n_neighbors": [1, 3, 7, 15, 31, 61, 121, 251]}

search = GridSearchCV(pipe, grid, cv=5)
search.fit(X_train, y_train)

print(search.best_params_)
print(search.best_score_.round(2))
# --- test
print(round(search.score(X_test, y_test), 2))
# --- cuts
from sklearn.model_selection import GroupKFold, TimeSeriesSplit

patient = np.arange(len(y_train)) // 3    # pretend that every three rows are one patient
by_patient = cross_val_score(pipe, X_train, y_train, cv=GroupKFold(5), groups=patient)
by_time = cross_val_score(pipe, X_train, y_train, cv=TimeSeriesSplit(5))    # pretend the rows are in time order

print(by_patient.round(2), by_time.round(2))
