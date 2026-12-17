'use strict';
const paper='#111111', ivory='#f2f0e9', grey='#bdbbb5', rail='#494946', teal='#86d8ca', gold='#ffd54a', pink='#efa4c7', red='#ff8375';
const TAU=2*Math.PI,rad=d=>d*Math.PI/180, lim=(t,low=0,high=1)=>Math.max(low,Math.min(t,high));
const cm=(x,d=2)=>(100*x).toFixed(d)+' cm', nos=x=>Math.round(x).toLocaleString('en-US');
const five=readings.five, three=readings.three, m=five.mono, s=five.stereo, u=three.mono;
const field=document.getElementById('field'),ctx=field.getContext('2d',{alpha:false});
let nodes;
function item(id,p,draw,options={}){
 if(nodes.has(id))throw Error('Repeated mark: '+id);
 nodes.set(id,{id,p,draw,a:1,...options})
}
function ink(a,b,c,d,color=grey,weight=2,dash=[]){
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.setLineDash(dash);
 ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();ctx.restore();
}
function dot(x,y,r,color,hollow=0){
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);
 if(hollow){ctx.lineWidth=hollow;ctx.strokeStyle=color;ctx.stroke()}else{ctx.fillStyle=color;ctx.fill()}
}
function stroke(points,col,width=2,dash=[]){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
}
function fill(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function arrow(x,y,a,b,c,w=3){
 const h=Math.atan2(b-y,a-x),sz=10+w;
 ink(x,y,a,b,c,w);
 ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a-sz*Math.cos(h-.5),b-sz*Math.sin(h-.5));ctx.lineTo(a-sz*Math.cos(h+.5),b-sz*Math.sin(h+.5));ctx.closePath();ctx.fillStyle=c;ctx.fill()
}
function txt(id,str,x,y,size=30,c=ivory,align='center',weight=400){
 const label=String(str);
 item('t/'+id+'/'+label,[x,y,size],([a,b,q])=>{
  ctx.fillStyle=c;ctx.font=weight+' '+q+'px "Fira Sans",sans-serif';ctx.textBaseline='middle';ctx.textAlign=align;
  ctx.fillText(label,a,b)
 },{label})
}
function math(id,source,x,y,size=40,color=ivory){item('math/'+id+'/'+source,[x,y,size],null,{source,color})}
function line(id,x,y,a,b,c=rail,w=2,dash=[]){item('rule/'+id,[x,y,a,b],p=>ink(...p,c,w,dash))}
function q(id,str,y=100,size=45){txt(id,str,640,y,size,ivory,'center',600)}
function num(id,str,x,y,size=46,col=ivory,align='center'){txt(id,str,x,y,size,col,align,600)}
function key(id,label,x,y,col,dashed=false,sz=28){
 line(id+'.key',x,y,x+48,y,col,4,dashed?[8,7]:[]);txt(id,label,x+66,y,sz,col,'left',600)
}
function axes(id,x,y,w,h,max,tick,unit){
 line(id+'.base',x,y,x+w,y,grey,1.7);
 for(let i=0;i<=max;i+=tick){
  const yy=y-i*h/max; if(i)line(id+'.grid'+i,x,yy,x+w,yy,rail,1.5,[3,8]);
  txt(id+'.left'+i,''+i,x-20,yy,24,grey,'right');
 }
 txt(id+'.unit',unit,x,y-h-44,25,grey,'left')
}
function block(id,label,x,y,value,unit,max,w=560,color=teal,decimal=2,opts={}){
 const a=lim(value/max)*w;
 if(label)txt(id+'.key',label,x-30,y,opts.fs||30,ivory,'right',500);
 line(id+'.rule',x,y,x+w,y,rail,2);
 item('block/'+id,[x,y,a],([X,Y,z])=>{
  fill(X,Y-13,z,26,color); if(opts.striped){ctx.save();ctx.beginPath();ctx.rect(X,Y-13,z,26);ctx.clip();for(let i=-20;i<z+20;i+=11)ink(X+i,Y+13,X+i+17,Y-13,paper,1.4);ctx.restore()}
 },{isBar:true});
 num(id+'.value',decimal===null?nos(value):value.toFixed(decimal)+unit,x+w+22,y,opts.ns||34,color,'left')
}
function disk(id,x,y,r,col=teal,w=3){item('dot/'+id,[x,y,r],([X,Y,R])=>dot(X,Y,R,col,w))}
function route(id,arr,x,y,k,theta=0,lift=0,color=teal,dashed=false,thick=4){
 item('r/'+id,[x,y,k,theta,lift,thick],([X,Y,K,t,z,width])=>{
  const a=Math.cos(rad(t)),b=Math.sin(rad(t)),sheet=Math.cos(z*.88);
  const pts=arr.map(p=>[X+K*(a*p[0]-b*p[1]),Y-K*(sheet*(a*p[1]+b*p[0])+Math.sin(z*.88)*p[2])]);
  if(z>.0001){
   ctx.save();ctx.globalAlpha*=z;
   const foot=pts.map((v,i)=>[v[0],v[1]+(arr[i][2]+2.2)*K*.88*z]);
   stroke(foot,'#354743',2);
   for(let i=1;i<pts.length;i++){
    const p=pts[i-1],q=pts[i],s=foot[i-1],v=foot[i];
    const g=ctx.createLinearGradient(0,Math.min(p[1],q[1]),0,Math.max(s[1],v[1]));
    g.addColorStop(0,'rgba(125,229,209,.42)');g.addColorStop(.75,'rgba(38,111,101,.11)');g.addColorStop(1,'rgba(30,95,86,.03)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.lineTo(...v);ctx.lineTo(...s);ctx.closePath();ctx.fill();
    if(i%3===0)ink(...q,...v,'rgba(143,223,209,.27)',1.2);
   }
   for(let l=1;l<6;l++)stroke(pts.map((p,i)=>[p[0],p[1]+(foot[i][1]-p[1])*l/7]),'rgba(163,231,219,'+(0.19-l*.02)+')',1.2);
   ctx.restore()
  }
  stroke(pts,color,width,dashed?[11,8]:[]);
  if(z>.01){
   ctx.save();ctx.globalAlpha*=z;
   stroke(pts,'#e1fff8',1.8);
   for(let i=3;i<pts.length;i+=6){let [a,b]=pts[i];dot(a,b,3.7,paper);dot(a,b,2.3,gold)}
   ctx.restore()
  }
 })
}
function ticks(id,x,y,k,len){
 line(id+'-s',x,y,x+k*len,y,grey,2);line(id+'-s1',x,y-6,x,y+6,grey,2);line(id+'-s2',x+k*len,y-6,x+k*len,y+6,grey,2);
 txt(id+'-scale',len+' m',x+k*len/2,y+30,24,grey)
}
function origin(id,x,y,c){disk(id,x,y,9,c,2);line(id+'a',x-15,y,x+15,y,c,2);line(id+'b',x,y-15,x,y+15,c,2)}
function intro(n,v){
 if(n===1){
  route('trace05',m.ref,868,315,32,-12,1,teal,false,6);
  for(const [i,a] of ['Comparing','visual–inertial','trajectories'].entries())txt('title'+i,a,64,248+i*75,69,ivory,'left',600);
  return
 }
 if(n===2){route('trace05',m.ref,610,343,31,0,0);return}
 if(n<=5){
  route('trace05',m.ref,610,289,16.6,0,0,teal,false,4);
  let a=n===5?v:-42,X=n===3?767:610,Y=n===3?294:289;
  route('copy05',m.ref,X,Y,16.6,a,0,pink,true,4);
  origin('pinA',610,289,teal);origin('pinB',X,Y,pink);
  ticks('copy',96,462,16.6,5);
  key('reference','Reference',78,93,teal);key('model','Model copy',935,93,pink,true);
  if(n===3)q('shift','Is a shift enough?',553,41);
  if(n===5)num('angle','Extra yaw  '+(v>0?'+':'')+v+'°',640,551,38,gold);
  return
 }
 route('trace05',m.ref,368,320,25,0,0,teal,false,3.7);
 route('record05',m.fixed,368,320,25,0,0,pink,true,3.8);
 key('reference','Reference',776,152,teal);key('estimate','05: mono + inertial',776,215,pink,true);
 ticks('copy',91,545,25,5);
 txt('samples','2,216 matched times',776,319,37,ivory,'left',600);txt('period','0.05 s apart',776,371,29,grey,'left');
 txt('visible','Lines: 0.5 s means',776,454,26,grey,'left');
 let [a,b]=m.ref[100];disk('fifty',368+a*25,320-b*25,14,gold,3.5);
 num('t50pos','50 s',778,528,35,gold,'left')
}
function euclid(n){
 const [h,x,y,z,l]=m.trio[1];
 if(n<=8){
  num('t50','50 s',183,121,42,gold,'left');
  txt('data','3D position error',183,179,31,ivory,'left');
  const px=190,py=433,k=1100;
  line('lx',px,py,px+k*x,py,teal,5);line('ly',px+k*x,py,px+k*x+k*y*.6,py-k*y*.8,pink,5);line('lz',px+k*x+k*y*.6,py-k*y*.8,px+k*x+k*y*.6,py-k*y*.8-k*z,gold,5);
  num('ex',cm(x),370,479,30,teal);
  num('ey',cm(y),658,406,30,pink,'left');num('ez',cm(z),668,295,30,gold,'left');
  disk('fifty',px,py,10,ivory,3);disk('tip',px+k*x+k*y*.6,py-k*y*.8-k*z,8,ivory,3);
  if(n===8){
   line('length',px,py,px+k*x+k*y*.6,py-k*y*.8-k*z,ivory,4,[8,7]);
   math('dist','d=\\sqrt{x^2+y^2+z^2}',972,282,32);
   num('answer50',cm(l),972,387,54,ivory)
  }else{txt('concept','Which term vanishes',979,253,35);txt('concept2','from a top view?',979,303,35)}
  return
 }
 if(n>=9&&n<=10){
  const scale=4.75;
  const start=[220,575,984];
  for(let i=0;i<3;i++){
   const [t,,,,d]=m.trio[i],side=d*100*scale,X=start[i]-side/2;
   txt('t'+i,t+' s',start[i],413,30,grey);
   num('d'+i,cm(d),start[i],110,42,teal);
   item('sq'+i,[X,363,side,n===9?0:side],([x,y,s,h])=>{fill(x,y-h,s,h,'#234943');ink(x,y,x+s,y,teal,4);if(h>0){ink(x,y,x,y-h,teal,2);ink(x,y-h,x+s,y-h,teal,2);ink(x+s,y-h,x+s,y,teal,2)}})
  }
  if(n===9)q('typ','What counts as a typical miss?',549,42);
  if(n===10){
   math('rms','\\mathrm{RMSE}=\\sqrt{\\tfrac{d_1^2+d_2^2+d_3^2}{3}}',466,543,36);
   num('ans','34.27 cm',939,545,54,gold)
  }
 }
}


function split(n){
 const x=238,w=888,cut=x+w*10/m.T,finish=x+w;
 const one=n===12,wide=n===11;
 const y=wide?279:one?153:198;
 const anchor=n>12&&n<15;
 const Y=n===11?394:one?206:382;
 const tag=('A   10 s');
 function strip(k,a,b,y,c,label){
  line(k+'space',x,y,finish,y,rail,2);
  item('tape/'+k,[a,b,y],([X,Z,V])=>{
   fill(X,V-9,Z-X,18,c);
   for(let i=Math.ceil((X-x)/8);i<=(Z-x)/8;i++)ink(x+i*8,V+8,x+i*8,V+(i%10===0?19:13),c,1);
   ink(X,V-16,X,V+16,c,2.5);ink(Z,V-16,Z,V+16,c,2.5);
  });
  txt(k+'.key',label,x-33,y,29,ivory,'right',600);
 }
 if(n<15){
  const y0=y-47;
  txt('time0','0 s',x,y0,22,grey);txt('time10','10 s',cut+10,y0,23,gold);txt('timeEnd','110.75 s',finish,y0,23,grey);
  strip('a',x,cut,y,teal,n<=12?'Fit':'Fit A');
  if(anchor)strip('b',x,finish,y+78,pink,'Fit B');
  strip('scored',cut,finish,Y,gold,'Score');
  if(wide){num('pop1','201',x+(cut-x)/2,y+60,31,teal);num('pop2','2,015',cut+(finish-cut)/2,Y+65,38,gold);txt('pop','Matched positions',640,553,30,grey)}
  if(one){
   axes('rm',cut,525,finish-cut,200,60,20,'RMSE (cm)');
   const dx=(finish-cut)/48;
   m.resid.forEach((a,i)=>item('bp'+i,[cut+i*dx+1,525,a[0]*100*200/60],([X,Y,H])=>fill(X,Y-H,dx-2,H,teal)));
   num('late',cm(m.P.later),finish,277,46,gold,'right')
  }
  if(anchor){
   if(n===13)txt('assump','Least squares: yaw and translation',640,77,33);
   else{
    txt('fitContract','Fixed paths; equal-weight least squares',640,57,34,ivory,'center',600);
    txt('fitFreedom','One yaw and one translation per fit',640,103,27,grey)
   }
   if(n===13)txt('template','Same 2,015 later positions',640,522,42,ivory,'center',600);
   if(n===14)q('strict','Can B raise the later RMSE?',525,43);
  }
  return
 }
 const prefix=n===16;
 txt('measure',prefix?'First 201 positions':'Later 2,015 positions',640,137,42,ivory,'center',600);
 txt('stat','3D RMSE',298,224,28,grey,'left');
 const key=prefix?'prefix':'later';
 block('first','Fit A',300,322,100*m.P[key],' cm',45,638,teal,2,{ns:42});
 block('last','Fit B',300,443,100*m.G[key],' cm',45,638,pink,2,{ns:42,striped:true});
 txt('read1','First 10 s',300,559,26,teal,'left');
 txt('read2','All times',938,559,26,pink,'right')
}
function budget(n){
 txt('bk1','Early sum of squares',341,109,30,teal);
 txt('bk2','Later sum of squares',903,109,30,pink);
 math('P','P=\\sum_{t\\leq10}d_t^2',341,187,31,teal);
 math('L','L=\\sum_{t>10}d_t^2',903,187,31,pink);
 line('account',165,272,1115,272,rail,2);
 if(n<=18){
  math('prefixBest','P(A)\\le P(B)',640,355,41);
  if(n===17)txt('bkq','A fits the first 10 seconds.',640,502,33,ivory);
  else math('allBest','P(B)+L(B)\\le P(A)+L(A)',640,489,40);
  return
 }
 math('bound','L(A)-L(B)\\ge P(B)-P(A)\\ge 0',640,351,36,ivory);
 if(n===19){
  txt('spend1','Early cost',818,459,29,teal);
  num('perA','0.061 → 10.922 m²',818,515,38,teal);
  txt('perB','Later saving?',339,512,39,pink)
 }else{
  txt('spend1','Early cost increase',891,454,28,teal);txt('saved1','Later saving',352,454,28,pink);
  num('perA',m.gain[0].toFixed(3)+' m²',891,526,47,teal);
  num('perB',m.gain[1].toFixed(3)+' m²',352,526,47,pink);
  item('cost-A',[891,583],([x,y])=>{const w=240*m.gain[0]/m.gain[1];fill(x-w/2,y-5,w,10,teal)});
  item('cost-B',[352,583],([x,y])=>fill(x-120,y-5,240,10,pink));
 }
}
function single(n,v){
 if(n<23){
  key('keyA','A: first 10 s',229,105,teal);key('keyB','B: all times',721,105,pink,true);
  const x=205,scale=16.3;
  if(n===22){const at=x+10*scale;line('radius',at,169,at,477,gold,2,[9,9]);txt('radius','10 cm',at,150,25,gold)}
  m.trio.forEach(([t,,,,a,b],i)=>{
   const y=223+104*i;
   txt('t'+i,t+' s',x-30,y,31,grey,'right');line('pair'+i,x,y,x+50*scale,y,rail,2);
   for(const [k,d,c] of [['a',a,teal],['b',b,pink]]){
    const p=x+100*d*scale;
    disk(k+i,p,y,7,c,k==='a'?0:3);
    txt('miss'+i+k,cm(d),p,y+(k==='a'?-29:30),25,c)
   }
  });
  if(n===21)txt('worse','373 of 2,015 errors grew.',640,563,40,ivory,'center',600);
  else q('must','Which fit must keep more within 10 cm?',541,39)
 }else{
  const t=n===23?10:v;
  txt('amount','Within '+t+' cm',640,93,44,gold,'center',600);
  const arr=[m.cP,m.cG],x=134,w=649,h=303,y=489,series=[teal,pink];
  axes('count',x,y,w,h,2015,500,'Positions');
  for(let k=0;k<=60;k+=10)txt('k'+k,''+k,x+k*w/65,y+32,23,grey);
  txt('rcm','Radius (cm)',x+w/2,y+72,25,grey);
  arr.forEach((row,j)=>{
   item('cumulative'+j,[n===23?t:65],([l])=>{
    const pts=row.slice(0,Math.floor(l)+1).map((value,i)=>[x+i*w/65,y-value*h/2015]);
    stroke(pts,series[j],3.2,j?[8,6]:[])
   })
  });
  const xx=x+t*w/65;
  line('cumulative',xx,y-h,xx,y,gold,1.8,[4,5]);
  for(const [j,label] of ['A: first 10 s','B: all times'].entries()){
   const iso=arr[j][t];
   disk('c'+j,xx,y-iso*h/2015,j===0?5:9,series[j],j===0?0:2);
   key('c'+j,label,875,210+160*j,series[j],j===1,27);
   num('n'+j,nos(iso),940,276+160*j,49,series[j],'left');
  }
 }
}
function sweep(n,v){
 const later=n===50,relative=n===36;
 const cap=later?7:relative?25:50,mult=later?1:100;
 const x=141,y=488,w=645,h=289;
 const rows=later?[u.sweep]:relative?[m.relative,s.relative]:[m.sweep,s.sweep];
 const j=relative?v-1:Math.round((v-10)*2);
 const Y=(a)=>y-a*h*mult/cap;
 const colors=[teal,pink];
 const sample=relative?4:3;
 const X=(i)=>x+w*i/(rows[0].length-1);
 const top=later?'03: after 20 s':relative?'1,815 common starts':'05: after 20 s';
 txt('sweep.tag',top,136,87,34,ivory,'left',600);
 num('sweep.setting',(relative?'Interval: ':'Fit through ')+v+' s',1143,87,38,gold,'right');
 axes('sweep',x,y,w,h,cap,later?1:relative?5:10,later?'RMSE (m)':'RMSE (cm)');
 rows.forEach((values,i)=>{
  item('sg'+i,[1],()=>{
   const pts=values.map((a,k)=>[X(k),Y(a[sample])]);stroke(pts,colors[i],3,i?[7,7]:[]);
   for(const [X1,Y1] of pts){dot(X1,Y1,5,paper);dot(X1,Y1,4,colors[i],i?2:0)}
  });
  const dy=later?316:229+i*152;
  key('sweep'+i,i===0?'Mono':'Stereo',872,dy,colors[i],i>0);
  num('z'+i,later?values[j][sample].toFixed(3)+' m':cm(values[j][sample]),935,dy+66,44,colors[i],'left');
 });
 if(later){
  line('half',x,Y(.5),x+w,Y(.5),gold,2,[6,5]);
  txt('guideHalf','0.5 m',816,Y(.5),26,gold,'left')
 }
 line('sweep.read',X(j),y-h,X(j),y,gold,1.7,[5,6]);
 rows.forEach((a,i)=>disk('knob'+i,X(j),Y(a[j][sample]),i===0?9:14,colors[i],3));
 rows[0].forEach((a,k)=>{if(relative||k%4===0)txt('sx'+k,relative?k+1:a[0],X(k),y+29,24,grey)});
 txt('xu',relative?'Interval (s)':'Last fit time (s)',x+w/2,y+67,25,grey)
}
function held(n,v){
 if(n===29){sweep(n,v);return}
 if(n===25||n===27){
  const x=258,w=862,y=201;
  const xx=t=>x+w*t/m.T;
  const keys=['A: first 10 s','C: first 20 s','Scored'];
  const colors=[teal,pink,gold];
  for(const [i,b] of [[0,0],[10,1],[20,2],[110.75,3]])txt('split'+b,i+' s',xx(i),139,24,grey);
  for(let i=0;i<3;i++){
   const yy=y+i*92;
   txt('set'+i,keys[i],x-19,yy,28,colors[i],'right');
   const a=i===2?xx(20):x,b=i===2?x+w:xx(i?20:10);
   line('fit0'+i,x,yy,x+w,yy,rail,3);
   line('fit1'+i,a,yy,b,yy,colors[i],17);
   line('barend'+i,b,yy-16,b,yy+16,colors[i],2)
  }
  line('lock',xx(20),166,xx(20),428,grey,2,[4,7]);
  if(n===25)txt('hold','1,815 positions after 20 s',676,507,38,ivory,'center',600);
  if(n===27)q('must','Whose later error must fall from A to C?',528,40);
  return
 }
 const mid=n===26;
 if(mid)math('which','10\\,\\mathrm{s}<t\\le20\\,\\mathrm{s}',640,101,35);else txt('which','After 20 s',640,101,41,ivory,'center',600);
 key('from','A: first 10 s',330,184,teal);key('to','C: first 20 s',737,184,pink,true);
 const col=[teal,pink],x0=314,unit=mid?3:50;
 for(const [i,r] of [m,s].entries()){
  let y=302+167*i;
  txt('cam'+i,i?'Stereo':'Mono',x0-35,y+25,34,ivory,'right',600);
  for(let j=0;j<2;j++){
   const val=100*r.sweep[j*20][mid?5:3];
   block('case'+i+j,'',x0,y+j*56,val,' cm',unit,625,col[j],2,{striped:j===1});
  }
 }
 txt('rmse','3D RMSE',x0,611,26,grey,'left')
}


function relativeModel(n,v){
 const a=n===30?-12:n===31?v:21;
 const X=n===30?490:361,Y=n===30?393:n===31?294:314,K=n===30?119:n===31?54:69;
 item('local-axes',[X,Y,K,a,n===30?0:1],([x,y,k,deg,view])=>{
  const c=Math.cos(rad(deg)),s=Math.sin(rad(deg));
  const p=(u,w)=>[x+k*(c*u-s*w),y-k*(s*u+c*w)];
  ctx.save();ctx.globalAlpha*=view;
  for(let i=-2;i<=4;i++)ink(...p(i,-1),...p(i,2),rail,1.35);
  for(let i=-1;i<=2;i++)ink(...p(-2,i),...p(4,i),rail,1.35);
  arrow(x,y,...p(1,0),ivory,2.6);arrow(x,y,...p(0,1),ivory,2.6);
  ink(...p(1.13,0),...p(3,0),grey,2,[6,5]);ink(...p(3,0),...p(3,1),pink,4);
  ctx.restore();
  arrow(x,y,...p(3,1),teal,5.5);dot(x,y,8,ivory);dot(...p(3,1),10,gold,2.5)
 });
 if(n===30){
  txt('departure','Start',X-34,Y,31,ivory,'right');txt('finish','End',942,351,31,gold,'left');
  q('turn','What survives a change of coordinates?',126,41)
 }
 if(n===31){
  txt('page','Sheet rotation',890,166,30,grey);
  num('turn',v+'°',890,240,57,gold);
  txt('body','Local components',890,370,30,grey);
  math('comps','(3,\\ 1)',890,453,45,teal)
 }
 if(n===32){
  math('step','d=R_i^\\mathsf{T}(p_j-p_i)',904,217,33,teal);
  math('cancel','d^{\\prime}=(QR_i)^\\mathsf{T}Q(p_j-p_i)',904,337,29);
  math('unity','Q^\\mathsf{T}Q=I',904,446,35,gold);
  txt('axisInfo','Start frame',381,525,29,grey)
 }
}
function compass(n,v){
 if(n===36){sweep(n,v);return}
 const short=n===33||n===34||n===51;
 const other=n>=51;
 const src=other?three:five,index=short?0:9;
 const M=src.mono.relative[index],S=src.stereo.relative[index];
 txt('relid',(other?'03':'05')+': local displacement error',640,108,40,ivory,'center',600);
 txt('interval', (short?'1 s':'10 s')+' interval',300,191,31,gold,'left',600);
 txt('pairs',nos(M[0])+' pairs',948,191,28,grey,'right');
 block('rmse.mono','Mono',300,294,100*M[1],' cm',23,645,teal,2,{ns:41});
 block('rmse.stereo','Stereo',300,391,100*S[1],' cm',23,645,pink,2,{ns:41,striped:true});
 if(n===34)q('switch','Which RMSE is lower at 10 s?',524,38);
 else if(n===51)q('switch','Will the order reverse at 10 s?',524,38);
 else if(n===52||n===35){
  txt('prior','1 s RMSE',300,547,27,grey,'left');
  num('priorm',cm(src.mono.relative[0][1]),647,547,35,teal);num('priors',cm(src.stereo.relative[0][1]),940,547,35,pink);
 }else txt('score','3D RMSE',300,497,27,grey,'left')
}
function decomposition(n){
 if(n===37){
  const x=241,y=411,a=484,b=365,t=.643;
  item('tri',[x,y,a,b,t],([a0,b0,u,v,s])=>{
   const X=a0+v*Math.cos(s),Y=b0-v*Math.sin(s);
   ink(X,Y,a0+u,b0,gold,3,[10,7]);
   arrow(a0,b0,a0+u,b0,teal,5);
   arrow(a0,b0,X,Y,pink,5);
   ctx.beginPath();ctx.arc(a0,b0,83,-s,0);ctx.strokeStyle=grey;ctx.lineWidth=2.3;ctx.stroke()
  });
  math('angle','\\phi',357,375,28,grey);
  math('a','a',493,451,34,teal);math('b','b',345,290,34,pink);
  txt('mismatch','Vector miss',871,288,29,gold,'left',600);
  line('attach',850,288,665,302,gold,1.6);
  math('split','d^2=(a-b)^2+2ab(1-\\cos\\phi)',640,561,40);
  return
 }
 txt('title','10 s local displacement error',640,98,39,ivory,'center',600);
 txt('termL','Length',474,192,30,teal);txt('termD','Direction',762,192,30,pink);
 txt('termS','Total',1051,192,30,grey);
 for(const [i,r] of [m,s].entries()){
  let row=r.relative[9],x=235,y=295+138*i;
  const a=row[2]**2*10000,b=row[3]**2*10000;
  txt('kind'+i,i?'Stereo':'Mono',x-28,y,31,ivory,'right',600);
  item('parts'+i,[a,b],([u,v])=>{
   const k=1.63;
   fill(x,y-24,u*k,48,teal);
   fill(x+u*k,y-24,v*k,48,pink);
   const x0=x+u*k;ctx.save();ctx.beginPath();ctx.rect(x0,y-24,v*k,48);ctx.clip();
   for(let r=-50;r<v*k;r+=14)ink(x0+r,y+24,x0+r+29,y-24,paper,1.2);
   ctx.restore()
  });
  num('LL'+i,a.toFixed(1),x+a*.815,y+53,27,teal);
  num('DD'+i,b.toFixed(1),x+a*1.63+b*.815,y+53,27,pink);
  num('SS'+i,(a+b).toFixed(1)+' cm²',1051,y,35);
 }
 txt('units','Mean squared error',640,575,30,grey)
}
function starts(n){
 if(n===39){
  txt('span','Distance along the sampled path',640,116,40,ivory,'center',600);
  txt('interval','First 10 seconds',329,215,30,grey,'left');
  for(const [i,data] of [m,u].entries())block('walk'+i,i?'03':'05',324,327+i*116,data.pdist,' m',3.15,585,i?pink:teal,3,{ns:43,striped:i>0});
  txt('missing','Do both reveal the heading?',640,564,38);
  return
 }
 const colors=[teal,pink],scale=289;
 txt('over','From above',457,87,29,grey);txt('side','From the side',859,87,29,grey);
 for(const [i,r] of [m,u].entries()){
  const y=i?409:219,c=colors[i];
  txt('group'+i,i?'03':'05',171,y+32,41,c,'left',600);
  for(let j=0;j<2;j++){
   const x=j?861:445,Y=y+(j?29:-33),j0=j+1;
   line('planeX'+i+j,x-105,Y,x+161,Y,rail,1.35);
   line('planeY'+i+j,x,Y-(j?112:68),x,Y+(j?62:139),rail,1.35);
   item('track'+i+j,[x,Y,scale],([X,H,S])=>{
    const pts=r.ref_pre.map(p=>[X+p[0]*S,H-p[j0]*S]);
    stroke(pts,c,3.25);
    pts.forEach(([a,b])=>dot(a,b,2.95,c));
    dot(...pts[0],6,ivory,2);dot(...pts.at(-1),5,c)
   });
   if(n===41&&j===0)disk('radius'+i,x,Y,r.P.rx*scale,gold,2.3);
  }
  if(n===41)num('size'+i,cm(r.P.rx),669,y+49,33,gold)
 }
 if(n===40)q('guess','Which start reveals less about yaw?',559,36);
 if(n===41)txt('rad','Horizontal RMS radius',640,607,30,gold);
 if(n===42)q('guess','A 90° turn raises which RMSE less?',559,36);
 line('small',1027,268,1027+scale*.2,268,grey,2.5);txt('small','20 cm',1061,299,23,grey)
}
const yawMiss=(r,d)=>Math.sqrt(r.P.prefix**2+2*r.P.arm*(1-Math.cos(rad(d))));
function turnExperiment(n,v){
 if(n===45){
  math('rotation','\\Delta\\mathrm{MSE}=2\\kappa(1-\\cos\\theta)',640,141,41,ivory);
  txt('cent','Horizontal co-movement',640,249,32,grey);
  const c1=(m.P.arm*10000).toFixed(1),c2=(u.P.arm*10000).toFixed(2);
  for(let i=0;i<2;i++){
   const x=i?903:368;
   num('record'+i,i?'03':'05',x,356,40,i?pink:teal);
   math('coeff'+i,'\\kappa='+(i?c2:c1)+'\\,\\mathrm{cm}^2',x,428,30,i?pink:teal);
  }
  math('ninety','\\theta=90^\\circ\\quad\\Rightarrow\\quad\\Delta\\mathrm{MSE}=2\\kappa',640,555,30,gold);
  return
 }
 const z=n===44?v:90;
 txt('prefix','First 10 s RMSE',144,100,37,ivory,'left',600);
 num('plus','Extra yaw: '+z+'°',1140,100,38,gold,'right');
 const x=147,y=491,w=663,h=278,mx=45,c=[teal,pink];
 const X=t=>x+t*w/180,Y=d=>y-d*100*h/mx;
 axes('turn',x,y,w,h,mx,15,'RMSE (cm)');
 for(const k of [0,45,90,135,180])txt('rad'+k,k+'°',X(k),y+36,26,grey);
 line('read.yaw',X(z),y-h,X(z),y,gold,1.7,[4,5]);
 for(const [i,r] of [m,u].entries()){
  item('cost'+i,[n===44?180:90],([end])=>{
   const points=Array.from({length:Math.round(end)+1},(_,i)=>[X(i),Y(yawMiss(r,i))]);
   stroke(points,c[i],3.4,i?[10,8]:[]);dot(...points[0],6,c[i]);
  });
  const value=yawMiss(r,z);
  const row=230+i*155;
  disk('working'+i,X(z),Y(value),i?12:8,c[i],3);
  key('heading'+i,i?'03':'05',880,row,c[i],i>0);
  txt('began'+i,cm(r.P.prefix)+' →',880,row+49,25,grey,'left');
  num('meas'+i,cm(value),880,row+96,42,c[i],'left')
 }
}
function newRecord(n,v){
 if(n===50){sweep(n,v);return}
 if(n<=47){
  const shown=n===47;
  txt('head','Fitted yaw',640,97,39,ivory,'center',600);
  const cols=[teal,pink];
  txt('yp','First 10 s',537,177,29,grey);txt('yg','All times',810,177,29,grey);
  if(shown)txt('ych','Change',1063,177,29,gold);
  for(const [i,r] of [m,u].entries()){
   const y=263+153*i,c=cols[i];
   txt('case'+i,i?'03':'05',142,y,38,c,'left',600);
   const a=r.P.deg,b=r.G.deg;
   const degrees=x=>x.toFixed(2).replace('-','−')+'°';
   num('ep'+i,degrees(a),537,y,38,c);
   item('az'+i,[a],([angle])=>{
    dot(303,y,51,rail,1.7);arrow(303,y,303+49*Math.cos(rad(angle)),y-49*Math.sin(rad(angle)),c,3);
   });
   if(!i||shown){
    num('eg'+i,degrees(b),810,y,38,ivory);
    item('azB'+i,[b],([angle])=>arrow(303,y,303+49*Math.cos(rad(angle)),y-49*Math.sin(rad(angle)),ivory,2));
    if(shown)num('diff'+i,degrees(b-a),1063,y,38,gold);
   }else num('blank','?',810,y,40,grey)
  }
  if(!shown)q('place','Whose fitted yaw will change more?',544,37);
  else txt('bound','The local displacements are unchanged.',640,567,35)
  return
 }
 if(n===48){
  route('hall03',u.ref,380,330,31,0,0,teal,false,4);
  route('hall03b',u.fixed,380,330,31,0,0,pink,true,4);
  key('h1','Reference',738,137,teal);
  key('h2','03 mono: 10 s fit',738,195,pink,true);
  txt('later3','Later RMSE',738,306,29,grey,'left');
  num('large',u.P.later.toFixed(3)+' m',738,369,56,gold,'left');
  txt('last','Last miss',738,480,29,grey,'left');num('final',u.P.end.toFixed(3)+' m',738,536,42,ivory,'left');
  ticks('three',97,497,31,3);return
 }
 txt('relabel','03 mono: later RMSE',640,110,40,ivory,'center',600);
 for(const [i,[name,val]] of [['First 10 s',u.P.later],['Yaw only',u.turnOnly[1]],['Yaw and shift',u.G.later]].entries()){
  block('ablate'+i,name,366,251+i*103,val,' m',6,578,[teal,gold,pink][i],3,{ns:38,striped:i===2})
 }
 txt('when','Both adjustments use later positions.',640,575,31,grey)
}
function last(){
 route('trace05',m.ref,349,331,20,0,.75,teal,false,5);
 txt('measure','Same 2,015 later positions',733,181,32,ivory,'left',600);
 txt('early','First 10 s fit',733,283,30,teal,'left');
 num('late1',cm(m.P.later),733,337,47,teal,'left');
 txt('all','All times fit',733,421,30,pink,'left');
 num('late2',cm(m.G.later),733,477,47,pink,'left');
 txt('result','The fit changed. The trajectory did not.',640,602,38,ivory,'center',600)
}
function compose(n,v){
 nodes=new Map();
 if(n<=6)intro(n,v);
 else if(n<=10)euclid(n);
 else if(n<=16)split(n);
 else if(n<=20)budget(n);
 else if(n<=24)single(n,v);
 else if(n<=29)held(n,v);
 else if(n<=32)relativeModel(n,v);
 else if(n<=36)compass(n,v);
 else if(n<=38)decomposition(n);
 else if(n<=42)starts(n);
 else if(n<=45)turnExperiment(n,v);
 else if(n<=50)newRecord(n,v);
 else if(n<=52)compass(n,v);
 else if(n===53)last();
 return nodes
}

