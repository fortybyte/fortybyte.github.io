'use strict';
(()=>{
const $=x=>document.getElementById(x), canvas=$('plot'), ctx=canvas.getContext('2d',{alpha:false}), stage=$('stage'),tools=$('tools'),math=$('math'),lab=$('lab'),sweep=$('sweep'),ballot=$('ballot'),refs=$('bibliography');
const {january:jan,profiles:[mar,apr,aug,sep]}=meter, first=jan[0];
const ink='#f2f0e9', teal='#86d8ca', gold='#ffd54a', pink='#f3a5ca', red='#ff8378', dim='#bdbbb5', dark='#111111', rule='#494946', fine='#383937';
const series=Array.from({length:24},(_,i)=>i), fmt=(v,dp=0)=>v.toLocaleString('en-US',{minimumFractionDigits:dp,maximumFractionDigits:dp}), plus=(v)=>v<0?'−'+fmt(-v):v>0?'+'+fmt(v):'0';
const sum=a=>a.reduce((n,x)=>n+x,0), max=a=>Math.max(...a), yr=t=>t===mar?'Mar 31':t===apr?'Apr 21':t===aug?'Aug 20':t===sep?'Sep 10':t===first?'Jan 1':'Jan '+(jan.indexOf(t)+1);
const tint=t=>t===apr||t===sep?pink:teal, tag=t=>yr(t).replace(' ',''), differences=t=>t.slice(1).map((n,i)=>n-t[i]);
const times=n=>String(n).padStart(2,'0')+':00', interval=(start,k)=>times(start)+'–'+times(start+k);
function runs(t,k) {
 let out=[sum(t.slice(0,k))];
 for(let i=k;i<t.length;i++)out.push(out[out.length-1]+t[i]-t[i-k]);
 return out;
}
const order=t=>series.slice().sort((i,j)=>t[j]-t[i]||i-j);
function at(t,k){
 const sorted=order(t), best=sorted.slice(0,k), any=sum(best.map(i=>t[i])), all=runs(t,k), run=max(all), start=all.indexOf(run);
 return {sorted,best,any,all,run,start,loss:any-run,end:start+k};
}
const product=(x,k)=>Number(x)*k, clip=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x)), mix=(x,y,f)=>x+(y-x)*f, smooth=f=>f*f*(3-2*f);
const R=(i,j)=>Array.from({length:j-i},(_,k)=>i+k), mwh=x=>fmt(x)+' MWh', mw=x=>fmt(x)+' MW';
const allRefs=TalkSources.collect(steps);
const sets={
 4:['Hours included',0,24,1,6,'h'],5:['Half-hour shift',0,8000,250,2000,'MW'],8:['Energy moved',0,12,1,0,'MWh'],
 14:['Later hour',1,23,1,21,'time'],23:['Start time',0,20,1,12,'time'],25:['Hours chosen',1,24,1,4,'h'],
 40:['Start time',0,13,1,10,'time'],44:['Hours chosen',1,24,1,11,'h'],49:['Run length',1,24,1,6,'h']
};
const votes={
 6:['Which day must have the higher hourly peak?','Mar 31','Apr 21','Not enough'],
 10:['Which day must have the higher hourly peak?','Mar 31','Apr 21','Not enough'],
 17:['Must four consecutive hours reach this sum?','Yes','No'],
 26:['Must the best 10-hour run include these nine?','Yes','No'],
 29:['Must Sep 10 have the higher hourly peak?','Yes','No'],
 37:['Who wins for 11 consecutive hours?','Aug 20','Sep 10','Not enough'],
 41:['Who wins for 12 consecutive hours?','Aug 20','Sep 10','Not enough'],
 47:['How much must the 7-hour run give up?','0 MWh','122 MWh','More']
};
const setup=Object.fromEntries(Object.entries(sets).map(([n,v])=>[n,v[4]])), selections={};
const count=steps.length+Math.ceil(allRefs.length/3);
let current=1, target=[], live=[], running=false, paused=false, cancel=0, start=0, stop=0, nowWidth=0, nowHeight=0, high=0, compact=false, mathData=null, words=[],ready=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const marks=new Set();
function add(k,kind,x,y,w,h,a,c,v,d){
 if(marks.has(k)) throw Error('Nonunique graphic '+k);
 marks.add(k);target.push({k,kind,x,y,w,h,a,c,v,d});
}
function tx(k,x,y,s,size=25,c=ink,align='center',maxW=900,bold=false){add(k+'|'+s,'text',x,y,size,maxW,1,c,String(s),{align,bold})}
function bar(k,x,y,w,h,c,a=1,d=0){add(k,'bar',x,y,w,h,a,c,null,d)}
function stroke(k,x,y,u,v,c=rule,w=1.25,dash=false,a=1){add(k,'line',x,y,u,v,a,c,null,{w,dash})}
function mark(k,x,y,r,c,square=false,a=1){add(k,'dot',x,y,r,r,a,c,null,square)}
function frame(k,x,y,w,h,c=gold,dash=false){add(k,'frame',x,y,w,h,1,c,null,dash)}
function tex(y,source,size=0.036){mathData={y,source,size}}
function ask(i){
 const q=votes[i][0];
 if(compact&&q.length>32){
  const core=q.slice(0,Math.ceil(q.length/2)+1),split=core.lastIndexOf(' ');
  tx('q1',500,29,q.slice(0,split),34,ink,'center',940,true);tx('q2',500,64,q.slice(split+1),34,ink,'center',940,true);
 }else tx('q',500,41,q,34,ink,'center',925,true)
}
function value(k,x,y,s,c=ink,w=415,size=45,al='center'){tx(k,x,y,s,size,c,al,w,true)}
function carrier(t,r,area=0){
 const yy=r===0?114:270;
 tx('nm'+r,55,yy,yr(t),24,tint(t),'left',160,true);value('n'+r,945,yy,mwh(sum(t)),tint(t),420,39,'right');
 const h=52, wid=890*sum(t)/(area||800000);
 for(let i=0;i<24;i++)bar('b'+(t===mar?'equal0':t===apr?'equal1':tag(t))+'/'+i,55+i*wid/24,yy+31,wid/24+.4,h,tint(t),.72);
}
function receipts(a,b){
 const m=Math.ceil(Math.max(sum(a),sum(b))/50000)*50000;
 carrier(a,0,m);carrier(b,1,m);tx('period',500,405,'24 hours each',23,dim,'center',750)
}
function xaxis(k,x,y,w,sorted=false,n=24,labels=true){
 stroke('ax'+k,x,y,x+w,y,rule,1.35);
 (n===24?[0,6,12,18,24]:[0,Math.floor(n/2),n]).forEach(i=>{
  const xx=x+(sorted?(i?i-.5:.5):i)/n*w, v=sorted?(i===0?'1':String(i)):String(i).padStart(2,'0');
  stroke('at'+k+i,xx,y,xx,y+7,dim,1.6);
  if(labels)tx('al'+k+i,xx,y+23,v,21,dim,'center',72);
 });
}
function arrow(k,x1,y1,x2,y2,c=gold){
 stroke(k+'i',x1,y1,x2,y2,c,2.6);
 const a=Math.atan2(y2-y1,x2-x1);
 for(let q of [-1,1])stroke(k+'s'+q,x2,y2,x2-10*Math.cos(a+.52*q),y2-10*Math.sin(a+.52*q),c,2.3)
}
function row(t,id,base,height,opts={}){
 const {scale=27000,selected=series,x=75,w=850,lift=0,sorted=false,axis=true,labels=true,c=tint(t),dimmed=.16,chosen=false,rankdots=[],range=null,guide=0}=opts;
 const key=id==='fixed'?tag(t):id;
 const dx=w/24, ids=sorted?order(t):series;
 for(let u=0;u<24;u++){
  const i=ids[u],z=x+u*dx, f=(t[i]-lift)/(scale-lift), hh=height*f, yes=selected.includes(i),fill=yes?c:c;
  bar('b'+key+'/'+i,z+1,base-hh,dx-2,hh,fill,yes?.64:dimmed,1);
  stroke('e'+key+'/'+i,z+1.8,base-hh,z+dx-1.8,base-hh,yes?c:dim,yes?2.7:1.1,false,yes?1:.44);
  if(rankdots.includes(i))mark('selected'+key+i,z+dx*.5,base-height-16,5.3,ink,c===pink);
 }
 if(range){
  const [s,k]=range;frame('win'+key,x+dx*s-1,base-height-4,dx*k+2,height+6,gold)
 }
 if(axis)xaxis('ab'+key,x,base,w,sorted,24,labels);
 if(guide){const y=base-height*((guide-lift)/(scale-lift));stroke('ref'+key,x,y,x+w,y,ink,1.9,true)}
 if(chosen!==false){const i=chosen,U=x+(ids.indexOf(i)+.5)*dx,Y=base-height*(t[i]-lift)/(scale-lift);mark('tip'+key,U,Y,5.5,gold,c===pink)}
}
function pair(a,b,opt={}){
 const {peak=false,rise=false,sc=27000,sorted=false,mode='',header=0,extra=false}=opt;
 for(const [r,t] of [a,b].entries()){
  const k=tag(t),c=tint(t),base=198+193*r+header,h=118-header*.2,xx=192,ww=731,dx=ww/24;
  const d=differences(t), ip=t.indexOf(max(t)), ir=d.indexOf(max(d))+1;
  const opts={x:xx,w:ww,scale:sc,sorted,labels:r===1,selected:rise?[ir-1,ir]:peak?[ip]:series,chosen:peak?ip:false,dimmed:.31};
  if(mode==='rank'){opts.selected=at(t,11).best;opts.rankdots=opts.selected;opts.dimmed=.14}
  row(t,'fixed',base,h,opts);
  tx('pairday'+k,40,base-h*.47,yr(t),25,c,'left',138,true);
  if(peak||rise){
   let j=rise?ir:ip;const X=xx+dx*(j+.5),val=rise?'+'+fmt(max(d))+' MW/h':mw(max(t));
   value('cmp'+k,xx,base-h-25,val,gold,330,30,'left');
   tx('cmpT'+k,xx+ww,base-h-25,rise?times(ir-1)+' to '+times(ir):interval(ip,1),23,ink,'right',300);
   if(rise){
    const Y=base-h*t[ir-1]/sc;stroke('rise1'+k,X-dx,Y,X,Y,ink,1.4,true);arrow('rise2'+k,X,Y+4,X,base-h*t[ir]/sc-4)
   }
  }else if(mode==='rank'){value('rankval'+k,xx+ww,base-h-44,mwh(at(t,11).any),ink,310,27,'right');tx('flex'+k,xx,base-h-44,'Best 11, gaps allowed',25,ink,'left',371)}
 }
 tx('axisbase',555,451,sorted?'Hour rank':'Hour starting in Pacific time',20,dim,'center',810)
}
function cost(t,k,y=182){
 const p=at(t,k),a=t[p.sorted[k-1]],b=t[p.sorted[k]];
 tx('a1',260,y-51,'Smallest included',23,teal,'center',400);
 value('a2',260,y,mwh(a),teal,415,38);
 tx('b1',740,y-51,'Largest excluded',23,pink,'center',400);
 value('b2',740,y,mwh(b),pink,415,38);
 stroke('h-ruler',495,y-60,495,y+19,rule,2)
}
function topCost(t,k,y){
 const p=at(t,k);
 row(t,'fixed',y,130,{sorted:true,selected:p.best,labels:false,scale:t===sep?42000:27500});
 const edge=75+850*k/24;
 stroke('cutoff',edge,y-150,edge,y+12,gold,3,true);
 tx('cut',edge-15,y-162,k===4?'Top 4':'Best 11, gaps allowed',23,ink,'right',k===4?160:364);
 tx('out',edge+15,y-162,'Other hours',23,dim,'left',270);
}
function rolling(t,k,s,y,id='fixed',h=133){
 row(t,id,y,h,{selected:R(s,s+k),range:[s,k],scale:t===sep||t===aug?42000:t===jan[8]?30000:27500});
 tx('time'+tag(t)+id,75,y-h-30,yr(t)+'   '+interval(s,k),23,tint(t),'left',420,true);
 value('power'+tag(t)+id,925,y-h-30,mwh(sum(t.slice(s,s+k))),ink,408,30,'right');
}
function walk(t,k,s,y,h,lo,hi,id='w',labels=true,finish=false){
 const u=at(t,k),a=u.all,dx=775/(a.length-1),x=150,c=tint(t);
 const sy=j=>y-h*(a[j]-lo)/(hi-lo);
 if(labels){
  stroke('walkaxis'+id,x,y,x+775,y,rule);
  [0,Math.floor((24-k)/2),24-k].forEach(i=>{tx('ws'+i+id,x+dx*i,y+23,String(i).padStart(2,'0'),18,dim,'center',62)});
  
  tx('walkU'+id,87,y-h/2,'MWh',20,dim,'center',110);tx('lo'+id,136,y,fmt(lo),20,dim,'right',120);tx('hi'+id,136,y-h,fmt(hi),20,dim,'right',120);stroke('tref'+id,150,y-h,925,y-h,fine,1,true)
 }
 for(let i=0;i<a.length;i++){
  if(i>0)stroke('curve'+id+i,x+dx*(i-1),sy(i-1),x+dx*i,sy(i),c,2.4,t===sep);
  mark('walkm'+id+i,x+dx*i,sy(i),s===i?6:3.5,s===i?gold:c,t===sep)
 }
 if(s!==null)stroke('v'+id,x+dx*s,sy(s)+7,x+dx*s,y,dim,1.5,true)
}
function scans(k){
 const a=at(aug,k),b=at(sep,k),lo=10000*Math.floor((Math.min(...a.all,...b.all)-2500)/10000),hi=10000*Math.ceil((Math.max(...a.all,...b.all)+1500)/10000);
 for(const [t,p,r] of [[aug,a,0],[sep,b,1]]){
  const x=r?745:255;
  tx('scanD'+r,x,53,yr(t)+'   '+interval(p.start,k),25,tint(t),'center',430,true);
  value('sum'+r,x,100,mwh(p.run),tint(t),428,36);
  walk(t,k,p.start,360,202,lo,hi,'scan'+r,r===0);
 }
 tx('scr',500,415,'Start of the '+k+'-hour run',23,ink,'center',900);
}
function pairMask(t,k,base,label,opts={}){
 const {chosen=at(t,k).best, sq=t===sep, c=tint(t), sumText=mwh(sum(chosen.map(i=>t[i]))),budget=true}=opts;
 const dx=840/24;
 tx('maskLabel'+tag(t),78,base-50,label,24,c,'left',513,true);if(budget)value('maskSum'+tag(t),920,base-50,sumText,ink,312,29,'right');
 series.forEach(j=>{
  const x=80+dx*(j+.5),on=chosen.includes(j);
  bar('seat'+tag(t)+j,x-15,base-20,30,40,c,on?.28:.065);
  if(on)mark('selected'+tag(t)+(t===aug&&k===11&&j===13?10:j),x,base,8,c,sq);
  else stroke('empty'+tag(t)+j,x-5,base,x+5,base,dim,1.7);
  if([0,6,12,18,23].includes(j))tx('clock'+tag(t)+j,x,base+40,String(j).padStart(2,'0'),18,dim,'center',55);
 })
}
function receiptBounds(k,yes){
 const maybe=k===11,run=maybe?393685:427168,ceil=maybe?393284:424872,top=maybe?393719:424872;
 const p=maybe?aug:sep,q=maybe?sep:aug;
 if(!yes){
  if(maybe){
   pairMask(sep,11,149,'Sep 10: best 11, gaps allowed');
   tx('cutq1',265,258,'Smallest included',22,pink,'center',405);
   value('cutq2',265,294,'34,074 MWh',ink,415,33);
   tx('cutq3',735,258,'Largest excluded',22,pink,'center',405);
   value('cutq4',735,294,'33,639 MWh',ink,415,33);
   pairMask(aug,11,397,'Aug 20: 13:00–24:00',{chosen:R(13,24)});
  }else{
   pairMask(sep,11,159,'Sep 10: 11:00–22:00',{chosen:R(11,22)});
   tx('extr',500,254,'10:00–11:00 adds 34,417 MWh',28,ink,'center',910,true);
   pairMask(aug,12,375,'Aug 20: best 12, gaps allowed');
  }
  return;
 }
 if(maybe)tex(65,'393{,}719-(34{,}074-33{,}639)=393{,}284',.033);
 else tex(65,'392{,}751+34{,}417=427{,}168',.034);
 const margin=maybe?900:3800,mid=(run+ceil)/2, x=v=>500+380*(v-mid)/margin;
 stroke('bridge',70,240,930,240,rule,2);
 bar('loRange',x(run),225,930-x(run),30,tint(p),.36);bar('hiRange',70,225,x(ceil)-70,30,tint(q),.36);
 stroke('loBar',x(run),200,x(run),275,tint(p),4);stroke('hiBar',x(ceil),200,x(ceil),275,tint(q),4);
 value('eq1',compact?455:x(ceil)-10,162,yr(q)+' ≤ '+mwh(ceil),tint(q),390,27,'right');
 value('eq2',compact?545:x(run)+10,315,yr(p)+' ≥ '+mwh(run),tint(p),390,27,'left');
 stroke('ineq',x(ceil),240,x(run),240,gold,3);
 value('cert',500,405,'At least '+mwh(run-ceil)+' ahead',gold,925,35)
}


function gallery(){
 const title=compact?68:55;
 for(let d=27;d>=0;d--){
  const t=jan[d],inset=175+6.7*d, dx=25.5, y0=422-7.28*d, key=tag(t);
  for(let i=0;i<24;i++){
   const x=inset+i*dx, hh=(t[i]-16000)*.012, base=y0+i*.48, top=base-hh;
   const q=clip((t[i]-19000)/11000),c=d===0?teal:q>.72?pink:q>.45?'#aab7bf':'#72c8bd';
   bar('veil'+d+'/'+i,x,top,dx+.55,hh+2,dark,.96);
   bar('b'+key+'/'+i,x,top,dx,hh,d===0?'#6cd5c6':c,d===0?.24:.09);
   stroke('e'+key+'/'+i,x,top,x+dx,top,c,d===0?3.3:1.6,false,d===0?1:.38+.56*q);
   const next=(t[i+1]||t[i])-t[i];
   stroke('hem'+d+'/'+i,x+dx,top,x+dx,i===23?base:top+.48-.012*next,c,d===0?2.3:1.45,false,.8);
   if(!d)stroke('cap'+i,x,top+2,x,base,teal,1.2,false,.42);
  }
 }
 tx('title0',45,46,'Daily Electricity',title,ink,'left',506,true);
 tx('title1',45,107,'Demand',title,ink,'left',320,true);
}
function clockface(t,k,center=198,rad=119){
 const a=at(t,k);
 series.forEach(i=>{
  const th=i*Math.PI/12;
  const aspect=Math.min(3,nowHeight*1000/(nowWidth*470));
  const dot=(d)=>[500+Math.sin(th)*d*aspect,center-Math.cos(th)*d];
  const active=a.best.includes(i),c=active?teal:rule;
  stroke('rad'+i,...dot(rad-28),...dot(rad+13),c,compact?4:3);
  if(active)mark('clocktop'+tag(t)+i,...dot(rad),9.2,teal);
  if(i%6===0)tx('num'+i,...dot(rad+(i%12===6?(compact?38:60):40)),times(i),22,dim,'center',145)
 });
 tx('cc',500,center-14,yr(t),27,teal,'center',185,true);
 tx('cp',500,center+20,'Top '+k,23,ink,'center',155)
}
function windowProof(t,k,base,label){
 const a=at(t,k);
 row(t,'fixed',base,145,{selected:R(a.start,a.end),range:[a.start,k],rankdots:a.best,scale:t===jan[8]?30000:27000});
 tx('hleft',75,base-194,yr(t)+'   '+interval(a.start,k),24,teal,'left',420,true);
 value('hright',925,base-194,mwh(a.run),ink,420,32,'right');
 if(label)tx('theory',500,base+87,label,27,gold,'center',897,true);
}
function scene(n){
 marks.clear();target=[];mathData=null;
 const v=setup[n];
 if(votes[n])ask(n);
 switch(n){
 case 1:gallery();break;
 case 2:{
  const origin=382,h=290,sc=30000;
  row(first,'fixed',origin,h,{scale:sc,x:122,w:800});
  tx('basis',122,42,'Jan 1, 2024',28,teal,'left',330,true);
  tx('unit',922,42,'Hourly mean in MW',24,ink,'right',480);
  [0,10000,20000,30000].forEach(p=>{
   const y=origin-h*p/sc;
   tx('p'+p,108,y,fmt(p),20,dim,'right',100);stroke('g'+p,118,y,925,y,dim,1,true,.42)
  });
  tx('xunit',520,443,'Hour starting in Pacific time',22,dim,'center',820);
  break
 }
 case 3:{
  row(first,'fixed',370,256,{x:122,w:800,scale:30000,selected:[19],chosen:19,range:[19,1]});
  tx('one',122,50,'19:00–20:00',29,teal,'left',430,true);
  value('elec',921,50,mw(first[19]),ink,409,37,'right');
  tex(439,String.raw`24{,}851\,\mathrm{MW}\times1\,\mathrm{h}=24{,}851\,\mathrm{MWh}`,.029);
  break
 }
 case 4:{
  const k=v,x=108,w=805;
  row(first,'fixed',379,265,{x,w,scale:30000,selected:series.slice(0,k)});
  stroke('gate',x+w*k/24,96,x+w*k/24,384,gold,3);
  tx('left',108,52,k?interval(0,k):'00:00',30,teal,'left',416,true);
  value('total',910,52,mwh(sum(first.slice(0,k))),ink,465,43,'right');
  break
 }
 case 5:{
  const a=first[19],Y=z=>388-267*z/36000;
  tx('ref',500,34,'Possible half-hour means',31,ink,'center',900,true);
  for(const i of [0,1]){
   const z=a+(i?-v:v),x=121+380*i;
   bar('half'+i,x,Y(z),366,388-Y(z),i?pink:teal,.39);
   value('halft'+i,x+182,94,mw(z),i?pink:teal,355,34);
  }
  stroke('mean',90,Y(a),910,Y(a),ink,2.1,true);
  tx('overall',500,335,'Hourly mean   '+mw(a),26,ink,'center',741,true);
  ['19:00','19:30','20:00'].forEach((t,j)=>tx('q'+j,121+373*j,421,t,21,dim,'center',151));
  break
 }
 case 6:receipts(mar,apr);break;
 case 7:case 8:{
  const aa=sum(mar)/24,bb=sum(apr)/24;
  tx('hyp',500,32,n===7?'Possible hourly means':'Possible peaks',30,ink,'center',900,true);
  for(const [i,t] of [mar,apr].entries()){
   const c=tint(t),arr=Array(24).fill(i?bb:aa),base=n===8?150+127*i:196+157*i;
   if(i&&n===8){arr[6]-=v;arr[18]+=v}
   row(arr,'equal'+i,base,n===8?64:105,{scale:24000,x:75,w:850,labels:false,c,axis:false,chosen:i&&n===8?18:false,guide:aa});
   tx('d'+i,75,base-(n===8?77:114),yr(t),25,c,'left',208,true);
   value('avg'+i,917,base-(n===8?77:114),fmt(max(arr),2)+' MW',c,400,30,'right');
   if(i&&n===8&&v)arrow('move',306,base-27,730,base-27,gold);
  }
  if(n===7)tex(423,'P_{\\max}\\geq E/(24\\,\\mathrm{h})',.037);
  else {
   const xp=z=>90+(z-19956)/15*820;
   stroke('fine',90,332,910,332,dim,1.6);
   for(let z=19956;z<=19971;z+=3){stroke('tick'+z,xp(z),326,xp(z),344,dim,1.5);if([19956,19962,19971].includes(z))tx('vv'+z,xp(z),366,fmt(z)+' MW',20,dim,'center',176)}
   mark('mean-a',xp(aa),318,7,teal);mark('mean-b',xp(bb+v),318,7,pink,true);
   value('margin',500,427,'Apr 21 minus Mar 31   '+(bb+v-aa<0?'−':'+')+fmt(Math.abs(bb+v-aa),2)+' MW',gold,910,29);
  }
  break
 }
 case 9:{
  row(mar,'fixed',184,117,{scale:27000,chosen:21,selected:[21],dimmed:.32});
  tx('d0',75,37,'Mar 31',25,teal,'left',275,true);
  value('p0',925,37,'Peak   23,131 MW',teal,450,29,'right');
  tx('d1',75,251,'Apr 21',25,pink,'left',290,true);
  tx('group',925,251,'Six-hour energy in MWh',23,ink,'right',510);
  for(let i=0;i<4;i++){
   const z=sum(apr.slice(i*6,i*6+6)),x=75+212.5*i,h=z/150000*109;
   bar('box'+i,x+3,403-h,206.5,h,pink,.32);
   value('amount'+i,x+106,356,fmt(z),ink,190,27);
  }
  xaxis('g',75,403,850);break
 }
 case 10:case 11:{
  const yes=n===11;
  tx('d0',75,yes?47:120,'Mar 31 peak',26,teal,'left',385,true);
  value('p0',925,yes?47:120,'23,131 MW',teal,440,37,'right');
  tx('d1',75,yes?110:210,'Apr 21   18:00–24:00',26,pink,'left',460,true);
  value('p1',925,yes?110:210,mwh(sum(apr.slice(18))),pink,410,35,'right');
  if(yes){
   const pooled=sum(apr.slice(18)),cap=6*max(mar),cut=75+850*cap/pooled,needle=(925+cut)/2;
   bar('capacity',75,180,cut-75,104,teal,.28);
   bar('surplus',cut,180,925-cut,104,pink);
   value('vol',(75+cut)/2,232,'6 h at the March peak: '+mwh(cap),teal,762,31);
   stroke('leader1',needle,284,needle,339,pink,2.2);
   stroke('leader2',needle,339,869,339,pink,2.2);
   value('leftover',851,339,'Excess   '+mwh(pooled-cap),pink,718,29,'right');
   value('min',500,426,'Apr 21 peak ≥ '+mw(pooled/6),gold,917,32);
  }else for(let i=0;i<6;i++){
   const x=75+i*850/6;
   frame('box'+i,x+2,274,850/6-5,124,dim,true);
   tx('h'+i,x+70,420,times(i+18),21,dim,'center',128)
  }
  break
 }
 case 12:pair(mar,apr,{peak:true});break;
 case 13:{
  const d=apr.map((u,i)=>u-mar[i]),x=75,y=243,dx=850/24;
  tx('origin',500,32,'Apr 21 minus Mar 31',27,ink,'center',880,true);
  for(const [i,z]of d.entries()){
   const w=z*.049;
   bar('signed'+i,x+dx*i+1,y-Math.max(0,w),dx-2,Math.abs(w),z>0?pink:teal,.81);
  }
  stroke('zer',65,y,934,y,dim,1.7);tx('z',48,y,'0',21,dim,'center',51);
  value('in',269,138,'+'+mwh(sum(d.filter(x=>x>0))),pink,419,34);
  value('out',730,316,'−'+mwh(-sum(d.filter(x=>x<0))),teal,420,34);
  xaxis('d',x,366,850);
  value('net',500,442,'Net   −59 MWh',ink,700,31);
  break
 }
 case 14:{
  const i=v,dx=850/24,h=251,y=387,sc=27000;
  row(apr,'fixed',y,h,{selected:[i-1,i],range:[i-1,2],scale:sc});
  tx('a',75,42,'Apr 21',25,pink,'left',270,true);
  value('delta',918,42,plus(apr[i]-apr[i-1])+' MW/h',gold,422,36,'right');
  for(const [j,z]of [i-1,i].entries()){
   value('edge'+j,250+500*j,101,times(z)+'   '+mw(apr[z]),ink,435,25);
   mark('edgep'+j,75+dx*(z+.5),y-h*apr[z]/sc,5,gold,j===1);
  }
  break
 }
 case 15:pair(mar,apr,{rise:true});break;
 case 16:case 17:case 18:{
  const top=at(mar,4), sorted=n<18;
  row(mar,'fixed',365,215,{selected:n===16?series:top.best,sorted,scale:27000});
  tx('ds',75,105,n===16?'Mar 31':'Mar 31: best 4, gaps allowed',25,teal,'left',506,true);
  if(n!==16)value('four',925,105,mwh(top.any),ink,320,34,'right');
  else tx('sort',925,105,'Hourly mean in MW',23,ink,'right',488);
  tx('axisbase',500,427,sorted?'Hour rank':'Starting hour',23,dim,'center',880);
  if(!sorted)value('starts',500,41,'00:00, 20:00, 21:00, 22:00',teal,880,30);
  break
 }
 case 19:case 36:{
  const t=n===19?mar:sep,k=n===19?4:11;
  cost(t,k,109);topCost(t,k,393);
  value('case',500,446,yr(t)+'   '+mwh(at(t,k).any),tint(t),894,29);
  break
 }
 case 20:{
  tex(59,'90{,}106-(21{,}637-21{,}592)=90{,}061',.036);
  windowProof(mar,4,350,'Loss   45 MWh');
  break
 }
 case 21:case 22:{
  const next=n===22, x=92,dx=816/5,base=344,offset=next?1:0;
  tx('D',75,44,'Mar 31',25,teal,'left',290,true);
  value('runT',925,44,interval(19+offset,4),ink,468,32,'right');
  for(let j=0;j<5;j++){
   const h=mar[j+19]/24000*195,u=x+j*dx,c=j===0?pink:j===4?gold:teal;
   bar('bMar31/'+(j+19),u+8,base-h,dx-16,h,c,j>=offset&&j<4+offset?.51:.16);
   tx('when'+j,u+dx*.5,base+24,times(j+19),20,dim,'center',139);
   if(j===0||j===4)value('e'+j,u+dx*.5,base-73,fmt(mar[j+19]),ink,136,24);
  }
  frame('frame',x+dx*offset,base-215,4*dx,217,gold);
  if(next){
   
   tex(430,'89{,}023-20{,}554+21{,}592=90{,}061',.033);
   mathData.upper='W_{s+1}=W_s-e_s+e_{s+4}';
  }else{
   tx('fig',500,95,'Energy in MWh',23,dim,'center',780);
   value('amount',500,432,mwh(sum(mar.slice(19,23))),teal,840,36)
  }
  break
 }
 case 23:{
  rolling(mar,4,v,192,'fixed',124);
  walk(mar,4,v,384,116,69000,92000);
  tx('when',500,446,'Four-hour start',22,ink,'center',840);
  break
 }
 case 24:{
  const z=at(mar,4);
  pairMask(mar,4,96,'Best 4, gaps allowed');
  tex(240,'\\max_s W_s \\leq \\sum_{i=1}^{4} e_{(i)}',.032);
  pairMask(mar.slice(),4,399,'Best 4 in a row',{chosen:R(z.start,z.end),c:teal});
  break
 }
 case 25:{
  const z=at(mar,v);
  tx('day',75,35,'Mar 31',27,teal,'left',250,true);
  value('loss',925,35,'Loss   '+mwh(z.loss),gold,502,28,'right');
  tx('any',259,94,'Best '+v+', gaps allowed',24,ink,'center',435);tx('un',741,94,'Best '+v+' in a row',24,teal,'center',430);
  value('a',259,136,mwh(z.any),ink,435,34);value('c',741,136,mwh(z.run),teal,428,34);
  row(mar,'fixed',383,193,{selected:R(z.start,z.end),range:[z.start,v],rankdots:z.best});
  break
 }
 case 26:{
  rolling(mar,9,15,355,'fixed',208);
  break
 }
 case 27:{
  rolling(mar,9,15,175,'fixed',100);
  rolling(mar,10,0,365,'second',103);
  tx('old',500,438,'14:00–24:00   200,398 MWh',25,dim,'center',875);
  break
 }


 case 28:case 29:receipts(aug,sep);break;
 case 30:pair(aug,sep,{sc:42000});break;
 case 31:pair(aug,sep,{sc:42000,peak:true});break;
 case 32:case 44:{
  const k=n===32?0:v,X=i=>80+840*(i-1)/23,zero=310,sy=q=>zero-q*.0062;
  tx('contrast',500,31,'Sep 10 minus Aug 20',27,ink,'center',840,true);
  if(k){
   const a=at(aug,k),b=at(sep,k);
   for(const [j,delta]of [b.any-a.any,b.run-a.run].entries()){
    const x=j?759:241,c=j?pink:teal;
    mark('compare'+j,x-187,90,6,c,j===1);
    tx('comp'+j,x,90,(j?'In a row   ':'Gaps allowed   ')+plus(delta)+' MWh',24,c,'center',349,true)
   }
  }else{
   value('one',245,256,'−1,941 MWh',teal,370,28);
   value('full',739,82,'+28,815 MWh',pink,383,28)
  }
  stroke('axisg',61,zero,940,zero,dim,1.2,true);
  tx('zer',38,zero,'0',21,dim,'center',58);
  for(let i=1;i<=24;i++){
   const x=X(i),u=at(aug,i),w=at(sep,i);
   stroke('tick'+i,x,369,x,378,dim,1);
   if([1,6,12,18,24].includes(i))tx('tag'+i,x,400,String(i),20,dim,'center',59);
   if(!k&&i!==1&&i!==24)continue;
   if(i===k)stroke('read',x,126,x,364,gold,2.4,true);
   const ay=sy(w.any-u.any),by=sy(w.run-u.run);
   if(k){
    if(i>1){
     const up=at(aug,i-1),wp=at(sep,i-1);
     stroke('af'+i,X(i-1)-4,sy(wp.any-up.any),x-4,ay,teal,1.7);
     stroke('bf'+i,X(i-1)+4,sy(wp.run-up.run),x+4,by,pink,1.5,true);
    }
    mark('flex'+i,x-4,ay,k===i?7:3.9,teal);
    mark('seq'+i,x+4,by,k===i?7:3.9,pink,true);
   }else{
    stroke('pole'+i,x,zero,x,ay,i===1?teal:pink,2);
    mark('flex'+i,x,ay,7,i===1?teal:pink)
   }
  }
  tx('w',500,442,'Hours chosen',22,ink,'center',870);
  break
 }
 case 33:pair(aug,sep,{sc:42000,sorted:true,mode:'rank'});break;
 case 34:case 35:{
  pairMask(aug,11,135,n===34?'Aug 20: best 11, gaps allowed':'Aug 20: 13:00–24:00',n===34?{}:{chosen:R(13,24)});
  pairMask(sep,11,336,'Sep 10: best 11, gaps allowed');
  if(n===35){
   const x=80+35*10.5,u=80+35*13.5;
   arrow('exchange',x,189,u,189,teal);
   tx('price',500,232,'August loss   268 MWh',26,teal,'center',854,true)
  }
  break
 }
 case 37:case 38:receiptBounds(11,n===38);break;
 case 39:scans(11);break;
 case 40:{
  const q=at(sep,11),selected=R(v,v+11),loss=q.any-sum(selected.map(i=>sep[i]));
  tx('pairA',75,45,'Sep 10   '+interval(v,11),27,pink,'left',470,true);
  value('m',925,45,mwh(q.any-loss),ink,385,33,'right');
  row(sep,'fixed',298,191,{selected,range:[v,11],rankdots:q.best,scale:42000});
  const out=q.best.filter(i=>!selected.includes(i)),enter=selected.filter(i=>!q.best.includes(i));
  if(out.length===1){
   tx('sw1',253,366,'Out   '+times(out[0])+'   '+mwh(sep[out[0]]),23,ink,'center',438);
   tx('sw2',747,366,'In   '+times(enter[0])+'   '+mwh(sep[enter[0]]),23,ink,'center',438);
  }else tx('swaps',500,366,enter.length+' replacements',23,dim,'center',786);
  value('penalty',500,425,'Loss   '+mwh(loss),gold,834,32);
  break
 }
 case 41:case 42:receiptBounds(12,n===42);break;
 case 43:scans(12);break;
 case 45:{
  const lo=246000,hi=258000,level=u=>118+236*(hi-u)/(hi-lo);
  tx('any',294,65,'Best 11 hours, gaps allowed',24,ink,'center',446,true);
  tx('run',718,65,'Best 11 in a row',24,ink,'center',345,true);
  for(const [j,t]of [first,jan[13]].entries()){
   const z=at(t,11),c=j?pink:teal;
   const y=level(z.any),u=level(z.run);
   stroke('slope'+j,328,y,672,u,c,3,j===1);
   mark('l'+j,328,y,7,c,j===1);mark('r'+j,672,u,7,c,j===1);
   value('lf'+j,308,y,mwh(z.any),c,275,24,'right');
   value('rt'+j,692,u+(j?18:-18),mwh(z.run),c,275,24,'left');
   if(!j)stroke('lr'+j,672,u,689,u-17,c,1.5);else stroke('lr'+j,672,u,689,u+17,c,1.5);
   mark('sym'+j,314+j*258,433,7,c,j===1);
   value('date'+j,335+j*258,433,yr(t),c,177,27,'left');
  }
  break
 }
 case 46:{
  clockface(first,7,183,112);pairMask(first,7,404,'Jan 1: best 7, gaps allowed');break
 }
 case 47:{
  pairMask(first,7,163,'Jan 1: best 7, gaps allowed');
  const mark17=80+35*17.5;
  frame('neighbour',mark17-16,140,32,46,gold);stroke('pt17',mark17,187,mark17,245,gold,2);
  tx('incl',242,295,'Smallest in   00:00',25,teal,'center',425,true);
  tx('excl',758,295,'Largest out   17:00',25,gold,'center',404,true);
  value('ii',242,361,'22,365 MWh',teal,424,36);value('oo',758,361,'22,243 MWh',gold,427,36);
  break
 }
 case 48:{
  tex(60,'167{,}481-22{,}365+22{,}243=167{,}359',.032);
  windowProof(first,7,343,'Loss   122 MWh');break
 }
 case 49:{
  const gaps=jan.map(t=>at(t,v).loss),hi=max(gaps),nonzero=gaps.filter(Boolean).length;
  tx('case',75,38,'Jan 1–28, 2024',25,teal,'left',365,true);
  value('count',924,38,nonzero+' of 28 with a loss',ink,513,28,'right');
  for(let i=0;i<28;i++){
   const y=88+11.2*i,L=775*gaps[i]/14000;
   stroke('g'+i,127,y,902,y,fine,1);
   bar('d'+i,127,y-3.7,L,7.4,teal,.84);
   mark('z'+i,127+L,y,3.3,gaps[i]?teal:dim);
   if([0,8,17,27].includes(i))tx('jan'+i,113,y,'Jan '+(i+1),21,dim,'right',102)
  }
  value('biggest',500,440,'Largest loss   '+mwh(hi),hi?gold:ink,896,27);
  break
 }
 case 50:{
  const t=jan[8],p=at(t,11);
  value('date',500,36,'Jan 9, 2024',ink,896,31);
  for(const [j,s]of [p.best,R(p.start,p.end)].entries()){
   const y=196+182*j,c=j?pink:teal;
   row(t,j?'chron':'fixed',y,96,{selected:s,range:j?[p.start,11]:null,labels:j===1,scale:30000,c});
   tx('selection'+j,75,y-121,j?'Best 11 in a row':'Best 11, gaps allowed',25,c,'left',453,true);
   value('f'+j,925,y-121,mwh(j?p.run:p.any),c,362,30,'right');
  }
  value('price',500,446,'Loss   '+mwh(p.loss),gold,887,30);
  break
 }
 }
 return target
}


const nav=ProjectionControls.mount({count,goTo:i=>show(i+1,seekLive?'seek':'advance'),replayAtEnd:true});
const seek=document.querySelector('.projection-seek input');
seek.dataset.guilloche='off';
let seekLive=false,direction=1,animate=null,phase=0,demo=false;
seek.addEventListener('input',()=>{seekLive=true;setTimeout(()=>{seekLive=false},0)},true);
function size(){
 const r=canvas.getBoundingClientRect();
 compact=matchMedia('(max-aspect-ratio: 5/4)').matches;
 nowWidth=r.width;nowHeight=r.height;
 const mult=Math.max(1,Math.min(3,devicePixelRatio));
 const w=Math.round(r.width*mult),h=Math.round(r.height*mult);
 if(w&&h&&(canvas.width!==w||canvas.height!==h)){canvas.width=w;canvas.height=h}
}
function paint(items){
 live=items;
 const sx=canvas.width/1000, sy=canvas.height/470, g=ctx;
 g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle=dark;g.fillRect(0,0,canvas.width,canvas.height);
 g.setTransform(sx,0,0,sy,0,0);g.lineCap='butt';g.lineJoin='round';g.textBaseline='middle';
 for(const m of items){
  const {kind,x,y,w,h,a,c,v,d}=m;if(a<.001)continue;
  g.fillStyle=g.strokeStyle=c;g.globalAlpha=a;
  if(kind==='text'){
   g.save();g.setTransform(sx,0,0,sx,0,0);
   const shape=m.k.startsWith('title')?1:compact?1.58:1;
   const f=(d.bold?'600 ':'400 '),post='px "Fira Sans",sans-serif';
   const goal=w*shape;g.font=f+goal+post;
   const fit=Math.min(goal,goal*h/Math.max(.001,g.measureText(v).width));
   g.font=f+fit+post;g.textAlign=d.align;
   g.fillText(v,x,y*sy/sx);g.restore();
  }else if(kind==='bar'){g.fillRect(x,y,w,h)}
  else if(kind==='line'){
   g.lineWidth=d.w;g.setLineDash(d.dash?[6,5]:[]);g.beginPath();g.moveTo(x,y);g.lineTo(w,h);g.stroke()
  }else if(kind==='dot'){
   const r=w*(compact?1.26:1);
   g.beginPath();
   if(d)g.rect(x-r,y-r*sx/sy,2*r,2*r*sx/sy);
   else g.ellipse(x,y,r,r*sx/sy,0,0,2*Math.PI);g.fill()
  }else if(kind==='frame'){
   g.lineWidth=2.2;g.setLineDash(d?[9,5]:[]);g.strokeRect(x,y,w,h)
  }
 }
 g.globalAlpha=1;
}
function share(t){
 const n=sets[current];if(!n)return;
 const code=n[5],read=code==='time'?times(t):fmt(t)+' '+code;
 sweep.value=String(t);sweep.setAttribute('aria-valuetext',read);
 $('labkey').textContent=n[0]+'   '+read;
}
function ingest(){
 const keys=sets[current],vote=votes[current];
 ballot.hidden=!vote;lab.hidden=!keys;tools.hidden=!(keys||vote);
 stage.classList.toggle('inputs',!!(keys||vote));
 stage.classList.toggle('cover',current===1);
 ballot.replaceChildren();
 if(vote){
  ballot.setAttribute('aria-label',vote[0]);const options=vote.slice(1);
  for(const [i,answer]of options.entries()){
   const b=document.createElement('button');b.type='button';b.textContent=answer;
   b.setAttribute('aria-pressed',String(selections[current]===i));
   b.onclick=()=>{
    selections[current]=i;for(const btn of ballot.children)btn.setAttribute('aria-pressed',String(btn===b))
   };
   ballot.append(b)
  }
 }else ballot.removeAttribute('aria-label');
 if(keys){
  sweep.min=keys[1];sweep.max=keys[2];sweep.step=keys[3];sweep.setAttribute('aria-label',keys[0]);
  share(setup[current]);dispatchEvent(new Event('guilloche:refresh'))
 }
}
function applyMath(){
 const upper=$('extra');upper.hidden=!(mathData&&mathData.upper);upper.replaceChildren();
 if(!upper.hidden){
  upper.style.top=String(nowHeight*96/470)+'px';upper.style.fontSize=String(Math.max(13,nowWidth*.030))+'px';
  katex.render(mathData.upper,upper,{displayMode:true,throwOnError:true,strict:'error',trust:false,output:'htmlAndMathml'})
 }
 if(!mathData){math.hidden=true;math.replaceChildren();return}
 const {source,y,size}=mathData;math.hidden=false;
 katex.render(source,math,{displayMode:true,throwOnError:true,strict:'error',trust:false,output:'htmlAndMathml'});
 math.style.top=String(nowHeight*y/470)+'px';
 const fs=Math.max(15,nowWidth*size*(compact?1.44:1));math.style.fontSize=fs+'px';
 if(math.offsetWidth>nowWidth*.92)math.style.fontSize=fs*nowWidth*.91/math.offsetWidth+'px'
}
function describe(){
 canvas.setAttribute('aria-label',current===1?'Daily Electricity Demand: 28 January records, January 1 nearest.':target.filter(o=>o.kind==='text').map(o=>o.v).join('. '))
}
function blend(s,e,t){
 return {...e,x:mix(s.x,e.x,t),y:mix(s.y,e.y,t),w:mix(s.w,e.w,t),h:mix(s.h,e.h,t),a:mix(s.a,e.a,t)}
}
function move(from,to,mask,ms){
 const starts=new Map(from.map(m=>[m.k,m])),finish=new Set(to.map(t=>t.k));
 const exits=mask?[]:from.filter(m=>!finish.has(m.k));
 const holdTo=to.map(m=>[m,mask?null:starts.get(m.k)]);
 return f=>{
  if(f>=1){paint(to);$('extra').style.opacity=math.style.opacity='1';return}
  const split=current===27, liftEnd=split?.57:.96, enter=split?.56:.27, write=split?.66:.54;
  const out=[],g=smooth(clip(f/.30)),join=smooth(clip((f-enter)/(1-enter))),move=smooth(clip((f-.04)/(liftEnd-.04))),settle=smooth(clip((f-write)/(1-write)));
  if(!mask&&f<.30)for(const m of exits){
   const retire=m.kind==='text'?smooth(clip(f/.2)):g;
   if(retire<1)out.push({...m,a:m.a*(1-retire)})
  }
  for(const [m,b]of holdTo){
   if(b){
    out.push(blend(b,m,move))
   }else if(mask){
    const a=.76+.24*smooth(f);
    out.push({...m,a:a*m.a})
   }else if(m.kind==='text'){
    if(settle)out.push({...m,a:settle*m.a})
   }else{
    const rate=m.kind==='dot'?settle:join;
    if(!rate)continue;
    if(m.kind==='bar')out.push({...m,y:m.y+m.h*(1-rate),h:m.h*rate,a:m.a*Math.min(1,rate*2)});
    else if(m.kind==='line')out.push({...m,w:mix(m.x,m.w,rate),h:mix(m.y,m.h,rate),a:m.a*rate});
    else out.push({...m,a:m.a*rate})
   }
  }
  $('extra').style.opacity=math.style.opacity=String(mask?1:settle);paint(out);
 }
}
function finish(){
 cancelAnimationFrame(cancel);running=paused=demo=false;animate=null;phase=1;
 document.body.dataset.motion='held';$('extra').style.opacity=math.style.opacity='1';
}
function play(fn,ms){
 finish();animate=fn;phase=0;start=performance.now();stop=ms;
 document.body.dataset.motion='travel';running=true;fn(0);cancel=requestAnimationFrame(frameStep);
}
function frameStep(t){
 if(paused||!running)return;
 phase=clip((t-start)/stop);animate(phase);
 if(phase<1)cancel=requestAnimationFrame(frameStep);else finish()
}
function pause(){
 if(!running)return;
 paused=!paused;
 if(paused){cancelAnimationFrame(cancel);document.body.dataset.motion='paused'}
 else{start=performance.now()-phase*stop;document.body.dataset.motion='travel';cancel=requestAnimationFrame(frameStep)}
}
const demos={4:[0,24,6],5:[0,8000,2000],8:[0,12,0],14:[1,23,21],23:[0,20,12],25:[1,24,4],40:[0,13,10],44:[1,24,11],49:[1,24,6]};
function slideDemo(t){
 const code=current,n=sets[code],[a,b,c]=demos[code];const z=t<.12?a:t<.57?mix(a,b,smooth((t-.12)/.45)):t<.67?b:mix(b,c,smooth((t-.67)/.33));
 const i=n[1]+Math.round((z-n[1])/n[3])*n[3];
 if(i!==setup[code]||t===1){setup[code]=i;share(i);scene(code);describe();paint(target)}
}
function labControl(){
 if(!sets[current])return;
 const u=sweep.valueAsNumber;
 finish();setup[current]=u;share(u);scene(current);describe();paint(target)
}
sweep.addEventListener('input',labControl);
sweep.addEventListener('pointerdown',()=>{if(running)labControl()});
sweep.addEventListener('keydown',evt=>{
 if(['ArrowRight','ArrowUp','ArrowDown','ArrowLeft','Home','End','PageUp','PageDown'].includes(evt.key)){
  if(running)labControl();evt.stopPropagation()
 }
});
function show(n,kind='advance'){
 const p=current,old=live;
 n=Math.min(count,Math.max(1,n));
 if(n===p&&kind==='advance')return;
 const replay=kind==='replay',reduced=reduce.matches,back=n<p;
 const instant=reduced||kind==='seek'||kind==='cold'||kind==='layout'||n>50||p>50;
 const mask=!!votes[n]||replay||(back&&[2,9,16,28,30,34,36,40,46].includes(n));
 finish();current=n;nav.update(n-1);document.body.dataset.beat=String(n);
 if(n===1&&(kind==='advance'||replay)){for(const k of Object.keys(selections))delete selections[k];for(const k of Object.keys(sets))setup[k]=sets[k][4]}
 if(replay)delete selections[n];
 const detour=!!(sets[n]&&!instant&&!back&&(kind==='advance'||replay));
 if(detour)setup[n]=sets[n][1];
 if(replay&&sets[n]&&instant)setup[n]=sets[n][4];
 const reading=n>50;refs.hidden=!reading;canvas.hidden=reading;
 ingest();size();
 if(reading){
  math.hidden=true;$('extra').hidden=true;live=[];const s=(n-51)*3;TalkSources.render(refs,allRefs.slice(s,s+3),{columns:1,start:s+1});refs.scrollTop=0
 }else{
  refs.replaceChildren();scene(n);describe();applyMath();
  if(instant){paint(target)}
  else{
   const dur=(n===2&&p===1||n===1&&p===2)?1200:[16,18,27,34].includes(n)?980:700;
   const transit=move(old,target,mask,dur);
   if(detour){
    const ms=dur+2450,f=dur/ms;
    play(t=>{if(t<f)transit(t/f);else{if(!demo){demo=true;transit(1)}slideDemo((t-f)/(1-f))}},ms)
   }else play(transit,dur)
  }
 }
 if(kind!=='layout'){try{history.replaceState(null,'','#'+n)}catch{}}
 document.dispatchEvent(new CustomEvent('hold',{detail:n}))
}
function rerender(){if(ready)show(current,'layout')}
function fromHash(){
 const v=Number(location.hash.slice(1).split('.')[0]);
 return Number.isInteger(v)&&v>0&&v<=count?v:1
}
window.addEventListener('hashchange',()=>show(fromHash(),'seek'));
window.addEventListener('resize',rerender);
reduce.addEventListener('change',rerender);
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey)return;
 const k=e.key.toLowerCase(),interactive=e.target.closest?.('a,button,input');
 if(k==='p'){e.preventDefault();pause();return}
 if(k==='r'){e.preventDefault();show(current,'replay');return}
 if(k==='escape'){e.target.blur?.();if(paused)pause();return}
 if(interactive&&(k===' '||k==='enter'))return;
 let goal=0;
 if(['arrowright','arrowdown','pagedown',' ','enter'].includes(k))goal=current===count?1:current+1;
 if(['arrowleft','arrowup','pageup','backspace'].includes(k))goal=Math.max(1,current-1);
 if(k==='home'||k==='end'){e.preventDefault();show(k==='home'?1:count,'seek');return}
 if(votes[current]&&/^[1-3]$/.test(k)){ballot.children[Number(k)-1]?.click();return}
 if(goal){e.preventDefault();show(goal)}
});
Promise.all([400,600].map(n=>document.fonts.load(n+' 24px "Fira Sans"'))).then(()=>{
 ready=true;show(fromHash(),'cold');document.body.dataset.ready='true'
});
})();

