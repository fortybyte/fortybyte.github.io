'use strict';
// Module 3 · JPEG’s shortcut: the DCT
(() => {
const { h, svg: S } = TALK;
const A = IMG.A;
const { energyChart } = TALK.shared;

// ---------- 8 · PCA patterns next to DCT patterns ----------
TALK.module('JPEG’s shortcut: the DCT');
TALK.add({
  title: 'Learned patterns versus cosine patterns', minutes:1,
  beats: [
    { },
    { },
  ],
  sources: [['Ahmed, Natarajan & Rao, Discrete Cosine Transform, IEEE Trans. Computers (1974)', 'https://doi.org/10.1109/T-C.1974.223784']],
  html: () =>
    h.at(80, 120, '<div class="small acc">learned from this photo (PCA)</div>', { w: 700 }) +
    h.at(80, 170, '<img src="img/pca_basis.png" alt="15 PCA patterns learned from the photo" style="width:700px">') +
    h.at(820, 120, '<div class="small teal">a fixed formula: cosines (DCT)</div>', { w: 700, b: 1 }) +
    h.at(820, 170, '<img src="img/dct_basis.png" alt="The first 15 DCT patterns in zigzag order, excluding the flat one" style="width:700px">', { b: 1, cls:"sweep" }) +
    h.at(80, 640, h.tex(String.raw`B_{uv}(x,y)\propto \cos\frac{(2x+1)u\pi}{16}\,\cos\frac{(2y+1)v\pi}{16}`, { cls: 'sm' }), { b: 1 }) +
    h.at(820, 640, 'Both sides can compute the same <b>cosines</b>.', { cls: 'take', w: 700, b:1 }),
});

// ---------- 9 · The DCT nearly matches PCA ----------
TALK.add({
  title: 'The DCT keeps almost as much as PCA', minutes:1,
  beats: [
    { },
    { dc:1,dur:1292 },
    { demo:{key:'k',seq:[10,0,63,3],dur:3780,round:true} },
  ],
  sources: [],
  ...energyChart(true),
  controls:[{key:'k',label:'Kept',x:1040,y:773,min:0,max:63,b:2}]
});

Experiments.holdout();
// ---------- 10 · Why JPEG does not use PCA ----------
TALK.add({
  title: 'Why JPEG uses cosines, not PCA', minutes:1,
  beats: [
    { },
    {},
  ],
  sources: [['Wallace, The JPEG Still Picture Compression Standard (1992)', 'https://doi.org/10.1109/30.125072']],
  html: () => h.at(120,125,'<div class="axis">Whole photo · 10 detail coefficients · energy retained</div><div class="metric"><span class="acc">88.4%</span> <span class="q">/</span> <span class="teal">87.6%</span></div>') + h.at(120, 355, h.table([
    ['', '<span class="acc">PCA</span>', '<span class="teal">DCT</span>'],
    ['patterns', 'fit to this photo', 'one fixed formula'],
    ['stored in the file', 'send or share the basis', 'basis already known'],
    ['cost to compute', 'estimate a covariance', 'fast separable transform'],
  ], { rowB: [0, 0, 1], style: 'width:1360px;font-size:34px' }))+
    h.at(120,677,h.tex(String.raw`11 \times 64 \times 2 = 1{,}408\ \text{bytes}`,{cls:'sm'}),{b:1})+
    h.at(830,680,'<span class="axis">10 directions + mean · 16 bits per entry</span>',{b:1}),
});

// ---------- 11 · The 64 cosine patterns, and our tile in them ----------
TALK.add({
  title: 'Our tile as 64 cosine amounts', minutes:2,
  canvas: true,
  base: { co: 0 },
  beats: [
    { },
    { },
    { co: 1, dur:1326 },
  ],
  sources: [],
  html: () =>
    h.at(110, 130, '<img src="img/dct_full.png" alt="All 64 DCT patterns on an 8 by 8 grid, smooth at the top left and finest at the bottom right" style="width:600px">') +
    h.at(110, 750, '<span class="small acc">← smooth</span>', { b: 1 }) +
    h.at(510, 750, '<span class="small acc">fine detail →</span>', { w: 200, align: 'right', b: 1 }) +
    h.at(860, 90, '<span class="small q">our tile as DCT amounts</span>', { w: 600, b: 2 }) +
    h.at(860, 760, '<span id="n11"></span>', { cls: 'take small', w: 640, b:2 }),
  draw(c) {
    if (c.p.co < .01) return;
    const g = c.g;
    const reveal=8*c.p.co;
    g.save();g.beginPath();g.rect(858,128,76*reveal+4,612);g.clip();
    const co = IMG.dct(IMG.runBlock().map(v => v - 128));
    IMG.drawNums(g, co, 860, 130, 76, { size: 24, fill: (i, v) => `rgba(255,213,74,${Math.min(.85, Math.abs(v) / 120)})`, color: (i, v) => Math.abs(v) > 60 ? '#111' : '#f2f0e9' });
    g.restore();
    const small = co.filter(v => Math.abs(v) < 10).length;
    c.q('#n11').textContent = `${small} of 64 magnitudes fall below 10.`;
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
const dcache = new Map();
function diffMap(k) { // |lossless − rebuilt| × 4, per pixel
  if (dcache.has(k)) return dcache.get(k);
  const a = keepK(64).getContext('2d').getImageData(0, 0, CW, CW).data;
  const b = keepK(k).getContext('2d').getImageData(0, 0, CW, CW).data;
  const cv = document.createElement('canvas'); cv.width = cv.height = CW;
  const g = cv.getContext('2d'), id = g.createImageData(CW, CW);
  for (let i = 0; i < CW * CW; i++) {
    const d = Math.min(255, Math.abs(a[4 * i] - b[4 * i]) * 4);
    id.data[4 * i] = id.data[4 * i + 1] = id.data[4 * i + 2] = d; id.data[4 * i + 3] = 255;
  }
  g.putImageData(id, 0, 0); dcache.set(k, cv); return cv;
}
TALK.add({
  title: 'Keep k amounts per tile', minutes:2,
  canvas: true,
  base: { k: 1, hm: 0 },
  beats: [
    { },
    { demo: { key: 'k', seq: [1, 6, 64, 10], dur:3240, round: true } },
    { hm: 1, inspect:"k" },
  ],
  controls: [{ key: 'k', label: 'amounts kept per tile', min: 1, max: 64, x: 840, y: 795, b: 1 }],
  sources: [],
  html: () =>
    h.at(120, 80, '<span class="small q" id="lab12l">original (brightness only)</span>', { w: 640 }) +
    h.at(840, 80, '<span class="small acc" id="lab12"></span>', { w: 640 }) +
    h.at(120, 793, '<span id="keptShare"></span>', { cls: 'take small', w: 700, b:1 }),
  draw(c) {
    const g = c.g, p = c.p, k = Math.max(1, Math.min(64, Math.round(p.k)));
    g.imageSmoothingEnabled = false;
    g.drawImage(keepK(64), 120, 130, 640, 640);
    if (p.hm > .01) { g.globalAlpha = p.hm; g.drawImage(diffMap(k), 120, 130, 640, 640); g.globalAlpha = 1; }
    g.drawImage(keepK(k), 840, 130, 640, 640);
    c.q('#keptShare').textContent='Whole photo · '+(k===1?0:A.dct[k-2]).toFixed(1)+'% of detail energy';
    c.q('#lab12').textContent = `rebuilt from ${k} of 64 amounts per tile`;
    c.q('#lab12l').textContent = p.hm > .5 ? `|original − rebuilt| × 4, at k = ${k}` : 'original (brightness only)';
  },
});
})();
