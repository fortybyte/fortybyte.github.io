
'use strict';
const INK='#f2f0e9',TEAL='#86d8ca',PINK='#f0a2bf',GOLD='#ffd54a',MUTE='#bdbbb5',LINE='#494946',FLOOR='#111111',RED='#ff8978';
const PAIR=[5,6],color=n=>(n===5||n===7)?TEAL:PINK;
const pad=n=>String(n).padStart(2,'0'),fmt=(x,d=2)=>Number(x).toFixed(d).replace('-','−');
const sign=(x,p=2)=>(x>0?'+':'')+fmt(x,p), endpoints=(row)=>[row[3],row[4]];
const point=(p,q,u)=>p+(q-p)*u;
const at=(n,k)=>archive.main[n][k], delta=(k,m=0)=>at(5,k)[m]-at(6,k)[m];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const over=(a,b,func)=>Array.from({length:b-a+1},(_,k)=>func(a+k));
function compose(n,v){
 const view={map:new Map(),math:null};
 const draw=(id,type,data,attr,txt='',delay=0)=>view.map.set(id,{id,type,data,attr,txt,delay});
 function txt(id,x,y,s,size=38,c=INK,anchor='middle',weight=400,delay=0){
  draw(id,'text',[x,y,size],{fill:c,'text-anchor':anchor,'font-weight':weight},s,delay)
 }
 function path(id,points,c=INK,width=3,alpha=1,dash='',fill='none',delay=0){
  draw(id,'path',[width,alpha,...points.flat()],{stroke:c,fill,'stroke-linecap':'round','stroke-linejoin':'round','stroke-dasharray':dash},'',delay)
 }
 function line(id,x1,y1,x2,y2,c=INK,w=3,alpha=1,dash='',delay=0){path(id,[[x1,y1],[x2,y2]],c,w,alpha,dash,'none',delay)}
 function dot(id,x,y,r,c=INK,fill=c,w=2,alpha=1,delay=0){draw(id,'circle',[x,y,r,w,alpha],{fill,stroke:c},'',delay)}
 function rect(id,x,y,w,h,c=INK,alpha=1,delay=0){draw(id,'rect',[x,y,w,h,alpha],{fill:c},'',delay)}
 function gem(id,x,y,r,k,open=false,delay=0){
  const c=color(k);
  if(k===5||k===7)dot(id,x,y,r,c,open?FLOOR:c,3,1,delay);
  else path(id,[[x,y-r*1.16],[x+r*1.16,y],[x,y+r*1.16],[x-r*1.16,y],[x,y-r*1.16]],c,3,1,'',open?FLOOR:c,delay)
 }
 function belt(id,x1,x2,y,c,dy=12,w=3,delay=.2){
  path(id,[[x1,y+dy],[x1,y],[x2,y],[x2,y+dy]],c,w,1,'','none',delay)
 }
 function tagged(id,x,y,k,size=39,name=''){
  gem('tag-symbol-'+id,x,y-13,10,k);
  txt('tag-name-'+id,x+23,y,name||pad(k),size,color(k),'start',600)
 }
 function keypair(x=855,y=96,pair=PAIR){
  tagged('one',x,y,pair[0]);tagged('two',x+150,y,pair[1]);
 }
 function math(source,y,size=54){view.math={source,y,size}}
 function ask(y=100,size=52){
  txt('predict',640,y,cases[n][0],size,INK,'middle',600)
 }
 function pin(t,x,y,anchor='middle',c=MUTE,d=3,delay=.05){
  txt('time'+t+'-'+x,x,y,fmt(t,d)+' s',32,c,anchor,400,delay)
 }
 function labelLevel(k,x=640,y=98){txt('level',x,y,fmt((370-k)/100)+' V',54,INK,'middle',600)}
 function casePair(k,which=PAIR){
  if(k==='touch')return archive.hinge.map(([l,h,t])=>[t,0,0,l,h]);
  if(k==='early')return which.map(a=>archive.near31[a][2]);
  return which.map(a=>at(a,k));
 }
 function clock(){
  const cx=932,cy=342, base=2650;
  const xy=(r,t)=>{const a=t/base*2*Math.PI-Math.PI/2;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]};
  const circle=(key,r,c,w)=>path(key,over(0,120,j=>xy(r,base*j/120)),c,w);
  circle('dial-edge-1',262,'#40544f',2.1);circle('dial-edge-2',252,'#293630',1.5);
  circle('dial-hub',32,'#303c39',2);
  for(let j=0;j<48;j++){
   const t=j*base/48;
   line('dial-index-'+j,...xy(j%4===0?234:241,t),...xy(247,t),j%4===0?'#596360':'#323b39',j%4===0?2.3:1.1);
  }
  PAIR.forEach((cell,j)=>{
   const r=j?139:191,[lo,hi]=endpoints(at(cell,0)),c=color(cell);
   const p=t=>xy(r,t);
   circle('dial-path-'+cell,r,'#374440',2.25);
   path('trail0-'+cell,over(0,64,k=>p(lo*k/64)),c,3,.32);
   path('span0-'+cell,over(0,20,k=>p(point(lo,hi,k/20))),c,10);
   dot('A'+cell,...p(lo),10,c,FLOOR,4);
   dot('Z'+cell,...p(hi),10,c,c,4);
  });
  txt('lead1',86,277,'Battery voltage',76,INK,'start',600);
  txt('lead2',86,364,'and crossing times',62,INK,'start',600)
 }
 function interval(k,opts={}){
  const rows=casePair(k),[x0,x1]=[222,1106],lo=Math.min(...rows.map(a=>a[3])),hi=Math.max(...rows.map(a=>a[4]));
  const X=t=>x0+(x1-x0)*(t-lo)/(hi-lo), ys=opts.ys||[230,412];
  PAIR.forEach((a,i)=>{
   let [t,q,e,l,h]=rows[i],y=ys[i],c=color(a),start=X(l),end=X(h);
   const name=n===2?'B00'+pad(a):pad(a);
   if(n===2)txt('tag-name-'+a,52,y+13,name,35,c,'start',600);
   else tagged(a,63,y+13,a,40);
   path('trail0-'+a,over(0,64,j=>[point(x0,start,j/64),y]),c,3,.32);
   line('out'+a,end,y,x1+49,y,LINE,2.5,1,'3 10');
   path('span0-'+a,over(0,20,j=>[point(start,end,j/20),y]),c,10);
   dot('A'+a,start,y,12,c,FLOOR,4);
   dot('Z'+a,end,y,12,c,c,4);
   let d=opts.prec??3;
   if(!opts.noTimes){
    txt('left'+a,start,y+55,fmt(l,d)+' s',32,c,'middle',400);
    txt('right'+a,end,y+55,fmt(h,d)+' s',32,c,'middle',400)
   }
   if(opts.defs&&i===0){
    txt('above',start,y-44,'Above',32,MUTE);
    txt('below',end,y-44,'At or below',32,MUTE)
   }
   if(opts.est){
    const x=X(t);gem('model'+a,x,y,10,a,true,.25);
    line('model-stem'+a,x,y-36,x,y-13,GOLD,3,1,'',.26);
    txt('est'+a,x,y-53,'≈ '+fmt(t,2)+' s',36,GOLD,'middle',600,.38)
   }
  });
  if(opts.gap){
   const ahead=rows[0][3]>rows[1][4]?0:1;
   const a=rows[1-ahead][4],b=rows[ahead][3];
   line('a-hair',X(a),ys[1-ahead]+(1-ahead===0?70:-17),X(a),324,GOLD,2.5,.85,'5 6',.05);
   line('b-hair',X(b),ys[ahead]+(ahead===0?70:-17),X(b),324,GOLD,2.5,.85,'5 6',.05);
   belt('lead',X(a),X(b),324,GOLD,0,5,.22);
   for(let j of [a,b])dot('end'+j,X(j),324,5,GOLD,GOLD,1,1,.35);
   txt('lim',640,571,pad(5+ahead)+' crosses more than '+fmt(b-a,3)+' s later.',47,INK,'middle',600,.52)
  }
  if(opts.touch){
   const x=X(rows[0][4]);
   line('hinge',x,ys[0]+71,x,ys[1]-17,GOLD,3,1,'4 8',.08);
   line('hinge1',x-15,ys[0]-22,x+15,ys[0]-22,GOLD,4,1,'',.18);
   dot('hinge2',x,ys[1],23,GOLD,'none',2.7,1,.18);
   math('T_{05} \\leq 3025.734\\,\\mathrm{s} \\color{#ffd54a}{\\,<\\,}T_{06}',578,53);
  }
  return {rows,ys,X}
 }
 function gapfield(k,who=0){
  const X=i=>1128-973*i/40, Y=y=>408-y*1.65;
  const G=i=>delta(i,who)*(who===2?1000:1);
  const factor=who===2?.8:1.65;
  const y=s=>409-s*factor;
  const title=who===2?'05 − 06 in mWh':'Linear estimates: 05 − 06 in seconds';
  txt('gap-name',147,90,title,35,INK,'start',600);
  txt('gap-sign',1120,90,sign(G(k),2)+(who===2?' mWh':' s'),48,G(k)>0?TEAL:PINK,'end',600);
  for(let t of (who===2?[200,100,0,-50]:[100,50,0,-50])){
    line('grid'+t,X(0),y(t),X(40),y(t),t?LINE:MUTE,t?1.55:2.7);
    txt('label'+t,128,y(t)+9,String(t).replace('-','−'),29,MUTE,'end')
  }
  for(let j of [0,10,20,30,40])txt('tickV'+j,X(j),549,fmt((370-j)/100)+' V',29,MUTE);
  if(!who)over(0,40,j=>{
   let A=at(5,j),B=at(6,j);
   line('certainty'+j,X(j),y(A[3]-B[4]),X(j),y(A[4]-B[3]),INK,5,.24)
  });
  path('grid-curve',over(0,40,j=>[X(j),y(G(j))]),INK,2.75,.9);
  over(0,40,j=>gem('trend'+j,X(j),y(G(j)),3,G(j)>0?5:6));
  line('probe',X(k),141,X(k),506,GOLD,2.5,.8,'4 7');
  dot('chosen',X(k),y(G(k)),10,GOLD,FLOOR,4);
 }
 function normalDrop(v,opts={}){
  const a=(v-60)/20,r=archive.bend['336'][v],ys=[5,6].map(j=>archive.fractions[j][0]);
  const X=u=>141+543*u,Y=z=>497-z*340;
  const F=(u,b)=>b>=0?Math.pow(u,1+b):1-Math.pow(1-u,1-b);
  if(!opts.ask){
   txt('what',140,91,a===0?'Linear interpolation':'Curved model',45,INK,'start',600);
   txt('where',1104,91,'3.36 V',45,INK,'end',600)
  }else ask(87,48);
  for(let j=0;j<2;j++){
   line('grid-y'+j,X(0),Y(j),X(1),Y(j),LINE,2);
   line('grid-x'+j,X(j),Y(0),X(j),Y(1),LINE,2);
   txt('frac'+j,X(j),Y(0)+43,j?'100%':'0%',26,MUTE)
  }
  txt('timeword',418,542,'Time through gap',28,MUTE);
  txt('dropword',146,135,'Voltage drop',28,MUTE,'start');
  for(let j of [1,0]){
   const f=ys[j],who=5+j,c=color(who),b=j?-a:a,x=X(r[j][2]);
   line('desired'+j,X(0),Y(f),X(1),Y(f),c,2.2,.8,'6 6');
   txt('desired-f'+j,124,Y(f)+8,fmt(100*f,1)+'%',27,c,'end',600);
   path('bend'+j,over(0,70,k=>[X(k/70),Y(F(k/70,b))]),a===0?INK:c,j?5:4,1,j&&a?'10 7':'');
   if(!opts.ask||opts.guides){
    line('rise'+j,x,Y(0),x,Y(f),c,2.5,.92,'3 7');
    gem('cross'+j,x,Y(f),9,who,false,.25)
   }
   const L=775,y=222+168*j;
   tagged('c'+j,L,y,who,36);
   if(n===34){
    const base=[5860.033645990525,5833.523894318538][j];
    if(j===0){txt('pstart',936,162,'Prior (mWh)',27,MUTE);txt('ptail',1130,162,'Gap (mWh)',27,MUTE)}
    txt('initial'+j,936,y,fmt(base,2),36,c,'middle',600);
    txt('growth'+j,1130,y,'+'+fmt(1000*r[j][1]-base,2),36,c,'middle',600)
   }else if(opts.ask||opts.formula)txt('shape'+j,L+112,y,opts.shapes?.[j]||'linear',35,c,'start',600);
   if(opts.times)txt('newT'+j,L,y+63,fmt(r[j][0],3)+' s',40,c,'start',600,.15);
   if(opts.energy)txt('newW'+j,L,y+63,fmt(r[j][1],5)+' Wh',40,c,'start',600,.15);
   if(opts.both){
    txt('newT'+j,L+102,y,fmt(r[j][0],3)+' s',34,c,'start',600);
    txt('newW'+j,L+102,y+57,fmt(r[j][1],5)+' Wh',34,c,'start',600)
   }
   if(opts.fractions)txt('portion'+j,L+124,y,fmt(100*f,2)+'%',43,c,'start',600);
  }
  for(let j of [0,1])dot('sample'+j,X(j),Y(j),9,INK,FLOOR,4);
 }
 function ranks(k,mode=0){
  let P=PAIR.map(a=>at(a,k));
  if(n===43)P=PAIR.map(a=>archive.near31[a][2]);
  if(n!==43)txt('level',640,82,'Linear interpolation at '+fmt((370-k)/100)+' V',46,INK,'middle',600);
  else txt('level',640,82,'Linear estimates at 3.42 V',47,INK,'middle',600);
  keypair(472,148);
  let data=[['Time','s',0,2],['Charge','Ah',1,5],['Energy','Wh',2,5]];
  if(mode===1)data=data.slice(0,2);
  data.forEach(([name,unit,j,places],row)=>{
   const y=239+row*124;
   txt('unit'+j,107,y,name,38,INK,'start',600);
   const A=P[0][j],B=P[1][j],a=A>B?5:6;
   const distance=(A-B)/(A+B)*2;
   
   txt('leftval'+j,510,y,fmt(A,places)+' '+unit,34,TEAL,'end');
   txt('rightval'+j,730,y,fmt(B,places)+' '+unit,34,PINK,'start');
   line('rline'+j,562,y-13,684,y-13,LINE,6);
   for(let k of [-1,0,1])line('hash'+j+'-'+k,623+61*k,y-21,623+61*k,y-5,LINE,2);
   const x=623-clamp(distance*61/.07,-61,61);
   gem('win'+j,x,y-13,9,a,false,.1*row);
   txt('signed'+j,1180,y,sign((A-B)*(j?1000:1),j?2:2)+' '+['s','mAh','mWh'][j],36,color(a),'end',600,.19+.1*row)
  });
  txt('col-05',510,165,'05',33,TEAL,'end',600);
  txt('col-06',730,165,'06',33,PINK,'start',600);
  txt('col-delta',1180,165,'05 − 06',31,MUTE,'end');
  view.map.delete('tag-symbol-one');view.map.delete('tag-symbol-two');view.map.delete('tag-name-one');view.map.delete('tag-name-two')
 }

 function strip(which,index=12,who=5){
  const vals=archive[which][who],h=at(who,34)[0]/12;
  const isQ=which==='rates',fac=isQ?1000:1e3;
  const amounts=over(1,12,j=>(vals[j]-vals[j-1])*fac);
  const X=i=>132+81*i,Y=y=>456-(isQ?1.82:.468)*y;
  for(let i=0;i<12;i++){
   const val=amounts[i],y=Y(val);
   rect('bar'+i,X(i)+2,y,77,456-y,color(who),i<index?.76:.15,i/50);
   line('lip'+i,X(i)+2,y,X(i)+79,y,color(who),2.8,i<index?.98:.36,i/50);
  }
  line('baseline',X(0),456,X(12),456,MUTE,1.8);
  for(let i of [0,6,12])txt('t'+i,X(i),506,fmt(i*h,1)+' s',31,MUTE);
  tagged('bar',135,93,who,40);
  txt('area-name',244,93,isQ?'Charge':'Energy',40,INK,'start',600);
  if(index>1)txt('area',1120,93,isQ?fmt(vals[index],5)+' Ah':fmt(vals[index],5)+' Wh',50,color(who),'end',600);
  if(index===1){
   const x=X(index-.5);
   line('first',x,Y(amounts[index-1])+3,x,Y(amounts[index-1])-31,GOLD,2.5);
   txt('inc',x-33,Y(amounts[index-1])-47,fmt(amounts[index-1],3)+(isQ?' mAh':' mWh'),32,GOLD,'start',600);
  } else if(index===12){
   txt('qBin1',X(.5),Y(amounts[0])-25,fmt(amounts[0],2)+(isQ?' mAh':' mWh'),30,INK,'middle',600);
   txt('qBin12',X(11.5),Y(amounts[11])-25,fmt(amounts[11],2)+(isQ?' mAh':' mWh'),30,INK,'middle',600)
  }
 }
 function advantage(last=12,tail=false){
  const D=i=>(archive.common[5][i]-archive.common[6][i])*1000;
  const stop=at(5,34)[0],ext=at(6,34)[0]-stop;
  const X=i=>142+i*78,Y=g=>487-10.5*g;
  txt('name',143,97,'05 − 06 in mWh',46,INK,'start',600);
  txt('advance',1090,97,sign(D(tail?13:last),3)+' mWh',50,TEAL,'end',600);
  line('ground',X(0),Y(0),X(12)+14,Y(0),MUTE,2);
  for(let tick of [0,10,20,30]){
   line('horiz'+tick,X(0),Y(tick),X(12)+14,Y(tick),LINE,1.5);
   txt('delta'+tick,120,Y(tick)+10,tick.toString(),29,MUTE,'end');
  }
  for(let i of [0,6,12])txt('same'+i,X(i),537,fmt(stop*i/12,1)+' s',31,MUTE);
  for(let j=0;j<12;j++){
   const x=X(j),y=Y(D(j));
   line('running'+j,x,y,X(j+1),Y(D(j+1)),TEAL,4,j<last?1:.15,j/23);
   dot('cumu'+j,x,y,6,TEAL,TEAL,2,j<=last?1:.19,j/23);
  }
  dot('cumu12',X(12),Y(D(12)),8,TEAL,TEAL,2,last===12?1:.25,.49);
  if(tail){
   line('fall',X(12),Y(D(12)),X(12),Y(D(13)),PINK,6,1,'',.3);
   dot('after',X(12),Y(D(13)),10,GOLD,FLOOR,4,1,.45);
   txt('expense',X(12)-28,Y(D(13))+46,'−'+fmt(D(12)-D(13),3)+' mWh',36,PINK,'end',600,.5)
  }
 }
 function terminal(){
  const m=archive.common,lead=(m[5][12]-m[6][12])*1000,extra=(m[6][13]-m[6][12])*1000;
  const time=at(6,34)[0]-at(5,34)[0],rate=extra*3.6/time;
  const w=30.2,x=230,y1=218,y2=382;
  if(n===25)ask(88,49);
  else txt('recordTime',640,88,fmt(time,3)+' s',52,INK,'middle',600);
  for(let [j,name,val,c,y] of [[5,'05',lead,TEAL,y1],[6,'06',extra,PINK,y2]]){
   tagged('spend'+j,83,y+13,j);
   line('fund-bg'+j,x,y,x+lead*w,y,LINE,3,1,'4 12');
   if(j===5||n===26){
    rect('fund'+j,x,y-13,val*w,26,c,.78,j===5?0:.12);
    gem('cap'+j,x+val*w,y,9,j);
    txt('money'+j,x,y-41,fmt(val,3)+' mWh',40,c,'start',600,j===5?0:.18)
   }else {
    txt('payoff',x,y-40,fmt(rate,3)+' W for '+fmt(time,3)+' s',40,c,'start',600);
    txt('unknown',x+lead*w/2,y+14,'?',55,INK,'middle',600);
   }
  }
  if(n===26){
   const lo=x+extra*w,hi=x+lead*w;
   line('limit',hi,y1+22,hi,y2+56,GOLD,2,.9,'5 8',.28);
   belt('net',lo,hi,y2+63,GOLD,-16,3,.3);
   txt('win',point(lo,hi,.5),y2+132,'+'+fmt(lead-extra,3)+' mWh',48,GOLD,'middle',600,.44);
  }else if(n===24){
    math('P_{\\rm tie} = \\frac{26.551\\,\\mathrm{mWh}}{5.192\\,\\mathrm{s}}',541,43)
  }else{
   txt('unit',640,490,'1 Wh = 3,600 J',36,MUTE)
  }
 }
 function distribution(focus){
  const names=['05, 06','05, 07','05, 18','06, 07','06, 18','07, 18'];
  const X=i=>263+28.35*i,Y=j=>169+68*j;
  txt('numbers',X(14.5),66,'Discharge number',34,MUTE);
  for(let j of [0,4,9,14,19,24,29])txt('col'+j,X(j),115,String(j+1),29,MUTE);
  names.forEach((name,j)=>{
   txt('pair'+j,180,Y(j)+11,name,34,INK,'end',600);
   let count=0;
   for(let i=0;i<30;i++){
    const selected=j===0&&i===28,on=archive.scan[i][j],c=selected?GOLD:on&&!focus?TEAL:'#6f6f6b';
    count+=on;
    dot('case'+j+'-'+i,X(i),Y(j),selected?9:on&&!focus?8:4,c,c,2,1,(j*30+i)/520);
    if(selected)dot('ring',X(i),Y(j),19,GOLD,'none',2.5);
   }
   if(!focus)txt('count'+j,1182,Y(j)+11,String(count),32,TEAL,'middle',600,.38)
  });
  if(focus)txt('pick',640,602,'29 was chosen after the search.',41,INK,'middle',600,.42);
  else txt('pick',640,602,'35 of 180 estimated orders reversed.',41,INK,'middle',600,.42)
 }
 function dual(a,b,r,vote=false){
  const A=archive.checks[a+'_'+r],B=archive.checks[b+'_'+r];
  const g=A.map((v,i)=>[v[0]-B[i][0],v[3]-B[i][4],v[4]-B[i][3]]);
  const top=Math.ceil(Math.max(...g.flat().map(Math.abs))/50)*50;
  const X=t=>640+405*t/top;
  const x0=X(0);
  txt('difference',640,90,'Linear estimates: '+pad(a)+' − '+pad(b),45,INK,'middle',600);
  for(let j=0;j<2;j++){
   const y=237+j*188,[val,l,h]=g[j],who=val>0?a:b,c=color(who);
   line('wide'+j,X(-top),y,X(top),y,LINE,2.6);
   line('gLine'+j,x0,y,X(val),y,c,7,.84);
   line('brk'+j,X(l),y,X(h),y,c,27,.25);
   dot('open'+j,X(l),y,6,c,FLOOR,2);
   dot('close'+j,X(h),y,6,c,FLOOR,2);
   gem('pt'+j,X(val),y,7,who);
   txt('v'+j,70,y+12,j?'3.30 V':'3.70 V',38,INK,'start',600);
   txt('vGap'+j,X(val),y-42,sign(val,2)+' s',36,c,'middle',600,.18*j)
  }
  line('zero',x0,141,x0,474,MUTE,2.4,.9,'4 6');
  for(let x of [-top,0,top])txt('axis'+x,X(x),535,String(x).replace('-','−')+' s',33,MUTE);
 }
 function summary(loop=false){
  const X=j=>175+112*j,Y=y=>369-2.1*y;
  txt('laterName',163,82,'05 − 06 in seconds',42,INK,'start',600);
  txt('high',932,82,'3.70 V',32,TEAL,'end',600);
  txt('low',1149,82,'3.30 V',32,PINK,'end',600);
  for(let y of [-50,0,50,100]){
   txt('row'+y,125,Y(y)+8,String(y).replace('-','−'),29,MUTE,'end');
   line('system'+y,X(0)-27,Y(y),X(8)+26,Y(y),y?LINE:MUTE,y?1.4:2.6)
  }
  for(let i=0;i<9;i++){
   const z=archive.later[i][0],x=X(i);
   line('stalk'+i,x,Y(z[0][0]),x,Y(z[1][0]),INK,3,.4,'',i/22);
   for(let j of [0,1]){
    const c=j?PINK:TEAL,u=x+(j?6:-6),[t,l,h]=z[j];
    line('range'+i+j,u,Y(l),u,Y(h),c,4,.85,'',i/22);
    dot('bd1'+i+j,u,Y(l),4,c,FLOOR,2,1,i/22);dot('bd2'+i+j,u,Y(h),4,c,FLOOR,2,1,i/22);
    gem('e'+i+j,u,Y(t),7,5+j,false,i/22)
   }
   txt('num'+i,x,limY(),String(32+i),31,MUTE)
  }
  function limY(){return 581}
 }

 switch(n){
  case 1:clock();break;
  case 2:labelLevel(0);interval(0);break;
  case 3:labelLevel(0);interval(0,{defs:true});math('L < T \\le R',523,47);txt('scope',640,590,'We compare crossings in these gaps.',39,INK,'middle',600,.28);txt('reserve',640,637,'An earlier dip could go unseen.',37,MUTE,'middle',400,.36);break;
  case 4:ask();interval(0);break;
  case 5:labelLevel(0);interval(0,{gap:true});break;
  case 6:ask(95,47);interval(0,{ys:[245,412]});txt('shown',640,175,'3.70 V',37,MUTE);break;
  case 7:labelLevel(40);interval(40);break;
  case 8:labelLevel(40);interval(40,{gap:true});break;
  case 9:{
   txt('mode',640,83,'Linear interpolation',49,INK,'middle',600);
   const X=u=>221+830*u,Y=u=>428-237*u;
   const f=(at(5,40)[0]-at(5,40)[3])/(at(5,40)[4]-at(5,40)[3]);
   line('bracket',X(0),Y(0),X(1),Y(0),LINE,3);
   line('interpolate',X(0),Y(1),X(1),Y(0),TEAL,5);
   line('target',X(0)-25,Y(1-f),X(1),Y(1-f),MUTE,2.8,.9,'8 6');
   line('split',X(f),Y(1-f),X(f),Y(0),GOLD,2.8,1,'6 8',.1);
   dot('A5',X(0),Y(1),10,TEAL,FLOOR,4);dot('Z5',X(1),Y(0),10,TEAL,TEAL,4);
   dot('model5',X(f),Y(1-f),9,GOLD,FLOOR,4,1,.16);
   txt('cut',X(0)-39,Y(1-f)+8,'3.30 V',33,INK,'end');
   txt('left5',X(0),484,'2999.609 s',35,TEAL);
   txt('right5',X(1),484,'3019.093 s',35,TEAL);
   txt('perc',X(f)+19,Y(1-f)-27,fmt(f*100,1)+'%',33,GOLD,'start',600);
   math('\\widehat T=L+\\frac{V_L-V_*}{V_L-V_R}(R-L)',577,45);
   break
  }
  case 10:txt('level',640,84,'Linear interpolation at 3.30 V',46,INK,'middle',600);interval(40,{est:true,ys:[244,465]});break;
  case 11:gapfield(v);break;
  case 12:ask();interval(34);break;
  case 13:txt('bounds',640,98,'Either order fits the readings.',48,INK,'middle',600);interval(34);math('-19.484\\,\\mathrm{s}<T_{05}-T_{06}<19.484\\,\\mathrm{s}',574,49);break;
  case 14:normalDrop(60,{fractions:true});break;
  case 15:normalDrop(60,{times:true});break;
  case 16:{
   interval(34,{est:true,ys:[180,387]});
   math('Q=\\frac{1}{3600}\\int_0^{\\widehat T} I(t)\\,dt',571,47);break
  }
  case 17:strip('rates',1);break;
  case 18:strip('rates',v||12);if(!v||v===12)math('Q_{06}=1.62953\\,\\mathrm{Ah}',575,42);break;
  case 19:{
   strip('energy',1);math('E=\\frac{1}{3600}\\int_0^{\\widehat T} V(t)I(t)\\,dt',586,40);break
  }
  case 20:{
   txt('model',640,86,'Power with linear voltage and current',44,INK,'middle',600);
   const X=t=>221+837*t,Y=z=>418-z*490;
   const power=x=>(.35+.65*x)*(1-.65*x);
   const relative=power;
   line('modelbase',X(0),418,X(1),418,MUTE,2.5);
   const points=over(0,80,j=>[X(j/80),Y(relative(j/80))]);
   path('patch',[[X(0),418],...points,[X(1),418]],TEAL,0,.16,'',TEAL);
   path('quadratic',points,TEAL,5);
   for(let i of [0,1,2]){const u=i/2,x=X(u),y=Y(relative(u));line('p'+i,x,y,x,420,MUTE,2.8,1,'5 8');dot('pAnchor'+i,x,y,10,TEAL,i===1?FLOOR:TEAL,4);txt('factor'+i,x,475,['Start','Midpoint','End'][i],34,INK)}
   math('\\Delta E=\\frac{\\Delta t}{6\\times3600}(P_0+4P_m+P_1)',572,46);break
  }
  case 21:strip('energy',v||12);break;
  case 22:advantage(v||6);break;
  case 23:advantage(v||12);break;
  case 24:case 25:case 26:terminal();break;
  case 27:{
   math('\\overline{V}_{Q}=\\frac{\\int VI\\,dt}{\\int I\\,dt}=\\frac{E}{Q}',142,59);
   for(let j=0;j<2;j++){
    const [t,q,e]=at(j+5,34),y=324+161*j,x=253+(e/q-3.59)*28800,c=color(j+5);
    tagged('v'+j,102,y+10,j+5);
    line('span'+j,253,y,1089,y,LINE,3);
    line('avg'+j,253,y,x,y,c,5);
    gem('vavg'+j,x,y,10,5+j);
    txt('mean'+j,x,y-38,fmt(e/q,5)+' V',38,c,'middle',600)
   }
   txt('v0',253,558,'3.590 V',29,MUTE);txt('v1',1089,558,'3.619 V',29,MUTE);break
  }
  case 28:ranks(v);break;
  case 29:{
   const X=k=>304+(k-32)*193;
   txt('compare',640,80,'05 − 06',49,INK,'middle',600);
   rect('split',X(34)-68,126,X(35)-X(34)+136,386,GOLD,.068,.3);
   for(let j=0;j<2;j++){
     const zero=j?425:235,mult=j?1.85:5.7;
     const y=t=>zero-mult*t,val=k=>j?delta(k,2)*1000:delta(k);
     txt('measure'+j,85,zero-11,j?'Energy':'Time',34,INK,'start',600);
     txt('s-unit'+j,85,zero+27,j?'mWh':'s',29,MUTE,'start');
     line('flat'+j,234,zero,1150,zero,MUTE,2.5);
     for(let k=32;k<=36;k++){
      const a=val(k),c=a>0?TEAL:PINK;
      line('spike'+k+j,X(k),zero,X(k),y(a),c,5);
      gem('p'+k+j,X(k),y(a),7,a>0?5:6);
      txt('value'+k+j,X(k),y(a)+(a>0?-17:39),sign(a,2),31,c,'middle',600)
     }
   }
   for(let k=32;k<=36;k++)txt('localV'+k,X(k),582,fmt((370-k)/100)+' V',31,MUTE);
   break
  }
  case 30:{
   const M=archive.trap;
   for(let j of [0,1]){
    const a=5+j,q=at(a,34)[2],t=M[a],c=color(a),y=237+167*j;
    tagged('quadrature'+j,93,y+14,a);
    txt('quad'+j,400,y+16,fmt(q,8)+' Wh',43,c,'middle',600);
    txt('trp'+j,890,y+16,fmt(t,8)+' Wh',43,c,'middle',600)
   }
   txt('rule1',400,112,'Simpson',39,INK,'middle',600);txt('rule2',890,112,'Trapezoids',39,INK,'middle',600);
   txt('sense',640,552,'Change below 0.04 µWh per trace',40,INK,'middle',600,.25);break
  }
  case 31:normalDrop(60,{both:true});break;
  case 32:normalDrop(80,{ask:true,shapes:['Late drop','Early drop']});break;
  case 33:normalDrop(80,{times:true,formula:true,shapes:['Late drop','Early drop']});break;
  case 34:normalDrop(0,{ask:true,guides:true,shapes:['Early drop','Late drop']});break;
  case 35:normalDrop(0,{energy:true,formula:true,shapes:['Early drop','Late drop']});break;
  case 36:normalDrop(v,{both:true});break;
  case 37:case 38:distribution(n===37);break;
  case 39:dual(5,6,1);break;
  case 40:dual(5,6,31);break;
  case 41:dual(7,18,31);break;
  case 42:ask(99,47);interval('early');break;
  case 43:ranks(28);math('-9.375\\,\\mathrm{s}<T_{05}-T_{06}<9.375\\,\\mathrm{s}',588,44);break;
  case 44:{
   const [a,l,h]=archive.later[2][0][0];
   const X=t=>157+t*13.2;labelLevel(0);
   txt('which',634,202,'05 − 06',39,MUTE,'middle',600);
   line('stem',X(0),354,X(70),354,LINE,3);
   line('shade',X(l),354,X(h),354,TEAL,13);
   for(let t of [l,h]){dot('c'+t,X(t),354,14,TEAL,FLOOR,4);txt('cTime'+t,X(t),423,fmt(t,3)+' s',35,TEAL)}
   dot('calc',X(a),354,10,GOLD,GOLD,2);
   txt('gap',X(a),305,'Linear estimate: '+fmt(a,2)+' s',35,INK,'middle',600);
   line('zero',X(0),334,X(0),374,MUTE,3);txt('0',X(0),423,'0 s',35,MUTE);
   break
  }
  case 45:ask(92);interval('touch',{ys:[222,418]});txt('touch-level',639,157,'3.30 V',32,MUTE);break;
  case 46:txt('bound',640,92,'Only 05 can include 3025.734 s.',49,INK,'middle',600,.19);interval('touch',{ys:[222,418],touch:true});break;
  case 47:summary();txt('number',640,628,'Discharge number',29,MUTE);break;
  case 48:{
   const start=290,end=978,x=290+688*(archive.hinge[0][1]-archive.hinge[0][0])/(archive.hinge[1][1]-archive.hinge[0][0]);
   for(let j=0;j<2;j++){
    const c=color(5+j),a=j?x:start,b=j?end:x,y=154+122*j;
    tagged('hinge'+j,154,y+11,j+5);
    line('interval'+j,a,y,b,y,c,10);dot('A'+(5+j),a,y,13,c,FLOOR,4);dot('Z'+(5+j),b,y,13,c,c,4)
   }
   line('fold',x,179,x,249,GOLD,3,1,'4 8');
   txt('touch',x,364,'3025.734 s',35,GOLD,'middle',600);
   txt('payoff1',640,496,'The samples settle the order',55,INK,'middle',600,.25);
   txt('payoff2',640,565,'without settling the times.',55,INK,'middle',600,.32);break
  }
 }
 return view;
}

