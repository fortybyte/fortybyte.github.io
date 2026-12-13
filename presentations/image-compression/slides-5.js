'use strict';
// Module 6 · After JPEG: learned transform coding (the NeurIPS 2022 tutorial's second half)
// Every figure here is a published panel; see build/make_papers.py and the credits slide.
(() => {
const { h } = TALK;
const { pimg } = TALK.shared;
const FD = window.FIGDATA;
const NTC = ['Ballé et al., Nonlinear Transform Coding, IEEE JSTSP (2021)', 'https://arxiv.org/abs/2007.03034'];
const TUT = ['NeurIPS 2022 tutorial: Data Compression with Machine Learning', 'https://neurips.cc/virtual/2022/tutorial/55811'];
const YMT = ['Yang, Mandt & Theis, An Introduction to Neural Data Compression (2023)', 'https://arxiv.org/abs/2202.06533'];
const cred = t => `<span class="tiny dimc">${t}</span>`;
const fig = (src, alt, w, hh) => `<img class="paper" src="img/papers/${src}" alt="${alt}" style="width:${w}px;height:${hh}px">`;

// ---------- 27 · PCA is a linear transform code ----------
TALK.module('After JPEG');
TALK.add({
  title: 'Straight rulers, curved data', minutes: 4,
  beats: [
    { },
    { },
    { },
  ],
  sources: [NTC, TUT],
  credits: [['Ballé et al. 2021, Fig. 1 (left and right panels), shown uncropped', 'CC BY 4.0', NTC[1]]],
  html: () =>
    h.at(80, 160, `<img src="img/fig_cells.png" alt="Our pixel pairs with the rounding grid on the PCA rulers" style="width:440px;height:440px">`) +
    h.at(80, 612, '<span class="small q">our pixel pairs, rounded on the PCA rulers</span>', { w: 460 }) +
    h.at(600, 110, fig('ntc_fig1_linear.png', 'A banana-shaped distribution with a straight parallelogram grid of cells; many cells and code points fall off the data', 860, 681), { b: 1, e: 2 }) +
    h.at(600, 110, fig('ntc_fig1_nonlinear.png', 'The same distribution with a curved grid whose cells follow the banana and whose code points lie on it', 860, 681), { b: 2 }) +
    h.at(600, 800, '<span class="small acc">best straight (linear) grid</span>', { w: 500, b: 1, e: 2 }) +
    h.at(600, 800, '<span class="small pink">learned curved (nonlinear) grid</span>', { w: 500, b: 2 }) +
    h.at(80, 690, '<span class="tiny q">right: a curved test distribution<br>(Ballé et al. 2021), not our pixels</span>', { w: 480, b: 1 }) +
    h.at(600, 60, '<span class="small q">colour: how likely a point is · pink dots: the values the decoder can output</span>', { w: 900, b: 1 }),
});

// ---------- 28 · Learning the transform ----------
const cols = [
  ['8 × 8 DCT', 'neural network <i>g</i><sub>a</sub>'],
  ['divide<br>and round', 'round'],
  ['Huffman code,<br>fixed table', 'arithmetic code,<br>learned <i>p</i>'],
  ['inverse<br>DCT', 'neural network <i>g</i><sub>s</sub>'],
];
const cx = i => 110 + i * 360;
TALK.add({
  title: 'Learning the transform', minutes: 5,
  beats: [
    { },
    { },
    { },
    { },
    { },
  ],
  sources: [['Ballé, Laparra & Simoncelli, End-to-end Optimized Image Compression, ICLR 2017', 'https://arxiv.org/abs/1611.01704'], ['Ballé, Minnen, Singh, Hwang & Johnston, Variational Image Compression with a Scale Hyperprior, ICLR 2018', 'https://arxiv.org/abs/1802.01436'], YMT, ['JPEG AI overview (ITU-T T.840.1 | ISO/IEC 6048-1:2025)', 'https://jpeg.org/jpegai/']],
  html: () =>
    h.at(110, 120, '<span class="small q">JPEG</span>', { w: 300 }) +
    h.at(110, 330, '<span class="small pink">learned</span>', { w: 300, b: 1 }) +
    cols.map(([j, l], i) =>
      h.at(cx(i), 160, `<div class="box"><span>${j}</span></div>`, { w: 300 }) +
      h.at(cx(i), 370, `<div class="box learned"><span>${l}</span></div>`, { w: 300, b: 1 })).join('') +
    h.at(110, 575, '<span class="small q">together, <i>g</i><sub>a</sub>, round and <i>g</i><sub>s</sub> draw the curved grid you just saw</span>', { w: 1000, b: 1, e: 2 }) +
    h.at(110, 560, h.tex(String.raw`L=\underbrace{\mathbb E\big[-\log_2 p(\hat y)\big]}_{\text{bits}}\;+\;\lambda\,\underbrace{\mathbb E\,\lVert x-\hat x\rVert^2}_{\text{error}}`, { cls: 'sm' }), { b: 2 }) +
    h.at(900, 560, h.tex(String.raw`\operatorname{round}(y)\;\to\; y+u,\quad u\sim\mathcal U\big[-\tfrac12,\tfrac12\big]`, { cls: 'sm' }), { b: 3 }) +
    h.at(900, 660, '<span class="small q">in training only: noise has a slope, rounding does not</span>', { w: 620, b: 3 }) +
    h.at(110, 760, 'JPEG AI, the first international standard for learned image coding: <b>ISO/IEC 6048-1, 2025</b>.', { cls: 'take small', w: 1400, b: 4 }),
});

// ---------- 29 · Does it beat JPEG? ----------
TALK.add({
  title: 'Does a learned codec beat JPEG?', minutes: 3,
  beats: [
    { },
    { },
  ],
  sources: [NTC],
  credits: [['Ballé et al. 2021, Fig. 11, left panel (PSNR on Kodak); right panel omitted', 'CC BY 4.0', NTC[1]]],
  html: () =>
    h.at(110, 90, fig('ntc_fig11_kodak_psnr.png', 'Chart of PSNR against bits per pixel on the Kodak photos: JPEG dotted lowest; BPG black; four learned models in colour, the best highest', 1020, 680)) +
    h.at(1180, 110, '<span class="small q">24 different photos (Kodak set), not our astronaut</span>', { w: 360 }) +
    h.at(905, 285, '<span class="small semi" style="color:#a04f00">JPEG ↓</span>', { w: 140 }) +
    h.ask('Predict', 'At 0.5 bits per pixel, how far below the best learned codec (red) is JPEG?', { x: 1180, y: 260, w: 360, e: 1 }) +
    h.at(1180, 260, '<div class="small q">at 0.5 bits per pixel</div><div class="big">≈ 5 dB</div><div class="small acc">less error than JPEG</div>', { w: 360, b: 1 }) +
    h.at(1180, 470, '<span class="small">JPEG needs about <b class="acc">1.2</b> bits per pixel to match it: more than twice the file.</span>', { w: 360, b: 1 }) +
    '',
});

// ---------- 30 · Same bits, different damage ----------
TALK.add({
  title: 'Same bits, different damage', minutes: 2,
  beats: [
    { },
    { },
  ],
  sources: [NTC],
  credits: [['Ballé et al. 2021, Fig. 14, shown uncropped (kodim15 from the Kodak set)', 'CC BY 4.0', NTC[1]]],
  html: () =>
    h.at(100, 80, fig('ntc_fig14_kodim15.png', 'The same photo of a child compressed two ways at about 0.07 bits per pixel; left blurrier with smeared sweater, right with knit texture and a sharper eye; zoomed crops below', 1400, 704)) +
    h.at(100, 800, '<span class="small q">BPG · 0.0738 bits per pixel</span>', { w: 700, b: 1 }) +
    h.at(800, 800, '<span class="small pink">learned · 0.0713 bits per pixel</span>', { w: 700, align: 'right', b: 1 }) +
    h.at(100, 845, cred('Kodak photo 15 (Ballé et al. 2021)'), { w: 1400 }),
});

// ---------- 31 · Low error is not the same as looking real ----------
const HF = [['orig', 'original', 'ink', ''], ['bpg1x', 'BPG · 0.224 bpp', 'q', '28.3 dB'], ['bpg2x', 'BPG · 0.446 bpp', 'q', '31.2 dB'], ['hific', 'HiFiC (learned) · 0.198 bpp', 'pink', '27.3 dB']];
const HIFIC = 'https://arxiv.org/abs/2006.09965';
TALK.add({
  title: 'Low error is not the same as looking real', minutes: 4,
  beats: [
    { },
    { },
    { },
    { },
  ],
  sources: [['Mentzer, Toderici, Tschannen & Agustsson, High-Fidelity Generative Image Compression, NeurIPS 2020', HIFIC], ['Blau & Michaeli, The Perception-Distortion Tradeoff, CVPR 2018', 'https://arxiv.org/abs/1711.06077'], ['Blau & Michaeli, Rethinking Lossy Compression: The Rate-Distortion-Perception Tradeoff, ICML 2019', 'https://arxiv.org/abs/1901.07821'], YMT],
  credits: [['Mentzer et al. 2020, Fig. 1, right-hand set of four inset crops of eight (original, BPG 0.224 bpp, BPG 0.446 bpp, HiFiC^Lo 0.198 bpp), from the paper’s source files, each enlarged 1.35× with no smoothing; plus a registered 4× zoom of one 80 × 54-pixel patch of the original and HiFiC crops; PSNR values are our measurement', 'arXiv non-exclusive licence; private teaching use only', HIFIC], ['Blau & Michaeli 2018, Fig. 1, shown uncropped', 'arXiv non-exclusive licence; private teaching use only', 'https://arxiv.org/abs/1711.06077']],
  html: () =>
    HF.map(([f, lab, cls, db], i) =>
      h.at(90 + i * 365, 90, `<img class="px" src="img/papers/hific_fig1_${f}.png" alt="Hair crop ${i + 1}" style="width:345px;height:235px">`) +
      h.at(90 + i * 365, 335, `<span class="small q">${'ABCD'[i]}</span>`, { w: 345, e: 1 }) +
      h.at(90 + i * 365, 335, `<span class="small ${cls}">${lab}</span>`, { w: 345, b: 1 }) +
      (db ? h.at(90 + i * 365, 368, `<span class="small ${i === 3 ? 'pink' : 'q'}">${db} vs original</span>`, { w: 345, b: 2 }) : '')).join('') +
    h.at(90, 410, cred('a portrait from Mentzer et al. 2020 · PSNR measured on these crops'), { w: 900 }) +
    h.ask('Predict', 'Which crop is the original?<br>Which used the fewest bits?', { x: 90, y: 480, w: 600, e: 1 }) +
    h.at(90, 470, '<img class="px" src="img/papers/hific_fig1_orig_zoom.png" alt="The same patch of the original hair enlarged four times" style="width:420px;height:284px">', { b: 2, e: 3 }) +
    h.at(540, 470, '<img class="px" src="img/papers/hific_fig1_hific_zoom.png" alt="The same patch of the HiFiC hair enlarged four times; strands are sharp but placed differently" style="width:420px;height:284px">', { b: 2, e: 3 }) +
    h.at(90, 764, '<span class="small ink">original, same patch, 4×</span>', { w: 420, b: 2, e: 3 }) +
    h.at(540, 764, '<span class="small pink">HiFiC, same patch, 4×</span>', { w: 420, b: 2, e: 3 }) +
    h.at(1010, 520, 'Sharp strands,<br><b>but not the original’s strands.</b>', { cls: 'take', w: 520, b: 2, e: 3 }) +
    h.at(90, 465, `<img class="paper" src="img/papers/bm2018_fig1.png" alt="Perception against distortion: an impossible region bounded by a curve; algorithms can trade distortion for perceptual quality but not cross the curve" style="width:500px;height:330px;padding:10px 14px;background:#fff;box-sizing:content-box">`, { b: 3 }) +
    h.at(90, 826, cred('lower on the vertical axis = more realistic'), { w: 700, b: 3 }) +
    h.at(800, 520, 'Learned codecs bring a new artifact:<br><b>detail that looks right but was never there.</b>', { cls: 'take', w: 720, b: 3 }),
});

// ---------- 32 · Every codec throws something away ----------
TALK.add({
  title: 'Every codec throws something away', minutes: 2,
  beats: [
    { },
    {}, {}, {}, {},
  ],
  sources: [['Taubman & Marcellin, JPEG2000 (2002)', 'https://doi.org/10.1007/978-1-4615-0799-4'], TUT, YMT],
  html: () => h.at(110, 130, h.table([
    ['', 'what it discards', 'at low bit rates'],
    ['JPEG (1992)', 'fine cosines in 8 × 8 tiles', 'blocks, ripples, colour smear'],
    ['JPEG 2000 (2000)', 'fine wavelet detail, whole image', 'blur, no blocks'],
    ['WebP, AVIF (2010, 2019)', 'what prediction from neighbours misses', 'smoothing'],
    ['learned, error loss (2017 →)', 'what a learned transform ranks least', 'blur'],
    ['learned, realism loss (2020 →)', 'the true detail, kept as plausible detail', 'invented detail'],
  ], { rowB: [0, 1, 2, 3, 4], hlRows: [4], style: 'width:1400px;font-size:28px' })),
});
})();
