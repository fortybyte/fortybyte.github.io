(()=>{
"use strict";
const NS='http://www.w3.org/2000/svg', cholFlow=[0,1,2,3,4,5,'fill','fillAnswer',6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30], count=cholFlow.length;
const s=document.getElementById('field'), eq=document.getElementById('eq'), ctrl=document.getElementById('control'), workers=document.getElementById('workers'), refs=document.getElementById('refs');
const [D,H]=[CholData['05'],CholData['01']];
const C={teal:'#89e0cc',pink:'#f3a6ae',yellow:'#ffd54a',blue:'#719198',red:'#fb857f',ink:'#f4f4e9',dark:'#19313b'};
const Q=[1,2,3,4,6,8,12];
const nf=x=>x.toLocaleString('en-US');
const arc=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t), clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
let layer=s;
function el(tag, attrs,parent=layer) {const o=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))o.setAttribute(k,v);parent.append(o);return o;}
function group(attrs={}){return el('g',attrs);}
function txt(x,y,value,cls='',anchor='start'){el('text',{x,y,class:cls,'text-anchor':anchor}).textContent=value;}
function line(x1,y1,x2,y2,c=C.blue,w=1,alpha=1,dash=''){el('line',{x1,y1,x2,y2,stroke:c,'stroke-width':w,opacity:alpha,'stroke-dasharray':dash,class:'rule'});}
function box(x,y,w,h,fill=C.dark,stroke='',r=0,alpha=1){el('rect',{x,y,width:w,height:h,rx:r,fill,stroke:stroke||'none','stroke-width':2,opacity:alpha});}
function dot(x,y,r,fill=C.teal,stroke=''){el('circle',{cx:x,cy:y,r,fill,stroke:stroke||'none','stroke-width':2});}
function headline(t){txt(640,100,t,'ask','middle');}
function square(model,path,x,y,l,color=C.teal,opts={}){
 const old=layer;layer=group({transform:`translate(${x} ${y})`});
 box(0,0,l,l,'#12262e',opts.frame||'#416167',3);
 const sc=l/model.n;
 if(opts.bands)for(let i=1;i<opts.bands;i++){line(0,i*l/opts.bands,l,i*l/opts.bands,C.blue,1,.17);line(i*l/opts.bands,0,i*l/opts.bands,l,C.blue,1,.17);}
 el('path',{d:path,transform:`scale(${sc})`,fill:color,opacity:opts.opacity??1,'shape-rendering':'geometricPrecision'});
 layer=old;
}
function measure(x,y,w,key,v,max,c,phase=1) {
 txt(x,y+33,key,c===C.teal?'teal':'pink');
 box(x+235,y+3,w,37,'#233b44','',4);
 box(x+235,y+3,Math.max(1,w*v/max*phase),37,c,'',4);
 if(phase>.995)txt(x+245+w,y+33,nf(v),'num');
}
function axis(x,y,w,max,ticks) {
 line(x,y,x+w,y,C.blue,1.5,.8);
 ticks.forEach(a=>{const X=x+a*w/max;line(X,y,X,y+7,C.blue,2,.8);txt(X,y+37,nf(a),'tiny','middle');});
}
function arrow(x,y,x2,y2,c,w=3) {
 line(x,y,x2,y2,c,w);let a=Math.atan2(y2-y,x2-x); const q=12;line(x2,y2,x2-q*Math.cos(a-.45),y2-q*Math.sin(a-.45),c,w);line(x2,y2,x2-q*Math.cos(a+.45),y2-q*Math.sin(a+.45),c,w);
}
function cover(t) {
 const p=smooth(clamp(t,0,1));const x=arc(725,390,p),y=arc(143,98,p),l=arc(450,500,p);
 if(t<1){
   const theme=layer;layer=group({opacity:1-p});
   for(let k=2;k>=1;k--)square(D,D.rows,x+k*13,y-k*12,l,'#5b9f9c',{opacity:.26,bands:9});
   layer=theme;
 }
 square(D,D.rows,x,y,l,'url(#plume)',{bands:9});
 if(t<.76){
   const old=layer;layer=group({opacity:clamp(1-p*1.8,0,1)});
   txt(93,319,'Parallel','title');txt(93,420,'Sparse Cholesky','title');
   layer=old;
 }
 if(t>.78){const old=layer;layer=group({opacity:clamp((p-.78)/.22,0,1)});txt(890,643,'BCSSTK05 stiffness matrix','sm','end');layer=old;}
}
function pivot(frame,phase){
 const nodes=[[640,180],[350,360],[640,450],[930,360]];
 const [a,b,c,d]=nodes;
 line(...a,...b,C.teal,6);line(...a,...c,C.teal,6);line(...a,...d,C.teal,6);line(...b,...c,C.teal,6,.7);
 if(frame===5){line(...b,...d,C.pink,6,phase,'10 7');line(...c,...d,C.pink,6,phase,'10 7');}
 for(let z=0;z<4;z++){const [x,y]=nodes[z];dot(x,y,32,z===0?'#31433c':'#203743',z===0?C.yellow:C.teal);txt(x,y+10,z,'num','middle');}
 if(frame===3)headline('What does eliminating a pivot change?');
 if(frame===4)txt(640,590,'Which missing links appear?','ask','middle');
 if(frame===5)txt(640,576,'Two new links','ask gold','middle');
}
function part(frame,t){
 const colors=[C.teal,C.pink,C.yellow];const names=['One shore','Other shore','Separator'];
 const x=395,y=135,l=440;const sx=l/D.n;
 if(frame===7){
   square(D,D.rows,x,y,l,C.teal,{bands:9});
   Object.entries(D.membership).forEach(([i,k])=>box(x-26,y+i*sx,11,sx+.12,colors[k]));
   txt(640,650,'Can both shores begin without waiting?','ask','middle');
 }else{
   square(D,D.split,x,y,l,C.teal,{bands:0});
   let cum=0;D.sizes.forEach((n,i)=>{const off=cum*sx;box(x+off,y+off,n*sx,n*sx,'none',colors[i],0,.9*t);txt(x+off+n*sx/2,y+l+38,String(n),i===0?'teal':i===1?'pink':'gold','middle');cum+=n;});
   const l0=D.sizes[0]*sx,l1=D.sizes[1]*sx;
   box(x+l0,y,l1,l0,'none',C.blue,1,.95);box(x,y+l0,l0,l1,'none',C.blue,1,.95);
   txt(x+l0+l1/2,y+l0/2,'no links','sm','middle');txt(x+l0/2,y+l0+l1/2,'no links','sm','middle');
   txt(302,667,names[0],'teal','middle');txt(640,667,names[1],'pink','middle');txt(965,667,names[2],'gold','middle');
 }
}
function shelves(frame){
 const pos=[[375,220],[905,220],[375,390],[905,390],[640,550]];
 const g=frame===15;
 for(const [i,j] of [[0,2],[1,3],[2,4],[3,4]])arrow(pos[i][0],pos[i][1]+29,pos[j][0],pos[j][1]-31,i%2?C.pink:C.teal);
 for(let i=0;i<5;i++){
   const [x,y]=pos[i];const color=i===4?C.yellow:i%2?C.pink:C.teal;
   dot(x,y,29,'#203743',color);txt(x,y+9,g?[3,6,3,1,3][i]:['a','b','c','d','s'][i],'num','middle');
 }
 headline(g?'What is the longest required chain?':'Both shores must finish before the separator.');
 if(g){txt(640,646,'Illustrative dependency graph','sm','middle');}
}
function factors(phase,show){
 const poses=[[235,157],[716,157]];const n=D.n,l=327;
 square(D,D.degree.L,...poses[0],l,C.teal);square(D,D.separator.L,...poses[1],l,C.pink);
 txt(poses[0][0]+l/2,119,'Greedy degree','teal','middle');txt(poses[1][0]+l/2,119,'Separator last','pink','middle');
 if(show){
   txt(poses[0][0]+l/2,546,nf(D.degree.slots),'num teal','middle');txt(poses[1][0]+l/2,546,nf(D.separator.slots),'num pink','middle');
   txt(640,623,'Structural slots in L','sm','middle');
 }else txt(640,630,'Which stores fewer entries?','ask','middle');
}
function col(frame){
 const x=385,y=149,w=500;
 headline(frame===12?'Which later column is the parent?':'Every later neighbor lies on the parent chain.');
 for(const [k,v] of [0,1,2,3,4].entries()){
  const Y=y+60*k;box(x,Y,w,44,'#1e3440','',4);
  txt(x+22,Y+30,['column i','row 7','row 11','row 15','row 19'][k],k===0?'ink':'sm');
  if(k>0)dot(x+420,Y+22,9,k===1&&frame===13?C.yellow:C.teal);
 }
 if(frame===13)arrow(971,y+82,900,y+82,C.yellow,4);
 txt(640,564,frame===12?'Which affected row comes first in the elimination order?':'The first later row is 7.','ask', 'middle');
}
function treeplot(a,x,y,w,h,color,highlight){
 const [p,xy,path]=a.tree;
 const points=xy.map(([u,v])=>[x+w*u/10000,y+h*v]);const pathset=new Set(path);
 let bulk='',hot='';
 for(let i=0;i<p.length;i++){
  if(p[i]<0)continue;
  let piece=`M${points[i].join(' ')} L${points[p[i]].join(' ')}`;
  if(highlight&&pathset.has(i)&&pathset.has(p[i]))hot+=piece;else bulk+=piece;
 }
 el('path',{d:bulk,fill:'none',stroke:color,'stroke-width':1.25,opacity:.56});
 if(hot)el('path',{d:hot,fill:'none',stroke:C.yellow,'stroke-width':3.4,opacity:.9});
}
function schedule(n,phase){
 const x=238,w=842,max=16000, height=n===2?39:23, gap=n===2?49:32, starts=n===2?[185,374]:[157,350];
 for(let a=0;a<2;a++){
  const k=a?'separator':'degree', c=a?C.pink:C.teal, q=D[k].sched[n], y=starts[a];
  txt(x,y-20,a?'Separator last':'Greedy degree',a?'pink':'teal');
  for(let m=0;m<n;m++)box(x,y+m*gap,w,height,'#213943');
  const T=phase*max;
  let path='';
  for(const [l,r,i] of q.draw){const z=Math.min(r,T);if(z<=l)continue;const y0=y+i*gap; const l0=x+l*w/max;path+=`M${l0.toFixed(2)} ${y0}h${((z-l)*w/max).toFixed(2)}v${height}h${(-(z-l)*w/max).toFixed(2)}z`;}
  el('path',{d:path,fill:c,opacity:.88});
  for(const [l,r,i] of q.draw){if(T>=l&&r-l>=20){const k=x+l*w/max;line(k,y+i*gap,k,y+i*gap+height,'#142632',1.2,.85);}}
  if(T>=q.T){let end=x+q.T*w/max;line(end,y-3,end,y+n*gap-5,C.yellow,2,.85);txt(end+9,y+22,nf(q.T),'num');}
 }
 axis(x,546,w,max,[0,4000,8000,12000,16000]);txt(x+w/2,627,'Modeled update units','sm','middle');
}
function withoutAnswers(frame){
 if(frame===19||frame===21){
   let n=frame===19?2:4;
   headline(`Which finishes first on ${n} workers?`);
   let ys=[165,354];
   for(let i=0;i<2;i++){
    txt(272,ys[i]-18,i?'Separator last':'Greedy degree',i?'pink':'teal');
    for(let j=0;j<n;j++)box(272,ys[i]+j*30,735,20,'#263e48','',3);
   }
   txt(640,596,'Same archive and priority rule','sm','middle');
 }
 if(frame===25){
   square(H,H.rows,425,151,429,C.teal,{bands:8});
   headline('Can one ordering win on storage and span?');
   txt(640,630,'BCSSTK01 stiffness matrix','sm','middle');
 }
 if(frame===28){
  square(D,D.split,76,215,366,C.teal,{bands:9});
  txt(259,615,'BCSSTK05 stiffness matrix','sm','middle');
  txt(509,284,'Which would you choose for storage?','ask');
  txt(509,389,'Which for four modeled workers?','ask');
  txt(509,494,'What would require timing?','ask');
 }
}
function bars(point,phase){
 let k=Q[point]; headline(`${k} modeled ${k===1?'worker':'workers'}`);
 let x=145,w=620,max=32000;const d=D.degree.sched[k],s=D.separator.sched[k];
 measure(x,197,w,'Greedy degree',d.T,max,C.teal,phase);
 measure(x,320,w,'Separator last',s.T,max,C.pink,phase);
 [d,s].forEach((a,i)=>{const x0=x+235+w*a.bound/max;line(x0,185+i*123,x0,251+i*123,C.yellow,3,phase);});
 txt(x+235,443,'Yellow ticks are lower bounds.','sm');
 axis(x+235,472,w,max,[0,8000,16000,24000,32000]);
}
function comparisons(frame,phase){
 if(frame===18){
  headline('More work, shorter critical path');
  const values=[[D.degree.W,D.separator.W],[D.degree.S,D.separator.S]];
  for(let j=0;j<2;j++){
   let x=115+610*j,y=228,w=450;
   txt(x,y-50,['Total work','Critical path'][j],'ask'); 
   for(let i=0;i<2;i++){const c=i?C.pink:C.teal;const B=values[j][i];box(x,y+99*i,w,35,'#253e47','',4);box(x,y+99*i,w*B/(j?11000:32000)*phase,35,c,'',4);if(phase>.98)txt(x+5,y+78+99*i,nf(B),'num');}
  }
  txt(640,572,'Triangular updates','sm','middle');
 }else if(frame===26){
  headline('Greedy degree is smaller on both here.');
  txt(405,175,'Structural slots','ask','middle');txt(894,175,'Critical path updates','ask','middle');
  [H.degree,H.separator].forEach((a,i)=>{
   let y=244+i*119;const c=i?C.pink:C.teal;
   box(193,y,430,35,'#29404a','',4);box(681,y,410,35,'#29404a','',4);
   box(193,y,a.slots/550*430*phase,35,c,'',4);box(681,y,a.S/2500*410*phase,35,c,'',4);
   if(phase>.98){txt(193,y+76,nf(a.slots),'num');txt(681,y+76,nf(a.S),'num');}
  });
  txt(190,588,'Greedy degree','teal');txt(681,588,'Separator last','pink');
 }
}
const F={
3:String.raw`A_{ij}\;\leftarrow\; A_{ij}-\dfrac{A_{iv} A_{vj}}{A_{vv}}`,
6:String.raw`PAP^{\mathsf{T}}=LL^{\mathsf{T}},\qquad Ly=Pb,\quad L^{\mathsf{T}}z=y,\quad x=P^{\mathsf{T}}z`,
14:String.raw`c_i=\dfrac{d_i(d_i+1)}{2}`,
16:String.raw`W=\sum_i c_i,\qquad S=\max_{\text{chain }P}\sum_{i\in P} c_i,\qquad T_p\ge\max(W/p,S)`,
};
let eqKey=-1;
function appearEq(i,alpha){
 if(!F[i]||alpha<.76){eq.hidden=true;return;}
 eq.hidden=false;eq.style.top=(i===3?528:i===6?459:i===14?460:430)+'px';
 if(eqKey!==i){eqKey=i;katex.render(F[i],eq,{displayMode:true,output:"htmlAndMathml",strict:"error",throwOnError:true});}
}
function one(i,phase=1){
 if(i==='fill'||i==='fillAnswer'){
  const show=i==='fillAnswer';headline(show?'A missing link becomes a number':'Does this zero survive?');
  const numeric=[[4,2,-3],[2,6,0],[-3,0,6]];
  numeric.forEach((row,r)=>row.forEach((v,c)=>{
   const x=323+118*c,y=174+99*r, target=(r===1&&c===2)||(r===2&&c===1);
   box(x,y,100,82,'#223b44',target?C.yellow:(r===0||c===0?C.teal:C.blue),4);
   txt(x+50,y+56,String(v),'num','middle');
  }));
  [0,1,2].forEach(k=>{txt(373+118*k,156,String(k),'sm','middle');txt(292,223+99*k,String(k),'sm','middle');});
  txt(493,506,'Before eliminating 0','sm','middle');arrow(725,310,816,310,C.yellow);
  box(880,255,192,96,'#223b44',C.yellow,5);
  txt(976,319,show?'+1.5':'?','num','middle');
  if(show)txt(976,409,'0 − (2 × −3) / 4','ask','middle');
  else txt(976,409,'Updated link 1 to 2','sm','middle')+txt(976,453,'Old link − path through pivot','sm','middle');
  txt(640,613,show?'Now the remaining pair needs storage and work.':'Follow the two links through pivot 0.','ask','middle');
  return;
 }
 if(i<=1){cover(i);return;}
 switch(i){
 case 2:square(D,D.rows,429,126,422,C.teal,{bands:8});txt(640,632,nf(D.entries)+' nonzeros in A','num','middle');break;
 case 3:case 4:case 5:pivot(i,phase);break;
 case 6:
  square(D,D.rows,322,146,302);square(D,D.split,674,146,302);arrow(642,298,658,298,C.yellow);
  txt(640,598,'A permutation changes numbering, not the system.','ask','middle');break;
 case 7:case 8:part(i,phase);break;
 case 9:shelves(i);break;
 case 10:case 11:factors(phase,i===11);break;
 case 12:case 13:col(i);break;
 case 14:
  headline('Count one triangular update per pair.');
  {const x=509,y=170,k=78;
   for(let a=0;a<3;a++)for(let b=0;b<3;b++){box(x+b*k,y+a*k,66,66,a>=b?C.teal:'#223944','',2);}
   txt(744,351,'6 updates','num');txt(648,574,'d = 3 surviving neighbors','sm','middle');
  }break;
 case 15:shelves(i);break;
 case 16:headline('16 total updates, 10 on the longest chain');txt(640,275,'A schedule cannot outrun either lower bound.','ask','middle');break;
 case 17:
  headline('Two dependency forests on one archive');
  txt(150,162,'Greedy degree','teal');txt(740,162,'Separator last','pink'); 
  treeplot(D.degree,139,204,452,354,C.teal,true);treeplot(D.separator,719,204,452,354,C.pink,true);
  txt(640,629,'Earliest finish in modeled updates','sm','middle');break;
 case 18:comparisons(i,phase);break;
 case 19:case 21:case 25:case 28:withoutAnswers(i);break;
 case 20:schedule(2,phase);break;
 case 22:schedule(4,phase);break;
 case 23:bars(+workers.value,phase);break;
 case 24:
  headline('The critical path sets the plateau.');
  measure(130,224,700,'Greedy degree',9557,11000,C.teal,phase);
  measure(130,352,700,'Separator last',9013,11000,C.pink,phase);
  txt(640,566,'6 workers and up, among the tested counts','sm','middle');break;
 case 26:comparisons(i,phase);break;
 case 27:
  headline('Ordering also costs work.');
  [[218,212],[432,212],[218,426],[430,426]].forEach(([x,y],i)=>{box(x,y,179,170,'#223945',i%2?C.pink:C.teal,3);for(let j=0;j<4;j++)line(x+22,y+36+31*j,x+156,y+36+31*j,i%2?C.pink:C.teal,2,.47);});
  arrow(671,385,804,385,C.yellow,5);dot(898,300,24,C.teal);dot(1052,300,24,C.pink);dot(975,468,25,C.yellow);line(898,325,975,443,C.teal,5);line(1052,325,975,443,C.pink,5);
  txt(399,648,'Mesh patches','sm','middle');txt(978,648,'Quotient separators','sm','middle');break;
 case 29:
  square(D,D.rows,705,134,430,C.teal,{bands:8});
  txt(119,285,'Fewer entries','ask');txt(119,352,'need not mean','ask');txt(119,419,'a shorter finish.','ask gold');break;
 }
}
function loadRefs(){
 const done=new Set();
 refs.innerHTML='<h2>References and credits</h2>';
 const ol=document.createElement('ol');refs.append(ol);
 for(const name of CholRefs.flat()){const [title,url]=CholSources[name];if(done.has(url))continue;done.add(url);const li=document.createElement('li'),a=document.createElement('a');a.textContent=title;a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ol.append(li);}
 const p=document.createElement('p');p.className='note';p.textContent='Original plots from archived scientific matrices; toy diagrams and model schedule are authored for this talk.';refs.append(p);
 const aa=document.createElement('a');aa.href='./method.html';aa.target='_blank';aa.rel='noopener';aa.textContent='Method and evidence';refs.append(aa);
}
loadRefs();
let dest=0,pos=0,start=0,startT=0,ms=0,active=false,paused=false,raf=0,nav=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function stage(v){
 s.replaceChildren();layer=s;
 const i=Math.min(count-1,Math.floor(v+1e-5)),f=clamp(v-i,0,1);
 let showI=cholFlow[i],alpha=1;
 if(i===0&&f>.00001){cover(f);}
 else if(f>.00001&&i<count-1){
   showI=cholFlow[f<.50?i:i+1];alpha=f<.5?1-smooth(f/.5):smooth((f-.5)/.5);
   const old=layer;
   // Short crossfade with an empty beat at the midpoint keeps unlike captions from colliding.
   layer=group({opacity:alpha});one(showI,(showI===20||showI===22||showI===26)?(f<.5?1:alpha):1);layer=old;
 }else one(showI);
 appearEq(showI,alpha);
 refs.hidden=!(showI===30&&alpha>.96);
 ctrl.hidden=!(showI===23&&alpha>.96);
 if(!ctrl.hidden)document.getElementById('reading').value=String(Q[+workers.value]);
}
function loop(now){
 if(!active||paused)return;
 let u=clamp((now-startT)/ms,0,1); pos=arc(start,dest,smooth(u));stage(pos);
 if(u>=1){pos=dest;active=false;stage(pos);}else raf=requestAnimationFrame(loop);
}
function go(i,instant=false){
 i=clamp(Math.round(i),0,count-1);
 cancelAnimationFrame(raf);
 if(cholFlow[i]===23&&cholFlow[dest]!==23)workers.value=3;
 dest=i;nav.update(i);document.dispatchEvent(new Event('chol-position'));window.dispatchEvent(new Event('chol-position'));
 const direct=instant||reduced.matches||Math.abs(pos-dest)>1.80;
 if(direct||Math.abs(pos-dest)<1e-6){pos=dest;active=false;paused=false;stage(pos);return;}
 start=pos;startT=performance.now();ms=(Math.min(start,dest)<1?1540:1050)*Math.min(1,Math.max(.32,Math.abs(start-dest)));paused=false;active=true;raf=requestAnimationFrame(loop);
}
function toggle(){
 if(!active)return;
 if(paused){paused=false;start=pos;startT=performance.now();ms=Math.max(220,Math.abs(pos-dest)*1050);raf=requestAnimationFrame(loop);}
 else {paused=true;cancelAnimationFrame(raf);}
}
function step(d){
 if(active&&paused){
  let next=d>0?Math.ceil(pos+1e-6):Math.floor(pos-1e-6);
  go(next);return;
 }
 go(d>0&&dest===count-1?0:dest+d);
}
let seek=false;
document.addEventListener('input',e=>{if(e.target.matches('.projection-seek input'))seek=true;},true);
nav=ProjectionControls.mount({count,goTo:i=>{go(i,seek);seek=false;},replayAtEnd:true});
document.querySelector('.projection-seek input').setAttribute('data-guilloche','off');
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,button,a'))return;
 if(['ArrowRight','PageDown'].includes(e.key)){e.preventDefault();step(1);}
 if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();step(-1);}
 if(e.key===' '){e.preventDefault();toggle();}
 if(e.key.toLowerCase()==='r'){e.preventDefault();go(0,true);}
 if(e.key==='Home'){e.preventDefault();go(0,true);}
 if(e.key==='End'){e.preventDefault();go(count-1,true);}
});
workers.addEventListener('input',()=>{if(active){pos=dest;active=false;paused=false;cancelAnimationFrame(raf);}stage(pos);});
const fit=()=>document.documentElement.style.setProperty('--scale',String(Math.min(innerWidth/1280,innerHeight/720)));
window.addEventListener('resize',fit);fit();go(0,true);
window.CholStage={go,count,flow:cholFlow,state:()=>({pos,dest,active,paused}),toggle};
})();
