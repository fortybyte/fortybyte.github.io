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
  title: 'The JPEG pipeline', minutes:1,
  beats: [
    { },
    { },
  ],
  sources: [['ITU-T Recommendation T.81 (JPEG), 1992', 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf'], ['Wallace, The JPEG Still Picture Compression Standard (1992)', 'https://doi.org/10.1109/30.125072']],
  html: () => {
    const x = i => 70 + i * 300;
    let s = S.open();
    for (let i = 0; i < 4; i++) s += S.arrow(x(i) + 236, 380, x(i + 1) - 8, 380, 'var(--rule)', 3);
    s += S.text(70, 250, 'pixels', { size: 24 }) + S.text(1530, 250, 'file', { size: 24, anchor: 'end' });
    s += S.close;
    return s + steps.map(([t, tag], i) =>
      h.at(x(i), 300, `<div class="box">${t}</div>`, { w: 236 }) +
      h.at(x(i), 480, `<span class="small ${tag === 'exact' ? 'q' : 'red'}">${tag === 'exact' ? 'reversible' : 'loses information'}</span>`, { w: 260, b: 1 })).join('') +
      h.at(70, 640, 'Rounding sends many values to the same code.', { cls: 'take', w: 1300, b:1 });
  },
});

// ---------- 14 · Brightness and colour ----------
const W14 = 330, x14 = i => 70 + i * (W14 + 60);
TALK.add({
  title: 'Brightness and colour, separated', minutes:1,
  beats: [
    { },
    { },
  ],
  sources: [['ITU-R BT.601 (luma coefficients used by JFIF)', 'https://www.itu.int/rec/R-REC-BT.601']],
  html: () =>
    h.at(x14(0), 150, `<img src="img/ch_rgb.png" alt="The photo in colour" style="width:${W14}px;height:${W14}px">`) +
    h.at(x14(0), 150 + W14 + 14, '<span class="small q">red, green, blue</span>', { w: W14 }) +
    ['Y', 'Cb', 'Cr'].map((n, i) =>
      h.at(x14(i + 1), 150, `<img src="img/ch_${n}.png" alt="${n} channel of the photo" style="width:${W14}px;height:${W14}px">`, { b: 1 }) +
      h.at(x14(i + 1), 150 + W14 + 14, `<span class="small ${i ? 'q' : 'red'}">${['Y: brightness', 'Cb: blue difference', 'Cr: red difference'][i]}</span>`, { w: W14, b: 1 })).join('') +
    h.at(70, 620, h.tex(String.raw`Y = 0.299\,R + 0.587\,G + 0.114\,B`, { cls: 'sm' }), { b: 1 }) +
    h.at(860, 620, 'The hairline is clearest in Y.', { cls: 'take', w: 660, b:1 }),
});

// ---------- 15 · Shrink the colour ----------
TALK.add({
  title: 'Shrink the colour, keep the brightness', minutes:1,
  beats: [
    { },
    { },
    { },
  ],
  sources: [],
  html: () =>
    h.at(70, 140, '<img class="px" src="img/sub_orig.png" alt="Close-up of the face, original" style="width:460px;height:460px">') +
    h.at(70, 614, '<span class="small q">original</span>', { w: 460 }) +
    h.at(570, 140, '<img class="px" src="img/sub_cr64.png" alt="The red-difference channel stored at 64 by 64, enlarged and blocky" style="width:460px;height:460px">', { b: 1 }) +
    h.at(570, 614, '<span class="small q">colour kept: 64 × 64</span>', { w: 460, b: 1 }) +
    h.at(1070, 140, '<img class="px" src="img/sub_64.png" alt="Close-up rebuilt from full brightness and 64 by 64 colour" style="width:460px;height:460px">', { b: 2, cls:"sweep" }) +
    h.at(1070, 614, '<span class="small acc">full brightness + tiny colour</span>', { w: 460, b: 2 }) +
    h.at(70, 720, 'Each colour channel here keeps 1/64 of its samples. Common 4:2:0 JPEG keeps 1/4.', { cls: 'take small', w: 1460, b: 2 }),
});

// ---------- 15b · Which error can you see? ----------
const CS = { x0: 160, y0: 40, n: 256 }; // the face crop the keep-k slide used
let csY = null, csP77 = null;
const csCache = new Map();
function csInit() {
  if (csY) return;
  csY = new Float32Array(CS.n * CS.n);
  for (let y = 0; y < CS.n; y++) for (let x = 0; x < CS.n; x++) csY[y * CS.n + x] = IMG.Y[(CS.y0 + y) * 512 + CS.x0 + x];
  const unit = new Float64Array(64); unit[63] = 1;
  csP77 = IMG.idct(unit); // the finest DCT pattern, unit energy
}
function csPanel(fine, amp) {
  const a = Math.round(amp), key = (fine ? 'f' : 's') + a;
  if (csCache.has(key)) return csCache.get(key);
  csInit();
  const cv = document.createElement('canvas'); cv.width = cv.height = CS.n;
  const g = cv.getContext('2d'), id = g.createImageData(CS.n, CS.n);
  for (let y = 0; y < CS.n; y++) for (let x = 0; x < CS.n; x++) {
    const s = (((y >> 3) * 2654435761 ^ (x >> 3) * 40503) >>> 0) & 1 ? 1 : -1; // alternating sign across tiles
    const e = fine ? csP77[(y & 7) * 8 + (x & 7)] : 1 / 8;
    const v = Math.max(0, Math.min(255, Math.round(csY[y * CS.n + x] + s * a * e)));
    const i = 4 * (y * CS.n + x);
    id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255;
  }
  g.putImageData(id, 0, 0); csCache.set(key, cv); return cv;
}
TALK.add({
  title: 'Which error can you see?', minutes:1,
  canvas: true,
  base: { a: 0 },
  beats: [
    { },
    { demo: { key: 'a', seq: [0, 64, 32], dur:3024, round: true } },
  ],
  controls: [{ key: 'a', label: 'Coefficient change', min: 0, max: 64, x: 120, y: 795, b: 1 }],
  sources: [['Wallace, The JPEG Still Picture Compression Standard (1992)', 'https://doi.org/10.1109/30.125072'], ['ITU-T T.81 Annex K (example quantization tables)', 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf']],
  html: () =>
    h.at(120, 80, '<span class="small acc">error in each tile’s smoothest pattern</span>', { w: 640, b: 1 }) +
    h.at(840, 80, '<span class="small teal">the same energy in its finest pattern</span>', { w: 640, b: 1 }) +

    h.at(820, 795, '<span id="rms"></span>', { cls: 'take small', w: 660, b:1 }),
  draw(c) {
    const g = c.g, a = Math.max(0, Math.min(64, c.p.a));
    g.imageSmoothingEnabled = false;
    c.q("#rms").textContent="Both images · "+(Math.round(a)/8).toFixed(2)+" RMS levels before clipping";
    g.drawImage(csPanel(false, a), 120, 130, 640, 640);
    g.drawImage(csPanel(true, a), 840, 130, 640, 640);
  },
});

// ---------- 16 · Divide and round, live ----------
const G16 = { s: 52, y: 230, x: [90, 590, 1090] };
TALK.add({
  title: 'From quantization to the zigzag scan', minutes:4,
  canvas: true,
  base: { q: 50, tq: 0, rd: 0, fk: 0, move:0, scan:0, stream:0 },
  beats: [
    { },
    { tq: 1 },
    { rd: 1 },
    { fk: 1 },
    { demo: { key: 'q', seq: [50, 100, 1, 50], dur:3240, round: true } },
    {q:50,fk:0,move:1,dur:1394},
    {scan:1,dur:2312},
    {stream:1,dur:1224},
    {},
  ],
  controls: [{ key: 'q', label: 'JPEG quality', min: 1, max: 100, x: 880, y: 795, b: 4, e:5 }],
  sources: [['ITU-T T.81 Annex K (example quantization tables)', 'https://www.w3.org/Graphics/JPEG/itu-t81.pdf'], ['Independent JPEG Group libjpeg (quality scaling)', 'https://ijg.org/']],
  html: () =>
    h.at(G16.x[0], 170, '<span class="small q">DCT amounts</span>', { w: 420, e:5 }) +
    h.at(G16.x[1], 170, '<span class="small q">÷ table, quality <b class="ink" id="q16"></b></span>', { w: 440, b: 1, e:5 }) +
    h.at(G16.x[2], 170, '<span class="small acc">rounded</span>', { w: 420, b: 2, e:5 }) +
    h.at(560, 60, h.tex(String.raw`\hat c_{uv}=\operatorname{round}\!\left(\frac{c_{uv}}{Q_{uv}}\right)`, { cls: 'sm' }), { b: 1, e:5 }) +
    h.at(G16.x[0], 664, '<span class="small q">original tile</span>', { w: 160, b: 2, e:5 }) +
    h.at(G16.x[0] + 220, 664, '<span class="small acc">rebuilt</span>', { w: 160, b: 2, e:5 }) +
    h.at(G16.x[1], 672, '<div class="huge" id="nz16"></div><div class="small q">of 64 amounts survive</div>', { w: 440, b: 2, e:5 }) +
    h.at(G16.x[2], 660, '<span class="tiny teal">outline: the first-k zigzag cells, k = survivors</span>', { w: 440, b: 3, e:5 }) +

    h.at(100,96,'<span class="axis">Rounded coefficients · quality 50</span>',{b:5})+
    h.at(810,175,'<span class="axis">Zigzag order</span>',{b:6})+
    h.at(810,490,'<div class="axis"><span id="inside"></span> internal zeros encoded as runs</div>',{b:8})+
    h.at(810,564,'<div class="metric acc" id="tail"></div><div class="trace">trailing zeros</div><div class="axis teal">One end-of-block symbol</div>',{b:8}),
  draw(c) {
    const g = c.g, p = c.p, s = G16.s;
    const co = IMG.dct(IMG.runBlock().map(v => v - 128)), Q = IMG.qtable(p.q);
    const qn = co.map((v, i) => Math.round(v / Q[i]));
    const out=Math.max(0,1-p.move*5);g.globalAlpha=out;
    IMG.drawNums(g, co, G16.x[0], G16.y, s, { size: 21, fill: (i, v) => `rgba(255,213,74,${Math.min(.85, Math.abs(v) / 120)})`, color: (i, v) => Math.abs(v) > 60 ? '#111' : '#f2f0e9' });
    if (p.tq > .01) { g.globalAlpha = p.tq*out; IMG.drawNums(g, Q, G16.x[1], G16.y, s, { size: 21, fill: (i, v) => `rgba(167,185,255,${Math.min(.7, v / 255)})`, color: () => '#f2f0e9' }); g.globalAlpha = 1; }
    if (p.rd > .01) {
      g.globalAlpha = p.rd;
      const m=Math.max(0,(p.move-.2)/.8), x=1090-990*m,y=230-80*m,d=s+24*m;
      IMG.drawNums(g, qn, x,y,d, { size: 22+4*m, fill: (i, v) => v ? 'rgba(255,213,74,.85)' : null, color: (i, v) => v ? '#111' : '#494946' });
      const zz=IMG.ZZ.map(i=>qn[i]),last=zz.findLastIndex(v=>v!==0);
      c.q('#tail').textContent=63-last;
      c.q('#inside').textContent=zz.slice(1,last+1).filter(x=>!x).length;
      if(p.scan>0){
        g.strokeStyle='#86d8ca';g.lineWidth=4;g.globalAlpha=.45;
        g.beginPath();
        const point=i=>[x+(i%8+.5)*d,y+((i>>3)+.5)*d];
        const stop=63*p.scan;
        for(let j=0;j<=stop;j++)g.lineTo(...point(IMG.ZZ[j]));
        const a=point(IMG.ZZ[Math.floor(stop)]),b=point(IMG.ZZ[Math.ceil(stop)]);
        const end=a.map((v,i)=>v+(b[i]-v)*(stop%1));
        g.lineTo(...end);g.stroke();g.globalAlpha=1;g.fillStyle='#86d8ca';
        g.beginPath();g.arc(...end,7,0,Math.PI*2);g.fill();
        g.font='30px "Fira Sans"';g.textAlign='center';g.textBaseline='middle';
        for(let j=0;j<=last;j++){
          const u=Math.min(1,Math.max(0,(p.stream*(last+4)-j)/4));
          const [sx,sy]=point(IMG.ZZ[j]),tx=844+86*(j%8),ty=265+84*Math.floor(j/8);
          const xx=sx+(tx-sx)*u,yy=sy+(ty-sy)*u;
          g.globalAlpha=u;g.fillStyle=zz[j]?'#ffd54a':'#323230';g.fillRect(xx-35,yy-33,70,66);
          g.fillStyle=zz[j]?'#111':'#bdbbb5';g.fillText(zz[j],xx,yy);
        }
      }
      g.globalAlpha=p.rd*out;
      const rec = IMG.idct(qn.map((v, i) => v * Q[i])).map(v => v + 128);
      IMG.drawBlock(g, IMG.runBlock(), G16.x[0], 708, 16); IMG.drawBlock(g, rec, G16.x[0] + 220, 708, 16);
      g.globalAlpha = 1;
      c.q('#nz16').textContent = qn.filter(v => v).length;
    }
    if (p.fk > .01) {
      g.globalAlpha = p.fk*out;
      g.strokeStyle = '#86d8ca'; g.lineWidth = 2.5;
      for (const zi of IMG.ZZ.slice(0, qn.filter(v => v).length))
        g.strokeRect(G16.x[2] + (zi % 8) * s + 2.5, G16.y + Math.floor(zi / 8) * s + 2.5, s - 5, s - 5);
      g.globalAlpha = 1;
    }
    c.q('#q16').textContent = Math.round(p.q);
  },
});

CodingLab.stream();
// ---------- 17b · What a symbol costs ----------
const FD = window.FIGDATA, SY = FD.symbols;
TALK.add({
  title: 'What a symbol costs', minutes:2,
  beats: [
    { },
    { },
    { },
  ],
  sources: [['Shannon, A Mathematical Theory of Communication (1948)', 'https://doi.org/10.1002/j.1538-7305.1948.tb01338.x'], ['Huffman, A Method for the Construction of Minimum-Redundancy Codes (1952)', 'https://doi.org/10.1109/JRPROC.1952.273898'], ['NeurIPS 2022 tutorial: Data Compression with Machine Learning', 'https://neurips.cc/virtual/2022/tutorial/55811'], ['Yang, Mandt & Theis, An Introduction to Neural Data Compression, §2 entropy coding (2023)', 'https://arxiv.org/abs/2202.06533']],
  html: () =>
    h.at(160, 70, `<span class="small q">${SY.n.toLocaleString('en')} symbols from the ${((512 / 8) ** 2).toLocaleString('en')} tiles of the photo, quality 50 · the 12 commonest of ${SY.kinds} kinds</span>`, { w: 1300 }) +
    h.at(160, 120, '<img src="img/fig_symbols_freq.png" alt="Bar chart of how often each symbol occurs: 0/1 most common at 28 percent, then 0/2, end-of-tile, 0/3 and rarer ones" style="width:1220px;height:560px">', { e: 1 }) +

    h.at(160, 120, '<img src="img/fig_symbols.png" alt="Bar chart: for the twelve commonest symbols, information content in bits next to Huffman code length; they nearly match, rising from 2 bits for the commonest symbol to 6 bits" style="width:1220px;height:560px">', { b: 1 }) +
    h.at(160, 720, h.tex(String.raw`H=-\sum_s p_s\log_2 p_s`, { cls: 'sm' }), { b: 2 }) +
    h.at(640, 712, h.table([
      ['bits per symbol (average)', `fixed length, ${SY.kinds} kinds`, 'entropy (floor)', 'Huffman'],
      ['', `${SY.fixed}`, `${SY.H.toFixed(2)}`, `<b class="teal">${SY.huff.toFixed(2)}</b>`],
    ], { style: 'width:880px;font-size:28px' }), { b:2 }),
});
CodingLab.bill();
})();
