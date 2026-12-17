'use strict';
const C={w:'#f2f0e9',m:'#bdbbb5',g:'#494946',c:'#86d8ca',y:'#ffd54a',p:'#f0a4c5',r:'#ff847d',bg:'#111111'};
const abs=Math.abs, min=Math.min, max=Math.max, fix=(v,d=5)=>v.toFixed(d).replace('-','−');
const signed=(v,d=5)=>(v>0?'+':'')+fix(v,d), T=DATA;
const srange=(n,start=0)=>Array.from({length:n},(_,i)=>start+i);
const symbols={strip:{name:'32′ strip',min:1,max:89,d:45,step:1,show:x=>String(x)},
 n:{name:'Independent maps',min:0,max:8,d:2,step:1,show:x=>String(2**x)},
 offset:{name:'Assumed offset',min:-.018,max:.018,d:0,step:.001,show:x=>signed(x,3)},
 insert:{name:'New rank',min:1,max:31,d:20,step:1,show:x=>String(x)},
 rad:{name:'Trial radius',min:0,max:.022,d:.0117,step:.0001,show:x=>fix(x,4)},
 gain:{name:'Radius factor',min:.5,max:2,d:1,step:.01,show:x=>fix(x,2)+'×'},
 count:{name:'Test hits',min:0,max:31,d:25,step:1,show:x=>String(x)},
 floor:{name:'Shared SD',min:0,max:.008,d:0,step:.0002,show:x=>fix(x,4)},
 corr:{name:'Correlation',min:-.95,max:.95,d:.8,step:.05,show:x=>signed(x,2)}};
const controls={3:'strip',6:['Yes','No'],17:['Estimate','Setting','Both'],20:'n',23:'offset',27:['27th','28th','30th'],28:'insert',
 31:['Both','Group only','Neither'],36:'rad',39:['19, 24','19, 25','20, 24','20, 25'],40:['Repeat','Group','Both','Neither'],43:'gain',44:['Yes','No'],47:'count',50:'floor',51:'corr'};
const ctrl=n=>typeof controls[n]==='string'?symbols[controls[n]]:null;
const roles={
  u:'The quantity and scale determine how to read this mark; without them tick distances have no defined meaning.',
  q:'This is the decision the room must commit to before the next reveal. Its qualifier sets the comparison.',
  k:'It defines the two populations or calculation terms that would otherwise be easy to interchange.',
  r:'This measured value fixes the check or threshold that the next comparison uses.',
  f:'The formula specifies the operation exactly, including which mean or denominator is intended.',
  a:'The scope limits what these data or the idealized model can establish.',
  m:'The marker links one input or outcome to its own position on the common scale.'
};
function scene(n,v,animatedRadius){
 const marks=new Map(), tally=[], values={};
 const add=(id,tag,a,word='',why='',reveal=false)=>{
   const key=tag+'#'+id+(word?'|'+word:'');
   if(marks.has(key))throw Error('Duplicate mark '+key);
   let rec={key,id,tag,word,a:{...a,opacity:a.opacity??1},reveal};
   marks.set(key,rec);
   if(word)tally.push({id,words:word,why:roles[why]||why});
   return rec;
 };
 const txt=(id,x,y,word,size=34,color=C.w,anchor='middle',why='k',w=400,show=false)=>{
   return add(id,'text',{x,y,'text-anchor':anchor,'font-size':size,'font-weight':w,fill:color},word,why,show);
 };
 const line=(id,x1,y1,x2,y2,color=C.g,width=2,dash='',opacity=1,gate=false)=>add(id,'line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dash,opacity},'','',gate);
 const dot=(id,cx,cy,r,fill=C.c,stroke='none',sw=0,gate=false)=>add(id,'circle',{cx,cy,r,fill,stroke,'stroke-width':sw},'','',gate);
 const rect=(id,x,y,width,height,fill=C.g,opacity=1,rx=0,gate=false)=>add(id,'rect',{x,y,width,height,fill,opacity,rx},'','',gate);
 const poly=(id,p,stroke=C.c,width=3,fill='none',op=1,dash='',gate=false)=>add(id,'polyline',{points:p.flat(),stroke,'stroke-width':width,fill,'stroke-dasharray':dash,'stroke-linejoin':'round','stroke-linecap':'round',opacity:op},'','',gate);
 const diamond=(id,x,y,r,col,gate=false)=>poly(id,[[x-r,y],[x,y-r],[x+r,y],[x,y+r],[x-r,y]],col,2,col,1,'',gate);
 const cross=(id,x,y,r,col,gate=false)=>{line(id+'a',x-r,y-r,x+r,y+r,col,3,'',1,gate);line(id+'b',x-r,y+r,x+r,y-r,col,3,'',1,gate)};
 const tex=(id,x,y,word,size=57,color=C.w,why='f',gate=false)=>add(id,'math',{x,y,'font-size':size,fill:color},word,why,gate);
 const range=(id,x1,x2,y,col=C.c,width=6,h=17,dash='')=>{
  line(id+'bar',x1,y,x2,y,col,width,dash);
  line(id+'left',x1,y-h,x1,y+h,col,max(width*.62,2));line(id+'right',x2,y-h,x2,y+h,col,max(width*.62,2));
 };
 const q=(id,y,msg,size=50)=>txt(id,800,y,msg,size,C.w,'middle','q',600);
 const key=(id,x,y,msg,color=C.m,anchor='middle')=>txt(id,x,y,msg,31,color,anchor,'k');
 const tick=(id,x,y,msg,anchor='middle')=>txt(id,x,y,msg,28,C.m,anchor,'u');
 const m=(id,x,y,msg,size=52,col=C.w,gate=false,why='r',an='middle')=>txt(id,x,y,msg,size,col,an,why,600,gate);
 const axis=(id,mx,lo,hi,y,ticks,fmt,cap)=>{line(id+'base',mx(lo),y,mx(hi),y,C.m,2);for(let i of ticks){line(id+'t'+i,mx(i),y,mx(i),y+10,C.m);tick(id+'v'+i,mx(i),y+44,fmt(i));} if(cap)key(id+'label',(mx(lo)+mx(hi))/2,y+91,cap)};
 const vertical=(id,my,x1,x2,ticks,fmt)=>{ticks.forEach((t,i)=>{let y=my(t);line(id+'grid'+i,x1,y,x2,y,C.g,i===0?2.4:1.4);tick(id+'y'+i,x1-22,y+9,fmt(t),'end')})};
 const rail=(id,x,y,w,count,active,color=C.c)=>{
  const d=w/count;
  for(let i=0;i<count;i++)rect(id+i,x+i*d,y,d-3,35,i<active?color:'#3a3937',1,2);
 };
 // Spatial variation: one illustrated relief is built directly from the 89 RMS values.
 if(n<=7||n===52){
  const title=n===1,final=n===52;
  const bound=title?776:n===3?553:n===6?585:final?570:687;
  const jump=title?490:n===3?390:n===6?365:final?390:n===4?438:n===5?456:n===7?426:513;
  const left=title?70:175,right=title?1530:1458;
  const px=i=>left+(right-left)*i/88,py=a=>bound-jump*a/.022, shape=j=>T.strips[j].map((t,i)=>[px(i),py(t)]);
  const original=shape(1); values.peak=[px(65),py(T.strips[1][65])];
  if(title){
   m('hero',800,179,'Error bars for weak lensing',93,C.w,false,'The title names the inference tool and measurement, leaving the first task for the live speaker.');
  }else{
   vertical('strip',py,left,right,[0,.01,.02],t=>t?fix(t,2):'0');
   key('srms',left+1,py(.022)-11,'RMS convergence κ',C.m,'start');
   for(let j of [0,22,44,66,88]){tick('st'+j,px(j),bound+42,String(j+1));}
   key('sunit',800,bound+87,'Strip number  (32′ each)');
  }
  poly('field',[[px(0),bound],...original,[px(88),bound]],'none',0,'url(#fade)',1);
  if(title){
    const palette=['#173533','#244a43','#3b745f','#71b4a4','#326c64','#4d988b','#7bcabb','#50978f','#315851','#306a63','#183e38'];
    let sums=srange(89).map(()=>0);
    for(let j=0;j<11;j++){
      const bottom=sums.map((s,i)=>[px(i),py(s)]);
      sums=sums.map((s,i)=>s+T.layer[i][j]);
      const top=sums.map((s,i)=>[px(i),py(s)]);
      poly('layer'+j,[...top,...bottom.reverse(),top[0]],'#101e1e',1.4,palette[j],.94);
    }
  }
  for(let i=0;i<89;i++){
    const h=bound-original[i][1];
    line('depth'+i,px(i),bound,px(i),bound-h,title?'#8be8d7':C.c,title?1.8:2,'',title?.12:.10);
  }
  poly('profile',original,C.c,5);
  if(n===3||n===4){
   const j=n===3?v-1:65,a=T.strips[1][j];values.probe=a;
   line('probe',px(j),bound,px(j),py(a),C.y,3,'6 7');
   dot('pin',px(j),py(a),9,C.y,C.bg,3);
   const sx=n===3?800:1220;
   m('read',sx,n===3?86:105,fix(a),52,C.c);
   if(n===4){
    key('selected',1220,151,'Strip 66',C.m);
    tex('rms',544,105,'\\sqrt{\\frac{\\sum_i \\kappa_i^2}{N}}',50);
    key('count',852,111,'N = '+T.counts[65].toLocaleString('en-US')+' valid pixels',C.m);
   }
  }
  if(n===5||n===6||n===7||final){
   if(n===7){poly('p3',shape(2),C.m,2.5,'none',.8,'2 7');poly('p4',shape(3),C.w,2.5,'none',.7,'14 8 2 8')}
   poly('profile0',shape(0),C.p,3.8,'none',1,'12 8');
   line('comparison',px(65),py(T.strips[1][65])-27,px(65),bound,C.m,2,'5 7');
   dot('pin',px(65),py(T.strips[1][65]),8,C.c,C.bg,3);
   diamond('pin0',px(65),py(T.strips[0][65]),9,C.p);
   if(n===5){
    m('topR',px(65)+26,py(T.strips[1][65])-5,fix(T.strips[1][65]),37,C.c,false,'r','start');
    m('lowR',px(65)-54,py(T.strips[0][65])-84,fix(T.strips[0][65]),37,C.p,false,'r','end');
    line('lowGuide',px(65)-49,py(T.strips[0][65])-77,px(65)-6,py(T.strips[0][65])-14,C.p,1.8);
    key('selected',px(65),146,'Strip 66');
   }
   if(n===6)q('pair',105,'Must these simulations have different S₈?');
   if(n===7){m('s8',800,108,'S₈ = 0.80',66,C.y,true,'One fixed amplitude rules out inferring different parameter settings from different crests.');key('realize',800,169,'Four realizations of one cosmology');}
   if(final){m('s8',800,90,'S₈ = 0.80',49,C.c);m('last',800,730,'Repeats measure spread. New cosmologies test the error.',46,C.w,false,'The two distinct checks prevent treating repeat precision as evidence of accuracy elsewhere.');}
  }
 }
 if(n===8){
  m('s8',800,156,'S₈ = 0.80',65,C.c);
  tex('amp',800,384,'S_8=\\sigma_8\\sqrt{\\dfrac{\\Omega_m}{0.3}}',85);
  key('sigma',485,631,'σ₈   Matter fluctuation amplitude',C.w);
  key('omega',1135,631,'Ωₘ   Matter density fraction',C.w);
  key('dimensionless',800,734,'Dimensionless');
 }
 if(n===9||n===10){
  const px=i=>193+133*i,py=a=>666-485*(Math.log10(a)+11.5)/2.8;
  const ids=n===9?[1]:[0,2,3,1];const colors=[C.p,C.c,C.m,C.w];
  vertical('power',u=>py(10**u),193,1390,[-11,-10,-9],i=>'10'+({'-11':'⁻¹¹','-10':'⁻¹⁰','-9':'⁻⁹'})[i]);
  key('powerTitle',193,125,'Masked κ power',C.w,'start');
  key('pnos',1390,125,'No shape noise',C.m,'end');
  axis('power',px,0,9,666,srange(10),a=>String(a+1),'Log-spaced band  (ℓ = 100 to 10,000)');
  for(let j of ids){
    const pts=T.power[j].map((a,i)=>[px(i),py(a)]);
    poly('power'+j,pts,colors[j],j===1?4.5:3,'none',1,['12 8','','2 8','15 6 4 7'][j]);
    for(let i=0;i<10;i++)dot('p'+j+'/'+i,...pts[i],i===4?7:4,colors[j],C.bg,1);
  }
  line('band5',px(4),172,px(4),666,C.m,2,'5 7');dot('pinned',px(4),py(T.power[1][4]),8,C.c,C.bg,3);
  if(n===9){key('ell',px(4)+37,235,'630.96 < ℓ ≤ 1,000',C.m,'start');m('pvalue',px(4)+35,306,'1.250 × 10⁻¹⁰',44,C.c,false,'r','start')}
  else{
   rect('labelspace',917,175,494,217,C.bg);
   key('pinunit',931,203,'Band 5 power  (×10⁻¹⁰)',C.m,'start');
   for(let j=0;j<4;j++){
    let y=247+j*43, value=T.power[j][4]*1e10;
    txt('pj'+j,931,y,'Map '+(j+1),30,colors[j],'start','m');
    line('pjbar'+j,1043,y-11,1043+value*175,y-11,colors[j],6,['12 8','','2 8','15 6 4 7'][j]);
    txt('pjv'+j,1323,y,fix(value,3),31,colors[j],'start','r',600)
   }
  }
 }
 if(n===11){
   key('log',800,160,'With shape noise',C.m);
   tex('feat',800,347,'x_j=\\frac{1}{256}\\sum_{i=1}^{256}\\log_{10} P_{ij}',72);
   for(let i=0;i<10;i++){let x=294+112*i;rect('cell'+i,x-43,527,86,70,'#243b39',1,3);txt('j'+i,x,574,String(i+1),32,C.c,'middle','u')}
   key('feats',800,684,'10 bands per simulated cosmology');
 }
 if(n===12||n===13){
   const px=i=>i<40?154+(i%8)*49:i<70?628+((i-40)%6)*49:1004+((i-70)%7)*49;
   const py=i=>i<40?291+Math.floor(i/8)*58:i<70?291+Math.floor((i-40)/6)*58:291+Math.floor((i-70)/7)*58;
   m('nc',800,150,'101 simulated cosmologies',58);
   for(let i=0;i<101;i++){
    let x=n===12?210+(i%21)*59:px(i),y=n===12?291+Math.floor(i/21)*58:py(i);
    let col=n===12?C.c:i<40?C.c:i<70?C.p:C.w;
    rect('group'+i,x,y,32,39,col,.21,2);
    for(let j=0;j<4;j++)line('g'+i+'/'+j,x+6,y+7+8*j,x+26,y+7+8*j,col,2);
   }
   if(n===12)key('tag',800,677,'256 maps per cosmology');
   else for(let [i,x,name,color] of [[0,343,'40 fit',C.c],[1,767,'30 calibrate',C.p],[2,1166,'31 test',C.w]])m('role'+i,x,660,name,44,color,false,'The count keeps each disjoint whole-cosmology role explicit, rather than counting maps.');
 }
 if(n===14){
   m('role0',800,139,'40 fit',46,C.c);
   tex('model',800,338,'\\widehat S_8=\\bar S_{8,\\mathrm{fit}}+\\sum_{j=1}^{10} w_j z_j',73);
   key('z',800,533,'zⱼ   Mean log power standardized on the fit groups');
   tex('ridge',800,683,'\\min_w\\;\\sum_{i\\in\\mathrm{fit}}(S_{8,i}-\\widehat S_{8,i})^2+\\lVert w\\rVert_2^2',44,C.m);
 }
 if(n===15||n===16){
  const x=i=>220+i*128, y=a=>386-4800*a;
  vertical('t',y,155,1435,[-.04,-.02,0,.02,.04],a=>signed(a,2).replace('+0.00','0'));
  key('tc',158,112,'Contribution to S₈',C.w,'start');
  T.terms.forEach((u,i)=>{rect('term'+i,x(i)-35,min(386,y(u)),70,abs(y(u)-386),u>0?C.c:C.p,1,2);
    tick('ti'+i,x(i),631,String(i+1));
  });
  key('band',800,681,'Band');
  if(n===15)m('mean',1435,112,'Fit mean  '+fix(T.m),39,C.w,false,'r','end');
  if(n===16)tex('first',800,778,fix(T.m)+'-'+fix(T.m-T.first)+'='+fix(T.first),47,C.w,'The ten signed contributions turn the intercept into the locked first estimate.',true);
 }
 if(n===17){
    m('locked',800,225,'Estimated S₈',49,C.m);
    m('point',800,380,fix(T.first),112,C.c);
    q('repeat',591,'At fixed cosmology, what can a rerun change?',49);
 }

 if(n===18){
   m('cconf',800,150,'The estimate varies at a fixed setting.',49,C.w,true,'This identifies which quantity changes, without implying that a repeated prediction is centered on truth.');
   tex('proj',800,324,'s_{1}^{2}=b^{\\mathsf T}\\,\\Sigma\\, b',80);
   key('b',800,467,'b   Fitted slopes in log-power units');
   key('V',800,528,'Σ   Within-cosmology covariance averaged over 40 fit groups');
   m('s',800,708,'Single-map SD  '+fix(T.s),55,C.c,true);
 }
 if(n>=19&&n<=23){
   const count=n===19?1:n===20?2**v:256,s=T.s/Math.sqrt(count);
   const zoom=n>=22,limit=zoom?.025:.19,x=a=>800+603*a/limit;
   const height=277,base=538,y=a=>base-height*Math.exp(-.5*(a/s)**2);
   const offset=n===23?v:0,half=n>=22?T.r:s;
   const points=(a,b,k=221)=>srange(k).map(i=>{const u=a+(b-a)*i/(k-1);return [x(u),y(u)]});
   const lo=max(-limit,offset-half),hi=min(limit,offset+half);
   poly('bellFill',[[x(lo),base],...points(lo,hi),[x(hi),base]],'none',0,n===23?'#4f3441':'#244a43');
   const sigmaGrid=srange(281).map(i=>{const u=min(limit,max(-limit,(i/20-7)*s));return [x(u),y(u)]});
   poly('bell',[[x(-limit),base],...sigmaGrid,[x(limit),base]],C.c,5);
   line('mu',800,230,800,base,C.m,2,'6 8');
   axis('bell',x,-limit,limit,base,zoom?[-.02,-.01,0,.01,.02]:[-.16,-.08,0,.08,.16],u=>u?signed(u,2):'0','Estimated S₈ minus its repeat expectation');
   range('bellRange',x(offset-half),x(offset+half),base-8,n===23?C.p:C.c,5,14);
   if(n<=21){
    tex('std',800,115,'s_n=\\frac{0.06371}{\\sqrt{'+count+'}}',53);
    m('readSD',1166,296,'SD  '+fix(s,6),42,C.c);
    if(n===21){line('zoomL',x(-.025),275,x(-.025),base,C.y,2,'4 6');line('zoomR',x(.025),275,x(.025),base,C.y,2,'4 6')}
    key('normalModel',205,225,'Gaussian model',C.m,'start');
   }
   if(n===22){
    tex('normalRadius',800,116,'1.64485\\,s_{256}\\simeq 0.00655',60);
    m('ninety',800,456,'90%',49,C.w,false,'a');
    key('normalModel',205,225,'Gaussian model',C.m,'start');
   }
   if(n===23){
    m('overlap',800,108,'Assumed Gaussian repeats',49,C.w,false,'a');
    line('truth',x(offset),200,x(offset),base,C.p,4);
    key('trueAt',x(offset)+14,214,'Truth',C.p,offset>.012?'end':'start');
    key('over',800,696,'Shaded estimates cover truth',C.p);
   }
   values.sd=s;values.truthOffset=offset;
 }
 if(n===24){
   tex('decomp',800,342,'\\widehat S_8-S_8=\\underbrace{(\\widehat S_8-\\mu)}_{\\text{repeat fluctuation}}+\\underbrace{(\\mu-S_8)}_{\\text{offset}}',62);
   tex('expectation',800,586,'\\mu=\\mathbb E[\\widehat S_8\\mid\\text{fixed cosmology}]',48,C.m);
 }
 if(n===25){
   tex('score',800,218,'e_i=\\left|S_{8,i}-\\widehat S_{8,i}\\right|',81);
   const x=a=>800+14500*a,e=T.cal[26];
   axis('absEg',x,-.035,.035,508,[-.03,-.02,-.01,0,.01,.02,.03],u=>u?signed(u,2):'0','Simulated S₈ minus estimate');
   for(let sign of [-1,1]){range('span'+sign,800,x(sign*e),443,sign>0?C.c:C.p,5,12);dot('pair'+sign,x(sign*e),508,10,sign>0?C.c:C.p)}
   key('equal',800,726,'Equal absolute errors');
 }
 if(n===26||n===27||n===29){
   const x=i=>180+(i-1)*42.5,bot=n===27?569:655,y=u=>bot-u*11750;
   key('ecap',180,n===27?101:114,'Absolute S₈ error',C.w,'start');
   vertical('scores',y,165,1436,[0,.01,.02,.03],a=>a?fix(a,2):'0');
   T.cal.forEach((d,i)=>{const selected=n===29&&i===27;line('stem'+i,x(i+1),bot,x(i+1),y(d),selected?C.y:C.c,4);
    dot('score'+i,x(i+1),y(d),selected?9:6,selected?C.y:C.c)});
   for(let t of [1,5,10,15,20,25,28,30])tick('rank'+t,x(t),bot+42,String(t));
   key('calrank',800,bot+90,'Rank among 30 calibration cosmologies');
   if(n===27)q('rq',103,'Which rank targets 90%?',41);
   if(n===29){
    line('gate',165,y(T.g),x(28),y(T.g),C.y,2,'4 8');
    m('radius',x(28)-36,y(T.g)-40,fix(T.g),49,C.y,false,'r','end');
    tex('how',800,167,'\\lceil 0.90\\times31\\rceil=28',54);
   }
 }
 if(n===28){
   const x=i=>145+(i-1)*43.6;
   key('slot',800,116,'31 equally likely ranks under exchangeability');
   m('choose',800,236,'28th calibration error',46,C.c,false,'k');
   const k=v<=28?29:28;
   line('cap',x(k),257,x(k),491,C.c,3,'5 7');
   for(let j=1;j<=31;j++){
    if(j===v)diamond('new',x(j),433,17,C.y);
    else{const jj=j<v?j:j-1;dot('place'+jj,x(j),433,jj===28?14:9,jj===28?C.c:C.m)}
   }
   for(let t of [1,5,10,15,20,25,28,31])tick('slot'+t,x(t),519,String(t));
   m('membership',800,639,v<=28?'Inside':'Outside',52,v<=28?C.c:C.r,false,'The selected error’s location relative to calibration rank 28 changes here.');
   values.rankPass=v<=28;
 }
 function intervals(center,truth,version){
   const tight=version==='last', caseQuestion=n===31, sealed=n===39;
   const x=a=>845+43000*(a-center),ys=[287,495];
   const cols=[C.c,C.p];
   line('middle',845,185,845,564,C.m,2,'5 6');
   dot('target',845,175,7,C.w);
   m('estimate',845,118,'Estimate  '+fix(center),44,C.w,false,'r');
   for(let i=0;i<2;i++){
    const a=i===0?T.r:T.g,y=ys[i],col=cols[i];
    txt('method'+i,118,y+12,i===0?'Repeat':'Group',34,col,'start','k',600);
    range('estimateBar'+i,x(center-a),x(center+a),y,col,7,24,i?'18 7':'');
    dot('center'+i,845,y,8,C.w,C.bg,2);
    if(n===30||n===32){m('radius'+i,845,y-49,'±'+fix(a),40,col)}
    if(tight||n===31){
      for(let side of [-1,1])txt('end'+i+'/'+side,x(center+side*a),y-44,fix(center+side*a),31,col,'middle','r');
    }
   }
   if(truth!=null){
    let px=x(truth);const gt=n===41||n===31;
    line('trueLine',px,188,px,555,C.y,3,'4 6',1,gt);
    for(let j=0;j<2;j++)diamond('actual'+j,px,ys[j],10,C.y,gt);
    if(version==='first'){
     dot('hit0',px,ys[0],6,C.y,'none',0,gt);
     if(n===32)line('row0',845,ys[0],px,ys[0],C.y,3);
    }
    let label=n===32?'Truth − estimate ≈ '+signed(truth-center):'Simulated S₈  '+fix(truth);
    m('truthReading',px,629,label,39,C.y,gt);
   }
   if(n===30){
    m('cost',845,625,fix(T.g/T.r,2)+'× the full width',40,C.m,false,'The denominator is width, not an improvement in the prediction.');
    m('nameOnly',800,737,'Name an S₈ value only one band would cover.',47,C.w,true,'q');
   }
   if(n===31)q('cover',690,'Which band covers the setting?',42);
   if(n===32){
    m('classified',800,741,'Only the group band covers this setting.',49,C.w,true,'The measured setting lies between two upper endpoints. This names which rule passes this single test.');
    cross('xnarrow',x(truth),ys[0],15,C.r,true);
   }
   if(n===38)m('ongoing',845,675,'Hits so far:  19/30 repeat,  24/30 group',41,C.w,false,'The existing hits constrain the possible score after one withheld group.');
   if(sealed){q('which',610,'Which final pair is impossible?',44);key('order',800,675,'Hits so far: 19/30 repeat, 24/30 group');}
   values.intervals=[center-T.r,center+T.r,center-T.g,center+T.g];
 }
 if(n>=30&&n<=32)intervals(T.first,n>=31?T.v0:null,'first');
 if(n===38||n===39||n===41)intervals(T.last,n===41?T.v1:null,'last');
 if(n===40){
   const x=i=>800+9.3*(i-63.5);
   for(let i=0;i<128;i++){
     for(let j=0;j<2;j++)rect('short'+i+'/'+j,x(i)-3.6,258+j*12,7.2,9,C.c,.96,1);
     for(let j=0;j<8;j++)rect('long'+i+'/'+j,x(i)-3.6,408+j*12,7.2,9,C.c,.96,1);
   }
   key('n256',800,223,'256 independent maps',C.w);
   key('n1024',800,380,'1,024 independent maps',C.w);
   q('halfWhich',641,'Which radius must halve at fixed covariance?',45);
 }
 function testPlot(count,r,mode){
   if(animatedRadius!=null)r=animatedRadius;
   const show=r!==null, x=a=>633+20500*a;
   const ys=i=>183+i*14.25, last=ys(count-1)+11;
   key('testscope',633,106,count+' held-out simulated cosmologies',C.w);
   for(let t of [-.02,-.01,0,.01,.02])line(t===0?'middle':'testv'+t,x(t),156,x(t),last,t===0?C.m:C.g,t===0?2:1.3,t===0?'':'3 7');
   if(show){
    rect('shade',x(-r),158,x(r)-x(-r),last-158,mode==='repeat'?C.c:C.p,.095);
    for(let sign of [-1,1]){
     line('wide'+sign,x(sign*r),158,x(sign*r),last,mode==='repeat'?C.c:C.p,3,mode==='repeat'?'':'9 5');
     if(mode==='pair')line('inside'+sign,x(sign*T.r),158,x(sign*T.r),last,C.c,2);
    }
   }
   let hits=0,extra=0;
   for(let i=0;i<count;i++){
    const val=T.errors[i],p=x(val),y=ys(i),ok=show&&abs(val)<=r,extend=ok&&abs(val)>T.r&&mode==='pair';
    line('row'+i,x(0),y,p,y,ok?C.m:C.g,1.8,'',.73);
    if(!show||ok&&!extend)dot('hit'+i,p,y,5.6,show?C.c:C.w);
    else if(extend)diamond('gain'+i,p,y,6.8,C.p);
    else cross('miss'+i,p,y,4.9,C.r);
    hits+=Number(ok);extra+=Number(extend);
   }
   axis('test',x,-.0235,.0235,last+7,[-.02,-.01,0,.01,.02],u=>u?signed(u,2):'0','Simulated S₈ minus estimate');
   values.hits=hits;values.radius=r;
   if(n===33){
      key('firstSeen',1315,165,'First offset');
      m('baseRow',1315,225,'≈ '+signed(T.errors[0]),40,C.w);
      line('lead',x(T.errors[0])+12,ys(0),1132,ys(0),C.m,2,'4 8');
   }else if(n===34||n===35||n===42){
    const showSecond=n!==34,score=T.errors.slice(0,count).filter(v=>abs(v)<=T.r).length;
    key('rp',1316,216,'Repeat  ±'+fix(T.r),C.c);
    m('hitR',1316,292,score+' / '+count,65,C.c,true);
    if(showSecond){
     key('gp',1316,399,'Group  ±'+fix(T.g),C.p);
     m('hitG',1316,476,hits+' / '+count,65,C.p,true);
     if(count===31){
       dot('bothKey',1208,528,7,C.c,'none',0,true);
       diamond('gainKey',1208,579,8,C.p,true);
       cross('outKey',1208,630,7,C.r,true);
       for(const [j,word,col] of [[0,(hits-extra)+' both',C.c],[1,extra+' Group only',C.p],[2,(count-hits)+' neither',C.r]]){
        txt('joint'+j,1233,538+j*51,word,32,col,'start','This mark counts one disjoint class in the same 31 paired outcomes.',400,true);
       }
     }else{
       diamond('gainKey',1197,548,7,C.p);
       key('gainText',1220,558,extra+' added hits',C.p,'start');
     }
    }
   }else if(n===36||n===43){
    key('rr',1320,198,'Half-width');
    m('sensitivity',1320,278,'±'+fix(r),47,C.p);
    m('costly',1320,434,hits+' / '+count,67,C.w);
    key('sensitivityname',1320,513,'Sensitivity check');
   }
 }
 if(n>=33&&n<=36)testPlot(30,n===33?null:n===34?T.r:n===35?T.g:v,n===34?'repeat':n===35?'pair':'trial');
 if(n===42||n===43)testPlot(31,n===42?T.g:T.g*v,n===42?'pair':'trial');
 if(n===37){
  const sets=[[19,'Both',C.c],[5,'Group only',C.p],[6,'Neither',C.r]];
  let i=0;
  const rowIds=(k)=>srange(30).filter(j=>{let e=abs(T.errors[j]);return k===19?e<=T.r:k===5?e>T.r&&e<=T.g:e>T.g});
  for(let [k,title,col] of sets){
    const start=i,ids=rowIds(k);for(let j=0;j<k;j++,i++){let x=143+45*i; if(k===19)dot('hit'+ids[j],x,408,13,col);if(k===5)diamond('gain'+ids[j],x,408,15,col);if(k===6)cross('miss'+ids[j],x,408,12,col)}
    const cx=143+(start+(k-1)/2)*45;
    range('gp'+k,143+start*45-17,143+(start+k-1)*45+17,331,col,2,9);
    key('paired'+k,cx,265,title,col);m('pairN'+k,cx,526,String(k),69,col);
  }
  m('ongoing',800,694,'Hits so far:  19/30 repeat,  24/30 group',44,C.w,false,'The paired categories must add to the two measured totals.');
 }

 if(n===44){
  m('observed',800,200,'25 of 31 test groups',69,C.p);
  rail('yes',179,327,1242,31,25,C.p);
  const x=179+1242/31*28;
  line('goal',x,290,x,398,C.y,4);key('fraction',x,454,'28 for 90%',C.y);
  q('false',620,'Does this refute the rank guarantee?',48);
 }
 if(n===45||n===46){
  const h=25;
  const calibration=new Set(srange(27).map(i=>Math.floor(i*52/27)).concat([52,56,59]));
  let acc=0,test=0;
  const px=j=>132+j*22.2,py=n===45?378:246;
  for(let j=0;j<61;j++){
   const cal=calibration.has(j);acc+=Number(cal);test+=Number(!cal&&acc<28);
   if(cal)line('cal'+j,px(j),py-18,px(j),py+18,acc===28?C.y:C.p,7);
   else dot('test'+j,px(j),py,7,j<52?C.c:C.m);
  }
  const center=px(52);
  line('dist',center,py-84,center,py+55,C.y,2);
  key('28th',center,py-111,'28th calibration',C.y);
  range('hits',px(0),center-14,py+70,C.c,2,11);
  key('h',.5*(px(0)+center-14),py+130,'27 calibration marks + 25 test hits');
  if(n===45){
   key('arr',800,113,'One possible ordering of 61 distinct errors');
   line('calK',339,670,339,705,C.p,7);key('calL',371,699,'Calibration',C.p,'start');
   dot('testK',702,687,8,C.c);key('testL',730,699,'Test hit',C.c,'start');
   dot('missK',1048,687,8,C.m);key('missL',1076,699,'Test miss',C.m,'start');
  }else{
   tex('distEq',800,580,'\\Pr(H=h)=\\dfrac{\\binom{27+h}{27}\\binom{33-h}{2}}{\\binom{61}{30}}',63);
   key('rand',800,752,'30 calibration positions chosen uniformly');
  }
  values.hitsBeforeRank=test;
 }
 if(n===47||n===48){
  const h=n===47?v:25, x=i=>186+39*i,y=a=>561-a*1940;
  const law=T.law,cdf=law.slice(0,h+1).reduce((a,x)=>a+x,0);
  vertical('prob',y,166,1424,[0,.05,.1,.15,.2],t=>fix(t*100,0)+'%');
  if(n===48)rect('mid',x(23)-18,147,x(31)-x(23)+36,414,C.c,.095);
  law.forEach((p,i)=>rect('prob'+i,x(i)-14,y(p),28,561-y(p),i===h?C.y:C.c));
  axis('hits',x,0,31,561,[0,5,10,15,20,25,31],String,'Test hits under uniform repartition');
  line('highlight',x(h),y(law[h])-12,x(h),y(law[h])-49,C.y,3);
  m('pv',x(h),y(law[h])-69,String(h),35,C.y);
  if(n===47){
    const pct=t=>t*100<.005?'<0.01\\%':'='+fix(t*100,2)+'\\%';
    tex('probAt',670,264,'\\Pr(H='+h+')'+pct(law[h]),44,C.w);
    tex('passed',670,362,'\\Pr(H\\le '+h+')'+pct(cdf),44,C.w);

  }else{
    m('equalTail',535,259,'23 to 31 hits',61,C.w);
    key('tail',535,322,'Central 95% count range');
    m('counted',535,425,'25 observed',45,C.y);
    key('expected',800,753,'Expected count: 28');
  }
  values.cdf=cdf;values.probability=law[h];
 }
 if(n===49||n===50){
  const tau=n===49?0:v;
  const mx=a=>800+a*48700;
  const v1=Math.hypot(T.s/16,tau),v2=Math.hypot(T.s/32,tau);
  if(n===49)tex('nSD',800,146,'s_{1024}=\\frac{s_{256}}{2}',62);
  else tex('nSD',800,116,'s_n^2=\\frac{s_{\\text{ind}}^2}{n}+\\tau^2',57);
  line('common',800,196,800,549,C.m,2,'5 6');
  for(let [k,sd,col,caption] of [[0,v1,C.c,'256 maps'],[1,v2,C.p,'1,024 maps']]){
   let y=294+188*k;
   key('mapCnt'+k,259,y+10,caption,col,'end');
   range('unc'+k,mx(-sd),mx(sd),y,col,7,18,k?'14 6':'');
   m('sd'+k,800,y-42,'±'+fix(sd,6),36,col);
  }
  key('ud',800,604,'One standard deviation around the repeat mean');
  if(n===49)key('ind',800,720,'Independent draws at fixed covariance');
  else {key('commonNoise',1067,677,'τ   Shared error SD');tex('indNoise',550,666,'s_{\\text{ind}}=0.06371',37,C.m)}
  values.ratio=v1/v2;
 }
 if(n===51){
  const rho=v,sc=68,xx=865,yy=409;
  const curve=(rad=1)=>srange(151).map(i=>{let a=i*2*Math.PI/150,u=rad*Math.cos(a),w=rad*Math.sin(a);
    return [xx+sc*u,yy-sc*(rho*u+Math.sqrt(1-rho**2)*w)]});
  const bell=a=>Math.exp(-a*a/2);
  for(let t of [-3,-2,-1,0,1,2,3]){
   line('yv'+t,xx+t*sc,yy-3*sc,xx+t*sc,yy+3*sc,t?C.g:C.m,t?1:2);
   line('xh'+t,xx-3*sc,yy+t*sc,xx+3*sc,yy+t*sc,t?C.g:C.m,t?1:2);
  }
  poly('iso2',curve(2),C.c,3,'#1b3732',.83);
  poly('iso1',curve(),C.c,3,'#2e5d57',.88);
  const u=srange(121).map(i=>i/20-3);
  poly('S8',u.map(a=>[xx+sc*a,183-115*bell(a)]),C.p,4);
  poly('OM',u.map(a=>[595-115*bell(a),yy+sc*a]),C.p,4);
  key('sAxis',xx,669,'S₈  (standardized)');
  key('oAxis',436,yy+10,'Ωₘ  (standardized)',C.m,'end');
  key('jointModel',1164,267,'Gaussian model',C.w,'start');
  key('corrNum',1164,338,'ρ = '+signed(rho,2),C.c,'start');
  values.rho=rho;
 }
 return {marks,tally,values,n};
}

