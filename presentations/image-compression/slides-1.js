'use strict';
// Module 1 · A photo is numbers   ·   Module 2 · PCA: rotate your point of view
(() => {
const { h, svg: S, fmt } = TALK;
const A = IMG.A;
const BY = A.block.y, BX = A.block.x;      // the running 8x8 block (hair meets forehead)
const HID = 3 * 8 + 4, RIGHT = 3 * 8 + 5;  // hidden pixel and its right neighbour, inside that block
const yAt = (y, x) => IMG.Y[y * IMG.N + x];

// ---------- 1 · Same photo, fewer bytes ----------
TALK.module('A photo is numbers');
TALK.add({
  title:TALK_TITLE, minutes:0,
  html:()=>h.at(100,392,'Image compression<span class="acc">:</span> from PCA to JPEG',{cls:'title',w:1400,align:'center'})
});
TALK.add({
  title:'What arrived in the chat?', minutes:1, canvas:true,
  base:{sent:0,zoom:0},
  beats:[
    {},
    {sent:1,dur:1110},
    {zoom:1,dur:1440},
  ],
  enter({q}){ q('#sendPhoto').onclick=()=>{if(TALK.flat[TALK.index].b===0)TALK.go(TALK.index+1);}; },
  sources: [['scikit-image astronaut test image (NASA, public domain)', 'https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut']],
  html:()=>h.at(470,747,'<button type="button" id="sendPhoto" aria-label="Send the photo to Jules in this demo">Send <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 2 L23 12 L2 22 L5 13 L15 12 L5 11Z"/></svg></button>',{e:1}),
  draw({g,p}){PhotoChat.draw(g,p,IMG.jpegImg(5).img);}
});
StorageDemo.servers(false);
TALK.add({
  carry:'values',title:'From the received JPEG to two pixels',minutes:3,canvas:true,
  base:{q:5,grid:0,raw:0,z:0,num:0,answer:0},
  beats:[
    {},
    {demo:{key:'q',seq:[5,100,1,5],dur:3400,round:true}},
    {q:5,grid:1,dur:710},
    {grid:0,raw:1,dur:650},
    {z:1,dur:1250},
    {num:1},
    {answer:1}
  ],
  controls:[{key:'q',label:'JPEG quality',min:1,max:100,x:922,y:700,b:1,e:3}],
  html:()=>
    h.at(920,180,'<div class="axis" id="jpegLabel"></div><div class="metric acc" id="kb1"></div><div class="bar"><div id="bar1"></div></div>',{b:0,e:3,id:'fileReadout'})+
    h.at(920,414,'<div class="axis">512 × 512 pixels · 3 channels</div><div class="trace">786,432 bytes raw</div>',{b:0,e:3,id:'rawReadout'})+
    h.at(920,280,'<div class="axis">Original photo</div><div class="metric">8 × 8</div><div class="axis">pixels per tile</div>',{b:3,e:5})+
    h.at(920,232,'<div class="axis">Brightness</div><div class="scale"></div><div class="ends"><span>0</span><span>255</span></div>',{w:455,b:5})+
    h.at(920,472,'<div class="axis" data-carry>Pixel and right neighbour</div><div class="metric acc" id="pair"></div>',{b:6}),
  draw(c){
    const {g,p}=c, size=512*Math.pow(1/64,p.z), t=(512-size)/504;
    const x=84,y=82,w=736,k=w/size, dx=x+BX*(1-t)*k,dy=y+BY*(1-t)*k;
    const e=IMG.jpegImg(p.q);
    g.imageSmoothingQuality='high';
    if(p.raw<1)g.drawImage(e.img,x,y,w,w);
    if(p.raw>0){
      g.globalAlpha=p.raw; g.imageSmoothingEnabled=false;
      g.drawImage(IMG.src,BX*t,BY*t,size,size,x,y,w,w);
    }
    if(p.grid>0){
      g.globalAlpha=.44*p.grid;g.strokeStyle='#ffd54a';g.lineWidth=1;
      g.beginPath();
      for(let i=0;i<=64;i++){
        const a=i*w/64;g.moveTo(x+a,y);g.lineTo(x+a,y+w);g.moveTo(x,y+a);g.lineTo(x+w,y+a);
      }
      g.stroke();
    }
    g.globalAlpha=p.raw;g.lineWidth=3;g.strokeStyle='#ffd54a';g.strokeRect(dx,dy,8*k,8*k);
    const v=IMG.runBlock();
    if(p.num>0){
      g.globalAlpha=p.num;
      IMG.drawNums(g,v,x,y,w/8,{size:31,fill:i=>i===HID?'#111':null,
        fmt:(n,i)=>i===HID?'':String(Math.round(n)),color:(i,n)=>n>120?'#111':'#f2f0e9'});
      const left=x+4*w/8,top=y+3*w/8;
      g.strokeStyle='#ffd54a';g.strokeRect(left,top,w/8*(1+p.answer),w/8);
      g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffd54a';
      g.globalAlpha=p.num*Math.max(0,1-2*p.answer);g.fillText('?',left+46,top+46);
      g.globalAlpha=Math.max(0,2*p.answer-1);g.fillText(Math.round(v[HID]),left+46,top+46);
    }
    c.q('#pair').textContent=runPair().map(Math.round).join(', ');
    c.q('#jpegLabel').textContent=e.q===5?'Received JPEG · quality 5':'JPEG · quality '+e.q;
    c.q('#kb1').textContent=e.bytes?IMG.kb(e.bytes):'…';
    c.q('#bar1').style.width=e.bytes/A.rawBytes*100+'%';
  }
});

// ---------- 3 · Neighbours agree ----------
function runPair() { const b = IMG.runBlock(); return [b[HID], b[RIGHT]]; }
// ---------- 4 · Rotate the ruler, live ----------
TALK.module('PCA: rotate your point of view');
let PD = null; // 9,000 neighbour pairs, sampled once from the photo
function pairData() {
  if (PD) return PD;
  let seed = 12345;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pts = [];
  for (let i = 0; i < 9000; i++) {
    const y = Math.floor(rnd() * 512), x = Math.floor(rnd() * 511);
    pts.push([yAt(y, x), yAt(y, x + 1)]);
  }
  let mx = 0, my = 0;
  for (const [a, b] of pts) { mx += a; my += b; }
  mx /= pts.length; my /= pts.length;
  return PD = { pts, mx, my, ticks: pts.filter((_, i) => i % 100 === 0) };
}
function spreads(deg) {
  const { pts, mx, my } = pairData(), t = deg * Math.PI / 180, co = Math.cos(t), si = Math.sin(t);
  let a = 0, b = 0;
  for (const [x, y] of pts) { const u = (x - mx) * co + (y - my) * si, v = (y - my) * co - (x - mx) * si; a += u * u; b += v * v; }
  return [Math.sqrt(a / pts.length), Math.sqrt(b / pts.length)];
}
const R4 = { x: 236, y: 96, w: 600 }; // plot square, framed like the pair plots
TALK.add({
  carry:'values',title: 'PCA in two dimensions: rotate the ruler', minutes:3,
  canvas: true,
  base: { th: 0, pr: 0, cloud:0, ruler:0 },
  beats: [
    {},
    {cloud:1,dur:1122},
    {ruler:1 },
    { demo: { key: 'th', seq: [0, 90, 45], dur:3024 } },
    { th: 45, pr: 1 },
  ],
  controls:[{key:'th',label:'Angle',min:0,max:90,x:236,y:798,b:3,fmt:v=>Math.round(v)+'°'}],
  sources: [['3Blue1Brown, Essence of Linear Algebra: change of basis', 'https://www.3blue1brown.com/lessons/change-of-basis'], ['3Blue1Brown, Essence of Linear Algebra: eigenvectors and eigenvalues', 'https://www.3blue1brown.com/lessons/eigenvalues']],
  html:()=>h.at(950,205,'<div class="axis" data-carry>Pixel and right neighbour</div><div class="metric acc">'+runPair().map(Math.round).join(', ')+'</div>',{e:2})+
    h.at(950,455,'<div class="axis">9,000 pairs · sample seed 12345</div><div class="trace teal" id="cor"></div>',{b:1,e:2})+
    h.at(950,120,'<div class="axis acc">Spread along the ruler</div><div class="bar wide"><div id="bar4a"></div></div><div class="big" id="sp4a"></div>',{b:2})+
    h.at(950,320,'<div class="axis teal">Perpendicular spread</div><div class="bar wide"><div id="bar4b" style="background:var(--teal)"></div></div><div class="big" id="sp4b"></div>',{b:4})+
    h.at(950,515,'<div class="axis" id="tot4"></div>',{b:4})+
    h.at(950,620,'<div class="metric acc" id="sh4"></div><div class="axis">of variance along the yellow ruler</div>',{b:4}),
  draw(c) {
    const g = c.g, p = c.p, D = pairData();
    const t = p.th * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t);
    const sx = v => R4.x + v / 255 * R4.w, sy = v => R4.y + R4.w - v / 255 * R4.w;
    g.strokeStyle = '#494946'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(R4.x, R4.y); g.lineTo(R4.x, R4.y + R4.w); g.lineTo(R4.x + R4.w, R4.y + R4.w); g.stroke();
    g.fillStyle = '#bdbbb5'; g.font = '21px "Fira Sans", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'top';
    for (const v of [0, 64, 128, 192, 255]) g.fillText(String(v), sx(v), R4.y + R4.w + 10);
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (const v of [0, 64, 128, 192, 255]) g.fillText(String(v), R4.x - 10, sy(v));
    g.fillStyle = '#f2f0e9'; g.font = '25px "Fira Sans", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText('brightness of a pixel', R4.x + R4.w / 2, R4.y + R4.w + 64);
    g.save(); g.translate(R4.x - 72, R4.y + R4.w / 2); g.rotate(-Math.PI / 2); g.fillText('its right-hand neighbour', 0, 0); g.restore();
    g.fillStyle = 'rgba(134,216,202,.32)';g.globalAlpha=p.cloud;
    for (const [a, b] of D.pts) g.fillRect(sx(a) - .8, sy(b) - .8, 1.6, 1.6);
    g.save(); g.beginPath(); g.rect(R4.x - 1, R4.y - 1, R4.w + 2, R4.w + 2); g.clip();
    const cx = sx(D.mx), cy = sy(D.my), k = R4.w / 255;
    const dir = [ux, -uy], per = [-uy, -ux]; // screen directions of the ruler and its perpendicular
    const tickAt = (s, d, col) => {
      const px = cx + d[0] * s * k, py = cy + d[1] * s * k, nx = -d[1], ny = d[0];
      g.strokeStyle = col; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(px - nx * 9, py - ny * 9); g.lineTo(px + nx * 9, py + ny * 9); g.stroke();
    };
    g.globalAlpha=p.ruler;
    for (const [x, y] of D.ticks) {
      const u = (x - D.mx) * ux + (y - D.my) * uy;
      g.strokeStyle = 'rgba(255,213,74,.16)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(cx + dir[0] * u * k, cy + dir[1] * u * k); g.stroke();
      tickAt(u, dir, 'rgba(255,213,74,.9)');
    }
    g.strokeStyle = '#ffd54a'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(cx - dir[0] * 1200, cy - dir[1] * 1200); g.lineTo(cx + dir[0] * 1200, cy + dir[1] * 1200); g.stroke();
    if (p.pr > .01) {
      g.globalAlpha = p.pr;
      for (const [x, y] of D.ticks) tickAt((y - D.my) * ux - (x - D.mx) * uy, per, 'rgba(134,216,202,.9)');
      g.strokeStyle = '#86d8ca'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx - per[0] * 1200, cy - per[1] * 1200); g.lineTo(cx + per[0] * 1200, cy + per[1] * 1200); g.stroke();
      g.globalAlpha = 1;
    }
    g.restore();
    g.globalAlpha=1;const [hx, hy] = runPair();
    g.save();
    g.globalAlpha=1-p.cloud;
    g.setLineDash([6,7]);g.strokeStyle='#ffd54a';g.lineWidth=2;
    g.beginPath();g.moveTo(R4.x,sy(hy));g.lineTo(sx(hx),sy(hy));g.lineTo(sx(hx),sy(0));g.stroke();
    g.restore();
    g.save();
    g.globalAlpha=p.ruler;
    const sample=D.ticks.find(([a,b])=>a>170&&a<225&&b>160&&b<240);
    if(sample){
      const [x,y]=sample,u=(x-D.mx)*ux+(y-D.my)*uy;
      g.strokeStyle='#ef9fca';g.fillStyle='#ef9fca';g.lineWidth=3.5;
      g.beginPath();g.moveTo(sx(x),sy(y));g.lineTo(cx+ux*u*k,cy-uy*u*k);g.stroke();
      tickAt(u,dir,'#ef9fca');g.beginPath();g.arc(sx(x),sy(y),6,0,7);g.fill();
    }
    g.restore();
    g.fillStyle = '#ffd54a'; g.strokeStyle = '#111'; g.lineWidth = 2;
    g.beginPath(); g.arc(sx(hx), sy(hy), 7, 0, 7); g.fill(); g.stroke();
    const [sa, sb] = spreads(p.th);
    if(!D.r){const [a,b]=spreads(0),[m,n]=spreads(45);D.r=(m*m-n*n)/(2*a*b);}
    c.q('#cor').textContent='Correlation '+D.r.toFixed(3);
    c.q('#sp4a').textContent = sa.toFixed(1);
    c.q('#bar4a').style.width = Math.min(100, sa / 110 * 100).toFixed(1) + '%';
    c.q('#sp4b').textContent = sb.toFixed(1);
    c.q('#bar4b').style.width = Math.min(100, sb / 110 * 100).toFixed(1) + '%';
    c.q('#tot4').textContent = `Total variance  ${fmt.n(Math.round(sa * sa + sb * sb))}`;
    c.q('#sh4').textContent = (sa * sa / (sa * sa + sb * sb) * 100).toFixed(0) + '%';
  },
});

// ---------- 5 · Same pixels, new recipe ----------
const pat = (a, b, sz = 56) => { // a two-pixel pattern drawn as two grey squares; values in [-1, 1]
  const gr = v => { const t = Math.round(128 + v * 120); return `rgb(${t},${t},${t})`; };
  return `<span class="pat"><i style="background:${gr(a)};width:${sz}px;height:${sz}px"></i><i style="background:${gr(b)};width:${sz}px;height:${sz}px"></i></span>`;
};
const strip = (a, b) => `<span class="pat"><i style="background:rgb(${a},${a},${a});width:110px;height:110px"></i><i style="background:rgb(${b},${b},${b});width:110px;height:110px"></i></span>`;
TALK.add({
  title: 'Same pixels, new recipe', minutes:2,
  beats: [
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
      h.at(620, 120, `<div class="row"><span class="lab">pixel recipe</span>${n1(x)} × ${pat(1, 0)} + ${n1(y)} × ${pat(0, 1)}</div>`, { w: 960 }) +
      h.at(620, 290, `<div class="row"><span class="lab acc">45° basis</span>${n1(av.toFixed(1))} × ${pat(.7, .7)} + <span class="amt teal">${df.toFixed(1)}</span> × ${pat(-.7, .7)}</div>`, { w: 960, b: 1 }) +
      h.at(620, 393,h.tex(String.raw`\textcolor{#ffd54a}{u}=\frac{x+y}{\sqrt{2}} \qquad \textcolor{#86d8ca}{v}=\frac{y-x}{\sqrt{2}}`,{cls:'sm'}),{b:1}) +
      h.at(620, 520, `<div class="row"><span class="lab">keep one number</span>${n1(av.toFixed(1))} × ${pat(.7, .7)} = (${rec}, ${rec})</div>`, { w: 960, b: 2 }) +
      h.at(120, 520, `<div class="small q">rebuilt from one number</div><div style="margin-top:12px">${strip(rec, rec)}</div><div class="mono" style="margin-top:10px">(${rec}, ${rec}) · off by ${Math.max(Math.abs(rec - x), Math.abs(rec - y))}</div>`, { w: 420, b: 2 }) +
      h.at(620, 700, h.tex(String.raw`\hat x=\hat y=\frac{x+y}{2}=143`,{cls:'sm'}), { cls: 'take', w: 900, b:2 });
  },
});

Experiments.loss(pairData);
// ---------- 5b · Why the rotation saves bits ----------
TALK.add({
  title: 'Why the rotation saves bits', minutes:2,
  beats:[
    {},
    {},
    {angle:45,dur:1768},
    {}
  ],
  sources: [['Goyal, Theoretical Foundations of Transform Coding, IEEE Signal Processing Magazine (2001)', 'https://doi.org/10.1109/79.952802'], ['Yang, Mandt & Theis, An Introduction to Neural Data Compression, §3 transform coding (2023)', 'https://arxiv.org/abs/2202.06533']],
  canvas:true, base:{angle:0},
  html:()=>h.at(936,135,'<div class="axis">9,000 pairs · seed 12345 · step 24</div><div class="trace" id="snap"></div>')+
    h.at(936,320,'<div class="axis">Separate codes · bits per pair</div><div class="metric acc" id="cost"></div><div id="split" class="axis"></div>',{b:1})+
    h.at(936,590,'<div class="axis">Whole cells · bits per pair</div><div class="big teal" id="joint"></div>',{b:3}),
  draw(c){
    const {g,p}=c,t=p.angle*Math.PI/180,co=Math.cos(t),si=Math.sin(t);
    const bins=new Map(),first=new Map(),second=new Map(),D=pairData();
    const code=(x,y)=>[Math.round((x*co+y*si)/24),Math.round((y*co-x*si)/24)];
    const decode=(a,b)=>[24*(a*co-b*si),24*(a*si+b*co)];
    const inc=(m,k)=>m.set(k,1+(m.get(k)||0));
    for(const [x,y] of D.pts){const [a,b]=code(x,y);inc(first,a);inc(second,b);inc(bins,64*a+b);}
    const H=m=>Array.from(m.values()).reduce((h,n)=>h-n/D.pts.length*Math.log2(n/D.pts.length),0);
    const u=H(first),v=H(second);
    const [x,y]=decode(...code(...runPair()));
    c.q('#snap').textContent=runPair().map(Math.round).join(', ')+' → '+[x,y].map(Math.round).join(', ');
    c.q('#cost').textContent=(u+v).toFixed(2);
    c.q('#split').textContent='Axis 1   '+u.toFixed(2)+'     ·     Axis 2   '+v.toFixed(2);
    c.q('#joint').textContent=H(bins).toFixed(2);
    g.translate(142,774);g.scale(2.65,-2.65);
    g.lineWidth=.65;g.strokeStyle='#555';g.strokeRect(0,0,255,255);
    g.save();g.beginPath();g.rect(0,0,255,255);g.clip();
    g.fillStyle='rgba(134,216,202,.32)';
    for(const [a,b] of D.pts)g.fillRect(a,b,.84,.84);
    g.rotate(t);g.strokeStyle='#777571';g.lineWidth=.42;g.beginPath();
    for(let i=-16;i<=16;i++){const d=24*i+12;g.moveTo(d,-390);g.lineTo(d,390);g.moveTo(-390,d);g.lineTo(390,d);}
    g.stroke();
    for(const [key,n] of bins){
      const a=Math.round(key/64),b=key-64*a;
      g.fillStyle='#f2f0e9';g.beginPath();g.arc(a*24,b*24,18*Math.sqrt(n/D.pts.length),0,7);g.fill();
    }
    g.restore();g.strokeStyle='#ffd54a';g.lineWidth=1.35;g.beginPath();g.arc(x,y,9,0,7);g.stroke();
    g.scale(1/2.65,-1/2.65);g.font='24px "Fira Sans"';g.fillStyle='#bdbbb5';
    g.fillText('Pixel brightness   0–255',204,48);g.rotate(-Math.PI/2);g.fillText('Right neighbour   0–255',197,-31);
  }
});

// ---------- 6 · From 2 pixels to 64 ----------
TALK.add({
  title: 'PCA on 8 × 8 tiles', minutes:2,
  canvas: true,
  beats: [
    { },
    { },
    { },
  ],
  sources: [['Shlens, A Tutorial on Principal Component Analysis (2014)', 'https://arxiv.org/abs/1404.1100']],
  html: () =>
    h.at(120, 600, '<div>One point in 64 dimensions</div>', { w: 400 }) +
    h.at(120, 716, `<div class="small q">in 2 pixels these were</div><div style="margin-top:8px;display:flex;align-items:center;gap:14px">${pat(.7, .7, 40)}<span class="small q">average</span>${pat(-.7, .7, 40)}<span class="small q">difference</span></div>`, { w: 420, b: 2 }) +
    h.at(560, 90, h.tex(String.raw`\Sigma\,\mathbf v=\lambda\,\mathbf v`, { cls: 'lg' }), { b: 1 }) +
    h.at(860, 70, '<div class="small"><span class="ink">Σ</span>: how the 64 pixels vary together<br><span class="ink">v</span>: a pattern (direction)<br><span class="ink">λ</span>: variance along that pattern</div>', { w: 680, b: 1 }) +
    h.at(560, 250, '<img src="img/pca_basis.png" alt="The first 15 PCA patterns of 8 by 8 tiles from the photo: smooth ramps first, then stripes of increasing frequency" style="width:900px">', { b: 2, cls:"sweep" }) +
    h.at(560, 252 + 527 + 14, '<span class="small q">patterns 1–15 by variance · 60,000 sampled tiles</span>', { w: 900, b: 2 }),
  draw(c) { IMG.drawBlock(c.g, IMG.runBlock(), 120, 230, 44); c.g.strokeStyle = '#ffd54a'; c.g.lineWidth = 3; c.g.strokeRect(120, 230, 352, 352); },
});

// ---------- 7 · How many numbers do you need? ----------
function energyChart(second=false){
  return {
    canvas:true,base:{flat:1,pc:second?1:0,dc:0,k:10},
    html:()=>h.at(110,62,'<span class="axis">Detail energy retained · 4,096 tiles</span>')+
      h.at(1090,185,'<div class="axis">Detail coefficients</div><div class="metric" id="count"></div>')+
      h.at(1090,360,'<div class="axis">Equal share per direction</div><div class="big" id="flat"></div>',{b:0})+
      h.at(1090,490,'<div class="axis acc">PCA</div><div class="big acc" id="pc"></div>',{b:second?0:1})+
      (second?h.at(1090,620,'<div class="axis teal">Cosines · zigzag order</div><div class="big teal" id="dc"></div>',{b:1}):''),
    draw(c){
      const {g,p}=c, X=k=>134+k*13.6,Y=v=>728-v*5.85;
      const k=Math.round(p.k);
      g.font='24px "Fira Sans"';g.fillStyle='#bdbbb5';g.textAlign='right';
      for(let v=0;v<=100;v+=25){
        g.fillText(v+'%',112,Y(v)+8);g.strokeStyle='#363634';g.beginPath();g.moveTo(X(0),Y(v));g.lineTo(X(63),Y(v));g.stroke();
      }
      g.textAlign='center';
      for(const i of [0,10,20,30,40,50,63])g.fillText(i,X(i),770);
      g.fillText('Coefficients kept per tile',X(31.5),823);
      g.strokeStyle='#777';g.setLineDash([6,8]);g.beginPath();g.moveTo(X(k),Y(100));g.lineTo(X(k),Y(0));g.stroke();g.setLineDash([]);
      c.q('#count').textContent=k+' / 63';
      for(const [id,data,color] of [['flat',null,'#bdbbb5'],['pc',A.pca,'#ffd54a'],['dc',A.dct,'#86d8ca']]){
        if(!c.q('#'+id))continue;
        const v=i=>!i?0:data?data[i-1]:100*i/63;
        c.q('#'+id).textContent=v(k).toFixed(1)+'%';
        if(!p[id])continue;
        g.save();g.beginPath();g.rect(X(0)-3,110,6+13.6*63*p[id],640);g.clip();
        g.lineWidth=id==='pc'?6:3;g.strokeStyle=color;g.beginPath();
        if(id==='dc')g.setLineDash([10,7]);
        for(let i=0;i<=63;i++)g.lineTo(X(i),Y(v(i)));
        g.stroke();g.fillStyle=color;g.beginPath();g.arc(X(k),Y(v(k)),8,0,7);g.fill();g.restore();
      }
    }
  };
}
TALK.add({
  title:'How many numbers does a tile need?',minutes:2,...energyChart(),
  beats:[{},

    {pc:1,dur:1292},
    {demo:{key:'k',seq:[10,0,63,10],dur:3888,round:true}}],
  controls:[{key:'k',label:'Kept',x:1040,y:773,min:0,max:63,b:2}]
});
StorageDemo.revisit();
TALK.shared={HID,RIGHT,runPair,energyChart};
})();
