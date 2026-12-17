'use strict';
(() => {
const $=s=>document.querySelector(s), d=window.OPEData, svg=$('#graphic'), layer=$('#g'), atlas=$('#atlas');
const formula=$('#formulas'), eq1=$('#eq'), eq2=$('#eq-sub'), exp=$('#experiment'), range=$('#testing'), cue=$('#control-label'), refs=$('#references'), ticks=[...document.querySelectorAll('#control-ticks span')];
const C={white:'#f2eee2',muted:'#acbab8',border:'#526365',deep:'#304547',gold:'#ffd54a',teal:'#86d8ca',pink:'#f4a4bd',red:'#ff9f90',dark:'#111a1c',paper:'#1c2a2b'};
const titles=['Off-Policy Click Estimates','Logged exposures','A clicked item','Frozen target and test windows','One displayed slot','The importance ratio','Early item scores','Uniform baseline','Shift target mass','One action, one ratio','Nine observed clicks','Weighted click contributions','The comparison','Held click rate','One clicked outcome','Stress the held estimate','Change in apparent advantage','The weight-only diagnostic','Effective sample size','The middle dates','Cross-date transfer','Frozen reward model','Prediction plus residual','Held augmented estimate','One outcome changes','The correction stays fixed','The hidden action','Two possible worlds','Small but positive support','Design the new log','Policy evaluation and policy learning','Sharper target','Sharper estimate','What the log supports','References and credits'];
const Z=['ZOZO Research, Open Bandit Dataset\nALL campaign, November 2019','https://research.zozo.com/data.html#open-bandit-dataset'];
const G=['Open Bandit Pipeline example logs\nPinned ALL campaign CSVs, 10,000 per arm','https://github.com/st-tech/zr-obp/tree/8cbd5fa4558b7ad2ba4781546d6604e4cc3e07c4/obd'];
const D=['Saito, Aihara, Matsutani and Narita\nOpen Bandit Dataset, §§2–3 and Appendix D','https://arxiv.org/html/2008.07146'];
const A=['Dudík, Langford and Li\nDoubly Robust Policy Evaluation and Learning, §3','https://arxiv.org/abs/1103.4601'];
const S=['Sachdeva, Su and Joachims\nOff-Policy Bandits with Deficient Support, §3','https://arxiv.org/abs/2006.09438'];
const O=['Aouali and Sakhi, ICML 2026\n§§2–4, Figs. 2–4 and Appendix E.1','https://proceedings.mlr.press/v306/aouali26a.html'];
const CLIP=['Su et al., ICML 2020, Sections 3–4\nShrinkage trades bias and variance; their doubly robust estimators are not this IPS demonstration','https://proceedings.mlr.press/v119/su20a.html'];
const NIPS=['Saito et al., NeurIPS Datasets and Benchmarks 2021\nEvaluate policies on separately logged data, Sections 3 and 4','https://datasets-benchmarks-proceedings.neurips.cc/paper_files/paper/2021/hash/33e75ff09dd601bbe69f351039152189-Abstract-round2.html'];
const CC=['Creative Commons Attribution 4.0\nDataset attribution and changes','https://creativecommons.org/licenses/by/4.0/'];
titles.push('Look at the row before weighting','Take weight away without changing the log','One fixed clipping comparison','Sweep the cap, not the sample','What would direct validation look like?');
const order=[0,1,2,3,4,35,5,6,7,8,9,10,11,12,13,14,15,16,17,18,36,37,38,19,20,21,22,23,24,25,26,27,28,29,39,30,31,32,33,34];
const sources=titles.map((title,i)=>({title,sources:i===0?[Z,G,D]:i===21||i===22?[A,D]:i>=26&&i<30?[S]:i===30?[O]:i===34?[CC]:i===35?[G,D]:i>=36&&i<=38?[D,CLIP]:i===39?[NIPS]:i>0&&i<26?[D]:[]}));
const GEOM=[[706,125,788,653],[304,166,982,576],[304,166,982,576]], held=d.splits.held, middle=d.splits.middle.summaries;
const u=held.summaries.uniform, warm=held.summaries.warm, sharp=held.summaries.sharp, hero=d.hero, n=u.n;
const qAt=k=>{if(k===0)return d.score.map(()=>1/80);const mx=Math.max(...d.score),e=d.score.map(x=>Math.exp(1000*(x-mx)*k/72)),z=e.reduce((sum,x)=>sum+x,0);return e.map(x=>x/z);};
const q24=qAt(24), q80=qAt(80);
const statsQ=(q)=>{let num=0,w0=0,w2=0;for(let a=0;a<80;a++) for(let s=0;s<3;s++){const w=80*q[a],n=held.nByActionSlot[a][s];num+=w*held.yByActionSlot[a][s];w0+=n*w;w2+=n*w*w;}return {ips:num/n,ess:w0*w0/w2,heroShare:80*q[hero[1]]/num};};
let g=[], cur=0,active=null,paused=false,raf=0,control=null,lastEQ='',curGeom=null,liveVal=0,visibleFlip=0;
const observers=new Set(), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const sfx=(x,k=2)=>x.toFixed(k), pct=(p,k=2)=>sfx(100*p,k)+'%', pp=(p,k=3)=>((p>0)?'+':p<0?'−':'')+sfx(100*Math.abs(p),k)+' pp', int=x=>Math.round(x).toLocaleString('en-US');
const lerp=(a,b,t)=>a+(b-a)*t, smooth=p=>p*p*(3-2*p), clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const esc=x=>String(x).replace(/[&<>"]/g,z=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[z]);
const M=(x,y,s,px=29,col=C.white,anchor='start',extra='')=>g.push('<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+px+'" fill="'+col+'" '+extra+'>'+esc(s)+'</text>');
const T=(x,y,s,px=42,col=C.white,anchor='start')=>M(x,y,s,px,col,anchor,'font-weight="600"');
const L=(x,y,x2,y2,c=C.border,w=2,dash='')=>g.push('<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>');
const R=(x,y,w,h,fill=C.paper,stroke='none',width=1,rx=0,attr='')=>g.push('<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" '+attr+'/>');
const Oi=(x,y,r,fill,stroke='none',w=1)=>g.push('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>');
const P=(path,stroke=C.border,w=2,fill='none')=>g.push('<path d="'+path+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+fill+'"/>');
const heading=s=>T(104,125,s,59);
const question=(s,y=780)=>T(800,y,s,40,C.white,'middle');
const label=(x,y,s,anchor='start')=>M(x,y,s,29,C.muted,anchor);
const xAxis=(x,y,len,vals,f,fmt)=>{L(x,y,x+len,y);for(const z of vals){const j=x+f(z)*len;L(j,y,j,y+10);M(j,y+41,fmt(z),25,C.muted,'middle');}};
const arr=(x,y,x2,y2,col=C.gold)=>{L(x,y,x2,y2,col,3);const a=Math.atan2(y2-y,x2-x);P('M '+(x2-12*Math.cos(a-.65))+' '+(y2-12*Math.sin(a-.65))+' L '+x2+' '+y2+' L '+(x2-12*Math.cos(a+.65))+' '+(y2-12*Math.sin(a+.65)),col,3);};
const mm=s=>s.replaceAll('@','\\');
function math(m,sub='',y=555,sm=false){
 formula.hidden=false;formula.style.top=y+'px';formula.classList.toggle('sm',sm);
 if(lastEQ!==m+'|'+sub){katex.render(mm(m),eq1,{displayMode:true,throwOnError:true});if(sub)katex.render(mm(sub),eq2,{displayMode:true,throwOnError:true});else eq2.textContent='';lastEQ=m+'|'+sub;}
}
let sx=0,sy=0;
function buildAtlas(){
 let a='<rect width="800" height="640" fill="url(#fieldGround)" rx="9" stroke="#59695f"/><rect width="800" height="640" fill="url(#grid)" rx="9"/>';
 const mx=Math.max(...d.atlas.flatMap(col=>col.map(v=>v[0])));
 for(let b=0;b<8;b++){
  if(b===4)a+='<line x1="400" x2="400" y1="0" y2="640" stroke="#cbd3b2" opacity=".63" stroke-width="2"/>';
  for(let j=0;j<80;j++){
   const [k,y]=d.atlas[b][j],w=7+83*k/mx,x=b*100+7,y0=j*8+4;
   if(k)a+='<rect x="'+x+'" y="'+(y0-2)+'" width="'+w+'" height="4.1" rx="1.5" fill="#83b7a8" opacity="'+(.24+k/mx*.68)+'"/>';
   if(y){const h=b===hero[0]&&j===hero[1],cx=b*100+62;
    a+='<ellipse '+(h?'id="hero-atlas"':'')+' cx="'+cx+'" cy="'+y0+'" rx="8.5" ry="3.2" fill="#ffd64a" stroke="#ffec9e" stroke-width="1.1"/>';
    if(h){sx=cx;sy=y0;}
   }
  }
 }
 atlas.innerHTML=a;
}
function coverage(i,k){
 atlas.removeAttribute('hidden');let geo=GEOM[i];
 if(k.from)geo=geo.map((v,j)=>lerp(k.from[j],v,k.p));
 atlas.setAttribute('transform','translate('+geo[0]+' '+geo[1]+') scale('+(geo[2]/800)+' '+(geo[3]/640)+')');curGeom=geo;
 const hx=geo[0]+geo[2]*sx/800,hy=geo[1]+geo[3]*sy/640;
 const alpha=i===0?k.from?clamp((k.p-.49)/.51,0,1):1:k.origin===0?1-clamp(k.p/.47,0,1):0;
 if(alpha){g.push('<g opacity="'+alpha+'" transform="translate('+Math.min(0,geo[0]-668)+' 0)">');T(97,330,'Off-Policy',108);T(97,453,'Click Estimates',79);g.push('</g>');}
 if(i!==0){
  const b=k.origin===0?clamp((k.p-.53)/.47,0,1):1;g.push('<g opacity="'+b+'">');
  T(303,109,'2,854 logged slots',54);if(i===2)T(1286,108,'9 clicks',36,C.gold,'end');else{L(995,95,1034,95,C.teal,5);M(1045,106,'Displays',27,C.muted);Oi(1190,96,9,C.gold);M(1205,106,'Click',27,C.muted);}
  label(285,185,'0','end');label(285,738,'79','end');label(195,452,'Item','middle');
  label(548,785,'Nov 29','middle');label(1042,785,'Nov 30','middle');g.push('</g>');
 }
 if(i===2){Oi(hx,hy,22,'none',C.gold,3);P('M '+(hx+19)+' '+(hy-11)+' l 50 -64 h 106',C.gold,2);T(hx+187,hy-68,'Item 45',35,C.gold);M(hx+187,hy-28,'Center slot',27,C.white);}
}
function chronology(i){
 heading(i===3?'What was fixed before testing?':'One slot shows one item');
 if(i===4){
  [57,45,75,12].forEach((a,j)=>{const x=131+j*346,h=j===1;R(x,240,295,237,h?'#273b37':C.dark,h?C.teal:C.border,3,12);T(x+148,348,'Item '+a,43,h?C.teal:C.muted,'middle');M(x+148,409,h?'Clicked':'Unobserved here',29,h?C.white:C.muted,'middle');});
  question('What would the same shopper have clicked instead?');label(800,655,'Only the displayed item has an observed outcome.','middle');return;
 }
 const x=305,y=274,w=159;
 for(let j=0;j<7;j++){const c=j<2?C.teal:j<5?C.muted:C.gold;T(x+w*j+60,y-45,String(24+j),39,c,'middle');R(x+w*j,y,120,17,c,'none',1,7);}
 for(const [a,b,txt,c] of [[0,1,'Fit item scores',C.teal],[2,4,'Compare dates',C.muted],[5,6,'Held dates',C.gold]]){
  L(x+w*a,y+109,x+w*b+120,y+109,c,3);T(x+(w*a+w*b+120)/2,y+180,txt,39,c,'middle');
 }
 label(187,229,'Nov 2019');L(x+1.75*w,155,x+1.75*w,642,C.gold,2,'9 10');M(x+1.75*w+16,607,'Freeze scores',30,C.gold);
 label(800,760,'Adaptive log for scores. Randomized log for evaluation.','middle');
}
function condition(){
 heading('Why divide by what the log chose?');
 label(800,192,'For one display position','middle');
 const nodes=[[269,'Logger',C.teal],[800,'Target',C.pink],[1330,'Click',C.gold]];
 nodes.forEach(([x,k,c])=>{Oi(x,315,65,'none',c,3);T(x,330,k,29,c,'middle');});arr(343,315,719,315,C.muted);arr(876,315,1253,315,C.muted);
 math('E_{@pi_0}@left[ @frac{q(A)}{@pi_0(A)}Y @right]=@sum_a q(a)@,E[Y@mid A=a]','q(a)>0@quad@Longrightarrow@quad@pi_0(a)>0',602);
}
const fave=[75,57,73,45,79,60,61,59];
function rankChart(i,k){
 const early=i===6,q=qAt(k);
 heading(early?'Scores from the first two dates':i===7?'When target and logger agree':i===8?'Where does the target put its mass?':'A weight is a probability ratio');
 const x=156,h=281,y=563,bw=113,w=155,norm=early?.016:.625;
 xAxis(x-12,y,1263,[],z=>z,z=>z);
 for(const val of early?[.005,.010,.015]:[.2,.4,.6]){const py=y-h*val/norm;L(x-12,py,x+7*w+bw+18,py,C.border,1);M(x-22,py+7,pct(val,early?1:0),23,C.muted,'end');}
 fave.forEach((a,j)=>{const col=a===hero[1]?C.gold:C.teal,z=early?d.score[a]:q[a],px=x+j*w+(w-bw)/2,py=y-2-h*z/norm;
  R(px,py,bw,y-py,col,'none',0,3,'opacity="'+(a===hero[1]?.95:.78)+'"');
  T(px+bw/2,y+39,String(a),28,a===hero[1]?C.gold:C.white,'middle');});
 label(797,y+77,'Item ID','middle');
 if(early){label(150,191,'Smoothed early click rates');label(1442,191,'Eight highest scores','end');math('s_a=@frac{c_a+0.5}{n_a+100}','',754,true);}
 if(i===7&&k<.1){label(150,191,'Uniform for each position');math('q(45)=@pi_0(45)=@frac1{80},@qquad w(45)=1','',754,true);}
 if(i===8){label(150,191,'Target probability');T(1435,197,'Item 45  '+pct(q[hero[1]],2),36,C.gold,'end');}
 if(i===9){label(150,191,'Target probability');math('w(45)=@frac{'+pct(q[45],3).replace('%','@%')+'}{1.25@%}@approx '+sfx(80*q[45],2),'',754,true);}
}
const glyph=[];
for(let a=0;a<80;a++)for(let s=0;s<3;s++)for(let j=0;j<held.yByActionSlot[a][s];j++)glyph.push([a,s+1]);
function glyphs(i,k){
 const q=qAt(k);heading(i===10?'The same nine observed clicks':'How much does each click contribute?');const base=545;
 for(const [j,[a,s]] of glyph.entries()){
  const x=200+j*145,b=a===hero[1]&&s===hero[2],w=80*q[a],y=base-43*w,col=b?C.gold:C.teal;
  L(x,base,x,y,col,b?6:3);Oi(x,y,17,i===10?C.dark:col,col,3);M(x,base+55,'Item '+a,26,b?C.gold:C.muted,'middle');
  if(i===11&&b)T(x,y-38,sfx(w,2),33,C.gold,'middle');
 }
 L(129,base+20,1461,base+20,C.border);
 if(i===10){label(800,674,'Each click contributes 1 under the uniform target.','middle');question('How does that change if we favor certain items?');}
 else{M(1410,186,'Share from item 45',27,C.muted,'end');T(1410,240,pct(statsQ(q).heroShare,1),53,C.gold,'end');M(155,192,'Height = contribution before averaging',29,C.muted);}
}
function compare(i,f){
 const p0=u.ips-f/n,q0=warm.ips-f*80*q24[hero[1]]/n,reveal=i!==12;
 heading(i===12?'Read the gap between targets':i===13?'Held dates: weighted click estimates':i===14?'What if this click had missed?':i===15?'Change one outcome. Keep every weight.':'The same rows can reverse the ranking');
 const x=422,wid=862,max=.0045;
 xAxis(x,630,wid,[0,.001,.002,.003,.004],z=>z/max,z=>pct(z,1));
 [[326,'Uniform target',p0,C.teal],[493,'Warmer target',q0,C.pink]].forEach(([y,txt,v,col])=>{
  const w=wid*v/max;T(x-38,y+51,txt,37,C.white,'end');R(x,y,w,76,col,'none',0,5);
  if(reveal)T(x+w+21,y+54,pct(v,4),47,col);
 });
 if(i>=14){const x1=1109,y=228;R(x1-17,y-34,355,65,C.dark,C.gold,2,9);Oi(x1+19,y-1,10,f<.5?C.gold:C.dark,C.gold,3);M(x1+43,y+11,'Item 45, center slot',30,C.gold);}
 if(i===16)T(800,782,pp(warm.ips-u.ips)+'  to  '+pp(q0-p0),56,C.gold,'middle');
 else if(i>=14)M(800,779,'Sensitivity check. Same 2,854 rows.',32,C.muted,'middle');
 else M(800,779,'Same 2,854 randomized slots and their 9 clicks',31,C.muted,'middle');
}
function ess(i){
 heading(i===17?'How concentrated are the weights?':'A count and a weight-based diagnostic');
 if(i===17){
  const weights=[.07,.07,.07,.10,.10,.16,.43];
  for(let j=0;j<7;j++){const x=310+j*163;Oi(x,335,27+Math.sqrt(weights[j])*39,C.deep,j===6?C.gold:C.teal,2);M(x,344,sfx(weights[j],2),27,C.white,'middle');}
  label(800,444,'Normalized weights in an invented example','middle');
  math('N_{@mathrm{eff}}=@frac{(@sum_i w_i)^2}{@sum_i w_i^2}=@frac1{@sum_i @tilde w_i^2}','',589);
  question('Which way does ESS move when one weight grows?');
 }else{
  const y=564;L(229,y,1371,y);
  [[407,n,u.ess],[1135,n,warm.ess]].forEach(([x,k,v],j)=>{
   R(x-120,y-283*k/n,116,283*k/n,C.deep,C.teal,2,5);R(x+9,y-283*v/n,116,283*v/n,C.gold,'none',1,5);
   T(x-62,y-283*k/n-16,int(k),35,C.teal,'middle');T(x+67,y-283*v/n-16,int(v),35,C.gold,'middle');
   T(x,y+68,j?'Warmer target':'Uniform target',39,C.white,'middle');
  });
  Oi(532,735,12,C.teal);M(559,745,'Logged rows',29,C.muted);Oi(996,735,12,C.gold);M(1023,745,'Kish ESS',29,C.muted);
 }
}
function dateCompare(i){
 heading(i===19?'Recall the held winner. Now try the earlier dates.':'A frozen target on two date blocks');
 const rows=[['Nov 26–28',middle,405,'Item 57'],['Nov 29–30',held.summaries,1195,'Item 45']];
 rows.forEach(([l,z,x,item],j)=>{
  T(x,238,l,51,C.white,'middle');label(x,300,int(z.uniform.n)+' slots and '+z.uniform.clicks+' clicks','middle');
  const len=510,h=55,y=456;R(x-len/2,y,len,h,C.deep,'none',0,5);
  if(!j||i===20){
   R(x-len/2,y,len*z.warm.largestShare,h,C.gold,'none',0,5);T(x,y-24,item,41,C.gold,'middle');M(x,y+113,pct(z.warm.largestShare,1)+' of weighted clicks',31,C.gold,'middle');
  }else{T(x,y-26,'?',49,C.gold,'middle');}
  if(i===20){M(x,683,'Uniform  '+pct(z.uniform.ips,4),33,C.teal,'middle');M(x,742,'Warmer  '+pct(z.warm.ips,4),33,C.pink,'middle');}
 });
 L(800,199,800,735,C.border);
 if(i===19)question('Why can a different click dominate at the same target?');
}
function augment(i,f){
 heading(i===21?'Fit an outcome model on earlier slots':i===22?'Prediction plus weighted residual':i===23?'Auditing the augmented estimate':i===24?'Does a frozen model change the leverage?':'Both estimates move by the same amount');
 if(i===21){
  const y=355;T(357,y,'Nov 24–25',60,C.teal,'middle');T(1243,y,'Nov 29–30',60,C.gold,'middle');arr(577,y-22,1022,y-22,C.muted);
  M(357,y+85,'Fit a rate per item and slot',31,C.white,'middle');M(1243,y+85,'Do not refit on these clicks',31,C.white,'middle');
  label(357,y+158,'2,677 randomized slots','middle');label(1243,y+158,'2,854 randomized slots','middle');
  math('@hat m(a,s)=@frac{c_{a,s}+0.5}{n_{a,s}+100}','',711,true);
 }else if(i===22){
  const y=272;T(419,y+18,'Σ',58,C.teal,'middle');T(1181,y+18,'w',59,C.pink,'middle');T(800,y+14,'+',61,C.white,'middle');
  T(419,y+114,'Predict under the target',38,C.teal,'middle');T(1181,y+114,'Correct the logged prediction',37,C.pink,'middle');
  math('@hat V_{@mathrm{AIPW}}=@frac1n@sum_i@left[@textcolor{#86d8ca}{@sum_a q(a)@hat m(a,s_i)}+@textcolor{#f4a4bd}{w_i@{Y_i-@hat m(A_i,s_i)@}}@right]','w_i=q(A_i)/@pi_0(A_i@mid s_i)',597,true);
 }else if(i===23){
  const e=[['Model prediction',pct(warm.direct,4),C.teal],['Average correction','− '+pct(-warm.resid,4),C.pink],['Augmented estimate',pct(warm.aug,4),C.gold]];
  for(const [j,[s,v,c]] of e.entries()){const x=276+j*524;T(x,308,s,37,c,'middle');T(x,460,v,63,c,'middle');}
  T(533,461,'+',49,C.muted,'middle');T(1070,461,'=',49,C.muted,'middle');
  label(800,682,'Warmer target on the 2,854 held randomized slots','middle');
 }else if(i===24){
  math('@hat V_{@mathrm{AIPW}}=@hat V_{@mathrm{IPS}}+@frac1n@sum_i@left[@sum_a q(a)@hat m(a,s_i)-w_i@hat m(A_i,s_i)@right]','',468,true);
  question('Which terms change when a held click becomes 0?',748);
 }else{
  const delta=80*q24[hero[1]]/n;
  [[396,'IPS',warm.ips,C.teal],[1204,'AIPW',warm.aug,C.pink]].forEach(([x,s,v,c])=>{T(x,285,s,57,c,'middle');T(x,427,pct(v-f*delta,4),72,c,'middle');T(x,544,pp(-delta*f),44,C.gold,'middle');});
  L(800,218,800,636);math('@Delta@hat V_{@mathrm{IPS}}=@Delta@hat V_{@mathrm{AIPW}}=-@frac{w_{@mathrm{click}}}{n}','',752,true);
 }
}
function worlds(i,v){
 heading(i===26?'A never-shown action':i===27?'Two worlds, one observed log':i===28?'What if the logger gives B a small chance?':'Which experiment would teach us more?');
 label(800,184,'Two-action thought experiment','middle');
 if(i===28){
  const p=v/1000, pr=(1-p)**200,x=219,w=1162;R(x,436,w,63,C.paper,C.border,2,8);R(x,436,w*pr,63,C.gold,'none',0,8);
  T(x,360,'Chance of no B in 200 draws',54,C.white);T(x+w,360,pct(pr,1),56,C.gold,'end');
  math('@Pr(N_B=0)=(1-@epsilon)^{200}','',588,true);return;
 }
 if(i===29){
  const ops=[[390,'Repeat the original log','Logger keeps B at 0%',C.pink],[1205,'Randomize some displays','Logger gives B a known chance',C.teal]];
  for(const [x,a,b,c] of ops){Oi(x,310,58,'none',c,3);T(x,327,a.startsWith('Repeat')?'A':'B',46,c,'middle');T(x,455,a,41,c,'middle');M(x,527,b,31,C.muted,'middle');}
  question('Which one can narrow the uncertainty about B?');return;
 }
 const y=374;T(244,266,'Logger',57,C.teal);T(922,266,'Target',57,C.pink);
 R(244,y,451,57,C.teal,'none',1,6);T(470,y+41,'100% A',37,C.dark,'middle');
 R(922,y,270.6,57,C.teal,'none',0,5);R(1192.6,y,180.4,57,'url(#stripes)',C.pink,2,5);
 T(1057,y+41,'60% A',35,C.dark,'middle');T(1282,y+41,'40% B',35,C.white,'middle');
 M(244,515,'Click rate on A: 10%',36,C.teal);
 if(i===26){M(922,515,'Click rate on B: ?',36,C.gold);question('What evidence about B could this log contain?');return;}
 M(922,515,'Click rate on B: '+pct(v/100,0),39,C.gold);T(244,619,'Target value  '+pct(.06+.4*v/100,1),47,C.white);
 M(1377,619,'The logged outcomes stay the same.',32,C.muted,'end');
}
function paper(){
 heading('Evaluating a policy or learning one?');
 for(const [j,x] of [423,1177].entries()){
  const c=j?C.pink:C.teal;
  R(x-332,238,664,340,j?'#2a252b':'#1a2c2b','none',1,14);
  T(x,322,j?'ICML 2026: optimize a policy':'Here: freeze the target',42,c,'middle');
  M(x,398,j?'Constructed feedback from interaction histories':'Actual randomized clicks',j?27:32,C.white,'middle');
  if(j){M(x,465,'60k to 1M available actions',31,C.muted,'middle');M(x,532,'Validation reward vs estimation error',28,C.muted,'middle');}
  else M(x,484,'Does the estimate survive one outcome?',28,C.muted,'middle');
 }
 M(800,747,'Aouali & Sakhi, Figs. 2–4 and Appendix E.1',33,C.muted,'middle');
}
function finale(i){
 heading(i===31?'Sharpen the same policy again':i===32?'Held test of the sharper target':'What do these nine clicks support?');
 if(i===31){
  label(800,186,'Target probability assigned to each item','middle');
  [['Top early item, 75',q24[75],q80[75]],['Observed click item, 45',q24[45],q80[45]]].forEach(([l,u,v],j)=>{
   const x=405+j*790;T(x,255,l,40,C.white,'middle');T(x,418,pct(u,1),60,C.teal,'middle');T(x,554,pct(v,1),60,C.pink,'middle');
   label(x+118,415,'Warmer');label(x+118,551,'Sharper');});
  question('Will sharpening necessarily raise the estimate?');return;
 }
 if(i===32){
  [['Warmer target',warm,C.teal],['Sharper target',sharp,C.pink]].forEach(([s,a,c],j)=>{
   const x=405+j*790;T(x,237,s,48,c,'middle');T(x,388,pct(a.ips,4),74,c,'middle');label(x,453,'Estimated click rate','middle');T(x,572,pct(a.largestShare,2),54,C.gold,'middle');label(x,634,'Share from one click','middle');});
  L(800,190,800,716);M(800,780,'Same held randomized slots and the same nine observed clicks',30,C.muted,'middle');return;
 }
 T(800,341,'Change the target.',64,C.teal,'middle');T(800,465,'Check which rows now carry it.',63,C.white,'middle');
 M(800,647,'To decide between these policies, collect more relevant outcomes.',35,C.muted,'middle');
}
function actualRow(){
 const a=hero[1],j=hero[2]-1,l=held.nByActionSlot[a][j],count=held.yByActionSlot[a][j];
 heading('A click and the chances that produced it');
 const x=242,y=268;
 for(let n0=0;n0<l;n0++){
   const cx=x+(n0%16)*50,cy=y+Math.floor(n0/16)*55;
   Oi(cx,cy,16,n0<count?C.gold:C.dark,n0<count?C.gold:C.teal,2.4);
 }
 T(242,571,l+' logged displays of item '+a,44,C.white);
 M(241,626,'Center slot, held dates',31,C.muted);
 T(1150,307,count+' click',65,C.gold,'middle');
 T(1150,419,'1 / 80',59,C.teal,'middle');
 M(1150,480,'Logger’s chance per center slot',29,C.muted,'middle');
}
function clipAt(cap){
 let total=0,sq=0,clicks=0;
 for(let a=0;a<80;a++)for(let slot=0;slot<3;slot++){
   const weight=Math.min(cap,80*q24[a]),n0=held.nByActionSlot[a][slot];
   total+=weight*n0;sq+=weight*weight*n0;clicks+=weight*held.yByActionSlot[a][slot];
 }
 return {ips:clicks/n,ess:total*total/sq,hero:Math.min(cap,80*q24[hero[1]])};
}
function clipping(i,v){
 const h=clipAt(5),r=i===38?clipAt(v):h,ideal=clipAt(Infinity), cap=5;
 if(i===36){
   heading('How far can one click move the estimate?');
   const W=689,x=544,y=316,m=14;
   R(x,y,W*ideal.hero/m,58,C.pink,'none',0,5);
   L(x+W*cap/m,y-65,x+W*cap/m,y+99,C.gold,4,'8 6');
   T(x-45,y+41,'Item 45',47,C.white,'end');
   T(x+W*ideal.hero/m+30,y+41,sfx(ideal.hero,2),46,C.pink);
   T(x+W*cap/m,y-86,'Cap at 5',37,C.gold,'middle');
   M(401,514,'Uniform: '+sfx(u.totalClickWeight,3)+' weighted clicks',31,C.teal,'middle');
   M(1130,514,'Warm: '+sfx(warm.totalClickWeight,3)+' weighted clicks',31,C.pink,'middle');
   M(798,625,'Keep 2,854 displayed slots as the divisor.',34,C.white,'middle');
   question('Would the apparent warmer-policy advantage survive?');
   return;
 }
 if(i===37){
   heading('Same nine clicks. Different apparent choice.');
   for(const [j,[txt,a,c]] of [['Uniform',u.ips,C.teal],['Warm, full weights',ideal.ips,C.pink],['Warm, weight capped at 5',h.ips,C.gold]].entries()){
     const y=236+150*j,x=566,w=744*(a/.0041);
     M(x-29,y+40,txt,34,c,'end');R(x,y,w,52,c,'none',0,6);T(x+w+21,y+39,pct(a,4),35,c);
   }
   M(800,767,'All estimates divide weighted clicks by 2,854 logged displays.',32,C.muted,'middle');
   return;
 }
 heading('More balanced weights don’t create clicks.');
 const w=591;
 for(const [j,[text,c,v0,max]] of [['Clipped click estimate',C.pink,r.ips,.0041],['Weight-based effective sample size',C.teal,r.ess,n]].entries()){
   const x=291+715*j,y=450;
   R(x,y,w*.92,40,C.deep);R(x,y,w*.92*v0/max,40,c);
   T(x,y-114,j?int(v0):pct(v0,4),52,c);
   M(x,y-47,text,j?27:30,C.white);
 }
 M(1284,593,'Uniform baseline: '+pct(u.ips,4),31,C.muted,'end');
}
function directValidation(){
 heading('Before changing the site, check the target directly.');
 const a=407,b=1195,y=357;
 Oi(a,y,104,'none',C.teal,3);Oi(b,y,104,'none',C.pink,3);
 T(a,y+12,'Log',49,C.teal,'middle');T(b,y+12,'Trial',49,C.pink,'middle');
 arr(a+137,y,b-137,y,C.gold);
 T(a,y+179,'Estimate the frozen target',36,C.teal,'middle');
 T(b,y+179,'Collect clicks under that target',36,C.pink,'middle');
 M(800,700,'A separate randomized trial can check calibration; these estimates cannot.',33,C.muted,'middle');
}
function render(i,v,k={}){
 g=[];exp.hidden=!([8,11,27,28,38].includes(i));refs.hidden=i!==34;if(i>2)atlas.setAttribute('hidden','');formula.hidden=true;svg.style.opacity=i===34?'0':'1';
 const f=i===16?1:([14,15,25].includes(i)?k.flip??(i===14?0:1):0);
 if(i<=2)coverage(i,k);else if(i<=4)chronology(i);else if(i===5)condition();
 else if(i<=9)rankChart(i,i===8||i===7?v:i===9?24:0);else if(i<=11)glyphs(i,v);else if(i<=16)compare(i,f);else if(i<=18)ess(i);
 else if(i<=20)dateCompare(i);else if(i<=25)augment(i,f);else if(i<=29)worlds(i,v);else if(i===30)paper();else if(i<=33)finale(i);
 else if(i===35)actualRow();else if(i>=36&&i<=38)clipping(i,v);else if(i===39)directValidation();
 if(i===34&&!$('#sources').firstChild)TalkSources.render($('#sources'),TalkSources.collect(order.map(j=>sources[j])),{columns:2});
 layer.innerHTML=g.join('');$('#graphic-title').textContent=titles[i];$('#stage').dataset.slide=String(i);
}
const specs={
 8:{from:0,to:24,max:80,label:'Target concentration',ticks:['Uniform','Warmer','Sharper']},
 11:{from:0,to:24,max:80,label:'Target concentration',ticks:['Uniform','Warmer','Sharper']},
 27:{from:0,to:0,max:100,label:'Unknown click rate on B',ticks:['0%','50%','100%']},
 28:{from:5,to:5,max:50,label:'B logging chance',ticks:['0%','2.5%','5%']},
 38:{from:1,to:5,min:1,max:24,label:'Maximum importance weight',ticks:['1','12','24']}
};
function inputConfig(i,val){
 control=specs[i]||null;if(!control)return;
 range.min=control.min??0;range.max=control.max;range.step=1;range.value=Math.round(val);
 ticks.forEach((t,j)=>t.textContent=control.ticks[j]);
 ticks[1].style.position='absolute';ticks[1].style.left=(i===8||i===11?'30%':'50%');ticks[1].style.transform='translateX(-50%)';
}
function inputValue(i,v){
 if(!control)return;
 if(Number(range.value)!==Math.round(v))range.value=Math.round(v);
 const val=i===8||i===11?(v<.01?'uniform':'temperature '+sfx(0.072/v,4)):i===27?pct(v/100,0):i===38?Number(v).toFixed(0):pct(v/1000,1);
 cue.textContent=control.label+': '+val;range.setAttribute('aria-valuetext',val);
}
const nav=ProjectionControls.mount({count:order.length,goTo:(i)=>go(i,true,'click'),replayAtEnd:true});
const progress=$('.projection-seek input');progress.setAttribute('data-guilloche','off');
progress.addEventListener('input',()=>{cancelAnimationFrame(raf);settled(cur);});
function fit(){const z=Math.min(innerWidth/1600,innerHeight/900);$('#stage').style.transform='translate(-50%,-50%) scale('+z+')';}
function publish(){for(const f of observers)f(order.indexOf(cur),sources[cur]);}
function settled(i){
 liveVal=specs[i]?.to??0;visibleFlip=([15,16,25].includes(i)?1:0);
 inputConfig(i,liveVal);inputValue(i,liveVal);render(i,liveVal,{flip:visibleFlip});paused=false;active=null;
}
function frame(time){
 if(!active||paused)return;
 const a=active;if(a.start===null)a.start=time-a.elapsed;a.elapsed=time-a.start;
 const p=smooth(clamp(a.elapsed/a.ms,0,1));
 if(a.type==='atlas')render(a.target,0,{p,from:a.geometry,origin:a.origin});
 else if(a.type==='value'){liveVal=lerp(a.from,a.to,p);inputValue(cur,liveVal);render(cur,liveVal);}
 else{visibleFlip=lerp(a.from,a.to,p);render(a.target,0,{flip:visibleFlip});}
 if(p<1)raf=requestAnimationFrame(frame);else settled(cur);
}
function start(a){active={...a,start:null,elapsed:0};paused=false;raf=requestAnimationFrame(frame);}
function go(i,motion=true,how='key'){
 const ix=clamp(Math.round(i),0,order.length-1),px=order.indexOf(cur);i=order[ix];if(i===cur&&motion)return;
 const prev=cur,geo=curGeom?[...curGeom]:null,vf=visibleFlip,oldVal=liveVal;
 cancelAnimationFrame(raf);paused=false;active=null;cur=i;nav.update(ix);
 const mover=motion&&!reduce.matches&&Math.abs(ix-px)===1&&how!=='seek';
 if(mover&&i<=2&&prev<=2&&geo){
  inputConfig(i,0);render(i,0,{p:0,from:geo,origin:prev});start({type:'atlas',target:i,geometry:geo,origin:prev,ms:1030});
 }else if(mover&&[8,11].includes(i)&&i>prev){
  liveVal=specs[i].from;inputConfig(i,liveVal);inputValue(i,liveVal);render(i,liveVal);start({type:'value',target:i,from:liveVal,to:specs[i].to,ms:1240});
 }else if(mover&&(i===7&&prev===8||i===10&&prev===11)){
  liveVal=oldVal;inputConfig(i,oldVal);render(i,oldVal);start({type:'value',target:i,from:oldVal,to:0,ms:1020});
 }else if(mover&&(i===15&&prev===14||i===14&&prev===15||i===25&&prev===24||i===24&&prev===25)){
  visibleFlip=vf;const display=i===24?25:i;render(display,0,{flip:vf});start({type:'flip',target:display,from:vf,to:i===14||i===24?0:1,ms:1090});
 }else settled(i);
 history.replaceState(null,'','#'+(ix+1));publish();
}
function hold(){if(!active)return;if(paused){paused=false;active.start=null;raf=requestAnimationFrame(frame);}else{paused=true;cancelAnimationFrame(raf);}}
window.TalkStage={
 snapshot:()=>({index:order.indexOf(cur),count:order.length,slides:order.map(i=>({...sources[i]})),playing:!!active,paused,t:active?active.elapsed:null}),
 go:i=>go(i,false,'seek'),step:k=>go(order.indexOf(cur)+k,true),listen:f=>{observers.add(f);f(order.indexOf(cur),sources[cur]);return()=>observers.delete(f);}
};
function key(e){
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,button,a,select,textarea,dialog,[contenteditable]'))return;
 const k=e.key;
 if(k==='ArrowRight'||k===' '||k==='PageDown'){e.preventDefault();go(cur===order.at(-1)?0:order.indexOf(cur)+1,true);}
 if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();go(order.indexOf(cur)-1,true);}
 if(k==='Home'){e.preventDefault();go(0,false,'seek');}
 if(k==='End'){e.preventDefault();go(order.length-1,false,'seek');}
 if(k.toLowerCase()==='p'){e.preventDefault();hold();}
 if(k.toLowerCase()==='r'){e.preventDefault();const n=order.indexOf(cur)||1;go(n-1,false,'seek');go(n,true);}
}
range.addEventListener('input',()=>{cancelAnimationFrame(raf);paused=false;active=null;liveVal=+range.value;inputValue(cur,liveVal);render(cur,liveVal);});
range.addEventListener('pointerdown',()=>{if(active&&active.type==='value'){cancelAnimationFrame(raf);active=null;paused=false;}});
range.addEventListener('keydown',e=>{if(active&&active.type==='value'){cancelAnimationFrame(raf);active=null;paused=false;}e.stopPropagation();});
let down=null;
svg.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')down=[e.clientX,e.clientY];});
svg.addEventListener('pointerup',e=>{if(!down)return;const x=e.clientX-down[0],y=e.clientY-down[1];down=null;if(Math.abs(x)>47&&Math.abs(x)>1.5*Math.abs(y))go(order.indexOf(cur)+(x<0?1:-1),true);});
window.addEventListener('keydown',key);window.addEventListener('resize',fit);
window.addEventListener('hashchange',()=>{const i=Number(location.hash.slice(1))-1;if(Number.isFinite(i)&&i!==order.indexOf(cur))go(i,false,'seek');});
buildAtlas();fit();
const init=Number(location.hash.slice(1))-1;go(Number.isFinite(init)?init:0,false,'seek');
})();
