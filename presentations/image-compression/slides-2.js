'use strict';
// Module 3 · JPEG’s shortcut: the DCT
(() => {
const { h, svg: S } = TALK;
const A = IMG.A;
const { energyImg } = TALK.shared;

// ---------- 8 · PCA patterns next to DCT patterns ----------
TALK.module('JPEG’s shortcut: the DCT');
TALK.add({
  title: 'Learned patterns versus cosine patterns', minutes: 4,
  beats: [
    { cue: 'The 15 PCA patterns from this photo, again.' },
    { cue: 'Now 15 patterns from a fixed formula: products of cosines. No photo was used.' },
    { cue: 'Same family, nearly in the same order.' },
  ],
  notes: 'Left: learned from 60,000 tiles of this one photo (same image as two slides ago). Right: the 2-D discrete cosine transform (DCT) patterns, which come from a formula and are identical for every photo. Ask the room to match a few pairs: the horizontal and vertical ramps, the checkerboard-like saddle, the stripes. The match is not exact (signs flip, some swap places, PCA mixes a few), but it is close. This is not a coincidence: Ahmed, Natarajan and Rao introduced the DCT in 1974 precisely because it approximates the optimal PCA (Karhunen–Loève) transform for signals whose neighbouring samples are strongly correlated, which is what we measured on the scatter plot.',
  sources: [['Ahmed, Natarajan & Rao, Discrete Cosine Transform, IEEE Trans. Computers (1974)', 'https://doi.org/10.1109/T-C.1974.223784']],
  html: () =>
    h.at(80, 120, '<div class="small acc">learned from this photo (PCA)</div>', { w: 700 }) +
    h.at(80, 170, '<img src="img/pca_basis.png" alt="15 PCA patterns learned from the photo" style="width:700px">') +
    h.at(820, 120, '<div class="small teal">a fixed formula: cosines (DCT)</div>', { w: 700, b: 1 }) +
    h.at(820, 170, '<img src="img/dct_basis.png" alt="The first 15 DCT patterns in zigzag order, excluding the flat one" style="width:700px">', { b: 1 }) +
    h.at(80, 640, h.tex(String.raw`B_{uv}(x,y)=\cos\frac{(2x+1)u\pi}{16}\,\cos\frac{(2y+1)v\pi}{16}`, { cls: 'sm' }), { b: 1 }) +
    h.at(820, 640, 'Same family of patterns,<br>but the cosines need <b>no training</b>.', { cls: 'take', w: 700, b: 2 }),
});

// ---------- 9 · The DCT nearly matches PCA ----------
TALK.add({
  title: 'The DCT keeps almost as much as PCA', minutes: 2,
  beats: [
    { cue: 'The chart from before: pixels and PCA.' },
    { cue: 'Add the DCT. Predict: above, below or on top of PCA?' },
    { cue: 'Nearly on top: the fixed patterns cost almost nothing.' },
  ],
  notes: 'Return to the earlier chart with the same axes and the same photo. Ask for a prediction before the teal curve appears. At 10 numbers, PCA keeps the share printed on the chart and the DCT is within about one percentage point; the only visible gap is the very first number, where PCA’s first pattern is tuned to this photo’s dominant edge directions. All three curves are computed by build/make_data.py on the same 4,096 tiles and drawn by build/make_figures.py on the same axes.',
  sources: [],
  html: () => energyImg('fig_energy_c', 'The pixel and PCA curves from before', { e: 1 }) +
    energyImg('fig_energy_d', 'The PCA curve with the DCT curve almost exactly on top of it', { b: 1 }) +
    h.at(860, 440, `At 10 numbers: PCA <b>${A.pca[9].toFixed(1)}%</b>, DCT <b class="teal">${A.dct[9].toFixed(1)}%</b>.`, { cls: 'take', w: 560, b: 2 }),
});

// ---------- 10 · Why JPEG does not use PCA ----------
TALK.add({
  title: 'Why JPEG uses cosines, not PCA', minutes: 3,
  beats: [
    { cue: 'If PCA is optimal, why not use it? Three practical reasons, plus the near-tie you just saw.' },
    {}, {},
  ],
  notes: 'Walk the rows. The decisive one in 1992 was the second: PCA patterns depend on the image, so they would have to be computed for each photo and stored in the file; with 64 patterns of 64 numbers that is 4,096 extra numbers per image, and the decoder would need them before it could show anything. The DCT is the same everywhere, has fast algorithms related to the FFT, and for natural photos is within a whisker of PCA, as the last chart showed. The trade-off is general: a learned transform adapts to the data but must be paid for; a fixed one is free but only near-optimal. Learned compression (the last section) revisits this trade-off with neural networks.',
  sources: [['Wallace, The JPEG Still Picture Compression Standard (1992)', 'https://doi.org/10.1109/30.125072']],
  html: () => h.at(120, 130, h.table([
    ['', '<span class="acc">PCA</span>', '<span class="teal">DCT</span>'],
    ['patterns', 'learned from each image', 'one fixed formula'],
    ['stored in the file', '64 × 64 extra numbers', 'nothing'],
    ['cost to compute', 'slow: needs many tiles', 'fast algorithms, like the FFT'],
  ], { rowB: [0, 1, 2], style: 'width:1360px;font-size:34px' })),
});

// ---------- 11 · The 64 cosine patterns, and our tile in them ----------
TALK.add({
  title: 'Our tile as 64 cosine amounts', minutes: 4,
  canvas: true,
  base: { co: 0 },
  beats: [
    { cue: 'All 64 DCT patterns. Rows: vertical frequency. Columns: horizontal frequency.' },
    { cue: 'Top-left is smooth. Bottom-right is fine detail.' },
    { cue: 'Our tile, rewritten as 64 amounts, one per pattern.', co: 1 },
    { cue: 'Most amounts are close to zero, and the big ones sit top-left.' },
  ],
  notes: 'Every 8 × 8 tile is exactly some mix of these 64 patterns; the amounts are the DCT coefficients. JPEG first subtracts 128 so brightness is centred on zero; the top-left amount is then the tile’s average (times 8), and the others say how much of each ripple is needed. Our hair-edge tile has a strong top-left corner and a few sizeable low-frequency amounts because it contains an edge; most of the grid is small. Small amounts are cheap to store or drop, so this redistribution is what makes compression possible. Nothing has been thrown away yet: the inverse DCT returns the exact tile.',
  sources: [],
  html: () =>
    h.at(110, 130, '<img src="img/dct_full.png" alt="All 64 DCT patterns on an 8 by 8 grid, smooth at the top left and finest at the bottom right" style="width:600px">') +
    h.at(110, 750, '<span class="small acc">← smooth</span>', { b: 1 }) +
    h.at(510, 750, '<span class="small acc">fine detail →</span>', { w: 200, align: 'right', b: 1 }) +
    h.at(860, 90, '<span class="small q">our tile as DCT amounts</span>', { w: 600, b: 2 }) +
    h.at(860, 760, '<span id="n11"></span>', { cls: 'take small', w: 640, b: 3 }),
  draw(c) {
    if (c.p.co < .01) return;
    const g = c.g; g.globalAlpha = c.p.co;
    const co = IMG.dct(IMG.runBlock().map(v => v - 128));
    IMG.drawNums(g, co, 860, 130, 76, { size: 24, fill: (i, v) => `rgba(255,213,74,${Math.min(.85, Math.abs(v) / 120)})`, color: (i, v) => Math.abs(v) > 60 ? '#111' : '#f2f0e9' });
    g.globalAlpha = 1;
    const small = co.filter(v => Math.abs(v) < 10).length;
    c.q('#n11').textContent = `${small} of 64 amounts are smaller than 10.`;
  },
});

// ---------- 12 · Keep k amounts per tile, live ----------
const X0 = 160, Y0 = 40, CW = 256; // face crop, aligned to the 8x8 grid
let coefs = null; const kcache = new Map();
function cropCoefs() {
  if (coefs) return coefs;
  coefs = [];
  for (let by = 0; by < CW; by += 8) for (let bx = 0; bx < CW; bx += 8) coefs.push(IMG.dct(IMG.block(Y0 + by, X0 + bx).map(v => v - 128)));
  return coefs;
}
function keepK(k) {
  if (kcache.has(k)) return kcache.get(k);
  const mask = new Uint8Array(64); IMG.ZZ.slice(0, k).forEach(i => mask[i] = 1);
  const cv = document.createElement('canvas'); cv.width = cv.height = CW;
  const g = cv.getContext('2d'), id = g.createImageData(CW, CW);
  cropCoefs().forEach((c, n) => {
    const r = IMG.idct(c, mask), oy = Math.floor(n / 32) * 8, ox = (n % 32) * 8;
    for (let i = 0; i < 64; i++) { const v = Math.max(0, Math.min(255, Math.round(r[i] + 128))), p = 4 * ((oy + (i >> 3)) * CW + ox + (i & 7)); id.data[p] = id.data[p + 1] = id.data[p + 2] = v; id.data[p + 3] = 255; }
  });
  g.putImageData(id, 0, 0); kcache.set(k, cv); return cv;
}
TALK.add({
  title: 'Keep k amounts per tile', minutes: 4,
  canvas: true,
  base: { k: 1 },
  beats: [
    { cue: 'One amount per tile: only the average. Every tile becomes a flat square.' },
    { cue: 'Add amounts in zigzag order, smooth first.', demo: { key: 'k', seq: [1, 6, 64, 10], dur: 6000, round: true } },
    { cue: '10 of 64 amounts. Compare with the original.', k: 10, dur: 0 },
  ],
  controls: [{ key: 'k', label: 'amounts kept per tile', min: 1, max: 64, x: 840, y: 810, b: 1 }],
  notes: 'Live: each tile of the face is rebuilt from only its first k DCT amounts, in the zigzag order from smooth to fine. At k = 1 every tile is flat: that is exactly the blocking artifact from the opening slide, and we will return to it. The sweep shows the image sharpening quickly: by k = 6 the face is recognisable, by 10 it is hard to tell apart at this size, and 64 is lossless. JPEG does not literally keep the first k: it keeps whatever survives quantization, which we will see next, but the idea is the same.',
  sources: [],
  html: () =>
    h.at(120, 80, '<span class="small q">original (brightness only)</span>', { w: 640 }) +
    h.at(840, 80, '<span class="small acc" id="lab12"></span>', { w: 640 }) +
    h.at(120, 810, 'Keeping 10: <b>' + A.dct[9].toFixed(0) + '% of the detail</b> for 16% of the numbers.', { cls: 'take small', w: 700, b: 2 }),
  draw(c) {
    const g = c.g, k = Math.max(1, Math.min(64, Math.round(c.p.k)));
    g.imageSmoothingEnabled = false;
    g.drawImage(keepK(64), 120, 130, 640, 640);
    g.drawImage(keepK(k), 840, 130, 640, 640);
    c.q('#lab12').textContent = `rebuilt from ${k} of 64 amounts per tile`;
  },
});
})();
