'use strict';
(()=>{
const {ctx,ground,pale,grid,ash,sub,ivory,pink,teal,gold,red,paint,text,mid,end,rect,border,segment,path,arrow,circle,math,framePic,ticks,activeValue,list,clamp,mix,cubic,over,format,percent,boot,state}=Projection;

const interpolate=(a,b,s)=>a.map((x,i)=>mix(x,b[i],s));
const enter=(q,n,offset=.57)=>over(q,n-1+offset,n-.01);
const leave=(q,n,offset=.39)=>1-over(q,n+.01,n+offset);
const on=(q,n)=>enter(q,n)*leave(q,n);
const label=(s,x,y,c,space=30)=>{circle(x,y,7,c);text(s,x+21,y,space,ivory)};
const cue=(x,y,c=gold)=>path([[x-10,y-10],[x,y],[x+10,y-10]],c,4);
const cells=(x,y,w,h,n,c=grid,start=0,stop=n,gap=4)=>{
 for(let j=0;j<n;j++){
  const f=clamp(Math.min(stop,j+1)-Math.max(start,j));
  if(f)rect(x+Math.max(start,j)*w/n+gap*.5,y,Math.max(1,f*w/n-gap),h,c);
 }
};
function film(name,arr,x,y,w,h,crop,gap=5){
 const tw=(w-gap*(arr.length-1))/arr.length;
 arr.forEach((j,i)=>framePic(name,j,x+i*(tw+gap),y,tw,h,crop));
}
const bird=(n,x,y,w,h,crop)=>framePic('pigeon',n,x,y,w,h,crop);
const feet=[237,321,330,220],full=[0,0,900,600];
function opening(q){
 const z=over(q,1,2),s=over(q,2,3);
 const hero=[662,53,847,688],single=[263,51,1074,716],side=[57,118,720,480];
 const box=interpolate(interpolate(hero,single,z),side,s);
 const crop=interpolate(interpolate([72,0,739.42,600],feet,z),full,s);
 paint(1-over(q,1.01,1.38),()=>{
   ['Testing','temporal','evidence','in video'].forEach((line,k)=>text(line,76,222+k*119,104,ivory,'left',600));
 });
 if(q<=3){
   const n=Math.round(mix(15,activeValue(3),over(q,2.58,3)));
   bird(n+46,...box,crop);
   paint(over(q,2.62,3),()=>{
    bird(77-n,823,118,720,480);mid('A',417,71,38);mid('B',1183,71,38);
   });
   paint(over(q,2.85,3),()=>{mid('Frame '+(n+1)+' of 32',800,649,33,ash);ticks(3,['1','16','32'])});
   return;
 }
 const r=over(q,3,4),v=over(q,4,5);
 const lbox=interpolate(interpolate(side,[145,104,528,352],r),[61,119,715,477],v);
 const rbox=[1600-lbox[0]-lbox[2],...lbox.slice(1)];
 const chosen=activeValue(4),pos=activeValue(3);
 const j=clamp(Math.round(mix(mix(pos,chosen,r),0,v)),0,31);
 const k=clamp(Math.round(mix(mix(31-pos,chosen,r),31,v)),0,31);
 const currentCrop=interpolate(full,feet,v);
 bird(46+j,...lbox,currentCrop);bird(46+k,...rbox,currentCrop);
 [lbox,rbox].forEach((b,u)=>mid(u?'B':'A',b[0]+b[2]/2,b[1]-45,38));
 paint(leave(q,3),()=>{mid('Frame '+(pos+1)+' of 32',800,649,33,ash);ticks(3,['1','16','32'])});
 paint(enter(q,4,.74)*leave(q,4,.27),()=>{
  mid('Source frame '+(46+chosen),800,505,36,ivory,600);
  for(const m of [0,1]){
    const y=550+78*m,place=m?31-chosen:chosen;
    text(m?'B':'A',120,y+15,31);cells(190,y,1220,30,32,grid);
    cells(190,y,1220,30,32,m?pink:teal,place,place+1);
    end((place+1)+'/32',1510,y+15,29,ash);
  }
  ticks(4,['46','61','77']);
 });
 paint(enter(q,5),()=>mid('First frame only',800,682,56,ivory,600));
}
function bracket(q){
 const p=activeValue(6),intro=over(q,6,6.82),num=over(q,8.43,9);
 const x=151,w=1298,h=36;
 const films=Array.from({length:8},(_,k)=>48+4*k);
 const t=over(q,6.70,7);
 const stripY=mix(470,113,intro);
 paint(leave(q,6,.34),()=>{
   bird(p,379,21,842,421,[176,285,512,256]);
   mid('Source frame '+p,800,660,32,ash);ticks(6,['46','61','77']);
 });
 film('pigeon',films,x,stripY,w,106,feet,6);
 const sy=stripY+118;
 cells(x,sy,w,24,32,pale);
 paint(1-t,()=>{cells(x,sy,w,24,32,gold,p-46,p-45);});
 paint(t,()=>{
   cells(x,sy,w,24,32,teal,12,20);
   mid('Visual bracket: 8 frames',800,sy+59,36,teal);
   const padding=q>9?mix(12,activeValue(10),over(q,9.10,10)):12;
   const n=8+2*Math.round(padding);
   cells(x,373,w,h,32,pale);
   cells(x,373,w,h,32,pink,(32-n)/2,16+n/2);
   mid('Prediction: '+n+' frames',800,458,36,pink);

   paint(on(q,8),()=>{
     mid('8 shared frames',800,597,68,teal,600);

   });
   paint(num,()=>{
     const fraction=8/n;
     const k='\\dfrac{8}{'+n+'}';
     const ratio=fraction.toFixed(3).replace(/0+$/,'').replace(/\.$/,'.0');
     const op=Number(ratio)===fraction?'=':'\\approx';
     const lhs='\\operatorname{tIoU}=\\dfrac{\\text{shared time}}{\\text{union time}}=';
     math(lhs+k+op+ratio,800,mix(607,571,over(q,9,10)),49);
     paint(enter(q,10),()=>{
       mid('Padding per side: '+Math.round(padding)+' frames',800,671,34,ash);
       ticks(10,['0','6','12']);
     });
   });
 });
}
function dataStrip(bounds,start,axis,rx,rw,y,step,depth,reveal=1){
 const track=(p)=>rx+rw*p;
 for(let jj=0;jj<bounds.length;jj++){
   const [a,b]=bounds[jj],yy=y+step*jj;
   segment(rx,yy,rx+rw,yy,grid,2);
   rect(track(a),yy-depth/2,rw*(b-a),depth,teal);
 }
 if(start!==undefined)paint(reveal,()=>{
   paint(.17,()=>rect(track(start),y-depth,rw*.20,(bounds.length-1)*step+depth*2,pink));
   for(let p of [start,start+.2])segment(track(p),y-depth,track(p),y+(bounds.length-1)*step+depth,pink,3)
 });
 if(axis)for(let p of [0,.25,.5,.75,1])mid(Math.round(p*100)+'%',track(p),y+step*(bounds.length-1)+depth+37,28,ash);
}
function cropCase(q){
 const rv=over(q,11,12),sw=over(q,12,13);
 const bars=lab.example.bounds;
 paint(1-over(q,11,11.42),()=>{

  mid('Action spans in Perception Test video 10096',800,119,40,ivory);
 });
 paint(leave(q,11,.30),()=>{for(let i=0;i<bars.length;i++)end(String(i+1),158,238+65*i,30,ash)});
 const x=mix(mix(207,121,rv),236,sw),w=mix(mix(1172,567,rv),1128,sw),yy=mix(mix(238,307,rv),174,sw),dd=mix(mix(65,35,rv),47,sw);
 dataStrip(bars,activeValue(13)/20,true,x,w,yy,dd,mix(27,16,rv),over(q,12.42,13));
 paint(on(q,12),()=>{

   mid('Calibration',405,209,42,teal,600);mid('Held back',1195,209,42,pink,600);
   border(915,286,560,231,grid,2);mid('?',1195,397,93,sub,600);
   mid('2,639 videos',405,609,36,ivory);mid('2,720 videos',1195,609,36,ivory);
   mid('17,251 spans',405,670,34,teal);mid('18,189 spans',1195,670,34,pink);
 });
 paint(enter(q,13),()=>{
   const start=activeValue(13),score=lab.grids.find(r=>r.i===start&&r.j===start+4);
   mid((5*start)+'% to '+(5*start+20)+'% of the clip',800,81,47,pink,600);
   mid(format(score.n)+' / 17,251',800,570,66,ivory,600);
   mid('Calibration spans with tIoU ≥ 0.50',800,635,34,ash);
   ticks(13,['Start at 0%','40%','80%']);
 });
}
function gridSearch(q){
 const lead=lab.lead;
 const x=153,y=150,w=23;
 const shade=n=>{const f=(n/lead.n)**.75;return 'rgb('+[32+102*f,40+176*f,40+162*f].map(Math.round).join(',')+')'};
 for(const {i,j,n} of lab.grids){
  const a=x+(j-1)*w,b=y+i*w;
  rect(a,b,w-2,w-2,shade(n));
 }
 for(const k of [1,5,10,15,20])mid(k*5+'%',x+(k-.5)*w,y-25,24,ash);
 for(const k of [0,5,10,15,19])end(k*5+'%',x-16,y+(k+.46)*w,24,ash);
 mid('Window end',x+230,68,33,ivory);
 ctx.save();ctx.translate(42,y+230);ctx.rotate(-Math.PI/2);mid('Start',0,0,30,ivory);ctx.restore();
 for(let p=0;p<220;p++)rect(x+p*2.09,635,2.5,17,shade(lead.n*p/219));
 
 text('0',x,666,25,ash);mid('tIoU ≥ 0.50',x+229,666,30,ivory);end('1,074',x+458,666,25,ash);
 paint(leave(q,14),()=>{
  text('Calibration matches',745,259,51,ivory,'left',600);
  math('20+19+\\cdots +1=210',1100,469,49);

 });
 paint(enter(q,15,.35),()=>{
   const a=x+(lead.j-1)*w,b=y+lead.i*w;
   border(a-3,b-3,w+4,w+4,gold,4);
   path([[a+w,b+10],[692,b+10],[745,242]],gold,3);
   text('10% to 30%',773,247,83,gold,'left',600);
   text('1,074 of 17,251 calibration spans',777,342,37,ivory);
   text('Which wins on any overlap?',777,506,42,ivory,'left',600);

 });
}
function baseAxis(x,w,y,scale,marks,closeup=false){
 for(let i=0;i<=marks;i++){
   const u=x+w*i/marks;
   segment(u,y-11,u,y+11,ash,2);mid((scale*i*100/marks).toFixed(!closeup&&scale<.1?1:0)+'%',u,y+43,closeup?35:28,closeup?ivory:ash);
 }segment(x,y,x+w,y,grid,2);
}
function grade(q){
 // No intermediate count is invented. During the rule change each strip
 // advances through scored thresholds. The displayed value names each one.
 const p=over(q,16.05,16.68),to=over(q,17.43,18);
 const start=activeValue(18),k=q<17?Math.round(5*p):q===18?start:Math.round(mix(5,start,to));
 const zoom=over(q,16.69,17)*(1-over(q,17,17.40));
 const cap=mix(1,.08,zoom),number=lab.test;
 const rule=k===0?'Any positive overlap':'tIoU ≥ '+(k*.1).toFixed(2);
 mid(rule,800,96,58,ivory,600);
 mid('18,189 held-out Perception Test spans',800,161,33,ash);
 const x=381,w=934;
 [['whole','Whole clip',teal],['fixed','10–30% window',pink]].forEach(([name,l,c],i)=>{
   const y=295+i*174,score=lab.results[name][k];
   end(l,x-28,y,37,ivory,600);
   rect(x,y-20,w,40,pale);rect(x,y-20,w*score.p/cap,40,c);
   text(format(score.n)+' / '+format(number),x,y+58,32,ash);
   end(percent(score.p),1515,y,40,c,600);
 });
 const closeup=zoom>1-1e-8;
 baseAxis(x,w,568,cap,4,closeup);
 if(closeup)mid('0–8% scale',848,657,29,gold);
 paint(1-to,()=>mid('Timing with known labels, not detection mAP',800,698,34,ash));
 paint(to,()=>{
   mid('Known-label timing',800,658,31,ash);ticks(18,['Positive','0.4','0.9']);
 });
}
function weight(q){
 const s=over(q,19.07,20);
 mid('Fixed window minus whole clip',800,85,53,ivory,600);
 mid('Held-back tIoU ≥ 0.50',800,154,32,ash);
 const x=449,w=870,at=pp=>x+(pp+1)*w/10;
 for(let k=-1;k<=9;k++)
   segment(at(k),239,at(k),557,k===0?ash:pale,k===0?3:1.8);
 for(let k=0;k<=8;k+=2)mid((k?'+'+k:'0'),at(k),594,30,ash);
 mid('Percentage points',x+w/2,635,29,ash);
 const e=lab.results.fixed[5],b=lab.results.whole[5];
 const bars=[['Per annotation',100*(e.p-b.p),lab.stats.event_pos_then_half_bounds[1]],['Per video',100*(e.macro-b.macro),lab.stats.video_pos_then_half_bounds[1]]];
 bars.forEach(([name,point,bounds],i)=>{
    const y=313+i*168,left=at(point),lo=mix(left,at(100*bounds[0]),s),hi=mix(left,at(100*bounds[1]),s);
    end(name,410,y,36,ivory);
    paint(1-s,()=>rect(at(0),y-11,left-at(0),22,i?pink:teal));
    paint(s,()=>{segment(lo,y,hi,y,ivory,6);for(let v of [lo,hi])segment(v,y-13,v,y+13,ivory,4)});
    circle(left,y,12,i?pink:teal,ground,3);
    mid('+'+point.toFixed(2),left,y-57,38,i?pink:teal,600);
    paint(s,()=>mid('['+(100*bounds[0]).toFixed(2)+', '+(100*bounds[1]).toFixed(2)+']',left,y+44,29,ivory));
 });

 paint(enter(q,20),()=>mid('95% percentile intervals from 4,000 paired video resamples',800,718,34,ash));
}
const yu=[[64.67,64.80],[52.80,54.67],[18.47,16.27]];
function study(q){
 const k=clamp(Math.round(q)-21,0,2);
 const line=['Correct answer','Correct answer and any overlap','Correct answer and tIoU ≥ 0.50'][k];
 mid('Qwen3-VL-8B at 1 fps',800,81,42,ash);
 paint(on(q,k+21),()=>mid(line,800,171,55,ivory,600));
 const s=clamp(q-21,0,2);
 const x=427,w=903,bar=t=>x+w*t/75;
 for(const p of [0,25,50,75]){
   segment(bar(p),246,bar(p),508,grid,2);
   mid(p+'%',bar(p),547,30,ash);
 }
 ['Thinking off','Thinking on'].forEach((l,i)=>{
   const y=300+i*154,c=i?pink:teal;
   const a=Math.floor(s),b=Math.ceil(s);
   const value=mix(yu[a][i],yu[b][i],cubic(s-a));
   end(l,382,y,39,ivory,600);
   rect(x,y-19,bar(value)-x,38,c);
   paint(on(q,k+21),()=>text(yu[k][i].toFixed(2)+'%',bar(yu[k][i])+27,y,42,c,'left',600));
 });
 mid('1,500 TGVMME questions',800,608,35,ash);
 paint(on(q,22),()=>mid('At tIoU ≥ 0.50, how will thinking on compare with off?',800,665,35,ivory));
 paint(on(q,23),()=>mid('−2.20 percentage points',800,711,46,red,600));
}
function intervals(){
 const fps=activeValue(24);
 const ydata=fps===1?[[1.87,-.47,4.20],[-2.2,-4.13,-.20]]:[[2.2,-.07,4.4],[-1.8,-3.67,.13]];
 mid('Thinking on minus thinking off',800,72,54,ivory,600);
 mid('Qwen3-VL-8B on 1,500 TGVMME questions',800,136,32,ash);
 const px=v=>950+v*99;
 for(const a of [-4,-2,0,2,4]){
   segment(px(a),195,px(a),493,a===0?ash:grid,a===0?3:1.5);mid(a>0?'+'+a:String(a),px(a),530,29,ash);
 }
 for(const i of [0,1]){
   const [v,lo,hi]=ydata[i],y=i?408:271,c=i?pink:teal;
   end(i?'tIoU ≥ 0.50':'Any overlap',400,y,37,ivory,600);
   segment(px(lo),y,px(hi),y,c,6);[lo,hi].forEach(a=>segment(px(a),y-13,px(a),y+13,c,4));
   circle(px(v),y,12,c,ground,3);
   mid((v>0?'+':'−')+Math.abs(v).toFixed(2),px(v),y-44,35,c,600);
   [lo,hi].forEach(a=>mid(a.toFixed(2).replace('-','−'),px(a),y+44,27,ash));
 }
 mid('Paired 95% intervals in percentage points',950,584,32,ash);
 mid(fps+' frame'+(fps===1?'':'s')+' per second',800,663,36,ivory,600);
 ticks(24,['1 fps','2 fps']);
}
function objects(){
 bird(46,90,123,658,439);bird(77,852,123,658,439);
 for(const x of [419,1181])path([[x,581],[x,602],[800,602],[800,621]],teal,3);mid('Pigeon, perch, wall',800,671,46,ivory,600);
}
function subset(){
 text('UCF101',130,113,62,ivory,'left',600);

 const x=130,y=314,w=1340;
 list(100).forEach((_,k)=>{
   const p=k<73?grid:teal;
   rect(x+(k%20)*67,y+Math.floor(k/20)*55,59,43,p);
 });
 text('73% solved by all nine probes',x,672,36,ash);
 end('27% retained',x+w,672,49,teal,600);
}
function utd(){
 mid('UCF101 action accuracy',800,83,52,ivory,600);
 const xx=[532,966,1400],yy=v=>195+(96-v)*18.7;
 for(const tick of [75,80,85,90,95]){
   segment(463,yy(tick),1471,yy(tick),pale,2);
   end(tick+'%',430,yy(tick),27,ash);
 }
 for(let k=0;k<3;k++){
   segment(xx[k],186,xx[k],627,grid,1.7);
   mid(['Full set','Filtered','Class-balanced'][k],xx[k],699,35,ivory,600);
 }
 const models=[['VideoMamba-vm-K400',[90.9,74.6,81.0],teal],['VideoMAE-B-K400',[89.2,81.3,82.8],pink]];
 models.forEach(([name,data,c],i)=>{
    label(name,81,358+i*93,c,29);
    path(data.map((u,j)=>[xx[j],yy(u)]),c,5);
    data.forEach((u,j)=>{circle(xx[j],yy(u),10,c,ground,2);
       const high=u>models[1-i][1][j];mid(u.toFixed(1),xx[j],yy(u)+(high?-38:39),33,c,600);
    });
 });
}
function ecs(){
 mid('Illustrative accuracy for one action',800,119,46,ivory,600);
 text('Without the feature',178,261,39,ivory);text('With the feature',914,261,39,ivory);
 const strips=[[1,1,0,1,1,1,1,1,0,1],[0,1,0,1,0,1,1,0,1,0]];
 for(const [i,arr] of strips.entries()){
    arr.forEach((v,k)=>{
      const x=178+i*736+k*52,y=343;rect(x,y,45,65,v?teal:pale);
      if(!v){segment(x+9,y+20,x+35,y+46,red,4);segment(x+9,y+46,x+35,y+20,red,4)}
    });
 }
 math('\\underbrace{8/10}_{\\text{without}}-\\underbrace{5/10}_{\\text{with}}=0.30',800,545,53);

}
function sbs(){

 text('Original input',121,195,33,ash);
 film('pigeon',[46,51,56,61,66,71,77],121,229,1358,125,full,12);
 text('Static input',121,414,33,ash);
 film('pigeon',Array(7).fill(61),121,449,1358,125,full,12);
 mid('Confidence in the original wrong label',800,688,41,ivory);
}
function trove(){
 mid('VideoCLIP-XL top-five accuracy',800,82,53,ivory,600);
 mid('Kinetics-400 clips with top-20 flagged features',800,150,32,ash);
 const x=442,w=962,px=v=>x+w*v/100;
 for(let p of [0,25,50,75,100]){
   segment(px(p),230,px(p),549,grid,1.5);
   mid(p+'%',px(p),587,28,ash);
 }
 for(const [i,pair] of [[0,[51.7,94.4]],[1,[82.2,86.7]]]){
   const y=305+170*i,[a,b]=pair;
   end(i?'Wider pool':'Target labels',384,y-14,37,ivory,600);
   end(i?'669 clips':'89 clips',384,y+29,30,ash);
   segment(px(a),y,px(b),y,ivory,5);
   circle(px(a),y,12,teal,ground,2);circle(px(b),y,12,pink,ground,2);
   end(a.toFixed(1),px(a)-21,y,33,teal,600);text(b.toFixed(1),px(b)+23,y,33,pink,'left',600);
 }
 label('Default prompt',419,688,teal,34);label('Cluster-specific prompt',849,688,pink,34);
}
function bobPic(k,box,scaleView,marks=0){
 const [x,y,w,h]=box,[l,t,width,height]=scaleView;
 framePic('pendulum',k,x,y,w,h,scaleView.map(z=>3*z));
 const screenZ=v=>x+w*(v+.5-l)/width;
 const screenY=v=>y+h*(v+.5-t)/height;
 const row=lab.pts[k-180],cx=screenZ(row[1]),cy=screenY(row[2]);
 paint(marks,()=>{
   const u=screenZ(167),v=screenZ(183);
   paint(.12,()=>rect(u,y,v-u,h,teal));
   for(const a of [u,v])segment(a,y,a,y+h,teal,3);
   circle(cx,cy,7,ground,ivory,2.5);
 });
 return {cx,cy,screenZ};
}
function bob(q){
 const n=Math.round(q),k=activeValue(n),z=over(q,31,32);
 const box=interpolate([225,36,1150,647],[104,137,915,457.5],z);
 const crop=interpolate([0,0,320,180],[135,122,80,40],z);
 const actual=q===31?k:Math.round(mix(activeValue(31),activeValue(32),z));
 const {screenZ}=bobPic(actual,box,crop,z);
 paint(leave(q,31),()=>{ticks(31,['180','195','211']);text('Frame '+actual,127,715,26,ash)});
 paint(enter(q,32,.76),()=>{
  [167,183].forEach(u=>mid(u+' px',screenZ(u),92,30,teal));
  text('Frame '+actual,1097,257,38,ash);
  text('x = '+lab.pts[actual-180][1].toFixed(2),1097,342,58,ivory,'left',600);
  


  ticks(32,['190','195','201']);
 });
}
function stableBand(){
 const frames=list(8).map(i=>192+i),x=88,w=1424,c=w/8;
 const map=u=>528-(u-166)*9;
 frames.forEach((k,i)=>{
  const xx=x+i*c;
  framePic('pendulum',k,xx+3,109,c-6,(c-6)*.84,[447,368,155,130]);
  mid(k,xx+c/2,291,29,i===0||i===7?ash:teal,600);
 });
 for(const a of [183,167]){
   segment(x,map(a),x+w,map(a),teal,2,[8,9]);
   end(a,x-10,map(a),24,ash);
 }
 const points=frames.map((k,i)=>[x+(i+.5)*c,map(lab.pts[k-180][1])]);
 path(points,ash,3);
 points.forEach(([a,b],i)=>circle(a,b,10,i===0||i===7?ash:teal,ground,2));
 cells(x,571,w,22,8,pale);cells(x,571,w,22,8,teal,1,7);
 math('\\dfrac{6\\ \\text{frames}}{30\\ \\text{frames/s}}=0.20\\ \\text{s}',800,701,47);
}
function sample(q){
 const n=Math.round(q),d=n===34?6:4,v=activeValue(n),hits=lab.classify(d,v);
 const move=over(q,34.17,34.85),alpha=on(q,n);
 const x=287,y=171,w=1026,cw=w/6;
 paint(alpha,()=>mid('Stride: '+d+' frames',800,84,52,ivory,600));
 lab.pass.forEach(([k,c],i)=>{
  const a=x+i*cw,lo=lab.classify(6,activeValue(34)).some(([num])=>num===k),hi=lab.classify(4,activeValue(35)).some(([num])=>num===k);
  const sel=mix(+lo,+hi,move);
  paint(.29+.71*sel,()=>framePic('pendulum',k,a+5,y,cw-10,cw-10,[447,359,155,155]));
  paint(sel,()=>border(a+4,y-1,cw-8,cw-8,teal,4));
  mid(k,a+cw/2,y+207,31,sel>.5?teal:ash);
 });
 const tx=i=>x+(i+.5)*cw;
 segment(x-133,454,x+w+133,454,grid,3);
 segment(x,454,x+w,454,teal,7);
 paint(alpha,()=>{
 for(let i=v-2*d;i<=v+2*d;i+=d){
    if(i< -1||i>6)continue;
    const inGate=i>=0&&i<6;
    circle(tx(i),454,12,inGate?teal:grid,ground,3);
    if(inGate)segment(tx(i),397,tx(i),437,teal,2);
 }
 const measured=hits.map(([k,p])=>p.toFixed(2)+' px').join('   →   ');
 mid(measured,800,551,45,ivory,600);
 mid('Offset: '+v+(v===1?' frame':' frames'),800,630,35,ash);
 ticks(n,d===6?['Offset 0','5']:['Offset 0','3']);
 });
}
function phase(){
 const q=activeValue(36)/100;
 const x=166,period=680,width=1.5*period;
 const pick=k=>x+(k+q)*period;
 text('Gate width: 1.5 periods',x,90,47,ivory,'left',600);
 for(let t of [0,.5,1,1.5,2]){
   segment(x+period*t,182,x+period*t,340,t===1.5?teal:grid,2,[7,8]);
   mid(t.toFixed(1),x+period*t,374,28,ash);
 }
 rect(x,232,width,34,teal);
 for(let k=0;k<2;k++){
   const p=pick(k);circle(p,249,14,(q+k<1.5)?ground:ivory,ivory,4);
   mid(k?'Second':'First',p,169,29,ivory);
 }
 segment(pick(0),301,pick(1),301,ivory,2);
 for(let p of [pick(0),pick(1)])segment(p,289,p,314,ivory,2);
 math('\\Delta',((pick(0)+pick(1))/2),322,27);
 const a=472,w=656;
 rect(a,498,w,16,grid);rect(a,498,w*.5,16,teal);circle(a+w*q,506,11,ivory,ground,3);
 mid('Two hits',a+w*.25,457,33,teal);mid('One hit',a+w*.75,457,33,ash);
 mid('Phase: '+Math.round(q*100)+'% of a period',800,627,38,ivory);
 ticks(36,['0%','50%','99%']);
}
function rates(){
 const f=activeValue(37)/2;
 const [a,b]=lab.probabilities(f);
 const x=v=>156+v*60,y=v=>545-v*312;
 math('P(N\\geq 2)=\\min\\!\\left(1,\\max(0,\\,0.20 f-1)\\right)',800,98,45);
 for(const p of [0,.5,1]){
  segment(x(0),y(p),x(15),y(p),grid,2);end(percent(p,0),129,y(p),26,ash);
 }
 for(const h of [0,5,10,15]){
  segment(x(h),y(0),x(h),y(1),grid,2,[5,7]);mid(h,x(h),589,28,ash);
 }
 path([[x(0),y(0)],[x(5),y(1)],[x(15),y(1)]],pink,6,[12,6]);
 path([[x(0),y(0)],[x(5),y(0)],[x(10),y(1)],[x(15),y(1)]],teal,6);
 segment(x(f),y(0)+10,x(f),y(1)-25,ivory,2);
 for(let [p,c,r] of [[a,pink,14],[b,teal,9]])circle(x(f),y(p),r,c,ground,2);
 text('One or more',1145,233,34,ash);text(percent(a,0),1145,301,61,pink,'left',600);
 text('Two or more',1145,421,34,ash);text(percent(b,0),1145,489,61,teal,'left',600);
 mid(f.toFixed(1)+(f===1?' frame per second':' frames per second'),800,661,39,ivory,600);
 ticks(37,['0','7.5','15 fps']);
}
function facing(k,x,y,w){
 const h=.6*w,d=lab.pts[k-180];
 framePic('pendulum',k,x,y,w,h,[435,359,180,108]);
 const px=x+(175+.5-145)*w/60;
 segment(px,y,px,y+h,ivory,1.8,[9,8]);
 const u=x+(d[1]+.5-145)*w/60;
 circle(u,y+(d[2]+.5-359/3)*w/60,5,ground,ivory,1.5);
 mid(d[1].toFixed(2)+' px',x+w/2,y+h+30,30,teal);
}
function adversary(q){
 const n=Math.round(q);
 const a=193,b=Math.round(mix(198,195,over(q,38.27,38.83)));
 const orders=[[a,b],[b,a]];

 for(let k=0;k<2;k++){
   const x=114+k*752;
   facing(orders[k][0],x,148,268);facing(orders[k][1],x+343,148,268);
   arrow(x+280,226,x+327,226,ash,3);
 }
 segment(800,135,800,355,grid,2);
 text('Start',151,436,40,pink,'left',600);
 math('\\begin{aligned}\\text{Right}\\ &\\text{if }x_1<175,\\quad\\text{left otherwise}\\\\[.58em]\\text{Right}\\ &\\text{if }x_2>x_1,\\quad\\text{left if }x_2<x_1\\end{aligned}',832,482,32);
 text('Change',151,528,40,teal,'left',600);
 
 paint(leave(q,38,.28),()=>{mid('Both say right',417,654,44,ivory,600);mid('Both say left',1170,654,44,ivory,600)});
 paint(enter(q,39,.84),()=>mid('Which rules pass both orders?',800,633,43,ivory,600));
}
function pairs(){

 const a=114,b=202,d=78;
 for(let i=0;i<6;i++){
   mid(193+i,a+i*d+d/2,b-41,27,ash);
   end(193+i,a-14,b+i*d+d/2,27,ash);
 }
 for(let pair of lab.pairs){
   const i=pair.i-193,j=pair.j-193,ok=pair.first.every(Boolean),xx=a+j*d,yy=b+i*d;
   const x2=a+i*d,y2=b+j*d;
   if(ok){rect(xx+4,yy+4,d-8,d-8,pink)}
   else{border(xx+6,yy+6,d-12,d-12,red,2);segment(xx+22,yy+22,xx+d-22,yy+d-22,red,3);segment(xx+d-22,yy+22,xx+22,yy+d-22,red,3)}
   rect(x2+4,y2+4,d-8,d-8,teal);
 }
 segment(a,b,a+d*6,b+d*6,grid,3,[8,7]);
 const m=lab.pairs.filter(p=>p.first.every(Boolean)).length;
 text('Start rule',742,211,43,pink,'left',600);text(m+' / 15',742,293,75,pink,'left',600);
 text('Change rule',742,417,43,teal,'left',600);text('15 / 15',742,498,75,teal,'left',600);
 text('Filled: both orders correct',742,629,35,ivory);
}
function either(){
 mid('Start rule',800,98,44,pink,600);
 const x=428,w=929;
 const individual=lab.pairs.reduce((sum,p)=>sum+p.first.filter(Boolean).length,0),joint=lab.pairs.filter(p=>p.first.every(Boolean)).length;
 for(let k=0;k<2;k++){
  const y=k?456:231;
  end(k?'Both orders':'Each order',383,y+36,42,ivory,600);
  for(let i=0;i<15;i++){
    const q=lab.pairs[i],side=x+i*w/15;
    if(k){
     if(q.first.every(Boolean))rect(side,y,52,72,pink);
     else border(side+1,y+1,50,70,red,2);
    }else for(let j=0;j<2;j++){
       if(q.first[j])rect(side+j*26,y,23,72,pink);else border(side+j*26+1,y+1,21,70,red,2);
    }
  }
  text(k?joint+' / 15 pairs':individual+' / 30 answers',x,y+119,35,pink);
  end(k?'60%':'80%',1499,y+37,45,pink,600);
 }

}
function cradlePic(k,x,y,w){framePic('cradle',k,x,y,w,w/2)}
function spanAxis(x,y,w,mark,sampled,dy=0){
 const ww=w/13;
 for(let k=0;k<13;k++){
  const f=12+k,t=sampled&&[14,21].includes(f),p=mark&&[17,18].includes(f);
  rect(x+k*ww+2,y,ww-4,17,t?ivory:p?teal:pale);
  mid(f,x+(k+.5)*ww,y+47,27,t?ivory:p?teal:ash,t||p?600:400);
  if(t)cue(x+(k+.5)*ww,y-10,ivory);
 }
}
function transfer(q){
 if(q>44&&q<45){
   const z=over(q,44.19,44.82);
   const x=mix(155,382,z),w=mix(1290,1053,z),y=mix(559,219,z),d=w/13;
   const f=activeValue(44);
   paint(leave(q,44,.20),()=>{
      cradlePic(f,331,31,938);
      cue(155+1290*(f-12+.5)/13,553);
      mid('Source frame '+f,800,658,37,ivory,600);ticks(44,['12','18','24']);
   });
   for(let i=0;i<13;i++){
     const selected=i===2||i===9;
     rect(x+i*d+2,y,d-4,mix(17,35,z),pale);
     if(selected)paint(z,()=>rect(x+i*d+2,y,d-4,mix(17,35,z),ivory));
     paint(1-over(q,44,44.19),()=>mid(i+12,x+(i+.5)*d,y+47,27,ash));
     paint(over(q,44.68,45),()=>mid(i+12,x+(i+.5)*d,y-55,28,ash));
   }
   paint(over(q,44.82,45),()=>verdict(45,true));return;
 }
 if(q>=45)return verdict(q);
 if(q===44)return allFrames();
 if(q>43){
    const z=over(q,43.16,44),fade=leave(q,43,.20);
    const f=Math.round(mix(14,activeValue(44),over(q,43.82,44)));
    paint(fade,()=>{cradlePic(21,834,152,700);arrow(777,327,823,327,ivory,3)});
    cradlePic(f,mix(66,331,z),mix(152,31,z),mix(700,938,z));
    const y=mix(575,559,z);
    spanAxis(155,y,1290,false,false);
    paint(fade,()=>{for(const k of [14,21]){
      const d=1290/13,px=155+(k-12)*d;
      rect(px+2,y,d-4,17,ivory);cue(px+d/2,y-10,ivory);
    }});
    paint(enter(q,44,.75),()=>{
      cue(155+1290*(f-12+.5)/13,y-6);
      mid('Source frame '+f,800,658,37,ivory,600);ticks(44,['12','18','24']);
    });return;
 }
 const a=over(q,42,43),w=700,x=66,rx=834,y=mix(234,152,a);
 cradlePic(14,x,y,w);cradlePic(21,rx,y,w);
 arrow(777,y+w/4,823,y+w/4,ivory,3);

 paint(a,()=>{

  spanAxis(155,575,1290,false,true);
  mid('Source frame',800,668,31,ash);

 });
}
function allFrames(){
 const k=activeValue(44);
 cradlePic(k,331,31,938);
 spanAxis(155,559,1290,false,false);
 cue(155+1290*(k-12+.5)/13,553);
 mid('Source frame '+k,800,658,37,ivory,600);
 ticks(44,['12','18','24']);
}
function verdict(q,overlay=false){
 const x=382,w=1053,d=w/13;
 paint(leave(q,45),()=>mid('Which interval earns tIoU ≥ 0.50?',800,73,52,ivory,600));
 const rows=[
  ['Observed cells',[14,21],ivory],
  ['Held-back visual annotation',[17,18],teal],
  ['A: envelope',list(8).map(i=>i+14),pink],
  ['B: center',list(4).map(i=>i+16),pink]
 ];
 if(!overlay)for(let k=12;k<=24;k++)mid(k,x+(k-11.5)*d,164,28,ash);
 for(let [idx,[name,arr,c]] of rows.entries()){
   const y=219+idx*100;
   if(idx===1){
     end('Held-back visual',x-31,y+1,31,ivory);
     end('annotation',x-31,y+36,31,ivory);
   }else end(name,x-31,y+18,34,ivory);
   if(overlay&&idx===0)continue;
   cells(x,y,w,35,13,pale);
   for(let i of arr)cells(x,y,w,35,13,c,i-12,i-11);
 }
 const a=enter(q,46);

 paint(a,()=>{
   for(let k of [5,7])segment(x+d*k,311,x+d*k,585,teal,2,[5,7]);
   math('\\text{A}:\\ \\dfrac{2}{8}=0.25\\qquad \\text{B}:\\ \\dfrac{2}{4}=0.50',800,647,43);

 });
}
function sound(q){
 const answer=enter(q,48,.78),i=Math.round(mix(activeValue(47),13,over(q,47.22,47.76)));
 const x=167,w=1274,dx=w/13,px=k=>x+dx*(k-12);
 const level=lab.data[i-12];
 const ymax=420,ymin=178;
 const yy=p=>ymax-(ymax-ymin)*(1+clamp(20*Math.log10(Math.max(1e-9,p)),-60,0)/60);
 mid('Peak audio level by displayed frame',800,69,51,ivory,600);
 for(const d of [-60,-40,-20,0]){
   const y=yy(10**(d/20));
   segment(x,y,x+w,y,grid,1.5);end((d===0?'0':String(d).replace('-','−')),x-19,y,25,ash);
 }
 text('dBFS',79,133,27,ash);
 for(const [idx,z] of lab.data.entries()){
   const env=z.envelope;
   const area=dx/env.length;
   env.forEach((v,j)=>{const y=yy(v);rect(x+idx*dx+j*area,y,area+0.2,ymax-y,pink)});
   segment(px(z.frame),ymin,px(z.frame),ymax,pale,1);
 }
 border(px(i)+2,ymin,dx-4,ymax-ymin,ivory,2);
 spanAxis(x,457,w,true,false);
 paint(leave(q,47),()=>{
   text('Frame '+i,183,594,38,ivory, 'left',600);
   text(level.peak_dBFS.toFixed(1).replace('-','−')+' dBFS',183,646,35,pink);
   cradlePic(i,978,535,320);
   ticks(47,['12','18','24']);
 });
 paint(answer,()=>{
   mid('Largest peak',px(13.5),134,31,pink,600);
   mid('Visible switch',px(18),564,32,teal,600);

 });
}
function finish(q){
 const p=over(q,49,50),common=activeValue(50);
 const b=interpolate([88,134,690,460],[72,114,662,442],p);
 const crop=interpolate(full,[196,271,420,280],p);
 bird(65,...b,crop);
 paint(leave(q,49),()=>{
   text('What result would',865,254,59,ivory,'left',600);
   text('rule out the',865,330,59,ivory,'left',600);
   text('first frame alone?',865,406,59,ivory,'left',600);
 });
 paint(enter(q,50,.43),()=>{
   for(const [f,y] of [[53,56],[70,337]]){
     bird(f,977,y,492,258,[195,319,427,224]);
     if(common===0)arrow(768,335,946,y+129,teal,5);
     else arrow(946,y+129,768,335,teal,5);
   }
   mid('The right answer can come from the wrong cue.',800,657,43,ivory,600);
   ticks(50,['Same first frame','Same last frame']);
 });
}
const sources=()=>{};
const group=n=>n<=5?opening:n<=10?bracket:n<=13?cropCase:n<=15?gridSearch:n<=18?grade:n<=20?weight:n<=23?study:n===24?intervals:n===25?objects:n===26?subset:n===27?utd:n===28?ecs:n===29?sbs:n===30?trove:n<=32?bob:n===33?stableBand:n<=35?sample:n===36?phase:n===37?rates:n<=39?adversary:n===40?pairs:n===41?either:n<=46?transfer:n<=48?sound:n<=50?finish:sources;
boot(group,{1:1640,2:1390,3:1470,4:1230,5:660,6:1450,7:900,8:1150,9:930,11:1360,12:1390,14:970,16:2370,17:1430,19:1220,21:1180,22:1460,31:1640,34:1300,38:1440,42:1200,43:1510,44:1620,45:1030,47:1190,49:1160});
})();
