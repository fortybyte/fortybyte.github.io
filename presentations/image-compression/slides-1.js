'use strict';
// Module 1 · A photo is numbers   ·   Module 2 · PCA: rotate your point of view
(() => {
const { h, svg: S, fmt } = TALK;
const A = IMG.A;
const BY = A.block.y, BX = A.block.x;      // the running 8x8 block (hair meets forehead)
const HID = 3 * 8 + 4, RIGHT = 3 * 8 + 5;  // hidden pixel and its right neighbour, inside that block
const yAt = (y, x) => IMG.Y[y * IMG.N + x];

// ---------- 1 · Same photo, fewer bytes ----------
const F1 = { x: 110, y: 90, s: 720 };
TALK.module('A photo is numbers');
TALK.add({
  title: 'Same photo, fewer bytes', minutes: 3,
  canvas: true,
  base: { q: 95, grid: 0 },
  beats: [
    { },
    { demo: { key: 'q', seq: [95, 10, 2, 50], dur: 6500, round: true } },
    { q: 5, grid: 1, dur: 1400 },
  ],
  controls: [{ key: 'q', label: 'JPEG quality', min: 1, max: 100, x: 940, y: 760, b: 1 }],
  sources: [['scikit-image astronaut test image (NASA, public domain)', 'https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut']],
  html: () =>
    h.at(940, 140, '<div class="small q">this file</div><div class="huge" id="kb1"></div><div class="small acc" id="ratio1" style="margin-top:4px"></div>', { w: 560 }) +
    h.at(940, 400, '<div class="small q">raw: 512 × 512 pixels × 3 colours = 786,432 bytes</div><div class="bar"><div id="bar1"></div></div>', { w: 600 }) +
    h.at(940, 560, 'Every square is 8 × 8 pixels.', { cls: 'take', w: 600, b: 2 }),
  draw(c) {
    const g = c.g, e = IMG.jpegImg(c.p.q);
    g.imageSmoothingEnabled = true; g.drawImage(e.img, F1.x, F1.y, F1.s, F1.s);
    if (c.p.grid > .01) {
      g.strokeStyle = `rgba(255,213,74,${.5 * c.p.grid})`; g.lineWidth = 1;
      const k = F1.s / 64;
      for (let i = 0; i <= 64; i++) {
        g.beginPath(); g.moveTo(F1.x + i * k, F1.y); g.lineTo(F1.x + i * k, F1.y + F1.s); g.stroke();
        g.beginPath(); g.moveTo(F1.x, F1.y + i * k); g.lineTo(F1.x + F1.s, F1.y + i * k); g.stroke();
      }
    }
    const cur = IMG.jpeg(c.p.q);
    c.q('#kb1').textContent = IMG.kb(cur.bytes);
    c.q('#ratio1').textContent = (A.rawBytes / cur.bytes).toFixed(0) + ' × smaller than raw';
    c.q('#bar1').style.width = (cur.bytes / A.rawBytes * 100).toFixed(2) + '%';
  },
});

// ---------- 2 · A photo is a grid of numbers ----------
const F2 = { x: 120, y: 130, s: 640 };
function cropRect(z) { // log-zoom from the full photo to the 8x8 block, keeping the block in place
  const size = Math.exp(Math.log(512) * (1 - z) + Math.log(8) * z), t = (size - 8) / 504;
  return { x: BX * (1 - t), y: BY * (1 - t), s: size };
}
TALK.add({
  title: 'A photo is a grid of numbers', minutes: 3,
  canvas: true,
  base: { z: 0, num: 0, hide: 0, hl: 0 },
  beats: [
    { },
    { z: 1, dur: 2200 },
    { num: 1 },
    { hide: 1 },
    { hide: 0, hl: 1 },
  ],
  sources: [],
  html: () =>
    h.at(840, 170, '<div class="small q">one tile</div><div class="big">8 × 8 = 64 numbers</div>', { w: 680, b: 2 }) +
    h.ask('Predict', 'One brightness is hidden.<br>What is it?', { x: 840, y: 520, w: 600, b: 3, e: 4 }) +
    h.at(840, 520, '<span id="ans2"></span>', { cls: 'take', w: 700, b: 4 }),
  draw(c) {
    const g = c.g, p = c.p, r = cropRect(p.z);
    g.imageSmoothingEnabled = p.z < .5;
    g.drawImage(IMG.src, r.x, r.y, r.s, r.s, F2.x, F2.y, F2.s, F2.s);
    const k = F2.s / r.s;
    if (p.z < .98) {
      g.strokeStyle = '#ffd54a'; g.lineWidth = 3;
      g.strokeRect(F2.x + (BX - r.x) * k, F2.y + (BY - r.y) * k, 8 * k, 8 * k);
    }
    if (p.num > .01 && p.z > .98) {
      const b = IMG.runBlock(), s = F2.s / 8;
      g.globalAlpha = p.num;
      IMG.drawNums(g, b, F2.x, F2.y, s, {
        size: 30,
        fill: i => i === HID && p.hide > .5 ? '#262a2d' : (p.hl > .5 && (i === HID - 1 || i === HID + 1 || i === HID - 8 || i === HID + 8) ? 'rgba(17,17,17,.55)' : null),
        color: (i, v) => i === HID && p.hl > .5 ? '#ffd54a' : (p.hl > .5 && (i === HID - 1 || i === HID + 1 || i === HID - 8 || i === HID + 8) ? '#86d8ca' : (v > 120 ? '#111' : '#f2f0e9')),
        fmt: (v, i) => i === HID && p.hide > .5 ? '?' : String(Math.round(v)),
        grid: 'rgba(17,17,17,.35)',
      });
      g.globalAlpha = 1;
    }
    const b = IMG.runBlock();
    const nb = [HID - 1, HID + 1, HID - 8, HID + 8].map(i => Math.round(b[i]));
    c.q('#ans2').innerHTML = `It was <b>${Math.round(b[HID])}</b>. Its neighbours: ${nb.join(', ')}.`;
  },
});

// ---------- 3 · Neighbours agree ----------
// Pre-rendered by build/make_figures.py: the same 9,000 neighbour pairs in every pair plot, registered axes.
const FD = window.FIGDATA;
const PAIR = { x: 120, y: 90, w: 720 };
const pimg = (f, alt, o = {}) => h.at(PAIR.x, PAIR.y, `<img src="img/${f}.png" alt="${alt}" style="width:${PAIR.w}px;height:${PAIR.w}px">`, o);
function runPair() { const b = IMG.runBlock(); return [b[HID], b[RIGHT]]; }
TALK.add({
  title: 'Neighbouring pixels agree', minutes: 3,
  beats: [
    { },
    { },
    { },
  ],
  sources: [],
  html: () =>
    pimg('fig_pairs_a', 'One orange dot at brightness 140, neighbour 146', { e: 1 }) +
    pimg('fig_pairs_b', 'Nine thousand neighbour pairs forming a thin cloud along the diagonal', { b: 1, e: 2 }) +
    pimg('fig_pairs_c', 'The same cloud with the diagonal drawn', { b: 2 }) +
    h.at(190, 290, 'the hidden pixel<br>and its right neighbour', { cls: 'small acc', w: 310, align: 'right' }) +
    h.at(960, 200, `<div class="small q">correlation</div><div class="huge">${FD.pairs.r.toFixed(2)}</div>`, { w: 500, b: 1 }) +
    h.at(960, 420, 'Knowing one pixel<br>tells you most of the next.', { cls: 'take', w: 560, b: 2 }),
});

// ---------- 4 · Rotate the ruler ----------
TALK.module('PCA: rotate your point of view');
const bar = (v, col) => `<div class="bar wide"><div style="width:${(v / FD.pairs.sd[1] * 100).toFixed(1)}%;background:var(--${col})"></div></div>`;
TALK.add({
  title: 'PCA in two dimensions: rotate the ruler', minutes: 5,
  beats: [
    { },
    { },
    { },
  ],
  sources: [['3Blue1Brown, Essence of Linear Algebra: change of basis', 'https://www.3blue1brown.com/lessons/change-of-basis'], ['3Blue1Brown, Essence of Linear Algebra: eigenvectors and eigenvalues', 'https://www.3blue1brown.com/lessons/eigenvalues']],
  html: () =>
    pimg('fig_ruler_0', 'The pair cloud with a flat ruler; shadows spread along it', { e: 1 }) +
    pimg('fig_ruler_45', 'The pair cloud with a diagonal ruler and a perpendicular one; shadows spread widely on the diagonal and barely on the perpendicular', { b: 1 }) +
    h.at(960, 150, `<div class="small acc">spread along the flat ruler</div>${bar(FD.pairs.sd[0], 'accent')}<div class="big">${FD.pairs.sd[0].toFixed(0)}</div>`, { w: 560, e: 1 }) +
    h.at(960, 150, `<div class="small acc">spread along the diagonal</div>${bar(FD.pairs.sd[1], 'accent')}<div class="big">${FD.pairs.sd[1].toFixed(0)}</div>`, { w: 560, b: 1 }) +
    h.at(960, 360, `<div class="small teal">spread along the perpendicular</div>${bar(FD.pairs.sd[2], 'teal')}<div class="big">${FD.pairs.sd[2].toFixed(0)}</div>`, { w: 560, b: 1 }) +
    h.ask('Predict', 'Which angle spreads<br>the shadows most?', { x: 960, y: 420, w: 480, e: 1 }) +
    h.at(960, 520, `<span class="small q">total unchanged: ${FD.pairs.sd[0].toFixed(0)}² + ${FD.pairs.sd[0].toFixed(0)}² ≈ ${FD.pairs.sd[1].toFixed(0)}² + ${Math.round(FD.pairs.sd[2])}²</span>`, { w: 580, b: 1 }) +
    h.at(960, 610, h.tex(String.raw`\textcolor{#ffd54a}{\text{average}}=\tfrac{x+y}{\sqrt2}\qquad \textcolor{#86d8ca}{\text{difference}}=\tfrac{y-x}{\sqrt2}`, { cls: 'sm' }), { b: 2 }) +
    h.at(960, 715, `<b>${(FD.pairs.share * 100).toFixed(0)}%</b> of the variance (spread squared) lies along the average.`, { cls: 'take', w: 600, b: 2 }),
});

// ---------- 5 · Same pixels, new recipe ----------
const pat = (a, b, sz = 56) => { // a two-pixel pattern drawn as two grey squares; values in [-1, 1]
  const gr = v => { const t = Math.round(128 + v * 120); return `rgb(${t},${t},${t})`; };
  return `<span class="pat"><i style="background:${gr(a)};width:${sz}px;height:${sz}px"></i><i style="background:${gr(b)};width:${sz}px;height:${sz}px"></i></span>`;
};
const strip = (a, b) => `<span class="pat"><i style="background:rgb(${a},${a},${a});width:110px;height:110px"></i><i style="background:rgb(${b},${b},${b});width:110px;height:110px"></i></span>`;
TALK.add({
  title: 'Same pixels, new recipe', minutes: 4,
  beats: [
    { },
    { },
    { },
    { },
  ],
  sources: [['3Blue1Brown, Essence of Linear Algebra: change of basis', 'https://www.3blue1brown.com/lessons/change-of-basis']],
  html: () => {
    const [x, y] = runPair().map(Math.round), r2 = Math.SQRT2;
    const av = (x + y) / r2, df = (y - x) / r2, rec = Math.round(av / r2);
    const n1 = v => `<span class="amt">${v}</span>`;
    return h.at(120, 110, `<div class="small q">the hidden pixel and its right neighbour</div><div style="margin-top:12px">${strip(x, y)}</div><div class="mono" style="margin-top:10px">(${x}, ${y})</div>`, { w: 420 }) +
      h.at(620, 120, `<div class="row"><span class="lab">pixel recipe</span>${n1(x)} × ${pat(1, -1)} + ${n1(y)} × ${pat(-1, 1)}</div>`, { w: 960 }) +
      h.at(620, 290, `<div class="row"><span class="lab acc">PCA recipe</span>${n1(av.toFixed(1))} × ${pat(.7, .7)} + <span class="amt teal">${df.toFixed(1)}</span> × ${pat(-.7, .7)}</div>`, { w: 960, b: 1 }) +
      h.at(620, 420, `<div class="small q" style="margin-left:250px">average pattern · difference pattern</div>`, { w: 960, b: 1 }) +
      h.at(620, 520, `<div class="row"><span class="lab">keep one number</span>${n1(av.toFixed(1))} × ${pat(.7, .7)} = (${rec}, ${rec})</div>`, { w: 960, b: 2 }) +
      h.at(120, 520, `<div class="small q">rebuilt from one number</div><div style="margin-top:12px">${strip(rec, rec)}</div><div class="mono" style="margin-top:10px">(${rec}, ${rec}) · off by ${Math.max(Math.abs(rec - x), Math.abs(rec - y))}</div>`, { w: 420, b: 2 }) +
      h.at(620, 700, 'PCA picks the recipe in which <b>most amounts are tiny</b>.', { cls: 'take', w: 900, b: 3 });
  },
});

// ---------- 5b · Why the rotation saves bits ----------
TALK.add({
  title: 'Why the rotation saves bits', minutes: 4,
  beats: [
    { },
    { },
    { },
    { },
  ],
  sources: [['Goyal, Theoretical Foundations of Transform Coding, IEEE Signal Processing Magazine (2001)', 'https://doi.org/10.1109/79.952802'], ['Yang, Mandt & Theis, An Introduction to Neural Data Compression, §3 transform coding (2023)', 'https://arxiv.org/abs/2202.06533']],
  html: () =>
    pimg('fig_cells_pix', 'The pair cloud with a square grid of rounding cells on the pixel axes; dots at the cell centres, larger where more pairs land', { e: 3 }) +
    pimg('fig_cells', 'The same cloud with the grid turned onto the average and difference rulers; most pairs fall in one row of cells along the diagonal', { b: 3 }) +
    h.at(PAIR.x + 40, PAIR.y + PAIR.w + 4, '<span class="tiny q">dot area = share of pairs rounded to that cell</span>', { w: 640 }) +
    h.at(960, 140, h.table([
      ['coded one number at a time', 'bits per pair'],
      ['pixel and neighbour', `${(FD.cells.sepPix[0] + FD.cells.sepPix[1]).toFixed(1)}`],
      ['<span class="acc">average</span> + <span class="teal">difference</span>', `<b class="acc">${(FD.cells.sepPca[0] + FD.cells.sepPca[1]).toFixed(1)}</b>`],
      ['<span class="q">floor: each whole cell as one symbol</span>', `<span class="q">${FD.cells.bits.toFixed(2)}</span>`],
    ], { rowB: [1, 3, 3], style: 'width:560px;font-size:30px' }), { b: 1 }) +
    h.ask('Predict', 'Same step, rotated grid.<br>More bits, fewer, or the same?', { x: 960, y: 520, w: 540, b: 2, e: 3 }) +
    '',
});

// ---------- 6 · From 2 pixels to 64 ----------
TALK.add({
  title: 'PCA on 8 × 8 tiles', minutes: 5,
  canvas: true,
  beats: [
    { },
    { },
    { },
  ],
  sources: [['Shlens, A Tutorial on Principal Component Analysis (2014)', 'https://arxiv.org/abs/1404.1100']],
  html: () =>
    h.at(120, 600, '<div class="small q">our tile</div><div>64 numbers = one point<br>in 64 dimensions</div>', { w: 400 }) +
    h.at(560, 90, h.tex(String.raw`\Sigma\,\mathbf v=\lambda\,\mathbf v`, { cls: 'lg' }), { b: 1 }) +
    h.at(860, 70, '<div class="small"><span class="ink">Σ</span>: how the 64 pixels vary together<br><span class="ink">v</span>: a pattern (direction)<br><span class="ink">λ</span>: how far tiles spread along it</div>', { w: 680, b: 1 }) +
    h.at(560, 250, '<img src="img/pca_basis.png" alt="The first 15 PCA patterns of 8 by 8 tiles from the photo: smooth ramps first, then stripes of increasing frequency" style="width:900px">', { b: 2 }) +
    h.at(560, 252 + 527 + 14, '<span class="small q">patterns 1 → 15, by spread · learned from this photo</span>', { w: 900, b: 2 }),
  draw(c) { IMG.drawBlock(c.g, IMG.runBlock(), 120, 230, 44); c.g.strokeStyle = '#ffd54a'; c.g.lineWidth = 3; c.g.strokeRect(120, 230, 352, 352); },
});

// ---------- 7 · How many numbers do you need? ----------
const EN = { x: 160, y: 120, w: 1220, h: 640 };
const energyImg = (f, alt, o = {}) => h.at(EN.x, EN.y, `<img src="img/${f}.png" alt="${alt}" style="width:${EN.w}px;height:${EN.h}px">`, o);
TALK.add({
  title: 'How many numbers does a tile need?', minutes: 3,
  beats: [
    { },
    { },
    { },
    { },
  ],
  sources: [],
  html: () =>
    energyImg('fig_energy_a', 'Chart: detail kept against numbers kept; the pixel curve rises almost linearly', { b: 1, e: 2 }) +
    energyImg('fig_energy_b', 'The same chart with the PCA curve, which rises steeply', { b: 2, e: 3 }) +
    energyImg('fig_energy_c', 'At 10 numbers the pixel curve is at 25 percent and the PCA curve at 88 percent', { b: 3 }) +
    h.ask('Predict', 'Keep 10 of 63 numbers.<br>How much detail survives?', { x: 560, y: 340, w: 480, e: 1 }),
});

TALK.shared = { HID, RIGHT, runPair, pimg, EN, energyImg };
})();
