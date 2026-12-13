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
    { },
    { },
    { },
  ],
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
    { },
    { },
    { },
  ],
  sources: [],
  html: () => energyImg('fig_energy_c', 'The pixel and PCA curves from before', { e: 1 }) +
    energyImg('fig_energy_d', 'The PCA curve with the DCT curve almost exactly on top of it', { b: 1 }) +
    h.at(860, 440, `At 10 numbers: PCA <b>${A.pca[9].toFixed(1)}%</b>, DCT <b class="teal">${A.dct[9].toFixed(1)}%</b>.`, { cls: 'take', w: 560, b: 2 }),
});

// ---------- 10 · Why JPEG does not use PCA ----------
TALK.add({
  title: 'Why JPEG uses cosines, not PCA', minutes: 3,
  beats: [
    { },
    {}, {},
  ],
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
    { },
    { },
    { co: 1 },
    { },
  ],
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
    { },
    { demo: { key: 'k', seq: [1, 6, 64, 10], dur: 6000, round: true } },
    { k: 10, dur: 0 },
  ],
  controls: [{ key: 'k', label: 'amounts kept per tile', min: 1, max: 64, x: 840, y: 810, b: 1 }],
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
