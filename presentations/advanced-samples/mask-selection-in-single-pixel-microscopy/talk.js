(()=>{'use strict';
const $=a=>document.querySelector(a),S=SPI_DATA,C={ink:'#f2f0e9',muted:'#b6c6ce',rule:'#4e626b',teal:'#8cdfd0',pink:'#f1afd0',red:'#ff998f',yellow:'#ffd54a',sky:'#a8c6ff',panel:'#111f28',back:'#0a131b'};
const methods=['fixed','calibrated','bright','own'], names={fixed:'Fixed order',calibrated:'Calibrated',bright:'Bright rank',own:'Same trace'}, colors={fixed:C.pink,calibrated:C.teal,bright:C.yellow,own:C.red};
const math=$('#math'),svg=$('#scenes'),probe=$('#probe'),budget=$('#budget'),value=$('#budget-read'),presentation=$('#stage'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const openTrace=$('#trace'),rim=$('#trace-rim'),trace=$('#cover-trace');
const clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), smooth=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t, xasc=n=>Number(n).toFixed(1)+'%', dx=n=>Number(n).toFixed(3);
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const box=(x,y,w,h,fill=C.panel,stroke='none',sw=1,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" rx="${r}"/>`;
const line=(x,y,X,Y,stroke=C.rule,sw=2,d='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${d}"/>`;
const poly=(d,stroke=C.rule,sw=2,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circ=(x,y,r,fill=C.teal,stroke='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const t=(x,y,s,z=30,fill=C.ink,a='start',heavy=false)=>`<text x="${x}" y="${y}" style="fill:${fill}" font-size="${z}" text-anchor="${a}" class="${heavy?'f600':''}">${safe(s)}</text>`;
const title=s=>t(82,108,s,46,C.ink,'start',true);
const fig=(tag,x,y,z)=>{
 const rim=box(x-3,y-3,z+6,z+6,C.panel,C.rule,1.4,4),item=S.atlas[tag];
 if(!item)return rim+`<image href="measured/${tag}.png" x="${x}" y="${y}" width="${z}" height="${z}"/>`;
 const [url,u,v,w,h]=item;
 return rim+`<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="${u} ${v} 64 64" overflow="hidden"><image href="measured/${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none"/></svg>`;
};
const ar=(x,y,X,Y,c=C.teal,w=3)=>line(x,y,X,Y,c,w)+poly(`M${X-12} ${Y-7}L${X} ${Y}l-12 7`,c,w);
const opts=(x,y,tex,z=43,w=1118)=>({x,y,w,z,tex});
const eq=(tex,y=480,z=46)=>opts(80,y,tex,z,1120);
let maskCache={};
function stripe(x,y,d,pol,mode=0){
 const key=mode+':'+pol;
 if(!maskCache[key]){
  let a=''; for(let r=0;r<8;r++)for(let c=0;c<8;c++){
   const sign=mode===0?(c<4?1:-1):mode===1?(r<4?1:-1):mode===2?((r<4)===(c<4)?1:-1):1;
   if(pol*sign>0)a+=box(c,r,1,1,mode===0?C.teal:C.pink,'none',0,0);
  }
  maskCache[key]=a;
 }
 return box(x-4,y-4,d+8,d+8,C.back,C.rule,2,5)+`<g transform="translate(${x} ${y}) scale(${d/8})">${maskCache[key]}</g>`;
}
function specimen(x,y,s,mask){
 const all=fig('row0-full',x,y,s);
 if(!mask)return all;
 return all+box(mask>0?x+s/2:x,y,s/2,s,'#080e15c9','none',0,0)+line(x+s/2,y,x+s/2,y+s,C.teal,1.5);
}
function ramp(x,y,width,height,storeName,j,head,showNumeric,amp,repeat=''){
 const rr=S[storeName][j][head]||S[storeName][j].ranked, pad=width/rr.length;
 let s=line(x,y+height/2,x+width,y+height/2,C.rule);
 for(let i=0;i<rr.length;i++){
  const m=clip(rr[i]*height/(2*amp),-height*.46,height*.46);
  s+=line(x+(i+.5)*pad,y+height/2,x+(i+.5)*pad,y+height/2-m,C[repeat]||C.teal,Math.max(1,pad*.70));
 }
 return s+(showNumeric?t(x,y+height+34,'Same mask order',23,C.muted):'');
}
const bar=(x,y,w,h,fill,cap,draw=true,cl='')=>box(x,y,w,h,C.panel,C.rule,1,2)+(draw?box(x,y,w*clip(fill),h,cl||C.teal,'none',0,2):'')+cap;
const conditionLabels=['Bright row 0','Faint row 70'];
function metric(j,list,show,grow=1){
 const left=370,right=282;let a=t(82,189,'Share of scoring-trace energy',29,C.muted);
 a+=line(left,238,left,558,C.rule,2)+line(left+right*2.4,238,left+right*2.4,558,C.rule,1);
 for(const [tick,c] of [[0,'0%'],[.5,'50%'],[1,'100%']])a+=t(left+right*2.4*tick,221,c,22,C.muted,'middle');
 const base=S.baseline[3]/100;
 if(show)a+=line(left+right*2.4*base,238,left+right*2.4*base,556,C.muted,1,'5 7')+t(left+right*2.4*base,593,'Uniform mean',21,C.muted,'middle');
 list.forEach((m,k)=>{
  const yy=270+k*96,p=S.rows[j][m][3],w=right*2.4;
  a+=m==='own'?t(left-32,yy+13,'Same mean',29,C.red,'end',true)+t(left-32,yy+44,'Pick + score (not held)',23,C.red,'end'):t(left-32,yy+30,names[m],33,colors[m],'end',true);
  a+=bar(left,yy,w,36,p/100*grow,show&&grow>.98?t(left+w+30,yy+31,xasc(p),31,colors[m]):'',show,colors[m]);
 });
 return a;
}
function studyBudget(j,k){
 const list=j===0?['fixed','calibrated']:['fixed','calibrated','bright'],panel=940/list.length,sz=j===0?258:215;
 let a=title(j===0?'What survives a smaller budget?':'A useful prior, not a guarantee');
 list.forEach((m,i)=>{
  const x=170+panel*i+(panel-sz)/2;
  a+=fig('row'+j+'-'+m+'-'+k,x,156,sz);
  a+=t(x+sz/2,156+sz+42,names[m],28,colors[m],'middle',true);
  const p=S.rows[j][m][S.budget.indexOf(k)];
  a+=bar(x,156+sz+64,sz,16,p/100,t(x+sz/2,156+sz+116,xasc(p),36,colors[m],'middle',true),true,colors[m]);
 });
 return a;
}
function dotStrip(data,level,yy){
 const x=348,w=730,h=38;
 let a=t(x-32,yy+12,level,28,C.muted,'end')+line(x,yy,x+w,yy,C.rule,2);
 data.forEach((v,i)=>{a+=circ(x+w*v/100,yy+([0,0,0,0,0][i])+(i-2)*8,8,C.teal,C.back,1.3)});
 return a;
}
function page(i,p=i){
 let s='',m=null;
 switch(i){
 case 0:
  s=t(83,283,'Mask Selection',60,C.ink,'start',true)+t(83,366,'in Single-Pixel',60,C.ink,'start',true)+t(83,449,'Microscopy',60,C.ink,'start',true);
  break;
 case 1:
  // Intentionally unmarked; the same observed feature has moved into the center.
  break;
 case 2:
  s=title('One detector reading per pattern')+ar(418,337,574,337)+stripe(615,225,212,1)+ar(863,337,996,337)+circ(1048,337,44,C.back,C.teal,4)+circ(1048,337,8,C.teal)+t(1048,428,'Detector',27,C.muted,'middle');
  break;
 case 3:
 case 4: {
  s=title(i===3?'Which signed response?':'Subtract the complementary readings');
  const b1=Math.round(S.pair[0]*1000)/1000,b2=Math.round(S.pair[1]*1000)/1000;
  s+=specimen(222,194,233,1)+specimen(817,194,233,-1)+t(338.5,466,'Positive exposure',24,C.teal,'middle')+t(933.5,466,'Complement',24,C.teal,'middle');
  s+=t(338.5,514,b1.toFixed(3),42,C.teal,'middle',true)+t(933.5,514,b2.toFixed(3),42,C.teal,'middle',true);
  if(i===3)s+=t(636,590,'What sign will the difference have?',35,C.ink,'middle',true);
  if(i===4)m=eq(String.raw`2.191-3.027\;\approx\;\color{#ffd54a}{-0.836}`,559,52);
  break;
 }
 case 5:
  s=title('A mask asks a spatial question')+stripe(214,201,226,1,0)+stripe(832,201,226,1,1)+t(327,473,'Left versus right',35,C.teal,'middle',true)+t(945,473,'Top versus bottom',35,C.pink,'middle',true);
  m=eq(String.raw`y_i=\sum_p h_{i,p}x_p\quad\left(h_{i,p}\in\{-1,+1\}\right)`,537,47);
  break;
 case 6:
  s=title('Orthogonal questions undo each other')+stripe(280,173,168,1,0)+stripe(833,173,168,1,1)+line(464,258,816,258,C.rule);
  m=eq(String.raw`\begin{gathered}H^{\mathsf T}H=NI\\[.5em]y=Hx\quad\Longrightarrow\quad x=H^{\mathsf T}y/N\end{gathered}`,403,52);
  break;
 case 7:
  s=title('A dropped mask is a squared error');
  s+=t(642,516,'Compare with the full held trace, not with pixel truth.',31,C.muted,'middle');
  m=eq(String.raw`\|x-\widehat{x}_Q\|_2^2=\frac1N\sum_{i\notin Q}y_i^2`,262,64);
  break;
 case 8:
 case 9: {
  s=title(i===8?'Two masks, four signed contrasts':'Two masks keep 34 of 36');
  const h=[5,-3,1,-1],base=370;
  s+=line(190,base,1090,base,C.rule,2);
  h.forEach((v,k)=>{const x=277+k*225; s+=box(x-46,v>=0?base-v*32:base,92,Math.abs(v)*32,i===9&&k<2?C.yellow:C.teal,'none',0,2)+(i===9&&k<2?t(x,v>=0?base-v*32-15:base+Math.abs(v)*32+42,String(v),36,C.yellow,'middle',true):t(x,v>=0?base-v*32-15:base+Math.abs(v)*32+42,String(v),30,C.muted,'middle'));});
  if(i===8)s+=t(640,145,'Toy coefficients',22,C.muted,'middle')+t(640,596,'What fraction of squared contrast can you keep?',35,C.ink,'middle',true);
  if(i===9)m=eq(String.raw`\frac{5^2+(-3)^2}{5^2+(-3)^2+1^2+(-1)^2}=\frac{34}{36}`,570,54);
  break;
 }
 case 10:
  s=title('Where should we spend 512 mask pairs?')+fig('row0-full',113,158,365)+ramp(548,185,650,320,'spectra',0,'ranked',false,.85,'teal')+t(548,545,'Ranked calibration responses',29,C.muted)+t(548,582,'The sign and size both came from the detector.',24,C.muted);
  break;
 case 11: {
  s=title('Choose them before you score them');
  const x=127,y=263,w=87,d=104;
  for(let k=0;k<10;k++){
   const c=k<5?C.teal:C.pink;s+=box(x+d*k,y,w,84,C.panel,c,2)+t(x+d*k+w/2,y+57,String(k),36,c,'middle',true);
  }
  s+=t(377,212,'Rank by absolute mean',38,C.teal,'middle',true)+t(896,212,'Score a different mean',38,C.pink,'middle',true);
  s+=t(635,449,'Never reselect based on the score trace.',33,C.ink,'middle',true)+t(635,513,'The fixed order uses coarse patterns first.',29,C.muted,'middle');
  break;
 }
 case 12:
  s=title('Which bright reconstruction keeps more?')+fig('row0-fixed-512',208,163,318)+fig('row0-calibrated-512',753,163,318)+t(367,538,'Fixed order',33,C.pink,'middle',true)+t(912,538,'Calibrated',33,C.teal,'middle',true);
  break;
 case 13:
  s=title('Calibration beats the fixed order')+metric(0,['fixed','calibrated','own'],true);
  break;
 case 14:
  s=studyBudget(0,S.budget[K]);
  break;
 case 15:
  s=title('What if the ranking sees a faint trace?')+fig('row0-full',176,156,350)+fig('row70-full',754,156,350)+t(351,554,conditionLabels[0],32,C.teal,'middle',true)+t(929,554,conditionLabels[1],32,C.pink,'middle',true)+t(640,611,'Display scales are separate.',23,C.muted,'middle');
  break;
 case 16:
  s=title('Do the selected masks reappear?');
  s+=t(128,248,'Runs 0–2',35,C.teal)+t(128,442,'Runs 3–4',35,C.pink);
  for(let k=0;k<16;k++){
   s+=box(455+k*42,207,29,62,C.teal,'none',0,1);
   s+=box(455+k*42,401,29,62,C.pink,'none',0,1);
  }
  s+=t(788,560,'Predict the overlap between two 512-mask lists.',32,C.ink,'middle',true)+t(640,609,'Illustrative lists',22,C.muted,'middle');
  break;
 case 17: {
  s=title('Repeat the ranking without sharing runs');
  const x=374,w=670;
  s+=t(240,224,'Masks in both lists',29,C.muted);
  const n1=S.overlap[0],n2=S.overlap[70],uni=S.expectedOverlap;
  [n1,n2].forEach((n,k)=>{const yy=265+k*124;s+=t(x-30,yy+36,conditionLabels[k],32,k?C.pink:C.teal,'end',true)+bar(x,yy,w,41,n/512,t(x+w+28,yy+36,String(n),36,k?C.pink:C.teal),true,k?C.pink:C.teal);});
  s+=line(x+w*uni/512,247,x+w*uni/512,499,C.ink,2,'5 8')+t(x+w*uni/512,541,'64 if independent uniform lists',27,C.ink,'middle',true);
  break;
 }
 case 18:
  s=title('Pick first, or pick on the score?')+metric(70,['fixed','calibrated','own'],false);
  break;
 case 19:
  s=title('The same trace makes itself look good')+metric(70,['fixed','calibrated','own'],true,smooth(clip((p-18.5)*2)));
  break;
 case 20:
 case 21: {
  s=title(i===20?'What if every coefficient is noise?':'Large noise values still have large squares');
  const g=S.gauss,z=g.z,x0=648,y0=465,sc=122,n=100,curve=[],a=[],b=[];
  const f=u=>Math.exp(-u*u/2)*.39894228;
  for(let k=0;k<=n;k++){const u=-4+8*k/n,x=x0+sc*u,y=y0-640*f(u);curve.push([x,y]);}
  const fill=(sa,sb)=>{
   const xx=x0+sc*sa,XX=x0+sc*sb,P=[];
   for(let j=0;j<=48;j++){const u=sa+j*(sb-sa)/48;P.push([x0+sc*u,y0-640*f(u)]);}
   return poly('M'+xx+' '+y0+'L'+P.map(p=>p.join(' ')).join('L')+'L'+XX+' '+y0+'Z','none',0,'#ffd54a39');
  };
  s+=fill(-4,-z)+fill(z,4)+line(141,y0,1155,y0,C.rule,2)+poly('M'+curve.map(p=>p.join(' ')).join('L'),C.teal,3)+line(x0-sc*z,y0,x0-sc*z,y0-640*f(z),C.yellow,2)+line(x0+sc*z,y0,x0+sc*z,y0-640*f(z),C.yellow,2);
  s+=t(649,510,'Standard Gaussian model, not measured detector noise',25,C.muted,'middle');
  if(i===20)s+=t(641,569,'Keep the largest 12.5% by absolute value. How much squared energy remains?',27,C.ink,'middle',true);
  if(i===21)m=eq(String.raw`2\left[z\phi(z)+1-\Phi(z)\right]\;\approx\;\color{#ffd54a}{50.2\%}`,555,49);
  break;
 }
 case 22: {
  s=title('What changes across five held runs?');
  const x=348,w=730;
  for(const v of [0,25,50,75,100])s+=line(x+w*v/100,206,x+w*v/100,492,C.rule,1,'4 8')+t(x+w*v/100,181,v+'%',24,C.muted,'middle');
  s+=dotStrip(S.repeat[0].calibrated,conditionLabels[0],298)+dotStrip(S.repeat[70].calibrated,conditionLabels[1],432)+t(711,563,'Each dot scores the same calibration rule on one held repeat.',25,C.muted,'middle');
  break;
 }
 case 23:
  s=title('A second capture tests signed agreement')+t(646,554,'Mean-zero independent errors cancel in expectation.',33,C.muted,'middle');
  m=eq(String.raw`\begin{gathered}y=s+\varepsilon,\quad z=s+\eta\\[.55em]\mathbb E[yz]=s^2\quad\text{if the errors are independent and centered}\end{gathered}`,233,43);
  break;
 case 24: {
  s=title('Held energy is not all reproducible');
  const left=371,w=657;
  for(const v of [0,25,50,75,100])s+=t(left+w*v/100,201,v+'%',25,C.muted,'middle');
  [0,70].forEach((j,k)=>{
   const p=S.cross[j][0],yy=273+k*128;
   s+=t(left-25,yy+33,conditionLabels[k],31,k?C.pink:C.teal,'end',true)+bar(left,yy,w,40,p/100,t(left+w+22,yy+33,xasc(p),33,k?C.pink:C.teal),true,k?C.pink:C.teal);
  });
  s+=t(643,568,'Held split cross-product ÷ full held-mean energy',30,C.muted,'middle');
  break;
 }
 case 25:
  s=title('Can a bright calibration help in the dark?')+fig('row0-full',167,164,338)+fig('row60-full',778,164,338)+ar(549,332,733,332,C.yellow,3.5)+t(336,548,'Bright full view',32,C.yellow,'middle',true)+t(947,548,'Faint full view',32,C.pink,'middle',true)+t(644,613,'Transfer 512 mask IDs only.',27,C.muted,'middle');
  break;
 case 26: {
  s=title('The bright order helps in these middle rows')+t(640,171,'Held non-DC energy',27,C.muted,'middle');
  const y=553, left=241,w=405,base=390,xf=k=>left+k*base;
  [58,60,62].forEach((j,k)=>{
   const x=130+365*k;
   s+=t(x+148,233,'Archive row '+j,27,C.muted,'middle');
   ['fixed','calibrated','bright'].forEach((n,m)=>{const p=S.rows[j][n][3],yy=277+54*m;s+=t(x+34,yy+20,names[n],22,colors[n],'end')+bar(x+45,yy,145,19,p/50,t(x+203,yy+20,xasc(p),23,colors[n]),true,colors[n]);});
  });
  s+=t(641,530,'The bright-ranked list is frozen across rows.',30,C.muted,'middle');
  break;
 }
 case 27:
  s=studyBudget(60,S.budget[K]);
  break;
 case 28: {
  s=title('A factorized budget changes the mask set');
  const g=(x,y,ids,c)=>{
   const d=4.6,m=294.4;
   return box(x-2,y-2,m+4,m+4,C.back,C.rule,1.5,3)+poly(ids.map(id=>"M"+(x+d*(id%64)).toFixed(1)+" "+(y+d*Math.floor(id/64)).toFixed(1)+"h4v4h-4z").join(""),"none",0,c);
  };
  s+=t(365,174,'Any 512 pairs',33,C.teal,'middle',true)+t(913,174,'16 × 32 product',33,C.pink,'middle',true);
  s+=g(218,195,S.cartesian.plain,C.teal)+g(766,195,S.cartesian.product,C.pink);
  s+=t(365,550,xasc(S.rows[0].calibrated[3]),46,C.teal,'middle',true)+t(913,550,xasc(S.cartesian.held[0]),46,C.pink,'middle',true);
  s+=t(638,615,'Bright held energy at the same budget',28,C.muted,'middle');break;
 }
 case 29:
  s=title('Would you trust the bright order here?')+fig('row72-full',450,146,378)+t(639,577,'Full held view. Predict at 512 pairs.',29,C.muted,'middle')+t(640,624,'What would count as evidence, not just resemblance?',31,C.ink,'middle',true);
  break;
 case 30: {
  s=title('No reliable gain in the last archive row');
  const j=72, data=[S.rows[j].fixed[3],S.rows[j].calibrated[3],S.rows[j].bright[3],S.rows[j].own[3]],nm=['Fixed order','Faint calibration','Bright order','Same mean (not held)'];
  for(let k=0;k<4;k++){
   const x=76+k*296,m=methods[k];s+=fig('row72-'+m+'-512',x+30,178,220)+t(x+140,448,nm[k],26,colors[m],'middle',true)+t(x+140,509,xasc(data[k]),47,colors[m],'middle',true);
  }
  s+=t(641,594,'A high same-trace score does not establish repeatable contrast.',27,C.muted,'middle');
  break;
 }
 case 31:
  break;
 }
 return {s,m};
}
let current=0,target=0,position=0,K=3,raf=0,anim=null,paused=false,lastMath='',shownPage=-1;
let rangeSeek=false;
const navigation=ProjectionControls.mount({count:32,goTo:i=>go(i,!rangeSeek),replayAtEnd:true});
const seekInput=document.querySelector('.projection-seek input');
seekInput.setAttribute('data-guilloche','off');
seekInput.addEventListener('input',()=>{rangeSeek=true;queueMicrotask(()=>{rangeSeek=false;});},{capture:true});
const refs=$('#refs'),refList=$('#refs-list');
TalkSources.render(refList,TalkSources.collect([{sources:Object.values(SPISources)}]),{columns:2});
function artGeometry(p){
 const a=[724,100,534],b=[378,98,524],c=[82,190,314],q=p<=1?smooth(p):smooth(clip(p-1));
 const pair=p<=1?[a,b]:[b,c], v=pair[0].map((x,k)=>lerp(x,pair[1][k],q));
 [trace,rim].forEach((e,k)=>{const d=k?4:0;['x','y','width','height'].forEach((z,j)=>e.setAttribute(z,[v[0]-d,v[1]-d,v[2]+d+d,v[2]+d+d][j]));});
 openTrace.style.opacity=1-clip((p-2)/.39);
}
function render(p,force=false){
 const z=Math.round(p),i=z<0?0:z;
 artGeometry(p);
 let fraction=Math.abs(p-i);
 let a=clip(1-fraction/.36);
 // Slide 0 title clears before the scientific image is recontextualized.
 if(i===0)a=clip(1-p/.44);
 if(force||shownPage!==i||i===14||i===27||i===19){
  const q=page(i,p);svg.innerHTML=q.s;shownPage=i;
  if(q.m){
   if(q.m.tex!==lastMath)katex.render(q.m.tex,math,{throwOnError:true,displayMode:true,output:'html'});
   Object.assign(math.style,{left:q.m.x+'px',top:q.m.y+'px',width:q.m.w+'px',fontSize:q.m.z+'px'});
   math.hidden=false;lastMath=q.m.tex;
  }else{math.hidden=true;lastMath='';}
 }
 svg.style.opacity=a;math.style.opacity=a;
 const settled=fraction<.018,panel=(i===14||i===27)&&settled;
 probe.hidden=!panel;
 if(panel){
  budget.value=K;value.textContent=S.budget[K]+' pairs';budget.setAttribute('aria-valuetext',value.textContent);
 }
 refs.hidden=!(i===31&&settled);
}
function done(i){
 current=i;target=i;position=i;anim=null;paused=false;render(i,true);
 window.dispatchEvent(new CustomEvent('spi-position',{detail:i}));
}
function run(now){
 raf=0;if(!anim||paused)return;
 const u=clip((now-anim.start)/anim.ms);
 position=lerp(anim.from,anim.to,u);render(position);
 if(u===1)done(anim.to);else raf=requestAnimationFrame(run);
}
function go(i,move=true){
 i=clip(Math.round(i),0,31);
 if(i===target&&anim===null&&i===current)return;
 if(raf)cancelAnimationFrame(raf);raf=0;paused=false;target=i;navigation.update(i);
 if(!move||reduce.matches||Math.abs(i-position)>1.30||Math.abs(i-position)<.002){done(i);return;}
 const base=(Math.min(i,position)<1.01 ? 1540 : 720);
 anim={to:i,from:position,start:performance.now(),ms:Math.max(360,base*Math.abs(i-position))};
 raf=requestAnimationFrame(run);
}
function pause(){
 if(!anim)return;
 paused=!paused;
 if(paused){cancelAnimationFrame(raf);raf=0;}
 else {anim.from=position;anim.start=performance.now();anim.ms=Math.max(360,720*Math.abs(anim.to-position));raf=requestAnimationFrame(run);}
}
budget.addEventListener('input',()=>{K=budget.valueAsNumber;render(position,true);});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,button,a,textarea,select'))return;
 if(e.key==='p'||e.key==='P'){pause();return;}
 if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){e.preventDefault();go(target===31?0:target+1);}
 if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(target-1);}
 if(e.key==='Home'){e.preventDefault();go(0,false);}
 if(e.key==='End'){e.preventDefault();go(31,false);}
});
function fit(){presentation.style.setProperty('--fit',Math.min(innerWidth/1280,innerHeight/720));}
addEventListener('resize',fit);fit();navigation.update(0);render(0,true);
const assetList=[...new Set(['row0-full.png',...Object.values(S.atlas).map(e=>e[0])])];
const ready=Promise.all(assetList.map(f=>{const im=new Image(); im.src='measured/'+f;return im.decode();}));
window.SPIStage={ready,get index(){return current},get target(){return target},get pos(){return position},get paused(){return paused},go,pause};
})();
