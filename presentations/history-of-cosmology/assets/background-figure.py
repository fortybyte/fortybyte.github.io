"""Regenerate the embedded, file://-safe spectral figure in ../background.js.

Run with Python, NumPy and Matplotlib. This script is an editing tool; the
presentation itself only loads the saved SVG paths.

Fixsen et al. (1996), Fig. 4, plots the FIRAS intensity and its blackbody fit
on the paper's spectral axis. The lecture needs Holmdel's 4.08 GHz point,
a radio-temperature counterexample, the later LAMBDA calibration, and a
frequency held fixed when the units change. Both panels therefore use the
published LAMBDA channels on an identical log-frequency coordinate.
"""
from pathlib import Path
import io
import json
import re
import xml.etree.ElementTree as ET

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D
from matplotlib.patches import Rectangle
from matplotlib.ticker import FixedFormatter, FixedLocator, NullLocator
import numpy as np

ROOT = Path(__file__).resolve().parent
C, H, K = 299792458.0, 6.62607015e-34, 1.380649e-23
T = 2.725
wave, intensity, residual, sigma, galaxy = np.loadtxt(ROOT / "background-firas.txt").T
freq = wave * C * 1e-7
radio = C**2 * intensity * 1e-20 / (2 * K * (freq * 1e9)**2)
channel = 7
assert len(freq) == 43 and 163 < freq[channel] < 164
assert round(float(radio[channel]), 2) == 0.47
thermal_color, select_color, ink = "#27658c", "#a34416", "#20252a"
model_freq = np.geomspace(3, 700, 451)

def blackbody_radio(ghz):
    scale = H * ghz * 1e9 / K
    return scale / np.expm1(scale / T)

def blackbody_intensity(ghz):
    return 2 * K * (ghz*1e9)**2 * blackbody_radio(ghz) / C**2 / 1e-20

plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 12, "axes.labelsize": 13,
    "axes.linewidth": 0.8, "axes.edgecolor": ink, "axes.labelcolor": ink,
    "xtick.color": ink, "ytick.color": ink, "text.color": ink,
    "svg.fonttype": "none", "svg.hashsalt": "firas-registered",
    "path.simplify": False,
})
FIG_SIZE = (9.2, 5.7)
X0, WIDTH = .145, .81
TOP, BOTTOM, HEIGHT = .635, .135, .295
PAPER = "#ffffff"
svg_ns = "http://www.w3.org/2000/svg"
ET.register_namespace("", svg_ns)
ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")

def make_axes(fig, upper, draw):
    ax = fig.add_axes([X0, TOP if upper else BOTTOM, WIDTH, HEIGHT])
    ax.set_xscale("log")
    ax.set_xlim(3, 700)
    ax.set_ylim((-.10, 5) if upper else (-8, 445))
    ax.set_yticks([0,2,4] if upper else [0,200,400])
    ticks = [4,10,30,100,300,700]
    ax.xaxis.set_major_locator(FixedLocator(ticks))
    ax.xaxis.set_major_formatter(FixedFormatter([str(t) for t in ticks]))
    ax.xaxis.set_minor_locator(NullLocator())
    ax.set_xlabel("Frequency (GHz)", labelpad=1)
    ax.set_ylabel("Radio brightness\ntemperature (K)" if upper else "Sky intensity\n(MJy/sr)", labelpad=6)
    ax.yaxis.set_label_coords(-.094,.50)
    ax.tick_params(direction="out", length=3.5, width=.8, pad=3)
    ax.spines[["top","right"]].set_visible(False)
    ax.set_facecolor("none")
    if not draw:
        ax.set_axis_off()
    return ax

def paper(fig, upper):
    y = .50 if upper else 0
    fig.add_artist(Rectangle((0,y),1,.5, transform=fig.transFigure,
                             facecolor=PAPER, edgecolor="none", zorder=-5))

def mark_channel(ax, y, label=False):
    ring, = ax.plot(freq[channel],y,linestyle="none",marker="o",ms=12,
                    mfc="none",mec=select_color,mew=1.6,zorder=4)
    ring.set_gid("channel-ring")
    if label:
        ax.annotate("163 GHz",(freq[channel],y),xytext=(15,21),
                    textcoords="offset points",ha="left",color=select_color,
                    arrowprops={"arrowstyle":"-","lw":.8,"color":select_color})

def measured(ax, values):
    dots,=ax.plot(freq,values,"o",color=ink,ms=4.0,mec=PAPER,mew=.40,zorder=3)
    dots.set_gid("firas-dots")

def render(layer):
    fig=plt.figure(figsize=FIG_SIZE,facecolor="none")
    upper = layer != "intensity"
    ax=make_axes(fig,upper,layer in {"radio","intensity"})
    if layer=="radio":
        paper(fig,True)
        ax.errorbar(4.08,3.5,yerr=1.0,fmt="D",ms=5,capsize=4,lw=1.35,color=ink)
        ax.annotate("Holmdel",(4.08,3.5),xytext=(11,1),textcoords="offset points",va="center")
    elif layer=="models":
        flat=blackbody_radio(4.08)
        ax.hlines(flat,4.08,700,colors=ink,linestyles=(0,(5,3)),lw=1.35)
        ax.plot(model_freq,blackbody_radio(model_freq),color=thermal_color,lw=1.65)
        ax.text(650,flat+.27,"Flat extrapolation",ha="right")
        ax.text(17,1.34,"Thermal sky",color=thermal_color)
    elif layer=="data":
        measured(ax,radio)
    elif layer=="ring":
        # Two symbols on one frequency, one a model prediction and one a datum.
        x = freq[channel]
        flat = blackbody_radio(4.08)
        ax.plot([x,x], [radio[channel],flat], ls=(0,(3,3)), lw=.9, color="#687078")
        prediction, = ax.plot(x,flat,marker="s",ms=6.6,mfc=PAPER,mec=ink,
                              mew=1.35,linestyle="none")
        prediction.set_gid("flat-prediction")
        ax.annotate(f"{flat:.2f} K",(x,flat),xytext=(-9,10),
                    textcoords="offset points",ha="right",color=ink)
        mark_channel(ax,radio[channel],True)
    elif layer=="intensity":
        paper(fig,False)
        ax.plot(model_freq,blackbody_intensity(model_freq),color=thermal_color,lw=1.65)
        measured(ax,intensity)
        mark_channel(ax,intensity[channel])
        top_ax=make_axes(fig,True,False)
        # A static dotted guide joins the two physical channel positions.
        lower=fig.transFigure.inverted().transform(ax.transData.transform((freq[channel],intensity[channel])))
        higher=fig.transFigure.inverted().transform(top_ax.transData.transform((freq[channel],radio[channel])))
        gap=.018
        fig.add_artist(Line2D([lower[0],higher[0]],[lower[1]+gap,higher[1]-gap],
                       transform=fig.transFigure,color=select_color,lw=.85,ls=(0,(2.0,3.0)),gid="frequency-guide"))
    stream=io.StringIO()
    fig.savefig(stream,format="svg",transparent=True,metadata={"Date":None},pad_inches=0)
    plt.close(fig)
    root=ET.fromstring(stream.getvalue())
    metadata=root.find("{"+svg_ns+"}metadata")
    if metadata is not None:
        root.remove(metadata)
    # Each layer owns its local clip paths and marker definitions.
    markup="".join(ET.tostring(child,encoding="unicode") for child in root)
    ids=re.findall(r'\bid="([^"]+)"',markup)
    for token in sorted(set(ids),key=len,reverse=True):
        markup=markup.replace('id="'+token+'"','id="bg-'+layer+'-'+token+'"')
        markup=markup.replace('#'+token+')','#bg-'+layer+'-'+token+')')
        markup=markup.replace('href="#'+token+'"','href="#bg-'+layer+'-'+token+'"')
    return markup.replace("'DejaVu Sans'", "Arial, Helvetica, sans-serif")

layers={layer:render(layer) for layer in ("radio","models","data","ring","intensity")}
js=ROOT.parent/"background.js"
source=js.read_text()
begin="// BEGIN GENERATED MATPLOTLIB"
end="// END GENERATED MATPLOTLIB"
first=source.index(begin)+len(begin)
last=source.index(end)
js.write_text(source[:first]+'\n  const spectralArt = '+json.dumps(layers,ensure_ascii=False,indent=2)+';\n  '+source[last:])
