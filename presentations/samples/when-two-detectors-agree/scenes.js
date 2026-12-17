(()=>{
'use strict';
const W=WAVES,F=W.proof,V=W.cases,E=V.event,J=V.shifted_control;
const A='#8ddcd0',B='#f2a4bf',C='#adbbfb',Y='#ffd54a',I='#f1eee8',M='#b9b9b1',R='#474744',Q='#2b2b2a',D='#111111';
const held=V.held_first_reversal, reserve=[V.held_high_a,V.held_high_b], labels=['0','125','250','375'];
const pc=x=>Number(x).toFixed(4).replace('-','−'), plus=(x,d=2)=>(x>0?'+':'')+x.toFixed(d).replace('-','−'),num=x=>x.toLocaleString('en-US');
const maxr=a=>a.reduce((m,v,i)=>(Math.abs(v)>Math.abs(a[m])?i:m),0);
const lag=q=>maxr(q.lag_r)-40;
const mark=(lo,hi,start,label,name,step=1)=>({lo,hi,start,label,name,step});
const controls={
 7:mark(-12,12,0,'Lag for two copies of one recorded trace',k=>'Lag '+plus(k,0)+' samples'),
 13:mark(-40,40,0,'Lag for the recorded event',k=>plus(k/4.096,3)+' milliseconds'),
 14:mark(0,1,0,'Sign used only for viewing the L1 trace',k=>k?'Displayed L1 inverted':'Original signed input'),
 19:mark(0,1,0,'Which measured control score distribution to show',k=>k?'Time-shifted off-event pairs':'Fixed-center off-event pairs'),
 24:mark(0,3,0,'Choose the selected center in one four-center analysis',k=>[0,125,250,375][k]+' milliseconds relative to anchor'),
 26:mark(980,1017,1007,'Calibration order statistic, zero-based rank',k=>'Rank '+k),
 30:mark(0,2,0,'Choose a held-cell hit multiplicity',k=>k+' centers above the same cutoff'),
 31:mark(0,7,0,'Choose a measured off-event control and center',k=>['3,198.5 s','3,540.5 s'][Math.floor(k/4)]+' plus '+[0,125,250,375][k%4]+' milliseconds'),
 40:mark(0,3,0,'Choose one of the four held-off-event blocks',k=>'Held block '+String(k+1))
};
const votes={5:['Negative','Zero','Positive'],11:['Yes','No','Unknown'],16:['Clocks','Amplitude','Coarse shape'],21:['Yes','No','Unsure'],27:['Fall','Stay or rise','Either'],34:['Neither','Reused only','Both'],38:['Yes','No','Unsure']};
let g,gate=1;
function m(id,kind,points,color=I,alpha=1,word='',align='center',width=3){
 if(g.has(id))throw new Error('Duplicate '+id);
 g.set(id,{id,kind,points,color,alpha,word,align,width,gate});
}
const t=(k,x,y,z,v,c=I,a='center',w=400)=>m(k,'word',[x,y,z,w],c,1,String(v),a);
const b=(k,x,y,z,s,c=I,a='center')=>t(k,x,y,z,s,c,a,600);
const l=(k,x,y,u,v,c=R,z=2,a=1)=>m(k,'line',[x,y,u,v,z],c,a);
const rec=(k,x,y,w,h,c=Q,a=1)=>m(k,'bar',[x,y,w,h],c,a);
const dot=(k,x,y,z,c=Y,a=1)=>m(k,'dot',[x,y,z],c,a);
const ring=(k,x,y,z,c=Y)=>m(k,'ring',[x,y,z,4],c);
const path=(id,p,c=I,z=3,a=1)=>m(id,'path',p,c,a,'','center',z);
const tex=(k,x,y,z,v,c=I)=>m(k,'math',[x,y,z],c,1,v);
const top=(s,size=54)=>b('title',800,107,size,s);
const sub=(s,y=722,c=M,size=40)=>t('scope',800,y,size,s,c);
function arrow(k,x,y,u,v,c=I,z=4){
 l(k,x,y,u,v,c,z);const a=Math.atan2(v-y,u-x);
 for(const d of [-.5,.5])l(k+d,u,v,u-17*Math.cos(a+d),v-17*Math.sin(a+d),c,z);
}
function xaxis(k,y,xa,xb,ticks,mini,max,opts={}){
 const X=z=>xa+(z-mini)/(max-mini)*(xb-xa);
 l(k,y===-1?0:xa,y,xb,y,R,3);
 for(const i of ticks){const p=X(i);l(k+'t'+i,p,y,p,y+9,M,3);t(k+'v'+i,p,y+32,33,(opts.f||String)(i),M)}
 if(opts.label)t(k+'unit',800,y+76,36,opts.label,M);
 return X;
}
function range(a){return Math.max(...a.map(Math.abs))}
function wave(k,a,x0,x1,base,hh,color,rescale=range(a),alpha=1){
 const p=[];
 for(let i=0;i<a.length;i++)p.push(x0+(x1-x0)*i/(a.length-1),base-hh*a[i]/rescale);
 path(k,p,color,3.6,alpha);
}
function paired(q,k=0,phase=1,sz={}){
 const [x0,x1]=sz.x||[255,1394], [y0,y1]=sz.y||[302,482], hh=sz.h||64;
 const h=q.H, L=q.L_extended.slice(40+k,1064+k).map(x=>phase*x),a=Math.max(range(h),range(q.L_extended));
 l('Hline',x0,y0,x1,y0,R,2);l('Lline',x0,y1,x1,y1,R,2);
 const last=x1-(x1-x0)/h.length;wave('H',h,x0,last,y0,hh,A,a);wave('L',L,x0,last,y1,hh,B,a);
 if(sz.labels!==false){b('Hname',x0-36,y0,46,'H1',A,'right');b('Lname',x0-36,y1,46,phase<0?'−L1':'L1',B,'right');}
 if(sz.axis!==false)xaxis('tx',y1+110,x0,x1,[-125,0,125],-125,125,{f:x=>String(x).replace('-','−'),label:'Milliseconds from window center'});
}
function soundFilm(){
 const h=E.H, L=E.L_extended.slice(40,1064),rangeMax=Math.max(range(h),range(E.L_extended));
 const xa=237,xb=1422,last=xb-(xb-xa)/h.length;
 const ys=[499,645];
 for(let i=0;i<2;i++){
  const y=ys[i],c=i===0?A:B;
  rec('plate'+i,xa-19,y-57,xb-xa+38,114,c,.10);
  for(let j=0;j<16;j++){
   const z=xa+(xb-xa)*j/15;
   l('rule'+i+':'+j,z,y-52,z,y+52,c,.9,.17)
  }
 }
 l('Hline',xa,ys[0],xb,ys[0],R,2);l('Lline',xa,ys[1],xb,ys[1],R,2);
 wave('H',h,xa,last,ys[0],80,A,rangeMax);
 wave('L',L,xa,last,ys[1],80,B,rangeMax);
 b('l1',146,236,90,'When Two',I,'left');
 b('l2',146,338,93,'Detectors Agree',I,'left');
}
function cover(n){
 if(n===1){soundFilm();return}
 const h=E.H,L=E.L_extended.slice(10,1034),r=Math.max(range(h),range(L));
 const x0=n===1?793:130,x1=n===1?1510:764, y=n===1?439:434;
 wave('H',h,x0,x1,y,111,A,r);
 wave('L',L,x0,x1,y,111,B,r,.75);
 if(n===1){b('l1',134,336,88,'When Two',I,'left');b('l2',134,466,88,'Detectors Agree',I,'left');}
 else{b('l1',819,345,88,'Same samples.',I,'left');b('l2',819,466,81,'Different tests.',Y,'left');}
}
function echo(n,k){
 const a=W.calibration.base, h=a.slice(64,804), q=a.slice(56+k,796+k), ref=Math.max(range(h),range(a));
 const x0=310,x1=1398;
 if(n===4)top('One H1 recording, copied');
 if(n===5)top('Which sign aligns the delayed copy?');
 if(n===6)top('Later samples use positive lag');
 if(n===7)top('Move the comparison index');
 if(n===8)top('Samples become a time difference');
 if(n===9)top('Agreement needs a sign');
 if(n===4||n===5){k=0;}
 if([6,8,9].includes(n))k=8;
 const ds=a.slice(56+k,796+k);
 const y0=283,y1=468;
 l('Hline',x0,y0,x1,y0,R,2);l('Lline',x0,y1,x1,y1,R,2);
 wave('H',h,x0,x1,y0,72,A,ref);wave('L',n===9?ds.map(x=>-x):ds,x0,x1,y1,72,B,ref);
 t('orig',273,y0,41,'H1 segment',A,'right');t('copy',273,y1,40,n===9?'Inverted copy':'Delayed copy',B,'right');
 if(n===4||n===5){sub('Copy drawn eight samples later',700,M);return}
 if(n===8){tex('lag',800,680,59,'8/4096\\;\\mathrm{s}=1.953125\\;\\mathrm{ms}',Y);return}
 const r=n===9?-1:W.calibration.row_r[k+12];
 b('r',1105,681,45,'r = '+pc(r),Y);
 b('kk',494,681,45,'k = '+plus(k,0)+' samples',M);
}
function signedPlot(k=null,caseE=E,col=A,base=494){
 const p=[],xa=285,xb=1376,mid=base-80,ys=207, X=(s)=>xa+(s+40)/80*(xb-xa),YY=y=>mid-y*ys;
 l('zero',xa,mid,xb,mid,R,3);l('vzero',X(0),YY(1),X(0),YY(-1),Q,2);
 for(const r of [-1,0,1]){t('r'+r,225,YY(r),35,String(r).replace('-','−'),M)}
 for(let i=0;i<81;i++){const v=caseE.lag_r[i];p.push(X(i-40),YY(v));}
 path('corr',p,col,5);
 const at=k===null?lag(caseE):k, x=X(at),r=caseE.lag_r[40+at],y=YY(r);
 l('kray',x,mid,x,y,Y,2);ring('kr',x,y,12,Y);
 xaxis('ray',704,xa,xb,[-40,0,40],-40,40,{f:x=>plus(x/4.096,2),label:'Lag in milliseconds'});
 return [at,r];
}
function event(n,k){
 if(n===2||n===3){
  top(n===2?'Two detectors, two recordings':'Compare equal-length sample windows');
  paired(E,0,1,{x:[285,1377],y:[290,486]});
  if(n===3){l('s1',285,207,285,552,M,3);l('s2',1377,207,1377,552,M,3);}
 }else if(n===10||n===11){
  top(n===11?'Is zero lag the strongest agreement?':'The catalog-time window at equal indices');
  paired(E,0,1,{y:[275,443],axis:false});
  b('r',800,665,55,'r(0) = '+pc(E.lag_r[40]),Y);
 }else if(n===12||n===13||n===14){
  if(n===12){
   top('The strongest magnitude is negative');
   signedPlot(null);
   b('rr',1177,199,49,'r = '+pc(F.event_r),Y);t('at',1177,251,39,'−7.324 ms',Y);
  }
  if(n===13){
   top('Keep the window; move the lag');
   paired(E,k,1,{y:[280,465],axis:false});
   b('r',1077,688,46,'r = '+pc(E.lag_r[k+40]),Y);b('kk',484,688,45,plus(k/4.096,3)+' ms lag',M);
  }
  if(n===14){
   top('Display inversion is not another observation');
   const a=lag(E);paired(E,a,k?-1:1,{y:[277,460],axis:false});
   sub(k?'L1 shown with sign flipped':'Original signed display',697,B);
  }
 }
}
function shifted(n){
 if(n===15||n===16){
  top(n===15?'Another close-looking pairing':'What could veto this pairing?');
  paired(J,lag(J),-1,{y:[282,460],axis:false});
  sub('Original signed r = '+pc(J.lag_r[maxr(J.lag_r)]),699,Y);
 }else if(n===17){
  top('These samples were paired 37 seconds apart');
  const x0=287,x1=1329; l('w',x0,437,x1,437,R,4);dot('Hclip',x0,437,16,A);dot('Lclip',x1,437,16,B);
  b('h',x0,313,56,'H1',A);b('j',x1,313,56,'L1',B);
  t('t1',x0,505,44,'3,065 s',A);t('t2',x1,505,44,'3,102 s',B);
  arrow('diff',x0+22,588,x1-22,588,Y,4); b('37',800,655,60,'37.000 s',Y);
 }else if(n===18){
  top('A short scan cannot undo a long reassignment');
  b('old',445,285,55,'Scanned lag',A);b('new',1160,285,55,'Reassigned clock',B);
  const x0=183,x1=698,x2=908,x3=1417;
  l('r',x0,439,x1,439,R,4);l('s',x2,439,x3,439,R,4);
  for(let x of [x0,x1,x2,x3])dot('z'+x,x,439,9,x<x2?A:B);
  b('rw',445,546,54,'±9.766 ms',A);b('sw',1160,546,54,'37,000 ms',B);
  sub('H1–L1 light travel is about 10 ms');
 }
}
function histogram(k){
 top(k?'Reassigned off-event pairs':'Same-clock off-event pairs');
 const counts=k?W.shifthist:W.fixedhist,cr=k?B:A,near=(i)=>240+i*42;
 for(let i=0;i<counts.length;i++)if(counts[i])rec('bar'+i,near(i)+2,597-counts[i]*.79,38,counts[i]*.79,cr,.86);
 const X=xaxis('hx',597,240,240+42*counts.length,[0,.25,.5],0,.025*counts.length,{f:z=>z.toFixed(2),label:'Largest |r| in one 250 ms window'});
 const v=Math.abs(F.shifted_max[3]);
 if(k){l('xmax',X(v),260,X(v),597,Y,3);t('mx',X(v),220,45,pc(v),Y);}
 t('scope',445,192,40,k?'2,772 reassigned windows':'2,036 held windows',M);
}
const windowWidth=310,halfWindow=windowWidth/2,XX=ms=>451+windowWidth*ms/250;
function windows(n,k){
 if(n===20)top('Four looks at the same archive');
 if(n===21)top('Can a pass vanish at the same cutoff?');
 if(n===22)top('The first look remains in the maximum');
 if(n===23)top('Adjacent windows share samples');
 if(n===24)top('Inspect four real windows at one anchor');
 const y0=285;const ci=n===24?k:-1;
 if(n===24){
  const q=reserve[0][k]; paired(q,0,1,{x:[307,1375],y:[278,435],axis:false,h:53});
  sub('3,198.5 s + '+labels[k]+' ms',616,M);
  t('score',800,700,45,'Max |r| = '+pc(Math.abs(q.lag_r[maxr(q.lag_r)])),Y);
  return;
 }
 for(let j=0;j<4;j++){
  const x=XX(j*125),y=y0+j*90;
  rec('window'+j,x-halfWindow,y-29,windowWidth,57,j===0?A:C,j===0?.8:.47);
  dot('center'+j,x,y,8,j===0?Y:I);t('c'+j,x+halfWindow+21,y,39,j===0?'Anchor':'+'+labels[j]+' ms',j===0?A:M,'left');
 }
 if(n===23){rec('shared',XX(0),232,halfWindow,391,Y,.22);t('same',XX(0)+halfWindow/2,654,40,'Shared samples',Y);}
 if(n===22)tex('ineq',1097,648,59,'s_4=\\max(s_1,s_2^*,s_3^*,s_4^*)\\;\\geq\\;s_1',Y);
 else if(n===20)sub('Same 250 ms length; same 81 lags');
}
function splitter(n){
 top(n===25?'Set cutoffs without the held windows':'The event stays outside both fits');
 const X=t=>207+t*1195/4096,Y0=500;
 l('span',X(0),Y0,X(4096),Y0,R,3);
 rec('fit',X(64),Y0-36,X(576)-X(64),36,C,.76);
 for(let i=0;i<W.blocks.length;i++){
  const z=W.blocks[i][0];rec('block'+i,X(z),Y0-36,X(z+256)-X(z),36,i<2?A:B,.86);
 }
 const x=X(2048.4);l('event',x,222,x,Y0,Y,4);b('ev',x,186,48,'Event',Y);
 if(n===25){
  b('ps',X(320),570,40,'Whitening fit',C);
  b('cal',X(1024),646,43,'1,018 calibration cells',A);
  b('held',X(3055),646,43,'2,036 held cells',B);
 }else{
  b('ps',X(320),579,49,'64–576 s',C);b('cal',X(1024),660,40,'Early calibration',A);b('held',X(3090),660,42,'Later held blocks',B);
 }
}
function rank(k){
 top('Same rank, different cutoff');
 const xa=266,xb=1360,X=x=>xa+((x-960)/57)*(xb-xa),YY=y=>658-(y-.35)*1760;
 for(const n of [0,1]){
  const vals=n?W.orderB:W.orderA,p=[];
  for(let i=960;i<1018;i++)p.push(X(i),YY(vals[i]));
  path('series'+n,p,n?B:A,5);
  const point=X(k),y=YY(vals[k]);
  ring('which'+n,point,y,12,n?B:A);
  b('v'+n,n?1135:446,n?225:515,49,pc(vals[k]),n?B:A);
 }
 l('rank',X(k),228,X(k),658,Y,3,.86);
 t('rk',800,710,43,'Calibration rank '+k+' of 0–1017',M);
 t('a',391,478,39,'One center',A);t('b',1121,168,39,'Four centers',B);
}
function heldCounts(n,k){
 if(n===27||n===28){
  top(n===27?'Reuse the first cutoff. What can change?':'The extra looks added 61 crosses');
  const X=(j)=>430+j*703,p=[22,83];
  for(let j=0;j<2;j++){
   const x=X(j);b('policy'+j,x,286,54,j?'Four centers':'One center',j?B:A);
   const show=n===28||j===0;
   if(show){
    b('count'+j,x,436,120,p[j],j?B:A);rec('bar'+j,x-216,560,p[j]*5.15,35,j?B:A);
   }else{b('count'+j,x,436,98,'?',Y);l('dash',x-216,577,x+216,577,R,3);}
  }
  sub('Same cutoff 0.4415; same 2,036 held cells',n===27?657:722);
 }
 if(n===29||n===30){
  top(n===29?'Count a cell once, even with two hits':'How many centers crossed?');
  const nums=[1953,80,3,0,0],pick=n===30?k:1;
  const base=442,w=267;
  for(let j=0;j<5;j++){
   const x=264+j*w,lif=j===pick;
   if(lif)rec('under'+j,x-113,294,226,260,Q);
   b('n'+j,x,404,72,num(nums[j]),lif?Y:I);
   t('hits'+j,x,519,45,String(j),M);
  }
  sub('Centers crossing 0.4415 in each held cell',690,M);
 }
}
function high(n,k){
 const row=reserve[Math.floor(k/4)][k%4], base=Math.floor(k/4)?'3,540.5':'3,198.5';
 top('An off-event window can score highly');
 paired(row,0,1,{x:[278,1381],y:[282,442],axis:false,h:59});
 t('g',467,692,44,base+' s + '+labels[k%4]+' ms',M);
 b('r',1133,692,45,'Max |r| = '+pc(Math.abs(row.lag_r[maxr(row.lag_r)])),Y);
}
function thresholds(n){
 const X=x=>269+(x-.32)*6100, xa=X(.32), xb=X(.493),qa=F.thresholds[0],qb=F.thresholds[1]; 
 if(n===32)top('Match the cutoff to the way you searched');
 if(n===33)top('Four measured scores, one held cell');
 if(n===34)top('Which cutoff does this held cell cross?');
 if(n===35)top('Same score. Different decision.');
 if(n===36)top('This did not happen only once');
 const y=n===32?460:529;
 l('rule',xa,y,xb,y,R,4);
 for(const i of [0,1]){
  const d=[qa,qb][i],x=X(d),label=i?'Matched cutoff':'Reused cutoff',c=i?B:A;
  const yy=i?268:236;l('rule'+i,x,yy+60,x,y+100,c,4);
  t('cl'+i,x+(i?113:-118),yy,43,label,c,i?'left':'right');
  b('v'+i,x+(i?113:-118),yy+54,48,pc(d),c,i?'left':'right');
 }
 if(n===32){sub('Cutoffs come from 1,018 earlier cells');return}
 if(n===33||n===34||n===35){
  const z=F.witness.slice(1),v=[z[1],z[4],z[7],z[10]].map(Math.abs); 
  const XX=[340,625,926,1255];
  for(let j=0;j<4;j++){
   const at=XX[j],xx=X(v[j]);if(n<35){
    ring('i'+j,xx,y,10,j===0?A:I); 
    t('nn'+j,at,647,43,pc(v[j]),j===0?A:I);
    t('cc'+j,at,697,34,j===0?'Anchor':'+'+labels[j]+' ms',M);
   }else if(j===1){
    dot('winner',xx,y,15,Y);b('metric',xx-46,396,49,pc(v[j]),Y);
    b('verA',482,658,47,'Crosses reused',A);
    b('verB',1117,658,47,'Below matched',B);
   }
  }
  t('anchor',298,431,39,'Held anchor 1,488 s',M,'left');
 }else{
  const v=[Math.abs(F.witness[5]),Math.abs(F.other_count_support[8])];
  for(let i=0;i<2;i++){const x=X(v[i]),yy=y-38+i*119;dot('point'+i,x,yy,12,Y);t('sv'+i,x+58,yy,39,pc(v[i]),Y,'left');}
  b('many',434,422,70,'28 held cells',Y);
  t('detail',434,484,39,'Crossed only the reused cutoff',M);
 }
}
function audit(n,k){
 if(n===37||n===38||n===39||n===40){
  if(n===37)top('Calibration can match by construction');
  if(n===38)top('Does calibration guarantee the same held rate?');
  if(n===39)top('Matched calibration did not force 1%');
  if(n===40)top('Inspect each held block');
  const vals=n<39?[10,10]:n===39?[22,48]:[W.blocks[k+2][2],W.blocks[k+2][4]],d=n<39?1018:n===39?2036:509;
  for(let i=0;i<2;i++){
   const x=457+i*704,c=i?B:A;
   b('m'+i,x,286,52,i?'Four, matched':'One, matched',c);
   b('nn'+i,x,425,92,num(vals[i])+' / '+num(d),c);
   if(n!==38)t('pc'+i,x,553,46,(100*vals[i]/d).toFixed(2)+'%',M);
  }
  if(n!==38)sub(n===40?'Held block starting at '+num(W.blocks[k+2][0])+' s':n===39?'Held off-event cells':'Early calibration cells',n===40?636:722);
 }else if(n===41){
  top('A score is not the source of the signal');
  const y=543,X=x=>288+(x-.40)*4830;
  l('scale',252,y,1420,y,R,4);
  for(const [i,[v,c,s]]of [[.4558264,M,'Matched cutoff'],[.5153739,B,'Reassigned control'],[.6230930,A,'Catalog-time window']].entries()){
   const x=X(v),z=210+92*i;l('tp'+i,x,z+42,x,y,c,4);dot('py'+i,x,y,10,c);
   b('nm'+i,x-22,z,40,s,c,'right');t('r'+i,x,y+61,44,pc(v),c);
  }
 }else if(n===42){
  top('Match the procedure, not just the threshold');
  const words=['Window choices','Lag choices','Score rule'];
  for(let j=0;j<3;j++){const x=342+j*462;ring('s'+j,x,409,69,[A,B,C][j]);b('w'+j,x,563,51,words[j],[A,B,C][j]);}
 }else if(n===43){
  top('Three questions about one convincing match');
  const data=[['How were the samples paired?',A],['How many looks were taken?',B],['What underwent the same search?',C]];
  for(let j=0;j<3;j++){const [s,c]=data[j];l('c'+j,251,270+j*151,323,270+j*151,c,6);b('s'+j,371,270+j*151,55,s,c,'left');}
 }else if(n===44){
  top('Different tests can use the same samples');
  paired(E,0,1,{y:[274,464],axis:false});
  sub('Recorded data stay fixed; the search rule changes.',697,M);
 }
}
function render(n,k=0){
 g=new Map();gate=1;
 if(n===1||n===45)cover(n);
 else if(n===2||n===3||n>=10&&n<=14)event(n,k);
 else if(n>=4&&n<=9)echo(n,k);
 else if(n>=15&&n<=18)shifted(n);
 else if(n===19)histogram(k);
 else if(n>=20&&n<=24)windows(n,k);
 else if(n===25)splitter(n);
 else if(n===26)rank(k);
 else if(n>=27&&n<=30)heldCounts(n,k);
 else if(n===31)high(n,k);
 else if(n>=32&&n<=36)thresholds(n);
 else if(n>=37&&n<=44)audit(n,k);
 return g;
}
window.Lesson={holds:45,controls,votes,render};
})();

