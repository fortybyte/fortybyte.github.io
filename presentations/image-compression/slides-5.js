'use strict';
// Module 6 · After JPEG: learned transform coding (the NeurIPS 2022 tutorial's second half)
// Every figure here is a published panel; see build/make_papers.py and the credits slide.
(() => {
const { h } = TALK;

const FD = window.FIGDATA;
const NTC = ['Ballé et al., Nonlinear Transform Coding, IEEE JSTSP (2021)', 'https://arxiv.org/abs/2007.03034'];
const TUT = ['NeurIPS 2022 tutorial: Data Compression with Machine Learning', 'https://neurips.cc/virtual/2022/tutorial/55811'];
const YMT = ['Yang, Mandt & Theis, An Introduction to Neural Data Compression (2023)', 'https://arxiv.org/abs/2202.06533'];
const cred = t => `<span class="tiny dimc">${t}</span>`;
const fig = (src, alt, w, hh) => `<img class="paper" src="img/papers/${src}" alt="${alt}" style="width:${w}px;height:${hh}px">`;

// ---------- 27 · PCA is a linear transform code ----------
TALK.module('After JPEG');
let TRI = null; // 22,000 neighbour triples from the photo, as two differences
function triData() {
  if (TRI) return TRI;
  let seed = 98765;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pts = [];
  while (pts.length < 22000) {
    const y = Math.floor(rnd() * 512), x = 1 + Math.floor(rnd() * 510);
    const m = IMG.Y[y * 512 + x];
    const d1 = IMG.Y[y * 512 + x - 1] - m, d2 = IMG.Y[y * 512 + x + 1] - m;
    if (Math.abs(d1) <= 64 && Math.abs(d2) <= 64) pts.push([d1, d2]);
  }
  return TRI = pts;
}
TALK.add({
  title: 'Straight rulers, curved data', minutes:2,
  canvas: true,
  base: { tr: 0 },
  beats: [
    { },
    { tr: 1 },
    { },
    { },
  ],
  sources: [NTC, TUT],
  credits: [['Ballé et al. 2021, Fig. 1 (left and right panels), shown uncropped', 'CC BY 4.0', NTC[1]]],
  html: () =>
    h.at(80, 160, `<img src="img/fig_cells.png" alt="Our pixel pairs with the rounding grid on the PCA rulers" style="width:440px;height:440px">`, { e: 1 }) +
    h.at(80, 612, '<span class="small q">our pixel pairs, rounded on the PCA rulers</span>', { w: 460, e: 1 }) +
    h.at(80, 640, '<span class="small q">22,000 triples · seed 98765<br>Our pixel is yellow</span>', { w: 480, b: 1 }) +
    h.at(600, 110, fig('ntc_fig1_linear.png', 'A banana-shaped distribution with a straight parallelogram grid of cells; many cells and code points fall off the data', 860, 681), { b: 2 }) +
    h.at(600, 110, fig('ntc_fig1_nonlinear.png', 'The same distribution with a curved grid whose cells follow the banana and whose code points lie on it', 860, 681), { b: 3, cls:"sweep" }) +
    h.at(600, 800, '<span class="small acc">best straight (linear) grid</span>', { w: 500, b: 2, e: 3 }) +
    h.at(600, 800, '<span class="small pink">learned curved (nonlinear) grid</span>', { w: 500, b: 3 }) +
    h.at(80, 736, '<span class="tiny q">Curved test distribution at right<br>Ballé et al. · Fig. 1</span>', { w: 480, b: 2 }) +
    h.at(600, 60, '<span class="small q">colour: how likely a point is · pink dots: the values the decoder can output</span>', { w: 900, b: 2 }),
  draw(c) {
    const p = c.p; if (!p.tr || p.tr < .01) return;
    const g = c.g, T = { x: 80, y: 160, w: 440 };
    const sx = v => T.x + (v + 64) / 128 * T.w, sy = v => T.y + T.w - (v + 64) / 128 * T.w;
    g.globalAlpha = Math.max(0,(p.tr-.35)/.65);
    g.strokeStyle = '#494946'; g.lineWidth = 1.5;
    g.strokeRect(T.x, T.y, T.w, T.w);
    g.beginPath(); g.moveTo(sx(0), T.y); g.lineTo(sx(0), T.y + T.w); g.moveTo(T.x, sy(0)); g.lineTo(T.x + T.w, sy(0)); g.stroke();
    g.fillStyle = 'rgba(242,240,233,.28)';
    for (const [a, b] of triData()) g.fillRect(sx(a) - .9, sy(b) - .9, 1.8, 1.8);
    const blk = IMG.runBlock(), HID = TALK.shared.HID;
    g.fillStyle = '#ffd54a'; g.strokeStyle = '#111'; g.lineWidth = 2;
    g.beginPath(); g.arc(sx(blk[HID - 1] - blk[HID]), sy(blk[HID + 1] - blk[HID]), 6, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#bdbbb5'; g.font = '20px "Fira Sans", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText('left − mid', T.x + T.w / 2, T.y + T.w + 32);
    g.save(); g.translate(T.x - 20, T.y + T.w / 2); g.rotate(-Math.PI / 2); g.fillText('right − mid', 0, 0); g.restore();
    g.fillText('±64 brightness levels', T.x + T.w / 2, T.y - 14);
    g.globalAlpha = 1;
  },
});

contextExperiment();
// ---------- 28 · Learning the transform ----------
const cols = [
  ['8 × 8 DCT', 'neural network <i>g</i><sub>a</sub>'],
  ['divide<br>and round', 'round'],
  ['Huffman code', 'arithmetic code,<br>learned <i>p</i>'],
  ['inverse<br>DCT', 'neural network <i>g</i><sub>s</sub>'],
];
const cx = i => 110 + i * 360;
TALK.add({
  title: 'Learning the transform', minutes:3,
  beats: [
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
    h.at(900, 660, '<span class="small q">in training only: adding noise preserves the input gradient</span>', { w: 620, b: 3 }) +
    h.at(110, 760, 'JPEG AI · ISO/IEC 6048-1 (2025)', { cls: 'take small', w: 1400, b:3 }),
});

// ---------- 29 · Does it beat JPEG? ----------
TALK.add({
  title: 'Does a learned codec beat JPEG?', minutes:2,
  beats: [
    { },
    { },
  ],
  sources: [NTC],
  credits: [['Ballé et al. 2021, Fig. 11, left panel (PSNR on Kodak); right panel omitted', 'CC BY 4.0', NTC[1]]],
  html: () =>
    h.at(110, 90, fig('ntc_fig11_kodak_psnr.png', 'Chart of PSNR against bits per pixel on the Kodak photos: JPEG dotted lowest; BPG black; four learned models in colour, the best highest', 1020, 680)) +
    h.at(1180, 110, '<span class="small q">Kodak · 24 photos</span>', { w: 360 }) +
    h.at(449,400,'<div style="width:5px;height:215px;background:#713d80"></div>',{b:1,cls:'marker'})+
    h.at(1180, 260, '<div class="small q">at 0.5 bits per pixel</div><div class="big">≈ 5 dB</div><div class="small acc">higher PSNR than JPEG</div>', { w: 360, b: 1 }) +
    h.at(1180, 470, '<span class="small">JPEG reaches the same PSNR at about <b class="acc">1.2</b> bits per pixel.</span>', { w: 360, b: 1 }) +
    '',
});

// ---------- 30 · Same bits, different damage ----------
TALK.add({
  title: 'Same bits, different damage', minutes:1,
  beats: [
    { },
    { },
  ],
  sources: [NTC],
  credits: [['Ballé et al. 2021, Fig. 14, shown uncropped (kodim15 from the Kodak set)', 'CC BY 4.0', NTC[1]]],
  html: () =>
    h.at(100, 80, fig('ntc_fig14_kodim15.png', 'The same photo of a child compressed two ways at about 0.07 bits per pixel; left blurrier with smeared sweater, right with knit texture and a sharper eye; zoomed crops below', 1400, 704)) +
    h.at(100, 800, '<span class="small q">BPG · 0.0738 bits per pixel</span>', { w: 700, b: 1 }) +
    h.at(800, 800, '<span class="small pink">learned · 0.0713 bits per pixel</span>', { w: 700, align: 'right', b: 1 }),
});

// ---------- 31 · Low error is not the same as looking real ----------
const HF = [['orig', 'original', 'ink', ''], ['bpg1x', 'BPG · 0.224 bpp', 'q', '28.3 dB'], ['bpg2x', 'BPG · 0.446 bpp', 'q', '31.2 dB'], ['hific', 'HiFiC (learned) · 0.198 bpp', 'pink', '27.3 dB']];
const HIFIC = 'https://arxiv.org/abs/2006.09965';
TALK.add({
  title: 'Low error is not the same as looking real', minutes:2,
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
      h.at(90 + i * 365, 331, `<span class="small q">${'ABCD'[i]}</span>`, { w: 345, e: 1 }) +
      h.at(90 + i * 365, 331, `<span class="small ${cls}">${lab}</span>`, { w: 345, b: 1 }) +
      (db ? h.at(90 + i * 365, 381, `<span class="small ${i === 3 ? 'pink' : 'q'}">${db} vs original</span>`, { w: 345, b: 2 }) : '')).join('') +
    h.at(90, 423, cred('a portrait from Mentzer et al. 2020 · PSNR measured on these crops'), { w: 900 }) +
    h.at(90, 470, '<img class="px" src="img/papers/hific_fig1_orig_zoom.png" alt="The same patch of the original hair enlarged four times" style="width:420px;height:284px">', { b: 2, e: 3 }) +
    h.at(540, 470, '<img class="px" src="img/papers/hific_fig1_hific_zoom.png" alt="The same patch of the HiFiC hair enlarged four times; strands are sharp but placed differently" style="width:420px;height:284px">', { b: 2, e: 3 }) +
    h.at(90, 764, '<span class="small ink">original, same patch, 4×</span>', { w: 420, b: 2, e: 3 }) +
    h.at(540, 764, '<span class="small pink">HiFiC, same patch, 4×</span>', { w: 420, b: 2, e: 3 }) +
    h.at(1010, 520, 'Compare the <b>position</b> of each strand.', { cls: 'take', w: 520, b: 2, e: 3 }) +
    h.at(90, 465, `<img class="paper" src="img/papers/bm2018_fig1.png" alt="Perception against distortion: an impossible region bounded by a curve; algorithms can trade distortion for perceptual quality but not cross the curve" style="width:500px;height:330px;padding:10px 14px;background:#fff;box-sizing:content-box">`, { b: 3 }) +
    h.at(90, 826, cred('lower on the vertical axis = more realistic'), { w: 700, b: 3 }) +
    h.at(800, 520, 'Plausible texture can hide a <b>reconstruction error</b>.', { cls: 'take', w: 720, b: 3 }),
});

// ---------- 32 · Every codec throws something away ----------
TALK.add({
  title:'Which detail can we trust?',minutes:2,canvas:true,
  base:{mix:0,err:0},
  beats:[
    {},
    {mix:1,dur:1020},
    {err:1,dur:952},
  ],
  sources:[TUT,YMT],
  html:()=>h.at(870,206,'<div class="axis">Original · 8 × 8</div><div class="metric">64 pixels</div>',{e:1})+
    h.at(870,206,'<div class="axis">Reconstructed luma · quality 50</div><div class="metric acc" id="kept"></div><div class="axis">nonzero coefficients</div>',{b:1})+
    h.at(870,448,'<div class="axis">Largest absolute error</div><div class="metric red" id="worst"></div><div class="axis">brightness levels</div>',{b:2})+
    h.at(870,734,'<span class="trace">Keep the original for measurements.</span>',{b:2,w:670}),
  draw({g,p,q}){
    const tile=IMG.runBlock(),Q=IMG.qtable(50),v=IMG.dct(tile.map(x=>x-128)).map((x,i)=>Math.round(x/Q[i]));
    const back=IMG.idct(v.map((x,i)=>x*Q[i])).map(x=>Math.max(0,Math.min(255,Math.round(x+128))));
    const delta=back.map((x,i)=>Math.abs(x-Math.round(tile[i]))),peak=Math.max(...delta);
    IMG.drawBlock(g,tile.map((x,i)=>x+(back[i]-x)*p.mix),84,82,92);
    g.globalAlpha=p.err;
    IMG.drawNums(g,delta,84,82,92,{size:30,fill:(i,d)=>d===peak?'#ff8f87':'rgba(17,17,17,.8)',color:(i,d)=>d===peak?'#111':'#f2f0e9'});
    q('#kept').textContent=v.filter(x=>x).length+' / 64';
    q('#worst').textContent=peak;
  }
});
})();
