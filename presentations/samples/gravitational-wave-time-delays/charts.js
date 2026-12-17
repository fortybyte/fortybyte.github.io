'use strict';
function ribbon(r){
 const x=i=>12+776*i/2047;
 const plot=(y,c,v)=>path(series(v,x,z=>y-780*z),c,1.65);
 atom('ribbon',r,svg(800,360,rect(12,28,776,304,'#121416')+line(12,130,788,130,rule,.65)+line(12,229,788,229,rule,.65)+plot(130,pink,OPEN.H)+plot(229,teal,OPEN.L),
 'Actual wide-band conditioned Hanford and Livingston recordings of the same half second around a known event. No time shift applied.'),{z:1,span:null,anchor:true});
}
function strips(id,r,z,{left=-125,right=125,bound=null,mode='conditioned',reverse=false,window=null,offset=0,just=null,squares=false,title='',sweep=false}={}){
 const {w,h}=r,fs=small(r),l=2.1*fs,rr=w-.73*fs,t=2.05*fs,bot=h-3.05*fs;
 const x=i=>mul(l,rr,i/(z.L.length-(right+left===0?0:1))),xt=t=>gX([left,right],l,rr,t);
 const yH=t+(bot-t)*.245,yL=t+(bot-t)*.735,dy=(bot-t)*.154;
 const prescale=(z)=>{const v=Math.max(...Object.values(z).flatMap(a=>a.map(Math.abs)));let p=Math.pow(10,Math.floor(Math.log10(v)||0));return Math.ceil(v/p)*p};
 const b=bound||prescale(z);
 let axis=tx(0,.66*fs,title||({'conditioned':'Whitened and filtered','raw':'Strain (10⁻²¹)','rms':'Amplitude (RMS units)','centered':'Mean removed'}[mode]||''),fs,gray,'start');
 for(let k of [left,(left+right)/2,right])axis+=line(xt(k),t,xt(k),bot,rule,1.05,k===0?'3 4':'')+tx(xt(k),bot+.87*fs,k<0?'−'+(-k):k===right?'+'+k:k,fs,gray,k===right?'end':k===left?'start':'middle');
 axis+=tx((l+rr)/2,h-.55*fs,'Time (ms)',fs,gray);
 axis+=line(l,yH,rr,yH,rule,.9)+line(l,yL,rr,yL,rule,.9)+tx(1.73*fs,yH,reverse?'−H1':'H1',fs,pink,'end',600)+tx(1.73*fs,yL,'L1',fs,teal,'end',600);
 if(window){
  const a=xt(window[0]),u=xt(window[1]);
  axis+=rect(a,t,u-a,bot-t,'#d6f4ff','opacity=".041"')+line(a,t,a,bot,gold,1.3,'5 5')+line(u,t,u,bot,gold,1.3,'5 5');
 }
 if(squares){
  for(let j=1;j<8;j++)axis+=line(mul(l,rr,j/8),t,mul(l,rr,j/8),bot,rule,.85);
 }
 art(id+'-axes',r,axis);
 const y0=(v,which)=>which-dy*v/b;
 for(let k of (just?[just]:['H','L'])){
  const yy=k==='H'?yH:yL,c=k==='H'?pink:teal;
  art(id+'-'+k,r,path(series(z[k],x,v=>y0(v,yy)),c,1.5,k==='H'?'stroke-opacity=".86"':''),
    (k==='H'?(reverse?'Inverted Hanford':'Hanford'):'Livingston')+' time sequence.',{sweep,z:k==='H'?3:4});
 }
 const unitLabel='±'+FMT(b,b>=1?(Number.isInteger(b)?0:2):b<.1?3:1);
 if(r.h>90)art(id+'-units',r,tx(rr,.66*fs,unitLabel,fs,gray,'end'),'',{z:5});
 return {l,rr,t,bot,b,x,xt};
}
function curveLine(id,r,a,kind,opts={}){
 const {w,h}=r,fs=small(r,.97),l=2.14*fs,rr=w-.50*fs,t=2.05*fs,bot=h-3.25*fs;
 const X=k=>gX([-40,40],l,rr,k),Y=v=>gX([-1,1],bot,t,v);
 const [name,c,d]=labels[kind];
 const title=opts.title||name;
 let axis=tx(l,.66*fs,title,fs,c,'start',600)+tx(.67*fs,.66*fs,'ρ',fs,gray,'middle');
 for(let v of [-1,-.5,0,.5,1]){
   axis+=line(l,Y(v),rr,Y(v),v===0?'#b5b2a9':rule,v===0?1.25:.8);
   axis+=tx(l-.30*fs,Y(v),v<0?'−'+(-v):v,fs,gray,'end');
 }
 for(let k of [-40,-20,0,20,40]){
   if(k===-20||k===20)continue;
   axis+=tx(X(k),bot+.95*fs,k===0?'0':sign(ms(k),2),fs,gray,k===-40?'start':k===40?'end':'middle');
   axis+=line(X(k),t,X(k),bot,rule,.88,k===0?'4 4':'');
 }
 axis+=tx((l+rr)/2,h-.55*fs,'Lag (ms)',fs,gray);
 art(id+'-'+kind+'-axis',r,axis);
 if(a){
  const s=series(a,i=>X(i-40),Y);
  art(id+'-'+kind+'-trace',r,path(s,c,2.45,d?'stroke-dasharray="'+d+'"':''),name+' signed alignment scores for all 81 lags.',{sweep:!!opts.sweep,z:4});
 }
 const p=opts.point;
 if(p)art(id+'-point',r,ring(X(p[0]),Y(p[1]),Math.max(2.6,.26*fs),gold),'',{z:5});
 const q=opts.summary;
 if(q&&opts.exclude){
   const k=q.peak[0],j=Math.ceil(3/step)-.5,left=cap(k-j,-40,40),right=cap(k+j,-40,40);
   art(id+'-'+kind+'-excluded',r,rect(X(left),t,X(right)-X(left),bot-t,pink,'opacity=".10"')+line(X(left),t,X(left),bot,pink,1.3,'4 4')+line(X(right),t,X(right),bot,pink,1.3,'4 4'),'Lags within 3 ms of the selected peak are excluded from the distant competitor test.',{z:2});
 }
 if(q&&opts.peak){
  const k=q.peak[0],v=q.peak[2];
  const mark=q.rival&&opts.rival?dot(X(q.rival[0]),Y(q.rival[2]),Math.max(3,.25*fs),ink,true):'';
  art(id+'-'+kind+'-pins',r,dot(X(k),Y(v),Math.max(3,.25*fs),gold)+mark,'',{z:6});
 }
 if(a&&opts.budget!==undefined){
   const max=Math.max(...a),base=max-opts.budget;
   const groups=groupLags(a,opts.budget);
   let out=line(l,Y(base),rr,Y(base),gold,1.5,'6 4');
   let take='';
   for(let row of groups){
    const a0=X(cap(row[0]-.5,-40,40)),b0=X(cap(row.at(-1)+.5,-40,40));
    out+=rect(a0,t,Math.max(2,b0-a0),bot-t,c,'opacity=".16"')+line(a0,bot-1,b0,bot-1,gold,4);
    for(let k of row)take+=dot(X(k),Y(a[k+40]),Math.max(2,.16*fs),gold);
   }
   art(id+'-'+kind+'-threshold',r,out,'',{z:2});
   art(id+'-'+kind+'-groups',r,take,groups.length+' passing lag groups.',{z:5});
 }
 return {r,fs,X,Y,t,bot,l,rr};
}
function groupLags(scores,budget){
 const mx=Math.max(...scores);
 const sets=[];
 for(let i=0;i<scores.length;i++)if(mx-scores[i]<=budget+1e-13){
   let k=i-40;
   if(!sets.length||sets.at(-1).at(-1)!==k-1)sets.push([]);
   sets.at(-1).push(k);
 }
 return sets;
}
function split(r,margin=.046){
 if(port)return [slice(r,0,.48),slice(r,.52,1)];
 const w=(1-margin)/2;
 return [slice(r,0,1,0,w),slice(r,0,1,w+margin,w)];
}
function curves(id,frames,summary={},opts={},r=slice(Full,0,.75)){
 const areas=split(r);
 for(let [i,k] of ['wide','narrow'].entries()){
  const m=opts.counts?groupLags(frames[k],opts.budget).length:null;
  const title=m?labels[k][0]+': '+m+' run'+(m===1?'':'s'):opts.title;
  curveLine(id,areas[i],frames[k],k,{summary:summary[k],...opts,title});
 }
}
function strips2(id,r,data,opts){
 const [a,b]=split(r);
 strips(id+'a',a,data[0],opts[0]);strips(id+'b',b,data[1],opts[1]);
}
function peaksTable(id,r,info,{rival=false,gap=false,summary=true}={}){
 const {w,h}=r,fs=cap(Math.min(sz*1.06,w/(port?22:31),h/4.1),12,34);
 const pk='Peak',rv='Distant rival';
 if(port){
  const xa=w*.087,xb=w*.34,xc=w*.62,xd=w*.88;
  let s=tx(xb,.60*fs,pk,fs,gray)+tx(gap?xc:w*.80,.60*fs,rival?'Rival':'Lag',fs,gray);
  if(gap)s+=tx(xd,.60*fs,'Gap',fs,gray);
  for(let [i,key] of ['wide','narrow'].entries()){
   const d=info[key],p=d.peak,c=labels[key][1],y=(i+1.1)*h/2.92,third=gap?xc:w*.80,f=cap(fs,.0,15),margin=rival?FMT(d.rival[2],6):sign(p[1],3)+' ms';
   s+=tx(xa,y,key==='wide'?'Wide':'Narrow',fs,c,'middle',600)+tx(xb,y,FMT(p[2],6),f,ink,'middle',600)+tx(third,y,margin,f,ink);
   if(gap)s+=tx(xd,y,FMT(d.gap,6),f,gold,'middle',600);
   if(rival){
     s+=tx(xb,y+1.49*f,sign(p[1],3)+' ms',Math.max(12,fs*.92),gray)+tx(third,y+1.50*f,sign(d.rival[1],3)+' ms',Math.max(12,fs*.92),gray);
   }
  }
  art(id,r,s);return;
 }
 let s=tx(w*.224,.65*fs,'Peak score',fs,gray,'middle')+tx(w*.419,.65*fs,'Peak lag',fs,gray,'middle');
 if(rival)s+=tx(w*.636,.65*fs,rv,fs,gray)+tx(w*.818,.65*fs,'Rival lag',fs,gray);
 if(gap)s+=tx(w*.961,.65*fs,'Gap',fs,gray);
 for(let [i,key] of ['wide','narrow'].entries()){
   const y=(1.7+i)*h/3.0,d=info[key],p=d.peak,c=labels[key][1];
   s+=tx(0,y,key==='wide'?'Wide':'Narrow',fs,c,'start',600)+tx(w*.224,y,FMT(p[2],6),fs,ink,'middle',600)+tx(w*.419,y,sign(p[1],3)+' ms',fs,gray);
   if(rival)s+=tx(w*.636,y,FMT(d.rival[2],6),fs,ink,'middle',600)+tx(w*.818,y,sign(d.rival[1],3)+' ms',fs,gray);
   if(gap)s+=tx(w*.961,y,FMT(d.gap,6),fs,gold,'middle',600);
 }
 art(id,r,s);
}
function chartPSD(id,r,profile,mode){
 const {w,h}=r,fs=small(r),l=3*fs,rr=w-.8*fs,t=2.3*fs,bot=h-3.1*fs;
 const x=f=>gX([25,400],l,rr,f),vals=mode==='psd'?['asdE21',''] :['whiteningWeight',''];
 const lo=mode==='psd'?.001:.001,hi=mode==='psd'?10:10;
 const y=v=>gX([Math.log10(lo),Math.log10(hi)],bot,t,Math.log10(cap(v,lo,hi)));
 let a=tx(0,.66*fs,mode==='psd'?'Noise ASD (10⁻²¹ / √Hz)':'Whitening weight relative to 150 Hz',fs,gray,'start')+tx((l+rr)/2,h-.6*fs,'Frequency (Hz)',fs,gray);
 for(let j of [25,150,250,400])a+=line(x(j),t,x(j),bot,rule,1)+tx(x(j),bot+.87*fs,j,fs,gray,j===25?'start':j===400?'end':'middle');
 for(let j of mode==='psd'?[.001,.01,.1,1,10]:[.001,.01,.1,1,10])a+=line(l,y(j),rr,y(j),rule,1)+tx(l-.35*fs,y(j),j,fs,gray,'end');
 a+=tx(w*.66,t+.75*fs,'H1',fs,pink,'start',600)+tx(w*.83,t+.75*fs,'L1',fs,teal,'start',600);
 art(id+'-axes',r,a);
 for(let k of ['H','L']){
   const val=profile[k][vals[0]].slice(25,401);
   art(id+'-'+k,r,path(series(val,i=>x(i+25),y),k==='H'?pink:teal,1.75),'',{z:3,sweep:true});
 }
}
function filterGraph(id,r){
 const {w,h}=r,fs=small(r),l=2.93*fs,rr=w-.72*fs,t=2.55*fs,bot=h-2.81*fs;
 const x=f=>gX([0,400],l,rr,f),y=v=>mul(bot,t,v);
 let a=tx(0,.66*fs,'Filter gain',fs,gray,'start')+tx((l+rr)/2,h-.53*fs,'Frequency (Hz)',fs,gray);
 for(let v of [0,1])a+=line(l,y(v),rr,y(v),rule,1)+tx(l-.33*fs,y(v),v,fs,gray,'end');
 for(let j of [0,100,200,300,400])a+=tx(x(j),bot+.85*fs,j,fs,gray,j===0?'start':j===400?'end':'middle');
 art(id+'-axes',r,a);
 for(let [key,p] of Object.entries({wide:[35,350],narrow:[146,154]})){
  const [label,c,d]=labels[key];
  const arr=Array.from({length:1601},(_,i)=>Math.sin(Math.PI/2*cap((i/4-p[0]+2)/2,0,1))**2*Math.sin(Math.PI/2*cap((p[1]+2-i/4)/2,0,1))**2);
  art(id+'-'+key,r,path(series(arr,i=>x(i/4),y),c,2.8,key==='narrow'?'':'stroke-opacity=".85"'),'',{z:key==='narrow'?5:2,sweep:true});
 }
}
function blockPlot(id,r,a,stage){
 const {w,h}=r,fs=small(r),l=2*fs,rr=w-.65*fs,t=2.20*fs,bot=h-2.75*fs;
 const x=i=>mul(l,rr,i/1024),y=n=>gX([-1,1],bot,t,n);
 const data=stage==='product'?a.product:a.blocks;
 const top=Math.max(stage==='product'?4:.025,Math.ceil(Math.max(...data.map(Math.abs))*(stage==='product'?1:40))/(stage==='product'?1:40));
 const labels=stage==='product'?'Sample product (RMS units²)':'Contribution to ρ';
 let a0=tx(l*.1,.72*fs,labels,fs,gray,'start')+tx((l+rr)/2,h-.52*fs,'Time (ms)',fs,gray);
 for(let s of [-1,0,1])a0+=line(l,y(s),rr,y(s),rule,s===0?1.6:.85)+tx(l-.35*fs,y(s),FMT(s*top,stage==='product'?0:2),fs,gray,'end');
 for(let k of [0,512,1024])a0+=tx(x(k),bot+.94*fs,k===0?'−125':k===512?'0':'+125',fs,gray,k===0?'start':k===1024?'end':'middle');
 for(let i=1;i<8;i++)a0+=line(x(i*128),t,x(i*128),bot,rule,.7,'3 4');
 art(id+'-axes',r,a0);
 let s='';
 if(stage==='product')for(let i=0;i<1024;i++){
   const v=data[i]/top, xx=x(i),width=(rr-l)/1024+.15;
   s+=rect(xx,Math.min(y(v),y(0)),width,Math.max(.2,Math.abs(y(v)-y(0))),phaseColor(v),'opacity=".81"');
 }else{
   for(let i=0;i<8;i++){
    const v=data[i]/top,c=phaseColor(v),xx=x(i*128)+2,next=x((i+1)*128)-2;
    s+=rect(xx,Math.min(y(v),y(0)),next-xx,Math.max(.65,Math.abs(y(v)-y(0))),c,'opacity=".87"');
   }
 }
 art(id+'-bars',r,s,'Signed measured contributions.',{sweep:true,z:3});
}
function statPair(id,r,a,b,{header='Score',max=1}={}){
 const {w,h}=r,fs=cap(Math.min(sz*1.12,w/15,h/8),13,36);
 const x=z=>gX([0,max],w*.093,w*.93,z),Y=i=>h*(i?.66:.32);
 let s=tx(w*.51,.61*fs,header,fs,gray);
 for(let v of [0,max/2,max]){
  s+=line(x(v),1.6*fs,x(v),h-1.7*fs,rule,1.15)+tx(x(v),h-.53*fs,FMT(v,max===1?1:3),fs,gray);
 }
 art(id+'-axis',r,s);
 for(let [i,d] of [a,b].entries()){
   const y=Y(i),[p,q,c]=d;
   const u=x(q),v=x(p);
   art(id+'-gap'+i,r,line(u,y,v,y,c,4)+dot(u,y,fs*.21,c,true)+dot(v,y,fs*.21,c),'',{z:3,sweep:true});
   art(id+'-mark'+i,r,tx(w*.04,y-.83*fs,i?'Narrow':'Wide',fs,c,'start',600)+tx(v,y-.83*fs,FMT(p-q,6),fs,ink,v>w*.8?'end':'start',600),'',{z:4,late:true});
 }
}
function phaseChart(id,r,freq,shift,mode){
 const {w,h}=r, fs=small(r,1.13),c=[teal,lavender],cx=.48*w,cy=.42*h,radius=Math.min(.29*w,.24*h);
 const phase=(f,d)=>f*d/1000;
 let circle=`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="#151718" stroke="${rule}" stroke-width="1.5"/>`;
 let a=tx(cx,.60*fs,'Ideal tones after '+FMT(shift,3)+' ms',fs,gray)+circle+line(cx-radius,cy,cx+radius,cy,rule,1,'4 4')+line(cx,cy-radius,cx,cy+radius,rule,1,'4 4');
 if(mode!=='overlay'){
    freq.forEach((f,i)=>{
     const t=phase(f,shift)*2*Math.PI,x=cx+radius*Math.cos(t),y=cy-radius*Math.sin(t);
     a+=arrow(cx,cy,x,y,c[i],3)+dot(x,y,fs*.24,c[i]);
    });
 }
 const details=freq.map(f=>[f,phase(f,shift)]);
 details.forEach(([f,p],i)=>{
    const x=details.length===1?cx:w*(i===0?.23:.73);
    a+=tx(x,h-1.89*fs,f+' Hz',fs,c[i])+tx(x,h-.53*fs,FMT(p,3)+' cycles',fs,c[i]);
 });
 art(id,r,a,'An ideal tone’s phase advances by frequency times the same delay; compared here for different frequencies.',{z:3});
}
function impulse(id,r,K){
 const [l,b]=split(r);
 for(let [i,area] of [l,b].entries()){
  const {w,h}=area,fs=small(area),L=2.1*fs,R=w-.7*fs,t=2.14*fs,bot=h-2.8*fs,X=p=>gX([-125,125],L,R,p),Y=p=>gX([-1,1],bot,t,p);
  const n=i?'narrow':'wide',c=labels[n][1],z=K[n];
  let a=tx(w/2,.66*fs,labels[n][0],fs,c)+tx((L+R)/2,h-.54*fs,'Time from impulse (ms)',fs,gray);
  for(let q of [-1,0,1])a+=line(L,Y(q),R,Y(q),rule,1)+tx(L-.32*fs,Y(q),q===-1?'−1':q,fs,gray,'end');
  for(let q of [-125,0,125])a+=tx(X(q),bot+.90*fs,q===-125?'−125':q===125?'+125':'0',fs,gray,q===-125?'start':q===125?'end':'middle');
  art(id+n+'-axis',area,a);art(id+n+'-impulse',area,path(series(z,j=>X((j-512)*step),Y),c,2),'Gain mask impulse response, normalized to unit height.',{sweep:true,z:3});
 }
}
function table(id,r,rows,columns,fontScale=1){
 const {w,h}=r,fs=cap(Math.min(sz*fontScale,w/18,h/(rows.length+1.4)/1.25),12.5,35);
 const dr=h/(rows.length+1),x=[0,...range(1,columns.length-1).map(i=>w*(columns.length===2?.98:.41+.57*(i-1)/Math.max(1,columns.length-2)))];
 let a=columns.map((v,i)=>tx(x[i],.52*dr,v,fs,gray,i?'end':'start')).join('')+line(0,.97*dr,w,.97*dr,rule,1);
 for(let [j,row] of rows.entries()){
  let [c,...values]=row;
  a+=values.map((v,i)=>tx(x[i],(j+1.5)*dr,v,fs,i?ink:c,i?'end':'start',i===0?600:400)).join('');
 }
 art(id,r,a);
}
function outcome(id,r,frames,tol){
 const n=groupLags(frames.wide,tol),m=groupLags(frames.narrow,tol);
 const named=k=>String(k)+' group'+(k===1?'':'s');
 table(id,r,[[teal,'Wide',named(n.length)],[lavender,'Narrow',named(m.length)]],['','Within '+FMT(tol,3)+' of peak'],1.04);
}

