'use strict';
(() => {
const {h,fmt}=TALK;
const ink='#f2f0e9',grey='#bdbbb5',dim='#414546',teal='#86d8ca',pink='#ef9fca',gold='#ffd54a',red='#ff8f87';
const sat=t=>Math.min(1,Math.max(0,t)),mix=(x,y,t)=>x+(y-x)*t;
const phase=(t,start,end)=>sat((t-start)/(end-start));
function text(g,s,x,y,size=32,color=ink,align='center',weight=400){
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
  g.font=weight+' '+size+'px "Fira Sans"';g.fillText(String(s),x,y);
}
function line(g,x,y,u,v,c,w=2){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
}
function dot(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();
}
function cv(w,h=w){
  const out=document.createElement('canvas');out.width=w;out.height=h;return out;
}
const nasa=['NASA portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
const table=['ITU-T T.81, Annex K, quantization tables','https://www.w3.org/Graphics/JPEG/itu-t81.pdf#page=147'];
const psnr=['MathWorks, PSNR and the peak value for 8-bit samples','https://www.mathworks.com/help/images/ref/psnr.html'];
const quality=['HTML Standard, image serialization quality','https://html.spec.whatwg.org/multipage/canvas.html#serialising-bitmaps-to-a-file'];
const jfif=['JFIF 1.02, full-range colour conversion','https://www.w3.org/Graphics/JPEG/jfif.pdf#page=4'];
const rates=['Yang, Mandt and Theis, An Introduction to Neural Data Compression, §3','https://arxiv.org/abs/2202.06533'];
const qList=[2,3,4,5,6,8,10,12,15,20,25,30,40,50,60,70,80,85,90,95];
const rows=[],byQ=q=>rows.find(o=>o.q===q);
const generations=[[],[]];
async function portrait(){
  const all=await Promise.all(qList.map(async q=>{
    const file=IMG.jpeg(q);await file.img.decode();
    const g=cv(512).getContext('2d');
    g.drawImage(file.img,0,0);
    const decoded=g.getImageData(0,0,512,512),pix=decoded.data,original=IMG.rgba;
    let sse=0;
    for(let i=0;i<pix.length;i+=4)for(let j=i;j<i+3;j++){
      const e=pix[j]-original[j];
      sse+=e*e;
      pix[j]=6*Math.abs(e);
    }
    g.putImageData(decoded,0,0);
    const mse=sse/(512*512*3);
    return {...file,rate:file.bytes*8/512**2,mse,psnr:10*Math.log10(255**2/mse),error:g.canvas};
  }));
  rows.push(...all.sort((a,b)=>a.rate-b.rate||a.q-b.q));
}

async function repost(){
  const c=cv(160),g=c.getContext('2d');
  g.drawImage(Photos.cat.src,144,112,160,160,0,0,160,160);
  async function encode(){
    const im=new Image();im.src=c.toDataURL('image/jpeg',.44);await im.decode();
    return im;
  }
  const first=await encode();
  for(const a of generations)a.push(first);
  for(let n=1;n<64;n++){
    const pair=generations.map((series,j)=>{
      const shift=j*(n%8),old=series[n-1],offset=shift-j*((n-1)%8);
      for(const x of [offset,offset+(offset>0?-160:160)])for(const y of [offset,offset+(offset>0?-160:160)])g.drawImage(old,x,y);
      return encode();
    });
    const copies=await Promise.all(pair);
    copies.forEach((image,j)=>generations[j].push(image));
  }
}
window.JpegGallery={prepare:()=>Promise.all([portrait(),repost()]),rows,generations};
TALK.module('The price of a picture');
const crop=(g,im,x,y,size)=>g.drawImage(im,128,32,192,192,x,y,size,size);
TALK.add({
  title:'Which face costs fewer bits?',canvas:true,
  base:{price:0,index:13,metric:0,log:0},
  beats:[
    {},
    {price:1,dur:1150},
    {demo:{key:'index',seq:[13,0,19,13],dur:4850,round:true}},
    {metric:1,index:13,dur:1480},
    {log:1,dur:1250}
  ],
  controls:[{key:'index',label:'JPEG quality',min:0,max:19,b:2,e:3,x:840,y:795,fmt:v=>String(qList[Math.round(v)])}],
  sources:[nasa,quality,psnr],
  html:()=>h.at(90,332,h.tex('\\mathrm{PSNR}=10\\log_{10}\\!\\left(\\frac{255^2}{\\mathrm{MSE}}\\right)'),{id:'psnr',w:680}),
  draw({g,p,q}){
    const chosen=byQ(qList[Math.round(p.index)]),a=1-sat(2.25*p.metric),b=sat(2*p.metric-1);
    q('#psnr').style.opacity=phase(p.log,.58,.88);
    g.imageSmoothingEnabled=false;
    for(let i=0;i<2;i++){
      const r=i?chosen:byQ(95),x=110+i*736;
      g.globalAlpha=i?1:a;crop(g,r.img,x,61,640);
      g.globalAlpha*=p.price;
      text(g,'Q'+r.q,x,751,32,i?pink:teal,'left');
      text(g,fmt.n(r.bytes)+' bytes',x+640,751,36,ink,'right',600);
      g.fillStyle=i?pink:teal;g.fillRect(x,716,640*r.rate/rows.at(-1).rate,12);
    }
    g.globalAlpha=b*(1-phase(p.log,0,.30));
    text(g,'Absolute RGB error × 6',430,78,32,red);
    g.drawImage(chosen.error,174,119,512,512);
    const y=mix(703,168,phase(p.log,.32,.58));
    g.globalAlpha=b;
    text(g,'Mean squared RGB error',430,y,33,grey);
    text(g,chosen.mse.toFixed(2),430,y+69,60,ink,'center',600);
    g.globalAlpha=phase(p.log,.85,1);
    text(g,chosen.psnr.toFixed(2)+' dB',430,570,72,gold,'center',600);
  }
});
TALK.add({
  title:'A file size limit',canvas:true,
  base:{trace:0,limit:0,cap:90},
  beats:[
    {},
    {trace:1,dur:3050},
    {limit:1,dur:900},
    {demo:{key:'cap',seq:[90,0,330,90],dur:4400,round:true}}
  ],
  controls:[{key:'cap',label:'Limit in bits per pixel',min:0,max:330,x:884,y:797,b:3,fmt:v=>(v/100).toFixed(2)}],
  sources:[nasa,quality,psnr,rates],
  html:()=>h.at(990,123,h.tex('R=\\dfrac{8\\times\\text{bytes}}{512^2}',{cls:'sm'}),{id:'rate',w:518}),
  draw({g,p,q}){
    const cap=Math.round(p.cap)/100,anchor=byQ(50);
    const pick=rows.filter(r=>r.rate<=cap).reduce((best,r)=>!best||best.psnr<r.psnr?r:best,null);
    const cur=p.limit>.5?pick:anchor;
    const top=Math.max(40,5*Math.ceil(Math.max(...rows.map(r=>r.psnr))/5));
    const bottom=Math.min(20,5*Math.floor(Math.min(...rows.map(r=>r.psnr))/5));
    const max=Math.max(3.5,.5*Math.ceil(rows.at(-1).rate*2));
    const X=r=>118+805*r/max,Y=d=>728-(d-bottom)*580/(top-bottom);
    text(g,'RGB PSNR (dB)',118,82,31,ink,'left');
    for(let y=bottom;y<=top;y+=5){
      line(g,X(0),Y(y),X(max),Y(y),dim);text(g,y,88,Y(y),26,grey,'right');
    }
    for(let x=0;x<=max;x+=max>5?1:.5)text(g,x,X(x),759,25,grey);
    text(g,'Bits per pixel',510,820,31);
    const trace=phase(p.trace,.22,1);
    for(let j=0;j<rows.length;j++){
      const r=rows[j],show=sat(trace*rows.length-j);
      if(!show)continue;
      const x=X(r.rate),y=Y(r.psnr);
      if(j){
        const prev=rows[j-1],a=X(prev.rate),b=Y(prev.psnr);
        line(g,a,b,mix(a,x,show),mix(b,y,show),teal,3);
      }
      dot(g,x,y,5*show,teal);
    }
    if(p.limit){
      g.globalAlpha=p.limit;
      g.fillStyle='rgba(255,213,74,.06)';g.fillRect(X(0),Y(top),X(cap)-X(0),580);
      g.setLineDash([6,8]);line(g,X(cap),Y(top),X(cap),Y(bottom),gold,3);g.setLineDash([]);
      text(g,cap.toFixed(2),X(cap),116,27,gold);
      g.globalAlpha=1;
    }
    q('#rate').style.opacity=1-phase(p.trace,0,.17);
    if(!cur){text(g,'No tested file fits.',1030,445,47,ink,'left');return;}
    g.globalAlpha=1-phase(p.trace,0,.22);
    g.setLineDash([6,8]);
    line(g,X(0),Y(cur.psnr),X(cur.rate),Y(cur.psnr),gold,2);
    line(g,X(cur.rate),Y(cur.psnr),X(cur.rate),Y(bottom),teal,2);
    g.setLineDash([]);g.globalAlpha=1;
    dot(g,X(cur.rate),Y(cur.psnr),11,gold);
    g.imageSmoothingEnabled=false;
    const zoom=phase(p.trace,.17,.49),w=320+144*zoom,xc=1249-w/2,y=278-158*zoom;
    crop(g,cur.img,xc,y,w);
    text(g,'Q'+cur.q,1028,643,41,ink,'left',600);
    text(g,cur.psnr.toFixed(2)+' dB',1480,643,38,gold,'right',600);
    text(g,cur.rate.toFixed(3)+' bits per pixel',1028,719,34,teal,'left');
  }
});

TALK.add({
  title:'Does one quality setting guarantee one size?',canvas:true,
  base:{quality:50,reveal:0},
  beats:[
    {},
    {reveal:1,dur:1280},
    {demo:{key:'quality',seq:[50,1,60,100,50],round:true,dur:6850}}
  ],
  sources:[...['cat','coffee','rocket','sky'].map(Photos.source),quality],
  controls:[{key:'quality',label:'JPEG quality',min:1,max:100,x:520,y:778,b:2}],
  draw({g,p}){
    const quality=Math.round(p.quality),photos=[Photos.cat,Photos.coffee,Photos.rocket,Photos.sky];
    const sizes=photos.map(photo=>{
      photo.sizes ||= [];
      return photo.sizes[quality] ??= IMG.jpegSize(photo.src.toDataURL('image/jpeg',quality/100));
    }),largest=Math.max(...sizes);
    text(g,'Q'+quality,800,102,45,ink,'center',600);
    photos.forEach((photo,i)=>{
      const x=66+374*i;
      g.globalAlpha=1;g.drawImage(photo.src,x,187,346,346);
      g.globalAlpha=phase(p.reveal,.87,1);
      text(g,fmt.n(sizes[i])+' bytes',x,655,34,ink,'left',600);
      g.globalAlpha=1;g.fillStyle=p.reveal>.94&&sizes[i]===largest?gold:teal;
      g.fillRect(x,571,phase(p.reveal,0,.87)*346*sizes[i]/largest,21);
    });
  }
});

function gradient(){
  const w=96,h=32,Q=IMG.qtable(10);
  const original=Float64Array.from({length:w*h},(_,i)=>58+1.23*(i%w)+.69*Math.floor(i/w));
  const out=original.slice();
  let active=0;
  for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
    const index=i=>(y+(i>>3))*w+x+(i&7);
    const c=IMG.dct(Float64Array.from({length:64},(_,i)=>original[index(i)]-128));
    const rounded=c.map((v,i)=>Math.round(v/Q[i])*Q[i]);
    active+=rounded.slice(1).filter(Boolean).length;
    IMG.idct(rounded).forEach((v,i)=>out[index(i)]=v+128);
  }
  return {w,h,original,out,active};
}
const ramp=gradient();
TALK.add({
  title:'Where did the blocks come from?',canvas:true,
  base:{rough:0,grid:0},
  beats:[
    {},
    {rough:1,dur:1950},
    {grid:1,dur:1150}
  ],
  sources:[table],
  draw({g,p}){
    const {original,out,w,h,active}=ramp,s=14,x=128,y=90,Y=v=>803-(v-40)*1.53;
    const stop=w*p.rough;
    function v(i){return mix(original[i],out[i],sat(stop-i%w));}
    for(let i=0;i<w*h;i++){
      const a=Math.round(v(i));g.fillStyle='rgb('+(a-32)+','+(a+8)+','+(a+43)+')';
      g.fillRect(x+(i%w)*s,y+Math.floor(i/w)*s,s+.35,s+.35);
    }
    const row=16,mid=y+(row+.5)*s;
    line(g,x-40,mid,x-6,mid,teal,6);
    line(g,x+w*s+6,mid,x+w*s+40,mid,teal,6);
    if(stop&&stop<w){
      const cursor=x+s*stop;
      line(g,cursor,y,cursor,y+h*s,ink,3);
      dot(g,cursor,Y(v(row*w+Math.floor(stop))),7,ink);
    }
    g.globalAlpha=p.grid*.42;
    for(let j=0;j<=w;j+=8){
      const xx=x+j*s;
      line(g,xx,y,xx,y+h*s,ink);
      line(g,xx,xx<440?622:y+h*s,xx,Y(v(row*w+Math.min(j,w-1)))+31,ink);
    }
    for(let j=0;j<=h;j+=8)line(g,x,y+j*s,x+w*s,y+j*s,ink);
    g.globalAlpha=1;
    for(let j=0;j<w;j++){
      const i=w*row+j;
      line(g,x+j*s,Y(v(i)),x+(j+1)*s,Y(v(i)),teal,4);
      if(j)line(g,x+j*s,Y(v(i-1)),x+j*s,Y(v(i)),teal,4);
    }
    text(g,'Luma across row '+(row+1),x,594,30,teal,'left');
    g.globalAlpha=p.grid;
    line(g,x,59,x+8*s,59,ink,2);
    for(const xx of [x,x+8*s])line(g,xx,51,xx,67,ink,2);
    text(g,'8 pixels',x+56,31,26,ink);
    g.globalAlpha=phase(p.grid,.5,1);
    text(g,active+' surviving detail coefficients',1470,787,39,gold,'right',600);
  }
});

const edge=Float64Array.from({length:64},(_,i)=>i%8<4?50:200),dct=IMG.dct(edge);
TALK.add({
  title:'Why does an edge grow a halo?',canvas:true,
  base:{show:0,k:4},
  beats:[
    {},
    {show:1,dur:1600},
    {demo:{key:'k',seq:[4,1,8,4],dur:4900,round:true}}
  ],
  controls:[{key:'k',label:'Horizontal modes',min:1,max:8,b:2,x:525,y:800}],
  sources:[table],
  draw({g,p}){
    const k=Math.round(p.k),rec=IMG.idct(dct.map((v,i)=>i<k?v:0));
    const x=i=>184+176*i,Y=v=>729-1.79*v;
    const view=edge.map((v,i)=>mix(v,rec[i],p.show));
    const height=Math.max(...view)-200;
    for(let i=0;i<8;i++){
      const v=Math.round(view[i]);
      g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(x(i)-88,91,176.35,158);
    }
    for(const v of [50,200]){
      line(g,96,Y(v),1504,Y(v),dim,2);text(g,v,80,Y(v),27,grey,'right');
    }
    for(const [vals,c,a] of [[edge,teal,1],[view,pink,p.show]]){
      g.globalAlpha=a;
      for(let i=0;i<8;i++){
        const v=vals[i];
        if(i)line(g,x(i-1),Y(vals[i-1]),x(i),Y(v),c,4);
        const outside=v>200.01||v<49.99;
        if(outside)line(g,x(i),Y(v),x(i),Y(v>200?200:50),red,5);
        dot(g,x(i),Y(v),outside?10:8,outside?red:c);
      }
    }
    g.globalAlpha=1;
    text(g,'Source',110,747,29,teal,'left');
    g.globalAlpha=sat(p.show*3-2);
    text(g,k+(k===1?' mode':' modes'),1488,747,29,pink,'right');
    text(g,'Overshoot',1050,562,31,grey,'left');
    text(g,Math.max(0,height).toFixed(1)+' levels',1050,625,49,gold,'left',600);
  }
});

const glyphs=[
  ['11110','10001','10001','11110','10100','10010','10001'],
  ['11111','10000','10000','11110','10000','10000','11111'],
  ['11110','10001','10001','10001','10001','10001','11110']
];
function letters(){

  const fg=[236,37,25],bg=[28,101,241],n=24,m=12;
  const luma=([r,g,b])=>(299*r+587*g+114*b)/1000;
  const raw=Array.from({length:n*m},(_,i)=>{
    const col=i%n-2,row=Math.floor(i/n)-2;
    return glyphs[Math.floor(col/7)]?.[row]?.[col%7]==='1'?fg:bg;
  });
  const show=mode=>{
    const c=cv(n,m),g=c.getContext('2d');
    for(let i=0;i<raw.length;i++){
      const x=i%n,y=Math.floor(i/n),k=n*(y&~1)+(x&~1);
      const Y=luma(raw[i]);
      const color=mode===1?[Y,Y,Y]:mode===2?fg.map((_,j)=>
        (raw[k][j]+raw[k+1][j]+raw[k+n][j]+raw[k+n+1][j])/4):raw[i];
      g.fillStyle='rgb('+color.join(',')+')';g.fillRect(x,y,1,1);
    }
    return c;
  };
  return {original:show(0),mono:show(1),pooled:show(2),fg:luma(fg),bg:luma(bg)};
}
const lettersRGB=letters();
if(lettersRGB.fg!==lettersRGB.bg)throw new Error('The colour-only edge requires equal luma.');
TALK.add({
  title:'Can a colour edge vanish?',canvas:true,
  base:{mono:0,rebuild:0},
  beats:[
    {},
    {mono:1,dur:1730},
    {rebuild:1,dur:1640}
  ],
  sources:[jfif],
  html:()=>h.at(350,786,h.tex('Y_{\\mathrm{red}}=Y_{\\mathrm{blue}}='+lettersRGB.fg.toFixed(3)),{id:'equalY',w:900}),
  draw({g,p,q}){
    g.imageSmoothingEnabled=false;
    const travel=phase(p.rebuild,.1,.68),width=mix(1344,696,travel),x=mix(128,84,travel),y=425-width/4;
    q('#equalY').style.opacity=phase(p.mono,.94,1)*(1-phase(p.rebuild,0,.1));
    g.drawImage(lettersRGB.original,x,y,width,width/2);
    g.globalAlpha=phase(p.mono,0,.64)*(1-phase(p.rebuild,.12,.65));
    g.drawImage(lettersRGB.mono,x,y,width,width/2);
    g.globalAlpha=phase(p.rebuild,.68,1);
    g.drawImage(lettersRGB.pooled,820,251,696,348);
    text(g,'4:4:4',432,677,40,teal);
    text(g,'4:2:0',1168,677,40,pink);
  }
});

TALK.add({
  title:'One more repost',canvas:true,
  base:{n:1,reveal:0},
  beats:[
    {},
    {n:64,dur:4250},
    {reveal:1,dur:1570}
  ],
  sources:[Photos.source('cat'),quality,['Jiang et al., ICCV 2021, Fig. 2, misaligned JPEG grids','https://openaccess.thecvf.com/content/ICCV2021/papers/Jiang_Towards_Flexible_Blind_JPEG_Artifacts_Removal_ICCV_2021_paper.pdf#page=5']],
  draw({g,p}){
    g.imageSmoothingEnabled=false;
    const n=Math.round(p.n),count=n+(n===1?' save':' saves');
    const split=phase(p.reveal,.08,.72);

    for(let j=0;j<2;j++){
      const offset=16+j*((n-1)%8),x=100+j*742;
      g.globalAlpha=1;
      g.drawImage(generations[j][n-1],offset,offset,128,128,x,115,658,658);
      g.globalAlpha=j?phase(split,.32,.58):1;
      text(g,count,mix(800,x+329,split),62,44,ink,'center',600);
      g.globalAlpha=phase(p.reveal,.73,1);
      text(g,j?'Moving grid':'Fixed grid',x+329,823,36,j?pink:teal);
    }
  }
});

TALK.add({
  title:'Can you locate the grid?',canvas:true,
  base:{zoom:0,grid:0},
  beats:[
    {},
    {zoom:1,dur:1820},
    {grid:1,dur:1310}
  ],
  sources:[Photos.source('cat'),quality,table],
  draw({g,p}){
    const im=IMG.jpeg(5,Photos.cat.src).img,x=mix(412,76,phase(p.zoom,.16,.84)),w=776;
    g.imageSmoothingEnabled=false;g.drawImage(im,x,60,w,w);
    const side=w/4,left=x+160*w/512,top=60+w/4;
    if(!p.zoom)return;
    g.globalAlpha=phase(p.zoom,0,.16);g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(left,top,side,side);
    const f=phase(p.zoom,.22,1),a=mix(left,888,f),b=mix(top,128,f),s=mix(side,640,f);
    if(f){
      g.drawImage(im,160,128,128,128,a,b,s,s);g.strokeRect(a,b,s,s);
    }
    g.globalAlpha=.5*p.grid;
    for(let i=1;i<16;i++){
      line(g,a+i*s/16,b,a+i*s/16,b+s,ink,1.5);line(g,a,b+i*s/16,a+s,b+i*s/16,ink,1.5);
    }
    g.globalAlpha=phase(p.grid,.4,1);text(g,'8 × 8 pixels',1208,819,34,ink);
  }
});
})();
