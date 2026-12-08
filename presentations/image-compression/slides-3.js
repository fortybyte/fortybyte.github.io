'use strict';
// Module 4 · The JPEG pipeline
(() => {
const { h, svg: S } = TALK;
const A = IMG.A;

// ---------- 13 · The pipeline ----------
TALK.module('The JPEG pipeline');
const steps = [
  ['split brightness<br>from colour', 'exact'],
  ['shrink the<br>colour', 'loses information'],
  ['8 × 8 tiles<br>→ DCT', 'exact'],
  ['divide<br>and round', 'loses information'],
  ['zigzag +<br>entropy code', 'exact'],
];
TALK.add({
  title: 'The JPEG pipeline', minutes: 3,
  beats: [
    { cue: 'Five steps from pixels to file. We have already met the middle one.' },
    { cue: 'Which steps lose information?' },
    { cue: 'Only two. Every artifact comes from one of them.' },
  ],
  notes: 'Orient the room before the details. Step 3 is the DCT we just built: it is exactly reversible. Ask which steps could lose information before revealing the tags. Only two do: shrinking the colour channels and quantization (divide and round). The decoder runs the same chain backwards; it cannot undo rounding or restore discarded colour resolution. The JPEG standard (ITU-T T.81, 1992) also allows lossless and progressive modes; this is the common “baseline” path that almost every camera and browser uses.',
  sources: [['ITU-T Recommendation T.81 (JPEG), 1992', 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf'], ['Wallace, The JPEG Still Picture Compression Standard (1992)', 'https://doi.org/10.1109/30.125072']],
  html: () => {
    const x = i => 70 + i * 300;
    let s = S.open();
    for (let i = 0; i < 4; i++) s += S.arrow(x(i) + 236, 380, x(i + 1) - 8, 380, 'var(--rule)', 3);
    s += S.text(70, 250, 'pixels', { size: 24 }) + S.text(1530, 250, 'file', { size: 24, anchor: 'end' });
    s += S.close;
    return s + steps.map(([t, tag], i) =>
      h.at(x(i), 300, `<div class="box${tag === 'exact' ? '' : ' lossy'}">${t}</div>`, { w: 236 }) +
      h.at(x(i), 480, `<span class="small ${tag === 'exact' ? 'q' : 'acc'}">${tag === 'exact' ? 'exact' : '✕ loses information'}</span>`, { w: 260, b: 1 })).join('') +
      h.at(70, 640, 'Only two steps throw anything away.<br>The decoder runs the chain backwards, but cannot un-round.', { cls: 'take', w: 1300, b: 2 });
  },
});

// ---------- 14 · Brightness and colour ----------
const W14 = 330, x14 = i => 70 + i * (W14 + 60);
TALK.add({
  title: 'Brightness and colour, separated', minutes: 3,
  beats: [
    { cue: 'The photo as the camera stores it: red, green, blue.' },
    { cue: 'The same photo as one brightness channel and two colour-difference channels.' },
    { cue: 'Where is the detail? Almost all of it is in brightness.' },
  ],
  notes: 'JPEG converts RGB to YCbCr: Y is brightness (a weighted sum of R, G and B, weighted towards green because our eyes are most sensitive to it), Cb is “how blue versus brightness” and Cr is “how red versus brightness”. This is itself a change of recipe, a fixed 3 × 3 rotation-like transform, in the same spirit as the PCA rulers: RGB channels are highly correlated (bright pixels are bright in all three), and Y collects most of that shared signal. Point at Cb and Cr: soft and blurry, with little fine detail. That is the opening for the next step.',
  sources: [['ITU-R BT.601 (luma coefficients used by JFIF)', 'https://www.itu.int/rec/R-REC-BT.601']],
  html: () =>
    h.at(x14(0), 150, `<img src="img/ch_rgb.png" alt="The photo in colour" style="width:${W14}px;height:${W14}px">`) +
    h.at(x14(0), 150 + W14 + 14, '<span class="small q">red, green, blue</span>', { w: W14 }) +
    ['Y', 'Cb', 'Cr'].map((n, i) =>
      h.at(x14(i + 1), 150, `<img src="img/ch_${n}.png" alt="${n} channel of the photo" style="width:${W14}px;height:${W14}px">`, { b: 1 }) +
      h.at(x14(i + 1), 150 + W14 + 14, `<span class="small ${i ? 'q' : 'acc'}">${['Y: brightness', 'Cb: blue difference', 'Cr: red difference'][i]}</span>`, { w: W14, b: 1 })).join('') +
    h.at(70, 620, h.tex(String.raw`Y = 0.299\,R + 0.587\,G + 0.114\,B`, { cls: 'sm' }), { b: 1 }) +
    h.at(860, 620, 'Fine detail lives in brightness.<br>Colour is soft.', { cls: 'take', w: 660, b: 2 }),
});

// ---------- 15 · Shrink the colour ----------
TALK.add({
  title: 'Shrink the colour, keep the brightness', minutes: 3,
  beats: [
    { cue: 'The original, close up.' },
    { cue: 'Keep the red-difference channel at only 64 × 64. This is all the colour detail left.' },
    { cue: 'Rebuild with full brightness and the tiny colour. Spot the difference.' },
  ],
  notes: 'An exaggerated demo so the effect is visible: colour kept at 1/8 resolution in each direction (64 times fewer colour numbers). Standard JPEG is gentler, usually half resolution in each direction (“4:2:0”), which cuts colour data by a factor of four. The middle panel is the actual coarse Cr channel, enlarged. Ask the room to spot differences between the left and right panels; most people need the lips or the flag edge pointed out. Our eyes resolve brightness detail much more finely than colour detail, so this is the cheapest saving in the whole pipeline. Remember the flag edge: when colour is this coarse it bleeds across sharp edges, which we will see as an artifact.',
  sources: [],
  html: () =>
    h.at(70, 140, '<img class="px" src="img/sub_orig.png" alt="Close-up of the face, original" style="width:460px;height:460px">') +
    h.at(70, 614, '<span class="small q">original</span>', { w: 460 }) +
    h.at(570, 140, '<img class="px" src="img/sub_cr64.png" alt="The red-difference channel stored at 64 by 64, enlarged and blocky" style="width:460px;height:460px">', { b: 1 }) +
    h.at(570, 614, '<span class="small q">colour kept: 64 × 64</span>', { w: 460, b: 1 }) +
    h.at(1070, 140, '<img class="px" src="img/sub_64.png" alt="Close-up rebuilt from full brightness and 64 by 64 colour" style="width:460px;height:460px">', { b: 2 }) +
    h.at(1070, 614, '<span class="small acc">full brightness + tiny colour</span>', { w: 460, b: 2 }) +
    h.at(70, 720, '64 × fewer colour numbers, and the face barely changes. JPEG usually keeps half resolution (4 × fewer).', { cls: 'take small', w: 1460, b: 2 }),
});

// ---------- 16 · Divide and round, live ----------
const G16 = { s: 52, y: 230, x: [90, 590, 1090] };
TALK.add({
  title: 'Quantization: divide and round', minutes: 5,
  canvas: true,
  base: { q: 50, tq: 0, rd: 0 },
  beats: [
    { cue: 'Our tile’s 64 DCT amounts, from before.' },
    { cue: 'JPEG’s table: big divisors for fine detail, small for smooth. This is quality 50.', tq: 1 },
    { cue: 'Divide and round. Count what survives. Compare the rebuilt tile.', rd: 1 },
    { cue: 'The quality setting scales the table. Sweep it.', demo: { key: 'q', seq: [50, 95, 8, 50], dur: 6000, round: true } },
  ],
  controls: [{ key: 'q', label: 'JPEG quality', min: 1, max: 100, x: 1090, y: 800, b: 3 }],
  notes: 'This is the only place JPEG throws away brightness information. Each DCT amount is divided by the matching entry of a quantization table and rounded to a whole number. The table is the example luminance table from the JPEG standard (Annex K), scaled by the quality setting the way the widely used IJG library does it. Its entries grow towards the bottom right, so fine detail is divided by large numbers and usually rounds to zero. The decoder multiplies back, so a zero stays a zero: that detail is gone. Point at the rebuilt tile: the edge is still there, a little softer. During the sweep, watch the count of surviving amounts: at quality 95 most survive, at 8 only one or two. Ask: what happens to a tile when only the top-left amount survives? (It becomes flat: blocking.)',
  sources: [['ITU-T T.81 Annex K (example quantization tables)', 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf'], ['Independent JPEG Group libjpeg (quality scaling)', 'https://ijg.org/']],
  html: () =>
    h.at(G16.x[0], 170, '<span class="small q">DCT amounts</span>', { w: 420 }) +
    h.at(G16.x[1], 170, '<span class="small q">÷ table, quality <b class="ink" id="q16"></b></span>', { w: 440, b: 1 }) +
    h.at(G16.x[2], 170, '<span class="small acc">rounded</span>', { w: 420, b: 2 }) +
    h.at(560, 60, h.tex(String.raw`\hat c_{uv}=\operatorname{round}\!\left(\frac{c_{uv}}{Q_{uv}}\right)`, { cls: 'sm' }), { b: 1 }) +
    h.at(G16.x[0], 680, '<span class="small q">original tile</span>', { w: 160, b: 2 }) +
    h.at(G16.x[0] + 220, 680, '<span class="small acc">rebuilt</span>', { w: 160, b: 2 }) +
    h.at(G16.x[1], 700, '<div class="huge" id="nz16"></div><div class="small q">of 64 amounts survive</div>', { w: 440, b: 2 }),
  draw(c) {
    const g = c.g, p = c.p, s = G16.s;
    const co = IMG.dct(IMG.runBlock().map(v => v - 128)), Q = IMG.qtable(p.q);
    const qn = co.map((v, i) => Math.round(v / Q[i]));
    IMG.drawNums(g, co, G16.x[0], G16.y, s, { size: 21, fill: (i, v) => `rgba(255,213,74,${Math.min(.85, Math.abs(v) / 120)})`, color: (i, v) => Math.abs(v) > 60 ? '#111' : '#f2f0e9' });
    if (p.tq > .01) { g.globalAlpha = p.tq; IMG.drawNums(g, Q, G16.x[1], G16.y, s, { size: 21, fill: (i, v) => `rgba(167,185,255,${Math.min(.7, v / 255)})`, color: () => '#f2f0e9' }); g.globalAlpha = 1; }
    if (p.rd > .01) {
      g.globalAlpha = p.rd;
      IMG.drawNums(g, qn, G16.x[2], G16.y, s, { size: 22, fill: (i, v) => v ? 'rgba(255,213,74,.85)' : null, color: (i, v) => v ? '#111' : '#494946' });
      const rec = IMG.idct(qn.map((v, i) => v * Q[i])).map(v => v + 128);
      IMG.drawBlock(g, IMG.runBlock(), G16.x[0], 730, 20); IMG.drawBlock(g, rec, G16.x[0] + 220, 730, 20);
      g.globalAlpha = 1;
      c.q('#nz16').textContent = qn.filter(v => v).length;
    }
    c.q('#q16').textContent = Math.round(p.q);
  },
});

// ---------- 17 · Zigzag and entropy coding ----------
const G17 = { x: 100, y: 150, s: 76 };
TALK.add({
  title: 'Zigzag and entropy coding', minutes: 3,
  canvas: true,
  beats: [
    { cue: 'The rounded amounts at quality 50.' },
    { cue: 'Read them smooth to fine: the zigzag.' },
    { cue: 'The list: a few numbers, then nothing but zeros.' },
    { cue: 'The zeros cost one “end of tile” code. Common symbols get short codes.' },
  ],
  notes: 'The last step is lossless. Reading the 8 × 8 grid in zigzag order puts the low-frequency amounts first, so the non-zero values cluster at the start and the rest is a long run of zeros. JPEG stores (number of zeros, next value) pairs and an end-of-block symbol, then Huffman-codes those symbols so that frequent ones use fewer bits (Huffman, 1952). The first amount, the tile average, is stored as the difference from the previous tile’s average, since neighbouring tiles agree, the same redundancy we found on the scatter plot. Our tile goes from 64 numbers to the handful of symbols on screen.',
  sources: [['Huffman, A Method for the Construction of Minimum-Redundancy Codes (1952)', 'https://doi.org/10.1109/JRPROC.1952.273898']],
  html: () => {
    const co = IMG.dct(IMG.runBlock().map(v => v - 128)), Q = IMG.qtable(50);
    const zz = IMG.ZZ.map(i => Math.round(co[i] / Q[i]));
    let last = zz.length - 1; while (last > 0 && !zz[last]) last--;
    const cxy = i => [G17.x + (i % 8 + .5) * G17.s, G17.y + (Math.floor(i / 8) + .5) * G17.s];
    const path = 'M' + IMG.ZZ.map(i => cxy(i).join(' ')).join('L');
    const toks = zz.slice(0, last + 1).map(v => `<span class="tok${v ? ' nz' : ''}">${String(v).replace('-', '−')}</span>`).join('') + '<span class="tok eob">end of tile</span>';
    return S.open() + S.path(path, 'var(--teal)', 3, { b: 1, op: .35 }) + S.close +
      h.at(G17.x, 100, '<span class="small q">rounded amounts, quality 50</span>', { w: 608 }) +
      h.at(800, 140, `<div class="small q" style="margin-bottom:14px">zigzag order</div><div class="toks">${toks}</div>`, { w: 720, b: 2 }) +
      h.at(800, 560, `The last <b>${63 - last} zeros</b> cost one “end of tile” code.<br>Shorter runs of zeros become counts.`, { cls: 'take', w: 720, b: 3 });
  },
  draw(c) {
    const co = IMG.dct(IMG.runBlock().map(v => v - 128)), Q = IMG.qtable(50);
    IMG.drawNums(c.g, co.map((v, i) => Math.round(v / Q[i])), G17.x, G17.y, G17.s, { size: 26, fill: (i, v) => v ? 'rgba(255,213,74,.85)' : null, color: (i, v) => v ? '#111' : '#494946' });
  },
});

// ---------- 17b · What a symbol costs ----------
const FD = window.FIGDATA, SY = FD.symbols;
TALK.add({
  title: 'What a symbol costs', minutes: 4,
  beats: [
    { cue: 'Every tile becomes symbols like the ones on the last slide. Here is how often each one occurs over the whole photo. Which should get the shortest code?' },
    { cue: 'The commonest. A symbol seen with probability p is worth −log₂ p bits (orange); Huffman’s code lengths (teal) follow it.' },
    { cue: 'The average is the entropy: the floor for any code. Some single bars dip below orange; the floor is for the average.' },
    { cue: 'Pause on the numbers. Huffman, 1952: within four hundredths of a bit of Shannon’s floor.' },
  ],
  notes: 'This is the lossless half of the NeurIPS tutorial in one slide. Frequency chart first: ask which symbol deserves the shortest code before showing any bits. The symbols are JPEG’s own (ITU-T T.81): zeros skipped / size of the next amount, plus end-of-tile and the 16-zeros symbol, counted over every 8 × 8 tile of the photo’s brightness at quality 50 in the standard zigzag order (build/make_figures.py; the sign and exact value of each amount follow as extra raw bits). Then the bits: orange is the information content −log₂ p (a symbol that occurs a quarter of the time is worth 2 bits); teal is the length of the Huffman code built for these counts. Single symbols can get a code shorter than their information (whole bits only), but the average cannot go below the entropy. A fixed-length code for 49 kinds of symbol needs 6 bits each; the entropy, 3.38 bits on average, is the floor; Huffman reaches 3.41. Say the spoken line and hold for two seconds on the numbers: the inference the room should draw is that the lossless step is essentially solved, so the remaining gains must come from what gets rounded away (next: the rate–distortion curve). Arithmetic coding (allowed by the JPEG standard but rarely used, and the coder inside learned codecs) gets even closer by not rounding to whole bits. The tutorial also covers asymmetric numeral systems (ANS) and bits-back coding.',
  sources: [['Shannon, A Mathematical Theory of Communication (1948)', 'https://doi.org/10.1002/j.1538-7305.1948.tb01338.x'], ['Huffman, A Method for the Construction of Minimum-Redundancy Codes (1952)', 'https://doi.org/10.1109/JRPROC.1952.273898'], ['NeurIPS 2022 tutorial: Data Compression with Machine Learning', 'https://neurips.cc/virtual/2022/tutorial/55811'], ['Yang, Mandt & Theis, An Introduction to Neural Data Compression, §2 entropy coding (2023)', 'https://arxiv.org/abs/2202.06533']],
  html: () =>
    h.at(160, 70, `<span class="small q">${SY.n.toLocaleString('en')} symbols from the ${((512 / 8) ** 2).toLocaleString('en')} tiles of the photo, quality 50 · the 12 commonest of ${SY.kinds} kinds</span>`, { w: 1300 }) +
    h.at(160, 120, '<img src="img/fig_symbols_freq.png" alt="Bar chart of how often each symbol occurs: 0/1 most common at 28 percent, then 0/2, end-of-tile, 0/3 and rarer ones" style="width:1220px;height:560px">', { e: 1 }) +
    h.ask('Predict', 'Which symbol should get<br>the shortest code?', { x: 960, y: 200, w: 460, e: 1 }) +
    h.at(160, 120, '<img src="img/fig_symbols.png" alt="Bar chart: for the twelve commonest symbols, information content in bits next to Huffman code length; they nearly match, rising from 2 bits for the commonest symbol to 6 bits" style="width:1220px;height:560px">', { b: 1 }) +
    h.at(160, 720, h.tex(String.raw`H=-\sum_s p_s\log_2 p_s`, { cls: 'sm' }), { b: 2 }) +
    h.at(640, 712, h.table([
      ['bits per symbol (average)', `fixed length, ${SY.kinds} kinds`, 'entropy (floor)', 'Huffman'],
      ['', `${SY.fixed}`, `${SY.H.toFixed(2)}`, `<b class="teal">${SY.huff.toFixed(2)}</b>`],
    ], { style: 'width:880px;font-size:28px' }), { b: 3 }),
});
})();
