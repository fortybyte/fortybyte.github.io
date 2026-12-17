(() => {
'use strict';
const D=window.WEATHER_DATA, B=window.WEATHER_STORY, $=s=>document.querySelector(s);
const root=$('#stage'), iso=$('#opening'), image=$('#ca-mrms-cover'), cap=$('#openType'), mark=$('#openMark'), ol=$('#openLabels'), ev=$('#evidence'), svg=$('#visual'), form=$('#formula'), ctrl=$('#scientific'), ref=$('#credits');
const N='http://www.w3.org/2000/svg', reduce=matchMedia('(prefers-reduced-motion: reduce)');
const C={teal:'#86d8ca',pink:'#e9aac7',yellow:'#ffd54a',red:'#ff9b91',line:'#66716d',rule:'#38403d',muted:'#bdbbb5',ink:'#f2f0e9'};
const fmt=(x,n=2)=>Number(x).toFixed(n), number=x=>Number(x);
const attr=(el,as)=>{for(let [k,v] of Object.entries(as))el.setAttribute(k,v);return el;};
function s(tag,as={},p=ev,content){
  const node=attr(document.createElementNS(N,tag),as);
  if(content!==undefined)node.textContent=content;
  p.append(node);return node;
}
function text(p,x,y,t,o={}){const {size=27,cl='',align='start',weight=400}=o;return s('text',{x,y,'font-size':size,'text-anchor':align,'font-weight':weight,class:cl},p,t);}
function line(p,x1,y1,x2,y2,{color=C.rule,w=2,dash='',cl=''}={}){return s('line',{x1,y1,x2,y2,stroke:color,'stroke-width':w,'stroke-dasharray':dash,class:cl},p);}
function rect(p,x,y,w,h,fill='none',stroke='none',sw=0,rx=0){return s('rect',{x,y,width:w,height:h,fill,stroke,'stroke-width':sw,rx},p);}
function circle(p,x,y,r,fill,stroke='none',sw=0){return s('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':sw},p);}
function head(t){text(ev,105,110,t,{cl:'head',size:49,weight:600});}
function foot(t,opts={}){text(ev,105,796,t,{size:29,cl:'muted',...opts});}
function eq(l,position='mid'){
  form.hidden=false;form.classList.toggle('top',position==='top');
  katex.render(l,form,{displayMode:true,throwOnError:true,strict:'error'});
}
const ARMS={raw:['Original',C.teal],local:['Tile shuffle',C.pink],block:['B-only relabel',C.pink],global:['Shared relabel',C.pink]};
const CR={a:270,b:1430};
const LEVEL=[0,1,3,8,15,25,40,60],
 COLORS=[[22,28,36],[29,54,73],[43,95,119],[58,141,151],[101,194,184],[180,223,174],[238,226,143],[255,145,82]];
function hue(v){
 if(v===null||!Number.isFinite(v))return '#111111';
 let i=LEVEL.findIndex(x=>x>v);
 if(i<0)i=LEVEL.length-1;
 i=Math.max(1,i);
 const r=Math.max(0,Math.min(1,(v-LEVEL[i-1])/(LEVEL[i]-LEVEL[i-1])));
 return 'rgb('+COLORS[i].map((x,j)=>Math.round(COLORS[i-1][j]*(1-r)+x*r)).join(',')+')';
}
function key(p,x,y,label='6-hour precipitation (mm)'){
  text(p,x,y-18,label,{size:25,cl:'muted'});
  for(let i=0;i<8;i++){rect(p,x+i*53,y,53,13,hue(LEVEL[i]));text(p,x+i*53,y+39,String(LEVEL[i]),{size:21,cl:'muted'});}
}
function box(p,d,xy,w,h,x,y,mask,cl='a-outline'){
  const [y0,y1,x0,x1]=mask;
  const l=x+(x0-.125-xy[2])/(xy[3]-xy[2])*w;
  const r=x+(x1+.125-xy[2])/(xy[3]-xy[2])*w;
  const t=y+(xy[1]-y1-.125)/(xy[1]-xy[0])*h;
  const b=y+(xy[1]-y0+.125)/(xy[1]-xy[0])*h;
  const g=s('g',{},p);
  s('rect',{x:l,y:t,width:r-l,height:b-t,class:cl},g);
  return {l,r,t,b};
}
function boxl(p,d,bd,w,h,x,y,qs=true){
 for(let i=0;i<2;i++){
   const b=box(p,d,bd,w,h,x,y,d.boxes[i],i?'b-outline':'a-outline');
   if(qs)text(p,(b.l+b.r)/2,b.t+29,i?'B':'A',{align:'middle',cl:(i?'pink':'teal')+' map-label',weight:600,size:28});
 }
}
const rr=[{x:716,y:116,w:792,h:550},{x:188,y:143,w:1240,h:565},{x:188,y:143,w:1240,h:565}];
function renderOpening(q,logical){
  iso.style.display='';
  ev.style.display='none';
  q=Math.max(0,Math.min(2,q)); const a=rr[Math.floor(q)],b=rr[Math.ceil(q)],k=q%1;
  const r={};for(let n in a)r[n]=a[n]+(b[n]-a[n])*k;
  attr(image,{x:r.x,y:r.y,width:r.w,height:r.h,opacity:1});
  iso.dataset.x=fmt(r.x,3);iso.dataset.y=fmt(r.y,3);iso.dataset.w=fmt(r.w,3);
  cap.replaceChildren();mark.replaceChildren();ol.replaceChildren();
  if(q<.38){
    const g=s('g',{opacity:Math.max(0,1-q/.38)},cap);
    text(g,104,335,'Spatial Dependence',{size:63,weight:600});
    text(g,104,410,'in Weather Forecasts',{size:53,weight:600});
  }
  if(q>.76){
    const g=s('g',{opacity:Math.min(1,(q-.76)/.24)},ol);
    text(g,190,118,'Southern California',{size:33,weight:600});
    const docs=s('g',{},g);text(docs,1110,118,'MRMS: 5 Feb 2024, 06–12 UTC',{cl:'muted',size:24,align:'end'});
  }
  if(logical===2&&q>1.08||q>1.5){
    const g=s('g',{opacity:Math.max(0,Math.min(1,(q-1.08)/.75))},mark);
    boxl(g,D.CA,D.CA.obsBounds,r.w,r.h,r.x,r.y,true);
    key(g,189,755);
  }
}
function gridBounds(d){return [d.lat.at(-1)-.125,d.lat[0]+.125,d.lon[0]-.125,d.lon.at(-1)+.125];}
function map(p,d,a,x,y,w,h,o={}){
 const h0=a.length,w0=a[0].length,cw=w/w0,ch=h/h0;
 rect(p,x,y,w,h,'#15191c');
 for(let i=0;i<h0;i++)for(let j=0;j<w0;j++){
   if(a[i][j]===null)continue;
   rect(p,x+j*cw,y+i*ch,cw+.15,ch+.15,hue(a[i][j]));
 }
 boxl(p,d,gridBounds(d),w,h,x,y,o.labels!==false);
 if(o.cell){const c=d.cell;rect(p,x+c.col*cw,y+c.row*ch,cw,ch,'none',C.yellow,3);}
 if(o.edge){
   const [i,j,k,l]=o.edge;const a=x+(j+.5)*cw,b=y+(i+.5)*ch,c=x+(l+.5)*cw,f=y+(k+.5)*ch;
   line(p,a,b,c,f,{color:C.yellow,w:4});
   circle(p,a,b,6,C.yellow);circle(p,c,f,6,C.yellow);
 }
 if(o.tick){
  text(p,x,y+h+27,Math.abs(d.lon[0])+'° W',{size:22,cl:'muted'});
  text(p,x+w,y+h+27,Math.abs(d.lon.at(-1))+'° W',{size:22,cl:'muted',align:'end'});
 }
}
function ybar(d,order,x,y,w,h,lab,color,sorted=false){
 const max=5*Math.ceil(Math.max(...d.cell.amounts)/5);
 text(ev,x,y-24,lab,{size:29,weight:600});
 for(let j=0;j<=4;j++){let u=j/4;line(ev,x,y+h*(1-u),x+w,y+h*(1-u));text(ev,x-12,y+h*(1-u)+6,fmt(max*u,0),{size:20,align:'end',cl:'muted'});}
 const bw=w/31;
 for(let j=0;j<31;j++){
   let ht=h*order[j]/max;
   rect(ev,x+j*bw+1,y+h-ht,bw-2,ht,color);
 }
 text(ev,x+w/2,y+h+38,sorted?'Sorted rank':'Member position',{size:23,align:'middle',cl:'muted'});
}
function yaxis(x,y,w,min,max,label,qs=[]){
 const p=v=>x+(v-min)/(max-min)*w;
 line(ev,x,y,x+w,y,{color:C.line}); const t=qs.length?qs:[0,5,10,15,20,25,30];
 for(const i of t){if(i<min||i>max)continue;line(ev,p(i),y,p(i),y+9);text(ev,p(i),y+34,String(i),{size:23,cl:'muted',align:'middle'});}
 if(label)text(ev,x+w/2,y+72,label,{size:24,cl:'muted',align:'middle'});
 return p;
}
function strip(values,p,y,color,min=-99,dot=7){
 let seen=new Map();
 values.forEach((v,i)=>{
  const n=Math.round(p(v)/10), j=seen.get(n)||0;seen.set(n,j+1);
  if(v>=min)circle(ev,p(v),y-(j%5)*17,dot,color,'#111',1.2);
 });
}
function sampleStrip(d,kind){
 const cell=d.cell;
 const max=5*Math.ceil(Math.max(...cell.amounts,cell.obs)/5);
 const q=Array.from({length:max/5+1},(_,j)=>j*5).filter(j=>max<=35||j%10===0);
 const p=yaxis(260,576,1100,0,max,'6-hour rain in one tile (mm)',q);
 const vals=cell.amounts;
 strip(vals,p,492,C.teal);
 if(kind==='actual'||kind==='distance'){
   line(ev,p(cell.obs),348,p(cell.obs),574,{color:C.yellow,w:4});
   if(kind==='actual')text(ev,p(cell.obs),325,'MRMS: '+fmt(cell.obs,1)+' mm',{size:32,weight:600,align:'middle',cl:'yellow'});
 }
 if(kind==='distance'){
   const ordered=vals.toSorted((a,b)=>a-b);
   [ordered[2],ordered[11],ordered[27]].forEach((n,j)=>{
     const y=367+j*31;
     line(ev,p(n),y,p(cell.obs),y,{color:C.teal,w:3});
     circle(ev,p(n),y,5,C.teal);
   });
 }
 if(kind==='dispersion'){
   const o=vals.toSorted((a,b)=>a-b);
   [[o[1],o[26]],[o[11],o[21]],[o[16],o[30]]].forEach(([a,b],j)=>{
     const y=348+j*39;
     line(ev,p(a),y,p(b),y,{color:C.pink,w:3});
     circle(ev,p(a),y,5,C.pink);circle(ev,p(b),y,5,C.pink);
   });
 }
}
function pooled(d,opt={}){
 const R=d.arms.raw,L=d.arms.local;
 const max=5*Math.ceil((Math.max(...R.pooled,...L.pooled,d.obs[2])+1)/5);
 const min=0;
 const p=yaxis(260,661,1000,min,max,'Mean rain across the two footprints (mm)',Array.from({length:max/5+1},(_,j)=>j*5));
 const ys=[374,546];
 for(let i=0;i<2;i++){
   const ar=i?L:R,c=i?C.pink:C.teal;
   text(ev,106,ys[i]+6,i?'Tile shuffle':'Original',{size:29,cl:i?'pink':'teal'});
   strip(ar.pooled,p,ys[i],c);
   if(opt.summary){line(ev,p(ar.low),ys[i]+36,p(ar.high),ys[i]+36,{color:c,w:5});}
 }
 const mean=R.region_avg;
 if(!opt.hideMean){
  line(ev,p(mean),285,p(mean),603,{color:C.yellow,w:3,dash:'9 8'});
  text(ev,p(mean),264,'Shared mean '+fmt(mean,1)+' mm',{size:31,align:'middle',cl:'yellow'});
 }
 if(opt.reveal){
  line(ev,p(d.obs[2]),320,p(d.obs[2]),661,{color:C.ink,w:3});
  text(ev,p(d.obs[2]),627,'MRMS '+fmt(d.obs[2],1)+' mm',{size:27,align:'middle'});
 }
 if(opt.summary||opt.reveal||opt.showSpread){
   const names=opt.reveal?'CRPS (mm)':'Std. deviation (mm)';
   text(ev,1450,268,names,{size:25,align:'end',cl:'muted'});
   for(let i=0;i<2;i++)text(ev,1420,ys[i]+6,fmt(opt.reveal?(i?L:R).pooled_crps:(i?L:R).spread,2),{size:43,weight:600,align:'end',cl:i?'pink':'teal'});
 }
}
function scatter(d,aa,bb,x,y,w,h,o={}){
 const p=(u)=>x+u/o.mx*w, q=(v)=>y+h-v/o.my*h;
 const [sx,sy]=d.thresholds;
 if(o.lim)rect(ev,p(sx),y,x+w-p(sx),q(sy)-y,'#30291a');
 for(let z=0;z<=o.mx;z+=10){line(ev,p(z),y,p(z),y+h);text(ev,p(z),y+h+25,String(z),{size:19,align:'middle',cl:'muted'});}
 for(let z=0;z<=o.my;z+=10){line(ev,x,q(z),x+w,q(z));text(ev,x-12,q(z)+6,String(z),{size:19,align:'end',cl:'muted'});}
 text(ev,x+w/2,y+h+58,'Footprint A (mm)',{size:24,align:'middle',cl:'muted'});
 if(o.yLabel)text(ev,x,y-19,'Footprint B (mm)',{size:24,cl:'muted'});
 if(o.lim){line(ev,p(sx),y,p(sx),y+h,{color:C.yellow,w:2,dash:'8 6'});line(ev,x,q(sy),x+w,q(sy),{color:C.yellow,w:2,dash:'8 6'});}
 aa.forEach((u,j)=>{
  const high=o.lim&&u>sx+1e-10&&bb[j]>sy+1e-10;
  if(o.pink&&!high)rect(ev,p(u)-4.5,q(bb[j])-4.5,9,9,C.pink,'#111',1);
  else circle(ev,p(u),q(bb[j]),high?7.2:5.6,high?C.yellow:C.teal,'#111',1);
 });
 if(o.obs){
  const dx=p(d.obs[0]),dy=q(d.obs[1]);
  s('path',{d:`M${dx} ${dy-12} L${dx+12} ${dy} L${dx} ${dy+12} L${dx-12} ${dy} Z`,fill:C.ink,stroke:'#111','stroke-width':2},ev);
 }
 return {X:p,Y:q};
}
function twoScatter(d,a,b,extreme=false,obs=false,what=''){
 const R=d.arms[a];let L=d.arms[b];
 if(extreme){
   const sa=R.A.toSorted((u,v)=>u-v),sb=R.B.toSorted((u,v)=>u-v);
   L={A:sa,B:sb.toReversed(),both:d.desc}; R._min={A:sa,B:sb,both:d.asc};
 }
 let maxA=10*Math.ceil((Math.max(...R.A,d.obs[0])+1)/10),maxB=10*Math.ceil((Math.max(...R.B,d.obs[1])+1)/10);
 const A=extreme?R._min:R;
 text(ev,321,217,extreme?'Match equal ranks':ARMS[a][0],{size:34,align:'middle',weight:600,cl:'teal'});
 text(ev,1069,217,extreme?'Match opposite ranks':ARMS[b][0],{size:34,align:'middle',weight:600,cl:'pink'});
 scatter(d,A.A,A.B,160,282,566,388,{mx:maxA,my:maxB,lim:true,yLabel:true,obs});
 scatter(d,L.A,L.B,895,282,566,388,{mx:maxA,my:maxB,lim:true,pink:true,obs});
 const l=what==='score'?fmt(A.brier,3):A.both+' of 31';
 const r=what==='score'?fmt(L.brier,3):L.both+' of 31';
 text(ev,716,217,l,{size:34,align:'end',weight:600,cl:'yellow'});
 text(ev,1450,217,r,{size:34,align:'end',weight:600,cl:'yellow'});
}
function rowTable(columns,rows,xs,ys,options={}){
 columns.forEach((t,j)=>text(ev,xs[j],ys[0],t,{size:j?27:29,align:j?'end':'start',cl:'muted'}));
 line(ev,xs[0],ys[0]+25,xs.at(-1),ys[0]+25);
 rows.forEach((r,i)=>{
    r.forEach((t,j)=>text(ev,xs[j],ys[i+1],t,{size:j?38:29,align:j?'end':'start',
      cl:options.color?.[i]?.[j]||'',weight:j?600:400}));
    if(i!==rows.length-1)line(ev,xs[0],ys[i+1]+27,xs.at(-1),ys[i+1]+27);
 });
}
function apparent(id,m){
 ev.style.display='';ev.replaceChildren();form.hidden=true;form.dataset.scene=id;
 const d=D.CA,R=d.arms.raw,L=d.arms.local,q=D.TX,midx=Math.max(0,Math.min(30,m));
 switch(id){
 case 'time':{
   head('One six-hour window');
   const xs=[196,1021,1380];
   line(ev,xs[0],428,xs[2],428,{color:C.line,w:4});
   line(ev,xs[1],428,xs[2],428,{color:C.yellow,w:7});
   [['GEFS issued','4 Feb, 12 UTC'],['+18 hours','5 Feb, 06 UTC'],['+24 hours','5 Feb, 12 UTC']].forEach((a,i)=>{
      circle(ev,xs[i],428,11,i?C.yellow:C.teal);
      text(ev,xs[i],372,a[0],{size:36,align:'middle',weight:600});
      text(ev,xs[i],492,a[1],{size:28,align:'middle',cl:'muted'});
   });
   text(ev,1208,578,'MRMS uses this window',{size:26,align:'middle',cl:'muted'});break;
 }
 case 'member':
   head('One member is one complete map');
   map(ev,d,d.rawMembers[midx],231,179,1138,470,{tick:true});
   key(ev,891,699);break;
 case 'cell':
   head('Keep one tile fixed');
   map(ev,d,d.rawMembers[midx],119,233,710,387,{cell:true,tick:true});
   text(ev,1063,370,fmt(d.rawMembers[midx][d.cell.row][d.cell.col],2)+' mm',{size:64,cl:'yellow',weight:600,align:'middle'});
   text(ev,1063,419,'Rain in the marked tile',{size:30,cl:'muted',align:'middle'});
   break;
 case 'shuffle':
   head('Reassign members separately at each tile');
   text(ev,126,205,'Original',{size:31,cl:'teal',weight:600});
   text(ev,839,205,'Tile shuffle',{size:31,cl:'pink',weight:600});
   map(ev,d,d.rawMembers[midx],120,266,640,355,{cell:true,tick:true});
   map(ev,d,d.localMembers[midx],835,266,640,355,{cell:true,tick:true});
   break;
 case 'lists':case 'sorted': {
   head(id==='lists'?'Two lists at the same tile':'Identical values after sorting');
   const a=d.cell.amounts, b=d.cell.shuffle, n=id==='sorted';
   ybar(d,n?a.toSorted((u,v)=>u-v):a,148,263,592,371,'Original',C.teal,n);
   ybar(d,n?b.toSorted((u,v)=>u-v):b,861,263,592,371,'Tile shuffle',C.pink,n);
   text(ev,800,755,'6-hour precipitation (mm)',{size:26,align:'middle',cl:'muted'});break;
 }
 case 'actual':
   head('Compare the members to the analysis');sampleStrip(d,id);break;
 case 'distance':
   head('First: distance to the analysis');sampleStrip(d,id);
   eq(String.raw`\frac{1}{M}\sum_{m=1}^{M}|x_m-y|`,'top');break;
 case 'dispersion':
   head('Second: distance among members');sampleStrip(d,id);
   eq(String.raw`\frac{1}{2M^2}\sum_{m=1}^{M}\sum_{j=1}^{M}|x_m-x_j|`,'top');break;
 case 'point':
   head('The point score cannot tell them apart');
   eq(String.raw`\operatorname{CRPS}(F_M,y)=\frac{1}{M}\sum_m|x_m-y|-\frac{1}{2M^2}\sum_{m,j}|x_m-x_j|`,'top');
   text(ev,433,527,'Original',{size:36,cl:'teal',align:'middle'});
   text(ev,1167,527,'Tile shuffle',{size:36,cl:'pink',align:'middle'});
   text(ev,433,620,fmt(R.pts,3)+' mm',{size:75,cl:'teal',align:'middle',weight:600});
   text(ev,1167,620,fmt(L.pts,3)+' mm',{size:75,cl:'pink',align:'middle',weight:600});
   text(ev,800,706,'Mean score across 30 eligible tiles',{size:29,cl:'muted',align:'middle'});break;
 case 'common':{
   head('Relabel entire maps and nothing changes');
   const a=[4,3,10];const gi=[...a].reverse();
   const m=a.map((v,i)=>({id:v,old:i,n:gi.indexOf(v)}));
   for(let i=0;i<m.length;i++){
      const o=m[i],x=174+i*443;
      map(ev,d,d.rawMembers[o.id],x,238,354,190,{labels:false});
      map(ev,d,d.rawMembers[gi[i]],x,543,354,190,{labels:false});
      text(ev,x+177,222,'Map '+(o.id+1),{size:26,align:'middle',cl:'teal'});
      text(ev,x+177,527,'Map '+(gi[i]+1),{size:26,align:'middle',cl:'pink'});
      const x2=174+o.n*443;
      line(ev,x+177,444,x2+177,510,{color:i===1?C.teal:C.line,w:2});
   }
   break;
 }
 case 'aggregate':{
   head('Average each member before scoring');
   map(ev,d,d.rawMembers[0],105,271,636,345,{tick:false});
   text(ev,1106,323,'One member, one mean',{size:37,align:'middle',weight:600});
   text(ev,1106,469,fmt(R.pooled[0],2)+' mm',{size:67,align:'middle',cl:'yellow',weight:600});
   text(ev,1106,522,'Area-weighted across A and B',{size:29,align:'middle',cl:'muted'});
   break;
 }
 case 'variance':
   head('The covariance enters after pooling');
   eq(String.raw`\begin{aligned}S&=\sum_i w_iX_i\\[.3em]\mathbb{E}[S]&=\sum_i w_i\mathbb{E}[X_i]\\[.3em]\operatorname{Var}(S)&=\sum_i w_i^2\operatorname{Var}(X_i)+2\sum_{i<j}w_iw_j\operatorname{Cov}(X_i,X_j)\end{aligned}`,'top');
   break;
 case 'spread':head('Same pooled mean, narrower spread');pooled(d,{summary:true});break;
 case 'pooled':head('Reveal the regional mean');pooled(d,{reveal:true});break;
 case 'block':
   head('Now move only the right footprint');
   map(ev,d,d.rawMembers[0],115,241,656,368,{cell:false});
   map(ev,d,d.blockMembers[0],836,241,656,368,{cell:false});
   text(ev,115,206,'Original',{size:32,cl:'teal',weight:600});
   text(ev,836,206,'B-only relabel',{size:32,cl:'pink',weight:600});
   text(ev,809,724,'Each district keeps its 31 original area means.',{size:35,align:'middle'});break;
 case 'paired':case 'both':{
   const nx=10*Math.ceil((Math.max(...R.A,d.obs[0])+1)/10),ny=10*Math.ceil((Math.max(...R.B,d.obs[1])+1)/10);
   head(id==='paired'?'Match the two footprints by member':'Rain above both cutoffs');
   scatter(d,R.A,R.B,195,241,858,430,{mx:nx,my:ny,lim:id==='both',yLabel:true});
   if(id==='both'){
     text(ev,1290,355,R.both+' of 31',{size:59,weight:600,align:'middle',cl:'yellow'});
     text(ev,1290,430,'A > '+fmt(d.thresholds[0],1)+' mm',{size:29,align:'middle',cl:'teal'});
     text(ev,1290,475,'B > '+fmt(d.thresholds[1],1)+' mm',{size:29,align:'middle',cl:'pink'});
   }else{
     text(ev,1280,376,'One dot per member',{size:31,align:'middle'});
     text(ev,1280,424,'(A mean, B mean)',{size:31,align:'middle',cl:'muted'});
   }
   break;
 }
 case 'events':head('Same tile scores, different joint events');twoScatter(d,'raw','local');break;
 case 'extremes':head('The two marginals do not fix the overlap');twoScatter(d,'raw','block',true);break;
 case 'brier':
   head('One event score favors the shuffle');
   rowTable(['','Original','Tile shuffle'],[
      ['Estimated fraction',R.both+' / 31',L.both+' / 31'],
      ['Archived event outcome','0','0'],
      ['Brier score',fmt(R.brier,3),fmt(L.brier,3)]],
      [206,930,1385],[269,375,474,583],{color:[['','teal','pink'],[],['','','yellow']]});
   foot('A did not cross its cutoff. Lower score is better.');break;
 case 'edge':{
   head('Look at differences across adjacent tiles');
   const ed=d.edges[0];
   map(ev,d,d.rawMembers[0],136,214,990,518,{edge:ed});
   const [a,b,c,e]=ed;
   text(ev,1333,387,fmt(d.rawMembers[0][a][b],1)+' mm',{size:38,align:'middle',cl:'teal'});
   text(ev,1333,449,fmt(d.rawMembers[0][c][e],1)+' mm',{size:38,align:'middle',cl:'teal'});
   break;
 }
 case 'variogram':
   head('Predict the size of the contrast');
   eq(String.raw`\begin{aligned}\widehat{v}_{ij}&=\frac1M\sum_m\sqrt{|x_{mi}-x_{mj}|},& v_{ij}&=\sqrt{|y_i-y_j|}\\[.8em]\mathrm{VS}_{1/2}&=\frac{1}{|E|}\sum_{(i,j)\in E}(\widehat{v}_{ij}-v_{ij})^2\end{aligned}`,'top');
   text(ev,801,636,'E is the set of neighboring tile pairs.',{size:33,align:'middle',cl:'muted'});break;
 case 'varioreveal':{
   head('Compare contrasts to the analysis');
   const vals=[R.vp[0],L.vp[0],R.vq[0]],mx=Math.ceil(Math.max(...vals)+.3);
   const x=yaxis(390,544,950,0,mx,'Predicted or analyzed square-root rain contrast (√mm)',Array.from({length:mx+1},(_,i)=>i));
   ['Original','Tile shuffle','MRMS analysis'].forEach((v,j)=>{
      const y=253+j*87;
      text(ev,116,y+10,v,{size:29,cl:[ 'teal','pink','yellow'][j]});
      line(ev,390,y,x(vals[j]),y,{color:[C.teal,C.pink,C.yellow][j],w:7});
      circle(ev,x(vals[j]),y,8,[C.teal,C.pink,C.yellow][j]);
   });
   text(ev,800,723,`47-pair score: original ${fmt(R.variogram,3)} mm, shuffle ${fmt(L.variogram,3)} mm`,{size:34,align:'middle'});break;
 }
 case 'ecc-hold':case 'ecc-result':{
   const reveal=id==='ecc-result', aa=R.A.map(x=>.8*x),bb=R.B.map(x=>1.2*x);
   head(reveal?'Keep the pairing, change the amounts':'Can amounts change without a new pairing?');
   const mx=10*Math.ceil((Math.max(...aa,...R.A)+1)/10),my=10*Math.ceil((Math.max(...bb,...R.B)+1)/10);
   const o={mx,my,yLabel:true}, xx=176, yy=256,ww=540,hh=355;
   const left=scatter(d,R.A,R.B,xx,yy,ww,hh,o);
   const mark=(plot,A,B,j,sub)=>{
     const x=plot.X(A[j]),y=plot.Y(B[j]),c=j?C.pink:C.yellow;
     circle(ev,x,y,10,'none',c,2.6);
     text(ev,x+(j?13:-13),y-12,sub,{size:21,align:j?'start':'end',cl:j?'pink':'yellow'});
   };
   mark(left,R.A,R.B,0,'M1');mark(left,R.A,R.B,2,'M3');
   text(ev,xx+ww/2,200,'Archived members',{size:36,align:'middle',cl:'teal',weight:600});
   if(reveal){
     const right=scatter(d,aa,bb,909,yy,ww,hh,{...o,yLabel:false});
     text(ev,1179,200,'Same members after rescaling',{size:36,align:'middle',cl:'pink',weight:600});
     const both=(x,y)=>x.reduce((a,v,i)=>a+Number(v>d.thresholds[0]&&y[i]>d.thresholds[1]),0);
     foot('Above both original cutoffs: '+both(R.A,R.B)+' / 31 → '+both(aa,bb)+' / 31 after rescaling.');
     mark(right,aa,bb,0,'M1');mark(right,aa,bb,2,'M3');
   } else {
     text(ev,1155,360,'A amounts × 0.8',{size:46,align:'middle',cl:'teal'});
     text(ev,1155,451,'B amounts × 1.2',{size:46,align:'middle',cl:'pink'});
     text(ev,1155,523,'Keep the member IDs',{size:29,align:'middle',cl:'muted'});
     foot('Illustrative scaling, not a fitted weather forecast.');
   }
   break;
 }
 case 'frontier1':
   head('WeatherNext 3 tests multiple pooling scales');
   s('use',{href:'#wn-panel-a'},ev);
   text(ev,801,687,'PARDIG vs. ECMWF ENS at 0.1°, against IMERG',{size:37,align:'middle'});
   text(ev,801,750,'6-hour accumulation; lower relative CRPS is better',{size:30,align:'middle',cl:'muted'});
   break;
 case 'frontier2':
   head('The member fields can still have artifacts');
   s('use',{href:'#wn-panel-b'},ev);
   text(ev,800,785,'The authors cap the color scale at 1 mm to show the artifacts.',{size:29,align:'middle',cl:'muted'});
   break;
 case 'transfermap':
   head('Two new footprints in south Texas');
   map(ev,q,q.rawMembers[0],155,209,1125,460,{tick:true});
   text(ev,155,747,'Forecast only. Six hours ending 20 June, 12 UTC.',{size:30,cl:'muted'});break;
 case 'transfermask':
   head('Before opening the analysis');
   map(ev,q,q.rawMembers[0],103,269,658,343,{tick:true});
   map(ev,q,q.localMembers[0],837,269,658,343,{tick:true});
   text(ev,107,214,'Original',{size:32,cl:'teal',weight:600});
   text(ev,841,214,'Tile shuffle',{size:32,cl:'pink',weight:600});
   foot('One map per member. Same 31 values at each tile.',{size:32});break;
 case 'transferdo':
   head('Which forecast verifies better?');pooled(q,{showSpread:false,hideMean:true});
   text(ev,800,201,'MRMS analysis withheld',{size:31,cl:'muted',align:'middle'});break;
 case 'transferresult':
   head('The pooled ranking reverses');pooled(q,{reveal:true,hideMean:true});break;
 case 'transferevent':
   head('The joint-event estimate still changes');twoScatter(q,'raw','local',false,true);
   s('path',{d:'M790 764 l10 10 l-10 10 l-10 -10 Z',fill:C.ink},ev);
   text(ev,814,782,'MRMS analysis',{size:26,cl:'muted'});
   break;
 case 'compare':
   head('What stays true across both cases?');
   rowTable(['','California','South Texas'],[
     ['Mean point CRPS, both arms',fmt(R.pts,3)+' mm',fmt(q.arms.raw.pts,3)+' mm'],
     ['Regional spread (original → shuffle)',fmt(R.spread,2)+' → '+fmt(L.spread,2),fmt(q.arms.raw.spread,2)+' → '+fmt(q.arms.local.spread,2)],
     ['Pooled CRPS (original → shuffle)',fmt(R.pooled_crps,3)+' → '+fmt(L.pooled_crps,3),fmt(q.arms.raw.pooled_crps,3)+' → '+fmt(q.arms.local.pooled_crps,3)]],
     [110,996,1465],[264,372,492,612],{color:[['','teal','teal'],[],['','red','teal']]});
   foot('Spread and CRPS are in millimeters. These are two cases, not a skill ranking.');break;
 case 'close':
   s('image',{href:'media/tx-mrms.png',x:788,y:195,width:694,height:486,preserveAspectRatio:'none'},ev);
   text(ev,111,338,'Score regional rain',{size:56,weight:600});
   text(ev,111,429,'from complete',{size:56,weight:600});
   text(ev,111,503,'member maps.',{size:56,weight:600});
   break;
 case 'credits':ref.hidden=false;break;
 }
}
let cur=0, member=0, anim=null, frozen=false,nextFrame=0, pausedAt=0,q=0;
const hashIndex=()=>{const h=location.hash.slice(1);return /^\d+$/.test(h)?Math.max(0,Math.min(B.length-1,Number(h)-1)):0;};
const navigation=ProjectionControls.mount({count:B.length,goTo:i=>show(i,{direct:true}),replayAtEnd:true});
document.querySelector('.projection-seek input').setAttribute('data-guilloche','off');
const navNext=document.querySelector('.projection-arrow[aria-label="Next slide"]'),navPrev=document.querySelector('.projection-arrow[aria-label="Previous slide"]');
for (const [el,di] of [[navNext,1],[navPrev,-1]]){
 el.addEventListener('click',e=>{e.stopImmediatePropagation();show(cur+di);},true);
}
const sources=TalkSources.collect(B);
TalkSources.render($('#bibliography'),sources,{columns:2});
function science(id){
 if(!['cell','shuffle'].includes(id)){ctrl.hidden=true; ctrl.replaceChildren();return;}
 let el=ctrl.querySelector('input');
 if(!el){
   ctrl.innerHTML='<label for="member-slider">Member</label><input id="member-slider" type="range" min="0" max="30" step="1" value="0"><output for="member-slider"></output>';
   el=ctrl.querySelector('#member-slider');
   el.addEventListener('input',()=>{
      member=+el.value;const active=B[cur].id;updateSlider(el);
      if(['cell','shuffle'].includes(active))apparent(active,member);
   });
 }
 ctrl.hidden=false;
 el.value=member;updateSlider(el);
}
function updateSlider(el){
 ctrl.querySelector('output').textContent=(member+1)+' of 31';
 el.setAttribute('aria-valuetext','Member '+(member+1)+' of 31');
}
function stop(){cancelAnimationFrame(nextFrame);nextFrame=0;}
function finalLayer(i){
  const id=B[i].id;
  ref.hidden=id!=='credits';form.hidden=true;
  iso.style.display=i<3?'':'none';ev.style.display=i<3?'none':'';
  if(i<3)renderOpening(i,i);
  else apparent(id,member);
  science(id);
}
function frame(now){
 if(!anim||frozen)return;
 const t=Math.max(0,Math.min(1,(now-anim.start)/anim.duration));
 const sm=t*t*(3-2*t);
 if(anim.fromOpen){
   q=anim.f+(anim.t-anim.f)*sm;
   renderOpening(q,cur);
 }else{
   // Leave the outgoing text before the replacement enters its space.
   if(t<.38){ev.style.opacity=(1-t/.38).toString();form.style.opacity=ev.style.opacity;}
   else if(t<.5){ev.style.opacity='0';form.style.opacity='0';}
   else {
      if(!anim.changed){finalLayer(cur);anim.changed=true;}
      ev.style.opacity=Math.min(1,(t-.5)*2).toString();form.style.opacity=ev.style.opacity;
   }
 }
 if(t<1){nextFrame=requestAnimationFrame(frame);}
 else {ev.style.opacity='1';form.style.opacity='1';finalLayer(cur);anim=null;}
}
function show(ix,o={}){
 const i=(ix>=B.length)?0:Math.max(0,Math.min(B.length-1,Math.round(ix)));
 const prev=cur,fromOpen=prev<3&&i<3;
 if(i===cur && !o.replay && !o.init && !o.direct) return;
 stop();frozen=false;
 if(anim&&!anim.fromOpen){finalLayer(prev);ev.style.opacity='1';form.style.opacity='1';}
 cur=i;root.dataset.pos=i+1;
 navigation.update(i);
 const addr='#'+String(i+1).padStart(2,'0');
 if(location.hash!==addr) history.replaceState(null,'',addr);
 $('#announce').textContent=B[i].title;
 const on=(!reduce.matches&&!o.direct&&!o.init&&(fromOpen||(prev>=3&&i>=3&&B[prev].id!=='credits'&&B[i].id!=='credits')));
 if(!on){ev.style.opacity='1';form.style.opacity='1';q=i;anim=null;finalLayer(i);}
 else{
   ctrl.hidden=true;ref.hidden=true;
   anim={start:performance.now(),duration:fromOpen? (i===2&&prev===1?440:880):340,fromOpen,
         f:fromOpen?q:prev,t:i,changed:false};
   nextFrame=requestAnimationFrame(frame);
 }
 window.dispatchEvent(new CustomEvent('weather-position',{detail:{index:i}}));
}
function pause(){
 if(!anim)return;
 if(frozen){anim.start+=performance.now()-pausedAt;frozen=false;nextFrame=requestAnimationFrame(frame);}
 else {frozen=true;pausedAt=performance.now();stop();}
}
function replay(){
 if(cur===1||cur===2){q=cur-1;renderOpening(q,cur);show(cur,{replay:true});}
 else{show(cur,{replay:true,direct:true});}
}
addEventListener('hashchange',()=>show(hashIndex(),{direct:true}));
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||['INPUT','BUTTON','SELECT','TEXTAREA','A'].includes(e.target.tagName))return;
 const keys={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1,' ':1};
 if(Object.hasOwn(keys,e.key)){e.preventDefault();show(cur+keys[e.key]);}
 if(e.key==='Home'||e.key==='End'){e.preventDefault();show(e.key==='Home'?0:B.length-1,{direct:true});}
 if(e.key.toLowerCase()==='r'){e.preventDefault();replay();}
 if(e.key.toLowerCase()==='p'){e.preventDefault();pause();}
});
window.WEATHER_TALK={get pos(){return cur+1;},get isPaused(){return frozen;},get moving(){return !!anim;},show:(i,opt={direct:true})=>show(i,opt),replay,pause,slides:B};
show(hashIndex(),{direct:true,init:true});
})();
