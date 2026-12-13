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
  title: 'The quality ladder', minutes:1,
  beats: [
    { },
    { },
  ],
  sources: [['Pillow (libjpeg) used to encode the ladder', 'https://python-pillow.org/']],
  html: () => lad.map(([t, f, q], i) => {
    const x = 160 + (i % 3) * 470, y = 48 + Math.floor(i / 3) * 407;
    const size = q ? `${IMG.kb(A.ladder[q])} · ${(A.rawBytes / A.ladder[q]).toFixed(0)}× smaller` : '786 KB raw';
    return h.at(x, y, `<img class="px" src="img/${f}.png" alt="Face crop, ${t}" style="width:310px;height:310px"><div class="small ${q && q < 20 ? 'acc' : 'ink'}" style="margin-top:10px">${t}</div><div class="tiny q">${size}</div>`, { w: 320, b: i < 3 ? 0 : 1 });
  }).join(''),
});

// ---------- 18b · Rate–distortion ----------
const FD = window.FIGDATA;
const rdAt = q => FD.rd.find(r => r[0] === q);
TALK.add({
  title: 'Every quality setting is a point on one curve', minutes:3,
  beats: [
    { },
    { trace:1,mark:1,dur:1428 },
    {demo:{key:'cap',seq:[90,20,305,90],round:true,dur:3100}},
  ],
  sources: [['Shannon, Coding Theorems for a Discrete Source with a Fidelity Criterion (1959)', 'https://doi.org/10.1109/9780470544242.ch21'], ['Yang, Mandt & Theis, An Introduction to Neural Data Compression, §3 rate–distortion theory (2023)', 'https://arxiv.org/abs/2202.06533']],
  canvas:true,followLabels:true,base:{trace:0,mark:0,cap:90},
  controls:[{key:'cap',label:'Bit budget',min:20,max:305,b:2,x:1010,y:765,fmt:v=>(v/100).toFixed(2)}],
  html:()=>h.at(130,66,'<span class="axis">RGB PSNR · dB</span>')+
    h.at(1050,172,'<div class="axis">Quality 50</div><div class="metric acc">0.85</div><div class="axis">bits per pixel · 27.7 KB</div>',{e:2})+
    h.at(1050,415,'<div class="axis">Quality 95</div><div class="trace teal">3.6 × the bits</div><div class="axis">6.2 dB higher PSNR</div>',{b:1,e:2})+
    h.at(1050,156,'<div class="axis">Budget · bits per pixel</div><div class="metric acc" id="budget"></div><div class="axis" style="margin-top:58px">Best measured setting that fits</div><div class="big teal" id="choice"></div><div class="axis" id="nextQ"></div>',{b:2})+
    h.at(1050,568,h.tex(String.raw`\min\; \underbrace{R}_{\text{bits}} + \lambda\,\underbrace{D}_{\text{error}}`),{b:2}),
  draw({g,p,q:find}){
    const X=x=>142+255*x,Y=y=>738-(y-20)*30;
    g.font='24px "Fira Sans"';g.textAlign='right';g.fillStyle='#bdbbb5';
    for(let y=20;y<=40;y+=5){
      g.fillText(y,120,Y(y)+7);g.strokeStyle='#373735';g.beginPath();g.moveTo(X(0),Y(y));g.lineTo(X(3.2),Y(y));g.stroke();
    }
    g.textAlign='center';
    for(let x=0;x<=3;x+=.5)g.fillText(x,X(x),778);
    g.fillText('Bits per pixel',X(1.6),826);
    const rows=FD.rd;
    g.save();g.beginPath();g.rect(130,105,845*p.trace,650);g.clip();
    g.strokeStyle='#86d8ca';g.lineWidth=3;g.beginPath();
    for(const [,x,y] of rows)g.lineTo(X(x),Y(y));g.stroke();
    g.fillStyle='#86d8ca';
    for(const [,x,y] of rows){g.beginPath();g.arc(X(x),Y(y),5,0,7);g.fill();}
    g.restore();
    for(const q of [5,15,50,95]){
      const [,x,y]=rdAt(q);g.globalAlpha=q===50?1:Math.max(0,Math.min(1,(p.mark-.85*x/3.2)*8));
      g.fillStyle=q===50?'#ffd54a':'#f2f0e9';
      g.beginPath();g.arc(X(x),Y(y),8,0,7);g.fill();
      g.fillText('Q'+q,X(x)+(q===95?-8:46),Y(y)+(q===95?-24:26));
    }
    const budget=Math.round(p.cap)/100;
    const i=rows.findLastIndex(r=>r[1]<=budget),[quality,rate,psnr]=rows[i],next=rows[i+1];
    find('#budget').textContent=budget.toFixed(2);
    find('#choice').textContent='Q'+quality+' · '+psnr.toFixed(2)+' dB';
    find('#nextQ').textContent=rate.toFixed(3)+' bpp'+(next?'　Q'+next[0]+' needs '+next[1].toFixed(3):'');
    const panel=find('#budget').parentNode;
    g.globalAlpha=+panel.style.opacity;
    g.strokeStyle='#ffd54a';g.lineWidth=3;g.setLineDash([6,6]);
    g.beginPath();g.moveTo(X(budget),Y(40));g.lineTo(X(budget),Y(20));g.stroke();
    g.setLineDash([]);g.beginPath();g.arc(X(rate),Y(psnr),14,0,Math.PI*2);g.stroke();
  }
});

// ---------- 19 · Blocking ----------
TALK.add({
  title: 'Artifact 1: blocking', minutes:1,
  beats: [
    { },
    { },
  ],
  sources: [REDUCIBLE],
  html: () =>
    h.at(70, 150, '<img class="px" src="img/block_orig.png" alt="A smooth blue gradient" style="width:700px;height:420px">') +
    h.at(70, 590, '<span class="small q">synthetic gradient</span>', { w: 700 }) +
    h.at(830, 150, '<img class="px" src="img/block_q10.png" alt="The same gradient saved at quality 10, broken into flat 8 by 8 squares" style="width:700px;height:420px">', { b: 1, cls:"sweep" }) +
    h.at(830, 590, '<span class="small acc">JPEG quality 10</span>', { w: 700, b: 1 }) +
    h.at(70, 680, 'A tile with only its average left has one colour throughout.', { cls: 'take', w: 1400, b:1 }),
});

// ---------- 20 · Ringing ----------
TALK.add({
  title: 'Artifact 2: ringing near edges', minutes:2,
  beats: [
    { },
    { },
    { },
  ],
  sources: [REDUCIBLE],
  html: () =>
    h.at(160, 70, '<img src="img/fig_gibbs_a.png" alt="Synthetic step from 50 to 200 halfway along a row of 64 pixels" style="width:1280px;height:400px">') +
    h.at(160, 70, '<img src="img/fig_gibbs_b.png" alt="The step rebuilt from 4, 10 and 32 cosines; each overshoots and ripples beside the edge" style="width:1280px;height:400px">', { b: 1, cls:"sweep" }) +
    h.at(900, 500, `<span class="small">overshoot beside the edge:<br><b class="blue">${FD.gibbs['4']}</b> · <b class="acc">${FD.gibbs['10']}</b> · <b class="teal">${FD.gibbs['32']}</b> levels with 4 · 10 · 32 cosines</span>`, { w: 620, b: 1, e: 2 }) +
    h.at(160, 500,'<span class="axis">Synthetic edge · 64 samples</span>',{e:2}) +
    h.at(160, 485, '<img class="px" src="img/ring_orig.png" alt="The letters JP in sharp black" style="width:350px;height:309px">', { b: 2 }) +
    h.at(160, 803, '<span class="small q">original text</span>', { w: 400, b: 2 }) +
    h.at(640, 485, '<img class="px" src="img/ring_q12.png" alt="The same letters saved at quality 12, with ripples and speckles around them" style="width:350px;height:309px">', { b: 2 }) +
    h.at(640, 803, '<span class="small acc">JPEG quality 12</span>', { w: 700, b: 2 }),
});

// ---------- 21 · Colour bleeding ----------
const bl = [['original', 'bleed_orig', 'q'], ['Quality 30 · 4:2:0', 'bleed_q30', 'acc'], ['Quality 30 · 4:4:4', 'bleed_q30_444', 'teal']];
TALK.add({
  title: 'Artifact 3: colour bleeding', minutes:1,
  beats: [
    { },
    { },
    { },
  ],
  sources: [],
  html: () => bl.map(([t, f, cls], i) =>
    h.at(70 + i * 500, 170, `<img class="px" src="img/${f}.png" alt="Red text on blue, ${t}" style="width:460px;height:322px"><div class="small ${cls}" style="margin-top:12px">${t}</div>`, { w: 470, b: i,cls:i?"sweep":"" })).join('') +
    h.at(70, 640, 'Restoring colour resolution sharpens the letter edges.', { cls: 'take', w: 1400, b:2 }),
});

// ---------- 22 · Generation loss ----------
const gens = [['saved once', 1], ['saved 50 times', 50], ['saved 200 times', 200]];
TALK.add({
  title: 'Artifact 4: generation loss', minutes:1,
  beats: [
    { },
    { },
    { },
    {},
  ],
  sources: [],
  html: () => gens.map(([t, n], i) =>
    h.at(70 + i * 500, 150, `<img class="px" src="img/gen${n}.png" alt="Face crop ${t}" style="width:460px;height:460px"><div class="small ${i ? 'acc' : 'ink'}" style="margin-top:12px">${t}</div>`, { w: 470, b: i,cls:i?"sweep":"" })).join('') +
    h.at(70, 755, 'One pixel of shift before each new save', { cls: 'axis', w: 1460, b:1, e:3 }) +
    h.at(70, 666, '<b>Deep-fried.</b>', { cls: 'take', w: 1460, b: 3 }),
});

// ---------- 23 · Back to the opening ----------
const F = { x: 90, y: 90, s: 720 };
TALK.add({
  title: 'Back to the opening photo', minutes:1,
  canvas: true,
  base: { q: 5 },
  beats: [
    { },
    {},
  ],
  sources: [],
  html: () => h.at(870, 110, h.table([
    ['you see', 'because', 'step'],
    ['flat squares', 'only the tile average survived', 'divide and round'],
    ['ripples at edges', 'fine cosines rounded to zero', 'divide and round'],
    ['colour smudges', 'colour stored at low resolution', 'shrink the colour'],
    ['worse with each save', 'rounding again on a moved grid', 'divide and round, repeated'],
  ], { rowB: [0, 0, 1, 1], quiet: [2], style: 'width:660px;font-size:26px' })) +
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
