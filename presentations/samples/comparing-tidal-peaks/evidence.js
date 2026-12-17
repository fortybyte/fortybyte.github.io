'use strict';
const paper='#111111', ivory='#f2f0e9', grey='#bdbbb5', rail='#494946', teal='#86d8ca', gold='#ffd54a', pink='#efa4c7', red='#ff8375';
const TAU=2*Math.PI,rad=d=>d*Math.PI/180, lim=(t,low=0,high=1)=>Math.max(low,Math.min(t,high));
const cm=(x,d=2)=>(100*x).toFixed(d)+' cm', nos=x=>Math.round(x).toLocaleString('en-US');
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

const march=tide.march,oct=tide.october,boston=tide.boston, comp=tide.comparison;
const plus=(v,u='')=>(v>0?'+':v<0?'−':'')+Math.abs(v)+u;
const toMetres=x=>(x/1000).toFixed(3)+' m';
const mm=v=>v+' mm', H=(i,a)=>a.values[i][0].slice(11);
const sliceSpan=(data,h=100)=>{
 const all=data.flatMap(x=>x.values.flatMap(row=>row.slice(1)));
 return [Math.floor(Math.min(...all)/h)*h,Math.ceil(Math.max(...all)/h)*h]
};
const routeId='r/tide-day';
function day(n){
 const title=n===1, close=n===52, win=n===4;
 const params=title?[428,224,763,338,1]:close?[230,170,820,340,.53]:[145,112,1000,430,0];
 const box=(p,count=1440,min=-200,max=2100,i,v)=>[p[0]+p[2]*i/count,p[1]+p[3]*(max-v)/(max-min)];
 const O=tide.opening;
 item(routeId,params,p=>{
  const [x,y,w,h,dep]=p;
  const arr=O.map(([stamp, ,h])=>{const [hour,min]=stamp.split(':').map(Number);return box(p,1440,-200,2100,60*hour+min,h)});
  const pts=arr.map(([X,Y],i)=>[X+27*dep*Math.sin(i/230*6),Y+dep*50*(i/239-.5)]);
  if(dep>.001&&n<=2){
   ctx.save();ctx.globalAlpha*=dep;
   const bottom=y+h+36;
   const fade=ctx.createLinearGradient(0,y-20,0,bottom);
   fade.addColorStop(0,'#1c4641');fade.addColorStop(.55,'#12312e');fade.addColorStop(1,'#111111');
   ctx.beginPath();ctx.moveTo(...pts[0]);for(const q of pts.slice(1))ctx.lineTo(...q);
   ctx.lineTo(pts.at(-1)[0],bottom);ctx.lineTo(pts[0][0],bottom);ctx.closePath();
   ctx.fillStyle=fade;ctx.fill();ctx.clip();
   for(let i=1;i<=9;i++){
    const d=10+i*13;
    stroke(pts.map(([X,Y])=>[X,Y+d]),i%3===0?'rgba(134,216,202,.24)':'rgba(134,216,202,.105)',i%3===0?1.35:.95);
   }
   ctx.restore()
  }
  if(dep>.001&&n>2){
   ctx.save();ctx.globalAlpha*=dep;
   const base=pts.map(([a,b],i)=>[a+13,b+dep*(32+60*O[i][2]/2100)]);
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],c=base[i],d=base[i-1];
    const g=ctx.createLinearGradient(0,Math.min(a[1],b[1]),0,Math.max(c[1],d[1]));
    g.addColorStop(0,'rgba(138,230,209,.46)');g.addColorStop(.69,'rgba(77,147,132,.16)');g.addColorStop(1,'rgba(77,147,132,.025)');
    ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.closePath();ctx.fill();
    if(i%5===0)ink(...b,...c,'#38615a',1.15)
   }
   for(let j=1;j<=4;j++)stroke(pts.map(([a,b],i)=>[a+dep*j*13/5,b+(base[i][1]-b)*j/5]),'rgba(130,218,204,.212)',1.4);
   stroke(base,'#3e6d63',1.2);ctx.restore()
  }
  stroke(pts,teal,n===1?5.3:4.2);
  if(dep>.01&&n>2)for(let i=0;i<240;i+=11){ctx.save();ctx.globalAlpha*=dep;dot(...pts[i],3.2,paper);dot(...pts[i],2.15,gold);ctx.restore()}
 });
 if(title){
  txt('titleA','Comparing',75,220,72,ivory,'left',600);
  txt('titleB','tidal peaks',75,308,73,ivory,'left',600);
  return
 }
 if(n===2||close)return;
 const [x,y,w,h]=params;
 for(let k=0;k<=2;k+=.5){const Y=box(params,1440,-200,2100,0,1000*k)[1];line('axis'+k,x,Y,x+w,Y,rail,1.2,[3,9]);txt('elev'+k,k.toFixed(1),x-16,Y,24,grey,'right')}
 txt('units','Water level (m MLLW)',x,83,25,grey,'left');
 for(let i=0;i<=24;i+=4){const xx=x+i/24*w;txt('hour'+i,String(i).padStart(2,'0')+':00',xx,y+h+54,24,grey)}
 txt('date','San Francisco, 14 March 2025 (GMT)',x+w,y+30,26,grey,'right');
 if(win){
  for(const [j,z] of march.slice(0,2).entries()){
   const [hh,mm0]=z.time.slice(11).split(':').map(Number);
   const c=x+w*(60*hh+mm0)/(60*24),D=w/16,Y=y+454;
   line('leftmark'+j,c-D,y+65,c-D,Y,gold,2,[3,5]);
   line('rightmark'+j,c+D,y+65,c+D,Y,gold,2,[3,5]);
   line('grip'+j,c-D,Y,c+D,Y,gold,4);num('panel'+j,j?'B':'A',c,Y-22,28,gold)
  }
 }
}
function datum(v){
 const base=tide.opening, a=base[20][2],b=base[30][2];
 const X=273,w=612,Y=[278,416],lo=0,hi=1700;
 const offset=10*v,zz=Math.max(-1600,Math.min(1600,offset));
 const x=h=>X+(h-lo)*w/(hi-lo),zero=x(zz);
 for(let i=0;i<2;i++){
  const y=Y[i],sample=i===0?a:b,T=i===0?base[20][0]:base[30][0];
  line('ref'+i,X-100,y,X+w+88,y,rail,1.55);
  line('level'+i,zero,y,x(sample),y,teal,7);
  disk('level'+i,x(sample),y,9,teal,0);
  txt('clock'+i,T,X-116,y,31,grey,'right');
  num('b'+i,mm(sample-offset),994,y,48,teal)
 }
 line('zero',zero,188,zero,478,gold,3);
 num('zero','Zero shift '+plus(v,' cm'),640,105,41,gold);
 txt('illustration','Shifted reference',270,529,28,grey)
}
function paired(n,v){
 const left=214,right=987,wide=right-left;
 const scale=h=>left+(h-1475)*wide/425;
 const A=march[0],B=march[1];
 const obsA=n===11||n===12||n===13||n===14;
 const obsB=n===14;
 const y1=288,y2=420;
 const model=n===9;
 const x1=scale(A.pred),x2=scale(B.pred),xA=scale(A.obs),xB=scale(B.obs);
 const bound=n===12||n===13;
 txt('def',model?'Extra correction to B':n<=8?'Predicted peaks':'At the predicted times',640,97,43,ivory,'center',600);
 for(const [i,t] of [[0,A],[1,B]]){
  const p=scale(t.pred), y=i?y2:y1;
  const kind=i?'B':'A';
  txt('slot'+i,kind,178,y,38,ivory,'right',600);
  if(bound||obsB)txt('time'+i,(i?'19:24':'07:42')+' GMT',178,y+42,23,grey,'right');
  line('a'+i,left,y,right,y,rail,2);
  disk('base'+i,p,y,8,pink,3);
  num('pred'+i,mm(t.pred),p,y-38,34,pink);
  if((i?obsB:obsA)||model&&i&&v!==0){
   const obs=model?(i?B.pred+v:A.pred):t.obs;
   const q=scale(obs);
   if(obs!==t.pred)item('gain'+i,[p,y,q],([a,Y,b])=>arrow(a,Y,b,Y,teal,4));
   disk('actual'+i,q,y,i&&n===14?10:8,teal,0);
   num('actual'+i,mm(obs),q,y+39,37,teal)
  }
 }
 if(!bound&&n!==7)for(let k=1500;k<=1850;k+=50){
  const X=scale(k);
  line('tick'+k,X,507,X,517,rail,2);
  if(k%100===0)txt('k'+k,k,X,544,24,grey);
 }
 txt('u','mm MLLW',bound||n===7?right-3:right+12,bound||n===7?201:544,26,grey,bound||n===7?'right':'left');
 if(n===8){
  line('gap',x2,188,x1,188,gold,3);line('g1',x2,177,x2,200,gold,2);line('g2',x1,177,x1,200,gold,2);num('deficit','33 mm',0.5*(x2+x1),154,40,gold);
 }
 if(n===7)q('voice','Can a shared correction put B above A?',557,36);
 if(model)num('value',plus(v,' mm'),640,174,42,gold);
 if(n===10)txt('same','A 07:42 and B 19:24 GMT',640,161,33,grey);
 if(n===11)num('correction','A residual: +109 mm',987,176,39,gold,'right');
 if(bound){
  line('target',xA,192,xA,472,gold,3,[7,6]);
  if(n===12)q('w','Where must B reach to tie A?',551,37);
  if(n===13)q('w','What residual puts B strictly above A?',551,37);
 }
 if(n===14){
  key('comp','Predicted',229,591,pink);
  key('measured','Verified',765,591,teal);
  num('verdict','B − A: +112 mm',986,170,39,gold,'right')
 }
}
function realDelta(n){
 const A=march[0],B=march[1];
 if(n===15){
  const x=593, Y=[232,353,486],du=[B.pred-A.pred,(B.obs-B.pred)-(A.obs-A.pred),B.obs-A.obs];
  txt('subject','B minus A',640,103,42,ivory,'center',600);
  const colors=[pink,teal,gold];
  for(const [i,u] of du.entries()){
   const y=Y[i],right=x+2.9*u;
   line('base'+i,420,y,1033,y,rail,2);
   line('raw'+i,x,y,right,y,colors[i],15);
   disk('end'+i,right,y,6,colors[i],0);
   txt('how'+i,['Prediction','Residual','Observation'][i],359,y,34,ivory,'right',600);
   num('what'+i,plus(u,' mm'),1059,y,40,colors[i],'left');
  }
  line('start',x,189,x,538,grey,1.6,[5,6]);txt('0','0',x,570,26,grey)
 }else{
  math('sum','O_B-O_A=(P_B-P_A)+(E_B-E_A)',640,220,43);
  math('switch','E_B-E_A>P_A-P_B',640,393,53,gold);
  txt('sign','B was predicted lower.',640,468,29,grey)
 }
}


function subphase(event,space,phase=0){
 const records=event.values.map((r,i)=>[i,r]).filter(([i,r])=>(event.index+i-15)%(space/6)===phase/6);
 if(!records.length)throw Error('Empty reported clock');
 const height=Math.max(...records.map(([i,r])=>r[2]));
 return {height,exists:records.map(([i])=>i),tops:records.filter(([i,r])=>r[2]===height).map(([i])=>i)};
}
function localPlots(n,v){
 const isOct=n>=24&&n<=29;
 const isBos=n===39;
 const what=isOct?oct:isBos?boston:march;
 const data=what.slice(0,2);
 const pOnly=n===6||n===24;
 const measured=n!==6&&n!==24;
 const predicted=n===6||n===17||n===18||n===19||n===24||isBos;
 const space=n===28||n===29?12:n===35?60:6,phase=n===28||n===35?v:0;
 const [lo,hi]=sliceSpan(data,100);
 const labels=['A','B'], box=[103,415,449,240];
 const xloc=(x,index)=>x+box[2]*index/30;
 const yloc=z=>box[1]-box[3]*(z-lo)/(hi-lo);
 const showCount=[19,21,26,28,29,35].includes(n);
 const id=isOct?'oct':isBos?'bos':'mar';
 const both=(a,i)=>i===0||n!==17;
 const cases=[];
 if(n===6)q('label','San Francisco, 14 March 2025',100,38);
 if(n===17||n===18)q('prompt',n===17?'The A window':'The B window',98,38);
 if(n===19)q('label','Same ±90-minute windows',95,40);
 if(n===24)q('label','San Francisco, 16 October 2025',97,38);
 if(n===25||n===26)q('label','Verified six-minute samples',95,39);
 if(n===27)q('label','A leads by 1 mm on the 6-minute reports.',96,37);
 if(n===28||n===29)num('label','12-minute phase: '+phase+' min',640,95,41,gold);
 if(n===34)q('label','March 14: the same two windows',96,40);
 if(n===35)num('label','Common hourly phase: '+phase+' min',640,95,40,gold);
 if(isBos)q('label','Boston, 17 October 2025',95,40);
 data.forEach((e,j)=>{
  const X=box[0]+585*j;
  const shown=both(e,j)&&measured;
  const clock=subphase(e,space,phase);
  cases.push(clock);
  num('event'+j,labels[j],X,137,33,ivory,'left');
  txt('head'+j,e.time.slice(11)+' GMT',X+box[2],137,27,grey,'right');
  line(id+'.rail'+j,X,box[1],X+box[2],box[1],grey,1.5);
  for(let k=lo;k<=hi;k+=100){
   const h=yloc(k);
   line('vertical'+j+'-'+k,X,h,X+box[2],h,rail,1,[2,7]);
   txt('tick'+j+'-'+k,k,X-11,h,21,grey,'right')
  }
  if(!j)txt('u','mm MLLW',X+235,137,22,grey);
  for(const k of [0,15,30]){
   const x=xloc(X,k);txt('x'+j+k,k===15?'0':plus((k-15)*6),x,451,23,grey);
   if(k===15)line('atpred'+j,x,box[1]-box[3],x,box[1],grey,1.6,[3,6])
  }
  if(predicted){
   item('pred-curve'+id+j,[X,box[1],box[2],box[3]],([x,y,w,h])=>{
    const p=e.values.map((a,i)=>[x+w*i/30,y-h*(a[1]-lo)/(hi-lo)]);
    stroke(p,pink,3.1,[7,6])
   })
  }
  if(shown){
   item('observe-curve'+id+j,[X,box[1],box[2],box[3]],([x,y,w,h])=>{
    const points=e.values.map((a,i)=>[x+w*i/30,y-h*(a[2]-lo)/(hi-lo)]);
    const thin=space>6;
    stroke(points,thin?'#42665d':teal,thin?1:2.5);
    for(const [k,[a,b]] of points.entries()){
     const keep=clock.exists.includes(k);
     dot(a,b,keep?3.1:2.25,keep?teal:'#64867b',keep?0:1.2)
    }
   });
   if(showCount||n===18){
    for(const k of clock.tops)disk(id+'.top'+j+k,xloc(X,k),yloc(e.values[k][2]),space===6?8.4:9.1,gold,2);
   }
   if(n===18&&j){
    for(const j0 of e.predTies){
     const k=j0-e.index+15;
     disk('predictTop'+k,xloc(X,k),yloc(e.values[k][1]),7.7,pink,2)
    }
   }
  }
  if(pOnly)num('pred'+j,mm(e.pred),X+box[2]/2,514,40,pink);
  if(showCount)num('obs'+j,mm(clock.height),X+box[2]/2,514,40,teal);
 });
 if(n===6||n===24){
  key('P','Prediction',250,574,pink,true);
  txt('xunit','Minutes from predicted peak',1001,574,26,grey,'right')
 }else if(n===17||n===18){
  key('P','Prediction',152,557,pink,true);
  key('O','Verified level',491,557,teal);
  txt('xunit','Minutes from predicted peak',1139,557,25,grey,'right')
 }else if(n===19||n===39){
  key('P','Prediction',104,583,pink,true);
  key('O',n===39?'Verified level':'Highest samples',492,583,teal);
  txt('xunit','Minutes from predicted peak',1133,583,25,grey,'right')
 }else if(n===27){
  txt('xunit','Minutes from predicted peak',640,498,23,grey);
  q('timing','Must that lead survive if we keep every other report?',552,36)
 }else if(n===28||n===35){
  num('diff','B − A: '+plus(cases[1].height-cases[0].height,' mm'),640,558,37,gold)
 }else if(n===29){
  txt('phase0','Filled: retained observations',640,580,29,teal)
 }else{
  txt('xunit','Minutes from predicted peak',640,580,25,grey)
 }
}
function peakDifference(n){
 const a=march[0],b=march[1];
 const rows=[
  ['At the predicted times',a.obs,b.obs],
  ['Highest sampled report',a.peaks,b.peaks]
 ];
 if(n===20){
  txt('title','Gain from searching each window',640,121,41,ivory,'center',600);
  for(const [i,r] of [a,b].entries()){
   const x=i?899:377;
   txt('a'+i,i?'B':'A',x,242,36,grey);
   num('g'+i,plus(r.peaks-r.obs,' mm'),x,324,70,i?pink:teal)
  }
  txt('base','Before searching: B − A = +112 mm',640,447,31,grey);
  q('decide','Which reading is higher after the search?',552,39);
 }else{
  for(const [i,[key0,a0,b0]] of rows.entries()){
   const y=263+i*150;
   txt('key'+i,key0,142,i?y-16:y,34,ivory,'left',600);
   if(i)txt('window','in each fixed window',142,y+25,29,grey,'left');
   txt('before'+i,mm(a0),654,y,36,teal);
   txt('after'+i,mm(b0),852,y,36,pink);
   num('diff'+i,plus(b0-a0,' mm'),1142,y,41,gold,'right');
   line('dash'+i,147,y+70,1137,y+70,rail,1.55,[5,7])
  }
  txt('labA','A',654,159,29,teal);txt('labB','B',852,159,29,pink);
  txt('delta','B − A',1140,159,29,gold,'right');
  num('note','+112 mm − 3 mm = +109 mm',640,554,42)
 }
}
function loss(n,v){
 if(n===22){
  txt('scope','Model of sample retention',640,111,31,grey);
  const fine=[.17,.48,.72,.60,.75,.60,.56,.22], kept=[1,3,5,7];
  item('clean-subset',[230,195,107,205],([x,y,d,h])=>{
   lineDraw();
   function lineDraw(){
    ink(x,y+h,x+8*d,y+h,rail,2);
    for(let i=0;i<fine.length;i++){
     const X=x+i*d; const Y=y+h-fine[i]*h;
     ink(X,Y,X,y+h,kept.includes(i)?teal:grey,1.5);
     dot(X,Y,8,kept.includes(i)?teal:grey,kept.includes(i)?0:2)
    }
   }
  });
  q('sub','Can keeping fewer samples raise a maximum?',554,35);
  return
 }
 if(n===23){
   math('ineq','\\max_{t\\in C}h(t)\\,\\leq\\,\\max_{t\\in F}h(t)',640,223,50,ivory);
   math('sub','C\\subseteq F',640,363,53,teal);
   txt('read','Same window. Fewer of the same observations.',640,503,34);
   return
 }
 if(n===30){
  const A=oct[0],B=oct[1];
  const aa=subphase(A,12,0).height,bb=subphase(B,12,0).height;
  const D=B.peaks-A.peaks,LA=A.peaks-aa,LB=B.peaks-bb;
  math('law','D_{\\mathrm{coarse}}=D_{\\mathrm{fine}}+L_A-L_B',640,208,47);
  num('calc',plus(D,'')+' + '+LA+' − '+LB+' = '+plus(bb-aa,' mm'),640,387,57,gold);
  txt('phaseAgain','October 16, 12-minute phase 0',640,516,30,grey)
 }else if(n===31){
  math('uncertain','\\widehat{D}-2e\\;\\leq\\;D\\;\\leq\\;\\widehat{D}+2e',640,239,52);
  txt('bounded','Assume error ≤ e for each height',640,390,35,grey);
  q('sub','When is the sign guaranteed?',564,42);
 }else{
  txt('erosion','Lower bound on each gap',640,102,38,ivory,'center',600);
  num('e','Assumed: ±'+v+' mm per height',640,185,36,gold);
  const start=639,unit=2.61;
  const du=[1,109];
  du.forEach((g,j)=>{
   const y=311+141*j,d=g-2*v,x0=start+unit*g,x1=start+unit*d;
   txt('gap'+j,j?'March: B − A':'October: A − B',117,y,29,ivory,'left',600);
   line('track'+j,301,y,976,y,rail,2);
   if(x1!==x0)item('take'+j,[x0,y,x1],([a,b,c])=>arrow(a,b,c,b,d<0?red:teal,4));
   disk('old'+j,x0,y,8,grey,2);
   disk('new'+j,x1,y,8,d<0?red:teal,0);
   num('num'+j,plus(d,' mm'),1120,y,43,d<0?red:teal,'right')
  });
  line('barline',start,253,start,494,grey,1.8,[4,6]);
  txt('zero','0',start,542,26,grey)
 }
}


function phaseCount(){
 const y=290;
 for(let k=0;k<10;k++){
  const x=208+95*k;
  line('phase'+k,x,y-42,x,y+41,k%2?pink:teal,3,[3,4]);
  disk('phase'+k,x,y,8,k%2?pink:teal,0);
  txt('value'+k,k*6,x,382,29,grey)
 }
 txt('spec','Hourly phase (minutes after midnight GMT)',640,142,37,ivory,'center',600);
 q('shared','How many pairs when both clocks share a phase?',554,37)
}
function phaseAxis(n){
 const data=n===36?comp.march:comp.bos;
 const lo=n===36?80:-80,hi=n===36?150:0,y=477,h=292;
 const w=836,x=201,x0=i=>x+i*w/9,Y=v=>y-(v-lo)*h/(hi-lo);
 for(let tick=lo;tick<=hi;tick+=10){
  const z=Y(tick);
  line('scale'+tick,x,z,x+w,z,rail,1.25,[3,6]);
  if(tick%20===0)txt('scale'+tick,plus(tick),x-17,z,25,grey,'right')
 }
 for(let i=0;i<=9;i++)txt('pairedPhase'+i,i*6,x0(i),y+42,24,grey);
 for(const [i,a] of data.common.entries())disk('point'+i,x0(i),Y(a),valueIsExtreme(a)?8:5,valueIsExtreme(a)?gold:teal,0);
 item('linked',[x,y,w,h],([X,Y0,W,H])=>stroke(data.common.map((v,i)=>[X+i*W/9,Y0-(v-lo)*H/(hi-lo)]),teal,2,[5,8]));
 num('subject','B − A across 10 shared hourly phases',640,103,39);
 txt('un','mm',x-23,145,24,grey,'right');txt('units','Phase (min)',640,y+83,25,grey);
 if(n===36){
  num('mx',plus(data.commonRange[1],' mm'),x0(5)+22,Y(data.commonRange[1])-32,27,gold,'left');
  num('mn',plus(data.commonRange[0],' mm'),x0(1)+21,Y(data.commonRange[0])+32,27,gold,'left')
 }else{
  num('mx',plus(data.commonRange[1],' mm'),x0(9)+21,Y(data.commonRange[1])-26,27,gold,'left');
  num('mn',plus(data.commonRange[0],' mm'),x0(6),Y(data.commonRange[0])-32,27,gold)
 }
 function valueIsExtreme(z){return data.commonRange.includes(z)}
}
function segments(n){
 const isM=n===37;
 const cmp=isM?comp.march:comp.bos, start=262,space=847,lo=isM?1635:-110,hi=isM?1845:20;
 const X=x=>start+space*(x-lo)/(hi-lo);
 const vals=isM?[[Math.min(...cmp.a.map(r=>r.z)),Math.max(...cmp.a.map(r=>r.z))],[Math.min(...cmp.b.map(r=>r.z)),Math.max(...cmp.b.map(r=>r.z))]]:[cmp.commonRange,cmp.separateRange];
 txt('desc',isM?'March: separate hourly phases':'Boston: same or separate phase',640,104,39,ivory,'center',600);
 const strs=isM?['A','B']:['Shared (10)','Separate'],cols=[teal,pink];
 vals.forEach(([a,b],i)=>{
  const y=264+162*i, x=X(a),z=X(b);
  txt('c'+i,strs[i],start-33,y,33,cols[i],'right',600);
  line('baseline'+i,start,y,start+space,y,rail,2);
  line('cap'+i,x,y,z,y,cols[i],13,i?[9,8]:[]);
  line('edge'+i+'L',x,y-13,x,y+13,cols[i],2);line('edge'+i+'R',z,y-13,z,y+13,cols[i],2);
  num('a'+i,(isM?a:plus(a))+' mm',x-7,y-43,29,cols[i],'right');
  num('b'+i,(isM?b:plus(b))+' mm',z+7,y-43,29,cols[i],'left')
 });
 if(isM){
  num('floor','Minimum B − A: +80 mm',640,578,42,gold)
 }else{
  line('zero',X(0),214,X(0),478,grey,2,[4,5]);
  txt('z','0',X(0),514,27,grey);
  txt('meaning','B − A (mm)',640,565,29,grey)
 }
}
function bosTable(n){
 const A=comp.bos.a,B=comp.bos.b;
 const l=244,r=1132,y=424,h=231,low=3170,high=3320;
 const X=i=>l+(r-l)*i/9,Y=z=>y-h*(z-low)/(high-low);
 const cyan=pink;
 const must=n===42;
 q('context',must?'Which clock can put B above A?':'Boston: hourly samples of the two peaks',90,40);
 txt('milli','mm MLLW',l,145,25,grey,'left');
 const floor=365;
 if(must){
  line('over',220,278,1151,278,rail,1.7);
  line('under',220,493,1151,493,rail,1.7);
  txt('phase','Phase (min)',166,228,26,grey,'right');
  txt('A','A (mm)',166,335,31,teal,'right',600);
  txt('B','B (mm)',166,434,31,pink,'right',600);
  for(let i=0;i<10;i++){
   const X1=X(i);
   if(i>0)line('col'+i,(X(i-1)+X1)/2,259,(X(i-1)+X1)/2,491,rail,1.15,[3,7]);
   txt('phase'+i,6*i,X1,229,27,grey);
   num('A'+i,A[i].z,X1,335,28,teal);
   num('B'+i,B[i].z,X1,434,28,pink);
  }
  return
 }
 for(let k=3180;k<=3320;k+=20){
  const t=Y(k);line('barB'+k,l,t,r,t,rail,1.1,[3,7]);if(k%40===0)txt('measure'+k,k,l-18,t,22,grey,'right')
 }
 const rounds=[A,B];
 for(const [j,a] of rounds.entries()){
  const color=j?pink:teal;
  item('Bphase'+j,[l,y,r-l,h],([X0,Y0,W,H])=>{
    const values=a.map((w,i)=>[X0+W*i/9,Y0-H*(w.z-low)/(high-low)]);
    stroke(values,color,3,j?[8,7]:[]);
    values.forEach(([x,y])=>dot(x,y,j?6:5,color,j?2:0))
  });
 }
 for(let i=0;i<10;i++){
  const X1=X(i);
  txt('offset'+i,i*6,X1,448,24,grey);
  num('rowA'+i,A[i].z,X1,500,24,teal);
  num('rowB'+i,B[i].z,X1,537,24,pink)
 }
 txt('pairtime','Phase (min)',168,448,26,grey,'right');
 txt('a','A (mm)',168,500,27,teal,'right',600);
 txt('b','B (mm)',168,537,27,pink,'right',600);
 if(n===41)txt('headline','Same column = same clock',640,593,30,grey);
}
function freeDial(v){
 const a=comp.bos.a[8].z,b=comp.bos.b[v/6].z, gap=b-a;
 q('hdr','Different retention grids, one per window',99,40);
 const left=227,right=1126,Y=[269,414],x=h=>left+(right-left)*(h-3175)/150;
 const obs=[a,b],cl=[teal,pink];
 for(let i=0;i<2;i++){
  const y=Y[i],col=cl[i],z=x(obs[i]);
  txt('label'+i,i?'B: '+v+' min':'A: 48 min',192,y,32,col,'right');
  line('rail'+i,left,y,right,y,rail,2);
  line('mag'+i,left,y,z,y,col,10,i?[9,7]:[]);
  disk('obs'+i,z,y,10,col,i?3:0);
  num('level'+i,mm(obs[i]),z,y-47,39,col)
 }
 line('tie',x(a),213,x(a),465,grey,1.5,[4,7]);
 num('new','B − A: '+plus(gap,' mm'),640,543,46,gold)
}
function matrix(){
 const data=comp.bos, P=data.pairs;
 q('hdr','Boston: 100 allowed phase pairs',88,40);
 const c=38,X=245,Y=147;
 for(let i=0;i<10;i++){
  txt('axisA'+i,i*6,X+c*(i+.5),Y-17,22,grey);
  txt('axisB'+i,i*6,X-15,Y+c*(i+.5),22,grey,'right');
 }
 item('cells',[X,Y,c],([x,y,s])=>{
  for(let i=0;i<10;i++)for(let j=0;j<10;j++){
   const z=P[i*10+j],a=x+i*s,b=y+j*s;
   const q=lim((z+100)/100);
   const grid=z>0?'#a84336':z===0?'#5d4e20':'rgb('+Math.round(25+q*44)+','+Math.round(40+q*99)+','+Math.round(35+q*89)+')';
   fill(a+1,b+1,s-2,s-2,grid);
   if(i===j){
    const m=3.3;
    ink(a+m,b+m,a+s-m,b+m,ivory,1.3);
    ink(a+m,b+m,a+m,b+s-m,ivory,1.3);
    ink(a+s-m,b+m,a+s-m,b+s-m,ivory,1.3);
    ink(a+m,b+s-m,a+s-m,b+s-m,ivory,1.3)
   }
   if(z>0){ink(a+s*.3,b+s*.5,a+s*.7,b+s*.5,ivory,2);ink(a+s*.5,b+s*.3,a+s*.5,b+s*.7,ivory,2);}
   if(i===8&&j===2){
    ink(a+1,b+1,a+s-1,b+1,gold,3);ink(a+1,b+1,a+1,b+s-1,gold,3);ink(a+s-1,b+1,a+s-1,b+s-1,gold,3);ink(a+1,b+s-1,a+s-1,b+s-1,gold,3)
   }
  }
 });
 txt('aaxis','A phase (min)',X+5*c,Y+10*c+44,27,grey);
 txt('baxis','B phase',175,320,24,grey,'right');
 txt('bunit','(min)',175,354,22,grey,'right');
 const p0=Math.min(...P),p1=Math.max(...P);
 txt('reading','B − A',835,233,39,ivory,'left',600);
 num('rangeNeg',plus(p0,' mm'),834,306,50,teal,'left');
 num('rangePos',plus(p1,' mm'),834,385,50,red,'left');
 txt('diag','Diagonal: 10 shared phases',834,499,25,grey,'left')
}
function scope(n){
 if(n===38){
  txt('known','Locked first',303,154,37,teal,'center',600);
  txt('later','Added after the first checks',951,154,37,pink,'center',600);
  const left=['San Francisco','Boston','February and October 2025'];
  const right=['San Francisco','January, March, July and December 2025'];
  left.forEach((x,i)=>txt('L'+i,x,303,264+i*68,30,grey));
  right.forEach((x,i)=>txt('R'+i,x,951,264+i*68,i?25:30,grey));
  line('sep',568,203,568,460,rail,1.4,[4,8]);
  txt('bar','Same matched-time rules',640,554,36)
 }else if(n===47){
  const w=tide.windowCounts;
  const original=['pilot','test','boston-pilot','boston-test'].map(k=>w[k]);
  const exploratory=['jan','mar','jul','dec'].map(k=>w[k]);
  const sum=(rs,k)=>rs.reduce((acc,r)=>acc+r[k],0);
  q('h','Which pairs passed the fixed contrast?',107,42);
  const columns=[681,915,1118];
  const heads=['Adjacent','Within 120 mm','Reversed by ≥30 mm'];
  heads.forEach((a,i)=>txt('cap'+i,a,columns[i],194,i===2?23:27,grey));
  for(const [i,r] of [original,exploratory].entries()){
   const y=310+133*i;
   txt('group'+i,i?'Added SF windows':'Original SF and Boston',157,y,31,i?pink:teal,'left',600);
   for(const [j,k] of ['all_adjacent','close','strict_reversals'].entries())num('q'+i+j,''+sum(r,k),columns[j],y,44,j===2?gold:ivory)
  }
  line('scan',157,375,1125,375,rail,1.45,[5,8]);
  txt('same','The two qualifying pairs share one peak.',640,571,33,grey)
 }else if(n===48){
  line('time',212,373,1065,373,rail,3);
  item('heads',[243,373],([x,y])=>arrow(x,y,1042,y,teal,4));
  line('first',545,266,545,453,gold,2.2,[5,8]);
  txt('learn','Protocol',358,313,43,gold,'center',600);
  txt('future','New observations',822,313,43,ivory,'center',600);
  q('asked','What must be fixed before the new data?',546,42)
 }else if(n===49){
  txt('place','Boston hourly samples',640,114,37,grey);
  num('reported','B − A: +12 mm',640,305,69,gold);
  q('quest','When is this reported ranking possible?',556,41)
 }else if(n===50){
  const A=march[1],B=march[2],x=[382,908];
  q('named','The next March crest',99,40);
  const choices=[A,B];
  for(const [i,t] of choices.entries()){
   const X=x[i],col=i?pink:teal;
   txt('clock'+i,t.time.slice(8,10)+' March, '+t.time.slice(11)+' GMT',X,177,31,grey);
   num('p'+i,mm(t.pred),X,296,47,pink);
   num('o'+i,mm(t.peaks),X,441,47,teal);
  }
  txt('p','Predicted',120,296,32,pink,'left');txt('v','Sampled max',120,441,25,teal,'left');
  q('verify','Are these independent examples?',559,38)
 }else{
  const entries=[['March at fixed times','+112 mm','Unequal residuals'],['Boston with separate clocks','+12 mm','Unequal sample phases']];
  for(const [i,[tag,value,reason]] of entries.entries()){
   const y=230+239*i;
   txt('tag'+i,tag,188,y,39,ivory,'left',600);
   num('res'+i,value,1084,y,65,i?pink:teal,'right');
   txt('note'+i,reason,188,y+72,31,grey,'left');
  }
  line('line',189,366,1084,366,rail,1.6,[6,7])
 }
}
function compose(n,v){
 nodes=new Map();
 if(n<=4||n===52)day(n);
 else if(n===5)datum(v);
 else if(n===6)localPlots(n);
 else if(n<=14)paired(n,v);
 else if(n<=16)realDelta(n);
 else if(n<=19)localPlots(n,v);
 else if(n<=21)peakDifference(n);
 else if(n<=23)loss(n,v);
 else if(n<=29)localPlots(n,v);
 else if(n<=32)loss(n,v);
 else if(n===33)phaseCount();
 else if(n<=35)localPlots(n,v);
 else if(n===36)phaseAxis(n);
 else if(n===37)segments(n);
 else if(n===38)scope(n);
 else if(n===39)localPlots(n,v);
 else if(n<=42)bosTable(n);
 else if(n===43)phaseAxis(n);
 else if(n===44)freeDial(v);
 else if(n===45)matrix();
 else if(n===46)segments(n);
 else if(n<=51)scope(n);
 return nodes
}

