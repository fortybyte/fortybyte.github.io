'use strict';
const D=ARCHIVE, A='#86d8ca', Y='#ffd54a', P='#efa3c8', R='#ff8b77', M='#bdbbb5', I='#f2f0e9', B='#111111', G='#494946', Dk='#222624', U='µg/m³';
const num=(x,n=2)=>Number(x).toFixed(n), pct=(x,n=1)=>num(100*x,n)+'%', rate=(n,d)=>n+' / '+d, cfmt=n=>n.toLocaleString('en-US');
const ext=D.blocks.flatMap(b=>b.ys), hi=ext.filter(r=>r[1]>=25), lo=ext.filter(r=>r[1]<25);
const count=arr=>arr.filter(r=>r.at(-1)<=D.q).length;
const A0=count(lo)/lo.length,A1=count(hi)/hi.length;
const title='Prediction Intervals for Air Sensors';
const byid=Object.entries(D.sensor);
const portal={
 9:{options:['Neither','One','Both'],label:'Paired readings inside the interval'},
 11:{min:0,max:4,step:0.01,val:2.25,label:'Half-width',fmt:x=>num(x,2)+' '+U},
 13:{options:['8 / 10','9 / 10','10 / 10'],label:'Successful draws'},
 20:{options:['Inside','Outside','Unclear'],label:'Decision from rounded figures'},
 26:{options:['Yes','Not assured'],label:'Coverage for this specific reading'},
 33:{options:['Both','1% only','Neither'],label:'Mixtures reaching 90%'},
 35:{min:0,max:100,step:0.1,val:2.5,label:'High share',fmt:x=>num(x,1)+'%'},
 36:{options:['0','1–9','10'],label:'Blocks that might have every date covered'},
 40:{options:['8','9','Neither'],label:'Smallest calibration count offering a finite rank cutoff'},
 43:{options:['1 / 10','9 / 10','10 / 10'],label:'Blocks covered by their nine peers'},
 46:{min:1,max:10,step:1,val:10,label:'Hidden block',fmt:x=>D.blocks[x-1].id},
 48:{options:['Yes','No'],label:'Guarantee for another place'}};
const protect=new Set([2,4,5,6,7,9,12,13,17,18,20,22,23,24,25,26,28,30,31,32,33,36,38,40,43,48]);
let W=1280,H=720,portrait=false,scale=1,paper;
const met=document.createElement('canvas').getContext('2d');
function add(id,type,v,style={}){
 if(paper.has(id))throw new Error('duplicate graphic '+id);
 const o={id,type,v,opacity:1,fill:'none',stroke:'none',sw:0,...style};paper.set(id,o);return o
}
function T(id,s,x,y,size=36,col=I,anchor='middle',width=94,bold=false){
 const text=String(s),weight=bold?600:400;size=portrait?size*.94:size;
 met.font=weight+' 100px "Fira Sans",sans-serif';
 const max=W*width/100, length=met.measureText(text).width;
 size=Math.min(size,100*max/Math.max(1,length));
 return add(id,'text',[x*W/100,y*H/100,size],{text,anchor,fill:col,weight})
}
function K(id,tex,x,y,size=48,width=94,color=I){
 return add(id,'math',[x*W/100,y*H/100,size*(portrait?.9:1),W*width/100],{tex,fill:color})
}
function line(id,x1,y1,x2,y2,color=G,sw=3,dash=''){
 return add(id,'line',[W*x1/100,H*y1/100,W*x2/100,H*y2/100],{stroke:color,sw,dash})
}
function path(id,pts,color=A,sw=3,fill='none',closed=false,opacity=1,dash=''){
 return add(id,'path',pts.flatMap(([x,y])=>[x*W/100,y*H/100]),{stroke:color,fill,sw,closed,opacity,dash})
}
function rect(id,x,y,w,h,c=Dk,rounded=0,stroke='none',sw=0,opacity=1){
 return add(id,'rect',[x*W/100,y*H/100,w*W/100,h*H/100,rounded],{fill:c,stroke,sw,opacity})
}
function point(id,x,y,c=A,r=7,open=false){
 return add(id,'circle',[x*W/100,y*H/100,r],{fill:open?B:c,stroke:c,sw:open?3:0})
}
function diamond(id,x,y,c=P,s=9){
 const dx=100*s/W,dy=100*s/H
 return path(id,[[x,y-dy],[x+dx,y],[x,y+dy],[x-dx,y]],c,1,c,true)
}
function full(id,a,b,x1,x2,y,col=I,size=33){
 T(id+'a',a,x1,y,size,col,'start',(x2-x1)*.58);T(id+'b',b,x2,y,size,col,'end',(x2-x1)*.41,true)
}
function ticks(prefix,values,toX,y,fmt=String,size=30){
 line(prefix+'l',toX(values[0]),y,toX(values.at(-1)),y,G,2);
 for(const t of values){let x=toX(t);line(prefix+'q'+t,x,y,x,y+1.4,M,2);T(prefix+'t'+t,fmt(t),x,y+5.8,size,M)}
}
function twin(a,b,y=20,c=I,size=43){T('firsta'+y,a,50,y,size,c);T('firstb'+y,b,50,y+8.8,size,c)}
function rangeX(key,x1,x2,y,c=A,tall=4,sw=5){
 line(key,x1,y,x2,y,c,sw);line(key+'a',x1,y-tall,x1,y+tall,c,sw);line(key+'b',x2,y-tall,x2,y+tall,c,sw)
}
function bar(k,x,y,w,h,f,color,compare=null){
 rect(k+'track',x,y,w,h,'#333634',3);rect(k+'fill',x,y,w*f,h,color,2);
 if(compare!=null)line(k+'pole',x+w*compare,y-1.7,x+w*compare,y+h+1.7,Y,3)
}
function draw(beat,val){
 const i=beat,ph=portrait;paper=new Map();
 if(i<=5)field(i);
 else if(i<=11)distances(i,val);
 else if(i<=17)tickets(i);
 else if(i<=23)rank(i);
 else if(i<=30)external(i);
 else if(i<=35)mixture(i,val);
 else if(i<=42)contracts(i);
 else if(i<=49)blocks(i,val);
 return paper
}
function field(i){
 const days=Object.entries(D.hours),j=2;
 if(i===1){
   if(portrait){T('title1','Prediction Intervals',7,13,59,I,'start',86,true);T('title2','for Air Sensors',7,22,59,I,'start',86,true)}
   else{T('title1','Prediction Intervals',6.4,22,76,I,'start',87,true);T('title2','for Air Sensors',6.4,35,67,I,'start',86,true)}
 }
 if(i<=4){
 for(let a=days.length-1;a>=0;a--){
  if(a!==j)continue;
  const [day,v]=days[a];const k='d'+a;
  const xt=u=>i===1?(portrait?9+u*3.56:35+u*2.55):(9+82*u/23);
  const yt=(u,t)=>i===1?(portrait?84-t*.039:77-t*.028):(77-t*.051);
  const pts=v.map((r,u)=>[xt(u),yt(u,r[0])]);
  const ground=v.map((r,u)=>[xt(u),yt(u,0)]);const ink=a===j?A:'#6ab0a7';
  if(i!==1)path(k+'s',pts.concat(ground.slice().reverse()),'none',0,a===j?'#174a43':'#113330',true,.42);
  else rect('rack-base',xt(0)-1.5,yt(0,0)-.7,xt(23)-xt(0)+3,2.6,'#313b38',0);
  for(let t=0;t<24;t++){
    const x=xt(t);line(k+'f'+t,x,yt(t,0),x,yt(t,v[t][0]),ink,i===1?(portrait?5:8):2).opacity=i===1?.57:.28;
  }
  path(k+'e',pts,ink,i===1?2.4:5,'none',false,i===1?.57:1);
  for(let u=0;u<24;u++)point(k+'p'+u,...pts[u],ink,i===1?(portrait?4.5:6):4.5);
  if(i>=2){
   T('clock','Recorded hour',50,92,31,M);
   for(const t of [0,500,1000])T('vertical'+t,t,7.1,77-t*.051,24,M,'end',6.6);
   for(const t of [0,6,12,18,23])T('hour'+t,t,xt(t),83,28,M);
   T('unit','Sensor cf1 ('+U+')',8,9,33,A,'start',76);
   if(i===3){
    const [x,y]=pts[16];point('target',x,y,Y,9);
    line('time',x,y+2,x,77,Y,2.2,'7 7');T('clock16','16',x-1.5,72,30,Y,'end',7,true);
    T('summit','1,049.96',x,14,38,Y,'middle',33,true)
   }
   if(i===4){
    const y=yt(0,D.hold[1]);line('daily',9,y,91,y,Y,4,'11 9');
    T('mean','24 h mean: 800.25',9,18,37,Y,'start',58,true)
   }
  }
 }
 }else{
  T('inX','Sensor cf1 (x)',25,17,35,A,'middle',43);
  T('inY','Humidity (h)',75,17,35,A,'middle',43);
  T('xval',num(D.hold[1])+' '+U,25,29,48,I,'middle',45,true);
  T('yval',num(D.hold[2])+'%',75,29,48,I,'middle',43,true);
  for(let j of [25,75])path('f'+j,[[j,37],[j,41],[50,47],[50,53]],G,3);
  K('fitlabel','\\widehat y\\approx 6.2171+0.43194x-0.07106h',50,59,37,90,M);
  T('center',num(D.hold[4])+' '+U,50,73,59,P,'middle',88,true);
  T('width','How wide an interval?',50,89,42,I)
 }
}
function distances(i,val){
 if(i===6){
   T('samekey','Same sensor and date stay together.',50,11,42);
   const groups=[['Fit',7395,A],['Calibrate',2517,P],['Check',2501,I]];let z=0;
   for(let j=0;j<3;j++){
    const [a,n,c]=groups[j];
    rect('g'+j,8+84*z/12413,25,84*n/12413-.45,11,c,3);
    T('type'+j,a,10,50+j*15,38,c,'start',45,true);T('num'+j,cfmt(n)+' rows',90,50+j*15,38,I,'end',40);
    z+=n;
   }return;
 }
 const X=v=>8+84*(v-4)/10, p=D.gallery[0][3];
 const q=i===11?val:2.25;
 T('earlier','Paired readings ('+U+')',50,10,38,M);
 ticks('instrument',[4,6,8,10,12,14],X,portrait?74:75);
 line('centerx',X(p),27,X(p),73,P,3.5,'9 7');diamond('hat',X(p),27,P,11);
 T('prediction','Fit 8.43',X(p),20,35,P,'middle',44);
 for(let m=0;m<2;m++){
  const obs=D.gallery[m][2],y=41+m*20,b=obs-p;
  if(i>=9){
   rect('half'+m,X(p-q),y-4,X(p+q)-X(p-q),8,'#194038',3);
   rangeX('seg'+m,X(p-q),X(p+q),y,A,4.2,3);
  }
  if(i>=8&&i!==9)line('e'+m,X(p),y,X(obs),y,(i<10?I:b<=q?A:R),3.5);
  point('ref'+m,X(obs),y,((i>=10&&b>q)?R:I),9.5);
  T('v'+m,num(obs,1),X(obs),y-8,33,I,'middle',19);
  if(i===8||i===10||i===11)T('gap'+m,num(b,2),X(p)-3,y-8,33,(i<10?I:b<=q?A:R),'end',22,true)
 }
 if(i===8)K('diff','s=|y-\\widehat{y}|',50,92,38);
 if(i>=9){
  const cmp=i===9?'Half-width '+num(q)+' '+U:num(q)+' '+U+' half-width';
  T('rad',cmp,50,92,36,I,'middle',90,true)
 }
}
function tickets(i){
 const S=D.demo.map((s,j)=>[s,j]);
 if(i>12)S.sort((a,b)=>a[0]-b[0]);
 const chosen=i===14?7:i===15?9:-1;
 const fmt=x=>num(x,2),cap=chosen===9?S[8][0]:S[9][0];
 T('rankunits','Absolute gaps ('+U+')',50,10,35,M);
 for(let j=0;j<10;j++){
   const [v,z]=S[j],x=8.6+9.2*j,y=70-15*v,hidden=chosen===j;
   const c=i===16?(j===9?R:A):hidden?Y:A;
   rect('ticket'+z,x-2.8,y,5.6,70-y,hidden?'#29271c':'#17443e',4,c,2.2);
   line('edge'+z,x-2.85,y,x+2.85,y,c,4);
   if(portrait)T('lbl'+z,fmt(v),x,19+(j%2)*5,25,c,'middle',9);
   else T('lbl'+z,fmt(v),x,y-5,29,c,'middle',9);
   if(i>12)T('rank'+j,j+1,x,76.5,27,hidden?Y:M);
   if(hidden)path('missing',[[x-1.4,82],[x,79.5],[x+1.4,82]],Y,3);
 }
 if(i===13)twin('Hide one uniformly.','Use the largest remaining gap.',87,I,33);
 if(i===14||i===15){
  line('cut',4.3,70-15*cap,95.7,70-15*cap,I,2.5,'11 9');
  T('hiddenex','Hidden '+fmt(S[chosen][0])+'     '+(chosen===9?'>':'≤')+'     cutoff '+fmt(cap),50,91,37,chosen===9?R:A);
 }
 if(i===16)T('score','9 of 10 hidden rows are covered.',50,91,43,Y,'middle',91,true);
 if(i===17){
  paper.clear();
  T('if','If the scores are exchangeable,',50,17,43,I);
  for(let j=0;j<10;j++){
    const x=9.5+9*j;rect('slot'+j,x-3.2,38,6.4,18,j===9?'#4c271f':'#13413a',2);
    T('id'+j,j+1,x,47,35,j===9?R:A);
  }
  T('equal','ranks are uniform with random tie breaks.',50,68,39,I);
  T('tie','Ties can only help an inclusive cutoff.',50,85,33,M)
 }
}
function rank(i){
 const q=D.q;
 if(i===18){
  T('coverage','90% marginal coverage',50,11,42,I);
  K('k','k=\\lceil 0.90\\,(n+1)\\rceil',50,32,58);
  K('example','n=2{,}517\\quad\\Longrightarrow\\quad k=2{,}267',50,55,51,90,Y);
  T('exchange','For exchangeable scores and one new row.',50,78,38,M);return;
 }
 if(i===19){
  const toX=s=>8+(s-2200)/100*85;
  T('cutlabel','Ordered calibration gaps ('+U+')',50,10,40,M);
  const toY=v=>75-(v-2.8)*48;
  for(const n of [3,3.5]){
    line('guide'+n,7,toY(n),95,toY(n),'#30352f',1.5,'4 5');
    T('tick'+n,n.toFixed(1),5.8,toY(n),25,M,'end',5)
  }
  const pts=D.cal.slice(2199,2300).map((v,j)=>[toX(j+2200),toY(v)]);
  path('gaps',pts,A,3);
  for(let i=0;i<pts.length;i++)point('sample'+i,...pts[i],A,2.45);
  ticks('rank',[2200,2250,2300],toX,76,cfmt);
  const x=toX(D.k),y=toY(q);line('callout',x,y+1.8,x,76,Y,2,'5 6');point('gap',x,y,Y,8);
  T('k','2,267',x,86,28,Y,'middle',14,true);
  T('q','3.275793',x-3,y-6,42,Y,'end',45,true);
  T('rankname','Rank',50,93,30,M);return;
 }
 if(i===20||i===21){
  const exact=i===21, a=D.gallery[2][4];
  const X=s=>9+82*(s-3.275)/.002;
  T('value','Test gap',26,15,37,A,'middle',43);
  T('quantile','Cutoff',74,15,37,P,'middle',43);
  T('ga',num(a,exact?6:3),26,27,51,A,'middle',43,true);
  T('qt',num(q,exact?6:3),74,27,51,P,'middle',43,true);
  ticks('u',[3.275,3.276,3.277],X,70,x=>num(x,3),27);
  T('units','Absolute gap ('+U+')',50,86,34,M);
  const x1=X(exact?a:3.276),x2=X(exact?q:3.276);
  line('a',x1,44,x1,70,A,3);line('q',x2,56,x2,70,P,3,'6 5');
  point('one',x1,44,A,9);diamond('two',x2,56,P,10);
  if(exact)rangeX('diff',x2,x1,37,Y,1.7,3);return;
 }
 if(i===22){
  const f=D.test.filter(s=>s<=q).length;
  T('label','Historical test rows',50,14,41,I);
  // Each mark is one paired comparison.
  for(let y=0;y<25;y++){
    let a='',b=''; for(let j=0;j<101;j++){
      const z=y*101+j;if(z>=D.test.length)break;
      const key=[7+86*j/100,28+y*1.82]; if(D.test[z]<=q)a+=key[0]*W/100+','+key[1]*H/100+' ';else b+=key[0]*W/100+','+key[1]*H/100+' ';
    }
    for(let [c,m] of [[A,a],[R,b]])if(m)add('row'+y+c,'dots',[],{coords:m,stroke:c,sw:Math.max(3.3,W/245),miss:c===R})
  }
  T('hit',cfmt(f)+' / '+cfmt(D.test.length)+' covered',50,81,41,A);
  T('testpct',pct(f/D.test.length),50,92,46,I,'middle',85,true);return;
 }
 T('scope','Coverage by sensor ID',50,11,38,I);
 const sorted=byid.slice().sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
 const X=s=>8+s*83,Yy=j=>30+40*j/46;
 line('base',X(.9),24,X(.9),73,Y,3,'7 7');T('ninety','90%',X(.9),19,29,Y);
 sorted.forEach(([id,[m,n]],j)=>{
   const x=X(m/n), y=Yy(j);
   line('sc'+id,8,y,x,y,'#334a45',1.5);point('id'+id,x,y,A,3.3);
 });
 ticks('cov',[0,.5,1],X,75,s=>pct(s,0));
 T('s1','CA15: 19 / 32',7,93,36,P,'start',42,true);
 T('s2','CA18: 95 / 100',93,93,36,P,'end',44,true);
 for(const id of ['CA15','CA18']){
  const j=sorted.findIndex(r=>r[0]===id),[m,n]=D.sensor[id];diamond('mark'+id,X(m/n),Yy(j),P,8);
  rect('tag'+id,X(m/n)-12,Yy(j)-2.2,9.7,4.4,B);T('name'+id,id,X(m/n)-3,Yy(j),26,I,'end',8,true)
 }
}
function external(i){
 let [date,x,h,y,f,s]=D.hold;
 if(i===24){
  T('evidence','Later sensor–monitor pairs',50,13,46,I);
  for(let k=0;k<24;k++)rect('clock'+k,7+3.59*k,32,2.47,15,A,2);
  T('units','24 recorded hours per date',50,56,35,A);
  twin('Nearby and colocated pairs.','The archive clock has no stated time zone.',74,M,35);return;
 }
 if(i===25){
  T('obs','1,070 sensor–date keys with readings',50,12,40,I);
  const f=427/1070;
  rect('inc',8,29,84,25,'#393d3b',3);rect('in',8,29,84*f,25,A,3);
  T('eligible','427',8+42*f,41,53,B,'middle',30,true);
  T('missing','643',50+42*f,41,53,I,'middle',35,true);
  T('time1','24 hours',8+42*f,63,32,A,'middle',35);
  T('time2','Fewer than 24',50+42*f,63,32,M,'middle',47);
  T('scope','July–October 2020',50,86,37,I);return;
 }
 if(i===26||i===27){
  const X=v=>8+84*(v-240)/300;
  T('oak','Oakridge, 12 Sep 2020',50,9,34,M);
  T('q','Half-width '+num(D.q,3)+' '+U,50,22,38,I);
  ticks('xr',[240,340,440,540],X,72,String,29);
  T('xunits','Daily mean ('+U+')',50,87,33,M);
  line('compare',X(f),39,X(f),72,P,3,'7 5');
  diamond('model',X(f),51,P,10);
  T('claim','Fit '+num(f),X(f),35,36,P,'middle',41);
  rangeX('frozen',X(f-D.q),X(f+D.q),62,A,4,4);
  if(i===27){
   line('datum',X(y),39,X(y),72,A,3);
   point('obs',X(y),51,A,9);
   T('read','Nearby '+num(y),X(y),35,36,A,'middle',37);
   line('delta',X(f),51,X(y),51,R,4);
   T('howfar',num(s,3),.5*(X(y)+X(f)),45,37,R,'middle',40,true);
  }else T('any','90% for this particular date?',50,95,37,I);
  return;
 }
 if(i===28||i===29){
  const v=D.hours[date],X=k=>9+k*82/23,V=x=>73-x*.068;
  if(i===28){
   T('units','Hourly contributions ('+U+')',50,9,35,M);
   T('u','Nearby monitor',7,18,33,A,'start',42);
   T('p','Daily rule per hour',93,18,33,P,'end',42);
   let cand=v.map(([x,h,y],j)=>[X(j),V(D.fit[0]+D.fit[1]*x+D.fit[2]*h)]),obs=v.map(([x,h,y],j)=>[X(j),V(y)]);
   for(let j=0;j<24;j++)line('h'+j,X(j),cand[j][1],X(j),obs[j][1],G,3);
   path('actual',obs,A,3);path('pred',cand,P,3,'none',false,1,'8 6');
   for(let j=0;j<24;j++){point('obs'+j,...obs[j],A,4);diamond('cmp'+j,...cand[j],P,4)}
   for(let m of [0,300,600])T('ty'+m,m,6.9,V(m),25,M,'end',6.5);
   ticks('stamp',[0,6,12,18,23],X,73);T('hr','Recorded hour',50,89,32,M);
  }else{
   T('one','Omit one recorded hour',50,14,43,I);
   const calc=v.map(([x,h,y])=>y-D.fit[0]-D.fit[1]*x-D.fit[2]*h);
   const cut=calc.map(r=>(24*s-r)/23),X2=t=>10+80*(t-130)/20;
   for(let j=0;j<24;j++)point('l'+j,X2(cut[j]),52+Math.sin(j*2)*5,A,6);
   line('score',X2(s),29,X2(s),67,P,3,'9 7');
   T('original',num(s,3),X2(s),24,36,P);
   ticks('bound',[130,135,140,145,150],X2,69);
   T('range',num(D.loo[0])+' to '+num(D.loo[1])+' '+U,50,86,41,A,'middle',84,true)
  }return;
 }
 const X=y=>8+84*y/860;
 T('x','Daily sensor cf1 ('+U+')',50,11,39,M);
 ticks('compare',[0,200,400,600,800],X,71);
 rect('span',X(.198405416537947),34,X(D.top)-X(.198405416537947),23,'#204640',4);
 T('earlier','Fit maximum',X(D.top),26,36,A,'middle',35);T('value',num(D.top),X(D.top)-2,45,35,I,'end',27,true);
 line('tail',X(x),32,X(x),71,R,4);point('case',X(x),45,R,9);
 T('site','Oakridge',X(x)+4,25,36,R,'end',36);
 T('level',num(x),X(x)-3,45,39,R,'end',29,true);
 T('notcause','The fit is extrapolating.',50,91,41,I)
}
function mixture(i,val){
 const overall=count(ext);
 if(i===31){
  T('all','Later date pairs',50,10,40,I);
  for(let j=0;j<ext.length;j++){
    const z=(157*j+9)%427, row=Math.floor(z/43),col=z%43;
    const x=9+82*col/42,y=21+row*5.6;
    if(ext[j].at(-1)<=D.q)point('date'+j,x,y,A,Math.min(6.2,W*.0053));
    else line('date'+j,x,y-1.35,x,y+1.35,R,4.5)
  }
  T('n',rate(overall,ext.length)+' covered',50,81,42,A);
  T('f',pct(overall/ext.length),50,92,46,I,'middle',85,true);return
 }
 if(i===32||i===33){
  for(let j=0;j<2;j++){
   const xs=j===0?lo:hi,n=xs.length,m=count(xs),s=j===0?A:P,y=18+j*29;
   const label=j?'cf1 ≥ 25':'cf1 < 25';
   T('a'+j,label+' '+U,8,y,33,s,'start',46,true);
   T('b'+j,rate(m,n),92,y,34,I,'end',37);
   bar('r'+j,8,y+5,84,8,m/n,s,.9);
  }
  if(i===32){
   T('target','90%',8+84*.9,72,29,Y);
   T('why','Same interval rule',50,88,43,I);
  }else twin('High readings: 1% or 5% of draws.','Which mixes cover at least 90%?',77,I,37);
  return;
 }
 if(i===34){
  T('hi','p = share with cf1 ≥ 25 '+U,50,13,36,M);
  K('mix','C(p)=(1-p)\\frac{287}{315}+p\\frac{53}{112}',50,34,49,91);
  K('cmp','C(p)\\ge 0.90\\iff p\\le 0.02537\\ldots',50,57,47,90,Y);
  full('c','1% high',pct(.99*A0+.01*A1,2),18,82,77,A,37);
  full('d','5% high',pct(.95*A0+.05*A1,2),18,82,90,P,37);
  return
 }
 const p=val/100,h=(1-p)*A0+p*A1,x=t=>10+t*80,y=t=>74-(t-.4)*90;
 T('reweight','Reweighted coverage',50,8,34,M);
 T('output',pct(h,2),50,18,48,I,'middle',80,true);
 line('target',10,y(.90),90,y(.90),Y,2.5,'7 7');
 T('minimum','90%',89,y(.9)-5,28,Y,'end',21);
 path('response',[[10,y(A0)],[90,y(A1)]],A,4);
 line('sample',x(p),y(h),x(p),74,P,2.5);
 point('where',x(p),y(h),P,10);
 ticks('split',[0,.5,1],x,74,a=>pct(a,0),28);
 T('share',pct(p,1)+' high',50,92,35,P)
}
function contracts(i){
 if(i<=37){
   T('scope','All dates in one block',50,9,39,I);
   for(let j=0;j<10;j++){
    const b=D.blocks[j],y=20+j*5.8;
    T('id'+j, b.id,4,y,25,M,'start',24);
    const x=t=>29+64*t/76;
    b.ys.forEach((r,k)=>{
     const exposed=i===37;
     if(exposed&&r.at(-1)>D.q)line('t'+j+'-'+k,x(k),y-1.35,x(k),y+1.35,R,3);
     else point('t'+j+'-'+k,x(k),y,exposed?A:M,Math.min(3.6,W*.0032))
    })
   }
   if(i===36)twin('87 misses among 427 dates.','How few blocks could be perfect?',84,I,36);
   else T('all','0 / 10 blocks are fully covered.',50,90,41,Y,'middle',95,true);
   return
 }
 if(i<=39){
  const one=D.blocks[5],q=D.q,X=t=>10+t*80/(one.n-1),V=v=>68-v*3.3;
  T('local',one.id+': absolute gap ('+U+')',50,12,38,M);
  for(let k=0;k<one.n;k++){
    const s=one.ys[k].at(-1);
    line('bar'+k,X(k),V(0),X(k),V(s),i===39&&s===one.max?Y:A,5);
    point('dot'+k,X(k),V(s),i===39&&s===one.max?Y:A,5.5)
  }
  if(i===38){
   line('q',7,V(q),93,V(q),P,3,'9 7');T('current',num(q,3),93,V(q)-4,29,P,'end',23);
   T('ask','What half-width covers every date?',50,90,40,I)
  }else{
   line('qpeak',7,V(one.max),93,V(one.max),Y,3);
   T('max',num(one.max,3),50,V(one.max)-5,35,Y,'middle',28,true);
   K('eq','S_{b}=\\max_{j\\,\\in\\, b}|y_j-\\widehat y_j|',50,89,50)
  }
  T('sample','Eligible date in order',50,75,30,M);return
 }
 T('assume','Exchangeable block maxima',50,9,39,I);
 if(i===40)K('rule','k=\\lceil 0.90\\,(n+1)\\rceil',50,24,47);
 for(let j=0;j<2;j++){
   const n=8+j,y=39+j*25;
   T('size'+j,n+' calibration blocks',7,y,34,I,'start',64,true);
   for(let x=0;x<=n;x++){
    const l=7+x*8.6,c=x<n?A:P;
    rect('box'+j+'-'+x,l,y+5,6.7,8,x<n?'#20463f':'#402634',3,c,2);
    T('card'+j+'-'+x,x===n?'?':String(x+1),l+3.35,y+9,27,c,'middle',6.5,true)
   }
   if(i>40&&(j===0||i===42))T('rank'+j,'Rank 9',93,y,32,j?Y:R,'end',25,true);
 }
 if(i===40)T('test','Smallest n with a finite cutoff?',50,91,40);
 if(i===41)K('risk','8/9<0.9\\quad\\Longrightarrow\\quad q=+\\infty',50,89,46,88,R);
 if(i===42)K('max','9/10=0.9\\quad\\Longrightarrow\\quad q=\\max S_b',50,89,46,89,Y);
}
function blocks(i,v){
 const b=D.blocks,first=b.at(-1).max,runner=b.at(-2).max;
 if(i<=46){
  const pre=i===43,j=i===44?8:i===45?9:i===46?v-1:-1;
  if(pre&&portrait){
   T('scope1','Largest absolute gap across',50,3.6,29,M);
   T('scope2','each block’s eligible dates ('+U+')',50,8.5,29,M)
  }else T('a',pre?'Largest absolute gap across each block’s eligible dates ('+U+')':'Block maxima ('+U+')',50,7,35,M);
  const X=z=>32+46*z/145;
  for(let a=0;a<10;a++){
   const t=b[a],y=16+5.95*a,r=t.max;
   const color=j===a?P:A;
   T('city'+a,t.id,5,y,29,j===a?P:I,'start',25,j===a);
   line('bar'+a,32,y,X(r),y,color,5);
   if(j===a)diamond('held'+a,X(r),y,P,8);
   else point('obs'+a,X(r),y,A,5);
   T('score'+a,num(r,3),95,y,29,color,'end',16,j===a)
  }
  if(pre)twin('Hide one block uniformly.','Use the largest of the other nine.',84,I,35);
  else{
   const q=j===9?runner:first;
   line('q',X(q),13,X(q),74,Y,3,'8 7');
   T('hidden','Hidden: '+b[j].id,50,80,32,P);
   T('criterion',num(b[j].max,3)+(b[j].max<=q?' ≤ ':' > ')+num(q,3),50,90,44,b[j].max<=q?A:R,'middle',91,true)
  }
  return
 }
 if(i===47){
  const y2=b[9].ys.slice().sort((l,r)=>r.at(-1)-l.at(-1))[1].at(-1);
  const X=z=>7+86*z/150;T('post','Drop the largest gap in Oakridge',50,10,39,I);
  const items=[['12 Sep',first,M],['13 Sep',y2,A],['Largest other block',runner,P]];
  for(let j=0;j<3;j++){
   const [label,x,c]=items[j],y=22+j*22;
   full('v'+j,label,num(x,3),7,93,y,c,34);
   line('len'+j,X(0),y+7,X(x),y+7,c,6,j===0?'8 7':'');point('end'+j,X(x),y+7,c,6,j===0)
  }
  T('unit','Absolute gap ('+U+')',50,89,34,M);return
 }
 if(i===48){
  T('draw','Uniform draw from these ten blocks',50,15,41,I);
  for(let g=0;g<10;g++){
    const x=9.5+9*g,v=g===9?runner:first,h=v*.22;
    rect('block'+g,x-2.95,61-h,5.9,h,g===9?'#5a2b20':'#20463f',3);
    line('max'+g,x-2.95,61-h,x+2.95,61-h,g===9?R:A,5);
  }
  T('rate','9 / 10 fully covered',50,71,42,A,'middle',91,true);
  T('new','90% for an eleventh location?',50,89,39,I);return
 }
 twin('One row and a whole block','need different scores.',14,I,44);
 const q=D.q;
 T('one','One date',7,41,35,A,'start',41);
 K('day','|y-\\widehat y|',72,41,48,42,A);
 T('group','Every date',7,58,35,P,'start',41);
 K('all','\\max_j |y_j-\\widehat y_j|',72,58,48,44,P);
 twin('For a new block, the rank proof','needs exchangeable block scores.',78,Y,37);
}

