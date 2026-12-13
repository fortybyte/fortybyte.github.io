'use strict';
// Module 5 · When it breaks
(() => {
const { h, svg: S } = TALK;
const A = IMG.A;
const REDUCIBLE = ['Reducible, “The Unreasonable Effectiveness of JPEG: A Signal Processing Approach” (video, 2022)', 'https://www.youtube.com/watch?v=0me3guauqOU'];

// ---------- 18 · The quality ladder ----------
TALK.module('When it breaks');
const lad = [['original', 'q_orig', null], ['quality 95', 'q95', 95], ['quality 50', 'q50', 50], ['quality 15', 'q15', 15], ['quality 5', 'q5', 5], ['quality 2', 'q2', 2]];
TALK.add({
  title: 'The quality ladder', minutes: 2,
  beats: [
    { },
    { },
  ],
  sources: [['Pillow (libjpeg) used to encode the ladder', 'https://python-pillow.org/']],
  html: () => lad.map(([t, f, q], i) => {
    const x = 120 + (i % 3) * 340, y = 90 + Math.floor(i / 3) * 400;
    const size = q ? `${IMG.kb(A.ladder[q])} · ${(A.rawBytes / A.ladder[q]).toFixed(0)}× smaller` : '786 KB raw';
    return h.at(x, y, `<img class="px" src="img/${f}.png" alt="Face crop, ${t}" style="width:310px;height:310px"><div class="small ${q && q < 20 ? 'acc' : 'ink'}" style="margin-top:10px">${t}</div><div class="tiny q">${size}</div>`, { w: 320, b: i < 3 ? 0 : 1 });
  }).join('') + h.at(1180, 520, 'Below about 15, the tiles start to show.', { cls: 'take', w: 360, b: 1 }),
});

// ---------- 18b · Rate–distortion ----------
const FD = window.FIGDATA;
const rdAt = q => FD.rd.find(r => r[0] === q);
TALK.add({
  title: 'Every quality setting is a point on one curve', minutes: 3,
  beats: [
    { },
    { },
    { },
  ],
  sources: [['Shannon, Coding Theorems for a Discrete Source with a Fidelity Criterion (1959)', 'https://doi.org/10.1109/9780470544242.ch21'], ['Yang, Mandt & Theis, An Introduction to Neural Data Compression, §3 rate–distortion theory (2023)', 'https://arxiv.org/abs/2202.06533']],
  html: () =>
    h.at(110, 110, '<img src="img/fig_rd_a.png" alt="Curve of PSNR against bits per pixel for JPEG on this photo, rising steeply then flattening" style="width:780px;height:600px">', { e: 1 }) +
    h.at(110, 110, '<img src="img/fig_rd_b.png" alt="The same curve with qualities 5, 15, 50 and 95 labelled" style="width:780px;height:600px">', { b: 1 }) +
    h.at(980, 150, `<div class="small q">for example, quality 50</div><div class="big">${IMG.kb(A.ladder[50])} = ${rdAt(50)[1].toFixed(2)} bits per pixel</div><div class="small q">${rdAt(50)[2].toFixed(1)} dB</div>`, { w: 560, e: 1 }) +
    h.at(980, 150, `<div class="small q">quality 50 → 95</div><div class="big">${(rdAt(95)[1] / rdAt(50)[1]).toFixed(1)} × the bits</div><div class="small acc">for ${(rdAt(95)[2] - rdAt(50)[2]).toFixed(1)} dB: about ${Math.pow(10, (rdAt(95)[2] - rdAt(50)[2]) / 10).toFixed(0)} × less squared error</div>`, { w: 560, b: 1 }) +
    h.at(980, 420, h.tex(String.raw`\min\;\; \underbrace{R}_{\text{bits}} \;+\; \lambda\,\underbrace{D}_{\text{error}}`, { cls: 'sm' }), { b: 2 }) +
    h.at(980, 560, '<span class="small q">large λ: error is expensive → bigger file, less error<br>small λ: bits are expensive → smaller file, more error</span>', { w: 600, b: 2 }) +
    h.at(980, 690, 'The slider picks a point.<br>A better codec moves the whole curve.', { cls: 'take', w: 560, b: 2 }),
});

// ---------- 19 · Blocking ----------
TALK.add({
  title: 'Artifact 1: blocking', minutes: 3,
  beats: [
    { },
    { },
    { },
  ],
  sources: [REDUCIBLE],
  html: () =>
    h.at(70, 150, '<img class="px" src="img/block_orig.png" alt="A smooth blue gradient" style="width:700px;height:420px">') +
    h.at(70, 590, '<span class="small q">original gradient</span>', { w: 700 }) +
    h.at(830, 150, '<img class="px" src="img/block_q10.png" alt="The same gradient saved at quality 10, broken into flat 8 by 8 squares" style="width:700px;height:420px">', { b: 1 }) +
    h.at(830, 590, '<span class="small acc">JPEG quality 10</span>', { w: 700, b: 1 }) +
    h.at(70, 680, 'Only the average survives the rounding,<br>so each tile becomes a flat square. <span class="q">Cause: divide and round.</span>', { cls: 'take', w: 1400, b: 2 }),
});

// ---------- 20 · Ringing ----------
TALK.add({
  title: 'Artifact 2: ringing near edges', minutes: 4,
  beats: [
    { },
    { },
    { },
  ],
  sources: [REDUCIBLE],
  html: () =>
    h.at(160, 70, '<img src="img/fig_gibbs_a.png" alt="A step from 50 to 200 halfway along a row of 64 pixels" style="width:1280px;height:400px">', { e: 1 }) +
    h.ask('Predict', 'Rebuild the step from a few smooth cosines.<br>What happens right next to the edge?', { x: 900, y: 500, w: 600, e: 1 }) +
    h.at(160, 70, '<img src="img/fig_gibbs_b.png" alt="The step rebuilt from 4, 10 and 32 cosines; each overshoots and ripples beside the edge" style="width:1280px;height:400px">', { b: 1 }) +
    h.at(900, 500, `<span class="small">overshoot beside the edge:<br><b class="blue">${FD.gibbs['4']}</b> · <b class="acc">${FD.gibbs['10']}</b> · <b class="teal">${FD.gibbs['32']}</b> levels with 4 · 10 · 32 cosines</span>`, { w: 620, b: 1, e: 2 }) +
    h.at(160, 485, '<img class="px" src="img/ring_orig.png" alt="The letters JP in sharp black" style="width:400px;height:353px">', { b: 2 }) +
    h.at(160, 845, '<span class="small q">original text, enlarged 5×</span>', { w: 620, b: 2 }) +
    h.at(640, 485, '<img class="px" src="img/ring_q12.png" alt="The same letters saved at quality 12, with ripples and speckles around them" style="width:400px;height:353px">', { b: 2 }) +
    h.at(640, 845, '<span class="small acc">JPEG quality 12: ripples around the letters</span>', { w: 700, b: 2 }),
});

// ---------- 21 · Colour bleeding ----------
const bl = [['original', 'bleed_orig', 'q'], ['JPEG quality 30, colour halved (usual)', 'bleed_q30', 'acc'], ['JPEG quality 30, full-resolution colour', 'bleed_q30_444', 'teal']];
TALK.add({
  title: 'Artifact 3: colour bleeding', minutes: 3,
  beats: [
    { },
    { },
    { },
    { },
  ],
  sources: [],
  html: () => bl.map(([t, f, cls], i) =>
    h.at(70 + i * 500, 170, `<img class="px" src="img/${f}.png" alt="Red text on blue, ${t}" style="width:460px;height:322px"><div class="small ${cls}" style="margin-top:12px">${t}</div>`, { w: 470, b: i })).join('') +
    h.at(70, 640, 'Cause: shrink the colour <span class="q">(plus rounding)</span>.', { cls: 'take', w: 1400, b: 3 }),
});

// ---------- 22 · Generation loss ----------
const gens = [['saved once', 1], ['saved 50 times', 50], ['saved 200 times', 200]];
TALK.add({
  title: 'Artifact 4: generation loss', minutes: 3,
  beats: [
    { },
    { },
    { },
    { },
  ],
  sources: [],
  html: () => gens.map(([t, n], i) =>
    h.at(70 + i * 500, 150, `<img class="px" src="img/gen${n}.png" alt="Face crop ${t}" style="width:460px;height:460px"><div class="small ${i ? 'acc' : 'ink'}" style="margin-top:12px">${t}</div>`, { w: 470, b: i })).join('') +
    h.at(70, 680, 'Cause: each save shifts the 8 × 8 grid,<br>then divides and rounds again.', { cls: 'take', w: 1460, b: 2 }) +
    h.at(70, 790, 'The internet has a name for it: <b>deep-fried</b>. <span class="q small">Every repost is one more save.</span>', { cls: 'take', w: 1460, b: 3 }),
});

// ---------- 23 · Back to the opening ----------
const F = { x: 90, y: 90, s: 720 };
TALK.add({
  title: 'Back to the opening photo', minutes: 3,
  canvas: true,
  base: { q: 5 },
  beats: [
    { },
    {}, {}, {},
  ],
  sources: [],
  html: () => h.at(870, 110, h.table([
    ['you see', 'because', 'step'],
    ['flat squares', 'only the tile average survived', 'divide and round'],
    ['ripples at edges', 'fine cosines rounded to zero', 'divide and round'],
    ['colour smudges', 'colour stored at low resolution', 'shrink the colour'],
    ['worse with each save', 'rounding again on a moved grid', 'divide and round, repeated'],
  ], { rowB: [0, 1, 2, 3], quiet: [2], style: 'width:660px;font-size:26px' })) +
    h.at(1130, 600, '<span class="small q">enlarged 2×,<br>no smoothing</span>', { w: 300 }),
  draw(c) {
    const g = c.g, im = IMG.jpegImg(c.p.q).img, k = F.s / 512, cx = 200, cy = 70, cw = 120;
    g.imageSmoothingEnabled = true; g.drawImage(im, F.x, F.y, F.s, F.s);
    g.strokeStyle = '#ffd54a'; g.lineWidth = 2; g.strokeRect(F.x + cx * k, F.y + cy * k, cw * k, cw * k);
    g.imageSmoothingEnabled = false; g.drawImage(im, cx, cy, cw, cw, 870, 600, 240, 240);
    g.strokeRect(870, 600, 240, 240);
  },
});

})();
