'use strict';
(() => {
const {h,fmt}=TALK;
const ink='#f2f0e9',grey='#bdbbb5',teal='#86d8ca',pink='#ef9fca',gold='#ffd54a',red='#ff8f87';
const sat=t=>Math.min(1,Math.max(0,t)),mix=(x,y,t)=>x+(y-x)*t;
const phase=(t,start,end)=>sat((t-start)/(end-start));
function text(g,s,x,y,size=32,color=ink,align='center',weight=400){
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
  g.font=weight+' '+size+'px "Fira Sans"';g.fillText(String(s),x,y);
}
function line(g,x,y,u,v,c,w=2){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
}
const jfif=['JFIF 1.02, full-range colour conversion','https://www.w3.org/Graphics/JPEG/jfif.pdf#page=4'];
const stanford=['Stanford CS348V, JPEG coding steps, slide 24','https://graphics.stanford.edu/courses/cs348v-18-winter/lectures/06_compression.pdf#page=24'];
const table=['ITU-T T.81, Annex K, Tables K.1 and K.2','https://www.w3.org/Graphics/JPEG/itu-t81.pdf#page=147'];
const scale=['libjpeg-turbo, jpeg_quality_scaling and jpeg_add_quant_table','https://github.com/libjpeg-turbo/libjpeg-turbo/blob/main/src/jcparam.c'];
const ac=['ITU-T T.81 §F.1.2.2, AC runs, magnitude categories and suffixes','https://www.w3.org/Graphics/JPEG/itu-t81.pdf#page=93'];
const nasa=['NASA portrait via scikit-image','https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.astronaut'];
const mit=['MIT 6.661, prefix codes and entropy, lecture 16, p. 2','https://ocw.mit.edu/courses/6-661-receivers-antennas-and-signals-spring-2003/c7cfd1ceef70e38a0ac5a0090763e8da_lecture16.pdf#page=2'];
const hf=['Huffman (1952), A Method for the Construction of Minimum-Redundancy Codes','https://doi.org/10.1109/JRPROC.1952.273898'];
TALK.module('From the photograph to the bitstream');

let planes;
function split(){
  if(planes)return planes;
  const {Y,rgba}=Photos.coffee;
  const cb=Y.map((y,i)=>(rgba[4*i+2]-y)/1.772),cr=Y.map((y,i)=>(rgba[4*i]-y)/1.402);
  const panel=(y,b,r)=>{
    const c=document.createElement('canvas');c.width=c.height=512;
    const ctx=c.getContext('2d'),im=ctx.createImageData(512,512);
    for(let i=0;i<Y.length;i++){
      const v=y?y[i]:128,R=v+1.402*(r?r[i]:0),B=v+1.772*(b?b[i]:0);
      im.data[4*i]=R;im.data[4*i+1]=(v-.299*R-.114*B)/.587;
      im.data[4*i+2]=B;im.data[4*i+3]=255;
    }
    ctx.putImageData(im,0,0);return c;
  };
  const pool=a=>{
    const z=new Float32Array(a.length);
    for(let i=0;i<a.length;i+=2){
      if(i&512)continue;
      z[i]=z[i+1]=z[i+512]=z[i+513]=(a[i]+a[i+1]+a[i+512]+a[i+513])/4;
    }
    return z;
  };
  const roughness=a=>{
    let s=0;for(let i=0;i<a.length;i++)if(i&511)s+=Math.abs(a[i]-a[i-1]);
    return s/(512*511);
  };
  return planes={pics:[panel(Y),panel(null,cb),panel(null,null,cr)],rough:[Y,cb,cr].map(roughness),out:panel(Y,pool(cb),pool(cr))};
}
const coffee={
  canvas:true,continuous:'coffee',base:{pull:0,math:0,bars:0,count:0,shrink:0,compare:0},
  sources:[Photos.source('coffee'),jfif,stanford],
  html:()=>h.at(0,702,h.tex('Y=0.299R+0.587G+0.114B',{cls:'lg'}),{id:'luma',w:1600,style:'opacity:0'}),
  draw({g,p,q}){
    const {pics,rough,out}=split(),src=Photos.coffee.src;
    const {pull,shrink,compare}=p,d=phase(pull,.14,.93),fade=1-phase(compare,0,.27);
    const labels=['Luma','Blue difference','Red difference'];
    q('#luma').style.opacity=p.math*sat(1-2.5*p.bars);
    const b=phase(p.bars,.4,.88)*(1-phase(p.count,0,.46)),sh=phase(p.count,.5,1);
    const zoom=phase(compare,.26,.84),colour=phase(compare,.14,.56);
    const n=Math.round(512*(1-shrink*.5));
    g.imageSmoothingQuality='high';
    for(let i=2;i>=0;i--){
      const w=mix(770,452,pull)*(i?n/512:1);
      const x=mix(800,301+499*i,d)-w/2,y=mix(436,311,pull)-w/2;
      if(i){
        g.globalAlpha=phase(pull,.18,.93)*fade;
        g.drawImage(pics[i],x,y,w,w);
      }else{

        const side=mix(512,192,zoom),size=mix(w,692,zoom);
        const frame=[230*zoom,160*zoom,side,side,mix(x,92,zoom),mix(y,76,zoom),size,size];
        g.imageSmoothingEnabled=!compare;
        g.globalAlpha=1;g.drawImage(src,...frame);
        g.globalAlpha=pull*(1-colour);g.drawImage(pics[0],...frame);
      }
      g.globalAlpha=fade*phase(pull,.91,1);
      text(g,labels[i],x+w/2,590,34);
      if(b>0){
        g.globalAlpha=b;
        g.fillStyle=teal;g.fillRect(x,653,320*rough[i]*b/Math.max(...rough),18);
        g.globalAlpha=phase(p.bars,.88,1)*(1-phase(p.count,0,.32));
        text(g,rough[i].toFixed(2),x+452,662,36,ink,'right',600);
      }
      if(sh>0){
        g.globalAlpha=sh*fade;
        const side=i?n:512;
        text(g,side+' × '+side,x+w/2,652,36,i?pink:teal);
      }
    }
    if(b){g.globalAlpha=b;text(g,'Mean absolute change between horizontal neighbours',800,770,32,grey);}
    if(sh){
      g.globalAlpha=fade*sh;
      text(g,fmt.n(512**2+2*n*n)+' samples',800,774,53,gold,'center',600);
    }
    if(compare){
      g.globalAlpha=phase(compare,.72,1);
      g.drawImage(out,230,160,192,192,820,76,692,692);
      g.globalAlpha=phase(compare,.8,1);
      text(g,'4:4:4',438,816,38,teal);
      text(g,'4:2:0',1166,816,38,pink);
    }
  }
};
TALK.add({...coffee,title:'Where does the texture live?',beats:[
    {},
    {pull:1,dur:1650},
    {math:1,dur:620},
    {math:0,bars:1,dur:1360}
  ]});
TALK.add({...coffee,title:'What survives half-resolution colour?',base:{...coffee.base,pull:1},
  beats:[
    {count:1,dur:900},
    {shrink:1,dur:1550},
    {compare:1,dur:2100}
  ]});

const panels=new Map();
function tower(fine,a){
  const key=(fine?100:0)+a;
  if(panels.has(key))return panels.get(key);
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const ctx=cv.getContext('2d'),im=ctx.createImageData(256,256),coeff=new Float64Array(64);
  coeff[fine?63:0]=a;
  const e=IMG.idct(coeff);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const sign=((x>>3)+(y>>3))%2?1:-1;
    const v=Photos.rocket.Y[(216+y)*512+88+x]+sign*e[8*(y%8)+x%8],k=4*(256*y+x);
    im.data[k]=im.data[k+1]=im.data[k+2]=v;im.data[k+3]=255;
  }
  ctx.putImageData(im,0,0);panels.set(key,cv);return cv;
}
TALK.add({
  title:'Can equal errors look different?',canvas:true,
  base:{a:0,reveal:0},
  beats:[
    {},
    {demo:{key:'a',seq:[0,64,40],dur:3300,round:true}},
    {reveal:1,dur:680,inspect:'a'}
  ],
  controls:[{key:'a',label:'Coefficient change',min:0,max:64,b:2,x:95,y:792}],
  sources:[Photos.source('rocket'),table],
  draw({g,p}){
    const a=Math.round(p.a);g.imageSmoothingEnabled=false;
    for(let i=0;i<2;i++){
      const x=104+720*i;g.globalAlpha=1;
      g.drawImage(tower(i,a),x,102,640,640);
      g.globalAlpha=p.reveal;
      const v=new Float64Array(64);v[i?63:0]=1;
      IMG.drawBlock(g,IMG.idct(v).map(t=>128+480*t),x,22,8);
      text(g,i?'Finest pattern':'Constant pattern',x+88,56,31,ink,'left');
    }
    g.globalAlpha=p.reveal;
    text(g,'RMS error in both before clipping',765,808,30,grey,'left');
    text(g,(a/8).toFixed(2)+' levels',1480,808,43,gold,'right',600);
  }
});

const gridX=102,gridY=140,cell=74;
const pos=i=>[gridX+(i%8+.5)*cell,gridY+((i>>3)+.5)*cell];
const chip=j=>[123+90*(j%16),211+88*Math.floor(j/16)];
function square(g,x,y,w,n,hot=false){
  g.fillStyle=hot?gold:n?teal:'#222626';g.fillRect(x-w/2,y-w/2,w,w);
  text(g,fmt.minus(n),x,y+1,30,n?'#111':'#9ba4a2','center',n?600:400);
}
const track={
  continuous:'jpeg-coefficient',canvas:true,base:{t:0,q:50,manual:0},
  controls:[{key:'q',label:'JPEG quality',min:1,max:100,x:115,y:800}],
  html:()=>{
    const co=IMG.dct(IMG.runBlock().map(v=>v-128))[1],div=IMG.qtable(50)[1],n=Math.round(co/div);
    return h.at(770,203,h.tex('\\operatorname{round}\\!\\left(\\dfrac{'+co.toFixed(2)+'}{'+div+'}\\right)\\!=\\!\\textcolor{#ffd54a}{'+n+'}',{cls:'lg'}),{id:'divide',w:740})+
      h.at(770,390,h.tex(n+'\\times'+div+'=\\textcolor{#ff8f87}{'+n*div+'}',{cls:'lg'}),{id:'multiply',w:740});
  },
  draw({g,p,q}){
    const {t}=p,at=i=>sat(t-i+1),off=i=>1-at(i);
    const control=document.querySelector('#controls .ctl');
    const manual=p.manual*(1-phase(t,5,5.12));
    control.style.opacity=manual;control.inert=manual<.05||t>5;

    const quality=mix(p.q,50,phase(t,5.12,5.22));
    const co=IMG.dct(IMG.runBlock().map(v=>v-128)),Q=IMG.qtable(quality);
    const nums=co.map((v,i)=>Math.round(v/Q[i])),nz=nums.filter(v=>v).length;
    const seq=IMG.ZZ.map(i=>nums[i]),last=seq.findLastIndex(v=>v);
    const u=at(3),a=at(4),toRow=at(7),fold=at(8);
    const focus=IMG.qtable(50)[1],n=Math.round(co[1]/focus),back=n*focus;
    const math=sat(at(1)*1.8-.8)*sat(1-u*2.5);
    q('#divide').style.opacity=math;
    q('#multiply').style.opacity=phase(at(2),.48,1)*sat(1-u*3);
    if(t<7){
      g.globalAlpha=off(7)*Math.abs(1-2*a);
      text(g,a>.5?'Quantized coefficients':'DCT coefficients',gridX,86,31,grey,'left');
      const disappear=1-sat(a*2);
      if(disappear){
        g.globalAlpha=disappear;
        IMG.drawNums(g,co,gridX,gridY,cell,{size:28,fill:(i,v)=>i===1?gold:'rgba(134,216,202,'+Math.min(.55,Math.abs(v)/130)+')',color:i=>i===1?'#111':ink});
        g.globalAlpha=sat(1-2.5*at(1));
        IMG.drawBlock(g,IMG.runBlock(),934,216,55);
        g.globalAlpha=math;
        const mid=1140,X=v=>mid+(v-back)*32;
        g.fillStyle='#245750';g.fillRect(X(back-focus/2),604,focus*32,38);
        line(g,785,623,1495,623,grey);
        for(let j=-1;j<=1;j++){
          const x=X(back+j*focus);
          line(g,x,608,x,638,ink,3);text(g,fmt.minus(back+j*focus),x,674,30,ink);
        }
        const xx=X(mix(co[1],back,phase(at(2),0,.86)));
        line(g,X(co[1]),573,X(co[1]),604,gold,3);
        text(g,fmt.minus(co[1].toFixed(2)),X(co[1]),546,29,gold);
        g.beginPath();g.arc(xx,623,11,0,7);g.fillStyle=at(2)>.86?red:gold;g.fill();
      }
      const right=sat(u*1.8-.8)*sat(1-2.4*at(6));
      if(right){
        g.globalAlpha=right;
        text(g,'Quantization steps',898,86,31,grey,'left');
        IMG.drawNums(g,Q,898,gridY,cell,{size:28,fill:(i,v)=>'rgba(239,159,202,'+Math.min(.45,v/240)+')'});
        g.strokeStyle=gold;g.lineWidth=4;g.globalAlpha=right*off(4);
        g.strokeRect(898+cell+2,gridY+2,cell-4,cell-4);
      }
      const val=sat(2*a-1);
      if(val){
        g.globalAlpha=1;
        for(let j=0;j<64;j++){
          const i=IMG.ZZ[j],[x,y]=pos(i);

          const move=sat((toRow-.23)/.46),focus=j===1;
          const remain=sat(1-toRow*3),enter=sat((toRow-.44)*7-j*.043);
          g.globalAlpha=val*(focus?1:Math.max(remain,enter));
          const f=focus?move:enter>0?1:0;
          square(g,mix(x,chip(j)[0],f),mix(y,chip(j)[1],f),cell-5,nums[i],focus&&t<5);
          if(j<nz){

            g.globalAlpha=at(5)*sat(1-4*at(6));
            const inPrefix=k=>IMG.ZZ.indexOf(k)<nz;
            const l=x-cell/2,r=x+cell/2,top=y-cell/2,bottom=y+cell/2;
            if(i<8||!inPrefix(i-8))line(g,l,top,r,top,pink,5);
            if(i>=56||!inPrefix(i+8))line(g,l,bottom,r,bottom,pink,5);
            if(i%8===0||!inPrefix(i-1))line(g,l,top,l,bottom,pink,5);
            if(i%8===7||!inPrefix(i+1))line(g,r,top,r,bottom,pink,5);
          }
        }
        g.globalAlpha=val*(1-phase(at(6),0,.32));
        text(g,nz+' nonzero',845,805,39,ink,'left',600);
        g.globalAlpha=at(5)*(1-phase(at(6),0,.32));
        text(g,'First '+nz+' in zigzag order',1490,805,31,pink,'right');
        if(t>5){
          const stop=last*phase(at(6),.23,.58)+(63-last)*phase(at(6),.66,.97);
          const scan=phase(at(6),.22,.31)*(1-phase(toRow,0,.3));
          g.globalAlpha=scan*.32;
          g.beginPath();let x=0,y=0;
          for(let j=0;j<=Math.ceil(stop);j++){
            const [nx,ny]=pos(IMG.ZZ[j]),f=j?Math.min(1,stop-j+1):1;
            x=mix(x,nx,f);y=mix(y,ny,f);g.lineTo(x,y);
          }
          g.strokeStyle=gold;g.lineWidth=4;g.stroke();
          g.globalAlpha=scan*(1-phase(at(6),.97,1));g.fillStyle=gold;g.beginPath();g.arc(x,y,10,0,7);g.fill();
          const latest=seq.findLastIndex((v,j)=>v&&j<=stop);
          if(latest<0) return;
          g.globalAlpha=phase(at(6),.42,.56)*(1-phase(toRow,0,.3));
          text(g,'Last nonzero seen',932,298,37,grey,'left');
          text(g,'Position '+latest,932,387,75,gold,'left',600);
          text(g,'DC starts at 0',932,503,31,grey,'left');
          const point=pos(IMG.ZZ[latest]);g.lineWidth=5;g.strokeStyle=gold;
          g.strokeRect(point[0]-35,point[1]-35,70,70);
        }
      }
    }
    if(t>6){
      const alpha=sat(8*toRow-7)*sat(1-4*fold);
      g.globalAlpha=alpha;
      text(g,'DC',123,121,30,grey);
      text(g,'AC starts here',179,121,30,grey,'left');
      line(g,213,142,213,165,grey,3);
      if(t>=7&&fold<1)for(let j=0;j<64;j++){
        if(j&&seq[j])continue;
        const [x,y]=chip(j);
        g.globalAlpha=sat(1-5*fold);
        square(g,x,y,cell-5,seq[j]);
      }
      g.globalAlpha=alpha;
      for(let j=last+1;j<64;j+=16-j%16){
        const [x1,y1]=chip(j);
        line(g,x1-40,y1+41,chip(j|15)[0]+40,y1+41,gold,3);
      }
      text(g,(63-last)+' trailing zeros',800,672,56,gold,'center',600);
    }
    if(t<7)return;
    const {tile}=CodingLab.measure(),first=tile[0];
    const reveal=at(9),issue=at(10),bits=at(11);
    const length=tile.reduce((sum,o)=>sum+o.code.length+o.suffix.length,0);
    const shown=Math.round(mix(first.code.length+first.suffix.length,length,bits));
    const step=1420/tile.length,start=800-710+step/2;
    let written=0;
    for(const [j,r] of tile.entries()){
      const [x,y]=chip(r.index),dest=start+j*step;
      const cx=mix(x,dest,sat((fold-.20)/.52)),cy=mix(y,229,r.index>=16?sat((fold-.72)/.24):sat((fold-.20)/.52));
      const current=written<shown&&shown<=written+r.code.length+r.suffix.length;
      written+=r.code.length+r.suffix.length;
      g.globalAlpha=1;
      if(r.name!=='EOB'){
        square(g,cx,cy,69,r.n,current&&fold>.7);
        g.globalAlpha=sat(8*fold-7)*sat(1-2.4*issue);
        text(g,r.name.split('/')[0],cx,cy+82,32,teal);
        g.globalAlpha=sat(2*issue-1);
        text(g,r.name,cx,cy+82,34,teal,'center',600);
      }else{
        g.globalAlpha=sat(8*fold-7);text(g,'End',cx,cy,34,current?gold:ink,'center',600);
        g.globalAlpha=sat(2*issue-1);text(g,'EOB',cx,cy+82,34,teal,'center',600);
      }
    }
    g.globalAlpha=sat(8*fold-7)*sat(1-2.4*issue);text(g,'Zeros skipped',800,385,31,teal);
    g.globalAlpha=sat(4*fold-3)*sat(1-2.4*reveal);
    text(g,'One end symbol covers '+(63-last)+' zeros.',800,602,50,ink);
    const choices=2**first.size,left=parseInt(first.suffix,2);
    g.globalAlpha=sat(2*reveal-1)*sat(1-2*issue);
    if(g.globalAlpha>0){
      const X=i=>800+(i+.5-choices/2)*46+(i<choices/2?-9:9);
      for(let i=0;i<choices;i++){
        const x=X(i);
        g.fillStyle=i===left?gold:'#303737';g.fillRect(x-22,539,44,58);
        text(g,fmt.minus(i<choices/2?i+1-choices:i),x,568,24,i===left?'#111':ink);
      }
      text(g,choices+' possible values',800,474,36,ink);
      const x=X(left);
      line(g,x,603,x,650,gold,3);text(g,first.suffix,x,696,57,gold,'center',600);
      text(g,first.size+' bits',800,696,39,ink);
    }
    g.globalAlpha=sat(2*issue-1);
    text(g,'Zeros skipped / value bits',800,385,31,teal);
    if(!issue)return;
    const dx=1410/length,x0=800-705;
    let cursor=0;
    for(const r of tile){
      if(cursor>=shown)break;
      const word=r.code+r.suffix;
      const startX=x0+cursor*dx;
      for(let j=0;j<word.length&&cursor<shown;j++,cursor++){
        text(g,word[j],x0+(cursor+.5)*dx,538,30,j<r.code.length?teal:ink,'center',600);
      }
      line(g,startX+4,572,x0+cursor*dx-4,572,cursor===shown?gold:grey,cursor===shown?4:2);
    }
    if(bits<1){
      g.globalAlpha=sat(2*issue-1)*off(11);
      text(g,'Huffman code',160,657,26,teal);
      text(g,'Value',314,657,26,ink);
      line(g,149,578,149,625,teal);line(g,255,578,312,625,ink);
    }
    g.globalAlpha=sat(2*issue-1);
    text(g,shown+' bits',800,707,70,gold,'center',600);
  }
};
TALK.add({...track,title:'One step of quantization',beats:[
    {},
    {t:1,dur:790},
    {t:2,dur:900},
    {t:3,dur:940}
  ],
  sources:[nasa,table,scale]});
TALK.add({...track,title:'The survivors in zigzag order',beats:[
    {t:4,dur:900},
    {t:5,dur:700},
    {manual:1,demo:{key:'q',seq:[50,100,1,50],round:true,dur:4100}},
    {t:6,manual:0,q:50,dur:3900},
    {t:7,dur:2150}
  ],
  sources:[nasa,table,scale,ac]});
TALK.add({...track,title:'From 63 details to a bit string',beats:[
    {t:8,dur:1690},
    {t:9,dur:850},
    {t:10,dur:1120},
    {t:11,dur:3800}
  ],
  sources:[nasa,ac,hf,mit]});

TALK.add({
  title:'Who gets the shortest code?',canvas:true,base:{cost:0,mean:0,showH:0},
  beats:[
    {},
    {cost:1,dur:1150},
    {mean:1,dur:1400},
    {showH:1,dur:940}
  ],
  sources:[nasa,ac,hf,mit],
  html:()=>h.at(992,264,h.tex('\\bar{L}=\\sum_s p_s\\,\\ell_s'),{id:'meanCost',w:518})+
    h.at(992,272,h.tex('H=-\\sum_s p_s\\log_2 p_s',{cls:'sm'}),{id:'empH',w:518}),
  draw({g,p,q}){
    q('#meanCost').style.opacity=phase(p.mean,.76,1)*(1-phase(p.showH,0,.42));
    q('#empH').style.opacity=phase(p.showH,.48,1);
    const {alphabet,total,cost,entropy,kinds}=CodingLab.measure();
    const x=mix(275,116,p.mean),span=mix(905,495,p.mean),base=x+span;
    text(g,fmt.n(total)+' symbols',x,80,35,ink,'left',600);
    g.globalAlpha=1-p.mean;text(g,'Most frequent 10 of '+kinds,base,83,29,grey,'right');
    for(const [j,r] of alphabet.slice(0,10).entries()){
      const y=171+68*j;
      g.globalAlpha=1;
      text(g,r.name,x-33,y,31,ink,'right');
      g.fillStyle=teal;g.fillRect(x,y-12,span*r.count/alphabet[0].count,24);
      text(g,(r.prob*100).toFixed(1)+'%',x+span*r.count/alphabet[0].count+20,y,27,grey,'left');
      g.globalAlpha=sat(p.cost*1.6-.06*j);
      for(const [i,b] of [...r.code].entries()){
        const left=base+147+i*29;
        g.fillStyle='#283936';g.fillRect(left,y-20,26,40);
        text(g,b,left+13,y,28,ink);
      }
    }
    g.globalAlpha=p.cost;
    text(g,'Huffman',base+147,82,27,teal,'left');
    if(p.mean){
      g.globalAlpha=phase(p.mean,.76,1);
      text(g,'Mean bits per symbol',1010,170,40,ink,'left',600);
      for(const [i,[name,n,c]] of [['Fixed',Math.ceil(Math.log2(kinds)),grey],['Huffman',cost/total,teal],['Entropy',entropy,pink]].entries()){
        if(i===2)g.globalAlpha*=phase(p.showH,.5,1);
        const y=445+110*i;
        text(g,name,1010,y,29,ink,'left');
        g.fillStyle=c;g.fillRect(1010,y+29,n*70,11);
        text(g,n.toFixed(3),1480,y,39,c,'right',600);
      }
    }
  }
});
TALK.add({
  title:'Which bits did we save?',canvas:true,base:{save:0},
  beats:[
    {},
    {save:1,dur:2350}
  ],
  sources:[nasa,ac,hf],
  draw({g,p}){
    const {bits,cost,total,kinds}=CodingLab.measure(),fixed=total*Math.ceil(Math.log2(kinds)),dx=1090/(fixed+bits);
    text(g,'Luma detail across '+fmt.n(CodingLab.measure().counts.length)+' tiles',110,117,41,ink,'left');
    const saved=Math.round((fixed-cost)*phase(p.save,.18,1));
    for(let j=0;j<2;j++){
      const symbol=j?fixed-saved:fixed,y=295+227*j;
      g.globalAlpha=j?phase(p.save,.84,1):1;
      text(g,j?'Huffman':'Fixed length',110,y-49,33,grey,'left');
      g.globalAlpha=j?sat(5*p.save):1;
      g.fillStyle=teal;g.fillRect(110,y,dx*symbol,78);
      g.fillStyle=ink;g.fillRect(110+dx*symbol,y,dx*bits,78);
      text(g,fmt.n(symbol),110+dx*symbol/2,y+40,34,'#111','center',600);
      text(g,fmt.n(bits),110+dx*(symbol+bits/2),y+40,34,'#111','center',600);
      text(g,fmt.n(symbol+bits)+' bits',1233,y+40,38,ink,'left');
    }
    g.globalAlpha=1;text(g,'Symbol bits',110,739,33,teal,'left');text(g,'Value bits',352,739,33,ink,'left');
    g.globalAlpha=phase(p.save,.18,.35);
    text(g,fmt.n(saved)+' bits saved',1478,738,57,gold,'right',600);
  }
});
})();
