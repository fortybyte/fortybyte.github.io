'use strict';
(() => {
const {h,fmt}=TALK;
const {art,pattern,learned,energyChart}=TALK.shared;
const {photo,pca,standard}=Experiments;
const {paint,frame,write,stroke,dot,mix,ramp,clamp,gold,teal,pink,red,ink,muted}=art;
TALK.module('The discrete cosine transform');

function cosineProduct(g,p,L){
  const f=ramp(p.show,.08,.56),x=mix(1018,837+3*143,f),y=mix(361,299,f),w=mix(384,120,f);
  const cosine=i=>Math.cos((2*i+1)*Math.PI/16)/Math.cos(Math.PI/16);
  const swatch=(x,y,a)=>{
    const shade=Math.round(127.5*(1+a));
    g.fillStyle='rgb('+[shade,shade,shade]+')';g.fillRect(x+1,y+1,46,46);
    write(g,a>0?'+':'−',x+24,y+24,28,a>0?'#111':ink,'center',600);
  };
  paint(g,ramp(p.split,.68,1)*(1-ramp(p.show,0,.17)),()=>{
    write(g,'×',974,317,43,teal);
    for(let i=0;i<8;i++){
      swatch(1018+48*i,293,cosine(i));swatch(950,361+48*i,cosine(i));
      for(let j=0;j<8;j++)frame(g,1018+48*j,361+48*i,48,'#383a39',1);
    }
  });
  for(let i=0;i<8;i++)paint(g,ramp(p.multiply,i*.104,i*.104+.27),()=>{
    g.beginPath();g.rect(x,y+i*w/8,w,w/8+.2);g.clip();
    pattern(g,L.cos[3],x,y,w);
  });
}
TALK.add({
  title:'Can a formula draw the patterns?',canvas:true,
  base:{split:0,multiply:0,show:0,match:0},
  beats:[
    {},
    {split:1,dur:1410},
    {multiply:1,dur:1530},
    {show:1,dur:1960},
    {match:1,dur:1060}
  ],
  sources:[photo,pca,standard],
  html:()=>h.at(838,143,h.tex(String.raw`\cos\frac{(2y+1)u\pi}{16}\,\cos\frac{(2x+1)v\pi}{16}`,{cls:'sm'}),{b:1,id:'product'})+
    h.at(1018,784,h.tex(String.raw`u=v=1`,{cls:'sm'}),{b:1,e:3,w:384,id:'freq'})+
    h.at(350,785,h.tex(String.raw`\left|v_3^\top B_{0,2}\right|\approx `+Experiments.fit().variance.matches[2].similarity.toFixed(3),{cls:'sm'}),{b:4,w:900}),
  draw({g,q,p}){
    const L=Experiments.fit(),t=ramp(p.split,0,.81),j=L.variance.matches[2].i;
    q('#product').style.opacity=ramp(p.split,.58,1);
    q('#freq').style.opacity=ramp(p.split,.68,1)*(1-ramp(p.show,0,.17));
    paint(g,1-.7*p.match,()=>cosineProduct(g,p,L));
    for(let i=0;i<15;i++){
      const c=i%5,r=Math.floor(i/5),x=mix(331+192*c,77+143*c,t),y=mix(170+203*r,299+147*r,t);
      const nx=837+143*c,ny=299+147*r;
      const f=ramp(p.show,.54+.02*i,.72+.02*i);
      paint(g,i===2?1:1-.7*p.match,()=>learned(g,i,x,y,mix(168,120,t)));
      if(i!==3)paint(g,f*(i===j?1:1-.7*p.match),()=>pattern(g,L.cos[i],nx,ny+19*(1-f),120));
      paint(g,p.match,()=>{
        if(i===2)frame(g,x-4,y-4,128,gold,4);
        if(i===j)frame(g,nx-4,ny-4,128,gold,4);
      });
    }
    paint(g,ramp(t,.66,1),()=>{
      write(g,'PCA',77,173,45,pink,'left',600);
      write(g,'Discrete cosine transform (DCT)',837,83,34,teal,'left');
    });
    paint(g,p.match,()=>{
      write(g,'3',423,260,31,gold,'center',600);
      write(g,j+1,837+143*j+60,260,31,gold,'center',600);
    });
  }
});

TALK.add({
  title:'How much of the gap is the order?',...energyChart(true),
  beats:[
    {},
    {dc:1,dur:1560},
    {k:3,dur:910},
    {swap:1,dur:2340}
  ]});

Experiments.holdout();

TALK.add({
  title:'What must reach the decoder?',canvas:true,
  base:{transmit:0,fixed:0},
  beats:[
    {},
    {transmit:1,dur:2060},
    {fixed:1,dur:1270}
  ],
  sources:[photo,pca,standard,['Teaching format, packed table and weights','storage.js']],
  html:()=>h.at(80,78,'<span class="trace">Sender</span>')+
    h.at(1122,78,'<span class="trace">Receiver</span>')+
    h.at(580,78,'Pattern table',{w:440,cls:'trace',align:'center'})+
    h.at(540,223,h.tex(String.raw`6\times64\times16\ \text{bits}`,{cls:'sm'}),{w:520,b:1,id:'tableBits'})+
    h.at(490,565,h.tex(String.raw`\cos\frac{(2y+1)u\pi}{16}\,\cos\frac{(2x+1)v\pi}{16}`,{cls:'sm'}),{w:620,b:2,id:'fixedPattern'})+
    h.at(80,416,'<span class="trace pink">PCA</span>')+
    h.at(80,779,'<span class="trace teal">DCT</span>',{b:2}),
  draw({g,p,q}){
    const L=Experiments.fit(),terms=5,bytes=StorageDemo.encode(terms).tableBytes;
    const w=117,start=80,end=1122;
    function item(i,x,y){
      if(i===0)pattern(g,L.mu,x,y,w);
      else learned(g,i-1,x,y,w);
    }
    q('#tableBits').style.opacity=ramp(p.transmit,.86,1);
    q('#fixedPattern').style.opacity=ramp(p.fixed,.07,.38);

    const f=ramp(p.transmit,0,.91);
    for(let i=0;i<=terms;i++){
      const dx=(i%3)*135,y=150+133*Math.floor(i/3);
      for(const l of [start,end])frame(g,l+dx,y,w,'#464a47',3);
      item(i,mix(start,end,f)+dx,y);
      paint(g,ramp(f,.39,.66),()=>item(i,start+dx,y));
    }
    paint(g,ramp(p.transmit,.78,1),()=>write(g,bytes.toLocaleString('en-US')+' bytes',800,438,42,pink,'center',600));
    paint(g,p.fixed,()=>{
      for(let i=0;i<terms;i++){
        const t=ramp(p.fixed,.25+.09*i,.64+.09*i);
        for(const left of [start,end]){
          const x=left+(i%3)*135,y=515+133*Math.floor(i/3);
          paint(g,t,()=>pattern(g,L.cos[i],x,y,w));
        }
      }
    });
    paint(g,ramp(p.fixed,.69,1),()=>write(g,'0 bytes',800,799,42,teal,'center',600));
  }
});

function basisGrid(g,L){
  for(let i=0;i<64;i++){
    let v;
    if(i===0)v=new Float64Array(64).fill(1/8);
    else v=L.cos[IMG.ZZ.indexOf(i)-1];
    pattern(g,v,84+81*(i%8),123+81*Math.floor(i/8),72);
  }
}
TALK.add({
  title:'One tile as 64 cosine coefficients',canvas:true,
  base:{match:0,map:0,k:0,assemble:0},
  beats:[
    {},
    {match:1,dur:840},
    {map:1,dur:1490},
    {assemble:1,dur:1160},
    {demo:{key:'k',seq:[0,1,5,63],round:true,dur:4900}}
  ],
  controls:[{key:'k',label:'Detail coefficients',x:875,y:793,min:0,max:63,b:4}],
  sources:[photo,standard],
  html:()=>{
    const v=IMG.dct(IMG.runBlock().map(x=>x-128))[1];
    return h.at(81,34,h.tex(String.raw`c_{00}=8(\bar x-128)`,{cls:'sm'}),{b:3})+
      h.at(840,35,h.tex(String.raw`c_{01}=\sum_i(x_i-128)\,B_{01,i}\approx `+Math.round(v),{cls:'sm'}),{b:1,e:3});
  },
  draw({g,p}){
    const L=Experiments.fit(),tile=IMG.runBlock(),co=IMG.dct(tile.map(v=>v-128));
    const k=Math.round(p.k),mask=new Uint8Array(64);
    for(const i of IMG.ZZ.slice(0,k+1))mask[i]=1;
    const front=79+650*p.map;
    paint(g,+(p.map<1),()=>{
      g.beginPath();g.rect(front,118,730-front,650);g.clip();basisGrid(g,L);
    });
    paint(g,+(p.map>0),()=>{
      g.beginPath();g.rect(79,118,front-79,650);g.clip();
      IMG.drawNums(g,co,79.5,118.5,81,{size:31,
        fill:(i,v)=>'rgba(134,216,202,'+(Math.min(.75,Math.abs(v)/95)*(1-p.assemble)+.52*p.assemble*mask[i])+')',
        color:(i,v)=>p.assemble>.6?(mask[i]?'#101110':muted):(Math.abs(v)>63?'#101110':ink)});
    });
    paint(g,p.match*(1-ramp(p.assemble,.93,1)),()=>frame(g,161-81*p.assemble,119,80,gold,4));
    const rebuilt=IMG.idct(co,mask);
    IMG.drawBlock(g,tile.map((v,i)=>mix(v,rebuilt[i]+128,p.assemble)),905,175,69);
    paint(g,ramp(p.assemble,.71,1),()=>write(g,k===0?'Mean only':'Mean + '+k+(k===1?' detail term':' detail terms'),1181,101,34,ink));
  }
});

const X0 = 88, Y0 = 216, CW = 256;
let coefs = null; const kcache = new Map();
function cropCoefs() {
  if (coefs) return coefs;
  coefs = [];
  for (let by = 0; by < CW; by += 8) for (let bx = 0; bx < CW; bx += 8) coefs.push(IMG.dct(Photos.rocket.block(Y0 + by, X0 + bx).map(v => v - 128)));
  return coefs;
}
let power;
function energy(k){
  if(!power){
    power=new Float64Array(64);
    for(const row of cropCoefs())for(let i=1;i<64;i++)power[i]+=row[IMG.ZZ[i]]**2;
    for(let i=1;i<64;i++)power[i]+=power[i-1];
  }
  return 100*power[k-1]/power[63];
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
function diffMap(k) {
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
  title:'Where did the launch tower go?',canvas:true,
  base:{k:0,rebuild:0,error:0},
  beats:[
    {},
    {rebuild:1,dur:1560},
    {demo:{key:'k',seq:[0,4,63,9],round:true,dur:4700}},
    {error:1,dur:1150,inspect:'k'}
  ],
  controls:[{key:'k',label:'Detail coefficients',x:100,y:797,min:0,max:63,b:2}],
  sources:[Photos.source('rocket'),standard,['Cosine reconstruction and error maps','slides-2.js']],
  html:()=>h.at(100,58,'Original',{b:1,e:3,cls:'trace'})+
    h.at(100,58,'Absolute error × 4',{b:3,cls:'trace red'}),
  draw({g,p}){
    g.imageSmoothingEnabled=false;
    const t=p.rebuild,k=Math.round(p.k),w=mix(730,644,t),y=mix(85,124,t),x=mix(435,100,t),right=mix(435,850,t);
    g.save();g.beginPath();g.rect(800,0,800,900);g.clip();
    g.drawImage(keepK(64),right,y,w,w);
    paint(g,ramp(t,.42,1),()=>g.drawImage(keepK(k+1),right,y,w,w));
    g.restore();g.save();g.beginPath();g.rect(0,0,800,900);g.clip();
    g.drawImage(keepK(64),x,y,w,w);
    g.restore();
    if(p.error>0){
      g.save();g.beginPath();g.rect(x,y,w*p.error,w);g.clip();
      g.drawImage(diffMap(k+1),x,y,w,w);g.restore();
    }
    paint(g,ramp(t,.62,1),()=>{
      write(g,k===0?'Mean only':'Mean + '+k+(k===1?' detail term':' detail terms'),850,82,35,ink,'left');
      write(g,energy(k+1).toFixed(1)+'% of detail energy retained',850,815,29,teal,'left');
    });
  }
});
})();
