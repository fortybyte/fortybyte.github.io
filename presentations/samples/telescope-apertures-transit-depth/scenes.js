'use strict';
window.compose=(()=>{
const {INK,TEAL,PINK,GOLD,SOFT,BG,RULE,RED,D,I,A,B,P,U,H,V,box,sum,total,qt,fmt,rate,ppt,ksign,xy,pair,mix,centre,begin,add,T,K,R,L,O,SQ,ballot,dial,stamp,outline,pin,tag,ab,scale,trace,bars,events}=Optics;
const [a,b,p,u,h,v]=['A','B','P','U','H','V'].map(k=>total(k));
const aligned=['A','B','P'], palette={A:PINK,B:TEAL,P:INK,U:GOLD};
const tex=(strings,...vars)=>String.raw`\displaystyle `+String.raw(strings,...vars);
function area(n){
 const left=143,end=1457,width=end-left,split=left+width*a.F/u.F,base=562,scale=40;
 const X=[left,split,end];
 for(let j=0;j<2;j++){
  const key=['A','B'][j],color=[PINK,TEAL][j],ap=[a,b][j],mid=(X[j]+X[j+1])/2;
  const ht=n===17?0:n===18?scale*ap.d:scale*u.d;
  R('pool'+key,X[j],base-ht,X[j+1]-X[j],ht,color,.45);
  L('level'+key,X[j],base-ht,X[j+1],base-ht,color,6);
  if(n===19) L('former'+key,X[j],base-scale*ap.d,X[j+1],base-scale*ap.d,color,3,'9 8');
  T('width'+key,mid,base+49,key+'   '+rate(ap.F),36,color,'middle');
  if(n===18)T('height'+key,mid,base-ht-53,ppt(ap.d),44,color,'middle',600);
 }
 L('wall',split,n===17?base-32:122,split,base+13,SOFT,2,'6 9');
 L('lvbase',left,base,end,base,SOFT,2);
 T('zerodepth',left-20,base,'0',32,SOFT,'end');
 if(n===17){
  T('widthtotal',800,283,rate(u.F),75,INK,'middle',600);
  L('join',left,368,end,368,SOFT,3);
  for(const z of [left,end])L('cap'+z,z,350,z,386,SOFT,3)
  R('massA',left,462,split-left,100,PINK,.55);R('massB',split,462,end-split,100,TEAL,.55)
 }else if(n===18){
  T('question',800,72,'Where will the pooled level fall?',52,INK,'middle',600);
  const m=(a.d+b.d)/2,at=base-scale*m;
  L('half',left,at,end,at,INK,3,'10 11');
  T('halfread',left+19,at-35,'Simple mean  '+ppt(m),36,SOFT);
  ballot('Pooled contrast relative to the simple mean',['Below','Equal','Above'])
 }else{
  L('half',left,base-scale*(a.d+b.d)/2,end,base-scale*(a.d+b.d)/2,SOFT,3,'10 11');
  T('pooled',left+30,base-scale*u.d+48,'U   '+ppt(u.d),49,INK,'start',600);
  T('halfread',left+19,base-scale*(a.d+b.d)/2-35,'Simple mean  '+ppt((a.d+b.d)/2),36,SOFT);
  const y=base-scale*u.d;L('fuse',left,y,end,y,GOLD,6)
 }
}
function eventPlot(n,list){
 const forecast=n===36,paired=n>=34,restored=n>=44,diff=n===45;
 const x0=156,x1=1450,y0=forecast?156:202,y1=forecast?489:630;
 const u=k=>x0+(k+13)/29*(x1-x0),v=d=>y0+(14-d)/17*(y1-y0);
 const shape=(k,val,kind)=>{
  const x=u(k),y=v(val),c=kind==='a'?PINK:TEAL;
  if(kind==='a')SQ('endA'+k,x,y,13,c);else O('endB'+k,x,y,8,c)
 };
 for(const val of [0,5,10]){
  const y=v(val);L('eRule'+val,x0-14,y,x1+13,y,val===0?'#858780':'#35403e',val===0?2.5:1.4);
  T('eVal'+val,x0-32,y,val,32,SOFT,'end')
 }
 T('eu',x0-30,y0-20,'ppt',33,SOFT,'end');
 for(const j of [-13,-7,-1,3,10,16])T('ek'+j,u(j),y1+37,ksign(j),30,j===10?GOLD:SOFT,'middle');
 T('eunit',x1+58,y1+37,'k',35,INK);
 for(const k of [0,1,2]){
  L('hatch'+k,u(k)-9,v(0)-8,u(k)+9,v(0)+8,SOFT,3);
  L('hatch2'+k,u(k)-9,v(0)+8,u(k)+9,v(0)-8,SOFT,3)
 }
 for(const e of list){
  if(paired)L('connecting'+e.k,u(e.k),v(diff?0:e.a),u(e.k),v(diff?e.g:e.b),restored&&e.k===10?GOLD:'#677d78',4);
  if(!diff)shape(e.k,e.a,'a');
  if(paired)shape(e.k,diff?e.g:e.b,'b');
 }
 if(!restored){
  R('held',u(10)-17,v(13),34,v(-2)-v(13),'none',0,GOLD,2);
  T('questionMark',u(10),v(5.5),'?',35,INK,'middle')
 }else if(!diff){
  O('charA',u(10),v(list.find(z=>z.k===10).a),15,'none',GOLD,3);
  O('charB',u(10),v(list.find(z=>z.k===10).b),15,'none',GOLD,3)
 }
 if(forecast){
  T('prompt',800,68,'At k = +10, which loses the larger fraction?',49,INK,'middle',600);
  ballot('Larger fractional decrease in the reserved event',['A','B'])
 }else if(diff){
  const yhi=Math.max(...list.map(z=>z.g)),ylo=Math.min(...list.map(z=>z.g));
  T('pairdelta',x0,102,'B − A',49,INK,'start',600);
  T('ext',x1,102,ppt(ylo)+'   to   '+ppt(yhi),43,TEAL,'end')
 }else if(paired){
  T('numb',x1,95,list.filter(z=>z.b>z.a).length+' / '+list.length+'   B > A',48,INK,'end',600)
 }else{
  T('heldtext',u(10),98,'Reserved',38,GOLD,'middle')
 }
 if(!diff){
  const y=forecast?579:95,x=forecast?524:x0;
  SQ('aSquare',x,y,17,PINK);T('alab',x+30,y,'A',38,PINK);
  if(paired){O('bDot',x+129,y,11,TEAL);T('blab',x+159,y,'B',38,TEAL)}
  if(forecast)T('numb',x+428,y,'26 / 26   B > A',35,INK,'middle')
 }
}
function comparison(entries,axis,maximum,x=480,y=250,w=795,gap=136,key='comp'){
 T(key+'qty',x,112,axis,43,INK);
 bars(entries,x,y,w,maximum,gap,key,false)
}
function compose(n,controlValue){
 const scene=begin('Detector rates and photometric contrasts');
 if(n<=2){
  scene.alt='An unmarked eleven by eleven TESS detector image of a bright patch. Averages of two time windows.';
  if(n===1){
   stamp(I,'base',116,85,102,{ticks:false,zoom:7});
   T('title1',928,347,'Aperture dilution',75,INK,'start',600);
   T('title2',928,438,'in TESS photometry',62,INK,'start',600)
  }else stamp(I,'base',436,73,66,{ticks:false});
 }else if(n<=4){
  const o=stamp(I);
  pin(o,60,n===3?GOLD:INK);
  scene.alt='Brightest detector cell at (5,5). Column numbers increase to the right and row numbers upward.';
  if(n===3){
   T('coord',853,200,'(5, 5)',52,GOLD);
   T('max',853,296,rate(I.base[60]),71,INK,'start',600);
   scale('base',864,546,568)
  }else{
   outline(o,P,GOLD,'p',5);
   T('pname',858,304,'P',78,GOLD,'start',600);
   T('pixels',858,415,P.length+' pixels',62,INK);
   T('baseline',858,524,rate(p.F),47,SOFT);
   scene.alt+=' An irregular, 24-pixel aperture P contains the bright cell.'
  }
 }else if(n<=11){
  const o=stamp(I,n>=10?'loss':'base',103,n===8?70:119,n===8?47:50);
  if(n<9)outline(o,P,GOLD,'p',5);
  if(n>=8&&n<=9) pin(o,60,n===9?PINK:INK);
  if(n<=7){
   tag(o,P,'P',GOLD);
   trace('P',n-5);
   scene.alt='Same aperture P at each observed time, in electrons per second. Time increases to the right from minus 165 to plus 165 minutes.'
  }else if(n===8){
   T('pdrop',795,185,'P lost '+rate(p.L),42,SOFT);
   T('question',795,326,'What happened',63,INK,'start',600);
   T('question2',795,405,'at (5, 5)?',63,INK,'start',600);
   ballot('Center pixel relative to its own baseline',['Dimmer','Same','Brighter']);
   scene.alt='The whole aperture fell by 62.09 electrons per second. Center pixel ringed for prediction.'
  }else if(n===9||n===11){
   if(n===11)pin(o,50,GOLD);
   const j=n===9?60:50;
   T('one',112,70,n===9?'(5, 5)':'(6, 4)',39,n===9?PINK:GOLD,'start',600);
   trace(n===9?'centre':'flank',2);
   scene.alt=(n===9?'Brightest pixel (5,5)':'Pixel (6,4)')+' with a signed decrease of '+rate(I.loss[j])+'. The means of the outer bands define the baseline. The central window lies within 18 minutes of zero.';
  }else{
   scale('loss',824,400,614);scene.alt='All 121 signed decreases. Brighter teal marks larger decreases. Pink corresponds to gains. The plate has not rotated.'
  }
 }else if(n<=13){
  const o=stamp(I,'loss',100,106,55);ab(o);
  if(n===12)scale('loss',862,387,555);
  else{
   T('dec',817,207,'Decrease (e⁻/s)',42,INK);
   bars([['A',a.L,fmt(a.L),PINK],['B',b.L,fmt(b.L),TEAL]],892,347,463,45,156)
  }
  scene.alt='Six pixels in A, columns 3 to 5 and rows 6 to 7. Six in B, columns 5 to 7 and rows 3 to 4. Neither includes the bright center.'
 }else if(n===14||n===16){
  const entries=aligned.map(name=>{const s=total(name),z=n===14?s.L:s.d;return [name,z,n===14?rate(z):ppt(z),palette[name]]});
  comparison(entries,n===14?'Decrease':'Fractional decrease',n===14?70:10,296,273,934,155,'bar');
  scene.alt='A, B and the pipeline aperture P measured on the same '+(n===14?'electron rate':'parts per thousand')+' scale.'
 }else if(n===15){
  K('depth',800,190,tex`d=1{,}000\,\frac{\text{decrease}}{\text{baseline}}`,63);
  K('number',800,440,tex`d_P=1{,}000\,\frac{62.0945}{21{,}783.96}`,60);
  T('Pout',800,670,ppt(p.d),72,GOLD,'middle',600);
  scene.alt='Divide the decrease in electrons per second by the baseline in the same units, then multiply by one thousand to obtain parts per thousand.'
 }else if(n<=19){
  area(n);scene.alt='Side-by-side widths encode the two unequal baseline rates.'+(n===17?'':' Heights are decreases in parts per thousand.')
 }else if(n===20){
  K('area',800,234,tex`(F_A+F_B)d_U= \textcolor{#f0a8c6}{F_Ad_A}+\textcolor{#86d8ca}{F_Bd_B}`,61);
  K('average',800,536,tex`d_U=\frac{\textcolor{#f0a8c6}{F_Ad_A}+\textcolor{#86d8ca}{F_Bd_B}}{F_A+F_B}`,76);
  scene.alt='Disjoint apertures pool contrast using baseline rate as the weight.'
 }else if(n===21){
  K('limit',800,304,tex`d_U-\frac{d_A+d_B}{2}=\frac{(F_A-F_B)(d_A-d_B)}{2(F_A+F_B)}`,63);
  K('sign',800,561,tex`F_A>F_B\qquad d_A<d_B`,60);
  scene.alt='Difference from the simple mean, factored into a baseline difference and a contrast difference.'
 }else if(n===22){
  const r=controlValue??0,cells=[...B,...A.slice(0,r)],v=total(cells);
  const o=stamp(I,'loss',149,60,45);
  outline(o,B,TEAL,'rectB',5);tag(o,B,'B',TEAL,false);
  outline(o,A,PINK,'rectA',3,'7 7');tag(o,A,'A',PINK);
  if(r)outline(o,A.slice(0,r),PINK,'onA',6);
  if(r)pin(o,A[r-1],INK);
  T('added',783,117,'B + '+r+(r===1?' pixel':' pixels')+' from A',47,INK);
  T('numer',783,236,'Decrease',34,SOFT);T('N',1440,236,rate(v.L),41,INK,'end');
  T('denom',783,318,'Baseline',34,SOFT);T('D',1440,318,rate(v.F),41,INK,'end');
  L('h',782,383,1441,383,RULE,2);
  R('current',783,451,v.d*58,30,TEAL);
  L('start',783,434,783,494,INK,2);L('end',1363,434,1363,494,SOFT,2);
  T('contrast',783,551,ppt(v.d),55,TEAL,'start',600);
  T('edge',1363,539,'10 ppt',32,SOFT,'middle');
  dial('Pilot pixels added from A to B',0,6,1,r,['0','3','6'],r+' added cells. '+ppt(v.d));
  scene.alt='Measured first event. B is fixed. The selected portion of A is outlined, reading left to right from the lower row. Controls change the actual summed data.'
 }

 else if(n===23||n===24){
  const c=n===23?0:(controlValue??1000),s=1000,f=.04,dx=.309,x=176,y=259;
  T('ideal',x,96,'Model: one varying source',39,SOFT);
  T('variable',x,186,'Source  '+rate(s,0),38,TEAL);
  T('constant',1412,186,'Constant light  '+rate(c,0),38,PINK,'end');
  R('unseen',x,y,4000*dx,87,'none',0,RULE,2);
  R('source',x,y,(1-f)*s*dx,87,TEAL);
  R('constantbar',x+s*dx,y,c*dx,87,PINK);
  R('dark',x+(1-f)*s*dx,y,f*s*dx,87,BG,1,GOLD,2);
  const p0=x+(s-f*s/2)*dx;
  L('leader',p0,y+90,p0,395,GOLD,3);L('to',p0,395,p0+49,395,GOLD,3);
  T('loss',p0+66,395,'Loss  '+rate(s*f,0),40,GOLD);
  for(const j of [0,4000])T('xtick'+j,x+j*dx,y+52+87,fmt(j,0),31,SOFT,j?'end':'start');
  K('formula',555,536,tex`d=1{,}000\,\frac{f S}{S+C}`,53);
  T('response',1145,540,ppt(1000*s*f/(s+c),2),62,INK,'middle',600);
  if(n===24)dial('Constant rate added to the 1,000-electron-per-second source',0,3000,50,c,['0','1,500','3,000 e⁻/s'],rate(c,0)+' constant light. '+ppt(1000*s*f/(s+c),2));
  scene.alt='Illustrative model. S is captured rate, f the source fraction lost, C additional steady light. The missing strip stays fixed at forty electrons per second.'
 }else if(n===25){
  T('ideal',171,105,'Model: one varying source',39,SOFT);
  T('givenF',171,225,'Total  '+rate(2000,0),54,INK);
  T('givenL',1412,225,'Loss  '+rate(40,0),54,GOLD,'end');
  R('visible',171,301,1241*.98,72,SOFT,.57);R('deficit',171+1241*.98,301,1241*.02,72,GOLD);
  T('inverse',800,535,'Do those two rates determine the source’s own loss fraction?',48,INK,'middle',600);
  ballot('Is the source fraction uniquely determined?',['Yes','No']);
  scene.alt='The total baseline and missing light are known, but sources are not separated.'
 }else if(n===26){
  T('ideal',171,105,'Model: one varying source',39,SOFT);
  [1000,200].forEach((s,i)=>{
   const y=252+i*259,w=1241/2000,x=171;
   R('mix'+i,x,y,(s-40)*w,69,TEAL);
   R('loss'+i,x+(s-40)*w,y,40*w,69,GOLD);
   R('fill'+i,x+s*w,y,(2000-s)*w,69,PINK);
   T('variable'+i,x,y-51,'Source  '+rate(s,0),38,TEAL);
   T('fixed'+i,1412,y-51,'Constant  '+rate(2000-s,0),38,PINK,'end');
   T('fraction'+i,x,y+118,'40 / '+fmt(s,0)+' = '+fmt(4000/s,0)+'%',42,INK);
   T('total'+i,1412,y+118,'40 / 2,000 = 2%',42,SOFT,'end')
  });
  scene.alt='Two different variable-source losses, four percent and twenty percent, both give two percent in the full aperture.'
 }else if(n<=29){
  const o=stamp(I,'base',n===28?148:100,n===28?72:101,n===28?46:54);
  outline(o,P,GOLD,'p',5);outline(o,U,TEAL,'union',4,'11 6');
  if(n===29)for(const j of H){const [xx,yy]=xy(j);SQ('shared'+j,o.u(xx),o.v(yy),23,INK,BG,4)}
  const x=n===28?786:840;
  L('pkey',x,194,x+81,194,GOLD,5);
  L('ukey',x,304,x+81,304,TEAL,5,'11 6');
  T('pcount',x+108,194,'P   24 pixels',49,GOLD);
  T('ucount',x+108,304,'U   12 pixels',49,TEAL);
  if(n===27){
   K('union',1110,512,tex`U=A\cup B`,59)
  }else if(n===28){
   T('unique',x,440,'How many distinct pixels',48,INK,'start',600);
   T('unique2',x,501,'are in P or U?',48,INK,'start',600);
   ballot('Distinct cells in P or U or both',['24','28','36'])
  }else{
   T('intersection',x,427,'8 shared pixels',48,INK,'start',600);
   T('Fh',x,521,'Baseline  '+rate(h.F),37,SOFT);T('Dh',x,589,'Decrease  '+rate(h.L),37,SOFT);
   T('result',x,712,'28 distinct pixels',51,INK,'start',600)
  }
  scene.alt='The original aperture P is solid; the disjoint pair U is dashed.'+(n===29?' Eight cells carry square marks because they are in both.':'')
 }else if(n===30){
  K('identity',800,139,tex`\Delta_{P\cup U}=\Delta_P+\Delta_U-\Delta_{P\cap U}`,60);
  K('sub',800,311,tex`62.095+44.309-32.462\simeq73.94`,51);
  K('den',800,448,tex`21{,}783.96+10{,}946.27-9{,}109.82\simeq23{,}620.41`,44);
  T('result',800,650,ppt(v.d),73,GOLD,'middle',600);
  scene.alt='Distinct baseline 23,620.41 electrons per second. Signed loss 73.94 in the same units. Remove overlap from numerator and denominator.'
 }else if(n===31||n===32){
  K('clock',800,150,tex`t_k=1555.65962+0.77136036\,k\quad(\mathrm{BTJD})`,52);
  const u=k=>147+(k+14)*43.3;
  L('clockRule',u(-14),382,u(16),382,RULE,3);
  for(let k=-14;k<=16;k++){
   const miss=n===32&&k>=0&&k<=2;
   if(miss){
    L('m'+k,u(k)-9,373,u(k)+9,391,RED,4);
    L('m2'+k,u(k)-9,391,u(k)+9,373,RED,4)
   }else O('op'+k,u(k),382,k===-14?14:9,k===-14?PINK:n===31?SOFT:TEAL);
   if([-14,-7,0,3,10,16].includes(k)) T('cc'+k,u(k),442,ksign(k),31,k===-14?PINK:SOFT,'middle')
  }
  T('ck',1514,443,'k',36,INK);
  if(n===31)T('pilot',u(-14),311,'Pilot',38,PINK,'middle');
  else{
   T('count',132,558,'Before / middle / after',34,SOFT);T('minimum',132,626,'≥16 / ≥15 / ≥16',45,INK);
   T('at0',693,558,'k = 0',34,SOFT);T('went',693,626,'1 / 0 / 0',45,RED);
   T('rest',1127,558,'k = +1, +2',34,SOFT);T('went2',1127,626,'0 / 0 / 0',45,RED)
  }
  scene.alt='Published primary-event clock used at fixed integer orbit numbers. The first usable event was k minus fourteen.'+(n===32?' The marked three epochs do not meet the common window thresholds.':'')
 }else if([33,34,36,44,45].includes(n)){
  eventPlot(n,events(n>=44));scene.alt='Paired measurements by orbital index. A uses squares, B circles. Crosses mark three missed windows.'+(n<=36?' The outlined position is sealed.':' All 27 eligible later events included.')
 }else if(n===35||n===37){
  const data=events(false),o=stamp(I,'base',n===37?134:108,n===37?63:88,n===37?46:57,{focus:[60,50]});
  const x=n===37?785:853;
  [[60,PINK],[50,TEAL]].forEach(([j,c],i)=>{
   const [u,v]=xy(j),freq=data.filter(e=>e.peak[0]===u&&e.peak[1]===v).length;
   pin(o,j,c,'pk'+i);
   T('pos'+i,x,252+116*i,'('+u+', '+v+')',45,c);
   R('freq'+i,x+171,239+116*i,300*freq/data.length,26,c);
   T('n'+i,x+495,252+116*i,freq+' / '+data.length,37,INK)
  });
  T('peak',x,127,'Greatest loss in e⁻/s',43,INK);
  if(n===37){
   T('pkQ',x,514,'Which pixel leads at k = +10?',46,INK,'start',600);
   ballot('Largest signed decrease, in electrons per second',['(5, 5)','(6, 4)','Another'])
  }
  scene.alt='The pilot image locates the two empirical maxima. Across 26 comparison events, one peak was at (5,5), 25 at (6,4).'
 }else if(n===38||n===39){
  const o=stamp(D.frame,'base',122,n===39?61:91,n===39?45:56);ab(o);
  if(n===38){
   T('what',851,115,'Exposures',43,INK);T('pre',851,204,'Before',37,SOFT);T('mid',1093,204,'Middle',37,SOFT);T('post',1347,204,'After',37,SOFT);
   D.frame.n.forEach((z,i)=>T('cnt'+i,[851,1093,1347][i],309,z,77,i===2?GOLD:INK));
   K('W',1136,521,tex`F=\frac{\bar F_{\rm before}+\bar F_{\rm after}}{2}`,53);
   scene.alt='Reserved baseline image. Twenty pre-event, eighteen middle and nineteen post-event exposures. The two sides have equal weight.'
  }else{
   T('Q',747,72,'B’s loss in ppt to 3 decimals?',49,INK,'start',600);
   T('h1',920,192,'Baseline (e⁻/s)',32,SOFT,'middle');
   T('h2',1321,192,'Decrease (e⁻/s)',32,SOFT,'middle');
   [[A,'A',PINK,D.pair.A],[B,'B',TEAL,null],[U,'U',INK,D.pair.U]].forEach(([ids,key,col,d],i)=>{
    T('row'+key,707,267+94*i,key,44,col,'start',600);
    T('F'+key,1065,267+94*i,fmt(sum(D.frame.base,ids),4),39,col,'end');
    T('L'+key,1448,267+94*i,d===null?'?':fmt(d,4),39,col,'end')
   });
   K('rel',1094,566,tex`U=A\cup B`,41);
   ballot('B fractional loss in parts per thousand',['< 5 ppt','5–8 ppt','> 8 ppt']);
   scene.alt='Nonoverlapping A and B form U. Baselines and measured decreases in electrons per second. The decrease in B is missing. Calculate the fraction in parts per thousand to three decimals before choosing a range.'
  }
 }else if(n===40){
  K('difference',800,138,tex`\Delta_B=\Delta_U-\Delta_A`,70);
  K('numbers',800,331,tex`46.2131-3.0800=43.1331`,65);
  T('unitB',800,418,'e⁻/s',39,SOFT,'middle');
  K('divide',800,622,tex`d_B=1{,}000\,\frac{43.1331}{4{,}859.5870}`,62);
  scene.alt='Recover B’s signed loss by subtraction before dividing by the B baseline.'
 }else if(n===41||n===43){
  const names=n===41?['A','B']:['A','B','U','P'];
  const entries=names.map(key=>{const z=total(key,D.frame).d;return [key,z,ppt(z),key==='U'?INK:key==='P'?GOLD:palette[key]]});
  if(n===41)comparison(entries,'Direct sum at k = +10',10,312,325,899,200,'truth');
  else{
   const o=stamp(D.frame,'base',104,132,49);
   outline(o,P,GOLD,'p',4);outline(o,U,INK,'union',4,'10 6');
   bars(entries,827,222,414,10,130,'truth',true)
  }
  scene.alt='Direct sum on the identical exposures, not an independent observation. '+entries.map(e=>e[0]+' '+e[2]).join(', ')+'.'
 }else if(n===42||n===50){
  const post=n===50,data=post?D.stack.odd:D.frame;
  const o=stamp(data,'loss',96,111,54);
  if(!post){
   outline(o,A,PINK,'rectA',5,'11 7');tag(o,A,'A',PINK);
   outline(o,B,TEAL,'rectB',5);tag(o,B,'B',TEAL,false);
   SQ('squareRim',o.u(5),o.v(5),33,'none',BG,9);
   SQ('squareCenter',o.u(5),o.v(5),33,'none',INK,5);
   pin(o,50,GOLD,'pk1');
   SQ('keySquare',736,267,22,'none',INK,4);
   O('keyCircle',736,392,12,'none',GOLD,4)
  }else{pin(o,60,PINK,'pk0');pin(o,50,TEAL,'pk1')}
  const x=839;
  T('scope',x,105,post?'k = +7, post hoc':'k = +10',40,SOFT);
  bars([[60,data.loss[60],rate(data.loss[60]),post?PINK:INK,'(5, 5)'],[50,data.loss[50],rate(data.loss[50]),post?TEAL:GOLD,'(6, 4)']],936,267,323,22,125,'rank',false);
  if(post){
   const g=events(true).find(e=>e.k===7).g;
   T('pair',x,556,'B − A    '+ppt(g),45,INK,'start',600);
   T('once',x,656,'(5, 5) led once in 27 events.',39,INK)
  }else scale('loss',854,598,560);
  scene.alt='Signed decreases at (5,5) and (6,4), on a common scale. '+(post?'The exception was selected after looking at the full set.':'At +10 the square at (5,5) lies in neither mask. The circle at (6,4) lies inside solid B. A is dashed.')
 }

 else if(n===46){
  const list=events(true).sort((a,b)=>a.g-b.g),vals=list.map(z=>z.g);
  const u=j=>190+j*46.8,y=v=>638-(v-6)*67;
  T('pairdelta',150,80,'B − A',46,INK,'start',600);
  T('unit',101,153,'ppt',31,SOFT);
  for(const v of [6,8,10,12]){
   T('eVal'+v,142,y(v),v,32,SOFT,'end');L('eRule'+v,170,y(v),1440,y(v),RULE,2)
  }
  for(let j=0;j<list.length;j++){
   const e=list[j];
   L('connecting'+e.k,u(j),y(6),u(j),y(e.g),'#3c514d',3);
   O('endB'+e.k,u(j),y(e.g),j===13?13:8,j===13?GOLD:TEAL)
  }
  for(const [q,label] of [[.25,'Q1'],[.5,'Median'],[.75,'Q3']]){
   const j=26*q,v=qt(vals,q),col=j===13?GOLD:INK,top=q===.75?546:q===.5?193:278;
   L('quart'+q,u(j),y(v)+(q===.75?12:-12),u(j),top+(q===.75?-36:36),col,3);
   R('qbg'+q,u(j)-92,top-27,184,54,BG,.98,'none',0,5);T('q'+q,u(j),top,label+'    '+fmt(v,3),38,col,'middle',q===.5?600:400)
  }
  T('order',800,723,'27 paired differences, ordered',36,SOFT,'middle');
  scene.alt='Ordered event differences with median 9.815 parts per thousand. The quartiles mark empirical spread, not a confidence interval.'
 }else if(n===47||n===48||n===49){
  const m=D.stack.checks,g=qt(events(true).map(e=>e.g)),aa=qt(events(true).map(e=>e.a));
  const entries=n===47?[['early',m.minus,ppt(m.minus),TEAL,'−6 min'],['now',g,ppt(g),INK,'0 min'],['late',m.plus,ppt(m.plus),TEAL,'+6 min']]:n===48?
    [['early',m.early,ppt(m.early),TEAL,'Before gap (13)'],['late',m.late,ppt(m.late),TEAL,'After gap (14)'],['quiet',m.motion,ppt(m.motion),PINK,'Less motion (14)']]:
    [['a',aa,ppt(aa),PINK,'Contrast'],['drift',m.asym,ppt(m.asym),INK,'Shoulder mismatch']];
  comparison(entries,n===49?'Medians in A':'Median paired difference, B − A',n===49?1:11,535,260,681,n===49?190:145,'check');
  if(n===48)T('cutoff',533,704,'Median movement ≈ '+fmt(m.shift,7)+' pixels',35,SOFT);
  if(n===49)K('drift',810,665,tex`1{,}000\,\frac{|\bar F_{\rm after}-\bar F_{\rm before}|}{F}`,50);
  scene.alt=n===47?'Recompute with the clock moved by six minutes in either direction. All 27 events are retained.':n===48?'Overlapping subsets of one sector. Lower movement uses a cutoff at the median displacement between the shoulder and middle pointing corrections.':'Compare the median A contrast with the median absolute shoulder mismatch. This is not a measured uncertainty interval.'
 }else if(n===51||n===52){
  const med=D.stack.med,count=n===51?5:(controlValue??5),tr=centre(med.loss,count),base=centre(med.base,5);
  const o=stamp(med,'loss',n===51?103:150,n===51?119:58,n===51?78:67,{zoom:7});
  const edge=(11-count)/2;
  outline(o,box(edge,edge,count,count),INK,'cutoff',3,'8 6');
  const x1=o.u(base[0]),y1=o.v(base[1]),x2=o.u(tr[0]),y2=o.v(tr[1]);
  if(n===51){
   SQ('basecenter',x1,y1,21,BG,PINK,5);
   L('toward',x1,y1,x2,y2,INK,4,'6 8');
   T('centroid',712,158,'Positive-weight centers',47,INK,'start',600);
   SQ('offset',732,296,22,BG,PINK,5);T('baseline',770,296,'Baseline',38,PINK);
   T('bx',1435,296,pair(base),46,INK,'end');
   O('mark',732,414,13,BG,TEAL,5);T('l1',770,414,'Decrease',38,TEAL);
   T('pos',1435,414,pair(tr),46,INK,'end');
   K('center',1050,615,tex`\bar x=\frac{\sum x_i\,w_i}{\sum w_i},\qquad w_i=\max(0,L_i)`,45)
  }else{
   T('small',759,150,'Positive loss center',46,SOFT);
   T('pos',759,295,pair(tr),77,INK,'start',600);
   T('extent',759,439,count+' × '+count+' pixels',44,TEAL);
   dial('Width of the square used for positive loss weights',3,7,2,count,['3 × 3','5 × 5','7 × 7'],count+' by '+count+' pixels. Center '+pair(tr))
  }
  O('losscenter',x2,y2,11,BG,TEAL,5,5);
  scene.alt='Central seven-by-seven crop of the per-pixel median signed decrease over 27 repeats. Dashed contour encloses the selected cells. Positive weights affect only this location proxy.'
 }else if(n===53||n===54){
  const after=n===54,med=D.stack.med,o=stamp(med,'loss',126,after?125:63,after?114:99,{zoom:5});
  const [s,t]=D.stack.sky,tr=centre(med.loss,5);
  const x1=o.u(s[0]),y1=o.v(s[1]),x2=o.u(t[0]),y2=o.v(t[1]);
  L('sep',x1,y1,x2,y2,BG,5);
  L('sep1',x1,y1,x2,y2,INK,3,'8 8');
  O('losscenter',o.u(tr[0]),o.v(tr[1]),9,BG,TEAL,4,5);
  for(const [i,[dx,dy]] of D.stack.sky.entries()){
   const xx=o.u(dx),yy=o.v(dy),c=i===0?INK:PINK;
   O('posbg'+i,xx,yy,13,BG,c,4);
   L('marka'+i,xx-7,yy,xx+7,yy,c,3,'',5);L('markb'+i,xx,yy-7,xx,yy+7,c,3,'',5)
  }
  const x=777;
  T('bright',x,after?178:126,'TIC 29914747',42,INK);
  T('p1',1452,after?178:126,pair(s),38,INK,'end');
  T('faint',x,after?267:215,'TIC 29914740',42,PINK);
  T('p2',1452,after?267:215,pair(t),38,PINK,'end');
  if(!after){
   T('which',x,309,'Loss center',39,TEAL);
   T('p3',1452,309,pair(tr),38,TEAL,'end');
   T('distance',x,396,'Separation  26″',34,SOFT);
   T('where',x,521,'Does the position alone',51,INK,'start',600);
   T('where2',x,585,'identify the source?',51,INK,'start',600);
   ballot('Is this position by itself sufficient to identify the source?',['Yes','No'])
  }else{
   T('Gaia',x,435,'Resolved Gaia photometry',41,SOFT);
   T('match',x,540,'TIC 29914740',66,PINK,'start',600);
   T('which',x,629,'Eclipsing binary',50,INK);
   O('resolved',x2,y2,37,'none',GOLD,4,4)
  }
  scene.alt='Five by five crop. Crosses mark the two projected catalog positions.'+(after?' The published Gaia identification singles out the eclipsing binary TIC 29914740.':' Teal ring marks the five-by-five loss center.')
 }else if(n===55){
  const o=stamp(I,'base',873,114,60,{ticks:false});
  const t=D.stack.sky[1];
  O('resolved',o.u(t[0]),o.v(t[1]),25,'none',GOLD,4);
  T('share',84,222,'Binary’s share of the light',49,INK,'start',600);
  T('where',84,305,'Sector 9 joint fit',37,SOFT);
  const x=85,w=669;
  R('whole',x,398,w,54,SOFT,.43);
  R('part',x,398,w*.0103,54,GOLD);
  L('partline',x+w*.00515,459,x+w*.00515,546,GOLD,3);
  L('partref',x+w*.00515,546,x+57,546,GOLD,3);
  T('fitted',x+79,545,'(1.030 ± 0.010)%',60,INK,'start',600);
  scene.alt='Published joint-model share of light in Sector 9, 1.030 percent with 0.010 percentage-point uncertainty. Not the eclipse depth or the contrast from our masks.'
 }
 return scene
}
return compose;
})();
