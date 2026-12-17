(() => {
'use strict';
const D=window.CELL, $=id=>document.getElementById(id), C={
 bg:'#10151a',grid:'#344047',paper:'#f5f1e7',muted:'#aebbc2',teal:'#8ce4d4',yellow:'#ffd65a',pink:'#dfa7e0',red:'#ff9168',pale:'#b7c3c9',deep:'#162b2e',violet:'#7a6d9b'};
const CELL_FLOW=[0,1,2,3,'voltageDrops','voltageDropsAnswer',4,5,6,7,8,9,10,'timeConstant','timeConstantAnswer',11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,'spacing','spacingForecast','spacingAnswer',26,27,'twoModes','twoModesAnswer','tauOnly','tauOnlyAnswer',28,29,30,31,32,33];
const N=CELL_FLOW.length, T=$('plate'), Q=$('formula'), ctl=$('control'), rail=$('range'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mix=(a,b,q)=>a+(b-a)*q,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), sm=x=>{x=clamp(x);return x*x*(3-2*x);};
const show=(q,n)=>sm((q-(n-.90))/.80), hide=(q,n)=>1-sm((q-(n-.95))/.39);
const span=(p,a,b)=>show(p,a)*hide(p,b);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const f=(v,n=2)=>String(Number(v).toFixed(n)).replace('-','−');
const fmt=(v,n=2)=>v>0?'+'+f(v,n):f(v,n);
const coords=(X=142,Y=139,W=1135,H=511,x0=1,x1=10,y0=-180,y1=8)=>({X,Y,W,H,x0,x1,y0,y1,x:t=>X+(t-x0)*W/(x1-x0),y:v=>Y+(y1-v)*H/(y1-y0)});
const shape=(p,g)=>Object.fromEntries(Object.keys(g).filter(k=>typeof g[k]==='number').map(k=>[k,g[k]]));
const tx=(x,y,s,k=29,c=C.paper,a=1,h='start',weight=400)=>`<text x="${x}" y="${y}" font-size="${k}" fill="${c}" opacity="${a}" text-anchor="${h}" style="font-weight:${weight}">${esc(s)}</text>`;
const num=(x,y,s,k=29,c=C.paper,a=1,h='start',weight=400)=>tx(x,y,s,k,c,a,h,weight).replace('<text','<text class="digits"');
const line=(x,y,a,b,c=C.grid,w=2,o=1,d='')=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" opacity="${o}" ${d?'stroke-dasharray="'+d+'"':''} fill="none"/>`;
const box=(x,y,w,h,c=C.deep,a=1)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${c}" opacity="${a}"/>`;
const dot=(x,y,r=5,c=C.teal,a=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}"/>`;
const ring=(x,y,r=9,c=C.yellow,a=1)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="2.5" fill="none" opacity="${a}"/>`;
const path=(pts,c,w=4,o=1,dash='')=>`<polyline points="${pts.map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' ')}" stroke="${c}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const area=(pts,c,o)=>`<polygon points="${pts.map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' ')}" fill="${c}" opacity="${o}"/>`;
const gg=(s,o=1)=>`<g opacity="${o}">${s}</g>`;
const seq=(a,b,n)=>Array.from({length:n},(_,i)=>mix(a,b,i/(n-1)));
const bar=(x,y,w,h,c)=>box(x,y,w,h,c,.75);
const chartClip=(m,inside)=>`<defs><clipPath id="chartClip"><rect x="${m.X-1}" y="${m.Y-1}" width="${m.W+2}" height="${m.H+2}"/></clipPath></defs><g clip-path="url(#chartClip)">${inside}</g>`;
function axes(m,opt={}){
 const {xv=[1,2,3,4,6,8,10],ys=[0,-30,-60,-90,-120,-150,-180],yl='Δ voltage (mV)',xl='Recorded time (s)',font=22,alpha=1}=opt;
 let s='';
 for(const a of ys)if(a>=m.y0-.1&&a<=m.y1+.1){s+=line(m.X,m.y(a),m.X+m.W,m.y(a),C.grid,1.1,alpha);s+=num(m.X-19,m.y(a)+7,String(a).replace('-','−'),font,C.muted,alpha,'end');}
 for(const a of xv)if(a>=m.x0&&a<=m.x1+.005){s+=line(m.x(a),m.Y,m.x(a),m.Y+m.H,C.grid,1,alpha*.56);s+=num(m.x(a),m.Y+m.H+34,a,font,C.muted,alpha,'middle');}
 s+=line(m.X,m.Y+m.H,m.X+m.W,m.Y+m.H,C.muted,2,alpha)+line(m.X,m.Y,m.X,m.Y+m.H,C.muted,2,alpha);
 if(yl)s+=tx(m.X,m.Y-23,yl,25,C.paper,alpha);if(xl)s+=tx(m.X+m.W,m.Y+m.H+66,xl,25,C.paper,alpha,'end');
 return s;
}
const work=D.cases.work, held=D.cases.held, fresh=D.cases.fresh, rising=D.cases.rising;
const vv=(d,i)=>1000*(d.v[i]-d.v[0]), known=(d,t)=>1000*(d.vpre-d.v[0]);
const lenAt=(d,k)=>d.t[k-1]+.007;
function visualObs(m,d,k,opacity=1,limit=d.t[k-1],visibleDots=true) {
 const raw=d.t.slice(0,k).map((x,j)=>[x,vv(d,j)]);
 let pts=raw.filter(([x])=>x<=limit+.00001);
 const r=raw[pts.length]; if(r&&pts.length){const l=pts.at(-1);pts.push([limit,mix(l[1],r[1],clamp((limit-l[0])/(r[0]-l[0])))]);}
 let s=path(pts.map(([x,y])=>[m.x(x),m.y(y)]),C.teal,5,opacity);
 if(visibleDots)for(const [x,y] of raw)if(x<=limit+.0001)s+=dot(m.x(x),m.y(y),x>10?6:5,C.teal,opacity);
 return s;
}
const value=(d,row,t)=>row[2]+row[3]*(-Math.expm1(-(t-d.t[0])/row[1]));
function curve(m,d,k,model,color,opacity=1,lo=1,hi=d.t.at(-1),width=4,dash='') {
 const z=d.fits[k],ts=seq(lo,hi,80);
 const val=t=>model==='flat'?z.flat:model==='lin'?z.lin[0]+z.lin[1]*(t-d.t[0]):value(d,Array.isArray(model)?model:z.best.slice(1),t);
 const po=ts.map(t=>[m.x(t),m.y(val(t))]);
 return path(po,color,width,opacity,dash);
}
function sweep(m,d,k,o=1){
 const z=d.fits[k], ts=seq(d.t[0],d.t.at(-1),85), samples=z.profile.filter(r=>r[0]<=z.best[1]+.5);
 let low=[],high=[];
 ts.forEach(t=>{const v=samples.map(row=>value(d,row,t)); v.push(value(d,z.lo.slice(1),t),value(d,z.hi.slice(1),t)); low.push([m.x(t),m.y(Math.min(...v))]);high.push([m.x(t),m.y(Math.max(...v))]);});
 return area([...low,...high.reverse()],C.yellow,.15*o)+curve(m,d,k,z.lo.slice(1),C.yellow,.65*o,1,d.t.at(-1),2.7,'9 6')+curve(m,d,k,z.hi.slice(1),C.yellow,.65*o,1,d.t.at(-1),2.7,'9 6');
}
function gate(m,d,k,shade=true){
 let xx=m.x(lenAt(d,k));
 return (shade?box(xx,m.Y,m.X+m.W-xx,m.H,C.yellow,.028):'')+line(xx,m.Y,xx,m.Y+m.H,C.muted,1.5,.60,'7 9');
}
function currentRow(m,d,o=1){
 const y=733, Y=a=>y-a*1.78, points=[[m.x(0),Y(d.p[2])],...d.t.slice(0,3).map((t,i)=>[m.x(t),Y(d.amp[i])])];
 return gg(tx(m.X,y+33,'Current (A)',23,C.muted)+num(m.x(0)-17,y+8,'0',20,C.muted,1,'end')+num(m.x(3)-12,y+24,f(d.amp[2],1),22,C.teal,1,'end')+path(points,C.teal,3,.68)+points.map(([x,p])=>dot(x,p,4,C.teal)).join(''),o);
}
function opening(p) {
 const a=show(p,1), b=show(p,2), c=show(p,3);
 const m=coords(mix(280,142,a),mix(384,139,a),mix(750,1135,a),mix(370,511,a),c,mix(3.8,3.2,a),mix(-70,-35,c),mix(420,8,c));
 let s='';
 const focal=work.point[0];
 let ix=D.bank.findIndex(q=>q[3]===focal);
 for(let j=D.bank.length-1;j>=0;j--){
  let q=D.bank[j], k=j-ix, o=(j===ix)?1:mix(.41,0,a);
  if(o<.005)continue;
  let pts=q[1].map((t,i)=>[m.x(t)+k*17*(1-a)+(1-a)*t*k*4,m.y(1000*(q[2][i]-q[2][1]))-k*17*(1-a)]);
  if(j!==ix) s+=path(pts,C.teal,2.5,o);
 }
 const v0=m.x(0), v1=m.x(work.t[0]), v3=m.x(work.t[2]);
 let pre=1000*(work.vpre-work.v[0]); 
 const fpts=[[v1,m.y(0)],[m.x(work.t[1]),m.y(vv(work,1))],[v3,m.y(vv(work,2))]];
 s+=axes(m,{xv:[0,1,2,3],ys:m.H*10/(m.y1-m.y0)>29?[0,-10,-20,-30,50,100,200,300,400]:[0,100,200,300,400],alpha:a});
 if(c<.99) s+=line(v0,m.y(pre),...fpts[0],C.teal,mix(5,6,a),1-c,'8 8');
 s+=path(fpts,C.teal,mix(5,6,a),1);
 if(a>.95) for(let i=0;i<fpts.length;i++)s+=dot(...fpts[i],4.5,C.teal,c);
 if(c<.99&&b>.002)s+=dot(v0,m.y(pre),6,C.teal,b*(1-c));
 s+=gg(line(v1,m.Y,v1,m.Y+m.H,C.yellow,1.8,.7,'5 9')+ring(v1,m.y(0),13,C.yellow)+tx(v1+18,m.y(0)-18,'First sample under load',28,C.yellow)+currentRow(m,work),b*(1-c));
 s+=gg(num(v1,m.y(0)-15,'3.3461 V',26,C.teal,1,'middle')+num(m.x(work.t[1]),m.y(vv(work,1))-26,'3.3293 V',26,C.teal,1,'middle')+num(v3,m.y(vv(work,2))-31,'3.3171 V',26,C.teal,1,'end'),c*(1-sm((p-3)/.12)));
 return s;
}
function marked(m,d,fit,k,reveal,o){
 const t=d.t.at(-1), ey=m.y(fit.end[2]), obs=m.y(vv(d,d.v.length-1));
 return gg(line(m.x(t)-17,ey,m.x(t)-17,obs,C.red,3)+line(m.x(t)-25,ey,m.x(t)-9,ey,C.red,2)+line(m.x(t)-25,obs,m.x(t)-9,obs,C.red,2)+num(m.x(t)-30,mix(ey,obs,.5)+9,fmt(fit.err[2])+' mV',30,C.red,1,'end'),o*reveal);
}
function firstForecast(p){
 const z=work.fits[3], a=show(p,4),b=show(p,5), c=show(p,6), d=show(p,7), e=show(p,8),q=show(p,9);
 const m=coords(142,139,1135,511,1,mix(3.2,10.003,a),mix(-35,-150,a),8);
 let s=axes(m,{xv:[1,2,3,4,6,8,10],ys:[0,-20,-40,-60,-80,-100,-120,-140]});
 s+=gg(gate(m,work,3)+tx(m.x(3.001)+19,m.Y+36,'Withheld',27,C.muted,.84*(1-e)),a);
 s+=chartClip(m,visualObs(m,work,3)+curve(m,work,3,'flat',C.pale,b,2.99,10.002,3.6,'11 7')+curve(m,work,3,'lin',C.pink,c,1,10.002,3.6,'13 6')+curve(m,work,3,'best',C.yellow,d,1,10.002,4.6)+visualObs(m,work,work.t.length,e,mix(3.001,10.002,e)));
 const labels=[['Flat',C.pale,z.end[0],b],['Line',C.pink,z.end[1],c],['One decay',C.yellow,z.end[2],d]];
 for(const [l,c,y,o] of labels)s+=tx(m.x(10)-34,m.y(y)-12,l,26,c,o*(1-q),'end');
 s+=marked(m,work,z,3,e,1-q);
 if(q>.001){
  const right=1018,yy=178;
  s+=gg(box(right-25,yy-42,305,182,C.bg,.92)+tx(right,yy,'Endpoint error (mV)',23,C.paper)
  +labels.map(([l,c,_,o],j)=>tx(right,yy+40+j*38,l,25,c,o)+num(1255,yy+40+j*38,fmt(z.err[j],1),25,c,o,'end')).join(''),q);
 }
 return s;
}
function family(p) {
 const a=show(p,11), b=show(p,12), c=show(p,13), d=show(p,14), e=show(p,16), six=show(p,17), seven=show(p,18);
 const cutoff=six>.05?6:3, z=work.fits[cutoff];
 const m=coords(142,154,1135,mix(475,430,a),1,mix(3.25,10.003,c),mix(-34,-92,c),8);
 const idx=p<16?tauIndex:z.best[0]; const row=z.profile[idx]??z.profile[z.best[0]];
 let s=axes(m,{xv:[1,2,3,4,6,8,10],ys:[0,-10,-20,-30,-40,-50,-60,-70,-80,-90],xl:'Recorded time (s)'});
 s+=p>12.3?gate(m,work,cutoff):'';
 const limit=mix(work.t[2],work.t[5],six);
 s+=chartClip(m,sweep(m,work,cutoff,d*(1-.2*e))
 +curve(m,work,cutoff,row,C.yellow,a,1,m.x1,4.0)
 +visualObs(m,work,6,1,limit)
 +visualObs(m,work,work.t.length,seven,mix(limit,10.002,seven)));
 const t0=work.t.slice(0,3), v0=t0.map((t,i)=>value(work,row,t)-vv(work,i)), lim=Math.max(.03,Math.ceil(Math.max(...v0.map(Math.abs))/.03)*.03);
 const inO=span(p,12,13);if(inO>.001) {
  let ss=box(720,245,433,152,C.bg,.96)+tx(739,281,'Prefix residuals (mV)',25,C.paper)+line(756,335,1125,335,C.grid,1.5);
  for(const [i,y] of v0.entries()){
   const x=802+i*130,h=40*y/lim;
   ss+=line(x,335,x,335-h,C.yellow,3)+dot(x,335-h,5,C.yellow)+num(x,377,fmt(y,3),21,C.yellow,1,'middle');
  }s+=gg(ss,inO);
 }
 s+=gg(num(m.X+m.W-8,m.Y+40,f(row[0],3)+' mV',43,C.yellow,1,'end')+tx(m.X+m.W-8,m.Y+67,'Prefix RMSE',24,C.muted,1,'end'),b*(1-six));
 s+=gg(num(1095,109,f(z.best[1],3)+' mV',36,C.yellow,1,'end')+tx(1110,109,'Prefix RMSE',23,C.muted),six);
 s+=gg(marked(m,work,z,cutoff,seven,1),seven);
 if(d>.01 && six<.98) {
  const firstSet=span(p,14,15);
  s+=gg(tx(142,83,'Sensitivity set',30,C.yellow,1,'start',600)
    +tx(387,83,'Prefix RMSE ≤ best + 0.5 mV',27,C.paper)
    +tx(1277,83,'Not a confidence interval',24,C.muted,1,'end'),firstSet);

  s+=gg(box(932,244,345,90,C.bg,.83)+num(1258,282,f(z.hi.at(-1)-z.lo.at(-1),1)+' mV',33,C.yellow,1,'end')+tx(1258,314,'Endpoint spread',24,C.muted,1,'end'),d*(1-six));
 }
 return s;
}
function linearity(p){
 const m=coords(177,329,1050,280,0,4,-1.3,.1), a=show(p,16);
 let s=axes(m,{xv:[0,1,2,3,4],ys:[0,-.3,-.6,-.9,-1.2],yl:'Relative signal',xl:'Elapsed time / scale'});
 const t=seq(0,4,70);
 s+=chartClip(m,path(t.map(x=>[m.x(x),m.y(Math.expm1(-x))]),C.yellow,5)+path(t.map(x=>[m.x(x),m.y(-x)]),C.pink,3,a,'9 5'));
 s+=tx(m.x(2.2),m.y(-.80)-10,'One decay',27,C.yellow)+tx(m.x(.8),m.y(-.80)+12,'Tangent',27,C.pink,a,'end');
 return s;
}
function medianPanel(p){
 const m=coords(154,148,1117,445,3,8,0,120), a=show(p,20),b=show(p,21),k=budget;
 let s=axes(m,{xv:[3,4,5,6,7,8],ys:[0,20,40,60,80,100,120],yl:'Median endpoint |error| (mV)',xl:'Observed samples'});
 let cs=[C.pale,C.pink,C.yellow], names=['Flat','Line','One decay'];
 for(let j=0;j<3;j++){
  let data=seq(3,8,6).map(k=>[m.x(k),m.y(D.models.warm[k].median[j])]);
  s+=path(data,cs[j],j===2?5:3.8,.9)+data.map(([x,y])=>dot(x,y,5,cs[j])).join('');
  s+=ring(m.x(k),m.y(D.models.warm[k].median[j]),9,cs[j],.84);
  s+=num(1252,185+j*35,f(D.models.warm[k].median[j],1),24,cs[j],1,'end');
  if(a>.002)s+=path(seq(3,8,6).map(k=>[m.x(k),m.y(D.models.held[k].median[j])]),cs[j],2.1,a*.81,'7 8');
 }
 s+=line(m.x(k),m.Y,m.x(k),m.Y+m.H,C.muted,1.2,.6,'6 7');
 s+=names.map((n,i)=>tx(1150,185+i*35,n,24,cs[i],1,'end')).join('');
 if(a>.001)s+=tx(1210,329,'0°C dashed',25,C.muted,a,'end');
 if(b>.002)s+=gg(tx(1271,105,'One decay best on '+D.models.warm[k].wins[2]+' of '+D.models.warm[k].n,27,C.yellow,1,'end'),b);
 return s;
}
function membership(p){
 const a=show(p,23), k=budget, ks=[3,6], col=[C.teal,C.red];
 let s=tx(145,150,'Inside the 0.5 mV family at the endpoint?',46,C.paper,1,'start',600);
 const ids=D.models.warm[3].estimates, s3=D.models.warm[3],s6=D.models.warm[6],sh=D.models.held[3];
 function dots(y,stat,opacity=1){
  const est=stat.estimates;
  return est.map((row,i)=>{
   const x=150+(i%22)*39, yy=y+Math.floor(i/22)*39;
   return row.at(-1)?dot(x,yy,8,C.teal,opacity):ring(x,yy,8,C.red,opacity*.85);
  }).join('');
 }
 s+=tx(149,224,'25°C',31,C.muted)+tx(149,276,'Three observed samples',28,C.paper)+dots(320,s3)+num(1210,330,s3.within+' / '+s3.n,40,C.teal,1,'end');
 s+=gg(tx(149,447,'Six observed samples',28,C.paper)+dots(491,s6)+num(1210,501,s6.within+' / '+s6.n,40,C.teal,1,'end'),a);
 s+=dot(157,663,7,C.teal)+tx(175,670,'Inside',24,C.muted)+ring(302,663,7,C.red)+tx(320,670,'Outside',24,C.muted);
 
 return s;
}
function transfer(p,who,start,flags={}){
 const k=3, z=who.fits[k], m=coords(142,147,1135,500,1,10.003,flags.rise?-80:-164,10);
 const a=show(p,start+1), b=show(p,start+2);
 const ys=flags.rise?[0,-10,-20,-30,-40,-50,-60,-70,-80]:[0,-20,-40,-60,-80,-100,-120,-140,-160];
 let s=axes(m,{ys})+gate(m,who,k);
 s+=chartClip(m,sweep(m,who,k)+curve(m,who,k,'best',C.yellow,1,1,10.003,3.6)+visualObs(m,who,3)+visualObs(m,who,who.t.length,a,mix(3,10.003,a)));
 s+=marked(m,who,z,k,a,1);
 s+=tx(1257,114,flags.rise?'−20°C':flags.fresh?'0°C': '0°C',27,C.muted,1,'end');
 if(b>.001) s+=gg(num(1232,228,flags.rise?fmt(z.err[2],1)+' mV':f(vv(who,who.v.length-1),1)+' mV',44,flags.rise?C.red:C.teal,1,'end')+tx(1232,263,flags.rise?'One decay error':'Measured endpoint',25,C.muted,1,'end'),b);
 if(who===held&&a>.08)s+=gg(tx(1257,293,'0 of 9 held endpoints inside',27,C.yellow,1,'end'),sm((a-.10)/.85));
 if(flags.fresh)s+=tx(142,75,'Which 10 s reading would rule this fit out?',36,C.paper,1,'start',600)+tx(1257,83,'Fit sensitivity, not coverage',23,C.muted,1,'end');
 if(flags.fresh&&a>.30)s+=tx(144,111,'One archive; no independent-cell test',24,C.muted,sm((a-.3)/.65));
 if(flags.fresh&&b>.08)s+=gg(tx(1257,311,'A fit does not identify the dynamics',31,C.yellow,1,'end'),sm((b-.10)/.85));
 return s;
}
function research(p){
 const a=show(p,29), x=v=>153+1080*(Math.log(v)-Math.log(100))/(Math.log(5000)-Math.log(100));
 let s=tx(145,144,'Can the window see the slow mode?',50,C.paper,1,'start',600);
 s+=line(153,341,x(5000),341,C.grid,2)+line(153,341,x(360),341,C.pink,10)+line(153,399,x(3600),399,C.teal,10)
 +tx(x(360),315,'6 min window',29,C.pink,1,'end')+tx(x(3600),446,'1 h window',29,C.teal,1,'end')
 +tx(x(672)+10,291,'672 s slow mode',29,C.yellow)+line(x(672),304,x(672),426,C.yellow,2);
 for(const t of [100,300,1000,3000])s+=line(x(t),269,x(t),341,C.grid,1)+num(x(t),257,t+' s',23,C.muted,1,'middle');
 s+=tx(x(5000),257,'Log scale',22,C.muted,1,'end');
 s+=gg(tx(152,554,'Continuous-discharge RMSE',28,C.paper)+num(150,618,'100.8 mV',45,C.pink)+num(460,618,'29.9 mV',45,C.teal),a);
 return s;
}
const citationPresets=CELL_FLOW.map(beat=>({sources:CellSourcesFor(beat)}));
const bib=$('bibliography');TalkSources.render(bib,TalkSources.collect(citationPresets),{columns:1});
window.CellCitations=citationPresets;
let p=0,target=0,index=0,paused=false,raf=0,last=null,tauIndex=work.fits[3].best[0],budget=3,mode='',mtext='';
function sayMath(idx) {
 const content=idx===10?[String.raw`\widehat V(t)=b+A\bigl(1-e^{-(t-t_1)/\tau}\bigr),\qquad A\le0`,'high']:
 idx===15?[String.raw`A\bigl(1-e^{-u/\tau}\bigr)\simeq \frac{A}{\tau}u-\frac{A}{2\tau^2}u^2`,''] :
 idx===16?[String.raw`\frac{A}{\tau}\quad\hbox{sets the first slope.}\qquad -\frac{A}{\tau^2}\quad\hbox{sets the curvature.}`,''] : ['', ''];
 if(content[0]===mtext)return;
 mtext=content[0];Q.hidden=!mtext;Q.className='formula '+content[1];
 if(mtext){window.katex.render(mtext,Q,{displayMode:true,throwOnError:false});}
}
function controls(idx){
 const name=idx>=11&&idx<=14?'tau':idx>=19&&idx<=21?'budget':'';
 if(mode!==name){
  mode=name;ctl.hidden=!name;
  if(mode==='tau'){rail.min=0;rail.max=599;rail.step=1;rail.value=tauIndex;$('range-name').textContent='Time constant';}
  if(mode==='budget'){rail.min=3;rail.max=8;rail.step=1;rail.value=budget;$('range-name').textContent='Visible samples';}
 }
 if(!mode)return;
 const v=mode==='tau'?f(D.grid[tauIndex],2)+' s':String(budget);
 $('range-read').textContent=v;rail.setAttribute('aria-valuetext',v);
}

const spacingPlan=[[0,1,2],[0,3,6]];
// Retrospective refit over equal-size timestamp sets; endpoint not used.
function fitAt(d,ids) {
 const y=ids.map(i=>vv(d,i)), my=y.reduce((sum,v)=>sum+v,0)/y.length;
 const rows=D.grid.map(tau=>{
  const z=ids.map(i=>-Math.expm1(-(d.t[i]-d.t[0])/tau)),zbar=z.reduce((sum,v)=>sum+v,0)/z.length;
  const cov=z.reduce((sum,v,i)=>sum+(v-zbar)*(y[i]-my),0),ss=z.reduce((sum,v)=>sum+(v-zbar)**2,0);
  const A=Math.min(0,cov/ss),b=my-A*zbar;
  const rmse=Math.sqrt(y.reduce((sum,v,i)=>sum+(v-b-A*z[i])**2,0)/y.length);
  return [rmse,tau,b,A];
 });
 const winner=rows.reduce((a,b)=>a[0]<b[0]?a:b);
 return {winner,close:rows.filter(a=>a[0]<=winner[0]+.5)};
}
const sampledFits=spacingPlan.map(ids=>fitAt(held,ids));
function revisedScene(beat,q) {
 const a=q*q*(3-2*q), isAnswer=beat.endsWith('Answer');
 if(beat==='voltageDrops'||beat==='voltageDropsAnswer'){
  const m=coords(165,207,1075,396,1,3.17,-34,4), base=work.t.slice(0,3);
  let s=tx(165,100,'How does the drop change?',53,C.paper,1,'start',600)+axes(m,{xv:[1,2,3],ys:[0,-10,-20,-30],yl:'Change from first measurement (mV)'});
  s+=visualObs(m,work,3);
  [0,1].forEach(k=>{const y=676,x0=m.x(base[k]),x1=m.x(base[k+1]);s+=line(x0,y,x1,y,C.muted,2)+line(x0,y-7,x0,y+7,C.muted,2)+line(x1,y-7,x1,y+7,C.muted,2);});
  if(isAnswer){
   const mid=x=>mix(m.x(base[x]),m.x(base[x+1]),.50), dy=x=>vv(work,x+1)-vv(work,x);
   s+=num(mid(0),m.y(-8)+71,fmt(dy(0),1)+' mV',39,C.yellow,a,'middle',600)+num(mid(1),m.y(-22)+79,fmt(dy(1),1)+' mV',39,C.yellow,a,'middle',600);
  }
  return s;
 }
 if(beat==='timeConstant'||beat==='timeConstantAnswer'){
  const k=3,z=work.fits[k].best.slice(1),start=work.t[0],tauT=start+z[1], end=z[2]+z[3],y63=value(work,z,tauT);
  const m=coords(158,205,1116,394,1,10.003,-70,5);
  let s=tx(158,102,'What does the time constant measure?',51,C.paper,1,'start',600)+axes(m,{ys:[0,-20,-40,-60],yl:'Change from first recorded sample (mV)'})+chartClip(m,visualObs(m,work,3)+curve(m,work,k,z,C.yellow));
  s+=line(m.X,m.y(end),m.X+m.W,m.y(end),C.muted,2,.8,'6 7')+tx(1262,m.y(end)+30,'Model limit',25,C.muted,1,'end');
  if(isAnswer)s+=gg(box(m.X+15,m.y(0),21,m.y(y63)-m.y(0),C.yellow,.27)+line(m.X+25,m.y(0),m.X+25,m.y(end),C.muted,1.8)+line(m.X+15,m.y(0),m.X+35,m.y(0),C.muted,1.8)+line(m.X+15,m.y(end),m.X+35,m.y(end),C.muted,1.8)+line(m.x(tauT),m.y(y63),m.x(tauT),m.Y+m.H,C.yellow,2,1,'6 7')+ring(m.x(tauT),m.y(y63),10,C.yellow)+num(m.x(tauT)+19,m.y(y63)-21,'63% of model drop',33,C.yellow)+num(m.x(tauT),m.Y+m.H+72, f(z[1],2)+' s after first sample',27,C.yellow,1,'middle'),a);
  return s;
 }
 if(beat.startsWith('spacing')){
  const d=held, m=coords(162,226,1094,405,1,10.003,-160,8), colors=[C.pink,C.yellow], kth=beat!=='spacing', err=[];
  let s=tx(162,104,'Three samples, two observation windows',49,C.paper,1,'start',600)+axes(m,{ys:[0,-20,-40,-60,-80,-100,-120,-140,-160]});
  s+=tx(162,164,'Early: 1, 2, 3 s',28,colors[0])+tx(488,164,'Spread: 1, 4, 7 s',28,colors[1]);
  spacingPlan.forEach((ids,i)=>{
   const z=sampledFits[i],tEnd=d.t.at(-1), trail=seq(d.t[0],tEnd,60);
   const [rmse,tau,b,A]=z.winner, vi=value(d,z.winner,tEnd),pred=vi-vv(d,d.v.length-1);
   ids.forEach(j=>{s+=i?ring(m.x(d.t[j]),m.y(vv(d,j)),12,colors[i]):dot(m.x(d.t[j]),m.y(vv(d,j)),7,colors[i]);});
   s+=line(m.x(d.t[ids.at(-1)]),m.Y,m.x(d.t[ids.at(-1)]),m.Y+m.H,colors[i],2,.85,'7 8');
   if(kth){
    s+=chartClip(m,path(trail.map(t=>[m.x(t),m.y(value(d,z.winner,t))]),colors[i],3.5,beat==='spacingForecast'?a:1));
    const vv1=z.close.map(row=>value(d,row,tEnd));
    s+=line(m.x(tEnd)-6,m.y(Math.min(...vv1)),m.x(tEnd)-6,m.y(Math.max(...vv1)),colors[i],5);
   }
   err.push(pred);
  });
  if(isAnswer){
   s+=visualObs(m,d,d.t.length,a);
   s+=gg(tx(920,164,'Endpoint error',24,C.muted)+num(1122,164,fmt(err[0],1)+' mV',29,colors[0],1,'end')+num(1257,164,fmt(err[1],1)+' mV',29,colors[1],1,'end'),a);
  }else if(kth){
   s+=gg(tx(1070,181,'Later fit, less lead time',25,C.muted,1,'end')+tx(1249,284,'Prefix-fit tolerance, not coverage',23,C.muted,1,'end'),a);
  }else{
   s+=tx(1019,164,'0°C recording',24,C.muted,1,'end');
  }
  return s;
 }
 if(beat.startsWith('twoModes')||beat.startsWith('tauOnly')){
  const mismatch=beat.startsWith('tauOnly');
  const m=coords(446,244,806,364,0,12,-1.15,.06),ts=seq(0,12,70);
  const mode=(t,a,tau)=>-a*-Math.expm1(-t/tau), half=ts.map(t=>[m.x(t),m.y(mode(t,.65,1.6))]), other=ts.map(t=>[m.x(t),m.y(mode(t,.40,6))]);
  const both=ts.map(t=>[m.x(t),m.y(mode(t,.65,1.6)+mode(t,.40,6))]);
  let s=tx(155,106,mismatch?'Swap just the time constants?':'What if the complete branches trade names?',48,C.paper,1,'start',600)+axes(m,{xv:[0,3,6,9,12],ys:[0,-.25,-.5,-.75,-1],yl:'Relative voltage response',xl:'Elapsed time (s)'});
  const slots=isAnswer&&!mismatch?[[398,455,C.teal],[455,398,C.pink]]:[[398,398,C.teal],[455,455,C.pink]];
  slots.forEach(([prev,next,c],k)=>{const y=mix(prev,next,a);s+=box(180,y-24,14,31,c)+tx(212,y,k?'−0.40 at 6.0 s':'−0.65 at 1.6 s',25,c);});
  s+=path(half,C.teal,3,.9,'8 7')+path(other,C.pink,3,.9,'8 7')+path(both,C.yellow,5);
  s+=tx(1232,593,'Sum',29,C.yellow,1,'end')+tx(161,267,'Illustrative branches',24,C.muted);
  if(isAnswer&&!mismatch)s+=gg(tx(165,674,'Swapping the pair labels leaves the sum unchanged.',32,C.paper,1,'start',600),a);
  if(mismatch){
   const broken=ts.map(t=>[m.x(t),m.y(mode(t,.65,6)+mode(t,.40,1.6))]);
   s+=gg(path(broken,C.red,4,1,'9 6')+tx(1254,383,'Time constants swapped',25,C.red,1,'end'),isAnswer?a:0);
   s+=tx(165,674,isAnswer?'Moving only the times changes the response.':'Keep amplitudes fixed at −0.65 and −0.40.',30,C.paper,1,'start',600);
  }
  return s;
 }
 return '';
}
function render(position=p) {
 const idx=clamp(Math.round(position),0,N-1), beat=CELL_FLOW[idx];
 const adjacent=CELL_FLOW[idx+(position<idx?-1:1)], ordinary=typeof beat==='number', continuous=ordinary&&typeof adjacent==='number'&&Math.abs(beat-adjacent)===1;
 const p=ordinary?beat+(continuous?position-idx:0):0;
 const localView=clamp(1-Math.abs(position-idx)/.47), opacity=continuous?1:sm(localView);
 const sources=$('refs');
 sources.hidden=!ordinary||p<32.75;
 $('title').style.opacity=String(ordinary?1-sm(p*2.15):0);
 $('title').style.visibility=!ordinary||p>.82?'hidden':'visible';
 let s='';
 if(!ordinary){s=revisedScene(beat,localView);}
 else if(p<=3.1){s=opening(p);}
 else if(p<9.51){s=gg(firstForecast(p),hide(p,10));}
 else if(p<14.55){s=gg(family(p),sm((p-9.51)/.39)*hide(p,15));}
 else if(p<16.51){s=gg(linearity(p),sm((p-14.55)/.34)*hide(p,17));}
 else if(p<18.55){s=gg(family(p),sm((p-16.51)/.37)*hide(p,19));}
 else if(p<21.55){s=gg(medianPanel(p),sm((p-18.55)/.35)*hide(p,22));}
 else if(p<23.55){s=gg(membership(p),sm((p-21.55)/.35)*hide(p,24));}
 else if(p<25.55){s=gg(transfer(p,held,24),sm((p-23.55)/.35)*hide(p,26));}
 else if(p<27.55){s=gg(transfer(p,rising,26,{rise:true}),sm((p-25.55)/.35)*hide(p,28));}
 else if(p<29.55){s=gg(research(p),sm((p-27.55)/.35)*hide(p,30));}
 else if(p<32.78){s=gg(transfer(p,fresh,30,{fresh:true}),sm((p-29.55)/.35));}
 T.innerHTML=gg(s,opacity);
 sayMath(position===target&&ordinary?beat:-1);
 controls(position===target&&ordinary?beat:-1);
}
function resize(){
 const w=innerWidth,h=innerHeight-51, k=Math.min(w/1440,h/810);
 $('screen').style.transform=`translate(${(w-1440*k)/2}px,${(h-810*k)/2}px) scale(${k})`;
}
const read=()=>{const h=location.hash.slice(1), old=/^\d+$/.test(h)?Number(h)-1:h; return Math.max(0,CELL_FLOW.indexOf(old));};
const nav=ProjectionControls.mount({count:N,goTo:i=>go(i,Math.abs(i-target)>1),replayAtEnd:true});
document.querySelector('.projection-seek input').setAttribute('data-guilloche','off');
function settled(){
 index=target;p=target;
 const beat=CELL_FLOW[index];history.replaceState(null,'','#'+(typeof beat==='number'?beat+1:beat));
 nav.update(target); render();
 dispatchEvent(new CustomEvent('cell-position',{detail:index}));
}
function frame(t){
 raf=0;if(paused||p===target)return;
 if(last===null)last=t;
 const delta=Math.min(50,t-last)/1150;
 last=t;p=Math.abs(target-p)<=delta?target:p+Math.sign(target-p)*delta;
 render();if(p===target){last=null;settled();}else raf=requestAnimationFrame(frame);
}
function go(i,jump=false){
 if(!Number.isFinite(i))return;
 target=clamp(Math.round(i),0,N-1);nav.update(target);
 if(jump||reduced.matches||Math.abs(target-p)>1.65){
   if(raf)cancelAnimationFrame(raf);raf=0;paused=false;last=null;settled();
 }else if(!paused&&!raf&&p!==target){last=null;raf=requestAnimationFrame(frame);}
}
function pause(){
 paused=!paused;last=null;
 if(!paused&&!raf&&p!==target)raf=requestAnimationFrame(frame);
}
rail.addEventListener('input',()=>{
 if(mode==='tau')tauIndex=rail.valueAsNumber;
 if(mode==='budget')budget=rail.valueAsNumber;
 render();
});
addEventListener('keydown',e=>{
 if(e.target.matches?.('input,a,button,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 const act={arrowright:()=>go(target+1),arrowleft:()=>go(target-1),arrowdown:()=>go(target+1),arrowup:()=>go(target-1),pagedown:()=>go(target+1),pageup:()=>go(target-1),' ':()=>go(target+1),p:pause,r:()=>{tauIndex=work.fits[3].best[0];budget=3;go(0,true);},home:()=>go(0,true),end:()=>go(N-1,true)}[k];
 if(act){e.preventDefault();act();}
});
addEventListener('hashchange',()=>go(read(),true));addEventListener('resize',resize);resize();
window.CellStage={go,pause,flow:[...CELL_FLOW],get position(){return p;},get target(){return target;},get index(){return index;},get paused(){return paused;},get count(){return N;}};
go(read(),true);
})();
