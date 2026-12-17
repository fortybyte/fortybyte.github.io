'use strict';
(()=>{
const d=window.PHASE, original=d.visual['0'], transferred=d.visual['3'];
const stage=document.getElementById('stage'),face=document.getElementById('face'),cam=document.getElementById('camera'),camtext=document.getElementById('camtext'),photo=document.getElementById('evidence'),clip=document.getElementById('clipwindow');
const heading=document.getElementById('entry-heading');let titleFrom=1,titleTo=1,titleNow=1;
const motion=matchMedia('(prefers-reduced-motion: reduce)');let idx=0, target=null, live=null, from=null, animation=0, startTime=0, paused=false, pauseStarted=0,audio=null, audioKey='';
const count=38;
const clamp=(a,l,h)=>Math.min(h,Math.max(a,l)), lerp=(a,b,p)=>(1-p)*a+p*b, e=p=>p*p*(3-2*p);
const fix=(x,n=2)=>Number(x).toFixed(n).replace(/^-/,'−');
const t=(x,y,w,c='',a='start')=>'<text x="'+x+'" y="'+y+'" class="'+c+'" text-anchor="'+a+'">'+w+'</text>';
const line=(x,y,X,Y,c='grid',end='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" class="'+c+'"'+(end?' marker-end="url(#'+end+')"':'')+'/>';
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+c+'"/>';
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" class="'+c+'"/>';
const path=(defs,c)=>'<path d="'+defs+'" class="'+c+'"/>';
const img=(file,x,y,w,h)=>'<image href="media/'+file+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none"/>';
const marker=(n,c)=>'<marker id="'+n+'" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="'+c+'"/></marker>';
const main=q=>'<svg class="front" viewBox="0 0 1280 720" aria-label="Projected evidence" role="img"><defs>'+marker('arr-teal','tealFill')+marker('arr-pink','pinkFill')+marker('arr-yellow','yellowFill')+marker('arr-muted','mutedFill')+'</defs>'+q+'</svg>';
const prompt=(q,c='')=>'<div class="prompt '+c+'">'+q+'</div>';
const mat=(q,c='')=>'<div class="math '+c+'" data-tex="'+encodeURIComponent(q)+'"></div>';
const sourceMap={
 consistency:['Wisdom et al., Differentiable Consistency Constraints (ICASSP 2019), §§2–3','https://doi.org/10.1109/ICASSP.2019.8682783'],
 phasebook:['Le Roux et al., The Phasebook (ICASSP 2019), §2','https://doi.org/10.1109/ICASSP.2019.8682587'],
 corpus:['Panayotov et al., LibriSpeech (OpenSLR SLR12, CC BY 4.0)','https://www.openslr.org/12/'],
 mix:['Cosentino et al., LibriMix controlled mixtures (2020)','https://arxiv.org/abs/2005.11262'],
 dft:['Griffin and Lim, waveform estimation from modified STFT (1984)','https://doi.org/10.1109/TASSP.1984.1164317'],
 sisdr:['Le Roux et al., scale-invariant SDR (ICASSP 2019)','https://doi.org/10.1109/ICASSP.2019.8683855'],
 sips:['Richter et al., SIPS (NeurIPS 2026), §§3–4 and Table 3','https://www.merl.com/publications/docs/TR2026-183.pdf#page=12'],
 venue:['NeurIPS 2026 official program (SIPS)','https://neurips.cc/virtual/2026/poster/148915'],
 derr:['Rodrigues et al., phase and weak supervision (ICASSP 2026)','https://www.cmsworkshops.com/ICASSP2026/view_paper.php?PaperNum=13530&bare=1'],
 derrpaper:['Rodrigues et al., authors’ full manuscript, §§3–4','https://arxiv.org/html/2511.17346v1#S3'],
 aud:['Named archive sample IDs and all traces (local media credits)','MEDIA-CREDITS.md']};
const priorIndices={"0": 0, "1": 1, "2": 2, "3": 3, "4": 4, "6": 5, "7": 6, "8": 7, "10": 8, "11": 9, "12": 10, "13": 11, "14": 12, "15": 13, "16": 14, "17": 15, "18": 16, "21": 17, "22": 18, "23": 19, "24": 20, "25": 21, "26": 22, "27": 23, "28": 24, "29": 25, "30": 26, "31": 27, "32": 28, "33": 29, "34": 30, "36": 31, "37": 32};
const addedSources={5:['corpus','phasebook'],9:['corpus','phasebook'],19:['corpus','consistency'],20:['corpus','consistency'],35:['corpus','aud','phasebook']};
const onSlide=k=>{
 if(addedSources[k])return addedSources[k].map(x=>sourceMap[x]);
 const i=priorIndices[k];
 const sourceKeys=i<=2?['corpus','aud']:i<=11?['corpus','mix']:i<=20?['dft','corpus']:i<=24?['sisdr','corpus']:i<=26?['sips','venue']:i===27?['derr','derrpaper']:i<=31?['corpus','aud']:Object.keys(sourceMap);
 return sourceKeys.map(k=>sourceMap[k]);
};
const scopeRaw=(name)=>d.scope[name]||d.scope[name.replace('held','development')];
const branchData=(s,scale=347,y=319,x=470)=>({left:x,y,right:x+scale,s:x+scale*s.sNorm[0],b:scale*Math.abs(s.sNorm[1]),a:scale*Math.hypot(...s.sNorm),c:scale*Math.hypot(...s.tNorm),scale,sign:Math.sign(s.sNorm[1])});
const wave=(pts,x,y,w,h,c='trace')=>{
 const r=pts.map((p,i)=>(i?'L':'M')+(x+i*w/(pts.length-1)).toFixed(2)+' '+(y-h*p).toFixed(2)).join(' ');return path(r,c);
};
function waves(set,ys,labels,x=160,w=935,h=177,marks=true){
 let r='';
 for(let j=0;j<ys.length;j++){
  const y=ys[j], c=['trace','trace pinkStroke','trace yellowStroke'][j%3];
  r+=t(x,y-34,labels[j],j===1?'pink':'teal')+line(x,y,x+w,y)+wave(set[j],x,y,w,h,c);
  if(marks){const tx=x+w*original.tms/2048;r+=line(tx,y-26,tx,y+33,'yellowStroke thin dash');}
 }
 return r;
}
function audioButtons(which){
 const buttons=which===0?[['mix','Mix'],['one','Voice 1'],['two','Voice 2']]:[['one','Recorded voice 1'],['mirror-one','Reflected estimate']];
 return '<div class="audio-controls" aria-label="Optional audio plates">'+buttons.map(([id,n])=>'<button data-audio="'+id+'" aria-pressed="false" type="button">'+n+'</button>').join('')+'</div>';
}
function photoR(s){
 const x=131,y=167,w=692,h=315,zx=905,zy=193,zw=222,zh=222;
 const f0=Math.max(1,s.pos[2]);
 const rw=zw/(s.pos[1]-s.pos[0]), rh=zh/(s.pos[3]-f0);
 const fx=x+s.pos[0]*w/257,fy=y+(81-s.pos[3])*h/80,fw=(s.pos[1]-s.pos[0])*w/257,fh=(s.pos[3]-f0)*h/80;
 return img('transfer-wide.png',x,y,w,h)+rect(fx,fy,fw,fh,'yellowStroke thin')+
  line(fx+fw,fy,880,zy,'yellowStroke thin faint')+line(fx+fw,fy+fh,880,zy+zh,'yellowStroke thin faint')+
  img('transfer.png',zx,zy,zw,zh)+rect(zx+(s.pick[0]-s.pos[0])*rw,zy+(s.pos[3]-1-s.pick[1])*rh,rw,rh,'yellowStroke thin')+
  t(x,132,'Held mixture','muted')+t(zx,459,s.tms+' ms, '+fix(s.hz,2)+' Hz','num yellow');
}
function geom(s,mode=0,hlevel=1,yy=323,sc=347){
 const g=branchData(s,sc,yy);
 const {left,y,right,b,a,c,scale}=g;
 const px=g.s, mag1=fix(a/scale), mag2=fix(c/scale), up=y-b, dn=y+b;
 let q=line(left-79,y,right+78,y,'grid')+line(left,y,left,y-202,'grid');
 q+=line(left,y,right,y,'yellowStroke','arr-yellow')+circle(left,y,5,'yellowFill')+circle(right,y,4.5,'yellowFill');
 q+=t(left,y+32,'0','num muted','middle')+t(right,y+34,'1','num yellow','middle')+t((left+right)/2,y+34,'Mixture','yellow','middle');
 if(mode===0||mode===10){
  q+=circle(left,y,a,'tealStroke thin faint')+circle(right,y,c,'pinkStroke thin faint')+
  t(left-20,105,'Voice 1 radius '+mag1,'teal','end')+t(right+20,105,'Voice 2 radius '+mag2,'pink');
 }else if(mode===1||mode===2||mode===11){
  const end1=left+a,end2=left+a+c;const z=mode===2?1:0;
  q+=line(left,y,mode===2?end1:px,mode===2?y:up,'tealStroke','arr-teal')+
  line(mode===2?end1:px,mode===2?y:up,mode===2?end2:right,y,'pinkStroke','arr-pink');
  if(!z)q+=line(left,y,px,dn,'tealStroke dash','arr-teal')+line(px,dn,right,y,'pinkStroke dash','arr-pink')+circle(px,up,6,'tealFill')+circle(px,dn,5,'tealFill')+t(px+12,up-12,'Choice A','teal')+t(px+12,dn+29,'Choice B','teal');
  if(z)q+=line(right,y+12,end2,y+12,'redStroke')+t(end2+11,y-16,fix((a+c)/scale),'red num')+t(right+7,y+54,'Excess length','red');
  q+=t(left-10,102,'Voice 1 magnitude '+mag1,'teal','end')+t(right+8,102,'Voice 2 magnitude '+mag2,'pink');
  if(mode===11){
    const sy=g.sign>0?up:dn;
    q+=circle(px,sy,18,'yellowStroke')+line(px+19,sy,885,176,'yellowStroke thin')+t(901,184,'Recorded branch','yellow')+t(170,519,'x = '+fix(s.sNorm[0])+', h = ±'+fix(Math.abs(s.sNorm[1])),'num');
  }
 }else if(mode===3){
  q+=line(px,y-9,px,y-114,'grid dash')+line(left,y-10,px,y-10,'tealStroke thin')+circle(px,y,5,'tealFill')+t((left+px)/2,y-25,'x','teal','middle');
  q+=line(px,y-10,right,y-10,'pinkStroke thin')+t((px+right)/2,y-25,'1 − x','pink','middle')+t(left,y-211,'The two radii share one height.','muted','middle');
 }else if(mode===4||mode===5){
  const h=y-b*hlevel;
  q+=line(px,y-b,px,y+b,'grid dash')+line(left,y,px,h,'tealStroke','arr-teal')+line(px,h,right,y,'pinkStroke','arr-pink')+
   circle(px,h,6,'yellowFill')+t(px-13,(y+h)/2-10,mode===5?fix(hlevel*b/scale):'h','num teal','end');
  q+=t(left-10,104,'Voice 1 magnitude '+fix(Math.hypot(px-left,h-y)/scale),'teal','end')+
   t(right+8,104,'Voice 2 magnitude '+fix(Math.hypot(right-px,h-y)/scale),'pink');
 }
 return q;
}
function stylized(){
 let q='';
 const xv=(u)=>185+u*153,y0=404;
 for(let j=0;j<6;j++)q+=line(xv(j),235,xv(j),452,'grid dash');
 const curve=(offset)=>Array.from({length:65},(_,i)=>[(xv(0)+offset+(612*i/64)).toFixed(2),(y0-169*Math.sin(Math.PI*i/64)**2).toFixed(2)]).map((j,k)=>(k?'L':'M')+j.join(' ')).join(' ');
 q+=path(curve(0),'trace')+path(curve(153),'trace pinkStroke')+line(xv(3),195,xv(3),489,'yellowStroke dash');
 q+=t(xv(3),528,'Same sample in both windows','yellow','middle')+t(241,203,'Window A','teal')+t(868,203,'Window B','pink');
 q+=circle(xv(3),404-169/2,7,'tealFill')+circle(xv(3),404-169,7,'pinkFill')+t(xv(3)+16,311,'0.5','num teal')+t(xv(3)+16,230,'1.0','num pink')+t(235,484,'Illustrative tapers','sm muted');
 return q;
}
const example=(show)=>t(286,152,'Window A','teal')+t(994,152,'Window B','pink','end')+
  t(286,209,'Weight 0.5','muted')+t(994,209,'Weight 1','muted','end')+
  t(286,255,'Tapered reading +0.6','num teal')+t(994,255,'Tapered reading −0.2','num pink','end')+
  line(395,284,566,331,'tealStroke','arr-teal')+line(885,284,714,331,'pinkStroke','arr-pink')+
  circle(640,350,12,'yellowFill')+(show?t(640,409,'Shared sample +0.08','lg yellow','middle'):t(640,409,'One sample value?','lg','middle'));
function spread(){
 const q=original.spread, xa=194, step=81, by=476;let s=line(xa-10,by,xa+step*11-6,by,'major')+
 t(xa,130,'Source 1 after reanalysis','lg')+t(xa,169,'Squared coefficient change','muted');
 q.forEach(([label,val],i)=>{const x=xa+i*step,w=38,h=260*val/16;s+=rect(x,by-h,w,h,i===5?'yellowFill':'tealFill')+t(x+w/2,by+32,i===5?'87':String(i-5).replace('-','−'),'num muted','middle');});
 return s+t(641,563,'Frame 87 and adjacent frame offsets','muted','middle');
}
function calcplot(data,step,metric=0){
 const xa=220,yb=475,w=810,h=287,ys=(z)=>yb-z*h;
 const a=data.results['all-positive'].pairMediansCombined,b=data.results['random'].pairMediansCombined;
 const ma=data.results['all-reflected'].pairMediansCombined;
 const xt=k=>xa+k*w/6;
 const list=[[a,'tealStroke','teal'],[b,'pinkStroke','pink'],[ma,'yellowStroke','yellow']];
 let q=t(xa,95,metric?'Reference SI-SDR (dB)':'Source 1 residual (% of pair reference energy)','lg');
 const base=metric?0:0, scale=metric?25:.06;
 for(let k=0;k<=5;k++){const y=ys(k/5);q+=line(xa,y,xa+w,y)+t(xa-18,y+7,metric?String(k*5):fix(k*scale/5*100,1),'sm muted','end');}
 d.steps.forEach((r,i)=>{q+=t(xt(i),yb+31,String(r),'num muted','middle');});
 q+=t(xa+w/2,yb+66,'Rounds','muted','middle');
 list.forEach(([src,c,col],j)=>{
  const ce=j===2?'faint ':'';
  const ss=src.slice(0,step+1);
  const aa=ss.map((pt,i)=>(i?'L':'M')+xt(i)+' '+ys(clamp((pt[metric]-base)/scale,0,1))).join(' ');
  const val=src[step][metric];
  q+=path(aa,c+' '+ce)+circle(xt(step),ys(clamp((val-base)/scale,0,1)),7,col+'Fill');
  q+=line(xa+7+j*255,131,xa+34+j*255,131,c)+t(xa+43+j*255,137,['Upper branches','Random signs','Oracle-reflected'][j],col);
 });
 return q;
}
function diagnostic(){
 return line(640,160,640,505,'grid')+
 t(320,220,'Can one waveform produce this?','lg teal','middle')+t(960,220,'Is it the right waveform?','lg pink','middle')+
 t(320,411,'Candidate versus reanalysis','muted','middle')+t(960,411,'Estimate versus isolated source','muted','middle');
}
function report(scope,metric){
 const data=scopeRaw(scope);
 const aa=data.results['all-positive'].pairMediansCombined, bb=data.results['random'].pairMediansCombined;
 const v=k=>metric?fix(k)+' dB':fix(k*100)+'%';
 let q=t(648,147,metric?'A score against the recorded source':'A score without the recorded source','lg','middle');
 const labels=['Upper branches','Random signs'];[aa,bb].forEach((ss,i)=>{
  const col=i?'pink':'teal', y=252+112*i;
  q+=t(245,y,labels[i],col)+t(646,y,v(ss[0][metric]),'num '+col,'middle')+line(771,y-8,839,y-8,col+'Stroke','arr-'+col)+t(977,y,v(ss.at(-1)[metric]),'num '+col,'middle');
 });
 return q+t(646,198,'Before','muted','middle')+t(977,198,'After 32 rounds','muted','middle')+t(648,531,data.mixes+' controlled mixtures, '+data.pairs+' separate source pairs','muted','middle');
}
function paper(){
 let q=t(367,126,'FlexIO, then FlexIO + SIPS','lg','middle')+t(1007,126,'WHAMR!','muted','end');
 const labels=['SI-SDR (dB)','UTMOS','Word error rate'];
 const from=[8.45,2.79,21.50],to=[8.51,3.01,23.43];
 labels.forEach((n,i)=>{
   const y=237+104*i,col=i===2?'red':'teal';
   q+=t(245,y,n)+t(627,y,fix(from[i])+(i===2?'%':''),'num','middle')+
   line(719,y-8,814,y-8,col+'Stroke','arr-'+(i===2?'pink':'teal'))+
   t(940,y,fix(to[i])+(i===2?'%':''),'num '+col,'middle');
 });
 return q+t(650,542,'Reported in Richter et al., Table 3','sm muted','middle');
}
function references(){return '<section id="sources" aria-label="References and credits"><h2>References and credits</h2><ol>'+TalkSources.collect(Array.from({length:count},(_,i)=>({sources:onSlide(i)}))).map(([n,url])=>'<li><a href="'+url+'"'+(url.startsWith('http')?' target="_blank" rel="noopener"':'')+'>'+n+'</a></li>').join('')+'</ol></section>';}
const ctrl=(id,label,min,max,step,val)=>'<div class="science-control"><label for="'+id+'">'+label+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output for="'+id+'" id="'+id+'-out"></output></div>';

function normalizeCue(){
 const a=original, g=branchData(a);
 return main(t(642,142,'Use the mixture as the ruler','lg','middle')+
 t(642,220,a.tms+' ms, '+fix(a.hz,1)+' Hz','muted','middle')+
 line(252,357,1021,357)+line(340,357,935,357,'yellowStroke','arr-yellow')+
 circle(340,357,6,'yellowFill')+t(340,405,'0','num muted','middle')+t(935,405,'1','num yellow','middle'))+
 mat(String.raw`z_1=S_1/Y,\quad z_2=S_2/Y,\quad z_1+z_2=1`);
}
function cancellationCue(){
 const a=original, s=Math.hypot(...a.sNorm),q=Math.hypot(...a.tNorm);
 const x0=230,w=465,join=x0+s*w,end=x0+(s+q)*w,one=x0+w;
 return main(t(640,130,'Magnitude alone cannot add the voices','lg','middle')+
 t(157,207,'Same recorded bin, lengths on a common scale','muted')+
 line(x0,295,one,295,'yellowStroke','arr-yellow')+t(one+20,305,'Mixture 1.00','num yellow')+
 line(x0,420,join,420,'tealStroke','arr-teal')+line(join,420,end,420,'pinkStroke','arr-pink')+
 t((x0+join)/2,393,fix(s,3),'num teal','middle')+t((join+end)/2,393,fix(q,3),'num pink','middle')+
 t(end+31,430,fix(s+q,3),'num red')+
 line(one,311,one,476,'yellowStroke thin dash'))+prompt('The arrows need opposing components to add to 1.');
}
function splitTrap(answer){
 const w=original.whole[2], half=w.map(x=>x/2);
 const i=w.reduce((j,s,k)=>Math.abs(s)>Math.abs(w[j])?k:j,0), x=175+920*i/(w.length-1);
 return main(t(642,130, answer?'Both outputs can be consistent and wrong':'Could a separator just halve the recording?','lg','middle')+
 waves([w,half,half],[235,366,493],['Recorded mixture',answer?'Output A: mixture ÷ 2':'Output A',answer?'Output B: mixture ÷ 2':'Output B'],175,920,127,false)+
 line(x,205,x,546,'yellowStroke thin dash')+(!answer?t(1090,575,'Same time and vertical scales','muted','end'):''))+
 (answer?mat(String.raw`Y/2+Y/2=Y,\quad P(Y/2)=Y/2`,'secondary'):prompt('Would the outputs sum correctly? Would each be a valid STFT?'));
}
function observationForward(){
 return main(geom(transferred,1)+t(644,535,'Both branches match the local measurements.','muted','middle'))+
 prompt('A second microphone could add new evidence.');
}

function build(n){
 switch(n){
 case 0:return '';
 case 1:return '';
 case 2:return '';
 case 3:return main(waves(original.whole,[182,314,446],['Recorded voice 1','Recorded voice 2','Controlled sum']))+audioButtons(0);
 case 4:return main(img('tile.png',190,208,423,301)+rect(190+423*(original.pick[0]-original.pos[0])/(original.pos[1]-original.pos[0]),208+301*(original.pos[3]-1-original.pick[1])/(original.pos[3]-original.pos[2]),423/(original.pos[1]-original.pos[0]),301/(original.pos[3]-original.pos[2]),'yellowStroke thin')+line(619,357,746,357,'yellowStroke','arr-yellow')+
 t(796,302,original.tms+' ms','num yellow')+t(796,357,fix(original.hz,1)+' Hz','num yellow')+
 t(797,412,'One complex coefficient','muted'))+prompt('A length and an angle');
 case 5:return normalizeCue();
 case 6:return main(geom(original,0))+prompt('Where could both arrows meet?');
 case 7:return main(geom(original,1))+prompt('Same mixture. Same two lengths.');
 case 8:return main(geom(original,2))+prompt('Borrow both angles from the mixture?');
 case 9:return cancellationCue();
 case 10:return main(geom(original,3))+mat('x^2+h^2=a^2,\\quad (1-x)^2+h^2=b^2')+mat('x=\\frac{a^2-b^2+1}{2}','secondary');
 case 11:return main(geom(original,4))+mat('h=\\pm\\sqrt{a^2-x^2}')+prompt('How much remains unknown?');
 case 12:return '<div id="dyn"></div>'+ctrl('phase','Shared height (%)',-100,100,1,100);
 case 13:return main(rect(173,141,935,342,'grid')+img('spec.png',174,142,933,339)+rect(482,289,124,78,'yellowStroke thin')+
 t(644,553,'Choose a branch for every tile?','lg','middle'));
 case 14:return main(stylized());
 case 15:return main(example(0))+prompt('Two illustrative readings of one sample');
 case 16:return main(example(1))+mat('\\widehat{x}=\\frac{w_1d_1+w_2d_2}{w_1^2+w_2^2}')+prompt('Weighted overlap-add');
 case 17:return main(t(306,285,'Candidate','lg','middle')+line(427,273,506,273,'yellowStroke','arr-yellow')+t(641,285,'Synthesize','lg teal','middle')+line(774,273,850,273,'yellowStroke','arr-yellow')+t(988,285,'Reanalyze','lg pink','middle'))+
 mat('P=\\mathrm{STFT}\\circ\\mathrm{iSTFT},\\qquad P^2=P')+prompt('A spectrum a single waveform can produce');
 case 18:return main(t(641,203,'Both estimates still add to Y?','xl','middle'))+
 mat('\\widehat S+\\widehat T=Y','centered')+mat('P(\\widehat S)+P(\\widehat T)=\\,?','secondary');
 case 19:return splitTrap(false);
 case 20:return splitTrap(true);
 case 21:return main(spread());
 case 22:return main(diagnostic())+mat('\\|Z-PZ\\|^2','top')+prompt('Two different questions');
 case 23:return main(t(250,237,'Choose a branch','lg teal','middle')+line(420,228,526,228,'tealStroke','arr-teal')+t(654,237,'Synthesize','lg yellow','middle')+line(778,228,860,228,'pinkStroke','arr-pink')+t(996,237,'Reanalyze','lg pink','middle')+
 path('M1000 273 Q1000 349 650 349 Q250 349 250 277','major dash')+t(647,395,'Choose the nearer legal branch','muted','middle')+t(647,564,'Half spectrum: interior bins ×2, DC and Nyquist ×1','sm muted','middle'))+
 mat('Z_{k+1}=\\operatorname{nearest}_{\\{Z_+,Z_-\\}}(PZ_k)')+prompt('If consistency improves, must truth improve?');
 case 24:return '<div id="dyn"></div>'+ctrl('rounds','Measured round',0,6,1,0);
 case 25:return main(t(642,100,'Same recording scale','muted','middle')+
 waves([original.waveTile[0],original.waveTile[3]],[235,383],['Recorded voice 1','Reflected estimate'],168,928,252,false))+audioButtons(1)+mat('\\mathrm{SI\!\!- SDR}=10\\log_{10}\\frac{\\|\\alpha s\\|^2}{\\|\\widehat s-\\alpha s\\|^2},\\quad\\alpha=\\frac{\\langle s,\\widehat s\\rangle}{\\|s\\|^2}');
 case 26:return main(report('held-equal',1))+prompt('Equal RMS before mixing');
 case 27:return main(report('held-stress',1))+prompt('Second source: quieter and cropped 4 ms later');
 case 28:{
   const H=scopeRaw('held-equal'),AR=H.results['all-positive'].pairMediansCombined[0],R=H.results['random'].pairMediansCombined[0];
   return main(t(642,137,'Both starts fit every local triangle','lg','middle')+
   t(594,239,'Residual (% of pair ref. energy)','sm muted','middle')+t(926,239,'Reference SI-SDR (dB)','sm muted','middle')+
   t(239,317,'Upper branches','teal')+t(239,411,'Random signs','pink')+
   t(594,317,fix(100*AR[0]),'num teal','middle')+t(926,317,fix(AR[1]),'num teal','middle')+
   t(594,411,fix(100*R[0]),'num pink','middle')+t(926,411,fix(R[1]),'num pink','middle'))+mat('\\|Z-S\\|^2=\\|PZ-S\\|^2+\\|Z-PZ\\|^2')+prompt('Lower residual need not mean better separation');
 }
 case 29:return main(t(327,150,'Existing separator','lg teal','middle')+t(954,150,'Clean-speech prior','lg pink','middle')+
 t(327,276,'Predictor drift','teal','middle')+t(954,276,'Score denoising','pink','middle')+
 line(345,314,553,427,'tealStroke','arr-teal')+line(936,314,727,427,'pinkStroke','arr-pink')+
 t(643,484,'SIPS sampling step','lg yellow','middle')+t(645,589,'NeurIPS 2026','sm muted','middle'))+mat('\\widehat{v}=P_{\\phi}(y)-y','secondary');
 case 30:return main(paper());
 case 31:return main(t(645,237,'Is observed phase still informative?','xl','middle')+
 t(645,369,'Direct speech plus late reverberation','lg teal','middle')+t(646,483,'Weak supervision, not exact magnitudes','pink','middle')+
 t(645,570,'Rodrigues et al., ICASSP 2026','sm muted','middle'));
 case 32:return main(photoR(transferred))+prompt('The new mixture is fixed.');
 case 33:return main(geom(transferred,10,1,295,314))+prompt('Can these lengths identify the recorded branch?');
 case 34:return main(geom(transferred,11))+prompt('The sum did not tell us which branch was recorded');
 case 35:return observationForward();
 case 36:return main(geom(original,1))+prompt('Which extra measurement would distinguish them?');
 default:return references();
 }
}
function dyn(){
 const holder=document.getElementById('dyn');
 if(idx===12){
  const el=document.getElementById('phase'),nn=+el.value,eout=document.getElementById('phase-out');
  const s=original;
  holder.innerHTML=main(geom(s,5,nn/100,314)+t(642,442,Math.abs(nn)===100?'Exact magnitudes':'Mixture still exact','yellow','middle'));
  eout.value=fix(nn,0)+'%';el.setAttribute('aria-valuetext',eout.value);
 }
 if(idx===24){
  const el=document.getElementById('rounds'),nn=+el.value,eout=document.getElementById('rounds-out'),data=scopeRaw('held-equal');
  holder.innerHTML=main(calcplot(data,nn));
  const v=data.results.random.pairMediansCombined[nn][0];
  eout.value=d.steps[nn]+' rounds, '+fix(v*100)+'%';el.setAttribute('aria-valuetext',eout.value);
 }
}
const getCamera=(i)=>{
 if(i>2)return null;
 const b=[{x:563,y:145,w:591,h:418,r:[563,145,591,418],o:1},{x:144,y:123,w:993,h:460,r:[144,123,993,460],o:1},{x:144,y:123,w:993,h:460,r:[144,123,993,460],o:1}];
 return b[i];
};
function imageFrame(c){
 if(!c){cam.style.opacity='0';return;}
 Object.entries({x:c.x,y:c.y,width:c.w,height:c.h}).forEach(([k,v])=>photo.setAttribute(k,v));
 ['x','y','width','height'].forEach((k,i)=>clip.setAttribute(k,c.r[i]));
 cam.style.opacity=c.o;
}
function cueCam(){
 camtext.innerHTML=idx===2?main(
  rect(144+993*(original.pick[0]-.5)/257,123+460*(80-original.pick[1]-.5)/80,12,12,'yellowStroke thin')+
  t(146,625,'Time (ms)','muted')+t(1137,625,'Frequency up to 2.50 kHz','muted','end')):'';
}
function render(){
 face.innerHTML=build(idx);
 face.querySelectorAll('[data-tex]').forEach(x=>{
  katex.render(decodeURIComponent(x.dataset.tex),x,{throwOnError:true,displayMode:true,strict:'ignore'});
 });
 for(const id of ['phase','rounds'])document.getElementById(id)?.addEventListener('input',dyn);
 if(idx===12||idx===24)dyn();
 for(const bt of face.querySelectorAll('[data-audio]')){
  bt.onclick=()=>{
   const key=bt.dataset.audio, oldKey=audioKey;
   stopAudio();
   if(key===oldKey)return;
   audio=new Audio('media/'+key+'.wav');audioKey=key;
   bt.setAttribute('aria-pressed','true');
   audio.addEventListener('ended',stopAudio,{once:true});
   const playing=audio;audio.play().catch(()=>{if(audio===playing)stopAudio();});
  };
 }
 cueCam();
}
function stopAudio(){
 if(audio){audio.pause();audio=null;}
 audioKey='';for(const b of face.querySelectorAll('[data-audio]'))b.setAttribute('aria-pressed','false');
}
function setTitle(v){titleNow=v;heading.style.opacity=String(v);heading.style.visibility=v<=0?'hidden':'visible';heading.setAttribute('aria-hidden',idx===0?'false':'true');}
function draw(now){
 if(paused)return;
 animation=0;
 const p=clamp((now-startTime)/590,0,1),z=e(p);
 if(from&&target){
  live={x:lerp(from.x,target.x,z),y:lerp(from.y,target.y,z),w:lerp(from.w,target.w,z),h:lerp(from.h,target.h,z),r:from.r.map((n,i)=>lerp(n,target.r[i],z)),o:lerp(from.o,target.o,z)};
  imageFrame(live);
 }else {live=target;imageFrame(target);}
 setTitle(lerp(titleFrom,titleTo,e(clamp(p*2.4,0,1))));
 face.style.opacity=String(z);
 camtext.style.opacity=String(z);
 if(p<1)animation=requestAnimationFrame(draw);
}
function go(i,opt={}){
 i=clamp(i,0,count-1);
 if(i===idx&&!opt.force)return;
 const old=idx;
 stopAudio();idx=i;nav.update(idx);render();
 if(animation)cancelAnimationFrame(animation);
 animation=0;
 if(!opt.nohash)history.replaceState(null,'','#'+(idx+1));
 from=live;titleFrom=titleNow;titleTo=idx===0?1:0;
 target=getCamera(idx);
 if(!from&&target)from={...target,o:0};
 if(from&&!target)target={...from,o:0};
 paused=false;
 if(motion.matches||opt.instant){
  live=target;imageFrame(live);setTitle(titleTo);face.style.opacity=1;camtext.style.opacity=1;
 }else{
  startTime=performance.now();draw(startTime);
 }
 /* TEACHING-ROLE-SYNC */
}
const mediaReady=Promise.all(['spec.png','tile.png','transfer-wide.png','transfer.png'].map(name=>{const image=new Image();image.src='media/'+name;return image.decode();}));
const nav=ProjectionControls.mount({count,goTo:i=>go(i),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
function sized(){const q=Math.min(innerWidth/1280,innerHeight/720);stage.style.transform='translate(-50%,-50%) scale('+q+')';}
function pause(){
 if(motion.matches)return;
 if(paused){paused=false;startTime+=performance.now()-pauseStarted;if(!animation)animation=requestAnimationFrame(draw);return;}
 paused=true;pauseStarted=performance.now();if(animation)cancelAnimationFrame(animation);animation=0;
}
window.addEventListener('resize',sized);
window.addEventListener('keydown',ev=>{
 if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.defaultPrevented)return;
 const k=ev.key,isInput=ev.target.matches?.('input,textarea,select,button,a,[contenteditable=true]');
 if(k==='p'||k==='P'){ev.preventDefault();pause();return;}
 if(isInput)return;
 const n={ArrowRight:idx+1,ArrowDown:idx+1,PageDown:idx+1,' ':idx+1,ArrowLeft:idx-1,ArrowUp:idx-1,PageUp:idx-1,Home:0,End:count-1,r:0,R:0}[k];
 if(n!==undefined){ev.preventDefault();go(n);}
});
window.addEventListener('hashchange',()=>{const n=Number(location.hash.slice(1));if(Number.isInteger(n)&&n>0&&n<=count)go(n-1,{instant:true,nohash:true});});
window.Harmonic={count,get index(){return idx;},go,pause,get paused(){return paused;},get camera(){return live;},sources:sourceMap,onSlide,mediaReady};
sized();const n=Number(location.hash.slice(1));go(n>0&&n<=count?n-1:0,{instant:true,force:true});
})();
