'use strict';
(() => {
const D=Study;
let globeCache;
function globe(){
 if(!globeCache){
   const table=Array.from({length:3801},(_,i)=>color(oceanTone,(i-100)/3500));
   globeCache=bitmap(760,720,(x,y)=>{const v=D.maps[y*760+x];return v< -300?[34,34,35]:table[clamp(v+300,0,3800)]});
 }
 return globeCache;
}
function patch(g,x,y,side,kind='target',a=1,crop=1){
  const s=side/8;
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const n=(7-j)*8+i, v=kind==='target'?D.temp(173,n):D.witness[n];
    const c=kind==='target'?rgb(oceanTone,(v-25.25)/1.6):rgb(signTone,.5+(kind==='abs'?abs(v):v)/6);
    g.bar(x+i*s,y+j*s,s+.6,s+.6,c,a);
  }
  for(let k=0;k<=8;k++){
    g.line([[x+k*s,y],[x+k*s,y+side]],ground,2,.65*a*crop);
    g.line([[x,y+k*s],[x+side,y+k*s]],ground,2,.65*a*crop)
  }
}
painters.atlas=(g,p,ctl)=>{
 const a=ramp(p,.04,1),b=ramp(p,2,3),x=mix(mix(67,88,a),148,b),y=mix(mix(38,71,a),112,b),w=mix(mix(1466,1424,a),588,b),h=mix(mix(615,657,a),588,b);
 const sw=mix(559,481,a)*Math.pow(8/481,b),sh=sw*h/w;
 g.draw(1,c=>{c.imageSmoothingEnabled=sw>200;c.drawImage(globe(),460-sw/2,356-sh/2,sw,sh,x,y,w,h)});
 g.mark('Error in Fluid Forecasts',1434,741,85,ink,'right',1-ramp(p,0,.36),'text',600);
 const enter=ramp(p,1,1.8),z=8*w/sw,rx=x+w/2-z/2,ry=y+h/2-z/2;
 const ring=enter*(1-ramp(p,2.64,2.97));
 g.rect(rx-4,ry-4,z+8,z+8,gold,4,ring);
 const v=vis(p,2);
 g.draw(v,c=>{c.fillStyle=ground;c.fillRect(906,288,260,65)});g.mark('1°N, 120°W',1035,320,32,ink,'center',v);
 g.line([[815,382],[912,353]],gold,3,v);
 const d=ramp(p,2.79,3);
 if(d>0){g.draw(d,c=>{c.beginPath();c.rect(x,y,w,h);c.clip();patch(g,rx,ry,z,'target',1,d)})}
 g.rect(x+1,y+1,w/8-2,w/8-2,gold,6,d);
 g.mark('June 22, 2025',883,230,42,muted,'left',d);
 g.heavy(fmt(D.temp(173))+' °C',882,334,89,ink,d,'left');
 if(!ctl?.bridgeAnchor)witnessTag(g,892,416,34,d);
 g.scale(965,532,330,oceanTone,'25.25','26.85 °C',d);
 
};
function timeAxis(g,tag=false){
 const X=i=>150+i*106,Y=t=>677-(t-25.5)*204;
 for(let v of [25.5,26,26.5,27,27.5,28]){
   g.line([[150,Y(v)],[1346,Y(v)]],v===25.5?muted:rule,2);
   g.mark(fmt(v,1),127,Y(v),28,muted,'right')
 }
 if(tag)g.mark('Sea surface temperature (°C)',1346,50,32,ink,'right');
 else g.mark('°C',81,91,29,ink);
 for(let i of [0,1,3,5,7,9,11]){g.line([[X(i),677],[X(i),689]],ink,2);g.mark(i===11?"July 2":String(21+i),X(i),717,30,ink)}
 g.mark('June',151,761,27,muted,'left');
 g.line([[X(0),Y(D.chart[0])],[X(1),Y(D.chart[1])]],cool,6);
 [0,1].forEach(i=>g.point(X(i),Y(D.chart[i]),9,cool));
 return {X,Y};
}
painters.track=(g,p,ctl)=>{
 const {X,Y}=timeAxis(g,true);
 if(!ctl?.bridgeAnchor)witnessTag(g,150,50);
 g.rect(X(1)-11,Y(D.chart[1])-11,22,22,gold,3);

 const v=vis(p,4),w=ramp(p,4,5),truth=ramp(p,5,5.76),read=fadeIn(p,6);
 g.mark('26.66',X(0)+15,Y(D.chart[0])+51,35,cool,'left',v);g.mark('26.73',X(1),Y(D.chart[1])-56,35,cool,'center',v);

 const vals=[D.chart[1],...Array.from({length:10},(_,i)=>D.extrap(173,i+1))];
 const pt=g.segment(vals.map((v,i)=>[X(i+1),Y(v)]),w,rose,5,1,[16,11]);
 g.point(...pt,9,rose,ramp(p,4,4.1),'square');
 g.mark('27.43',X(11)+42,Y(vals[10]),41,rose,'left',fadeIn(p,5));
 const current=g.segment(D.chart.slice(1).map((v,i)=>[X(i+1),Y(v)]),truth,cool,5,1);
 g.point(...current,9,cool,truth);
 g.mark('26.48',X(11)+42,Y(D.chart[11]),41,cool,'left',read);
 g.line([[X(11),Y(vals[10])+15],[X(11),Y(D.chart[11])-15]],gold,4,read);
 g.mark('0.95 °C',X(11)+42,Y(26.955),38,gold,'left',read);
 g.mark('Straight forecast',540,97,36,rose,'center',fadeIn(p,5));
 g.mark('NOAA final analysis',1040,97,36,cool,'center',read);
};
painters.tiles=(g,p)=>{
 const fold=ramp(p,7,8),shrink=ramp(p,8,8.48),advance=ramp(p,8.45,8.66),x=mix(128,96,shrink),y=mix(116,173,shrink),side=mix(570,430,shrink),s=side/8;
 patch(g,x,y,side,'error');
 if(fold)patch(g,x,y,side,'abs',fold);
 const a=vis(p,7,8);
 g.rect(x+1,y+1,s-2,s-2,gold,5,a);
 g.mark('0.95',x+s/2,y+s/2,24,ink,'center',a, 'text',600);
 g.mark('July 2',x+side/2,72,40,ink);
 g.mark('Error in °C',824,210,39,muted,'left',vis(p,7));
 g.eq(tex`\hat y-y`,1076,351,84,ink,vis(p,7));
 g.scale(958,506,320,signTone,'−3','+3 °C',vis(p,7),'0');
 g.mark('Mean absolute error',824,210,40,muted,'left',vis(p,8));
 g.heavy(fmt(D.tileMAE,3)+' °C',818,356,86,ink,vis(p,8),'left');
 g.scale(958,506,320,signTone.slice(4),'0','3 °C',vis(p,8));
 g.mark('Absolute error in °C',x+side/2,y+side+74,29,muted,'center',advance);
 const n=Math.floor(mix(1,355,ramp(p,8.48,9))),arr=D.long.series,maxA=Math.ceil(max(...arr)),xl=628,ww=848;
 const X=i=>xl+ww*i/354,Y=v=>622-v/maxA*357;
 g.mark('64 cells × '+n+' launches',1048,129,49,ink,'center',advance);
 for(let k=0;k<=maxA;k+=2){
   g.line([[xl,Y(k)],[xl+ww,Y(k)]],rule,2,advance);
   g.mark(k+' °C',xl-15,Y(k),25,muted,'right',advance)
 }
 g.mark('Jan 1',xl,669,29,muted,'left',advance);
 g.mark('Dec 21',xl+ww,669,29,muted,'right',advance);
 g.line(arr.slice(0,n).map((t,i)=>[X(i),Y(t)]),cool,2.9,advance);
 g.mark('2025 launch date',1040,669,29,muted,'center',advance);
 const mean=ramp(p,9.08,9.92);
 g.line([[xl,Y(D.long.abs)],[xl+ww*mean,Y(D.long.abs)]],gold,4,mean);
 g.mark('Mean absolute error: '+fmt(D.long.abs,3)+' °C',1040,207,40,gold,'center',fadeIn(p,10));
};
painters.norm=(g,p,ctl)=>{
 const l=D.long, s=clamp(mix(273.15*ramp(p,14,15),ctl.offset,ramp(p,15,16)),0,273.15);
 const u=p<14.001?' °C':s>=273.14999?' K':s===0?' °C':'';
 const level=D.shift(s),den=fadeIn(p,12),fraction=fadeIn(p,13);
 g.mark('Root mean square error',411,153,42,muted);
 g.heavy(fmt(l.rms,3)+u,411,258,68,cool);
 g.eq(tex`\sqrt{\frac{1}{n}\sum_i(\hat y_i-y_i)^2}`,411,417,46,ink,vis(p,11,12));
 g.mark('Mean absolute error',1150,153,42,muted,'center',vis(p,11));
 g.heavy(fmt(l.abs,3)+' °C',1150,258,68,ink,vis(p,11));
 g.eq(tex`\frac{1}{n}\sum_i|\hat y_i-y_i|`,1150,417,46,ink,vis(p,11));
 g.mark('RMS of the reference',1150,153,42,muted,'center',den);
 g.heavy(fmt(level,3)+u,1150,258,68,rose,den);
 g.eq(tex`\sqrt{\frac{1}{n}\sum_i y_i^2}`,1150,417,46,ink,vis(p,12));
 g.mark('÷',782,257,73,ink,'center',fraction);
 g.eq(tex`R=\frac{\|\hat y-y\|_2}{\|y\|_2}`,520,488,54,ink,fraction);
 g.heavy(pct(l.rms/level),1125,486,104,ink,fraction);
 g.eq(tex`T_{\rm K}=t_{^\circ{\rm C}}+273.15`,800,679,51,ink,vis(p,14));

 g.mark('Offset added to both readings: '+fmt(s),800,619,34,muted,'center',vis(p,16));
};
painters.rules=(g,p)=>{
 const {X,Y}=timeAxis(g), f=ramp(p,17,18),damp=Array.from({length:11},(_,i)=>D.extrap(173,i,56,D.phi)),straight=Array.from({length:11},(_,i)=>D.extrap(173,i));
 const paths=(arr,c,dash,form)=>{const pt=g.segment(arr.map((v,i)=>[X(i+1),Y(v)]),f,c,5,1,dash);g.point(...pt,9,c,f,form)};
 paths(straight,rose,[17,10],'square');paths(damp,gold,[],'diamond');
 g.mark('Straight',737,320,42,rose,'left',vis(p,17));
 g.eq(tex`\Delta_{t+1}=\Delta_t`,1220,320,44,rose,vis(p,17));
 g.mark('Damped',737,524,42,gold,'left',vis(p,17));
 g.eq(tex`\Delta_{t+1}\approx 0.207\,\Delta_t`,1220,524,44,gold,vis(p,17));
 g.mark('Straight',1350,Y(straight[10]),37,rose,'left',fadeIn(p,18));
 g.mark('Damped',1350,Y(damp[10]),37,gold,'left',fadeIn(p,18));
};
painters.horizon=(g,p)=>{
 const phase=ramp(p,19.35,20),lead=Math.floor(1+9*phase+.00001);
 const drawSeries=(reg,a)=>{
   const X=i=>191+i*114,Y=v=>637-v/3*415;
   g.mark((reg?'North Atlantic':'Equatorial Pacific')+' mean absolute error',800,92,43,ink,'center',a);
   const welcome=a*(1-ramp(p,19,19.28)),lines=ramp(p,19.3,19.48);
   g.mark('1 day ahead',800,214,42,muted,'center',welcome);
   if(welcome>0)for(let j=0;j<2;j++){
     const y=374+j*141, v=D.sea[reg][j][0].abs, c=j?gold:rose;
     g.mark(j?'Damped':'Straight',197,y,45,c,'left',welcome);
     g.bar(454,y-14,672*v/.16,28,c,welcome);
     g.heavy(fmt(v,3)+' °C',1368,y,49,ink,welcome,'right');
   }
   a*=lines;
   [0,1,2,3].forEach(v=>{g.line([[191,Y(v)],[1249,Y(v)]],rule,2,a);g.mark(v+' °C',158,Y(v),29,muted,'right',a)});
   for(let i=0;i<10;i++)g.mark(''+(i+1),X(i),682,28,muted,'center',a);
   g.mark('Days ahead',704,741,32,ink,'center',a);
   const cols=[rose,gold];
   for(let j=0;j<2;j++){
     const data=D.sea[reg][j],xy=data.map((r,i)=>[X(i),Y(r.abs)]);
     const pt=g.segment(xy,phase,cols[j],5,a,j?[]:[15,9]);
     for(let i=0;i<lead;i++)g.point(...xy[i],6,cols[j],a,j?'diamond':'square');
     g.point(...pt,7,cols[j],a,j?'diamond':'square');
     const end=fadeIn(p,20)*a;
     g.mark(j?'Damped':'Straight',1282,Y(data[9].abs)-20,33,cols[j],'left',end);
     g.mark(fmt(data[9].abs,3)+' °C',1282,Y(data[9].abs)+22,32,ink,'left',end);
   }
   const detail=a*fadeIn(p,20);
   for(let i=0;i<3;i++){
     const x=350+376*i;
     g.point(x-61,164,5,rose,detail,'square');g.point(x+59,164,5,gold,detail,'diamond');
     g.mark('Day '+(i+1),x-120,164,28,muted,'center',detail);
     g.mark(fmt(D.sea[reg][0][i].abs,3),x,164,33,rose,'center',detail);
     g.mark(fmt(D.sea[reg][1][i].abs,3),x+115,164,33,gold,'center',detail);
   }
 };
 if(p<=20)drawSeries(0,1);else drawSeries(1,1);
};
painters.paper=(g,p)=>{
 const attr=vis(p,22,23),more=fadeIn(p,23),now=fadeIn(p,24);
 g.mark('Mean relative error across 16 systems',800,87,41,ink,'center',attr);
 g.mark('Ten-step relative error',800,85,46,ink,'center',now);
 const x0=518,w=800;
 for(let k=0;k<=25;k+=5){
   const ex=x0+k*w/25;g.line([[ex,156],[ex,654]],rule,2);
   g.mark(k+'%',ex,698,28,muted)
 }
 const group=(step,col,y,a,cap)=>{
  if(cap)g.mark(cap,66,y-5,31,muted,'left',a);
  D.tables.forEach((r,i)=>{
    const v=step==='rb'?r.domains[12]:r.steps[step],c=i?cool:rose,yy=y-38+77*i;
    g.mark(r.name,484,yy,31,c,'right',a);
    const span=w*v/25;
    g.bar(x0,yy-13,span,26,c,a);
    g.bar(x0+span+6,yy-23,102,46,ground,a);g.mark(fmt(v,1)+'%',x0+span+18,yy,32,ink,'left',a);
  });
 };
 group(0,0,232,attr,'1 step');group(1,1,404,more*attr,'5 steps');group(2,2,576,more,'');
 g.mark('10 steps',66,571,31,muted,'left',more*attr);
 g.mark('16-system\nmean',66,571,31,muted,'left',now);
 group('rb',2,264,now,'Downsampled\nRayleigh–Bénard');


};
painters.return=(g,p)=>{
 const a=fadeIn(p,53);patch(g,126,151,511);
 g.rect(127,152,63,63,gold,4);
 g.mark('Ten-day mean absolute error',739,201,43,muted,'left');
 g.mark('Below 1 °C?',737,305,74,ink,'left');
 g.mark('0.88% relative to kelvin levels',740,462,40,muted,'left',vis(p,52));
 g.heavy(fmt(D.long.abs,3)+' °C',739,462,86,bad,a,'left');
 g.mark('355 launches, 64 cells each',739,616,33,ink,'left');
};
})();
