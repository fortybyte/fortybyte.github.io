"""Shapley's estimated diameter and Hubble's M31 distance on a common ruler."""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

assets = Path(__file__).resolve().parent
plt.rcParams.update({"font.family": "DejaVu Sans", "svg.fonttype": "path",
                     "svg.hashsalt": "historical-distance", "axes.spines.top": False,
                     "axes.spines.right": False, "axes.spines.left": False})
for reveal in (False, True):
    fig, ax = plt.subplots(figsize=(8.4, 3.55))
    fig.subplots_adjust(left=.06, right=.94, top=.97, bottom=.24)
    ax.set(xlim=(0, 1), ylim=(-.28, 2.22), yticks=[])
    ax.set_xticks([0, .25, .5, .75, 1], ["0", "0.25", "0.50", "0.75", "1.00"])
    ax.tick_params(axis="x", labelsize=12)
    ax.set_xlabel("Distance (million light-years)", fontsize=14)
    for y, label, length, color in [
        (1.55, "Across Shapley’s Milky Way", .300, "#424952"),
        (.35, "From the Sun to Andromeda", .930, "#185976"),
    ]:
        ax.text(0, y+.28, label, color="#191b1e", size=15)
        ax.plot([0, 1], [y, y], lw=.8, color="#b7babe")
        if reveal or y > 1:
            ax.plot([0, length], [y, y], lw=3.7, color=color, solid_capstyle="butt")
            ax.plot(length, y, marker="|", ms=12, color=color, mew=2)
            ax.text(length, y-.16, f"{round(length*1_000_000):,} ly",
                    ha="right", va="top", size=12, color=color)
    state = "result" if reveal else "hold"
    fig.savefig(assets / f"distance-v1-ruler-{state}.svg", metadata={"Date": None})
    plt.close(fig)
