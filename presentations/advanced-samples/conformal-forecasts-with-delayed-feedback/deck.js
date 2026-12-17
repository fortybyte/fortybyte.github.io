(()=>{'use strict';
const D=window.NOAAReplay, SF=D.stations['9414290'], LJ=D.stations['9410230'], H=SF.start-SF.span[0];
const $=x=>document.querySelector(x),svg=$('#g'),carry=$('#carry'),mathbox=$('#math'),control=$('#control'), slider=$('#slider'),bib=$('#bibliography');
const order=[0,1,2,3,4,5,6,7,8,33,9,10,11,12,13,14,15,16,17,18,34,35,19,20,21,22,23,24,25,26,27,28,36,29,30,37,31,32];
const N=order.length, END=N-1, C={teal:'#93e7d8',past:'#607d87',pink:'#eea8c6',gold:'#ffd54a',mut:'#bbcbcb',red:'#f18b8d',ink:'#f4eee1',grid:'#34505b',soft:'#253b49',ghost:'#162e3b'};
const clip=(x,l=0,r=1)=>Math.min(r,Math.max(l,x)), mix=(a,b,t)=>a+(b-a)*t, ease=t=>{t=clip(t);return t*t*(3-2*t)};
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const R=(x,y,w,h,fill=C.ghost,stroke='none',sw=1,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const L=(x,y,a,b,c=C.grid,w=1,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>';
const B=(x,y,r,fill=C.teal,stroke='none',sw=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const T=(x,y,s,n=27,c=C.ink,anchor='start',wide=400)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+c+'" text-anchor="'+anchor+'" font-weight="'+wide+'">'+safe(s)+'</text>';
const P=(d,c,w=2,fill='none',extra='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linejoin="round" stroke-linecap="round" '+extra+'/>';
const G=(a,content)=>'<g '+a+'>'+content+'</g>';
const link=(x,y,w)=>P('M'+x+' '+y+'l'+w+' 0m-10 -7l10 7-10 7',C.gold,3);
const key=(x,y,col,label,size=25)=>L(x,y-9,x+32,y-9,col,4)+T(x+44,y,label,size,C.mut);
const date=(data,h)=>new Date(Date.UTC(2025,0,1,data.start+h)).toISOString();
const pNumber=x=>String(x).replace(/^-/,'−');
const rows=SF.window;
const X=h=>H+h;
const path=(pts)=>pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
const refs=window.NOAARefs.map(([url,label])=>[label,url]);
const citationsByScene=[[0,1],[0,1],[0,1],[0,1],[0,1,2],[0,1,2],[2],[2],[2],[2],[0,1,2],[0,1,2],[2],[0,1,2],[0,1,2],[0,1,2],[0,1,2],[0,1,2],[0,1,2],[0,1,2],[0,1,2],[2],[2],[0,1,2],[2],[0,1,2],[0,1,2],[0,1,2],[2,3],[0,2,3],[2,4,5,6],[0,1,2,3],[0,1,2,3,4,5,6]];
const extraSources={
 33:[0,1,7],
 34:[0,1,2],
 35:[0,1,2],
 36:[0,3,7],
 37:[7,8]
};
window.ForecastCitations=order.map(j=>({sources:(citationsByScene[j]??extraSources[j]).map(i=>refs[i])}));
const bibliography=TalkSources.collect(window.ForecastCitations);
const h1=document.createElement('h1');h1.textContent='References and credits';bib.append(h1);const list=document.createElement('div');TalkSources.render(list,bibliography,{columns:1});bib.append(list);
const credit=document.createElement('p');credit.textContent='Original plots of NOAA CO-OPS observations and tide predictions. Feedback delays are replayed.';bib.append(credit);
const FORM={
6:[473,String.raw`j_t=\left\lceil(n+1)(1-\alpha_t)\right\rceil`,String.raw`C_t=[\hat y_t-r_{(j_t)},\ \hat y_t+r_{(j_t)}]`],
7:[390,String.raw`e_t=\mathbf 1\{y_t\notin C_t\}`,String.raw`\alpha_{t+1}=\alpha_t+\gamma(0.10-e_t)`],
8:[477,String.raw`b_t=500\alpha_t\qquad\Delta b=1-10e`],
21:[149,String.raw`b_{t+1}-b_t=1-10e_t`,String.raw`b_T-b_0=\sum_{t=0}^{T-1}(1-10e_t)=T-10M`,String.raw`\frac{M}{T}=0.10+\frac{b_0-b_T}{10T}`],
22:[420,String.raw`N=\max(0,T-d+1)\qquad H=T-N`,String.raw`b_T=50+N-10M_{\rm arrived}`],
23:[465,String.raw`M=\underbrace{(50+8737-97)/10}_{869\ \mathrm{arrived}}+\underbrace{2}_{\mathrm{still\ pending}}`],
24:[459,String.raw`-9d\le b_t\le500+d`,String.raw`\left|\frac{M}{T}-0.10\right|\le\frac{|50-b_T|/10+0.9H}{T}`]
};
const settings={5:{label:'Tolerated miss rate',min:1,max:40,start:10,format:x=>x+'%'},14:{label:'Hours after Dec 24, 00:00 UTC',min:0,max:110,start:4,format:x=>x+' h'},26:{label:'Available feedback lag',min:0,max:D.lags.length-1,start:5,format:x=>D.lags[x]+' h'},27:{label:'Available feedback lag',min:0,max:D.lags.length-1,start:5,format:x=>D.lags[x]+' h'}};
let mode=-1, heldValue={5:10,14:4,26:5,27:5};const view=()=>+slider.value;
function updateSlider(s){
 if(mode===s)return; mode=s;
 if(!settings[s]){control.hidden=true;return;}
 const q=settings[s];control.hidden=false; slider.min=q.min;slider.max=q.max;slider.step=1;slider.value=heldValue[s];
 $('#clabel').textContent=q.label;$('#reading').value=q.format(view());slider.setAttribute('aria-valuetext',q.format(view()));
}
function showMath(s,opacity=1){
 if(!FORM[s]){mathbox.hidden=true;mathbox.removeAttribute('data-scene');return;}
 const [top,...l]=FORM[s];mathbox.hidden=false; mathbox.style.opacity=opacity;mathbox.style.top=top+'px';
 if(mathbox.getAttribute('data-scene')===String(s))return;
 mathbox.setAttribute('data-scene',s);mathbox.replaceChildren(...l.map(tex=>{let d=document.createElement('div');katex.render(tex,d,{displayMode:true,throwOnError:true,output:'htmlAndMathml'});return d;}));
}
const kv=(x,y,n,label,col=C.teal,e=88)=>T(x,y,n,e,col,'middle',600)+T(x,y+46,label,26,C.mut,'middle');
const question=(str,y=115,size=52)=>T(640,y,str,size,C.ink,'middle',600);
const titleBody=(str)=>T(100,101,str,52,C.ink,'start',600);
function grid(){
 let out='';for(let y=76;y<720;y+=38)out+=L(0,y,1280,y,'#25404d',.65);
 for(let x=37;x<1280;x+=56)out+=L(x,0,x,720,'#203844',.65);
 return out;
}
function turnWater(rect,tone){
  const [x0,y0,w,h]=rect, lo=-1300,hi=2350, a=H-18,z=H+41;
  const sx=i=>x0+(i-a)*w/(z-a),sy=j=>y0+h*(hi-j)/(hi-lo);
  let out='';
  if(tone>0){
   const vals=Array.from({length:z-a+1},(_,i)=>[sx(i+a),sy(rows[a+i][0])]);
   out+=P(path(vals)+'L'+(x0+w)+' '+(y0+h)+' L'+x0+' '+(y0+h)+'Z','none',0,'url(#water)');
   for(let j=1;j<=5;j++){
     const ps=Array.from({length:z-a+1},(_,i)=>[sx(i+a),sy(rows[a+i][0]-(j*160)+Math.sin(i*.38+j)*35)]);
     out+=P(path(ps),'#346779',1.25,'none','opacity="'+(0.72-j*.07)*tone+'"');
   }
  }
  out+=P(path(Array.from({length:z-a+1},(_,i)=>[sx(i+a),sy(rows[a+i][0])])),C.teal,3.1);
  out+=P(path(Array.from({length:z-a+1},(_,i)=>[sx(i+a),sy(rows[a+i][1])])),C.pink,2.1,'none','opacity="'+(.35+.65*(1-tone))+'"');
  return {out,sx,sy,x0,y0,w,h};
}
const waterGeom={0:[675,115,554,476],1:[100,166,1080,390],2:[100,166,1080,390],3:[100,166,1080,390],4:[100,166,1080,390],31:[105,205,1066,396]};
const datesFor=(t)=>[t===-12?'Dec 23, noon':t===0?'Dec 24, 00 h':t===12?'Dec 24, noon':t===24?'Dec 25, 00 h':'Dec 25, noon'][0];
function observed(i,rect){
 const base=turnWater(rect,i===0||i===31?1:.09), {sx,sy,x0,y0,w,h}=base;
 if(i===0)return [G('opacity=".67"',grid())+base.out,T(91,276,'Conformal Forecasts',55,C.ink,'start',600)+T(91,340,'with Delayed Feedback',52,C.ink,'start',600)];
 if(i===31)return [base.out,question('Both curves stayed the same.',138,51)];
 let s=G('opacity=".7"',R(x0,y0,w,h,'none',C.grid));
 for(const v of [-1000,0,1000,2000])s+=L(x0,sy(v),x0+w,sy(v),C.grid)+T(x0-14,sy(v)+8,v/1000,24,C.mut,'end');
 for(const t of [-12,0,12,24,36])s+=L(sx(X(t)),y0,sx(X(t)),y0+h,C.grid)+T(sx(X(t)),y0+h+44,datesFor(t),23,C.mut,'middle');
 s+=T(x0,y0-29,'Height (m)',26,C.mut);
 if(i>=2)s+=key(804,123,C.teal,'Observation')+key(1028,123,C.pink,'Tide prediction');
 if(i>=3){
   const [actual,fcst]=rows[X(4)];let x=sx(X(4)),a=sy(actual),b=sy(fcst);
   s+=L(x,y0,x,y0+h,C.gold,1.3,'5 7')+L(x,a,x,b,C.gold,5)+B(x,a,6,C.teal)+B(x,b,5,C.pink);
   s+=T(655,633,i===3?'+380 mm residual':'337 mm radius',34,C.gold,'middle',600);
   if(i===4){s+=L(x-14,sy(fcst+337),x+14,sy(fcst+337),C.pink,4)+L(x-14,sy(fcst-337),x+14,sy(fcst-337),C.pink,4)+T(875,633,'Miss',34,C.red,'middle',600);}
 }
 return [base.out,s];
}
function rankScene(i){
 if(i===6)return titleBody('When the table runs out')+L(166,291,1090,291,C.grid,3)+P('M 1060 284l30 7-30 7',C.mut,2)+L(959,271,959,310,C.teal,3)+T(959,246,'Last stored error',26,C.teal,'middle')+L(1090,265,1090,310,C.pink,3)+T(1090,352,'Whole real line',30,C.pink,'middle')+T(168,352,'Smaller residuals',26,C.mut);
 const a=heldValue[5],r=SF.exact[a-1],x=q=>158+(q-1)*9.22,y=r=>500-r*.70,z=x(100-a);
 let out=titleBody('Rank the past errors')+L(157,500,1070,500,C.grid,2)+L(157,500,157,156,C.grid,2);
 for(const k of [0,100,200,300,400])out+=L(157,y(k),1070,y(k),C.grid)+T(142,y(k)+8,k,22,C.mut,'end');
 for(const q of [1,25,50,75,100])out+=T(x(q),538,q+'%',22,C.mut,'middle');
 out+=P(path(SF.cal.map((m,i)=>[x(i+1),y(m)])),C.teal,3.1)+L(z,500,z,y(r),C.gold,2,'4 5')+B(z,y(r),7,C.gold)+T(z-18,y(r)-19,r+' mm',29,C.gold,'end',600);
 return out+T(157,137,'Absolute error (mm)',27,C.mut)+T(1070,538,'',22,C.mut);
}
function tickScene(i){
 if(i===7)return question('Which outcome makes the band wider?',131,51)+kv(395,258,'+0.002','Cover',C.teal,64)+kv(895,258,'−0.018','Miss',C.pink,64);
 const x=j=>180+j*96;let s=titleBody('One tick for a cover')+L(107,283,1137,283,C.grid,2);
 for(let j=0;j<10;j++){let m=j===5;s+=R(x(j)-25,252,50,62,m?C.pink:C.teal,'none',1,5)+T(x(j),293,m?'−9':'+1',24,'#152128','middle',600);}
 return s+T(640,388,'Ten outcomes. Zero net ticks.',38,C.ink,'middle');
}
function queueScene(i){
 const reveal=i===11;
 let s=question(i===9?'What can arrive at the next hour?':'Which two labels are due at 04:00?',110,48);
 const box=(x,y,txt,hot=false,mark=false)=>R(x,y,136,56,hot?C.ghost:'url(#queued)',mark?C.gold:C.grid,2.4,4)+T(x+68,y+36,txt,25,mark?C.gold:C.mut,'middle',mark?600:400);
 s+=L(920,169,920,534,C.gold,2)+T(920,580,'Forecast issued',25,C.gold,'middle');
 s+=T(100,256,'1 h lag',36,C.teal,'start',600)+box(455,217,'01:00')+box(605,217,'02:00')+box(755,217,'03:00',reveal||i===9,reveal||i===9)+box(950,217,'04:00');
 if(i>=10)s+=T(100,434,'24 h lag',36,C.pink,'start',600)+box(442,394,'Dec 23, 04',reveal,reveal)+box(624,394,'Dec 23, 05')+box(765,394,'Dec 23, 06');
 if(reveal)s+=T(823,318,'Miss',29,C.red,'middle',600)+T(510,489,'Miss',29,C.red,'middle',600)+P('M510 449v72h359',C.pink,2.4,'none','stroke-dasharray="5 7"')+link(868,521,43);
 if(i===9)s+=link(889,245,22);
 return s;
}
function dialScene(i,f=i===13?1:0){
 let over=i===13,transit=f>0&&f<1;
 let s=question(over?'Dec 24, 04:00 UTC':'Both received a miss.',108,50);
 if(over)s+=T(640,164,'Observed error +380 mm',33,C.gold,'middle');
 else s+=T(640,171,'Subtract 9 ticks',36,C.gold,'middle');
 if(!over&&!transit)s+=T(640,220,'Before applying the update',26,C.mut,'middle');
 function dial(x,v,c) {
  const p=l=>x+l*9.7;
  let out=L(p(-13),365,p(27),365,C.grid,4)+R(p(-13),341,126.1,48,'url(#hatch)')+L(x,335,x,395,C.mut,2)+T(x,426,'0',24,C.mut,'middle');
  out+=B(p(v),365,12,c);if(!transit)out+=T(p(v),319,pNumber(v)+(Math.abs(v)===1?' tick':' ticks'),33,c,'middle',600);
  return out;
 }
 s+=T(369,263,'1 h lag',37,C.teal,'middle')+T(929,263,'24 h lag',37,C.pink,'middle')+dial(349,mix(21,12,f),C.teal)+dial(909,mix(8,-1,f),C.pink);
 if(!over&&!transit)s+=R(497,488,45,23,'url(#hatch)',C.grid,1)+T(557,509,'Whole-line region',26,C.mut);
 if(over&&!transit)s+=T(369,521,'337 mm radius',36,C.teal,'middle')+T(929,521,'Whole real line',36,C.pink,'middle')+T(369,574,'Miss',28,C.red,'middle')+T(929,574,'Covers',28,C.mut,'middle');
 return s;
}
function qc(i){
 const x=k=>130+k*8.9,y=v=>329-v*1.85,dial=heldValue[14],h=i===15?96:dial;
 let s=titleBody(i===15?'The 24 h band becomes finite':'Follow the delayed returns');
 for(const v of [-60,-30,0,30])s+=L(130,y(v),1110,y(v),v?C.grid:C.mut,v?1:2)+T(115,y(v)+7,pNumber(v),22,C.mut,'end');
 for(let n=0;n<=108;n+=24)s+=L(x(n),195,x(n),477,C.grid)+T(x(n),511,n+' h',22,C.mut,'middle');
 const a=SF.states[1],b=SF.states[24];
 for(let j=0;j<=109;j++){
   if(a[X(j)][1]===null)s+=R(x(j),455,8.9,10,C.teal);
   if(b[X(j)][1]===null)s+=R(x(j),472,8.9,10,'url(#hatch)',C.pink,.55);
 }
 s+=P(path(Array.from({length:111},(_,j)=>[x(j),y(a[X(j)][0])])),C.teal,3);
 s+=P(path(Array.from({length:111},(_,j)=>[x(j),y(b[X(j)][0])])),C.pink,3);
 s+=L(x(h),182,x(h),485,C.gold,1.5,'5 6')+B(x(h),y(a[X(h)][0]),6,C.teal)+B(x(h),y(b[X(h)][0]),6,C.pink);
 const [q,rad]=b[X(h)];
 return s+T(130,163,'Controller ticks',24,C.mut)+key(730,149,C.teal,'1 h lag')+key(928,149,C.pink,'24 h lag')+
 T(1108,550,(rad===null?'Whole real line':rad+' mm radius')+(i===15?' at hour 96':''),27,C.pink,'end',600);
}
const columns=[408,840];
function yearMetric(i){
 const m1=SF.year[1],m2=SF.year[24],h=['Yearly misses','Yearly misses','Whole-line outputs','Width with finite bounds'][i-16];
 const v=i<=17?[m1[1],m2[1]]:i===18?[m1[2],m2[2]]:[m1[3],m2[3]],max=i<=17?8760:i===18?700:400;
 const desc=i<=17?'of 8,760 forecasts':i===18?'hours':'median finite width (mm)';
 let s=question(h,120,59);
 [C.teal,C.pink].forEach((c,j)=>{
   const x=columns[j]; s+=T(x,230,j?'24 h lag':'1 h lag',32,c,'middle',600);
   if(i===16){s+=B(x,375,65,'none',c,3)+T(x,405,'?',76,C.mut,'middle',600);return;}
   s+=kv(x,398,v[j],desc,c,96);
   s+=R(x-144,478,288,9,C.soft)+R(x-144,478,288*v[j]/max,9,c)+T(x-144,528,'0',22,C.mut)+T(x+144,528,max,22,C.mut,'end');
 });
 return s;
}
function ledger(data,blind=false,site=false,week=false){
 const s1=week?data.week[1]:data.year[1], s2=week?data.week[24]:data.year[24];
 let s=titleBody(blind?'What changes at a second gauge?':site?'La Jolla, 2025':week?'San Francisco, Dec 24 to 30 UTC':'San Francisco, 2025');
 const titles=week?['Misses in 168 hours','Whole-line hours','Median finite width (mm)']:['Misses in 8,760 hours','Whole-line hours','Median finite width (mm)'];
 s+=T(763,211,'1 h lag',33,C.teal,'end',600)+T(1100,211,'24 h lag',33,C.pink,'end',600);
 const rows=[1,2,3];rows.forEach((r,i)=>{
   const y=300+i*102;
   s+=L(100,y+31,1100,y+31,C.grid)+T(100,y,titles[i],32,C.mut)+T(763,y,blind?'?':s1[r],46,blind?C.mut:C.teal,'end',600)+T(1100,y,blind?'?':s2[r],46,blind?C.mut:C.pink,'end',600);
 });return s;
}
function accounting(i){
 let s='';
 if(i===21){
   return titleBody('Add the one-hour updates');
 }
 if(i===24){
   s+=question('Delayed outcomes bound the overshoot',112,53);
   const x=188,y=287;
   s+=R(x,y,902,96,C.soft)+R(x,y,227,96,'url(#hatch)')+R(x+693,y,209,96,'url(#queued)')+L(x+227,y-22,x+227,y+111,C.mut,2)+L(x+693,y-22,x+693,y+111,C.mut,2);
   s+=T(x+227,y-39,'0',31,C.mut,'middle')+T(x+693,y-39,'500',31,C.mut,'middle');
   s+=T(x+114,y+58,'Late misses',29,C.pink,'middle')+T(x+797,y+58,'Late covers',29,C.teal,'middle');
   s+=T(x,422,'0 or less: whole line',25,C.pink)+T(x+902,422,'500 or more: empty set',25,C.teal,'end');
   return s;
 }
 const numeric=i===23;
 s+=titleBody(numeric?'Reconstruct the year-end count':'Which outcomes have arrived?');
 const x=147,z=1128,y=258,k=934;
 s+=L(x,y-8,z,y-8,C.grid,2)+R(x,y,k-x,51,C.teal)+R(k,y,z-k,51,'url(#queued)',C.pink,2);
 s+=T((x+k)/2,y+33,numeric?'8,737 received':'First N outcomes received',31,'#152633','middle',600);
 s+=T((k+z)/2,y+33,numeric?'23 pending':'H pending',27,C.pink,'middle',600);
 s+=T(x,y+94,numeric?'Jan 1':'t = 0',24,C.mut)+T(z,y+94,numeric?'8,760 hours':'T issued forecasts',24,C.mut,'end');
 if(numeric)s+=T(147,420,'97 controller ticks at clock T',31,C.gold)+T(1128,395,'Tail enlarged',22,C.mut,'end');
 else s+=T(1128,397,'Final clock T',30,C.gold,'end')+T(147,397,'Pending outcomes are not yet available.',25,C.mut);
 return s;
}
function lagSummary(i){
 const lag=D.lags[heldValue[i]],week=i===27;const m=week?SF.week[lag]:SF.year[lag];
 const vals=[m[1],m[2]],labels=['Misses','Whole-line outputs'],cols=[C.teal,C.pink],maxima=week?[65,168]:[950,1750],base=620;
 let s=question(week?'Same 168 hours, different feedback':'Change only the feedback lag',106,50);
 s+=T(115,170,week?'Dec 24 to 30 UTC':'San Francisco, 2025',28,C.mut);
 const obs=vals.map((val,j)=>{
  const y=266+j*147,max=maxima[j];
  return T(124,y,val,56,cols[j],'start',600)+T(265,y,labels[j],33,C.mut)+R(base,y-28,470,39,C.soft)+R(base,y-28,470*val/max,39,cols[j])+T(base,y+39,'0',22,C.mut)+T(base+470,y+39,max,22,C.mut,'end');
 }).join('');
 return s+obs;
}
function research(){
 const x=104;let s=titleBody('What should the guarantee track?');
 const details=[['Local scoring','Adaptive step sizes','JMLR 2024'],['Conditional coverage','History-dependent quantiles','ICML 2025'],['Anticipating shifts','Switching-state forecasts','NeurIPS 2025']];
 for(let j=0;j<3;j++){
  let y=227+138*j;s+=L(x,y+44,1174,y+44,C.grid)+T(x,y,details[j][0],37,C.ink,'start',600)+T(527,y,details[j][1],31,C.mut)+T(1173,y,details[j][2],28,C.teal,'end');
 }
 return s;
}
function elapsed(){
 let s=titleBody('The tide prediction does not move.');
 const x=446,y=269, w=657;
 s+=T(115,175,'Same issued times. Only feedback arrives later.',31,C.mut);
 for(const [j,[name,c,off]] of [['1 h delay',C.teal,30],['24 h delay',C.pink,584]].entries()){
   const q=y+142*j;
   s+=T(112,q+11,name,37,c)+L(x,q,x+w,q,C.grid,5)+B(x,q,10,C.gold)+B(x+off,q,12,c);
   s+=T(x,q-41,'Prediction',25,C.gold,j===0?'end':'middle');
   s+=T(x+off+(off>80?-22:22),q+47,'Outcome enters interval calibration',27,c,off>80?'end':'start');
 }
 return s+T(113,620,'In this replay, these are reporting delays, not prediction horizons.',29,C.ink);
}
const finiteFrac=row=>row[1]/(row[0]-row[2]-row[4]);
function finiteLedger(i){
 const reveal=i===35, rows=[SF.year[1],SF.year[24]];
 let s=titleBody(reveal?'Same misses. Different finite-band rates.':'Which misses matter if you need bounds?')+
  T(116,163,'San Francisco, 2025',28,C.mut)+R(752,137,30,19,C.teal)+
  T(797,157,'Finite',23,C.mut)+R(941,137,30,19,'url(#hatch)',C.pink)+T(986,157,'Whole line',23,C.mut);
 for(const [j,row] of rows.entries()){
  const y=280+164*j,x=324,w=780, col=j?C.pink:C.teal, b=w*row[2]/row[0], f=row[0]-row[2]-row[4];
  s+=T(115,y+19,j?'24 h lag':'1 h lag',33,col)+R(x,y-12,w,49,C.soft)+
    R(x,y-12,w-b,49,col)+R(x+w-b,y-12,b,49,'url(#hatch)',col,1);
  if(reveal)s+=T(x,y+82,row[1]+' misses in '+f.toLocaleString()+' finite bands',28,C.mut)+
     T(x+w,y+82,(100*finiteFrac(row)).toFixed(2)+'%',41,col,'end',600);
  else s+=T(x,y+82,row[2]+' whole-line outputs; '+row[1]+' total misses',27,C.mut);
 }
 return s+T(641,660,reveal?'Replay diagnostic, not a conditional coverage guarantee.':'A whole-line output never misses, but provides no finite bounds.',29,C.ink,'middle');
}
function heldSite(){
 const r1=LJ.year[1],r2=LJ.year[24];
 let s=titleBody('A fresh gauge: is the gap specific to one site?')+
   T(107,164,'La Jolla, same hours and same delayed controller.',29,C.mut);
 const a=354,b=893;
 s+=T(a,265,'1 h feedback',40,C.teal,'middle',600)+T(b,265,'24 h feedback',40,C.pink,'middle',600);
 s+=T(a,398,r1[0].toLocaleString()+' issued',45,C.ink,'middle',600)+T(b,398,r2[0].toLocaleString()+' issued',45,C.ink,'middle',600);
 s+=T(a,495,r1[1]+' overall misses',34,C.teal,'middle')+T(b,495,r2[1]+' overall misses',34,C.pink,'middle');
 return s+T(640,638,'Do equal overall miss counts tell us which policy gives more finite bands?',29,C.ink,'middle');
}
function delayMemory(){
 return titleBody('Useful memory has to outlast the delay')+
  T(116,259,'One delayed outcome can still help if its error pattern persists.',32,C.teal)+
  T(116,394,'At a shift, many arriving labels can describe the old conditions.',32,C.pink)+
  T(116,548,'Check dependence and report finite availability separately.',32,C.ink);
}
function body(i){
 if(i===33)return elapsed();
 if(i===34||i===35)return finiteLedger(i);
 if(i===36)return heldSite();
 if(i===37)return delayMemory();
 if(i>=5&&i<=6)return rankScene(i);
 if(i>=7&&i<=8)return tickScene(i);
 if(i>=9&&i<=11)return queueScene(i);
 if(i>=12&&i<=13)return dialScene(i);
 if(i>=14&&i<=15)return qc(i);
 if(i>=16&&i<=19)return yearMetric(i);
 if(i===20)return ledger(SF);
 if(i>=21&&i<=24)return accounting(i);
 if(i===25)return ledger(SF,false,false,true);
 if(i>=26&&i<=27)return lagSummary(i);
 if(i===28)return ledger(LJ,true);
 if(i===29)return ledger(LJ,false,true);
 if(i===30)return research();
 return '';
}
const state={pos:0,target:0,active:false,paused:false,from:0,t0:0,total:0};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let raf=0, nav;
function size(){
 const deck=$('#deck'),r=deck.getBoundingClientRect();
 $('#stage').style.setProperty('--deck-scale',Math.min(r.width/1280,r.height/720));
}
window.addEventListener('resize',size);size();
const drawEnd=(i)=>{
  if(waterGeom[i]){
   const w=observed(i,waterGeom[i]);carry.innerHTML=w[0];svg.innerHTML=w[1];
  }else{carry.replaceChildren();svg.innerHTML=body(i);}
  showMath(i); updateSlider(i);bib.hidden=i!==32;
};
function draw(v){
 const ix=Math.floor(v),iy=Math.ceil(v),p=v-ix,a=order[ix],b=order[iy];if(a===b){drawEnd(a);return;}
 bib.hidden=true;
 let i=p<.5?a:b,c=p<.5?1-ease(p/.47):ease((p-.53)/.47);
 updateSlider(-1);showMath(i,c);
 if(waterGeom[a]&&waterGeom[b]){
   const e=a===0?ease((p-.17)/.83):ease(p),ge=waterGeom[a].map((old,k)=>mix(old,waterGeom[b][k],e)),
    tone=mix(a===0||a===31?1:.09,b===0||b===31?1:.09,e);
   const real=turnWater(ge,tone);carry.innerHTML=real.out;
   svg.innerHTML=G('opacity="'+(a===0&&i===0?1-ease(p/.30):c)+'"',observed(i,ge)[1]);return;
 }
 if(a===12&&b===13){carry.replaceChildren();svg.innerHTML=dialScene(12,ease(p));return;}
 if(a===14&&b===15){
   // Stage the same geometry independently of the outcome, then change the readout.
   let shell=P('M130 329H1110',C.grid,2);
   carry.innerHTML=shell;svg.innerHTML=G('opacity="'+c+'"',body(i));return;
 }
 if(a===16&&b===17){
   // The locked pair remains in place as the readouts arrive.
   carry.innerHTML=question('Yearly misses',120,59);
   svg.innerHTML=G('opacity="'+c+'"',yearMetric(i).replace(/<text[^>]+>Yearly misses<\/text>/,''));
   return;
 }
 if(a===28&&b===29){
   carry.innerHTML=[328,430,532].map(y=>L(100,y,1100,y,C.grid)).join('');
   svg.innerHTML=G('opacity="'+c+'"',ledger(LJ,i===28,i===29));return;
 }
 if(waterGeom[i]){const w=observed(i,waterGeom[i]);carry.innerHTML=G('opacity="'+c+'"',w[0]);svg.innerHTML=G('opacity="'+c+'"',w[1]);}
 else{carry.replaceChildren();svg.innerHTML=G('opacity="'+c+'"',body(i));}
}
function report(){window.dispatchEvent(new CustomEvent('forecast-stop',{detail:state.target}));}
function frame(now){
 if(!state.active)return;
 const t=clip((now-state.t0)/state.total), p=ease(t);
 state.pos=t===1?state.target:mix(state.from,state.target,p);draw(state.pos);
 if(t===1){state.active=false;state.paused=false;return;}
 raf=requestAnimationFrame(frame);
}
function go(j,jump=false,rev=false){
 j=clip(Math.round(j),0,END);
 cancelAnimationFrame(raf);
 if(!rev&&j===0&&state.target===END)jump=true;
 state.target=j; state.from=state.pos;state.paused=false;
 nav.update(j);report();
 if(jump||reduce.matches||state.pos===j){state.pos=j;state.active=false;draw(j);return;}
 state.active=true;state.t0=performance.now();state.total=Math.min(1260,Math.max(340,(j===1&&state.pos<1?1190:980)*Math.abs(j-state.pos)));raf=requestAnimationFrame(frame);
}
function pause(){
 if(state.active){cancelAnimationFrame(raf);state.active=false;state.paused=true;}
 else if(state.paused)go(state.target,false,true);
}
nav=ProjectionControls.mount({count:N,goTo:j=>go(j,document.activeElement===$('.projection-seek input')),replayAtEnd:true});
$('.projection-seek input').dataset.guilloche='off';
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('input,button,a,select,textarea'))return;
 if(['ArrowRight','PageDown','ArrowDown'].includes(e.key)){e.preventDefault();go(state.target+1);}
 if(['ArrowLeft','PageUp','ArrowUp'].includes(e.key)){e.preventDefault();go(state.target-1,false,true);}
 if(e.key===' '){e.preventDefault();if(state.active||state.paused)pause();else go(state.target===END?0:state.target+1);}
 if(e.key==='Home'){e.preventDefault();go(0,true);}
 if(e.key==='End'){e.preventDefault();go(END,true);}
 if(e.key.toLowerCase()==='r'){e.preventDefault();const j=state.target||1;go(j-1,true,true);go(j,false,true);}
});
slider.addEventListener('input',()=>{
 if(!settings[mode])return; const val=view();heldValue[mode]=val;
 const s=settings[mode];$('#reading').value=s.format(val);slider.setAttribute('aria-valuetext',s.format(val));
 if(mode===26||mode===27){heldValue[26]=val;heldValue[27]=val;}
 drawEnd(mode);
});
window.ForecastStage={get position(){return state.pos;},get index(){return state.target;},get active(){return state.active;},get paused(){return state.paused;},go,count:N};
draw(0);
})();
