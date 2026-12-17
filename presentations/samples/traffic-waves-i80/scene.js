(() => {
'use strict';
const source=window.ROAD;
const C={ink:'#f2f0e9',muted:'#bdbbb5',rule:'#494946',teal:'#86d8ca',gold:'#ffd54a',pink:'#f4b3d3',red:'#ff897b',ground:'#111111',dim:'#758482',pale:'#dad8cf',cool:'#38635f'};
const {ink,muted,rule,teal,gold,pink,red,ground,dim,pale,cool}=C;
const sum=x=>x.reduce((a,b)=>a+b,0), mean=x=>sum(x)/x.length, abs=Math.abs;
const clip=(a,l=0,h=1)=>Math.min(h,Math.max(l,a)), lerp=(a,b,z)=>a+(b-a)*z;
const vfmt=(x,d=1)=>Math.abs(x).toFixed(d);
const num=(x,d=1)=>Number(x).toFixed(d).replace('-','−');
const signed=(x,d=1)=>(x>0?'+':'')+num(x,d);
const clock=(t,ip=1)=>num(t/10,ip)+' s';
const ticks=(lo,hi,step=1)=>Array.from({length:Math.floor((hi-lo)/step)+1},(_,i)=>lo+step*i);
const anchor=a=>[mean(a.map(x=>x[1])),mean(a.map(x=>x[2]))];
function fit(A){
 const [t,x]=anchor(A),b=10*sum(A.map(m=>(m[1]-t)*(m[2]-x)))/sum(A.map(m=>(m[1]-t)**2));
 return {t,x,b};
}
const forecast=(F,t)=>F.x+F.b*(t-F.t)/10;
const errors=(F,A)=>A.map(([u,t,x])=>forecast(F,t)-x);
const readPath=([id,t,x,...d])=>{
 let a=[x+1100000];
 for(const gap of d)a.push(a.at(-1)+gap);
 const ft=i=>a[i-t]/1000;
 return {id,t,last:t+d.length,ft,sec:i=>(ft(i+10)-ft(i-10))/2};
}
const tracks=source.tracks.map(readPath);
const track=id=>tracks.find(x=>x.id===id);
const ret=track(748),lead=track(716),locus=source.marks,T=fit(locus),all=source.components[0],A=fit(all),later=source.later;
const known=later.slice(0,23),test=later.slice(23),[tm,xm]=anchor(known),frozen={t:tm,x:xm,b:A.b},still={...frozen,b:0},trueFit=fit(later);
const secant={t:locus[0][1],x:locus[0][2],b:(locus.at(-1)[2]-locus[0][2])*10/(locus.at(-1)[1]-locus[0][1])};
const byTag=Object.fromEntries(Object.entries(source.cells).map(([tag,list])=>[tag,list.map(readPath)]));
function count(key,t,lo=1100,hi=1300){
 const list=byTag[key], start=key==='022'?150:300,inside=x=>x>=lo&&x<hi;
 const inTimes=[],outTimes=[],enter=[],leave=[];
 for(const a of list)for(let i=start+1;i<=t;i++){
  const p=a.ft(i-1),q=a.ft(i);
  if(p<lo&&q>=lo)inTimes.push(i);
  if(p<hi&&q>=hi)outTimes.push(i);
  if(inside(q)&&!isFinite(p))enter.push(i);
  if(inside(p)&&!isFinite(q))leave.push(i);
 }
 const at=i=>list.filter(a=>inside(a.ft(i)));
 return {initial:at(start).length,end:at(t).length,inTimes,outTimes,arrive:inTimes.length,exit:outTimes.length,side:enter.length-leave.length};
}
const dropped=Array.from({length:all.length-4},(_,j)=>fit(all.filter((_,i)=>i<j||i>=j+5)).b);
const rows=[0,1,2,4].map(w=>source.variants.find(z=>z[0]===15&&z[1]===w));
const variants=q=>source.variants.find(r=>r[1]===2&&r[0]===q)[2];
const between=(v,a,b)=>v>=a&&v<=b;
let Q=[],phrase=[],math=[],description='',ctr=0;
const push=(kind,k,coords,color=ink,val='',data={})=>{
 const o={kind,k:k||('z'+(++ctr)),a:coords,c:color,v:val,d:data};Q.push(o);
 if(kind==='text')phrase.push(val);
 return o;
};
const text=(k,w,x,y,s=36,col=ink,align='center',weight=400)=>push('text',k,[x,y,s],col,String(w),{align,weight});
const eq=(k,v,x,y,s=52)=>{math.push({k,v,x,y,s})};
const L=(k,x,y,X,Y,w=2,c=rule,dash=[])=>push('line',k,[x,y,X,Y,w],c,'',{dash});
const R=(k,x,y,w,h,c=rule,r=3)=>push('box',k,[x,y,w,h,r],c);
const dot=(k,x,y,r=6,c=teal)=>push('dot',k,[x,y,r],c);
const pin=(k,x,y,r=10,c=gold,w=4)=>push('ring',k,[x,y,r,w],c);
const arr=(k,x,y,X,Y,c=ink,w=5,sz=16)=>push('arrow',k,[x,y,X,Y,w,sz],c);
const path=(k,coords,c=teal,w=4,dash=[])=>push('curve',k,[],c,'',{coords,w,dash});
const auto=(k,x,y,size=24,hue=teal,special=false)=>push('car',k,[x,y,size],hue,'',{special});
const label=(k,t,x,y,s=32,c=muted,align='center')=>text(k,t,x,y,s,c,align);
const emph=(k,t,x,y,s=52,c=ink,align='center')=>text(k,t,x,y,s,c,align,600);
const query=(s)=>text('question',s,800,112,58,ink,'center');
function road(k,y,X,min,max,size=100,style=0){
 push('road',k,[X(min),y,X(max),size,style],ground);
}
function ruler(k,y,X,values,down=true){
 L(k+'-r',X(values[0]),y,X(values.at(-1)),y,2,dim);
 for(const v of values){const x=X(v);L(k+'r'+v,x,y-8,x,y+8,3,pale);label(k+'n'+v,v+' ft',x,y+(down?37:-37),30)}
}
function axis(key,lo,hi,t0,t1,xs,ys,opts={}){
 const {l=190,r=1450,a=194,b=665,origin='17:02',legend=true}=opts;
 const X=f=>l+(r-l)*(f-lo)/(hi-lo),Y=t=>a+(b-a)*(t-t0)/(t1-t0);
 for(const v of xs){
  const x=X(v);L(key+'g'+v,x,a,x,b,1.5,'#363938');label(key+'a'+v,v+' ft',x,a-35,28);
 }
 for(const v of ys){const y=Y(v);L(key+'h'+v,l,y,r,y,1.5,'#363938');label(key+'v'+v,clock(v,v%10?1:0),l-25,y,29,muted,'right')}
 L(key+'e',l,a,r,a,2,dim);L(key+'t',l,a,l,b,2,dim);
 if(legend){label(key+'clock','Time from '+origin,l,a-93,29,pale,'left');label(key+'dir','Downstream',r-111,a-93,29,pale,'right');arr(key+'dr',r-93,a-93,r,a-93,pale,3,11)}
 return {X,Y,l,r,a,b,lo,hi,t0,t1};
}
function lineFit(key,f,Z,c=gold,w=4,dash=[],low=Z.t0,high=Z.t1){
 if(f.b){
  let aa=f.t+10*(Z.lo-f.x)/f.b,bb=f.t+10*(Z.hi-f.x)/f.b;
  low=Math.max(low,Math.min(aa,bb));high=Math.min(high,Math.max(aa,bb));
 }
 if(low<=high)L(key,Z.X(forecast(f,low)),Z.Y(low),Z.X(forecast(f,high)),Z.Y(high),w,c,dash);
}
function events(key,Z,m,rad=8,col=gold){
 for(const [id,t,x]of m)pin('d'+id+':'+t,Z.X(x),Z.Y(t),rad,col,rad<=5?2.3:3.6);
}
function trajectories(Z,upto=Z.t1,which=748,quiet=false){
 for(const u of tracks){
  const pts=[];
  for(let t=Math.max(u.t,Z.t0);t<=Math.min(u.last,upto);t++){
   let p=u.ft(t);if(between(p,Z.lo,Z.hi))pts.push([Z.X(p),Z.Y(t)]);
  }
  if(pts.length)path('trajectory'+u.id,pts,which===u.id?teal:quiet?'#455251':'#6f8380',which===u.id?5:3);
 }
}
const X0=f=>185+(f-600)*1.235;
function atlas(n,s){
 if(n===1||n===2){
  const cover=n===1,x=cover?f=>800+(f-ret.ft(150))*5.5:X0,y=cover?519:444;
  if(cover)push('paper','grain',[1600,900],ground);
  road('lane',y,x,cover?747:568,cover?1110:1700,cover?198:124,cover?1:0);
  for(const u of tracks){
   const p=x(u.ft(150));auto('a'+u.id,p,y,cover?101:24,u.id===748?teal:cover?'#aebbb7':pale,u.id===748);
  }
  if(cover){text('cover','Traffic waves on I-80',800,199,104,ink,'center');}
  else{
   ruler('wide',566,x,[600,800,1000,1200,1400,1600]);
   label('origin','15 s after 17:02',185,221,34,pale,'left');
   const a=x(ret.ft(150));L('nose',a,y-25,a,313,2.5,teal);
   dot('nose748',a,y,6,teal);
   emph('twin','748',a,277,47,teal);
   label('travel','Downstream',1297,221,34,pale,'right');arr('down',1321,221,1420,221,pale,4,12);
   text('read748',num(ret.ft(150))+' ft',a,680,45,teal);
  }
  description=cover?'A twin-striped car is centered among neighbors in a reconstructed lane.':'Front-center positions of ten selected neighbors. Car 748 is marked by twin stripes.';
 }else if(n===3){
  const t=s.track;
  for(const [i,when,y]of [[0,150,260],[1,t,540]]){
   road(i?'now':'lane',y,X0,568,1700,108);
   for(const u of tracks)auto((i?'b':'a')+u.id,X0(u.ft(when)),y,24,u.id===748?teal:pale,u.id===748);
   text('clock'+i,clock(when),107,y,33,pale);
   const x=X0(ret.ft(when));dot('focus'+i,x,y,6,teal);L('stem'+i,x,y+17,x,y+70,2,teal);
   text('d'+i,num(ret.ft(when))+' ft',x,y+105,37,teal);
  }
  ruler('wide',147,X0,[600,800,1000,1200,1400,1600],false);
  description='Two readings of the same lane, the initial one held fixed. The striped front is car 748.';
 }else if(n===4){
  const z=axis('road',600,1660,150,350,[600,800,1000,1200,1400,1600],[150,200,250,300,350],{l:185,r:1494,a:210,b:698});
  for(const u of tracks)for(let i=0;i<=20;i++){const t=150+10*i;auto((i===0?'a':i===20?'b':'micro'+i)+u.id,z.X(u.ft(t)),z.Y(t),16,u.id===748?teal:'#697674',u.id===748)}
  trajectories(z);
  label('twin','748',z.X(ret.ft(350)),758,38,teal,'center');
  description='Time increases downward. Each trace moves to the right. The same striped car remains turquoise.';
 }else{
  const Xd=f=>178+(f-600)*1.117;
  ruler('wide',184,Xd,[600,800,1000,1200,1400,1600],false);
  label('span','15 to 35 s',185,69,34,pale,'left');
  for(let i=0;i<tracks.length;i++){
    const u=tracks[i],y=233+i*47,x=Xd(u.ft(150)),end=Xd(u.ft(350)),col=u.id===748?teal:pale;
    label('identity'+u.id,u.id,115,y,27,col,'right');pin('a0'+i,x,y,6,col,3);arr('trajectory'+u.id,x+8,y,end,y,col,4,12);
    text('number'+i,signed(u.ft(350)-u.ft(150))+' ft',1492,y,29,col);
  }
  emph('steps','2,000 of 2,000 recorded steps went downstream.',800,777,43,ink);
  description='Every recorded difference for these ten front centers is positive; the end-to-end advances are shown separately.';
 }
}
function lens(n,s){
 const start=n===6||n===7;
 if(start){
  const map=x=>250+(x-1152)*28;
  const xa=ret.ft(248),xb=ret.ft(268),xc=ret.ft(258);
  const trackY=375;
  label('identity748','748',map(xc),94,37,teal,'center');
  for(const [t,x] of [[248,xa],[258,xc],[268,xb]]){
   const xp=map(x);L('t'+t,xp,222,xp,422,2,rule,[7,7]);
   text('seconds'+t,clock(t),xp,178,36,muted);
   if(t!==258)text('feet'+t,num(x,3)+' ft',xp,472,42,ink);
  }
  road('micro',trackY,map,1148,1193,94);
  for(let t=248;t<=268;t++)dot('secpt'+t,map(ret.ft(t)),trackY,4.5,dim);
  for(let t of [248,268])pin('secend'+t,map(ret.ft(t)),trackY,12,teal,4);
  auto('a748',map(xc),trackY,101,teal,true);
  dot('front',map(xc),trackY,6,ink);
  L('left',map(xa),269,map(xb),269,3,teal);L('la',map(xa),250,map(xa),288,3,teal);L('lb',map(xb),250,map(xb),288,3,teal);
  if(n===6)eq('secant','\\bar v(t)=\\dfrac{x(t+1\\,\\mathrm{s})-x(t-1\\,\\mathrm{s})}{2\\,\\mathrm{s}}',800,647,48);
  if(n===7)eq('math','\\dfrac{1186.822-1156.948}{2}\\,\\mathrm{ft/s}=14.937\\,\\mathrm{ft/s}',800,647,46);
  description='Three recorded positions of car 748. The ring at each end marks one second from the center.';
  return;
 }
 if(n<=10){
  const lo=248,hi=267,LX=172,RX=1428,base=425,X=t=>LX+(RX-LX)*(t-lo)/(hi-lo),Y=v=>base-(v-15)*33;
  const limit=n===10?s.deadline-10:n===9?267:258;
  L('crit',149,base,1488,base,3,gold,[10,8]);
  text('threshold','15 ft/s',142,base,31,gold,'right');
  for(let t=248;t<=267;t++){
   const x=X(t),v=ret.sec(t),y=Y(v),on=n===8?t===257||t===258:t<=limit;
   const k='s'+t;
   L('tick'+t,x,606,x,616,2,dim);
   if(on){
    L('stem'+t,x,base,x,y,3.5,v>=15?teal:pink);
    dot(k,x,y,9,v>=15?teal:pink);
    if(t===258)pin('m258',x,y,19,gold,4);
   }else if(n===10)pin('waiting'+t,x,583,5,dim,2);
  }
  L('ruler',LX,606,RX,606,2,rule);
  if(n===8){
    for(let t of [257,258]){
     const x=X(t),v=ret.sec(t),off=t===257?-228:228,xx=x+off;
     L('vlink'+t,x,Y(v)+(t===257?-14:24),xx,t===257?261:518,2,dim);
     text('speed'+t,num(v,3)+' ft/s',xx,t===257?211:555,46,t===257?teal:pink);
     L('u'+t,x,620,xx,680,2,dim);
     text('seconds'+t,clock(t),xx,726,42);
    }
  }else{
   for(const t of [248,258,267])text('seconds'+t,clock(t),X(t),650,31,t===258?gold:muted);
   text('before',(n===10&&limit<257?(Math.max(0,limit-247)+' of '):'')+'10 at or above',X(252.5),143,44,teal,'center');
   const lows=clip(limit-257,0,10);text('after',lows+' of 10 below',X(262.5),143,44,pink,'center');
   if(n===9)text('rate','10 readings per second',800,764,37,muted,'center');
   else{const ok=s.deadline>=277;text('latest','Positions through '+clock(s.deadline),800,60,40,ink,'center');text('verdict',ok?'Crossing confirmed':'Not yet confirmed',800,730,36,ok?gold:pale,'center');}
  }
  description='For 748, supported speeds above the line are turquoise; those below are pink. The highlighted center is 25.8 s.';
  return;
 }
 const x=X0(ret.ft(258));
 road('lane',410,X0,568,1690,118);ruler('wide',541,X0,[600,800,1000,1200,1400,1600]);
 for(const u of tracks)auto('a'+u.id,X0(u.ft(258)),410,25,u.id===748?teal:pale,u.id===748);
 pin('m258',x,410,17,gold);L('loc',x,385,x,255,3,gold);
 emph('from','748',x,207,45,teal);
 text('seconds258',clock(258),x-166,674,45,ink);text('pos',num(ret.ft(258),3)+' ft',x+134,674,44,gold);
 description='Only the recorded front of 748 at this instant receives the ring.';
}
function twoRules(n,s){
 const left=locus[0],right=locus.at(-1);
 if(n===12||n===13){
  if(n===13)query('Where will the last 15 ft/s crossing lie?');
  const t=163,xx=X0(left[2]);road('lane',414,X0,568,1690,116);
  for(const u of tracks)auto('a'+u.id,X0(u.ft(t)),414,26,u.id===716?teal:u.id===748?'#83a49f':pale,u.id===748);
  pin('d716:163',xx,414,17,gold);
  L('spot',xx,390,xx,307,3,gold);
  emph('lead','716',xx,266,44,teal);
  ruler('wide',552,X0,[600,800,1000,1200,1400,1600]);
  text('start','16.3 s',191,266,38,pale,'left');
  text('originC','First of ten, at '+num(left[2])+' ft',xx,671,36,gold,'center'); 
  description='A ring and a tracked front coincide at the start of the selected interval. Travel is to the right.';
 }else if(n===14){
  const t=s.cross,Z=axis('trace',600,1660,163,335,[600,800,1000,1200,1400,1600],[163,200,250,300,335],{l:185,r:1494,a:183,b:617});
  trajectories(Z,t,716,true);
  for(const u of tracks){const x=Z.X(u.ft(t)),y=Z.Y(t);auto('a'+u.id,x,y,23,u.id===716?teal:pale,u.id===748);}
  const shown=locus.filter(z=>z[1]<=t);
  for(const [id,tick,x]of shown)pin('d'+id+':'+tick,Z.X(x),Z.Y(tick),10,gold,3.6);
  text('stampTime',clock(t),272,708,39,pale);
  text('stampCount',shown.length+' of 10 crossings',798,708,37,gold,'center');
  text('stampID','Most recent: '+shown.at(-1)[0],1298,708,34,ink,'center'); 
  description='Time increases down. The turquoise front is car 716. Each hollow circle is a separate qualifying crossing.';
 }else if(n===15||n===53){
  const X=x=>161+2.02*(x-1000),origin=X(left[2]),v=X(lead.ft(335)),e=X(right[2]);
  ruler('close',218,X,[1000,1100,1200,1300,1400,1500,1600],false);
  text('spanTime','I-80 lane 2 from 16.3 to 33.5 s',800,88,42,pale,'center');
  L('paired',origin,250,origin,710,2,muted,[7,7]);
  pin('second-start',origin,354,12,gold);pin('d716:163',origin,608,12,gold);
  auto('a716',v,313,53,teal,false);L('end716',v,313,v,354,2,teal);dot('tip716',v,354,6,teal);arr('carSpan',origin+15,354,v-6,354,teal,6,19);
  pin('d784:335',e,608,13,gold);arr('waveSpan',origin-15,608,e+15,608,gold,6,19);
  text('carLabel','Car 716',204,354,45,ink,'left');
  text('eventLabel','15 ft/s crossings on 716 and 784',1480,608,39,ink,'right');
  emph('dCar',signed(lead.ft(335)-left[2],1)+' ft',(origin+v)/2,294,47,teal);
  emph('dEvent',signed(right[2]-left[2],1)+' ft',(origin+e)/2,546,47,gold);
  if(n===53)emph('distinction','The pattern moved upstream. All ten cars moved downstream.',800,749,42,ink);
  description='Two arrows start at one position and point opposite ways. The same car moves right; crossing locations move left.';
 }else{
  const z=axis('sec',1030,1350,150,350,[1050,1150,1250,1350],[163,200,250,300,335],{l:175,r:1002,a:205,b:679});
  lineFit('endpoint',secant,z,pink,4,[11,8],163,335);events('outer',z,[left,right]);
  if(n===16){
   label('change','Two crossings',1284,256,40,pale,'center');
   eq('rate','\\frac{-202.068\\,\\mathrm{ft}}{17.2\\,\\mathrm{s}}',1284,426,46);
   emph('endpointv',signed(secant.b,2)+' ft/s',1284,608,55,pink);
  }else{
   for(const [u,t,x]of locus.slice(1,-1))L('err'+u,z.X(x),z.Y(t),z.X(forecast(secant,t)),z.Y(t),5,red);
   events('inner',z,locus.slice(1,-1));
   label('which','Position miss',1280,324,40,pale,'center');
   const t=203,x=forecast(secant,t);
   const m=locus.find(a=>a[1]===t);
   L('leadErr',1036,z.Y(t),z.X(m[2])+16,z.Y(t),2,dim,[5,7]);
   emph('miss',num(abs(x-m[2]),1)+' ft',1280,416,55,red);
  }
  description='Only the extreme marks determine the dashed endpoint line. Horizontal gaps compare positions at the same known time.';
 }
}
function model(n,s){
 const z=axis('model',990,1410,150,350,[1000,1100,1200,1300,1400],[163,200,250,300,335],{l:171,r:942,a:191,b:640});
 const f=n===18?{...T,b:s.slope}:T;
 if(n===20)lineFit('endpointAgain',secant,z,pink,4,[9,8],163,335);
 lineFit('pivot-line',f,z,teal,4,[],163,335);
 for(const [u,t,x] of locus)L('errFit'+u,z.X(x),z.Y(t),z.X(clip(forecast(f,t),z.lo,z.hi)),z.Y(t),4,red);
 events('fitDot',z,locus,9,ink);
 if(n!==20){const x=z.X(f.x),y=z.Y(f.t);pin('pivot',x,y,15,teal,3);dot('center',x,y,5,teal)}
 if(n===18){
  label('fitRate','Trial slope',1260,201,36,muted,'center');
  emph('trial',signed(f.b,1)+' ft/s',1260,274,58,teal);
  label('fitLoss','RMS position miss',1260,430,36,muted,'center');
  emph('rmse',num(Math.sqrt(mean(errors(f,locus).map(x=>x*x))),2)+' ft',1260,503,58,red);
  label('fixed','Pivot at mean time and position',800,716,32,pale,'center');
 }else if(n===19){
  eq('least','b=\\frac{\\sum (t_i-\\bar t)(x_i-\\bar x)}{\\sum (t_i-\\bar t)^2}',1255,289,39);
  emph('v10',signed(T.b,2)+' ft/s',1255,515,63,teal);
  eq('fiterror','\\min_b\\;\\sum_i [x_i-\\bar x-b(t_i-\\bar t)]^2',800,763,36);
 }else{
  for(const [i,k,v,c] of [[0,'Two endpoints',secant.b,pink],[1,'All ten crossings',T.b,teal]]){
    let y=234+i*232;L('tag'+i,1194,y-50,1318,y-50,5,c,i?[]:[10,7]);
    label('what'+i,k,1256,y,37,pale,'center');
    emph('v'+i,signed(v,2)+' ft/s',1256,y+79,57,c);
  }
 }
 description='On a position-time diagram, the estimate changes the horizontal misses; all ten circles are fixed.';
}
function selection(n,s){
 const show=n===22,part=n===24;
 const z=axis(show?'selectionDetail':'selection',show?960:0,show?1530:1700,show?90:0,show?390:1800,show?[1000,1150,1300,1450]:[0,400,800,1200,1600],show?[100,150,200,250,300,350]:[0,300,600,900,1200,1500,1800],{l:182,r:part||show?1020:1440,a:197,b:653});
 const has=([u,t,x])=>between(t,z.t0,z.t1)&&between(x,z.lo,z.hi);
 const basePoint=locus[5],rangeMark=([u,t,x])=>abs(t-basePoint[1])<=40&&abs(x-basePoint[2])<=100;
 if(show){
  const [u,t,x]=basePoint,l=z.X(x-100),r=z.X(x+100),a=z.Y(t-40),b=z.Y(t+40);
  R('window',l,a,r-l,b-a,'#203f3c',0);
  for(const [k,U,V,W,Y] of [['t',l,a,r,a],['b',l,b,r,b],['l',l,a,l,b],['r',r,a,r,b]])L('box'+k,U,V,W,Y,2,teal,[7,5]);
  for(const m of all.filter(rangeMark))L('link'+m[0],z.X(x),z.Y(t),z.X(m[2]),z.Y(m[1]),3,teal);
  eq('time-window','|\\Delta t|\\leq 4\\,\\mathrm{s}',1293,283,43);
  eq('position-window','|\\Delta x|\\leq100\\,\\mathrm{ft}',1293,434,40);
  label('anchorLabel','Centered on 748',1293,576,34,muted,'center');
 }
 for(const [i,g] of source.components.entries()){
  if(n>=23&&i===0){
   for(const [k,[u,t,x]] of g.entries())for(const [v,t2,x2] of g.slice(k+1))if(abs(t-t2)<=40&&abs(x-x2)<=100)L('join'+u+'-'+v,z.X(x),z.Y(t),z.X(x2),z.Y(t2),2.5,cool);
  }
  for(const m of g.filter(has)){
   const [u,t,x]=m,k='d'+u+':'+t;
   if(show&&u===748&&t===258){dot(k,z.X(x),z.Y(t),4.3,teal);pin('anchor:'+k,z.X(x),z.Y(t),11,gold,5);}
   else dot(k,z.X(x),z.Y(t),show?7:i===0&&n>=23?5.9:4.3,show?(rangeMark(m)?teal:muted):n===21?teal:i===0?(between(t,150,350)?gold:teal):dim);
  }
 }
 if(n===21)text('total','154 crossings in lane 2',800,754,43,ink,'center');
 if(n===23){
  text('chains','26 groups',304,751,39,muted,'center');
  text('large','28 cars in the largest',793,751,39,teal,'center');
  text('small','10 in the 15–35 s crop',1270,751,36,gold,'center');
 }
 if(n===24){
  lineFit('whole',A,z,teal,3,[],all[0][1],all.at(-1)[1]);
  label('all','28 crossings',1282,204,35,pale,'center');
  emph('estimate',signed(A.b,2)+' ft/s',1282,277,53,teal);
  label('drops','Omit five in a row',1282,408,35,pale,'center');
  const xx=b=>1090+(b+13.5)*387/1.05;
  L('baseline',xx(-13.5),505,xx(-12.45),505,2,dim);
  dropped.forEach((v,i)=>dot('drop'+i,xx(v),503+(i%3-1)*16,5.5,pink));
  text('ends',num(Math.min(...dropped),2)+' to '+num(Math.max(...dropped),2)+' ft/s',1282,589,36,pink);
 }
 description='Every mark was selected without a sign requirement. Local proximity links can join multiple events into a group.';
}
function sensitivity(n,s){
 if(n<=26){
  const q=n===25?15:s.threshold;
  const m=variants(q),f=fit(m);
  const z=axis('sense',1010,1390,80,390,[1050,1150,1250,1350],[80,150,250,350,390],{l:177,r:987,a:194,b:635});
  trajectories(z,z.t1,0,true);events('sens',z,m,8,teal);lineFit('sensfit',f,z,teal,3,[10,6],Math.min(...m.map(x=>x[1])),Math.max(...m.map(x=>x[1])));
  label('qname','Speed threshold',1280,197,36,pale,'center');
  emph('q',q+' ft/s',1280,269,59,gold);
  text('matches',m.length+' of 10 matched',1280,396,37,ink,'center');
  if(m.length!==10)text('missing','No match for 727',1280,466,31,red,'center');
  emph('b',signed(f.b,2)+' ft/s',1280,559,47,teal);
  label('same','Same car within 4 s of its original crossing',800,715,34,muted,'center');
  description='Time runs down; the rings are the nearest qualifying down-crossings on the original cars. Only available positions are shown.';
 } else if(n<=28){
  const group=n===27?[12,15,18,20].map(q=>[q+' ft/s',variants(q)]):rows.map(([q,w,m])=>[w?w+' s secant':'Reported speed',m]);
  const T=n===27?'Speed threshold':'Speed estimate',xx=b=>1184+57*b;
  label('qname',T,90,180,33,pale,'left');
  label('slope-axis','Crossing slope',767,180,37,pale,'center');
  label('matched','Matched',1374,180,37,pale,'center');
  for(const b of [-14,-10,-6,-2,0]){L('barV'+b,xx(b),243,xx(b),650,2,rule);label('barLabel'+b,num(b,0),xx(b),694,30,muted);}
  for(const [i,[name,m]]of group.entries()){
   const y=286+107*i,b=fit(m).b,c=m.length===10?teal:pink;
   text('method'+i,name,128,y,36,ink,'left');
   arr('bar'+i,xx(0),y,xx(b),y,c,8,18);
   text('velocity'+i,signed(b,2)+' ft/s',xx(b)+45,y-30,33,c,'left');
   text('matches'+i,m.length+'/10',1374,y,38,c);
  }
  text('hold',n===27?'2 s secant':'15 ft/s threshold',800,778,35,pale,'center');
  description='Arrows have one zero-based scale. Retained observations can differ despite shared original IDs.';
 }else{
  const size=n===30?8:[1,2,4,8][s.grid],p=n===30?0:s.phase;
  const keep=source.loss.find(([h,phase])=>h===size&&phase===p/4)[2];
  const ids=locus.map(x=>x[0]);
  text('art','Artificial rounding to a '+size+' ft grid',800,112,56,ink,'center');
  text('offset','Grid offset: '+num(size*p/4,2)+' ft',800,219,36,pale,'center');
  ids.forEach((h,i)=>{
    const x=190+135*i;label('id'+h,h,x,329,32,muted,'center');
    pin('h'+h,x,408,33,keep.includes(h)?teal:rule,4);
    if(keep.includes(h))dot('in'+h,x,408,18,teal);
    else L('miss'+h,x-14,408,x+14,408,4,dim);
  });
  emph('count',keep.length+' of 10 matched',800,548,64,keep.length?teal:ink);
  if(n===29){label('bin','Grid spacing',512,704,32,pale,'center');label('phase','Grid offset',1088,704,32,pale,'center');}
  else emph('null','No matched crossings means no fitted slope.',800,713,49,gold);
  description='Filled rings are rematched crossings; empty rings with dashes have no match, not a zero speed.';
 }
}

function reconstruction(n,s){
 const z=axis;
 const e=errors(frozen,test),steady=errors(still,test);
 if(n===35||n===36){
  const single=n===35,start=single?22:23-s.visible;
  const X=v=>(single?232:230)+(single?3.78:2.71)*v;
  const Y=t=>single?417:212+411*(t-1200)/350;
  text('metric','Absolute position miss for the carried slope',800,89,48,ink,'center');
  const a=single?315:202,b=single?512:630;
  for(const v of [0,100,200,300]){
   L('magbar'+v,X(v),a,X(v),b,2,rule);label('mark'+v,v+' ft',X(v),a-47,32,pale);
  }
  if(!single)for(const t of [1200,1300,1400,1500]){
   L('magt'+t,X(0)-10,Y(t),X(300),Y(t),1.5,rule);
   label('magtv'+t,clock(t,0),X(0)-34,Y(t),29,muted,'right');
  }
  for(let i=start;i<23;i++){
   const y=Y(test[i][1]),v=abs(e[i]);
   L('resid'+i,X(0),y,X(v),y,single?8:3.5,teal);
   dot('mag'+i,X(v),y,single?14:6,teal);
  }
  if(single){
   label('measured',clock(test[22][1]),800,195,45,pale,'center');
   eq('magnitude','|\\widehat x-x|='+num(abs(e[22]))+'\\,\\mathrm{ft}',800,673,48);
  }else{
   label('sample','Crossings',1287,237,36,pale,'center');
   emph('admitted',s.visible+' of 23',1287,300,51,ink);
   label('meanabs','Mean absolute miss',1287,431,34,pale,'center');
   emph('mae',num(mean(e.slice(start).map(abs)))+' ft',1287,506,57,teal);
   label('span',start===22?clock(test[22][1]):num(test[start][1]/10)+' to '+clock(test[22][1]),800,703,36,pale,'center');
  }
  description='Each distance is absolute, with its own zero at the left. The side of the miss is hidden.';
  return;
 }
 if(n===37){
  const X=f=>410+f*1.49;
  text('unit','Mean absolute position miss over 23 crossings',800,120,48,ink,'center');
  for(const v of [0,200,400,600]){L('scale'+v,X(v),215,X(v),688,2,rule);label('v'+v,v+' ft',X(v),742,32);}
  for(const [j,set,labelTxt,c] of [[0,e,'Carried slope',teal],[1,steady,'Fixed place',pink]]){
   const v=mean(set.map(abs)),y=323+j*236;
   text('tag'+j,labelTxt,346,y,38,pale,'right');
   R('result'+j,X(0),y-26,X(v)-X(0),52,c,4);
   if(j===0){let a=0;for(const [i,d]of set.entries()){const b=a+abs(d)/set.length;L('resid'+i,X(a)+(i===0?4:0),y,X(b)-(i===22?4:0),y,4,teal);a=b}}
   emph('read'+j,num(v,1)+' ft',X(v)+29,y,43,c,'left');
  }
  description='Both bars start at zero; the fixed location has the larger mean miss.';
  return;
 }
 if(n===38){
  const y=x=>621-x*1.32,x=i=>250+i*51.2;
  text('resid','Carried slope: estimate minus observed position',800,97,47,ink,'center');
  for(let i of [0,100,200,300]){L('line'+i,212,y(i),1430,y(i),i?2:3,i?rule:muted);text('ft'+i,signed(i,0)+' ft',188,y(i),30,muted,'right');}
  e.forEach((v,i)=>{L('resid'+i,x(i),y(0),x(i),y(v),6,red);dot('pt'+i,x(i),y(v),8,red)});
  label('early','First',x(0),674,29,pale,'center');label('late','Last',x(22),674,29,pale,'center');
  emph('sign',e.filter(v=>v>0).length+' of '+e.length+' estimates land too far downstream.',800,773,46,gold);
  description='Every signed position error rises above zero, in test-time order.';
  return;
 }
 const screen=axis('later',350,1700,890,1570,[400,800,1200,1600],[900,1050,1200,1350,1500],{l:184,r:1090,a:190,b:630,origin:'17:07'});
 const {X,Y,l,r,a,b}=screen;
 const f=n===39?{...frozen,b:s.diagnose}:frozen;
 const tail=test.at(-1);
 if(n>=33){
  for(let j=0;j<test.length;j++){
   const [id,t,obs]=test[j],yy=Y(t);
   L('notch'+j,l-6,yy,l+13,yy,3,pale);
   if(n===39){
    L('resid'+j,X(obs),yy,X(forecast(f,t)),yy,2.8,red);
    dot('actual'+j,X(obs),yy,5.5,ink);
    pin('pred'+j,X(forecast(f,t)),yy,4.3,teal,2.3);
   }
  }
  if(n!==39)lineFit('fixed',still,screen,pink,3,[12,8],tm,tail[1]);
  lineFit('estimate',f,screen,teal,4,[10,5],tm,tail[1]);
  L('partition',l,Y(1199.5),r,Y(1199.5),2,dim,[6,7]);
 }
 for(const [id,t,x]of known){
  if(id===1612&&n===31)pin('repeat'+t,X(x),Y(t),9,pink,3);
  else dot('known'+t+':'+id,X(x),Y(t),6,pale);
 }
 if(n>=32){pin('anchor-half',X(xm),Y(tm),14,teal,3.5);dot('center-half',X(xm),Y(tm),4,teal);}
 if(n===31){
  emph('nmarks','46 crossings',1310,260,44,ink);
  text('nids','45 cars',1310,326,39,muted,'center');
  text('first','First 23 shown',1310,458,34,pale,'center');
  label('two','1612 crossed twice',1310,529,32,pink,'center');
 }else if(n===32){
  label('anchorpoint','First 23 crossings',1310,235,35,pale,'center');
  label('avg','Mean time',1310,341,29,muted);text('ta',clock(tm,2),1310,396,48,teal);
  label('avx','Mean position',1310,498,29,muted);text('xa',num(xm,1)+' ft',1310,550,48,teal);
 }else if(n===33||n===34){
  for(const [i,v,c] of [[0,'Fixed place',pink],[1,'Carried slope',teal]]){
   let y=219+i*179;L('seg'+i,1265,y,1362,y,4,c,[11,6]);label('legend'+i,v,1313,y+43,33,pale,'center');
   text('rate'+i,i?num(A.b,2)+' ft/s':'0 ft/s',1313,y+102,42,c);
  }
  label('hiddenTimes','23 given times',1313,608,33,ink,'center');
  if(n===34)emph('judge','Which has the smaller mean absolute miss?',800,693,45,ink);
  else label('member','The group was selected from the full recording.',800,754,40,ink,'center');
 }else{
  lineFit('refit',trueFit,screen,pink,3,[3,7],913,1543);
  const d=errors(f,test);
  label('retrospective','All 46 fitted',1310,191,33,pale,'center');
  text('new',num(trueFit.b,2)+' ft/s',1310,250,43,pink);
  label('anchored','Trial at old anchor',1310,360,32,pale,'center');
  text('trial',num(s.diagnose,2)+' ft/s',1310,416,42,teal);
  label('meanMiss','Mean signed miss',1310,534,31,pale,'center');
  text('signed',signed(mean(d),1)+' ft',1310,585,42,red);
  label('limit','Retrospective fit, not a forecast',800,714,36,ink,'center');
 }
 description='Known locations are ivory. The later clock is separate from the original recording window. Each notch is an observed time, not a measured position.';
}
function laneBand(key,y,vehicles,t,low=1100,high=1300,options={}){
 const X=x=>321+5.04*(x-1100),color=options.color||teal;
 road('r'+key,y,X,1072,1328,106);
 R('inside'+key,X(low),y-44,X(high)-X(low),88,'#1b3431',0);
 for(const bound of [low,high]){
  const x=X(bound);L('gate'+key+bound,x,y-78,x,y+78,4,ink);
  if(!options.noLegend)label('lim'+key+bound,bound+' ft',x,y-112,31,muted);
 }
 for(const u of vehicles){
  const x=u.ft(t);if(!between(x,1074,1327))continue;
  const inCell=x>=low&&x<high;
  const pop=options.follow===u.id;
  const c=pop?gold:inCell?color:dim;
  auto('car'+key+u.id,X(x),y,options.small?35:45,c,false);
  dot('pt'+key+u.id,X(x),y,4.5,ink);
  if(pop){
   if(options.pair){
    pin('front'+key,X(x),y,13,gold,3);dot('center'+key,X(x),y,5,ink);
    L('guide'+key,X(x),y-16,X(x),y-71,2.5,gold);
    text('hl'+key,num(x,3)+' ft',X(x),y-105,35,gold,'center');
    text('time'+key,clock(t),678,y-105,39,ink,'center');
   }else{L('guide'+key,X(x),y-24,X(x),y-66,2.5,gold);label('hl'+key,'1504',X(x),y-90,32,gold,'center');}
  }
 }
 if(options.lane)label('ln'+key,'Lane '+options.lane,131,y,30,pale,'right');
}
function tally(prefix,d,y,countSide=false){
 let data=[['At start',d.initial,muted],['In through 1100 ft',d.arrive,teal],['Out through 1300 ft',d.exit,pink],['Inside now',d.end,ink]];
 for(const [i,[name,v,c]]of data.entries()){
  let x=228+380*i;label(prefix+'lab'+i,name,x,y,31,pale,'center');
  emph(prefix+'n'+i,String(v),x,y+83,72,c);
 }
}
function gates(n,s){
 if(n>=40&&n<=43){
  const tag=n===43?'072':'022',t=({40:150,41:s.entry,42:s.count,43:300})[n],d=count(tag,t);
  text('laneTitle',clock(t)+' after '+(tag==='072'?'17:07':'17:02'),800,103,42,ink,'center');
  laneBand('gate',350,byTag[tag],t,1100,1300,{lane:2});
  if(n===40||n===43){
   text('inventory',d.end+' car fronts inside',800,575,55,teal,'center');
   eq('range','1100\\,\\mathrm{ft}\\le x<1300\\,\\mathrm{ft}',800,717,38);
  }else{
   tally('live',d,539);
   if(n===41)label('crossing','737 at '+num(track(737).ft(t),3)+' ft',800,722,34,ink,'center');
   else label('tick-clock',clock(t-150)+' elapsed',800,707,33,muted,'center');
  }
  description='Lane 2 in the half-open road interval. Gate labels refer to position; only the bright front points inside are counted.';
 }else if(n===44||n===45){
  const d=count('072',500);
  text('span','Lane 2 from 30 to 50 s after 17:07',800,90,41,pale,'center');
  text('initial','4 cars at the start',800,205,52,ink,'center');
  const X=t=>476+4.3*(t-300);
  for(const [i,times,c,what]of [[0,d.inTimes,teal,'In at 1100 ft'],[1,d.outTimes,pink,'Out at 1300 ft']]){
   const y=338+i*132;
   label('end'+i,what,404,y,36,pale,'right');
   L('lane'+i,X(300),y,X(500),y,3,rule);
   times.forEach((t,j)=>{L('t'+i+'/'+j,X(t),y-24,X(t),y+24,5,c);dot('p'+i+'/'+j,X(t),y-24,6,c)});
   emph('sum'+i,times.length,1436,y,57,c);
  }
  for(const t of [300,350,400,450,500])label('timeline'+t,clock(t,0),X(t),557,29,muted);
  if(n===45)emph('decision','Do these counts force exactly four at the end?',800,693,45,ink);
  description='Only entry and exit times through the two end gates are visible.';
 }else if(n===46||n===47){
  const t=n===46?500:421;
  text('lateStamp',clock(t)+' after 17:07',800,110,43,pale,'center');
  laneBand('late',376,byTag['072'],t,1100,1300,{lane:2,follow:n===47?1504:null});
  if(n===46){
   emph('finale','3 car fronts inside',800,576,58,ink);
   eq('deficit','3-(4+9-9)=-1',800,724,43);
  }else{
   emph('pos1504','1248.303 ft',800,600,55,gold);
   label('lastTrace','Last lane 2 record for 1504',800,716,39,pale,'center');
  }
  description='The recorded membership is shown only for lane 2.';
 }else if(n===48){
  const t=s.side,lane=t<422?2:3,point=byTag['07'+lane].find(u=>u.id===1504).ft(t);
  text('pairedID','Car 1504',800,69,48,gold,'center');
  laneBand('late',277,byTag['072'],421,1100,1300,{lane:2,follow:1504,pair:true});
  laneBand('l3',523,byTag['073'],422,1100,1300,{lane:3,follow:1504,color:pink,pair:true});
  const yy=lane===2?277:523,xx=321+5.04*(point-1100);
  arr('current',xx,yy+91,xx,yy+32,teal,5,15);
  text('assignment',clock(t)+' in lane '+lane+' at '+num(point,3)+' ft',800,697,38,teal,'center');
  description='Car 1504 has consecutive front samples in lane 2 at 42.1 seconds, 1248.303 feet, and lane 3 at 42.2 seconds, 1251.885 feet. The turquoise pointer follows an individual recorded sample only.';
 }else if(n===49||n===50||n===51){
  const lo=n===51?s.lo:1100,hi=n===51?s.hi:1300;
  const c2=count('072',500,lo,hi),c3=count('073',500,lo,hi);
  const both=Object.fromEntries(['initial','arrive','exit','side','end'].map(k=>[k,c2[k]+c3[k]]));
  const values=n===49?[['Lane 2',c2],['Lane 3',c3],['Together',both]]:n===50?[[['Lane 2','Lane 3','Both lanes'][s.region],[c2,c3,both][s.region]]]:[['Lane 2',c2],['Lane 3',c3]];
  for(const [i,[name,x]]of [['',160],['Start',435],['In',662],['Out',880],['Side',1105],['End',1370]].entries())if(name)label('head'+i,name,x,228,39,pale,'center');
  L('ledger',92,286,1488,286,2,rule);
  for(const [i,[name,d]]of values.entries()){
   const y=n===49?[353,473,638][i]:values.length===2?381+160*i:423;
   text(name==='Lane 2'?'lnlate':name==='Lane 3'?'lnl3':'name'+i,name,104,y,43,ink,'left');
   for(const [j,[v,x,c]]of [[String(d.initial),435,ink],['+'+d.arrive,662,teal],['−'+d.exit,880,pink],[name==='Together'&&d.side===0?'+0':signed(d.side,0),1105,gold],[String(d.end),1370,ink]].entries())emph('ledger'+i+'-'+j,v,x,y,64,c);
  }
  if(n===49){L('internal',1105,393,1105,433,3,gold,[6,6]);L('subtotal',92,548,1488,548,2,muted);label('internalID','The transfer of 1504 cancels across these two lanes.',800,755,40,pale,'center');}
  if(n===50){
   const pick=s.region===2?['072','073']:[['072','073'][s.region]];
   const final=pick.flatMap(k=>byTag[k].filter(u=>u.ft(500)>=lo&&u.ft(500)<hi).map(u=>u.id)).sort();
   label('ids','Final IDs: '+final.join(', '),800,633,39,pale,'center');
  }
  if(n===51){text('low','Entry at '+lo+' ft',524,699,38,teal);text('high','Exit at '+hi+' ft',1076,699,38,pink);}
  text('span','30 to 50 s after 17:07',800,99,41,ink,'center');
  description='Each row is one cell balance: starting members plus longitudinal entries, minus exits, plus net side exchanges gives ending members.';
 }else{
  const y=336;
  R('upper',260,158,1080,178,'#183632',5);R('lower',260,341,1080,178,'#382936',5);
  text('lnlate','Lane 2',311,246,46,teal,'left');
  text('lnl3','Lane 3',311,432,46,pink,'left');
  emph('inside','1504',689,234,42,ink);
  arr('flow',689,274,689,417,gold,8,22);
  emph('out','−1',1116,246,68,gold);
  emph('in','+1',1116,432,68,gold);
  eq('sum','\\Delta N_{2\\cup 3}=12-15+\\underbrace{(-1+1)}_{0}=-3',800,680,43);
  description='One transfer appears in two inventories with opposite signs. The arrow denotes the shared count, not a reconstructed vehicle path.';
 }
}
function compose(n,s,shield=false){
 if(shield&&n===14)s={...s,cross:163};
 Q=[];phrase=[];math=[];description='';ctr=0;
 if(n===0){
  const t=s.rewind;
  road('lane',413,X0,568,1690,116);ruler('wide',552,X0,[600,800,1000,1200,1400,1600]);
  for(const u of tracks)auto('a'+u.id,X0(u.ft(t)),413,26,u.id===716?teal:u.id===748?'#83a49f':pale,u.id===748);
  text('clock',clock(t),800,682,46,pale,'center');
 }
 else if(n<=5)atlas(n,s);
 else if(n<=11)lens(n,s);
 else if(n<=17)twoRules(n,s);
 else if(n<=20)model(n,s);
 else if(n<=24)selection(n,s);
 else if(n<=30)sensitivity(n,s);
 else if(n<=39)reconstruction(n,s);
 else if(n<=52)gates(n,s);
 else if(n===53)twoRules(n,s);
 if(shield){
  const safe={35:/^(metric|magbar|mark|measured)/,38:/^(line0|ft0|early|late)$/,46:/^(lateStamp|limlate|lnlate)/,48:/^(pairedID|rlate|insidelate|gatelate|limlate|carlate|ptlate|frontlate|centerlate|guidelate|hllate|timelate|lnlate)/};
  if(safe[n]){
   Q=Q.filter(o=>safe[n].test(o.k));phrase=Q.filter(o=>o.kind==='text').map(o=>o.v);
   math=[];description='';
  }
 }
 return {items:Q,words:phrase,math,description};
}
window.Chart={compose};
})();

