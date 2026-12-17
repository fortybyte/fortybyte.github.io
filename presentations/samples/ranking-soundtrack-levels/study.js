(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), canvas=$('plate'), ctx=canvas.getContext('2d'), math=$('math'), dock=$('dock'), sweep=$('sweep'), ballot=$('ballot'), credits=$('credits');
const W=1600,H=900,INK='#f2f0e9',Y='#ffd54a',M='#86d8ca',P='#efafc6',DIM='#bdbbb5',FAINT='#575754',BASE='#111111',FLT='#333332',SKY='#90bceb',HOT='#f59677';
const {runs,examples:X,widths,prefix}=window.TRACES, fit=runs.slice(0,4).flat(), test=runs.slice(4);
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>sum(a)/a.length,mod=(a,n)=>(a%n+n)%n,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>(x=clamp(x),x*x*(3-2*x)),zero=x=>Math.abs(x)<1e-10?0:x;
const log=x=>Math.log10(x+1e-8),pairs=fit.map(([d,a])=>[d,log(a)]), midpoint=mean(fit.map(q=>q[0])),origin=mean(pairs.map(q=>q[1]));
const b=sum(pairs.map(([d,y])=>(d-midpoint)*(y-origin)))/sum(pairs.map(([d])=>(d-midpoint)**2)),a=origin-b*midpoint,pred=d=>a+b*d, residual=v=>log(v[1])-pred(v[0]);
const fixed=(x,n=2)=>zero(x).toFixed(n).replace('-', '−'),signed=(x,n=0)=>(x>0?'+':'')+fixed(x,n),pct=(x,n=1)=>fixed(100*x,n)+'%',sign=(x,y)=>x*y===0?.5:x*y>0?1:0;
function score(run,h=0,near=false,probe=false){
 const n=run.length;
 return seq(n/2,j=>{
  let p=near?2*j:j,q=near?p+1:j+n/2, u=run[mod(p+h,n)],v=run[mod(q+h,n)];
  return probe?sign(run[p][2]-run[q][2],residual(u)-residual(v)):sign(run[p][0]-run[q][0],u[1]-v[1]);
 });
}
const scores=(h=0,near=false,probe=false)=>test.map(r=>score(r,h,near,probe)), baseline=scores(),hits=baseline.flat(),kinds=h=>scores(h).flat().map((u,i)=>2*(1-hits[i])+1-u), counts=h=>seq(4,m=>kinds(h).filter(k=>k===m).length);
const angular=seq(108,i=>sum(score(test[0],i))),sweepScore=seq(11,i=>sum(scores(i-5).flat()));
if(b<2.90322||b>2.90324||sum(hits)!==130||sum(scores(5).flat())!==120||sum(scores(1).flat())!==130||counts(5).join()!=='87,43,33,43'||counts(1).join()!=='113,17,17,59'||sum(scores(0,true).flat())!==108||sum(scores(0,false,true).flat())!==101||sum(angular)!==27*108)throw Error('Unexpected annotation scores');
const experiments={
 3:[0,199,1,113,'Comparison time',i=>fixed(.04*i,2)+' s'],
 8:[1,200,1,30,'Number of audio readings averaged',i=>i+' of 200'],
 12:[-4,4,.1,2.9,'Trial slope',i=>fixed(i,1)],
 15:[0,19,1,14,'Interval in the first visual window',i=>fixed(i*.4,1)+' to '+fixed((i+1)*.4,1)+' s'],
 17:[0,53,1,0,'First window index of visual pair',i=>i+' and '+(i+54)],
 29:[0,53,1,53,'First visual address',i=>i+' and '+(i+54)],
 35:[-5,5,1,1,'Circular label reassignment',i=>signed(i*8)+' s'],
 36:[0,53,1,5,'Shift in windows',i=>i+' and '+(i+54)+' windows'],
 38:[0,53,1,5,'Shift in windows',i=>i+' and '+(i+54)+' windows'],
 43:[0,2,1,1,'Window width',i=>[4,8,16][i]+' s'],
 44:[0,415,1,0,'Training window',i=>i+1+' of 416'],
 52:[0,7,1,2,'Split block size',i=>[1,3,6,9,18,27,54,108][i]+' windows']
};
const choices={13:['A','B','Tie'],20:['A','B','Tie'],28:['4','58','108'],33:['Yes','No'],39:['76','103','130'],50:['A','B','C']};
const values=Object.fromEntries(Object.entries(experiments).map(([n,e])=>[+n,e[3]])),answers={};
const TAU=Math.PI*2,PI=Math.PI;
let list;
function add(k,t,v,c=INK,o=1,s='',align='center'){
 if(list.has(k))throw Error('Mark collision '+k);
 list.set(k,{k,t,v,c,o,s,align});
}
const ln=(k,x,y,u,v,c=FAINT,w=3,o=1)=>add(k,'line',[x,y,u,v,w],c,o),
 rect=(k,x,y,w,h,c=INK,o=1)=>add(k,'rect',[x,y,w,h],c,o),
 ball=(k,x,y,r,c=INK,o=1)=>add(k,'dot',[x,y,r],c,o),
 ring=(k,x,y,r,c=INK,w=4,o=1)=>add(k,'ring',[x,y,r,w],c,o),
 arc=(k,x,y,r,a,b,c=INK,w=4,o=1)=>add(k,'arc',[x,y,r,a,b,w],c,o),
 txt=(k,s,x,y,f=40,c=INK,align='center',wt=400)=>add(k,'text',[x,y,f,wt],c,1,String(s),align),
 eq=(k,s,x,y,f=43,c=INK)=>add(k,'math',[x,y,f],c,1,s),
 ask=(q,y=127,f=57)=>txt('q',q,800,y,f,INK,'center',600),
 dot=(k,x,y,r,c,hit)=>{if(hit===1)ball(k,x,y,r,c);else if(hit===0){ln(k+'/',x-r*.78,y-r*.78,x+r*.78,y+r*.78,c,Math.max(2,r*.45));ln(k+'+',x-r*.78,y+r*.78,x+r*.78,y-r*.78,c,Math.max(2,r*.45));}else ring(k,x,y,r,c,3)};
function arrow(k,x,y,u,v,c=INK,w=4){
 const q=Math.atan2(v-y,u-x);
 ln(k,x,y,u,v,c,w);for(let j of [-1,1])ln(k+j,u,v,u-17*Math.cos(q+j*.59),v-17*Math.sin(q+j*.59),c,w);
}
function textNumber(k,s,x,y,f=48,c=INK,al='center'){txt(k,s,x,y,f,c,al,600)}
const drawEQ=new Map();
function cast(m,v,o,time){
 if(o<.001)return;
 const [x,y,p,q,r,w]=v,{c,k,t,s,align}=m;
 ctx.globalAlpha=clamp(o);ctx.strokeStyle=ctx.fillStyle=c;
 switch(t){
  case 'line':ctx.beginPath();ctx.lineWidth=r;ctx.moveTo(x,y);ctx.lineTo(p,q);ctx.stroke();break;
  case 'rect':ctx.fillRect(x,y,p,q);break;
  case 'arc':case 'dot':case 'ring':ctx.beginPath();ctx.arc(x,y,p,t==='arc'?q:0,t==='arc'?r:TAU);
    if(t==='dot')ctx.fill();else{ctx.lineWidth=t==='arc'?w:q;ctx.stroke()}break;
  case 'text':ctx.font=(q>510?'600 ':'400 ')+p+'px "Fira Sans",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y);break;
  case 'math':{
    let h=drawEQ.get(k);
    if(!h){h=document.createElement('div');drawEQ.set(k,h);math.append(h)}
    if(h.dataset.tex!==s){h.dataset.tex=s;katex.render(s,h,{displayMode:true,trust:false,throwOnError:true})}
    Object.assign(h.style,{left:x+'px',top:y+'px',fontSize:p+'px',color:c,opacity:String(o)});h.last=time;break;
  }
 }
}
let frameCounter=0;
function paint(n,t=0){
 ctx.setTransform(1.5,0,0,1.5,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,W,H);
 ctx.lineCap='round';ctx.lineJoin='round';
 const time=++frameCounter,e=ease(t);
 if(n===1){spool(e,0);spool(e,1)}
 if(n>=26&&n<=29)dialArcs(n===26?5*e:5,n===29?1-ease(t/.35):1);
 if(n===25&&t>.57)dialArcs(0,ease((t-.57)/.43));
 const left=layout(n),right=t?layout(n+1):new Map();
 const sealed=k=>{
  if((goal===20||n===20)&&/^(mean[01]|above|higher|order(?:-1|1)?)$/.test(k))return true;
  if((goal===21||n===21)&&/^(amp[01]|level[01]|reading)$/.test(k))return true;
  return (goal===30||n===30)&&/^(query|box)\d+$/.test(k);
 };
 const shared=(m,z)=>z&&m.t===z.t&&m.s===z.s&&m.align===z.align&&m.c===z.c;
 for(const m of left.values()){
  if(sealed(m.k))continue;
  const z=right.get(m.k);
  if(shared(m,z)){
   const p=m.k.startsWith('query')?ease((t-.095)/.77):e;
   if(n===20 && m.k.startsWith('block')){
    const j=Number(m.k[5]),r=X[8][j],h=2790*mean(r.bits),base=393+220*j;
    const middle=[m.v[0],base-h,m.v[2],h],f=ease(t/.47),g=ease((t-.5)/.5);
    cast(m,m.v.map((x,i)=>mix(mix(x,middle[i],f),z.v[i],g)),1,time);continue
   }
   cast(m,m.v.map((x,i)=>mix(x,z.v[i],p)),mix(m.o,z.o,p),time);
  }else cast(m,m.v,m.o*(1-ease((t-.065)/(m.t==='text'||m.t==='math'?.31:.54))),time);
 }
 for(const z of right.values()){
  if(sealed(z.k))continue;
  if(n===1&&z.k.startsWith('tape'))continue;
  if(!shared(z,left.get(z.k)))cast(z,z.v,z.o*ease((t-(z.t==='text'||z.t==='math'?.54:.385))/(z.t==='text'||z.t==='math'?.395:.535)),time);
 }
 for(const [k,h]of drawEQ)if(h.last!==time){drawEQ.delete(k);h.remove()}
 ctx.globalAlpha=1;
}
function layout(n){
 list=new Map();const value=values[n];
 if(n<=6)introduce(n,value);
 else if(n<=15)train(n,value);
 else if(n<=25)rank(n,value);
 else if(n<=29)clock(n,value);
 else if(n<=35)compare(n,value);
 else if(n<=40)symmetry(n,value);
 else if(n<=47)challenge(n,value);
 else if(n<=54)conclude(n);
 return list;
}

function spool(t,j){
 const cx=mix(1140,885,t),top=mix(145,338,t),gap=mix(155,288,t),span=5.47*(1-t);
 const L=mix(305*5.47,1110,t),R=L/span, r=R-gap*j,scale=mix(284,350,t),col=j?P:M;
 const point=(u,z)=>{
  if(1-t<1e-7)return [cx+L*(u-.5),top+gap*j-z];
  let a=(u-.5)*span;return [cx+(r+z)*Math.sin(a),top+gap*j+r*2*Math.sin(a/2)**2-z*Math.cos(a)];
 };
 const rail=(u1,u2,z1,z2,c,width,alpha=1)=>{
  ctx.beginPath();ctx.moveTo(...point(u1,z1));ctx.lineTo(...point(u2,z2));
  ctx.strokeStyle=c;ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.stroke();
 };
 for(let i=0;i<200;i++){
  let h=scale*X[5][j].raw[i],u=(i+.5)/200;
  rail(i/200,(i+1)/200,0,0,col,mix(5,3,t),.88);
  if(h>0)rail(u,u,0,h,col,(L-j*gap*span)/200*.72,.99);
  if(i%10===0)rail(i/200,i/200,-6,-mix(19,8,t),col,2.2,.70*(1-t));
 }
 ctx.globalAlpha=1;
}
function introduce(n,value){
 if(n===1){
  ['Ranking','soundtrack levels','from visual change'].forEach((s,i)=>txt('subject'+i,s,83,337+i*92,76,INK,'left',600));return;
 }
 const x=330,w=1110,step=w/200,scale=n<=4?350:1370;
 const unit=n<=4?'Share of hash bits changed':n===5?'Mean change per 0.4 s':'Mean change per 8 s';
 txt('quantity',unit,885,92,43,INK);
 for(let j=0;j<2;j++){
  const row=X[5][j],c=j?P:M,base=338+288*j,avg=mean(row.raw);
  textNumber('ab'+j,'AB'[j],108,base-84,65,c);
  ln('tape'+j,x,base,x+w,base,c,3);
  if(n<6){
   const tick=n<=4?.5:.1;
   txt('vscale'+j,pct(tick,0),x-25,base-scale*tick,33,DIM,'right');
   ln('vguide'+j,x,base-scale*tick,x+w,base-scale*tick,FAINT,2,.75);
  }
  for(let i=0;i<200;i++){
   const d=n<=4?row.raw[i]:n===5?row.bits[Math.floor(i/10)]:avg;
   let width=n<=4?.72*step:step+.15;
   let k='tape'+j+'_'+i,q=x+(i+.5)*step;
   rect(k,q-width/2,base-scale*d,width,scale*d,c,n===5?.86:.98);
  }
  if(n===5)for(let i=1;i<20;i++)ln('div'+j+'_'+i,x+w*i/20,base-160,x+w*i/20,base-2,BASE,3);
  if(n===3||n===4){
   let i=n===3?value:row.raw.indexOf(Math.max(...row.raw)),q=x+(i+.5)*step;
   ln('pin'+j,q,base-198,q,base+9,Y,3);
   ball('cursor'+j,q,base-row.raw[i]*scale,8,Y);
   const count=Math.round(row.raw[i]*144);
   textNumber('flipped'+j,count+' / 144',210,base-15,35,Y);
  }
  if(n===6){
   ln('meanlevel'+j,x,base-scale*avg,x+w,base-scale*avg,c,4);
   textNumber('mean'+j,pct(avg,2),x+w/2,base-138,69,c);
  }
 }
 if(n===3)txt('time',experiments[3][5](value),885,680,42,Y);
 else for(let i=0;i<=4;i++)txt('time'+i,i*2+' s',x+i*w/4,688,36,DIM);
}
function split(){
 const sx=245,sw=1170,step=sw/448;
 for(let j=0;j<2;j++){
  let q=0,y=265+295*j,c=j?P:M;
  const group=runs.slice(j*4,j*4+4),count=sum(group.map(r=>r.length));
  txt('part'+j,j?'Test':'Fit',sx-38,y,48,c,'right',600);
  for(let i=0;i<4;i++){
   const r=group[i],x=sx+step*q;
   for(let k=0;k<r.length;k++){
    const size=Math.min(r[k][0],.42)*300;
    rect('seg'+i+'_'+j+'_'+k,x+step*k,y-size/2,step*.8,size,c,.65+.35*(k%2));
   }
   txt('rn'+j+i,'Run '+(4*j+i+1),x+step*r.length/2,y+98,35,DIM);
   if(i)ln('splice'+j+i,x-8,y-67,x-8,y+57,FAINT,2);
   q+=r.length+6;
  }
  textNumber('total'+j,count+' windows',sx+sw/2,y-116,55,c);
 }
 txt('span','8 s per window',800,768,39,INK);
}
function focusPair(run,reveal,balloting=false){
 const f=X[run],maxV=run===5?.045:.01,maxA=run===5?.105:.013;
 const y=[342,536],x=252,w=421,right=933;
 
 for(let j=0;j<2;j++){
  const c=j?P:M,d=mean(f[j].bits),z=mean(f[j].rms);
  textNumber('ab'+j,'AB'[j],129,y[j],60,c);
  const start=reveal||!balloting?x:342, len=d/maxV*(balloting?660:w);
  if(run===8){
   for(let i=0;i<20;i++)rect('block'+j+'_'+i,start+len*i/20,y[j]-21,len/20+.28,42,c);
  }else rect('vp'+j,start,y[j]-21,len,42,c);
  textNumber('mean'+j,pct(d,run===5?2:3),start+len+21,y[j],44,c,'left');
  if(reveal){
   const length=z/maxA*w;
   rect('amp'+j,right,y[j]-21,length,42,INK);
   textNumber('level'+j,fixed(z,4),right+length+21,y[j],44,INK,'left');
  }
 }
 const center=balloting?707:x+w*.6;
 txt('feature','Mean visual change',center,213,39,INK);
 if(reveal)txt('reading','Mean summed digital RMS',right+w*.6,213,39,INK);
 if(balloting)ask('Which window does the rule rank higher?',91,54);
 else if(!reveal){
  arrow('order',846,520,965,520,P,5);
  txt('higher','Predicted order',1222,422,47,INK);eq('above','\\widehat y_B>\\widehat y_A',1222,520,53,P);
 }
}
function trainingChart(n,v){
 const x=243,y=593,w=1132,h=434,fy=z=>y-z*h/3-h,fx=x0=>x+x0/.45*w;
 const withResidual=n===45;
 const scaleY=withResidual?z=>y-h*(z+1.6)/2.6:fy;
 for(const t of (withResidual?[-1.5,-1,-.5,0,.5,1]:[-3,-2,-1,0])){
  const yy=scaleY(t);ln('grid'+t,x,yy,x+w,yy,t===0&&withResidual?Y:FLT,t===0?3:2);
  txt('tick'+t,fixed(t,t%1?1:0),x-30,yy,34,DIM,'right');
 }
 for(let i=0;i<=4;i++){
  txt('dx'+i,fixed(i*.1,1),fx(i*.1),y+42,33,DIM);
  ln('dv'+i,fx(i*.1),y-h,fx(i*.1),y,FLT,2);
 }
 ln('ax',x,y,x+w,y,DIM,2);ln('vert',x,y,x,y-h,DIM,2);
 txt('column','Visual change',x+w/2,y+93,39,M);
 txt('row',withResidual?'Log residual':'Log level',x-3,93,39,P,'left');
 for(let i=0;i<fit.length;i++){
  const [d,g]=pairs[i],z=withResidual?g-pred(d):g;
  ball('train'+i,fx(d),scaleY(z),5.6,M,.68);
 }
 if([10,44].includes(n)){
  const i=n===10?0:v,u=pairs[i],X=fx(u[0]),Y0=scaleY(u[1]);
  ring('eye',X,Y0,13,Y,4);
  if(n===10)txt('point','416 windows',1220,528,40,INK);
  else{
   const yy=scaleY(pred(u[0]));
   ln('delta',X,yy,X,Y0,Y,4);ball('foot',X,yy,6,Y);
   eq('res','e=y-\\widehat y='+signed(u[1]-pred(u[0]),3),956,82,37,Y);
  }
 }
 if(n===11||n===44){
  ln('slope',fx(0),fy(a),fx(.45),fy(pred(.45)),INK,5);
  if(n===11)eq('fit','\\widehat y=-1.492+2.903\\,d',916,82,43);
 }
 if(n===45)eq('resCol','\\textstyle\\sum_i e_i=0,\\qquad\\sum_i d_i e_i=0',1005,77,37);
}
function train(n,v){
 if(n===7){split();return}
 if(n===8||n===9){
  const x=211,w=1178,step=w/200,base=532,cap=296;
  const k=n===8?v:prefix.length, avg=mean(prefix.slice(0,k)), mapping=z=>base-z/.013*cap;
  for(const i of [0,.005,.010]){
   txt('axis'+i,fixed(i,3),x-29,mapping(i),33,DIM,'right');
   ln('grid'+i,x,mapping(i),x+w,mapping(i),FAINT,2);
  }
  txt('measure','Sum of channel RMS amplitudes',800,110,48);
  for(let i=0;i<200;i++)rect('tick'+i,x+i*step,mapping(prefix[i]),step*.78,base-mapping(prefix[i]),P,i<k?.96:.27);
  ln('range',x,mapping(avg),x+k*step,mapping(avg),Y,5);ball('average',x+k*step,mapping(avg),8,Y);
  if(n===8){
   txt('incl',k+' of 200 readings',x,634,41,INK,'left');
   textNumber('avg','Mean '+fixed(avg,6),x+w,634,52,Y,'right');
  }else eq('log','y=\\log_{10}('+fixed(avg,6)+' + 10^{-8})\\approx -2.312',800,686,45);
  return;
 }
 if(n===10||n===11){trainingChart(n,v);return}
 if(n===12){
  const [d1,d2]=[fit[4][0],fit[0][0]],L=227,R=1373,lo=midpoint-.020,hi=midpoint+.020,x=d=>L+(R-L)*(d-lo)/(hi-lo);
  const y=d=>393-2190*v*(d-midpoint);
  txt('trial','Trial slope',620,108,50,INK,'right');
  textNumber('slopeVal',signed(v,1),695,108,59,Y,'left');
  txt('axis','Predicted log level',L,198,36,INK,'left');
  ln('guide',L,387,R,387,FAINT,3);ln('newSlope',L,y(lo),R,y(hi),INK,5);
  for(let j=0;j<2;j++){
   let d=[d1,d2][j],c=j?P:M;
   ln('vv'+j,x(d),y(d),x(d),621,c,3);ball('place'+j,x(d),y(d),15,c);
   textNumber('where'+j,pct(d,2),x(d),662,42,c);
   textNumber('window'+j,j?0:4,x(d),y(d)-44,35,c);
  }
  eq('difference','\\widehat y_4-\\widehat y_0='+signed(v*(d1-d2),3).replace('−','-'),1100,108,34);
  return;
 }
 if(n===13||n===14){focusPair(5,n===14,n===13);return}
 if(n===15){
  const row=X[5][0],x=302,w=1010;
  for(let j=0;j<2;j++){
   const base=329+j*263,arr=j?row.rms:row.bits,c=j?P:M,scale=j?1360:1840;
   txt('m'+j,j?'Level':'Change',x-46,base-84,42,c,'right');
   for(let i=0;i<20;i++){
    const u=x+i*w/20;
    rect('p'+j+'_'+i,u,base-arr[i]*scale,w/20-3,arr[i]*scale,c,i===v?1:.65);
   }
   ln('base'+j,x,base,x+w,base,FAINT,3);
   textNumber('read'+j,j?fixed(arr[v],4):pct(arr[v],2),x+w+32,base-84,38,Y,'left');
  }
  const u=x+w*(v+.5)/20;
  ln('follow',u,104,u,608,Y,3);
  textNumber('bin',experiments[15][5](v),800,670,49,Y);return;
 }
}

function miniLedger(j,x,y,sw,h,run,c=INK){
 const w=sw/64;
 for(let i=0;i<run.length;i++)dot('hit'+j+'_'+i,x+w*(i+.5),y,w*.365,run[i]?c:DIM,run[i]);
}
function ledger(n,probe=false){
 const rows=probe?scores(0,false,true):baseline;
 const count=n===18?1:n===19?3:4;
 if(n===18){
  const row=rows[0];
  row.forEach((hit,i)=>{
   let x=288+i%18*60,y=313+Math.floor(i/18)*102;
   dot('hit0_'+i,x,y,19,hit?M:DIM,hit);
  });
  txt('r0','Run 5',800,162,52);
  textNumber('frac0','34 / 54',800,678,77,M);
  return;
 }
 const top=count===3?235:164,space=count===3?123:105;
 for(let j=0;j<count;j++){
  let y=top+j*space,c=n===23&&j===3?Y:M;
  txt('r'+j,'Run '+(j+5),208,y,34,INK,'right');
  miniLedger(j,244,y,916,0,rows[j],c);
  textNumber('frac'+j,sum(rows[j])+' / '+rows[j].length,1220,y,43,c,'left');
 }
 if(n===23)return;
 const all=rows.slice(0,count).flat(),right=sum(all);
 if(probe)txt('probe','Residual ranking',800,62,44,INK);
 if(n===25){
  const rate=mean(rows.map(r=>mean(r)));
  txt('weighted','Equal pairs',483,623,41);
  txt('macro','Equal runs',1117,623,41);
  textNumber('all',pct(right/all.length,1),483,724,80,M);
  textNumber('rates',pct(rate),1117,724,80,INK);
 }else{
  textNumber('all',right+' / '+all.length,800,n===19?665:625,84,M);
  if(n===24||probe)txt('coin','Fair coin: 103 expected',800,732,37,DIM);
 }
}
function rank(n,v){
 if(n===16){
  const r=test[0],K=r.length/2,x=191,step=22.5;
  for(let j=0;j<2;j++){
   let y=301+j*269;
   for(let i=0;i<K;i++){
    let h=r[j*K+i][0]*680;
    rect('d'+j+'_'+i,x+step*i,y-h,step-4,h,j?P:M);
    if(i===0||i===K-1||i%10===0)txt('num'+j+'_'+i,''+(i+j*K),x+step*i+step*.4,y+48,30,DIM);
   }
   ln('zero'+j,x,y,x+K*step,y,FAINT,2);
  }
  ln('join',154,301,154,570,Y,4);ln('head-a',154,301,200,301,Y,4);ln('head-b',154,570,200,570,Y,4);
  txt('dist','432 s',226,429,46,Y,'left',600);
  txt('quantity','Visual change by window',800,98,49);
  eq('match','i\\longleftrightarrow i+54',800,729,46);
  return;
 }
 if(n===17){
  const r=test[0],u=r[v],z=r[v+54],x=800;
  txt('A','Window '+v,410,125,48);
  txt('B','Window '+(v+54),1190,125,48);
  for(let j=0;j<2;j++){
   let y=278+j*219,scale=523/(j?.2:.24),c=j?P:M;
   txt('metric'+j,j?'Measured level':'Visual change',800,y-68,39,c);
   for(let i=0;i<2;i++){
    const val=(i?z:u)[j],len=val*scale,g=i?1:-1;
    rect('bar'+j+i,x+g*14,y-22,g*len,44,c);
    textNumber('lab'+j+i,j?fixed(val,4):pct(val,2),x+g*(38+len),y,38,c,i?'left':'right');
   }
  }
  const hit=baseline[0][v];textNumber('result',hit?'Match':'Miss',800,636,61,hit?M:HOT);return;
 }
 if(n===20){
  ask('Which window does the rule rank higher?',97,55);
  txt('vunit','Mean visual change per 0.4 s',800,182,38,DIM);
  txt('scope8','Run 8',106,182,36,DIM);
  const x=284,w=1110;
  for(let j=0;j<2;j++){
   let r=X[8][j],c=j?P:M,y=393+j*220,s=2790;
   textNumber('ab'+j,'AB'[j],105,y-69,61,c);
   txt('vmark'+j,'5%',x-24,y-.05*s,33,DIM,'right');
   ln('vgrid'+j,x,y-.05*s,x+w,y-.05*s,FAINT,2);
   ln('vbase'+j,x,y,x+w,y,FAINT,2);
   for(let i=0;i<20;i++)rect('block'+j+'_'+i,x+i*w/20,y-s*r.bits[i],w/20-4,s*r.bits[i],c);
  }
  for(let i=0;i<=4;i++)txt('time'+i,i*2+' s',x+i*w/4,661,32,DIM);return;
 }
 if(n===21||n===22){focusPair(8,n===22);return}
 ledger(n);
}
function polar(x,y,r,q,n=108){const a=q*TAU/n;return [x+r*Math.sin(a),y-r*Math.cos(a)]}
const ringX=529,ringY=389;
function dialArcs(h,opacity=1){
 const cx=ringX,cy=ringY;
 for(let i=0;i<108;i++){
  const [x,y]=polar(cx,cy,186,i-h),[u,v]=polar(cx,cy,207,i-h);
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);
  ctx.strokeStyle=i%54===0?INK:P;ctx.lineWidth=i%54===0?10:i%9===0?6:3;
  ctx.globalAlpha=opacity*(i%54===0?1:.78);ctx.stroke();
 }
 ctx.globalAlpha=1;
}
function clock(n,v){
 const cx=ringX,cy=ringY,h=n===26?0:5,i=n===28?53:n===29?v:0;
 for(let j=0;j<108;j++){
  const [x,y]=polar(cx,cy,240,j),[u,z]=polar(cx,cy,263,j);
  ln('slot'+j,x,y,u,z,M,j%9===0?5:3,j%9===0?.78:.47);
 }
 for(let j=0;j<2;j++){
  const q=i+54*j,start=polar(cx,cy,278,q),stop=polar(cx,cy,207,q);
  ln('place'+j,...start,...stop,M,5);
  ball('window'+j,...start,12,M);
  if(n!==28||!j)ball('sound'+j,...stop,12,P);
 }
 const yPos=[316,487];txt('vd','Visual',959,173,41,M);txt('ad','Audio',1287,173,41,P);
 for(let j=0;j<2;j++){
  const q=i+54*j,t=mod(q+h,108),y=yPos[j];
  textNumber('sample'+j,''+q,959,y,85,M);
  arrow('maps'+j,1052,y,1180,y,INK,4);
  textNumber('label'+j,n===28&&j?'?':''+t,1287,y,85,n===28&&j?Y:P);
 }
 txt('bound','0 to 107',cx,cy+44,36,DIM);
 textNumber('rotation',signed(h*8)+' s',cx,cy-37,56,Y);
 if(n===28)txt('q','Which audio window?',1125,628,48,INK,'center',600);
 if(n===29){const p=i+59;eq('wrap',p>107?p+'-108='+mod(p,108):i+54+'+5='+p,1125,628,39,Y)}
}
function pairedGrid(h,x,y,compact=false){
 const ids=kinds(h),labels=['Hit','Miss'],cc=[M,HOT,SKY,DIM],z=[0,0,0,0],pts=counts(h);
 const dx=compact?273:384,dy=compact?185:214;
 txt('new',signed(h*8)+' s',x+dx/2,y-175,45,P);
 txt('old','0 s',x-(compact?264:310),y+dy/2,46,M);
 for(let i=0;i<2;i++){
  txt('vh'+i,labels[i],x+dx*i,y-102,36,INK);
  txt('hr'+i,labels[i],x-(compact?185:211),y+i*dy,36,INK,'right');
 }
 ids.forEach((k,i)=>{
  let j=z[k]++,r=Math.floor(k/2),q=k%2,sz=compact?9.5:12.4,cols=14;
  let cx=x+q*dx-6.5*sz,cy=y+r*dy-35;
  ball('query'+i,cx+(j%cols)*sz,cy+Math.floor(j/cols)*sz,sz*.39,cc[k]);
 });
 for(let k=0;k<4;k++){
  const quantity=h===5&&k===1?pts[k]+' lost':h===5&&k===2?pts[k]+' gained':String(pts[k]);
  textNumber('box'+k,quantity,x+(k%2)*dx,y+Math.floor(k/2)*dy+(compact?67:87),48,cc[k]);
 }
}
function scoreBars(h,left,top,w){
 const total=hits.length, points=[sum(hits),sum(scores(h).flat())];
 for(let j=0;j<2;j++){
  const c=j?P:M,y=top+j*200;
  txt('offset'+j,j?signed(h*8)+' s':'0 s',left-34,y,42,c,'right');
  rect('total'+j,left,y-30,w,60,FLT);
  rect('matches'+j,left,y-30,w*points[j]/total,60,c);
  textNumber('rate'+j,points[j]+' / '+total,left+w+51,y,54,c,'left');
 }
}
function compare(n,v){
 if(n===30){
  scoreBars(5,247,297,885);ask('Do the totals force exactly 10 changes?',701,58);return;
 }
 if(n===31){pairedGrid(5,726,340);return}
 if(n===32){
  pairedGrid(5,470,320,true);
  eq('net','33-43=-10',1231,323,44);
  eq('both','33+43=76',1231,543,44);
  txt('labelA','Net change',1231,240,37,DIM);
  txt('labelB','Switches',1231,459,37,DIM);return;
 }
 if(n===33){
  ask('Can equal totals hide different misses?',238,68);
  eq('identity','\\text{gains} - \\text{losses} = 0',800,460,55);return;
 }
 if(n===34||n===53){
  pairedGrid(1,470,320,true);
  txt('zero','0 s',1024,330,42,M,'right');txt('shift','+8 s',1024,501,42,P,'right');
  textNumber('same0','130 / 206',1257,330,62,M);
  textNumber('same1','130 / 206',1257,501,62,P);
  if(n===34)txt('status','Exploratory offset',1172,656,37,DIM);
  return;
 }
 if(n===35){
  const x=238,y=524,g=113,sy=6.3;
  for(const p of [100,110,120,130]){
   const u=y-(p-90)*sy;
   txt('level'+p,String(p),x-78,u,33,DIM,'right');ln('g'+p,x-44,u,x+g*10+44,u,FAINT,2);
  }
  txt('axis','Matches out of 206',800,110,44);
  for(let i=0;i<11;i++){
   const u=x+i*g,z=y-(sweepScore[i]-90)*sy;
   if(i)ln('segment'+i,u-g,y-(sweepScore[i-1]-90)*sy,u,z,DIM,4);
   ball('point'+i,u,z,i-5===v?14:9,i-5===v?Y:i===5?M:P);
   txt('shift'+i,signed((i-5)*8),u,564,32,i-5===v?Y:INK);
  }
  textNumber('results',String(sweepScore[v+5]),x+(v+5)*g,y-(sweepScore[v+5]-90)*sy-53,52,Y);
  txt('offset','Circular offset (s)',800,648,39);
 }
}

function symmetry(n,v){
 if(n===36){
  let x=477,y=391,R=247;
  for(let i=0;i<108;i++){
   const a=polar(x,y,R-11,i),b=polar(x,y,R+10,i);
   ln('angle'+i,...a,...b,i%9?FAINT:DIM,i%9?3:5);
  }
  ln('diam',...polar(x,y,R-99,v),...polar(x,y,R-99,v+54),INK,4);
  for(let j=0;j<2;j++){
   const q=v+j*54,c=j?P:M,z=polar(x,y,R,q);
   ball('spot'+j,...z,16,c);textNumber('ordinal'+j,q,...polar(x,y,R-56,q),43,c);
  }
  txt('scope','Audio level',1133,149,45);
  for(let j=0;j<2;j++){
   const q=v+j*54,r=test[0][q][1],c=j?P:M,y=290+j*171;
   textNumber('q'+j,q,914,y,45,c,'right');
   rect('value'+j,956,y-18,r*1760,36,c);
   textNumber('rms'+j,fixed(r,4),980+r*1760,y,39,c,'left');
  }
  txt('opposite','54 windows apart',1150,612,46,INK);
  return;
 }
 if(n===37){
  eq('meaning','\\text{Correct rankings in a run of }2K\\text{ windows}',800,159,39);
  eq('flip','(u, v)\\;\\longrightarrow\\;(v,u)',800,348,52,P);
  eq('basis','S(h)+S(h+K)=K',800,573,70,Y);
  return;
 }
 if(n===38){
  const y=355,g=11.3,x=800-53.5*g,yy=q=>y-14*(q-27);
  ln('mean',x-21,y,x+g*107+21,y,INK,3);
  txt('center','27',x-44,y,40,INK,'right');
  for(let i=0;i<108;i++){
   const s=angular[i],z=x+i*g,c=i%54!==v?DIM:i<54?M:P;
   rect('offset'+i,z-4,y,8,yy(s)-y,c,i%54!==v?.47:1);
   if(i%54===v){
    ln('lead'+i,z,yy(s),z,s<27?510:200,c,2);ball('stop'+i,z,yy(s),9,c);
    textNumber('label'+i,s,z,s<27?540:169,46,c);
    textNumber('value'+i,i,z,603,39,c);
   }
  }
  txt('name','Matches out of 54',800,90,47);
  txt('units','Offset in windows',800,661,35,DIM);return;
 }
 const xs=[282,629,976,1323],ks=test.map(r=>r.length/2);
 for(let j=0;j<4;j++){
  const k=ks[j],R=137,x=xs[j],y=400;
  for(let i=0;i<2*k;i++)ln('tooth'+j+'_'+i,...polar(x,y,R-13,i,2*k),...polar(x,y,R,i,2*k),i<k?M:P,3);
  
  textNumber('k'+j,'+'+k,x,y,57,M);
  txt('run'+j,2*k+' windows',x,201,36,INK);
  if(n===40)textNumber('rev'+j,(k-sum(baseline[j]))+' / '+k,x,603,44,P);
 }
 if(n===39){
  ask('How many matches after a half-turn?',88,55);textNumber('normal','0 s: 130 / 206',800,626,51,INK);
 }else eq('opposition','206-130=76',800,743,60,Y);
}
function challenge(n,v){
 if(n===41){
  const x=385,g=88;
  for(let j=0;j<2;j++){
   const y=176+j*345;
   txt('task'+j,j?'Adjacent':'Distant',274,y+57,44,j?P:M,'right');
   for(let i=0;i<12;i++){
    const u=x+i*g;
    if(j===0)ln('far'+i,u,y,u,y+124,M,4);
    for(let z=0;z<2;z++){
     const q=i+z*54,v=y+z*124,c=j?P:M;
     if(j===1&&i%2===0)ln('near'+z+'_'+i,u,v,u+g,v,P,5);
     ball('hub'+j+'_'+q,u,v,12,c);
     txt('node'+j+'_'+q,q,u,v+(z?49:-49),35,INK);
    }
   }
  }
  return;
 }
 if(n===42||n===43){
  const span=n===42?8:[4,8,16][v],data=widths[span],d=data[1]/2;
  txt('length',span+' s per window',800,129,51);
  const l=432,w=760;
  for(let j=0;j<2;j++){
   let y=300+181*j,total=data[2+j],c=j?P:M;
   txt('task'+j,j?'Adjacent':'Distant',l-38,y,45,c,'right');
   rect('rail'+j,l,y-31,w,62,FLT);rect('score'+j,l,y-31,w*total/d,62,c);
   textNumber('frac'+j,total+' / '+d,l+w+34,y,46,c,'left');
   textNumber('pct'+j,pct(total/d,1),l+w*total/d-25,y,39,BASE,'right');
  }
  if(n===42)txt('u','Shared pairs: 0',800,690,52,INK);
  else txt('n',data[0]+' fit windows',800,632,40,DIM);
  return;
 }
 if(n===44||n===45){trainingChart(n,v);return}
 if(n===46){
  const x=552,u=1023,r=1305;
  txt('predictors','Visual features',x,106,49,M);
  eq('one','d,\\ d^2,\\ \\sigma_d,\\ d_{\\max},\\ p_{\\geq 0.30}',x,277,48,M);
  eq('two','\\overline L,\\ \\sigma_L,\\ \\overline{|\\Delta L|}',x,443,49,M);
  txt('brightness','L: frame brightness',x,564,37,DIM);
  ln('a',905,277,967,277,INK,4);ln('b',905,443,967,443,INK,4);ln('c',967,277,967,443,INK,4);
  arrow('training',967,360,1099,360,INK);
  txt('method','Ridge fit',r,255,47);
  eq('model','\\widehat e=\\mathbf z^{\\mathsf T} w+c',r,372,39,P);
  eq('penalty','\\lambda=10',r,475,39);
  txt('source','416 training windows',800,709,47,INK);
  return;
 }
 ledger(n,true);
}
function route(k,y,from,to,c=INK,x=800,w=160){
 txt(k+'src',from,x-w,y,46,c,'right');arrow(k+'line',x-w+48,y,x+w-48,y,INK,4);
 txt(k+'dst',to,x+w,y,46,INK,'left');
}
function conclude(n){
 if(n===48){
  route('we',261,'Visual change','Soundtrack level',M);
  route('enc',559,'Movie features','Brain response',P);
  txt('scope','Stimulus comparison',800,151,40,DIM);
  txt('literature','Neural encoding',800,449,40,DIM);
  return;
 }
 if(n===49){
  const ys=[197,445,690];
  for(let j=0;j<3;j++){
   const y=ys[j],c=[SKY,P,M][j];
   txt('kind'+j,['Residualize','Mask','Refit'][j],419,y,48,c,'right',600);
   if(j===0)eq('minus','x-\\widehat x_{\\rm visual}',988,y,52);
   else{
    ['Audio','Text','Video'].forEach((s,i)=>{
     const x=596+i*167;
     txt('mod'+j+i,s,x,y,36,i===2?DIM:INK);
     if(i===2)ln('absent'+j,x-50,y+20,x+50,y-20,HOT,5);
    });
    arrow('arrow'+j,1027,y,1139,y);txt('fit'+j,j===1?'Fixed fit':'New fit',1311,y,42,c);
   }
  }
  return;
 }
 if(n===50){
  ask('Which test isolates the value of a brain recording?',113,54);
  for(let j=0;j<3;j++){
   let y=275+j*143;
   textNumber('vote'+j,'ABC'[j],284,y,52,M);
   txt('proposal'+j,['Recording versus a coin','Vision versus vision with the recording','Different films for the two models'][j],376,y,47,INK,'left');
  }
  return;
 }
 if(n===51){
  txt('scope','Proposed comparison',800,118,47,DIM);
  route('base',307,'Vision','Soundtrack level',M,847,129);
  route('full',496,'Vision + recording','Soundtrack level',P,847,129);
  txt('controls','Same held-out pairs',800,698,60,Y,'center',600);return;
 }
 if(n===52){
  const m=[1,3,6,9,18,27,54,108][values[52]],x=220,w=1160/108,base=420;
  const which=i=>Math.floor(i/m)%2===0,adj=seq(107,i=>which(i)!==which(i+1)?1:0);
  txt('fitKey','Fit',628,103,41,M);txt('testKey','Test',956,103,41,P);
  textNumber('blockSize',m+(m===1?' window per block':' windows per block'),800,211,49,INK);
  for(let i=0;i<108;i++){
   const amp=15+590*test[0][i][0],u=x+i*w;
   rect('signal'+i,u,base-amp/2,w*.82,amp,which(i)?P:M);
   if(i&&adj[i-1])ln('border'+i,u-1,base+106,u-1,base+122,Y,3);
  }
  txt('splitCount','Neighbors across the split',718,636,40,INK,'right');
  textNumber('crossed',sum(adj)+' / 107',796,636,59,Y,'left');return;
 }
 if(n===53){compare(n);return}
 if(n===54){
  const rx=326,ry=451,R=183;
  for(let i=0;i<108;i++)ln('close'+i,...polar(rx,ry,R-19,i),...polar(rx,ry,R,i),i%9===0?INK:FAINT,i%9===0?5:3);
  const r=test[0];
  for(let i=0;i<108;i++)ln('signal'+i,...polar(rx,ry,R-27,i),...polar(rx,ry,R-27-500*r[i][1],i),P,5);
  for(let j of [0,1])ln('hand'+j,rx,ry,...polar(rx,ry,208,j),j===0?M:Y,5);
  ball('pivot',rx,ry,10,INK);
  txt('closer','One score fits',655,380,94,INK,'left',600);
  txt('earned','two clocks.',655,505,110,Y,'left',600);
 }
}

const refs=TalkSources.collect(window.studySources);
const creditsLines=[
 'StudyForrest stimulus annotations. Measurements shown here are new calculations from the released tables.',
 'Only numeric annotations are used. No film, soundtrack or participant recordings are reproduced.',
 'Fira Sans: <a href="fonts/OFL.txt">SIL Open Font License</a>. Equations: <a href="katex/LICENSE">KaTeX</a> and <a href="katex/FONT-LICENSE">font licenses</a>.'
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scale=1;
function resize(){
 scale=Math.min(innerWidth/1600,innerHeight/900);
 document.documentElement.style.setProperty('--zoom',String(scale));
 const safe=innerHeight-41;
 dock.style.top=Math.round(Math.min(safe,innerHeight/2+332*scale+(innerHeight>innerWidth?45:0)))+'px';
 dock.style.width=Math.round(Math.max(115,Math.min(innerWidth-18,(sweep.hidden?1220:825)*scale+(innerHeight>innerWidth?148:0))))+'px';
 dispatchEvent(new Event('guilloche:refresh'));
}
function stepValue(n){
 values[n]=sweep.valueAsNumber;
 if(n===36||n===38)values[n===36?38:36]=values[n];
 sweep.setAttribute('aria-valuetext',experiments[n][5](values[n]));
 showState(n);
}
function setVote(n,i){
 answers[n]=answers[n]===i?null:i;
 [...ballot.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(answers[n]===j)));
}
function controls(n){
 const s=experiments[n],c=choices[n];
 dock.hidden=!(s||c);sweep.hidden=!s;ballot.hidden=!c;ballot.replaceChildren();
 if(s){
  const [lo,hi,step,init,label,render]=s;
  Object.assign(sweep,{min:lo,max:hi,step:step,value:values[n]});
  sweep.setAttribute('aria-label',label);
  sweep.setAttribute('aria-valuetext',render(values[n]));
 }
 if(c){
  c.forEach((option,i)=>{
   const el=document.createElement('button');el.type='button';
   el.textContent=option;el.setAttribute('aria-pressed',String(answers[n]===i));el.onclick=()=>setVote(n,i);
   ballot.append(el);
  })
 }
 resize();
}
function showState(n){
 paint(n);
 const texts=Array.from(layout(n).values()).filter(m=>m.t==='text'||m.t==='math').map(m=>m.s);
 canvas.setAttribute('aria-label',texts.join('; '));
}
function showRefs(n){
 const a=n-55,start=a*5;
 TalkSources.render($('sources'),refs.slice(start,start+5),{columns:2,start:start+1});
 $('credit').innerHTML=creditsLines[a];
}
const duration=i=>({1:1820,4:1340,5:1550,7:1100,9:1200,10:1130,13:1340,16:1200,17:1280,18:1180,20:1300,21:1190,23:1080,26:1610,28:1260,30:1460,31:1260,33:1320,36:1150,39:1240,41:1170,44:1310,50:1110,53:1400})[i]||960;
let index=0,position=1,rAF=0,prior=null,paused=false,goal=1;
const count=57,nav=ProjectionControls.mount({count,goTo:i=>go(i+1,document.activeElement===document.querySelector('.projection-seek input')||seeking),replayAtEnd:true});
const range=document.querySelector('.projection-seek input');
range.dataset.guilloche='off';
let seeking=false;
range.addEventListener('input',()=>{seeking=true;queueMicrotask(()=>seeking=false)},{capture:true});
function settle(){
 position=goal;index=goal;prior=null;paused=false;document.body.dataset.motion='still';
 cancelAnimationFrame(rAF);rAF=0;
 credits.hidden=goal<=54;canvas.hidden=goal>54;math.hidden=goal>54;
 if(goal>54)showRefs(goal);else showState(goal);
 controls(goal);
}
function animate(t){
 if(paused)return;
 if(prior===null)prior=t;
 let left=Math.min(goal,Math.floor(position)),delta=t-prior;
 if(position>goal&&position===Math.floor(position))left=position-1;
 if(position>goal)left=goal;
 prior=t;
 position+=Math.sign(goal-position)*Math.min(delta/duration(left),Math.abs(goal-position));
 if(Math.abs(position-goal)<1e-7){settle();return}
 const n=Math.floor(position);
 paint(n,position-n);
 rAF=requestAnimationFrame(animate);
}
function go(n,instant=false,replay=false){
 n=Math.max(1,Math.min(count,n));
 if(n===goal&&!instant&&!replay&&index===goal&&!paused)return;
 const earlier=goal;goal=n;
 cancelAnimationFrame(rAF);paused=false;prior=null;
 nav.update(n-1);
 document.body.dataset.beat=String(n);
 if(location.hash!=='#'+n){try{history.replaceState(null,'','#'+n)}catch{location.hash=String(n)}}
 if(n===1&&earlier===count){for(const [k,e]of Object.entries(experiments))values[k]=e[3];for(const k of Object.keys(answers))delete answers[k]}
 if(instant||reduced.matches||Math.abs(n-position)>1||n>54||position>54||position===n)settle();
 else{
  index=0;document.body.dataset.motion='moving';dock.hidden=true;
  if(dock.contains(document.activeElement))document.activeElement.blur();
  canvas.removeAttribute('aria-label');
  if([20,21,30].includes(goal)||[20,21,30].includes(Math.floor(position)))paint(Math.floor(position),position%1);
  rAF=requestAnimationFrame(animate);
 }
}
function pause(){
 if(index)return;
 paused=!paused;document.body.dataset.motion=paused?'paused':'moving';
 cancelAnimationFrame(rAF);if(!paused){prior=null;rAF=requestAnimationFrame(animate)}
}
function restart(){
 if(goal<2||goal>54){settle();return}
 position=goal-1;go(goal,false,true);
}
function reset(){
 if(document.body.dataset.motion!=='still')settle();
 if(experiments[goal]){
  values[goal]=experiments[goal][3];sweep.value=values[goal];stepValue(goal);
 }else if(choices[goal]){delete answers[goal];controls(goal)}
}
sweep.addEventListener('input',()=>{if(experiments[index])stepValue(index)});
function decode(){
 const k=location.hash.slice(1);
 return /^\d+$/.test(k)&&+k>=1&&+k<=count?Number(k):1;
}
addEventListener('hashchange',()=>go(decode(),true));
addEventListener('resize',resize);
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 const k=e.key,focus=e.target,form=focus===sweep||focus===range;
 if(form&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(k))return;
 if((k===' '||k==='Enter')&&focus?.matches('button,a'))return;
 if(['ArrowRight','ArrowDown','PageDown',' '].includes(k))go(goal+1);
 else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k))go(goal-1);
 else if(k==='Home')go(1,true);
 else if(k==='End')go(count,true);
 else if(k.toLowerCase()==='p')pause();
 else if(k.toLowerCase()==='r')e.shiftKey?go(1,true):restart();
 else if(k==='0')reset();
 else if(k==='Escape'&&form)focus.blur();
 else return;e.preventDefault();
});
let touch;
stage.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{
 if(!touch)return;const p=e.changedTouches[0],dx=p.clientX-touch.clientX,dy=p.clientY-touch.clientY;
 if(Math.abs(dx)>Math.max(46,2*Math.abs(dy)))go(goal+(dx<0?1:-1));touch=null;
},{passive:true});
reduced.addEventListener('change',()=>{if(reduced.matches&&!index)settle()});
resize();
Promise.all([document.fonts.load('400 40px "Fira Sans"'),document.fonts.load('600 70px "Fira Sans"')]).then(()=>{
 go(decode(),true);
 document.body.dataset.ready='true';
});
})();
