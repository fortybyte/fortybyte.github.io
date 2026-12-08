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
    { cue: 'The same face crop at three settings. Any difference?' },
    { cue: 'Three lower settings. Name what you see.' },
  ],
  notes: 'Back to the photo from the opening, now with Pillow’s libjpeg encoder so the sizes are reproducible (the build script records them; the browser’s encoder in the opening gives slightly different sizes). Sizes are for the whole 512 × 512 photo; the panels show the face, enlarged three times with no smoothing so individual pixels are visible. Down to 50 the damage is hard to find. At 15, 5 and 2 ask the room to name what they see: squares, ripples near edges, colour smudges. The next four slides take those one at a time and trace each to a step in the pipeline.',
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
    { cue: 'Encode this photo at twenty quality settings. Across: file size in bits per pixel. Up: how close to the original.' },
    { cue: 'The ladder you just saw, as points on the curve.' },
    { cue: 'Every lossy codec makes this one trade. The quality slider just picks a point.' },
  ],
  notes: 'This is rate–distortion, the central object of lossy compression in the NeurIPS tutorial. Rate R: bits per pixel (file size × 8 ÷ 512²). Distortion D: here peak signal-to-noise ratio (PSNR, in decibels, over the RGB pixels; higher means less error), computed by build/make_figures.py from Pillow’s libjpeg at qualities 2 to 95. The curve rises steeply at first and then flattens: going from quality 50 to 95 more than triples the file for 6.2 dB, which is about 4 times less squared error. On the first advance, tie the units together once: the quality-50 file of 27.7 KB is 0.85 bits per pixel. The equation is the objective behind every codec: choose the encoding that minimises bits plus λ times error; λ sets the exchange rate, and JPEG’s quality setting is a crude stand-in for it. Shannon’s rate–distortion theory says that for a given source there is a lowest possible curve that no codec can cross; codecs differ in how close they get. We will compare curves of different codecs at the end.',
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
    { cue: 'A smooth sky-like gradient, enlarged four times.' },
    { cue: 'Saved at quality 10. Where are the edges coming from?' },
    { cue: 'Each tile kept only its average: the k = 1 picture from before.' },
  ],
  notes: 'Cause: quantization. At low quality the divisors are so large that, for a smooth tile, every amount except the top-left one rounds to zero, so each 8 × 8 tile is rebuilt as a flat square of its average brightness. Inside a tile that is fine; at the border between tiles the averages differ by a step, and the eye is extremely sensitive to straight edges in a smooth area. Blocking is worst exactly where the image is smoothest. Point back to the k = 1 panel of the live reconstruction. Modern codecs (H.264, AV1, AVIF) apply a deblocking filter after decoding for this reason.',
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
    { cue: 'One row of pixels crossing a sharp edge: dark, then bright. Rebuild it from only the smoothest cosines. Predict the shape.' },
    { cue: 'Four, ten and thirty-two of 64 cosines. Look next to the edge.' },
    { cue: 'Missing fine cosines leave ripples on both sides of the edge. Now in a real JPEG of text.' },
  ],
  notes: 'Cause: quantization again, but now on a tile with a sharp edge. A sharp step needs many fine cosines; with only the first k of them the rebuilt row overshoots and ripples on both sides of the edge (the Gibbs phenomenon). The curves are computed by build/make_figures.py for this 64-sample row: the overshoot is 15 levels with 4 cosines, 14 with 10 and still 10 with 32; adding cosines makes the ripples narrower but they do not go away. In JPEG the fine cosines are exactly the ones quantization zeroes, so text, line art and sharp outlines get halos of ripples, confined to the 8 × 8 tiles that contain the edge. That is why screenshots and diagrams should be PNG, not JPEG. The letter images are a real JPEG at quality 12, enlarged five times.',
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
    { cue: 'Red letters on blue, enlarged seven times.' },
    { cue: 'A normal JPEG at quality 30. Look at the letter edges.' },
    { cue: 'Same quality, but colour kept at full resolution. Which step caused the smear?' },
    { cue: 'Mostly the colour shrinking, not the DCT.' },
  ],
  notes: 'Cause: chroma subsampling (shrinking the colour), with quantization of the colour channels adding to it. Red-on-blue is the worst case because the two colours have similar brightness, so the edge lives almost entirely in the colour channels, which JPEG keeps at half resolution. The middle panel shows smeared, purplish edges; the right panel uses the same quality but disables subsampling (“4:4:4”), and the edges are much cleaner. This controlled comparison isolates the step responsible. Practical upshot: many encoders let you turn subsampling off for graphics with saturated colour edges.',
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
    { cue: 'Save once.' },
    { cue: 'Open, nudge one pixel, save again. Fifty times.' },
    { cue: 'Two hundred times. Each save shifts the 8 × 8 grid, then rounds again.' },
    { cue: 'Hold. Ask: what does the internet call this? Then reveal. Then say the fix: edit from the original, export once.' },
  ],
  notes: 'Cause: repeated quantization on a shifting grid. Each round opens the JPEG, shifts it by one pixel (as cropping, rotating or re-posting a meme does), and saves again at a random quality between 55 and 85. Rounding an already-rounded number on the same grid changes little, but once the 8 × 8 grid moves, every tile mixes pieces of old tiles and is rounded afresh, so the errors pile up: colour drifts, edges grow halos, texture turns to mush. On the last advance, pause on the 200-save face and ask what the internet calls this before revealing “deep-fried”: the meme culture name for exactly this process (re-saving, re-cropping, often with extra sharpening and saturation). Someone usually says it before the reveal; let them. The fix is to edit from the original and export once.',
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
    { cue: 'The opening photo at quality 5. You can now name every artifact.' },
    {}, {}, {},
  ],
  notes: 'Return to the evidence we opened with: same photo, same browser encoder, quality 5. Ask the room to point at each artifact and say which step caused it before revealing each row. Blocking on the cheek and background: flat tiles from quantization. Ripples around the hair and suit edges: missing fine cosines. Colour smudged across the flag and the badge: shrunken colour. Generation loss is not visible in a single save but is why this image would get worse if someone re-saved it. Close the loop on the opening question: JPEG throws away the numbers your eye is least likely to miss — fine detail and fine colour — after rotating each tile into a recipe where those numbers are small.',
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
