(()=>{
'use strict';
const D=WAITS.conv,K=WAITS.code,E=D.pocket,C=D.cards;
const T='#86d8ca',P='#efafc6',Y='#ffd54a',I='#f2f0e9',M='#bdbbb5',R='#494946',B='#111111',S='#accbef',Q='#30302e';
const colors=[T,P,S,Y,'#a8d6f1','#c7b6ed','#e6c695'];
const f=(x,d=1)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−'),
 signed=(x,d=1)=>(x>0?'+':'')+f(x,d), ms=(s,d=1)=>f(1000*s,d)+' ms',s=x=>f(x,3)+' s';
const job=(e,id)=>e.jobs.find(x=>x.id===id);
const opts=(lo,hi,start,label,read,step=1)=>({lo,hi,start,label,name:read,step});
const Pnames=['FIFO','Short','Guard'], names=['fifo','short','guard'];
const controls={
 3:opts(1,12,8,'Illustrative weight on later generated tokens',v=>v+' work units per generated token'),
 7:opts(0,1,0,'Fixed order on identical ordered contexts',v=>v?'Always choose the later card':'Always choose the older card'),
 12:opts(0,34,29,'Time through the first complete episode',v=>f(v*10,0)+' simulated milliseconds'),
 17:opts(0,1,0,'Select a complete episode',v=>'Episode #'+E[v].start),
 20:opts(24,34,29,'Inspect queue lengths at a simulated time',v=>f(v*10,0)+' simulated milliseconds'),
 21:opts(0,34,29,'Inspect remaining work at a simulated time',v=>f(v*10,0)+' simulated milliseconds'),
 22:opts(0,1,0,'Which order to count as a waiting area',v=>v?'Short':'FIFO'),
 29:opts(0,3,3,'How many later dispatches before the gate',v=>v+' later dispatches'),
 33:opts(0,1,0,'Select the guard-transfer dispatch policy',v=>v?'Guard':'Short'),
 35:opts(0,1,1,'Display how many were passed or maximum passes',v=>v?'Maximum passes suffered by one request':'Requests passed at least once'),
 38:opts(0,1,1,'Select separate calibrated replay',v=>v?'Code':'Conversation'),
 39:opts(0,2,1,'Illustrative calibration load',v=>[60,80,90][v]+'% on calibration span'),
 44:opts(0,1,0,'Return to one actual complete episode',v=>'Episode #'+E[v].start)
};
const votes={
 5:['Yes','No','Unsure'],10:['Older','Later','Not knowable'],15:['Older','Later','Not knowable'],
 19:['Yes','No','Unsure'],24:['Yes','No','Unsure'],31:['#9970','#9972','#9975'],40:['Yes','No','Unsure']
};
let book,gate;
function m(id,kind,points,color=I,alpha=1,word='',align='center',width=3){
 if(book.has(id))throw Error('Repeated mark '+id);
 book.set(id,{id,kind,points,color,alpha,word,align,width,gate});
}
const word=(k,x,y,z,t,c=I,a='center',w=400)=>m(k,'word',[x,y,z,w],c,1,String(t),a),
 b=(k,x,y,z,t,c=I,a='center')=>word(k,x,y,z,t,c,a,600),
 line=(k,x,y,u,v,c=R,z=3,a=1)=>m(k,'line',[x,y,u,v,z],c,a),
 box=(k,x,y,w,h,c=I,a=1)=>m(k,'bar',[x,y,w,h],c,a),
 point=(k,x,y,r,c=I)=>m(k,'dot',[x,y,r],c),
 ring=(k,x,y,r,z,c=I)=>m(k,'ring',[x,y,r,z],c),
 path=(k,p,c=I,z=4,a=1)=>m(k,'path',p,c,a,'','center',z),
 tex=(k,x,y,z,t,c=I)=>m(k,'math',[x,y,z],c,1,t);
const title=(t,y=104,z=55)=>b('title',800,y,z,t);
const note=(t,y=730,c=M)=>word('scope',800,y,43,t,c);
function ax(k,x,y,w,start,end,ticks,unit=null){
 const X=v=>x+w*(v-start)/(end-start);
 line(k+'axis',x,y,x+w,y,R,3);
 for(const v of ticks){
  const at=X(v);line(k+'tick'+v,at,y,at,y+8,M,2.4);word(k+'label'+v,at,y+38,34,f(v,0),M);
 }
 if(unit)word(k+'unit',x+w/2,y+92,41,unit,M);
 return X;
}
function arrow(k,x,y,u,v,c=I,w=4){
 line(k,x,y,u,v,c,w);const d=Math.atan2(v-y,u-x);
 for(const off of [-.53,.53])line(k+off,u,v,u-16*Math.cos(d+off),v-16*Math.sin(d+off),c,w);
}
const hue=(e,id)=>colors[e.jobs.findIndex(x=>x.id===id)];
const timeTo=(max,x=263,w=1085)=>t=>x+w*t/max;
const elapsed=o=>1000*o;
function eventTickets(){
 const e=E[0],xs=[827,1045,1258],ys=[319,270,357],wid=168;
 for(let j=0;j<e.jobs.length;j++){
  const a=e.jobs[j],x=xs[j],y=ys[j],c=colors[j],h=206+38*Math.log10(a.c/389);
  box('jacket'+j,x-24,y,wid,h,c,.13);
  lTicket('side'+j,x-24,y,x-24,y+h,c,3.5,.74);
  for(let k=0;k<Math.min(11,Math.ceil(a.c/385));k++)
   lTicket('token'+j+'-'+k,x-4,y+22+k*15,x+wid-43,y+22+k*15,c,2,.36);
  line('event'+a.id,x,y+h,x,682,c,3.3,.8);
  point('obs'+a.id,x,y+h,10,c);
 }
 line('arrAxis',791,682,1452,682,R,3);
 b('a',132,360,107,'Who goes',I,'left');
 b('b',132,486,121,'next?',I,'left');
}
function lTicket(k,x,y,u,v,c,w,a){line(k,x,y,u,v,c,w,a)}
function front(n){
 if(n===1){eventTickets();return}
 const ending=n===45,e=E[0],x=ending?122:828,w=ending?638:658,y=450;
 const rr=ending?'short':'fifo',tm=t=>x+t*w/e.span;
 for(const [j,a]of e.rule[rr].entries()){
  const d=job(e,a.id),c=hue(e,a.id);
  box('lane'+d.id,tm(a.s),y,Math.max(1,tm(d.d)-x)-3,73,c,.89);
  line('arrival'+d.id,tm(d.t),y-76,tm(d.t),y-18,c,3.3);
  point('dot'+d.id,tm(d.t),y-83,7,c);
 }
 line('baseline',x,y+98,x+w,y+98,R,3);
 const ptr=x+w;
 point('drain',ptr,y+98,8,Y);
 if(ending){
  b('a',868,357,88,'Same work.',I,'left');
  b('b',868,495,82,'Different waits.',Y,'left');
 }else{
  b('a',127,362,103,'Who goes',I,'left');
  b('b',127,500,121,'next?',I,'left');
 }
}
function caseInputs(n,which){
 const e=E[which], X=ax('arr',317,617,1004,0,245,[0,50,100,150,200]);
 const titleN=n===10||n===15;
 if(titleN)title('Can context alone pick the lower total wait?',110,59);
 else if(n===2)title('Three arrivals, one recorded sequence');
 else title('A separate complete episode');
 for(let j=0;j<e.jobs.length;j++){
  const a=e.jobs[j],x=X(elapsed(a.t)),y=420-j*106,c=colors[j];
  line('event'+a.id,x,y,x,617,c,3.3,.8);point('obs'+a.id,x,y,10,c);
  b('id'+a.id,x+40,y-20,54,'#'+a.id,c,'left');
  word('known'+a.id,x+40,y+38,44,f(a.c,0)+' context tokens',c,'left');
 }
 if(titleN){const z=X(elapsed(e.rule.fifo[1].s));line('dec',z,n===15?266:222,z,617,Y,4);word('cut',Math.min(1304,z),570,39,ms(e.rule.fifo[1].s,3)+' decision',Y,'right');note('Recorded arrivals; modeled decision time',690);}
 else note('Recorded arrivals, elapsed milliseconds',737);
}
function model(k){
 title('What the lane counts as work');
 tex('map',800,348,83,'u=C+wG',T);
 word('known',510,545,49,'Context known at arrival',T);
 word('future',1102,545,49,'Generation known afterward',P);
 note('Illustrative w = '+k+' work units per generated token',685,Y);
}
function fixedCards(n,k=0){
 if(n===8){
  title('The best fixed deterministic order still misses');
  tex('q',800,314,77,'\\min\\bigl(\\max(0,102),\\,\\max(50,0)\\bigr)=50',T);
  b('verdict',800,555,68,'50 work units of worst regret',Y);
  note('Only these two inputs; regret in equivalent work units',740);
  return;
 }
 const before=n===4||n===5,regret=n===7;
 if(n===4)title('Two isolated cards, the same input');
 if(n===5)title('Can the visible counts force the best order?',95,57);
 if(n===6){title('Same counts, opposite shorter job');gate=6}
 if(regret)title(k?'Always start the later card':'Always start the older card');
 for(let j=0;j<2;j++){
  const x=483+635*j, y=307; b('case'+j,x,219,49,'Case '+(j+1),I);
  for(let i=0;i<2;i++){
   const data=C[2*j+i],c=colors[i],z=y+212*i;
   box('card'+j+'_'+i,x-233,z-37,466,107,Q);
   if(before){word('v'+j+'_'+i,x,z+17,54,f(data[1],0)+' context tokens',c);}
   else if(regret){
    const a=C[2*j][3],v=C[2*j+1][3],cost=Math.max(0,(k?v:a)-Math.min(a,v));
    if(i===0)b('regret'+j,x,z+18,61,f(cost,0)+' work units',c);
    else word('why'+j,x,z+18,47,'Excess summed waiting',M);
   }else{
    b('u'+j+'_'+i,x,z+17,56,f(data[3],0)+' work units',c);
    word('id'+j+'_'+i,x-229,z+113,36,'#'+data[0]+'; '+data[1]+' context',M,'left');
   }
  }
 }
 if(n===5)note('Ordered contexts only; isolated card pairs',693);
 else if(n===4)note('Isolated card pairs, not actual ready sets',745);
 else if(regret)b('peak',800,687,48,'Worst of these two cases: '+(k?'50':'102')+' work units',Y);
 else note('Toy service cost, revealed after commitment',757);
}
function lane(name,e,r,x,y,w,range,active=-1,tag=true){
 const time=t=>x+w*t/range, L=e.rule[r],col=r==='fifo'?T:r==='short'?P:S;
 if(tag)b(name+'name',x-54,y+27,51,r==='fifo'?'FIFO':r==='short'?'Short':'Guard',col,'right');
 for(let j=0;j<L.length;j++){
  const d=L[j],k=job(e,d.id),c=hue(e,d.id),a=time(d.s),u=w*k.d/range;
  box(name+'service'+d.id,a+1,y,u-2,58,c,d.id===active?1:.86);
  if(u>=81)word(name+'id'+d.id,a+u/2,y+30,u>145?42:33,'#'+d.id,B,'center',600);
 }
}
function actual(n,k){
 const w=n===16?1:n===17||n===44?k:0,e=E[w], x=318,h=1032,range=.40,
 tim=ax('t',x,602,h,0,400,[0,100,200,300,400],(n===12||n===17||n===44)?null:'Simulated time from first arrival (ms)');
 if(n===11||n===16){
  title(n===11?'Starting the later request saves summed waiting':'Starting the later request adds summed waiting');
  gate=n;
 }else if(n===12)title('Follow the two dispatch clocks');
 else if(n===44)title('Within either episode, the finish is shared');
 else title('Inspect either complete recorded episode');
 const yr=[315,492];
 for(let j=0;j<e.jobs.length;j++){
  const a=e.jobs[j],c=colors[j],z=tim(elapsed(a.t));
  line('arr'+a.id,z,260,z,555,c,2.9,.55);
  point('a'+a.id,z,251,8,c);
 }
 lane('a',e,'fifo',x,yr[0],h,range,0);
 lane('b',e,'short',x,yr[1],h,range,0);
 if(n===12){const z=tim(k*10);line('c',z,223,z,602,Y,4);word('where',800,697,44,f(k*10,0)+' simulated milliseconds',Y)}
 else if(n===17||n===44)note('#'+e.start+' complete episode; elapsed simulated milliseconds',697,Y);
 if(n===11||n===16){
  b('delta',800,777,49,(w?'43.945 ms more':'8.655 ms less')+' summed wait',Y);
  word('generated',800,154,37,'Generated tokens, recorded afterward',M);
  for(let j=0;j<3;j++){
   const a=e.jobs[j],x=460+j*361;
   word('obs'+a.id,x,204,37,'#'+a.id+': '+a.g,colors[j]);
  }
 }
}
function law(){
 title('In this pair, the second waits through the first');
 const x=416,w=786,y=387,a=314,late=472;
 box('older',x,y,a,57,T,.93);box('later',x+a,y,late,57,P,.93);
 box('laterRx',x,y+181,late,57,P,.93);box('olderRx',x+late,y+181,a,57,T,.93);
 word('first1',x+a/2,y+29,41,'Older',B,'center',600);
 word('second1',x+a+late/2,y+29,42,'Later',B,'center',600);
 word('first2',x+late/2,y+210,41,'Later',B,'center',600);
 word('second2',x+late+a/2,y+210,41,'Older',B,'center',600);
 line('same',x+w+13,y-40,x+w+13,y+266,Y,5);
 word('done',x+w+34,y+120,38,'Same finish',Y,'left');
 tex('delta',800,768,60,'\\Delta\\sum\\mathrm{wait}=s_{\\mathrm{later}}-s_{\\mathrm{older}}',I);
}
function snapshot(n,k){
 const e=E[0],X=ax('t',300,605,1040,0,350,[0,100,200,300],null);
 const clock=n===20?k*.01:.29, shown=elapsed(clock);
 const remaining=Math.max(0,e.jobs.filter(j=>j.t<=clock).reduce((v,z)=>v+z.work,0)-D.rate*clock);
 if(n===18)title('Work left is not the number waiting');
 if(n===19)title('Must the waiting counts agree at 290 ms?',102,57);
 if(n===20){title('Same work left, different waiting counts');gate=20}
 const cur=n!==18;lane('F',e,'fifo',300,269,1040,.35);lane('S',e,'short',300,455,1040,.35);
 if(cur){
  const x=X(shown);
  line('needle',x,211,x,605,Y,4.7);
 }
 if(n===18)note('Two orders on the same recorded episode',742);
 if(n===19)note('With the same lane, arrivals and per-request work',694);
 if(n===20){
  for(const [j,key] of ['fifo','short'].entries()){
   const waiting=e.rule[key].filter(o=>job(e,o.id).t<=clock&&o.s>clock).length;
   b('amount'+j,1411,343+j*185,42,waiting+' waiting',j?P:T);
  }
  footWork(remaining,697);
 }
}
function footWork(u,y){word('wLeft',800,y,44,f(u,1)+' work units remaining in both',Y)}
function work(n,k){
 const e=E[0],x=290,w=1040,y=573,high=n===21?6500:2.1,
 X=ax('elapsed',x,y,w,0,350,[0,100,200,300],null),Yp=a=>y-a*(335/high);
 if(n===21){
  title('Add arriving work; drain it at one constant rate');
  const pts=[X(0),Yp(0)];let seen=0,t=0;
  for(const j of e.jobs){pts.push(X(elapsed(j.t)),Yp(Math.max(0,seen-D.rate*(j.t-t))));seen=Math.max(0,seen-D.rate*(j.t-t))+j.work;t=j.t;pts.push(X(elapsed(t)),Yp(seen));}
  pts.push(X(elapsed(e.span)),Yp(0),X(350),Yp(0));
  for(const a of [0,2000,4000,6000]){line('h'+a,x,Yp(a),x+w,Yp(a),R,2.2);word('w'+a,x-28,Yp(a),35,f(a,0),M,'right')}
  path('remaining',pts,T,6);
  const time=k*.01,amt=Math.max(0,e.jobs.filter(j=>j.t<=time).reduce((v,z)=>v+z.work,0)-D.rate*time);
  line('position',X(elapsed(time)),Yp(amt),X(elapsed(time)),y,Y,3.7);
  point('w',X(elapsed(time)),Yp(amt),10,Y);
  note(f(amt,1)+' remaining work units at '+f(k*10,0)+' ms',692,Y);
  return;
 }
 title('Waiting count integrates to total waiting');
 const rule=k?'short':'fifo',list=e.rule[rule],events=[...new Set([0,.35,...e.jobs.map(q=>q.t),...list.map(o=>o.s)])].sort((a,b)=>a-b);
 let count=[],p=[];let area=0;
 for(let i=0;i+1<events.length;i++){
  const lo=events[i],hi=events[i+1],m=(lo+hi)/2,ww=list.filter(o=>job(e,o.id).t<=m&&o.s>m).length;
  area+=ww*(hi-lo);p.push(X(elapsed(lo)),Yp(ww),X(elapsed(hi)),Yp(ww));
  if(ww)box('area'+i,X(elapsed(lo)),y,X(elapsed(hi))-X(elapsed(lo)),Yp(ww)-y,k?P:T,.5);
 }
 for(let i=0;i<=2;i++){line('g'+i,x,Yp(i),x+w,Yp(i),R,2.5);word('u'+i,x-28,Yp(i),38,F0(i),M,'right')}
 path('curve',p,k?P:T,5.6);
 note((k?'Short':'FIFO')+': '+ms(area,2)+' summed wait',695,Y);
}
const F0=x=>f(x,0);
function aggregate(n,k){
 const set=n===38?k?K:D:D, ss=set.s, full=n===25||n===38;
 if(n===23)title('Held replay: median and p99 went down');
 if(n===24)title('Can those two decreases certify everyone improved?',104,51);
 if(n===25){title('A lower p99, a much larger maximum');gate=25}
 if(n===38)title((k?'Code':'Conversation')+' held replay, separate calibration');
 const cols=full?[500,835,1190]:[633,1157],labels=['Median wait','p99 wait','Max wait'];
 for(let j=0;j<cols.length;j++)word('q'+j,cols[j],248,48,labels[j],I);
 const keys=n===38?names:['fifo','short'];
 for(let j=0;j<keys.length;j++){
  const u=ss[keys[j]],yy=(n===38?363:381)+j*(n===38?139:208),c=colors[j];
  b('rule'+j,n===38?286:329,yy,59,Pnames[j],c,'right');
  for(let l=0;l<cols.length;l++)b('val'+j+'_'+l,cols[l],yy,68,s(u[['median','p99','max'][l]]),c);
 }
 if(n===24)note('9,683 requests; maximum not yet shown',686);
 else if(n===38)note(f(set.n,0)+' held request rows',697,Y);
 else note('Wait ends at service start; all times modeled',739);
}
function tails(){
 title('The top tail can hide beyond p99');
 const x=319,w=961,y=383;
 for(let j=0;j<100;j++)box('rank'+j,x+w*j/100,y,w/100-1.1,68,j>=99?Y:j>=91?P:T,j>=91?.95:.6);
 line('p99',x+w*.99,y-45,x+w*.99,y+109,Y,3.9);
 word('rank',x+w*.99-28,y-55,46,'p99',Y,'right');
 b('tails',800,570,60,'96 waits strictly above Short’s p99',Y);
 note('52 also exceed the FIFO maximum',728);
}
function fairness(n,k){
 const e=E[2],prefix=e.rule.guard.slice(0,4),st=prefix[k||0],x=350,w=972,y=374;
 if(n===27){title('A pass is an order event, not a duration');note('A later-ranked request starts while an earlier one waits',741);}
 if(n===28){title('The guard protects the oldest ready request');note('At three passes, choose the oldest next',734,Y)}
 if(n===29){title('Count who passed the older request');note('#9970 has waited through '+k+' later starts',696,Y);}
 if(n===27||n===28||n===29){
  const ids=[9970,9971,9974,9973],px=id=>x+w*(id===9970?0:ids.indexOf(id))/3.6;
  for(let j=0;j<4;j++){
   const c=j===0?T:colors[j+1],a=px(ids[j]);
   box('card'+j,a-102,y-47,204,94,Q);
   word('id'+j,a,y,49,'#'+ids[j],j===0?T:c,'center',600);
   if(n===29&&j>0&&j<=k)arrow('passed'+j,a,y+95,x+91,y+166,c,4.7);
   else if(n===27&&j===1)arrow('passed1',a,y+95,x+75,y+171,c,5.5);
   else if(n===28&&j===3)ring('old',x,y,121,4,Y);
  }
  return;
 }
 if(n===30){
  title('Why a fourth pass is impossible');
  tex('condition',800,295,67,'\\mathrm{passes}(\\mathrm{earlier})\\;\\geq\\;\\mathrm{passes}(\\mathrm{later})',T);
  word('waitCondition',800,478,51,'For two requests still waiting',M);
  note('Force the oldest when it reaches three.',735,Y);
  return;
 }
 if(n===31){
  title('Which request must the guard start?',102,60);
  const old=e.jobs[1],later=e.jobs[3];
  for(let j=0;j<2;j++){
   const X=463+j*680,z=j?later:old,c=j?P:T;
   b('case'+j,X,286,75,'#'+z.id,c);
   word('known'+j,X,435,60,F0(z.c)+' context tokens',c);
   word('p'+j,X,569,49,j?'2 passes':'3 passes',c);
  }
  note('#9975 has not arrived at the 585.485 ms decision',695);
  return;
 }
 if(n===32||n===33){
  const both=n===32; if(both){title('Guard starts #9970');gate=32}
  else title(k?'Inspect the guarded schedule':'Inspect the context-short schedule');
  const ymax=985, xx=317,ww=1042;
  const tick=ax('guardtime',xx,627,ww,0,ymax,[0,250,500,750],null);
  if(both){lane('g',e,'short',xx,291,ww,.985,9972);lane('h',e,'guard',xx,471,ww,.985,9970)}
  else{
   const rr=k?'guard':'short';
   lane('g',e,rr,xx,358,ww,.985,9970,false);
   for(let j=0;j<e.jobs.length;j++){
    const a=e.jobs[j],z=tick(elapsed(a.t)),c=colors[j];line('rec'+a.id,z,270,z,336,c,3.4);point('dot'+a.id,z,269,7,c);
   }
  }
  const d=tick(585.4849069);
  line('split',d,225,d,574,Y,4.3);
  note(both?'Both schedules end at 979.841 simulated ms':'Simulated milliseconds from first arrival',both?745:700,Y);
 }
}
function results(n,k){
 if(n===34){
  title('A pass cap does not cap waiting time');
  const e=E[2];
  for(const [j,id]of [9970,9972].entries()){
   const c=colors[j],y=356+j*234,a=e.rule.short.find(z=>z.id===id),v=e.rule.guard.find(z=>z.id===id);
   b('pair'+j,303,y,65,'#'+id,c);
   b('before'+j,638,y,64,ms(a.wait,2),P);
   arrow('swap'+j,835,y,961,y,M,4.7);
   b('after'+j,1192,y,64,ms(v.wait,2),T);
  }
  word('k1',638,227,47,'Short',P);word('k2',1192,227,47,'Guard',T);
  note('Actual tradeoff in the replay, not a time guarantee',765);
 }
 if(n===35||n===36){
  const max=n===36?0:k, f0=D.s.short,g0=D.s.guard,items=max?[f0.passed,g0.passed]:[f0.npass,g0.npass];
  title(max?'Maximum passes suffered by one request':'Requests passed at least once');
  const x=393,w=827,scale=max?500:3000;
  for(let j=0;j<2;j++){
   const c=j?T:P,y=350+214*j;
   b('rule'+j,x-64,y,59,j?'Guard':'Short',c,'right');
   box('bg'+j,x,y-40,w,80,Q);
   box('v'+j,x,y-40,items[j]*w/scale,80,c,.85);
   b('value'+j,1411,y,60,F0(items[j]),c,'right');
  }
  note(n===36?'The cap limits depth, not incidence':'9,683 conversation requests',n===36?745:694,Y);
 }
 if(n===37||n===39){
  const isGrid=n===39,set=isGrid?k:1;
  title(isGrid?'Which settings lowered Short’s p99?':'The p99 gains are not universal');
  const w=174,x=401,cols=[1,4,8,16,32];
  for(let i=0;i<cols.length;i++){
   const at=x+i*w;word('w'+i,at,258,60,String(cols[i]),I);
  }
  for(let j=0;j<2;j++){
   const kind=j?'code':'conv', y=404+j*185;
   b('data'+j,310,y,50,j?'Code':'Conversation',M,'right');
   for(let i=0;i<cols.length;i++){
    const b0=WAITS.scan.find(a=>a[0]===kind&&a[1]===cols[i]&&a[2]===[6,8,9][set]),c=b0[4]?T:P;
    box('mark'+j+i,x+i*w-45,y-27,90,54,c,.86);
    word('flag'+j+i,x+i*w,y,36,b0[4]?'Lower':'Not lower',B,'center',600);
   }
  }
  note('Generated-token weight; calibration load '+[60,80,90][set]+'%',695,Y);
 }
}
function endPhases(n){
 if(n===40){
  title('Does equal drain follow if idling is allowed?',104,57);
  const x=351,y=381,w=949,cut=395,gap=167;
  box('past',x,y,cut,64,T,.85);box('future',x+cut+gap,y,w-cut-gap,64,P,.85);
  line('idle',x+cut,y+35,x+cut+gap,y+35,M,4.5);
  word('gap',x+cut+gap/2,y+123,46,'Idle with work ready',M);
  note('Same work and arrival stream; changed lane rule',688);
 }
 if(n===41){
  title('Where the invariant applies');
  word('1',246,315,61,'One fixed work rate.',T,'left');
  word('2',246,487,61,'No idle time with ready work.',P,'left');
  word('3',246,649,61,'No order-dependent setup or work.',Y,'left');
 }
 if(n===42){
  title('Where real serving is different');
  word('1',256,314,56,'Prompt processing and generation',T,'left');
  word('2',256,472,56,'Batching and iteration preemption',P,'left');
  word('3',256,629,56,'Client-level service fairness',S,'left');
 }
 if(n===43){
  title('Ask what “better” measures');
  b('1',230,305,58,'Less summed time waiting?',T,'left');
  b('2',230,475,58,'A shorter extreme wait?',P,'left');
  b('3',230,645,58,'A bound on passes?',Y,'left');
 }
}
function render(n,k){
 book=new Map();gate=0;
 if(n===1||n===45)front(n);
 else if(n===2||n===9||n===10||n===14||n===15)caseInputs(n,n===14||n===15?1:0);
 else if(n===3)model(k);
 else if(n>=4&&n<=8)fixedCards(n,k);
 else if(n===11||n===12||n===16||n===17||n===44)actual(n,k);
 else if(n===13)law();
 else if(n>=18&&n<=20)snapshot(n,k);
 else if(n===21||n===22)work(n,k);
 else if(n>=23&&n<=25||n===38)aggregate(n,k);
 else if(n===26)tails();
 else if(n>=27&&n<=33)fairness(n,k);
 else if(n>=34&&n<=37||n===39)results(n,k);
 else if(n>=40&&n<=43)endPhases(n);
 return book;
}
window.Lesson={holds:45,controls,votes,render};
})();
