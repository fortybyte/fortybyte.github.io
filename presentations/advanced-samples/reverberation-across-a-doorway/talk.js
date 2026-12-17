(()=>{'use strict';
const roomFlow=[0,1,2,'fourBins','fourBinsAnswer',3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,'noiseTail','noiseTailAnswer',29,30,31];
const D=window.RIRData, N=roomFlow.length, band=D.results['1000'], q=band.rows, T=D.t;
const el=id=>document.getElementById(id), scene=el('scene'), stage=el('stage'), math=el('math'), control=el('experiment'), slider=el('slider'), reading=el('reading');
const C={ink:'#f1f1e9',mute:'#aebfc3',teal:'#91dcd5',yellow:'#ffd54a',red:'#f2a393',pink:'#e8afd7',blue:'#91b9e6',grid:'#47616b'};
const color=c=>C[c]||c||C.ink;
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), lerp=(a,b,s)=>a+(b-a)*s, sm=p=>{p=clip(p);return p*p*(3-2*p);};
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const ix=t=>Math.round((t-.08)*200), hAt=(r,k,t)=>r[k][ix(t)], dbx=x=>10*Math.log10(Math.max(x,1e-15));
const f2=x=>x.toFixed(2).replace('-','−');
const fmt=(x,n=2)=>x.toFixed(n).replace('-','−');
const word=(x,y,v,o={})=>`<text x="${x}" y="${y}" font-size="${o.size||28}" font-weight="${o.bold?600:400}" text-anchor="${o.anchor||'start'}" fill="${color(o.c)}" opacity="${o.a??1}">${v}</text>`;
const text=(x,y,v,o={})=>word(x,y,v,o).replace(' fill="', ' style="fill:').replace(/style="fill:(#[\da-fA-F]+)"/,'style="fill:$1"');
const r=(x,y,w,h,fill,op=1,step=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${step}" fill="${color(fill)}" opacity="${op}"/>`;
const ln=(x1,y1,x2,y2,c='grid',w=1,a=1,ds='')=>`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${color(c)}" stroke-width="${w}" opacity="${a}" ${ds?'stroke-dasharray="'+ds+'"':''}/>`;
const cir=(x,y,rad,c='yellow',opacity=1,edge='none')=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${color(c)}" opacity="${opacity}" stroke="${edge}" stroke-width="2"/>`;
const ppath=(d,c,w=3,a=1,ds='')=>`<path d="${d}" fill="none" stroke="${color(c)}" opacity="${a}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" ${ds?'stroke-dasharray="'+ds+'"':''}/>`;
const poly=(pts,c,a)=>`<polygon points="${pts.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(' ')}" fill="${c}" opacity="${a}"/>`;
const pd=pts=>pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)).join(' ');
const txt=(x,y,s,size=28,c='ink',anchor='start',bold=false)=>text(x,y,s,{size,c,anchor,bold});
const mid=(y,s,size=34,c='ink',bold=false)=>txt(640,y,s,size,c,'middle',bold);
const violet='#cf9bce';
const AX=(y=125,h=414,min=-45,max=0,x=162,w=951,e=.68)=>({x,w,y,h,min,max,e, X(t){return x+(t-.08)/(.68-.08)*w},Y(a){return y+(max-a)/(max-min)*h}});
const near=q.H050, far=q.H450, door=q.H250, stair=q.S200;
const mt={
  3:{y:51,x:[String.raw`E(t)=\int_{t}^{T}h_{\mathrm{band}}(u)^2\,du`],size:37},
  4:{y:72,x:[String.raw`L(t)=10\log_{10}\!\frac{E(t)}{E(80\,\mathrm{ms})}`],size:35},
  9:{y:67,x:[String.raw`E(\tau)=a\,e^{-k_s\tau}+(1-a)e^{-k_f\tau}`],size:43},
  12:{y:67,x:[String.raw`k_s,k_f\ \textrm{shared};\quad a_x\ \textrm{estimated at each position}`],size:38},
  16:{y:91,x:[String.raw`-\frac{d\log E}{dt}=w_s k_s+w_f k_f`,String.raw`\frac{d^2\log E}{dt^2}=w_s w_f(k_f-k_s)^2\ge0`],size:34},
  20:{y:67,x:[String.raw`E(\tau)=1.082\,e^{-9.148\tau}-0.082\,e^{-31.806\tau}`],size:40},
  22:{y:76,x:[String.raw`\frac{d}{dt}\begin{bmatrix}u_A\\u_B\end{bmatrix}=-\begin{bmatrix}\alpha+g & -g\\-g & \beta+g\end{bmatrix}\!\begin{bmatrix}u_A\\u_B\end{bmatrix}`],size:40},
  23:{y:63,x:[String.raw`u_B(t)=\frac{g}{k_f-k_s}\left(e^{-k_st}-e^{-k_ft}\right)`,String.raw`\int_{t}^{\infty}\!u_B(s)\,ds\ \propto\ \frac{e^{-k_st}}{k_s}-\frac{e^{-k_ft}}{k_f}`],size:32}
};
function axes(A, op=1, title='Energy remaining (dB)', yn=5){
 let grid=r(A.x,A.y,A.w,A.h,'#0b1720',.83);
 for(const j of seq(yn+1,i=>lerp(A.min,A.max,i/yn))){
   grid+=ln(A.x,A.Y(j),A.x+A.w,A.Y(j),'grid',1,.50)+txt(A.x-17,A.Y(j)+7,fmt(j,0),22,'mute','end');
 }
 for(let t of [.08,.24,.40,.56,.68]){
  grid+=ln(A.X(t),A.y,A.X(t),A.y+A.h,'grid',1,.40)+txt(A.X(t),A.y+A.h+31,fmt(t*1000,0),22,'mute','middle');
 }
 grid+=txt(A.x+A.w,A.y+A.h+57,'Time after onset (ms)',22,'mute','end');
 grid+=txt(A.x,A.y-18,title,24,'mute');
 return `<g opacity="${op}">${grid}</g>`;
}
function points(A,v,ta=.08,tb=.68){
 let row=[]; for(let i=ix(ta);i<=ix(tb);i++){let z=v[i];if(Number.isFinite(z))row.push([A.X(T[i]),A.Y(clip(z,A.min,A.max))]);} return row;
}
function curve(A,v,c='teal',ta=.08,tb=.68,op=1,d='',w=3){
 let pts=[]; for(let i=ix(ta);i<=ix(tb);i++){const v0=v[i]; if(v0<A.min){if(pts.length&&v[i-1]>=A.min){const f=(v[i-1]-A.min)/(v[i-1]-v0);pts.push([A.X(lerp(T[i-1],T[i],f)),A.Y(A.min)]);}break;} pts.push([A.X(T[i]),A.Y(Math.min(A.max,v0))]);} return pts.length?ppath(pd(pts),c,w,op,d):'';
}
function marker(A,t,val,c='yellow',d=5){return cir(A.X(t),A.Y(clip(val,A.min,A.max)),d,c);}
const slow=seq(T.length,i=>dbx(Math.exp(-band.ks*(T[i]-.08))));
const fast=seq(T.length,i=>dbx(Math.exp(-band.kf*(T[i]-.08))));
function legend(pairs,start=165,y=620,step=242){
 return pairs.map(([label,k,d],i)=>ln(start+i*step,y-8,start+i*step+30,y-8,k,3,1,d)+txt(start+41+i*step,y,label,23,'ink')).join('');
}
function prefixBox(A,end=.24,op=.95) {
 return r(A.X(end),A.y,A.x+A.w-A.X(end),A.h,'#121d28',op)+ln(A.X(end),A.y,A.X(end),A.y+A.h,'pink',2,.8,'5 7')
    +txt(A.X(end)+17,A.y+32,'Tail shape hidden',24,'pink');
}
function scorebox(A){
 return r(A.X(.36),A.y,A.X(.64)-A.X(.36),A.h,'#92dcd5',.09)+ln(A.X(.36),A.y,A.X(.36),A.y+A.h,'teal',1,.45,'6 8')+ln(A.X(.64),A.y,A.X(.64),A.y+A.h,'teal',1,.45,'6 8');
}
function region(c,p,seed){
 return `<g opacity="${p}">`+c+`</g>`;
}
function cover(p){
 const A=AX(150,385,-40,0), map=(i,j,y)=>[163+(T[i]-.08)/.60*798 + j*14,245 + j*16+(y/(-40))*157+(T[i]-.08)*93];
 const regs=D.sets.train.concat(D.sets.hold).sort();
 let b='', j0=regs.indexOf('H050');
 if(p<.98){
  b+=`<g opacity="${1-sm(p*1.35)}">`;
  const farplate=[map(0,0,-40),map(120,0,-40),map(120,10,-40),map(0,10,-40)];
  b+=poly(farplate,'url(#plate)',.45);
  for(let j=regs.length-1;j>=0;j--){
   const line=seq(121,i=>map(i,j,q[regs[j]].observed[i]));
   const bottom=[map(120,j,-40),map(0,j,-40)];
   if(j===j0) continue;
   b+=poly(line.concat(bottom),'url(#curtain)',j%2?.50:.34)+ppath(pd(line),j%2?'#7fb9b1':'#d0e1c9',j%3===1?1.55:.8,j%2?.6:.36);
   for(let i=10;i<120;i+=11){const z=line[i],fl=map(i,j,-40);b+=ln(z[0],z[1],fl[0],fl[1],'#578c8d',.7,.44);}
   const end=map(121,j,-40);b+=cir(end[0],end[1],j%2?3:2,'teal',.60);
  }
  b+='</g>';
 }
 if(p>.39)b+=axes(A,sm((p-.39)/.61),'Remaining energy (dB)',4);
 const line=seq(121,i=>{const a=map(i,j0,near.observed[i]);return [lerp(a[0],A.X(T[i]),sm(p)),lerp(a[1],A.Y(near.observed[i]),sm(p))]});
 b+=ppath(pd(line),'teal',3.9,1);
 const small=line[ix(.285)];
 if(p<.92) b+=cir(small[0],small[1],lerp(6,1,p),'#d1ece3',1-sm((p-.60)/.35));
 if(p<.65){
  b+=`<g opacity="${1-sm(p/.65)}">`+txt(108,127,'Reverberation',75,'ink','start',true)+txt(108,211,'Across a Doorway',75,'ink','start',true)+'</g>';
 }
 return b;
}
function pressure(j,p){
 const X=u=>126+u/159*1009, W=D.rawwave.H050, Y=v=>320-v*108;
 let b='', m=clip(p)*159;
 if(j===2){
  b+=ln(122,320,1145,320,'grid',1,.75);
  for(let i=0;i<160;i++)b+=ln(X(i),Y(W.bandMax[i]),X(i),Y(W.bandMin[i]),'teal',3,.88);
  b+=txt(126,181,'Filtered pressure (1 kHz)',29,'ink');
 }else{
  b+=ln(122,342,1145,342,'grid',1,.75)+ln(122,533,1145,533,'grid',1,.75);
  for(let i=0;i<160;i++){
   b+=ln(X(i),342,X(i),342-W.bandPower[i]*103,'yellow',3,.38+.57*sm((m-i)/19));
  }
  const t=159-Math.max(0,Math.round(m));
  const z=seq(160-t,i=>[X(i+t),533-98*W.excerptReverse[i+t]]);
  if(z.length>1)b+=ppath(pd(z),'teal',3.2,1);
  b+=txt(126,207,'Energy per bin',28,'ink')+txt(126,415,'Remaining in the excerpt',25,'mute');
 }
 for(let a=0;a<5;a++)b+=txt(126+a*253,566,a*20,23,'mute','middle');
 return b+txt(1134,599,'Time after onset (ms)',23,'mute','end');
}
function chartCase(r0,sceneIndex,rec=1){
 let min=-45, y=126, h=390;
 if([5,14,15,27,28].includes(sceneIndex))min=-68;
 if(sceneIndex===4){y=219;h=296;}
 if(sceneIndex===28){y=130;h=352;}
 if(sceneIndex===27){y=128;h=320;}
 const A=AX(y,h,min,0), tx=datasetX;
 let b=axes(A,1,'Energy remaining (dB)',min===-68?4:5), a=1;
 if([5,14,15,27].includes(sceneIndex))b+=scorebox(A);
 if([13,17,26].includes(sceneIndex))b+=prefixBox(A);
 const measuredEnd=[13,17,26].includes(sceneIndex)?.24:[14,18,27].includes(sceneIndex)?lerp(.24,.68,sm(rec)):.68;
 if(sceneIndex===5){
  b+=curve(A,r0.single,'red',.08,lerp(.24,.68,sm(rec)),1,'8 7');
 }
 if([14,15,27,28].includes(sceneIndex)){
  if(sceneIndex!==28)b+=curve(A,r0.single,'red',.08,.68,.82,'7 7');
  b+=curve(A,r0.signed,'yellow',.08,.68,1,'9 7');
 }
 if(sceneIndex===28){
  b+=poly(points(A,r0.noise).concat([[A.X(.68),A.y+A.h],[A.x,A.y+A.h]]),'url(#quiet)',1)+curve(A,r0.noise,'pink',.08,.68,.9,'5 5');
 }
 b+=curve(A,r0.observed,'teal',.08,Math.round(measuredEnd*200)/200);
 if(sceneIndex===4||sceneIndex===18){
  const obs=r0.observed;
  for(const [t1,t2,c] of [[.08,.24,'pink'],[.24,.40,'yellow']]){
   let a2=sceneIndex===18?sm((rec-.30)/.70):rec;
   if(a2>0){
    b+=ln(A.X(t1),A.Y(obs[ix(t1)]),A.X(lerp(t1,t2,a2)),lerp(A.Y(obs[ix(t1)]),A.Y(obs[ix(t2)]),a2),c,2.7,1,'6 5');
    b+=marker(A,t1,obs[ix(t1)],c,5)+marker(A,t2,obs[ix(t2)],c,5);
   }
  }
 }
 if(sceneIndex===4)b+=legend([['First chord','pink','6 5'],['Next chord','yellow','6 5']],413,627,246);
 if(sceneIndex===5)b+=legend([['Measured','teal'],['One early slope','red','7 7']],425,625,274);
 if(sceneIndex===13)b+=mid(611,'0.50 m replay',27,'ink')+mid(664,'The prefix already includes later total energy.',25,'mute');
 if(sceneIndex===14)b+=legend([['Measured','teal'],['One slope','red','7 7'],['Shared rates','yellow','8 7']],241,625,285);
 if(sceneIndex===15)b+=legend([['Measured','teal'],['One slope','red','7 7'],['Shared rates','yellow','8 7']],243,625,285);
 if(sceneIndex===17)b+=mid(640,'4.50 m along the path',27,'ink');
 if(sceneIndex===18&&rec>.68)b+=txt(452,173,'−37.2 dB/s',26,'pink')+txt(675,245,'−40.3 dB/s',26,'yellow');
 if(sceneIndex===26)b+=mid(611,'2.50 m along the path',27,'ink')+mid(664,'Integrated curves: the prefix includes the tail’s total energy, not its shape.',25,'mute');
 if(sceneIndex===27){
  const t=tx*.005+.08;
  for(const [k,c] of [['signed','yellow'],['single','red'],['observed','teal']])b+=marker(A,t,hAt(r0,k,t),c,6);
  b+=ln(A.X(t),A.y,A.X(t),A.y+A.h,'pink',1,.69,'3 6');
  b+=legend([['Measured '+f2(hAt(r0,'observed',t))+' dB','teal'],['One slope '+f2(hAt(r0,'single',t))+' dB','red','7 7'],['Shared '+f2(hAt(r0,'signed',t))+' dB','yellow','8 7']],159,553,311);
 }
 if(sceneIndex===28)b+=txt(1109,111,'Office to stairwell at 2.00 m',24,'mute','end')+legend([['Measured','teal'],['Imported model','yellow','8 7'],['Late noise proxy','pink','6 5']],228,605,270);
 return b;
}
function geometry(i,p=1){
 const w=967,h=515,x=156,y=94;
 const transform=t=>[x+w*508.5/1104,y+h*(432-(432-157)*(t/5))/588];
 const sp=[x+w*361/1104,y+h*360/588], pos=transform(lerp(.5,4.5,sm(p)));
 return `<use href="#floorplanAsset" transform="translate(${x} ${y})"/>`+cir(sp[0],sp[1],12,'#287460',.95,'#163f48')+cir(sp[0],sp[1],6,'#f6f5e5',1,'#163f48')+cir(pos[0],pos[1],9,'#ffd54a',1,'#542f00');
}

function comparison(p){
 const A=AX(138,400,-40);
 let b=axes(A,1,'Energy remaining (dB)',4)+curve(A,near.observed,'teal',.08,.68)+curve(A,q.H500.observed,'pink',.08,Math.round(lerp(.08,.68,sm(p))*200)/200,1);
 if(p>.72)b+=legend([['0.50 m','teal'],['5.00 m','pink']],443,627,216);
 return b;
}
function rateArrays(k,r=t=>t-.08){return T.map(t=>dbx(Math.exp(-k*r(t))));}
function sharedView(i,p=1){
 const A=AX(i===9?208:136, i===9?328:400,-42);
 let b=axes(A,1,'Energy remaining (dB)',6);
 if(i===8||i===9){
  b+=curve(A,fast,'pink',.08,.41)+curve(A,slow,'yellow',.08,.68);
  if(i===9) b+=curve(A,near.signed,'teal',.08,Math.round(lerp(.08,.68,sm(p))*200)/200)+txt(1113,161,'τ = t − 80 ms, in seconds',25,'mute','end');
  return b+legend(i===8?[['Slow mode','yellow'],['Fast mode','pink']]:[['Slow mode','yellow'],['Fast mode','pink'],['Weighted sum','teal']],i===8?377:245,617,250);
 }
 return b;
}
function training(i,p=1){
 const A=AX(i===12?225:126,i===12?307:400,-42);
 let b=axes(A,1,'Energy remaining (dB)',6);
 D.sets.train.forEach((c,j)=>{
  const k=(i===11?sm(p*2.8-j*.30):lerp(.82,.40,p)), raw=q[c];
  b+=curve(A,raw.observed,j%2?'teal':'#90b5c2',.08,.68,k,'',j===4?2.9:2.4);
 });
 if(i===12){
  b+=curve(A,slow,'yellow',.08,.68,1,'7 6',3.2)+curve(A,fast,'pink',.08,.37,1,'7 6',3.2);
  b+=txt(1112,178,'Modal T₆₀: time to fall 60 dB',25,'mute','end')+legend([['Slow: 1.510 s','yellow','7 6'],['Fast: 0.434 s','pink','7 6']],388,625,260);
 }else{
  b+=mid(630,'Six measured positions',27,'ink');
 }
 return b;
}
function route(j,y=120, showPos=true){
 let b=ln(330,y,950,y,'teal',2,.8);
 for(let a=0;a<=10;a++)b+=cir(330+62*a,y,a===5?8:4,a===j?'yellow':a%2?'#284654':'teal',1,a===j?'#a99e58':'#648c90');
 b+=ln(640,y-25,640,y+20,'pink',2,.9,'4 5');
 return b+txt(330,y-23,'Meeting room',22,'mute','start')+txt(950,y-23,'Hallway',22,'mute','end')+(showPos?cir(330+62*j,y,9,'yellow'):'');
}
function interactive(i,p=1){
 const j= i===10?datasetPos*2:5, code='H'+String(j*50).padStart(3,'0'), row=q[code], A=AX(206,267,-40);
 let b=route(j,115)+axes(A,1,'Energy remaining (dB)',4)+curve(A,row.observed,'teal',.08,.68,1,'',3.9);
 return b;
}
function scoreCard(){
 const bars=(x,y,a,b,c,s)=>ln(x,y,x+367,y,'grid',8,.55)+ln(x,y,x+367*a/22,y,c,8,1)+txt(x,y-27,b,30,'ink')
    +txt(x+374,y+9,s,33,c,'start',true);
 return mid(133,'How far off was the tail?',48,'ink',true)+mid(189,'0.36–0.64 s',27,'mute')
    +bars(286,290,19.079,'One early slope','red','19.08 dB')+bars(286,410,1.201,'Shared rates','yellow','1.20 dB')
    +mid(579,'Root-mean-square error in log energy',28,'mute');
}
function physical(i,p){
 const y0=i===21?194:252;
 let b=`<path d="M575 ${y0+71}V${y0}H180V${y0+239}H575V${y0+164} M705 ${y0+71}V${y0}H1100V${y0+239}H705V${y0+164}" stroke="#75a5a7" stroke-width="3" fill="none"/>`;
 b+=ln(575,y0+71,705,y0+71,'mute',1,.55)+ln(575,y0+164,705,y0+164,'mute',1,.55);
 b+=txt(370,y0+96,'A',53,'teal','middle',true)+txt(910,y0+96,'B',53,'teal','middle',true);
 if(i===21){
  const s=sm((p-.12)/.88);
  for(let k=0;k<11;k++){
   const u=clip(s*1.50-k*.06);
   b+=cir(lerp(392,870,u),y0+123+25*Math.sin(k*1.83),3.5+1.5*(k%2),'teal',.28+.60*Math.sin(Math.PI*u));
  }
  b+=txt(370,y0+184,'Sound starts here',26,'mute','middle');
 }else{
  b+=`<path d="M568 ${y0+106}H712 M712 ${y0+133}H568" stroke="#91dcd5" stroke-width="2.5" marker-end="url(#arr)" fill="none"/>`;
  b+=txt(638,y0+94,'g',27,'yellow','middle')+txt(368,y0+185,'Local absorption α',26,'mute','middle')+txt(910,y0+185,'Local absorption β',26,'mute','middle');
 }
 return b;
}
function signedClinical(i,p){
 if(i===23){
  const A=AX(321,206,-.1,.95,175,935);
  const vertical=v=>A.y+(1.51-v)/2.10*A.h;
  const coeff=band.ks/band.kf;
  const t=seq(113,j=>j/112*.60);
  let b=ln(175,vertical(0),1110,vertical(0),'grid',1,.9);
  const IntP=t.map(s=>Math.exp(-band.ks*s)/(1-coeff)), IntM=t.map(s=>-coeff*Math.exp(-band.kf*s)/(1-coeff)), sum=IntP.map((a,j)=>a+IntM[j]);
  for(const [z,k] of [[IntP,'yellow'],[IntM,'pink'],[sum,'teal']]){
   const pts=z.map((e,j)=>[lerp(176,1110,j/112),vertical(e)]);
   b+=ppath(pd(pts),k,4,1,k==='pink'?'9 7':'');
  }
  return b+legend([['Slow contribution','yellow'],['Fast contribution','pink','8 7'],['Total energy','teal']],194,620,307)
    +txt(178,326,'Backward-integrated B energy (linear)',25,'mute')+txt(1111,556,'Time',24,'mute','end');
 }
 const A=AX(215,295,-2,3.0);
 let b=axes(A,1,'Difference from slow-only (dB)',5);
 const positive = A.Y(0);
 b+=r(A.x,A.y,A.w,positive-A.y,'#ffd54a',.08)+ln(A.x,positive,A.x+A.w,positive,'pink',2,.95,'8 7');
 const offset=v=>v.map((x,k)=>x-slow[k]);
 b+=curve(A,offset(far.observed),'teal',.08,.68,.94);
 if(i===20){
  const vals=far.positive.map((v,k)=>lerp(v,far.signed[k],sm(p)));
  b+=curve(A,offset(vals),'yellow',.08,.68,1,'8 6')+txt(1113,163,'τ = t − 80 ms, in seconds',25,'mute','end');
  return b+legend([['Measured','teal'],['Nonnegative limit','pink','8 7'],['Signed forecast','yellow','8 6']],242,622,287);
 }
 b+=txt(446,286,'Above the nonnegative limit',27,'yellow');
 return b+legend([['Measured','teal'],['Slow-only limit','pink','8 7']],352,622,290);
}

function convexProof(p){
 let b='', ox=259, oy=525, w=765;
 b+=ln(ox,oy,ox+w,oy,'grid',1,.9)+ln(ox,355,ox,oy,'grid',1,.9);
 const line=seq(81,j=>[ox+j/80*w,366+149*(1-Math.exp(-j/23))]);
 b+=ppath(pd(line),'teal',4);
 const j=18+Math.round(38*sm(p)), begin=line[j], end=line[j+11], m=(end[1]-begin[1])/(end[0]-begin[0]);
 b+=ln(begin[0]-84,begin[1]-84*m,begin[0]+105,begin[1]+105*m,'yellow',2);
 return b+txt(258,327,'Log energy',26,'mute')+txt(1028,561,'Time',22,'mute','end')+mid(628,'A positive mixture can only flatten.',32,'ink',true);
}
function bands(i,p){
 const b500=D.results['500'].rows.H450, A=AX(128,380,-25);
 if(i===24){
  return axes(A,1,'Energy remaining (dB)',5)+curve(A,far.observed,'teal',.08,.68,1)+curve(A,b500.observed,'pink',.08,Math.round(lerp(.08,.68,sm(p))*200)/200,1)
    +legend([['1 kHz','teal'],['500 Hz','pink']],441,618,220);
 }
 const y0=347,X=v=>194+(v-.85)/.40*885, cells=[['500 Hz',.948,'pink'],['1 kHz',1.082,'teal']];
 let b=mid(134,'Slow coefficient at the hall position',44,'ink',true);
 const overlay=sm((p-.08)/.83);
 b+=r(X(1),215,X(1.25)-X(1),220,'#ffd54a',.09)+ln(X(1),215,X(1),455,'yellow',2,.85,'5 7')+ln(X(.85),455,X(1.25),455,'grid',2,1);
 cells.forEach(([s,v,c],j)=>{const yy=322+84*j; b+=cir(X(v),yy,9,c)+txt(X(v)-12,yy-18,s,26,c,'end');});
 b+=ln(X(1.051),408,X(1.195),408,'teal',3,overlay)+cir(X(1.051),408,5,'teal',overlay)+cir(X(1.195),408,5,'teal',overlay);
 for(const v of [.9,1,1.1,1.2])b+=txt(X(v),491,v.toFixed(1),25,'mute','middle');
 return b+mid(527,'Whisker: 1 kHz sensitivity checks, not a confidence interval',23,'mute')+mid(585,'Only above 1 does the fast mode subtract.',31,'ink');
}
function labs(p){
 let b=txt(137,210,'Excitation',26,'mute')+txt(1129,208,'Rendered tail',26,'mute','end');
 b+=ln(234,277,395,277,'teal',2,.7)+ln(234,408,395,408,'teal',2,.7)+ln(875,277,1021,277,'teal',2,.7)+ln(875,408,1021,408,'teal',2,.7);
 b+=`<path d="M407 207H606V345H407Z M674 342H873V480H674Z" stroke="#75a5a7" fill="#102830" stroke-width="2.5"/>`;
 b+=`<path d="M605 268C734 261 566 419 675 416M675 377C563 376 732 307 606 306" stroke="#91dcd5" stroke-width="2.5" fill="none" marker-end="url(#arr)"/>`;
 const yy=277, xx=245;
 for(let i=0;i<9;i++){
  const h=i*13;
  b+=ln(xx+h,yy-16*Math.sin(i),xx+h,yy+16*Math.sin(i),'yellow',3,.80);
 }
 const X=seq(121,i=>[939+i*1.6,275+27*Math.exp(-i/35)*Math.sin(i*1.7)]);
 return b+ppath(pd(X),'yellow',2.25)+txt(508,284,'Delay group A',27,'teal','middle')+txt(774,422,'Delay group B',27,'teal','middle')+mid(566,'An energy envelope is not a pressure signal.',33,'ink',true);
}
function finalScene(p){
 let b=route(5,158,false);
 const A=AX(260,252,-39,0,211,860);
 let idx=0;
 for(const key of ['H050','H250','H450']){
   const k=['teal','yellow','pink'][idx++];
   b+=curve(A,q[key].observed,k,.08,.68,.87,'',3.3);
 }
 b+=mid(615,'Move the listener. Keep the rates. Test the tail.',42,'ink',true);
 return b;
}

function remainingForRoom(beat){
 const reveal=beat.endsWith('Answer');
 if(beat.startsWith('fourBins')){
  const vals=D.rawwave.H050.bandPower.slice(0,4), tops=vals.map(v=>v*210), xx=[257,509,761,1013], y=475;
  let z=txt(112,122,'Which sound energy is left after this point?',48,'ink','start',true);
  z+=txt(115,172,'Normalized energy per bin',26,'mute')+ln(139,y,1139,y,'grid',2);
  vals.forEach((v,k)=>{const x=xx[k],on=k>=2;z+=r(x-58,y-tops[k],116,tops[k],on?'teal':'mute',on?.95:.38,4)+txt(x,y-tops[k]-19,v.toFixed(3),30,on?'teal':'mute','middle',true);});
  z+=ln(630,207,630,509,'yellow',3,.96,'7 8')+txt(628,547,'Cut in this four-bin excerpt',27,'yellow','middle');
  if(reveal)z+=txt(640,618,vals[2].toFixed(3)+' + '+vals[3].toFixed(3)+' = '+(vals[2]+vals[3]).toFixed(3),41,'ink','middle',true);
  return z;
 }
 let z=txt(108,111,'Can a late tail just be noise?',52,'ink','start',true);
 const A=AX(214,347,-55,0);
 // Teaching contrast: constant background adds the remaining sample count times its power.
 const end=.68, signal=t=>Math.max(1e-15,(Math.exp(-21*(t-.08))-Math.exp(-21*(end-.08)))/(1-Math.exp(-21*(end-.08)))), noise=t=>.028*(end-t)/(end-.08);
 const pts=(f)=>seq(121,i=>{const t=.08+(end-.08)*i/121;return [A.X(t),A.Y(Math.max(-55,dbx(f(t))))];});
 z+=axes(A,1,'Integrated energy relative to start (dB)',5);
 z+=ppath(pd(pts(signal)),'teal',4,1)+txt(203,183,'Decaying signal',28,'teal');
 if(reveal){
  z+=ppath(pd(pts(t=>(signal(t)+noise(t))/1.028)),'yellow',4,1,'11 6')+txt(633,183,'Same decay + constant background power',27,'yellow');
  z+=txt(1089,479,'Apparent late tail',28,'yellow','end');
 }else z+=txt(1017,308,'Add the same power to every bin.',30,'ink','end');
 return z;
}
function renderFrame(i,p=1){
 if(typeof i==='string')return remainingForRoom(i);
 if(i<=1)return cover(i===0?0:1);
 switch(i){
  case 2:return pressure(2,0);
  case 3:return pressure(3,p);
  case 4:case 5:return chartCase(near,i,p);
  case 6:return geometry(i,p);
  case 7:return comparison(p);
  case 8:case 9:return sharedView(i,p);
  case 10:return interactive(i,p);
  case 11:case 12:return training(i,p);
  case 13:case 14:return chartCase(near,i,p);
  case 15:return scoreCard();
  case 16:return convexProof(p);
  case 17:case 18:return chartCase(far,i,p);
  case 19:return signedClinical(19,p);
  case 20:return signedClinical(i,p);
  case 21:case 22:return physical(i,p);
  case 23:return signedClinical(i,p);
  case 24:case 25:return bands(i,p);
  case 26:case 27:return chartCase(door,i,p);
  case 28:return chartCase(stair,i,p);
  case 29:return labs(p);
  case 30:return finalScene(p);
  case 31:return '';
 }
}
function sameChart(a,b,p){
 if(b===14&&a===13){
  return chartCase(near,14,p);
 }
 if(b===18&&a===17)return chartCase(far,18,p);
 if(b===27&&a===26)return chartCase(door,27,p);
 if(a===3&&b===4)return p<.40?region(pressure(3,1),1-sm(p/.38)):region(chartCase(near,4,sm((p-.4)/.6)),sm((p-.4)/.55));
 if(a===4&&b===5)return p<.26?region(chartCase(near,4),1-sm(p/.26)):region(chartCase(near,5,sm((p-.26)/.74)),sm((p-.26)/.42));
 if(a===8&&b===9)return sharedView(9,p);
 if(a===11&&b===12)return training(12,p);
 if(a===19&&b===20)return signedClinical(20,p);
 if(a===21&&b===22)return p<.32?region(physical(21,1),1-sm(p/.32)):region(physical(22,p),sm((p-.32)/.54));
 return null;
}
let datasetPos=1,datasetX=104;
let position=0,target=0,index=0,paused=false,raf=0,prev=null, shownMath=-2, shownControl=-2;
function screen(){
 const ki=Math.floor(position), a=position-ki,k=roomFlow[ki], b=roomFlow[Math.min(ki+1,N-1)];
 let art;
 if(a<1e-7)art=renderFrame(k,1);
 else if(k===0)art=cover(a);
 else{
  art=sameChart(k,b,a);
  if(art===null){
   if(a<.42)art=region(renderFrame(k,1),1-sm(a/.42));
   else if(a>.50)art=region(renderFrame(b,sm((a-.5)/.5)),sm((a-.50)/.42));
   else art='';
  }
 }
 scene.innerHTML=art;
 const landed=Math.abs(position-Math.round(position))<1e-7?roomFlow[Math.round(position)]:-1;
 if(landed!==shownMath){
  const row=mt[landed];
  math.hidden=!row;math.replaceChildren();
  if(row){
   math.style.fontSize=row.size+'px';math.style.top=row.y+'px';
   for(const latex of row.x){
    const n=document.createElement('p');n.className='math-line';math.append(n);window.katex.render(latex,n,{displayMode:true,throwOnError:true,strict:'error'});
   }
  }
  shownMath=landed;
 }
 if(landed!==shownControl){
  control.hidden=![10,27].includes(landed); control.style.top=landed===27?'576px':'550px';
  if(!control.hidden){
   if(landed===10){slider.min=0;slider.max=5;slider.value=datasetPos;el('sliderLabel').textContent='Microphone position';}
   else{slider.min=32;slider.max=112;slider.value=datasetX;el('sliderLabel').textContent='Inspect tail at';}
   updateControl();
  }
  shownControl=landed;
 }
 const bib=el('bibliography');
 bib.hidden=landed!==31;
}
function updateControl(){
 let value='';
 if(roomFlow[Math.round(position)]===10)value=datasetPos.toFixed(2)+' m';
 else value=(80+datasetX*5)+' ms';
 reading.textContent=value;slider.setAttribute('aria-valuetext',value);
}
slider.addEventListener('input',()=>{if(roomFlow[index]===10)datasetPos=slider.valueAsNumber;else if(roomFlow[index]===27)datasetX=slider.valueAsNumber;updateControl();screen();});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const nav=ProjectionControls.mount({count:N,goTo:i=>go(i,Math.abs(i-target)>1),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
function notify(){dispatchEvent(new CustomEvent('rir-position',{detail:{index,target}}));}
function settled(){
 position=target;index=target;prev=null;nav.update(index);screen();notify();
}
function frame(now){
 raf=0;
 if(prev===null)prev=now;
 const dt=Math.min(48,now-prev);prev=now;
 if(paused||position===target)return;
 const gap=target-position, speed=(Math.floor(position)===0&&target===1||target===0)?0.00060:0.00147, step=dt*speed;
 if(Math.abs(gap)<=step){settled();return;}
 position+=Math.sign(gap)*step;screen();raf=requestAnimationFrame(frame);
}
function go(i,direct=false){
 target=clip(Math.round(i),0,N-1);
 if(reduce.matches||direct||Math.abs(target-position)>1.28){
  paused=false;if(raf)cancelAnimationFrame(raf);raf=0;settled();
 }else if(!paused&&!raf&&position!==target){prev=null;raf=requestAnimationFrame(frame);}
}
function pause(){
 paused=!paused;prev=null;
 if(!paused&&!raf&&position!==target)raf=requestAnimationFrame(frame);
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,a,button,select,textarea'))return;
 const k=e.key.toLowerCase(); let run=null;
 if(['arrowright','arrowdown',' ','pagedown'].includes(k))run=()=>go(target+1);
 if(['arrowleft','arrowup','pageup'].includes(k))run=()=>go(target-1);
 if(k==='home')run=()=>go(0,true);
 if(k==='end')run=()=>go(N-1,true);
 if(k==='r')run=()=>go(0,true);
 if(k==='p')run=pause;
 if(run){e.preventDefault(); run();}
});
function resize(){stage.style.setProperty('--scale',Math.min(innerWidth/1280,(innerHeight-44)/720));}
addEventListener('resize',resize);resize();window.RoomStage={go,pause,flow:roomFlow,get index(){return index;},get position(){return position;},get target(){return target;},get paused(){return paused;}, get count(){return N;}};
const bib=el('bibliography');
const heading=document.createElement('h2');heading.textContent='References and credits';bib.append(heading);
const entries=document.createElement('div');bib.append(entries);
TalkSources.render(entries,TalkSources.collect(roomFlow.map(k=>typeof k==='number'?RIRCites[k]:{sources:[RIRSources[2],RIRSources.at(-1)]})),{columns:2});
const c=document.createElement('p');c.className='credit';c.textContent='Measured impulse responses and original geometry: McKenzie, Schlecht and Pulkki, Aalto Acoustics Lab (CC BY 4.0). Local processing, plots and model replay are original.';bib.append(c);
screen();
})();
