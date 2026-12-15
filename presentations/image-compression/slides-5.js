'use strict';

(() => {
const {h,fmt}=TALK;
TALK.module('Learned compression and fidelity');
const paper=(n,loc)=>['Ballé et al., Nonlinear Transform Coding, IEEE JSTSP 2021\n'+loc,'https://arxiv.org/pdf/2007.03034#page='+n];
const grid=paper(1,'Fig. 1, optimized partitions for a curved source');
const kodak=paper(10,'Fig. 11, Kodak PSNR panel');
const knit=paper(12,'Fig. 14, kodim15 at two nearby rates');
const mentzer=['Mentzer et al., High-Fidelity Generative Image Compression, NeurIPS 2020\nFig. 1, right-hand detail crops','https://arxiv.org/pdf/2006.09965#page=2'];
const shannon=['Shannon, A Mathematical Theory of Communication, §6','https://doi.org/10.1002/j.1538-7305.1948.tb01338.x'];
const pigment={ink:'#f2f0e9',quiet:'#bdbbb5',teal:'#86d8ca',red:'#ff8f87',pink:'#ef9fca',focus:'#ffd54a'};
const unit=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,t)=>a+(b-a)*t;
function label(g,s,x,y,size,col='ink',align='left',weight=400){
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=pigment[col]||col;
  g.font=weight+' '+size+'px "Fira Sans",sans-serif';g.fillText(s,x,y);
}
function line(g,x,y,u,v,col,w=2){
  g.beginPath();g.strokeStyle=col;g.lineWidth=w;g.moveTo(x,y);g.lineTo(u,v);g.stroke();
}
function dot(g,x,y,r,col){
  g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
}
const fig=(f,alt,w)=>'<img src="img/papers/'+f+'.png" alt="'+h.esc(alt)+'" style="width:'+w+'px;height:auto">';

const strip=(()=>{
  let seed=2468;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)+.5)/4294967296;
  const points=[];
  for(let i=0;i<3000;i++){
    const d=Math.sqrt(-2*Math.log(random())),phase=2*Math.PI*random();
    const u=2.2*d*Math.cos(phase),v=.3*d*Math.sin(phase);
    points.push([u,v],[-u,v]);
  }
  return points;
})();

function curve(u,v,bend){
  if(!bend)return [u,v];
  const a=bend*u/4,r=4/bend+v;
  return [r*Math.sin(a),v-2*r*Math.sin(a/2)**2];
}
function priceArc(bend){
  const H=m=>{let h=0;for(const n of m.values()){const p=n/strip.length;h-=p*Math.log2(p);}return h;};
  const hist=[new Map(),new Map(),new Map()];
  let sse=0;
  for(const [u,v] of strip){
    const [x,y]=curve(u,v,bend),i=Math.round(2*x),j=Math.round(2*y);
    const k=[i,j,128*i+j];
    for(let n=0;n<3;n++)hist[n].set(k[n],1+(hist[n].get(k[n])||0));

    if(bend===0||bend===1){
      const [a,b]=curve(u,v,1),[c,d]=curve(i/2,j/2,1-bend);
      sse+=(a-c)**2+(b-d)**2;
    }
  }
  return {bits:[H(hist[0])+H(hist[1]),H(hist[2])],mse:sse/strip.length};
}
const straight=priceArc(1),unrolled=priceArc(0);

const cellU=3.5,cellCount=strip.filter(([u,v])=>Math.round(u*2)===2*cellU&&Math.round(v*2)===0).length;
TALK.add({
  title:'Can a curved grid beat straight rulers?',canvas:true,base:{arc:0},
  beats:[
    {},
    {arc:1,dur:1100},
    {arc:2,dur:2100},
    {arc:3,dur:1900},
    {arc:4,dur:840}
  ],
  sources:[grid,shannon],
  html:()=>h.at(74,29,'Simulation',{cls:'axis'})+
    h.at(1075,593,'<div class="axis">Mean squared distance</div>'+
      '<div class="trace" style="margin-top:14px">Straight grid <span style="float:right">'+straight.mse.toFixed(5)+'</span></div>'+
      '<div class="trace">Curved grid <span style="float:right">'+unrolled.mse.toFixed(5)+'</span></div>',{b:4,w:443}),
  draw({g,p}){
    const intro=unit(p.arc),unroll=unit(p.arc-1),back=unit(p.arc-2);

    const bend=1-unit(unroll/.94),shape=bend+back;
    const scale=mix(54,84,shape),cx=mix(800,545,intro),cy=mix(440,604,shape);
    const screen=(u,v,k)=>{const [x,y]=curve(u,v,k);return [cx+x*scale,cy+y*scale];};
    const bits=bend===0?unrolled.bits:bend===1?straight.bits:priceArc(bend).bits;

    if(intro){
      g.save();g.beginPath();g.rect(34,84,1025,702);g.clip();
      g.strokeStyle='#545753';g.lineWidth=1.1;
      const top=-1.75-4.5*bend;
      g.globalAlpha=.65*intro;
      for(let i=-18;i<=17;i++){
        const u=i*.5+.25;
        line(g,...screen(u,top,back),...screen(u,1.75,back),'#545753',1.15);
      }
      for(let j=-13;j<4;j++){
        const v=j*.5+.25;
        g.globalAlpha=.65*intro*unit(1+(v-top)*2);
        if(!g.globalAlpha)continue;
        g.beginPath();
        for(let i=0;i<=160;i++){
          const pt=screen(-8.75+17.5*i/160,v,back);
          i?g.lineTo(...pt):g.moveTo(...pt);
        }
        g.stroke();
      }
      g.restore();
    }
    const column=unit((intro-.6)/.4)*(1-unit(unroll*5));
    if(column){
      g.globalAlpha=column;
      g.fillStyle='rgba(255,213,74,.12)';
      g.fillRect(cx-.25*scale,84,.5*scale,cy+1.75*scale-84);
      for(const side of [-.25,.25])line(g,cx+side*scale,84,cx+side*scale,cy+1.75*scale,pigment.focus,2);
    }
    g.globalAlpha=1;g.fillStyle='rgba(134,216,202,.65)';
    for(const [u,v] of strip){
      const [x,y]=screen(u,v,shape);
      g.fillRect(x-1.7,y-1.7,3.4,3.4);
    }
    const cell=unit((unroll-.94)/.06);
    if(cell){
      const [x,y]=screen(cellU,0,back);
      g.globalAlpha=cell;
      g.beginPath();
      for(const sign of [-1,1])for(let i=0;i<=20;i++){
        g.lineTo(...screen(cellU+sign*(.25-i/40),.25*sign,back));
      }
      g.closePath();g.strokeStyle=pigment.focus;g.lineWidth=3.5;g.stroke();
      dot(g,x,y,9,'#111');dot(g,x,y,6,'#ef3599');
      const lx=mix(x,585,back),ly=mix(y-172,244,back);
      const norm=Math.hypot(lx-x,ly-y);
      line(g,lx,ly+61,x+(lx-x)*.44*scale/norm,y+(ly-y)*.44*scale/norm,pigment.focus,2);
      label(g,cellCount+' pairs',lx,ly,34,'focus','center',600);
      label(g,'1 decoder output',lx,ly+37,27,'ink','center');
    }
    g.globalAlpha=unit((intro-.58)/.42);
    label(g,'Ideal average cost',1075,126,35);
    for(let i=0;i<2;i++){
      const y=211+i*188;
      label(g,i?'Joint code':'Separate codes',1075,y,30,'quiet');
      label(g,bits[i].toFixed(2)+' bits per pair',1075,y+55,44,i?'teal':'pink','left',600);
      g.fillStyle='#393a3a';g.fillRect(1075,y+95,straight.bits[0]*66,19);
      g.fillStyle=i?pigment.teal:pigment.pink;g.fillRect(1075,y+95,bits[i]*66,19);
    }
  }
});
TALK.add({
  title:'Learned quantization boundaries',beats:[
    {},
    {dur:1600}
  ],
  sources:[grid],
  credits:[['Ballé et al., Fig. 1. Both original panels, registered wipe.','CC BY 4.0',grid[1]]],
  html:()=>h.at(70,63,fig('ntc_fig1_linear','Optimized linear code with straight grid lines over a curved density',960))+
    h.at(70,63,fig('ntc_fig1_nonlinear','Nonlinear code with curved boundaries around the same density',960),{cls:'sweep',b:1})+
    h.at(1094,300,'Linear transform',{cls:'big',e:1})+
    h.at(1094,300,'Nonlinear transform',{cls:'big pink',b:1})+
    h.at(1094,432,'<span style="display:inline-block;width:20px;height:20px;background:#fce525;margin-right:16px"></span>High input density')+
    h.at(1094,491,'<span style="display:inline-block;width:20px;height:20px;background:#ef3599;border-radius:50%;margin-right:16px"></span>Decoder output')
});
contextExperiment();

const trainSource=['Ballé, Laparra & Simoncelli, ICLR 2017\nEnd-to-end Optimized Image Compression, §§2–3','https://arxiv.org/pdf/1611.01704#page=4'];
const tex=(s,size='')=>h.tex(s,{cls:size});
TALK.add({
  title:'A learned image codec',canvas:true,
  base:{learn:0,r:0,d:0},
  beats:[
    {},
    {learn:1,dur:1200},
    {r:1,dur:840},
    {d:1,dur:950}
  ],
  sources:[trainSource,paper(9,'Fig. 10, analysis and synthesis with conditional coding'),['ITU-T T.81, Annex F, sequential DCT coding','https://www.w3.org/Graphics/JPEG/itu-t81.pdf'],['NASA, Eileen Collins portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut']],
  html:()=>h.at(70,65,'JPEG',{cls:'trace teal',e:1})+h.at(70,65,'Learned codec',{cls:'trace pink',b:1})+
    ['Input','Transform','Rounded','Recovered','Output'].map((s,i)=>h.at(i*344+1,217,s,{cls:'axis',w:240,align:'center'})).join('')+
    ['x', 'y','\\hat y','\\hat y','\\hat x'].map((s,i)=>h.at(67+344*i,278,tex(s,'lg'),{w:108,style:'display:flex;justify-content:center'})).join('')+
    [ ['DCT and scale','Encoder network'],['Round','Round'],['Huffman coding','Learned probabilities'],['Rescale and invert','Decoder network'] ].map(([a,b],i)=>
      h.at(144+344*i,362,a,{w:298,align:'center',...(a===b?{}:{e:1})})+
      (a===b?'':h.at(144+344*i,362,b,{w:298,align:'center',cls:'pink',b:1}))).join('')+
    h.at(846,264,'Lossless',{w:260,align:'center',cls:'axis'})+
    h.at(275,577,tex('L=\\underbrace{\\textcolor{#86d8ca}{\\mathbb E[-\\log_2 p(\\hat y)]}}_{\\text{average ideal bits}}','lg'),{id:'bitTerm'})+
    h.at(747,577,tex('+\\;\\lambda\\,\\underbrace{\\textcolor{#ef9fca}{\\mathbb E\\lVert x-\\hat x\\rVert^2}}_{\\text{average squared error}}','lg'),{id:'errorTerm'}),
  draw({g,p,q}){
    if(p.learn<1){
      const {original}=singlePixel(),y=IMG.dct(original.tile.map(v=>v-128))[1]/IMG.qtable(50)[1];
      g.save();g.globalAlpha=unit(1-p.learn*3);
      IMG.drawBlock(g,original.tile,49,531,18);IMG.drawBlock(g,original.image,1425,531,18);
      label(g,'First horizontal detail',463,525,26,'quiet','center');
      for(const [x,v] of [[465,y.toFixed(2)],[809,original.coeff[1]],[1153,original.coeff[1]]]){
        label(g,fmt.minus(v),x,603,65,x===465?'ink':'teal','center',600);
      }
      g.restore();
    }
    q('#bitTerm').style.opacity=unit((p.r-.35)/.65);
    q('#errorTerm').style.opacity=unit((p.d-.35)/.65);
    for(let i=0;i<4;i++){
      const x=167+i*344,y=314,c=i===1?pigment.ink:'rgb('+[134,216,202].map((v,j)=>Math.round(mix(v,[239,159,202][j],p.learn))).join(',')+')';
      line(g,x,y,x+248,y,c,2.5);
      for(let j of [-1,1])line(g,x+233,y+j*8,x+248,y,c,2.5);
    }
    if(p.r){
      g.globalAlpha=unit(3*p.r);g.strokeStyle=pigment.teal;g.lineWidth=3;
      g.setLineDash([700,700]);g.lineDashOffset=700*(1-p.r);
      g.beginPath();g.moveTo(976,425);g.bezierCurveTo(976,513,535,455,535,557);g.stroke();
    }
    if(p.d){
      g.globalAlpha=unit(3*p.d);g.strokeStyle=pigment.pink;g.lineWidth=3;
      g.setLineDash([550,550]);g.lineDashOffset=550*(1-p.d);
      g.beginPath();g.moveTo(1496,365);g.bezierCurveTo(1496,543,1120,456,1120,557);g.stroke();
    }
  }
});
TALK.add({
  title:'Training through a rounding step',canvas:true,
  base:{move:0,noise:0,second:0},
  beats:[
    {},
    {move:1,dur:1150},
    {noise:1,dur:1100},
    {second:1,dur:1250}
  ],
  sources:[trainSource],
  html:()=>h.at(958,86,'Encoding',{cls:'axis'})+
    h.at(958,143,tex('\\textcolor{#86d8ca}{\\hat y=\\operatorname{round}(y)}'))+
    h.at(958,243,tex('\\frac{d\\hat y}{dy}=0\\ \\text{away from jumps}','sm'),{id:'flatSlope'})+
    h.at(958,401,'Training only',{cls:'axis',b:2})+
    h.at(958,458,tex('\\textcolor{#ef9fca}{\\tilde y=y+u}'),{b:2})+
    h.at(958,555,tex('u\\sim\\mathcal U[-\\tfrac12,\\tfrac12]','sm'),{b:2})+
    h.at(958,665,tex('\\frac{d\\tilde y}{dy}=1\\ \\text{for fixed }u','sm'),{id:'noiseSlope'})+
    h.at(487,154,tex('\\textcolor{#ef9fca}{u=0.2}','sm'),{id:'drawnNoise'}),
  draw({g,p,q}){
    q('#flatSlope').style.opacity=unit((p.move-.73)/.27);
    q('#noiseSlope').style.opacity=unit((p.second-.73)/.27);
    const X=x=>160+x*220,Y=y=>745-y*202;
    for(let i=0;i<=3;i++){
      line(g,X(0),Y(i),X(3),Y(i),'#383838',1.6);label(g,i,X(0)-35,Y(i),27,'quiet','center');
      line(g,X(i),Y(0),X(i),Y(3),'#383838',1.6);label(g,i,X(i),Y(0)+37,27,'quiet','center');
    }
    label(g,'Output',128,80,28);label(g,'Input',854,745,28);
    const x=.67+.66*unit(p.move*(1-unit(p.noise*1.55))+p.second);
    const noise=unit((p.noise-.47)/.53);
    g.save();g.beginPath();g.rect(X(0),Y(3),660,606);g.clip();
    g.globalAlpha=noise;g.fillStyle='rgba(239,159,202,.18)';g.beginPath();
    for(let [a,b] of [[0,-.5],[3,2.5],[3,3.5],[0,.5]])g.lineTo(X(a),Y(b));
    g.fill();line(g,X(0),Y(.2),X(3),Y(3.2),pigment.pink,4);
    g.restore();
    for(let j=0;j<=3;j++)line(g,X(Math.max(0,j-.5)),Y(j),X(Math.min(3,j+.5)),Y(j),pigment.teal,6);
    g.setLineDash([7,7]);line(g,X(x),Y(0),X(x),Y(Math.max(1,(x+.2)*noise)),pigment.quiet,2);g.setLineDash([]);
    dot(g,X(x),Y(1),11,pigment.teal);
    dot(g,X(x),Y(0),9,pigment.focus);
    g.globalAlpha=noise;
    dot(g,X(x),Y(x+.2),10,pigment.pink);
    q('#drawnNoise').style.opacity=noise;
  }
});
TALK.add({
  title:'Comparing Kodak reconstructions at a fixed rate',base:{pin:0,gap:0},followLabels:true,
  beats:[
    {},
    {pin:1,dur:840},
    {gap:1,dur:1500}
  ],
  sources:[kodak],
  credits:[['Ballé et al., Fig. 11. Kodak PSNR panel with lecture cursor.','CC BY 4.0',kodak[1]]],
  html:()=>h.at(62,78,fig('ntc_fig11_kodak_psnr','Original Kodak PSNR curves for JPEG, BPG and four learned entropy models',1089))+
    h.at(1200,145,'Kodak',{cls:'big'})+
    h.at(1200,205,'0.50 bits per pixel',{cls:'axis'})+
    h.at(1200,315,'<div class="axis">JPEG 4:2:0</div><div class="big">≈ 28.7 dB</div>',{id:'jpegRead'})+
    h.at(1200,450,'<div class="axis">FA + channel BA</div><div class="big">≈ 33.8 dB</div>',{id:'learnedRead'})+
    h.at(1200,606,'<div class="axis">PSNR gain over JPEG</div><div class="metric acc">≈ 5 dB</div>',{id:'gain'})+
    '<svg class="full" viewBox="0 0 1600 900"><g transform="translate(62 78) scale(.825)" fill="none" stroke="#592079" stroke-width="5"><path id="pin" stroke-dasharray="8 7"/><path id="gap"/><circle id="bottom" cx="442" cy="680" r="12"/><circle id="top" cx="442" cy="411" r="12"/></g></svg>',
  draw({p,q}){
    q('#pin').setAttribute('d','M442,774V'+mix(774,680,p.pin));
    q('#gap').setAttribute('d','M442,680V'+mix(680,411,p.gap));
    q('#bottom').style.opacity=unit((p.pin-.80)*5);
    q('#top').style.opacity=unit((p.gap-.80)*5);
    q('#jpegRead').style.opacity=unit((p.pin-.74)/.26);
    q('#learnedRead').style.opacity=unit((p.gap-.75)/.2);
    q('#gain').style.opacity=unit((p.gap-.90)*10);
  }
});
TALK.add({
  title:'Texture at a tight bit budget',base:{rates:0},canvas:true,
  beats:[
    {},
    {rates:1,dur:800}
  ],
  sources:[knit],credits:[['Ballé et al., Fig. 14. Both kodim15 reconstructions and original insets.','CC BY 4.0',knit[1]]],
  html:()=>h.at(80,27,fig('ntc_fig14_kodim15','Two reconstructions of kodim15 with magnified crops of an eye and a knitted sleeve',1440))+
    h.at(80,760,'BPG at 0.0738 bits per pixel',{b:1,w:700,align:'center'})+
    h.at(820,760,'Learned codec at 0.0713 bits per pixel',{b:1,w:700,align:'center',cls:'pink'}),
  draw({g,p}){
    for(const [i,rate] of [.0738,.0713].entries()){
      g.globalAlpha=p.rates;g.fillStyle='#393a3a';
      g.fillRect(113+i*740,815,634,9);
      g.fillStyle=i?pigment.pink:pigment.teal;
      g.fillRect(113+i*740,815,634*rate/.0738,9);
    }
  }
});

let comparison;
function cropSamples(){
  if(comparison)return comparison;
  const cat=Photos.cat.src,packed=StorageDemo.encode(5);
  function crop(source,title,bytes){
    const im=document.createElement('canvas');im.width=256;im.height=174;
    const g=im.getContext('2d');
    g.drawImage(source,48,80,256,174,0,0,256,174);
    const pixels=g.getImageData(0,0,256,174).data;
    const rgb=Array.from(g.getImageData(175,105,1,1).data.slice(0,3));
    return {im,title,bpp:bytes?(8*bytes/(512*512)).toFixed(3):null,pixels,rgb};
  }
  const jpeg=quality=>{
    const encoded=IMG.jpeg(quality,cat);
    return crop(encoded.img,'JPEG '+quality,encoded.bytes);
  };
  const original=crop(cat,'Original');
  const rows=[jpeg(50),original,jpeg(95),crop(packed.image,'PCA 5',packed.bytes)];
  for(const row of rows){
    if(row===original)continue;
    let sse=0;
    for(let i=0;i<row.pixels.length;i+=4)
      for(let channel=0;channel<3;channel++)
        sse+=(row.pixels[i+channel]-original.pixels[i+channel])**2;
    row.psnr=10*Math.log10(255**2*256*174*3/sse);
  }
  const best=Math.max(...rows.filter(row=>row.bpp).map(row=>row.psnr));
  for(const row of rows)row.best=row.psnr===best;
  comparison=rows;
  return rows;
}
TALK.add({
  title:'Which crop is the original?',canvas:true,
  base:{zoom:0,check:0},
  beats:[
    {},
    {},
    {dur:850},
    {zoom:1,dur:1800},
    {check:1,dur:890}
  ],
  sources:[Photos.source('cat'),['PCA encoder and decoder','storage.js'],mentzer,['Blau & Michaeli, ICML 2019, §3\nThe rate–distortion–perception tradeoff','https://arxiv.org/pdf/1901.07821#page=3']],
  html:()=>cropSamples().map((s,i)=>{
    const x=580+(i%2)*746,y=57+(i>>1)*395;
    return h.at(x,y+132,'ABCD'[i],{cls:'huge',e:1})+
      h.at(x,y+24,'ABCD'[i]+' &nbsp;'+s.title,{id:'who'+i,cls:'trace '+(i===0?'pink':'ink'),b:1,e:3})+
      (s.bpp?h.at(x,y+93,'<div class="axis">Whole image</div>'+s.bpp+' bits/pixel',{id:'size'+i,b:1,e:3})+
        h.at(x,y+198,'<div class="axis">Crop PSNR</div><div class="trace '+(s.best?'acc':'')+'">'+s.psnr.toFixed(1)+' dB</div>',{id:'score'+i,b:2,e:3}):'');
  }).join(''),
  draw({g,p,q}){
    for(const [i,s] of cropSamples().entries()){
      const im=s.im;
      for(const k of ['who','size','score']){const el=q('#'+k+i);if(el)el.style.filter='opacity('+unit(1-p.zoom/.28)+')';}

      const t=unit((p.zoom-.29)/.71),w=mix(480,704,t),height=w*174/256;
      const x=(i%2)*746+mix(82,75,t),y=57+395*(i>>1)+t*93;
      g.globalAlpha=i<2?1:1-unit(p.zoom*5);
      if(!g.globalAlpha)continue;
      const z=unit((t-.12)/.88),scale=4**z,sx=143.5*(1-1/scale)*4/3,sy=83.75*(1-1/scale)*4/3;
      g.save();g.beginPath();g.rect(x,y,w,height);g.clip();g.imageSmoothingEnabled=false;
      g.drawImage(im,x-sx*w*scale/256,y-sy*w*scale/256,w*scale,height*scale);
      g.restore();
      if(i>1)continue;

      const step=w*scale/256;
      g.globalAlpha=unit((p.zoom-.06)/.17)*unit((1-z)*4);
      g.strokeStyle=pigment.focus;g.lineWidth=2.5;
      g.strokeRect(x+(143.5-sx)*step,y+(83.75-sy)*step,64*step,43.5*step);
      g.globalAlpha=unit((t-.58)/.42);
      label(g,'AB'[i]+'   '+s.title,x,99,39,i===0?'pink':'ink');
      g.globalAlpha=p.check;
      g.strokeStyle=pigment.focus;g.lineWidth=3;
      g.strokeRect(x+(175-sx)*step-3,y+(105-sy)*step-3,step+6,step+6);
      g.globalAlpha=unit((p.check-.33)/.67);
      g.fillStyle='rgb('+s.rgb.join(',')+')';g.fillRect(x,686,73,73);
      label(g,'RGB ('+s.rgb.join(', ')+')',x+99,724,42);
    }
  }
});

let ambiguity;
function singlePixel(){
  if(ambiguity)return ambiguity;
  const at=TALK.shared?.HID??28,src=IMG.runBlock(),Q=IMG.qtable(50);
  const encode=a=>IMG.dct(a.map(v=>v-128)).map((w,i)=>Math.round(w/Q[i]));
  const ref=encode(src);
  function test(v){
    const tile=src.slice();tile[at]=v;
    const coeff=encode(tile);
    const image=IMG.idct(coeff.map((w,i)=>w*Q[i])).map(v=>Math.max(0,Math.min(255,Math.round(v+128))));
    const changed=coeff.reduce((n,w,i)=>n+(w!==ref[i]),0);
    return {v,tile,coeff,image,changed};
  }
  const candidates=Array.from({length:256},(_,k)=>test(k));
  const same=candidates.filter(c=>!c.changed);
  return ambiguity={at,original:test(src[at]),candidates,same};
}
TALK.add({
  title:'Can the decoder recover the missing pixel?',canvas:true,
  base:{move:0,level:140,edit:0,search:0},
  beats:[
    {},
    {move:1,dur:1000},
    {edit:1,demo:{key:'level',seq:[140,129,176,166],round:true,dur:4200}},
    {search:1,level:166,dur:2200}
  ],
  sources:[['NASA, Eileen Collins portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'],['ITU-T T.81, Annex F, sequential DCT coding','https://www.w3.org/Graphics/JPEG/itu-t81.pdf']],
  controls:[{key:'level',label:'Input luma',min:129,max:176,x:105,y:765,b:2,e:3}],
  html:()=>'',
  draw({g,p}){
    const {at,original,candidates,same}=singlePixel();
    const e=unit(p.search*3.7),leave=unit(1-p.search*5);

    const first=same[0].v,end=same.at(-1).v+1;
    const tested=Math.floor(first*unit((p.search-.26)/.14)+
      (end-first)*unit((p.search-.4)/.43)+(256-end)*unit((p.search-.83)/.1));
    const matching=same.filter(s=>s.v<tested);
    const restore=unit((p.search-.09)/.15);
    const n=Math.round(mix(p.level,original.v,restore));
    const c=p.edit<.002||restore===1?original:candidates[n];
    const width=mix(66,49,e),y=mix(159,109,e);
    const pos=[mix(536,111,unit(p.move/.72))+22*e,978+97*e];
    const values=[c.tile,c.image];
    for(let i=0;i<2;i++){
      const x=pos[i];
      g.globalAlpha=i?unit((p.move-.85)/.15):1;
      if(!g.globalAlpha)continue;
      IMG.drawBlock(g,values[i],x,y,width);
      const px=x+(at%8)*width,py=y+(at>>3)*width;
      g.strokeStyle=pigment.focus;g.lineWidth=4;g.strokeRect(px,py,width,width);
      const v=values[i][at];
      label(g,(i?'Decoded luma  ':restore===1?'Original luma  ':'Input luma  ')+(i||Number.isInteger(v)?v:v.toFixed(1)),x,y-48,36);
    }
    g.globalAlpha=unit((p.move-.72)/.18)*leave;
    if(g.globalAlpha){
      const dx=656,dy=264,size=36;
      label(g,'Quantized DCT',799,214,27,'quiet','center');
      for(let j=0;j<64;j++){
        const changed=c.coeff[j]!==original.coeff[j];
        const u=dx+(j%8)*size,v=dy+(j>>3)*size;
        g.fillStyle=changed?pigment.red:c.coeff[j]?pigment.teal:'#323839';
        g.fillRect(u,v,size-2,size-2);
        if(c.coeff[j]||changed)label(g,fmt.minus(c.coeff[j]),u+17,v+17,19,'#111','center',600);
      }
      if(p.edit){
        g.globalAlpha*=p.edit;
        label(g,c.changed+' changed',799,599,30,c.changed?'red':'teal','center');
      }
    }
    g.globalAlpha=unit((p.search-.25)/.08);
    if(!g.globalAlpha)return;
    const base=121,step=5.3;
    label(g,'Whole input levels',base,565,27,'quiet');
    label(g,'63 other lumas fixed at full precision',1480,565,27,'quiet','right');
    for(let i=0;i<256;i++){
      const hit=i<tested&&!candidates[i].changed;
      g.fillStyle=i>=tested?'#333536':hit?pigment.focus:'#707771';
      g.fillRect(base+i*step,hit?594:609,3.9,hit?52:22);
    }
    label(g,'0',base,676,24,'quiet','center');
    label(g,'255',base+255*step,676,24,'quiet','center');
    if(matching.length){
      label(g,matching.length===1?matching[0].v:matching[0].v+'–'+matching.at(-1).v,base+(matching[0].v+matching.at(-1).v)*step/2,678,27,'focus','center');
    }
    label(g,matching.length+(tested===256?' possible levels':matching.length===1?' match so far':' matches so far'),800,243,44,'focus','center',600);
    label(g,'Same 64 quantized values',800,306,30,'ink','center');

    const dx=420/same.length;
    for(const [i,s] of matching.entries()){
      g.fillStyle='rgb('+[s.v,s.v,s.v].join(',')+')';
      g.fillRect(590+dx*i,358,dx-1,50);
    }
    g.globalAlpha=unit((p.search-.93)/.07);
    label(g,'The code cannot identify the original pixel.',800,776,49,'ink','center',600);
  }
});
})();
