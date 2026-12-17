'use strict';
/* An original fictional bay. The relief is illustrative: node locations and
   walkway pairs come from the model; shoreline texture is never a height label. */
(function(scope){
const P={S:[165,430],A:[465,205],B:[1135,205],C:[800,430],D:[465,655],E:[1135,655],T:[1435,430]};
const C={bg:'#111111',chalk:'#f2f0e9',soft:'#bdbbb5',rule:'#494946',sea:'#86d8ca',gold:'#ffd54a',pink:'#f19abc',red:'#ff887d',gray:'#73807e',dark:'#242928'};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=u=>(u=clamp(u),u*u*(3-2*u));
const span=(u,a,b)=>smooth((u-a)/(b-a));
const lerp=(a,b,u)=>a+(b-a)*u;
const mix=(p,q,u)=>[lerp(p[0],q[0],u),lerp(p[1],q[1],u)];
function branch(g,alpha,fn){if(alpha<=.0004)return;g.save();g.globalAlpha*=clamp(alpha);fn();g.restore();}
function line(g,ps,color,w=3,dash=[]){
 if(ps.length<2)return;
 g.save();g.beginPath();g.lineJoin='round';g.lineCap='round';g.strokeStyle=color;g.lineWidth=w;g.setLineDash(dash);
 ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore();
}
function poly(g,ps,color){g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();}
function disc(g,x,y,r,fill,stroke,w=2){if(r<.02)return;g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke();}}
function box(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
function label(g,word,x,y,size=34,color=C.chalk,align='center',weight=400,max=0) {
 g.save();g.textAlign=align;g.textBaseline='middle';g.font=weight+' '+size+'px "Fira Sans", sans-serif';g.fillStyle=color;
 if(max && g.measureText(word).width>max){size=Math.max(20,Math.floor(size*max/g.measureText(word).width));g.font=weight+' '+size+'px "Fira Sans", sans-serif';}
 g.fillText(word,x,y);g.restore();
}
function glow(g,x,y,r,c){let q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');disc(g,x,y,r,q);}
function signal(g,x,y,s,side=1,beam=1) {
 g.save(); g.translate(x,y);g.scale(s,s);
 branch(g,beam,()=>{
   let grad=g.createLinearGradient(0,-72,430*side,-250);
   grad.addColorStop(0,'rgba(255,222,120,.49)');grad.addColorStop(.34,'rgba(255,217,120,.13)');grad.addColorStop(1,'rgba(255,217,120,0)');
   poly(g,[[0,-74],[432*side,-310],[440*side,-102],[0,-70]],grad);
   glow(g,0,-73,91,'rgba(255,199,82,.48)');
 });
 g.save();g.scale(1,.43);disc(g,0,9,33,'#0d1417a6');disc(g,0,2,27,'#637572');disc(g,0,0,22,'#c7c5ab');g.restore();
 const t=g.createLinearGradient(-20,0,19,0);t.addColorStop(0,'#f9edc5');t.addColorStop(.45,'#f6f4e6');t.addColorStop(1,'#77959c');
 poly(g,[[-18,1],[-10,-57],[10,-57],[18,1]],t);
 poly(g,[[-15,-20],[-13,-34],[13,-34],[15,-20]],'#bd5143');
 box(g,-4,-12,8,13,'#12252f');box(g,-2,-48,4,7,'#12252f');
 box(g,-16,-62,32,6,'#22373e');box(g,-11,-81,22,19,'#12343f');
 box(g,-9,-79,18,15,'#ffdc76');box(g,-5,-79,10,15,'#fff5c4');
 line(g,[[-16,-61],[-16,-68],[-11,-68]],'#c0c9b9',1.4);line(g,[[16,-61],[16,-68],[11,-68]],'#c0c9b9',1.4);
 poly(g,[[-16,-81],[0,-93],[16,-81]],'#d25d4c');
 line(g,[[0,-91],[0,-100]],'#fcda9e',2);
 glow(g,0,-72,24,'rgba(255,228,123,.65)');disc(g,0,-72,4,'#fff7c9');
 g.restore();
}
let mapImage;
function seaMap(makeCanvas){
 if(mapImage)return mapImage;
 const W=1180,H=790,s=.55,ox=295,oy=270;
 const canvas=makeCanvas(W,H);const c=canvas.getContext('2d'), pixels=c.createImageData(W,H),data=pixels.data;
 let seed=81723;function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const noise=Float32Array.from({length:65536},()=>random()-.5);
 function n(x,y){
   let i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j);
   const get=(u,v)=>noise[(u&255)+((v&255)<<8)];
   return lerp(lerp(get(i,j),get(i+1,j),a),lerp(get(i,j+1),get(i+1,j+1),a),b);
 }
 const pads=Object.entries(P).map(([id,p],i)=>[p[0],p[1],id==='S'||id==='T'?172:134,93+(i*13)%42]);
 pads.push([80,875,150,123],[1420,-60,300,117],[865,930,380,125],[1600,835,152,100],[150,-30,235,110],[860,150,40,36],[290,624,38,38],[627,332,38,24],[1270,520,32,32]);
 const z=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=i/s-ox,y=j/s-oy;let f=-5;
    const px=x+35*n(x*.015,y*.013)+31*n(x*.008,y*.007),py=y+42*n(10+x*.014,y*.018);
    for(const p of pads){const a=(px-p[0])/p[2],b=(py-p[1])/p[3]; f=Math.max(f,1-a*a-b*b);}
    z[i+j*W]=f+.54*n(x*.027,y*.025)+.28*n(x*.067,y*.067)+.18*n(x*.15,y*.13)+.1*n(x*.27,y*.3);
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   let k=j*W+i,h=z[k],x=i/s-ox,y=j/s-oy,bright=(random()-.5)*12;
   let r,g,b;
   if(h>=0){
     const light=clamp((z[Math.max(k-1,0)]-z[Math.min(W*H-1,k+1)]+z[Math.max(k-W,0)]-z[Math.min(W*H-1,k+W)])*2,-.35,.45);
     const tree=h>.37?1:0,band=(h*9)%1<.1?1:0;
     r=138-78*tree+40*h+126*light-14*band;g=139-49*tree+26*h+124*light-10*band;b=112-37*tree+21*h+100*light-9*band;
   }else{
     let d=Math.exp(1.55*h),rip=(.5+.5*Math.sin(y*.84+13*n(x*.008,y*.034)+.01*x))**12,fine=n(x*.011,y*.055);
     r=8+26*d+9*fine+9*rip;g=26+95*d+24*fine+13*rip;b=36+84*d+18*fine+15*rip;
     if(h>-.12){const foam=clamp((.12+h)*6+random()*.23);r+=137*foam;g+=95*foam;b+=77*foam;}
     else if(h>-.95&&(-h*3.4)%1<.045){g+=20;b+=13;}
   }
   data[k*4]=r+bright;data[k*4+1]=g+bright;data[k*4+2]=b+bright;data[k*4+3]=255;
 }
 c.putImageData(pixels,0,0);c.scale(s,s);c.translate(ox,oy);
 for(let i=0;i<8000;i++){
   const x=random()*2100-260,y=random()*1400-250,k=Math.round((y+oy)*s)*W+Math.round((x+ox)*s);
   if(z[k]>.5){const r=2+random()*4;disc(c,x+3,y+6,r,'#182d29aa');disc(c,x,y,r,'#426c51');disc(c,x-1,y-2,r*.66,'#819560');}
   if(z[k]<-.23&&i%5===0)line(c,[[x,y],[x+2+random()*12,y-random()*2]],'rgba(192,243,227,.24)',.8+random());
 }
 mapImage={canvas,ox,oy,W:W/s,H:H/s};return mapImage;
}
function terrain(g,makeCanvas,amount){
 const m=seaMap(makeCanvas); g.drawImage(m.canvas,-m.ox,-m.oy,m.W,m.H);
 for(const e of scope.Ridge.edges()){
    const p=P[e.a],q=P[e.b],a=Math.atan2(q[1]-p[1],q[0]-p[0]),L=Math.hypot(q[0]-p[0],q[1]-p[1]);
    g.save();g.translate(...p);g.rotate(a);
    box(g,0,-3,L,14,'#03152699');box(g,0,-7,L,14,'#3c3429');box(g,0,-5,L,10,'#bdad83');
    for(let i=10;i<L-4;i+=8){box(g,i,-5,1.2,10,'#6d604e');if(i%40===10){box(g,i,-9,3,4,'#ddd0a2');box(g,i,5,3,4,'#ddd0a2');}}
    g.restore();
 }
 for(const v of 'ABCDE'){let [x,y]=P[v];disc(g,x,y,17,'#54453b');disc(g,x,y,13,'#c5b587');disc(g,x,y,7,'#665330');}
 for(const id of ['S','T'])signal(g,...P[id],1.2+.24*(1-amount),id==='S'?1:-1);
}
function atlas(g,makeCanvas,t,mode=0){
 const intro=clamp(t-1),u=smooth(intro),s=lerp(.665,1,u),x=lerp(515,0,u),y=lerp(160,0,u);
 g.save();g.translate(x,y);g.scale(s,s);terrain(g,makeCanvas,u);g.restore();
 if(t<2){
   let gradient=g.createLinearGradient(0,0,695,0);gradient.addColorStop(0,'#071416');gradient.addColorStop(.47,'#09191e');gradient.addColorStop(1,'#09191e00');
   branch(g,1-span(intro,.1,.8),()=>box(g,0,0,700,900,gradient));
   branch(g,1-span(intro,0,.34),()=>{label(g,'Widest',82,380,126,C.chalk,'left',600);label(g,'paths',82,506,126,C.chalk,'left',600);});
 }
 let grad=g.createLinearGradient(0,0,0,225);
 grad.addColorStop(0,'#091516ed');grad.addColorStop(1,'#09151600');
 branch(g,span(t,1.5,2),()=>{box(g,0,0,1600,230,grad);});
}
scope.ChartArt={P,C,clamp,smooth,span,lerp,mix,branch,line,poly,disc,box,label,glow,signal,atlas,seaMap};
})(globalThis);
