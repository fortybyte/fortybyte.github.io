'use strict';
const C={ink:'#111111',white:'#eeeae3',soft:'#b6b3ac',grid:'#414640',teal:'#8ed8c3',fire:'#ffad69'};
const narrow=()=>matchMedia('(max-width:680px)').matches;
const dimension=()=>narrow()?480:1000;
const line=(x,y,a,b,stroke=C.grid,w=2,extra='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
const dot=(x,y,r,fill=C.teal)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const label=(x,y,s,size=22,fill=C.soft,anchor='start')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
const path=(d,color,w=3,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const fig=(w,h,desc,inner)=>`<svg class="visual" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
const curve=(points,color,w=3,extra='')=>path(points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' '),color,w,extra);
const samples=(f,lo,hi,n=100)=>Array.from({length:n+1},(_,i)=>f(lo+(hi-lo)*i/n));
const dashed='stroke-dasharray="6 7"';
function radio(x,y,color=C.white){
 return dot(x,y,6,color)+path(`M${x-15} ${y+30} L${x} ${y+3} L${x+15} ${y+30} M${x-8} ${y+19} h16`,color,2.3)+path(`M${x-10} ${y-10} q-8 10 0 20 M${x+10} ${y-10} q8 10 0 20`,color,2);
}
function launch(){
 const W=dimension(),s=(W-88)/1.35,x=q=>36+q*s,y=116;
 let v=line(x(0),y+39,x(1.31),y+39);
 for(let q=0;q<=1.3;q+=.125)v+=line(x(q),y+36,x(q),y+45,C.grid,1.7);
 v+=radio(x(0),y,C.white)+label(x(0),y+83,'Mira',20);
 [ [.5,'A','½'],[1,'B','1'],[1.25,'C','1¼'] ].forEach(([q,id,val])=>{
   v+=dot(x(q),y,6,C.fire)+label(x(q),y-30,id,24,C.white,'middle')+label(x(q),y+80,val,22,C.fire,'middle')+path(`M${x(q)-8} ${y} h-23 m7 -5 l-7 5 7 5`,C.fire,2);
 });
 return fig(W,225,'Three simultaneous inward pulses from half, one and one and a quarter reference lengths away.',v);
}
// Screen distance is proper separation from mark 2. Ink labels are comoving.
function walkingRuler(minutes, light=false) {
 const W=dimension(), mobile=narrow(), queenX=mobile?46:74;
 const cm=(W-queenX-(mobile?37:68))/20;
 const scale=2**minutes;
 const x=mark=>queenX+(mark-2)*scale*cm;
 const crossed=3*(-Math.expm1(-Math.LN2*minutes))/Math.LN2;
 const top=67, bottom=205, tan='#c6a575', ink='#31281c';
 const time=minutes.toFixed(2);
 let v=label(queenX,33,'Mira',24,C.teal,'middle');
 v+=light?radio(queenX,52,C.teal):antGlyph(queenX,51,C.teal,1.1);
 if(!light) v+=label(W-8,31,time+' min',22,C.white,'end');
 v+=`<rect x="${x(2)-12}" y="${top}" width="${x(12)-x(2)+24}" height="${bottom-top}" rx="3" fill="${tan}"/>`;
 for(let mark=2;mark<=12;mark++){
  const px=x(mark);
  v+=line(px,top+2,px,bottom,ink,1,'opacity=".22"');
  v+=line(px,bottom-9,px,bottom,ink,2);
  if([2,4,7,12].includes(mark)) v+=label(px,bottom+26,mark,21,mark===2?C.teal:C.white,'middle');
 }
 v+=line(queenX,top-4,queenX,bottom,C.ink,3)+line(queenX,top-4,queenX,bottom,C.teal,1.6);
 if(light){
  for(const [mark,id,y] of [[6,'A',94],[10,'B',139],[12,'C',182]]){
   const px=x(mark);
   v+=dot(px,y,5,ink)+path(`M${px-8} ${y} h-20 m6 -5 l-6 5 6 5`,ink,2);
   v+=label(px-1,y-9,id,19,ink,'middle');
  }
 }else{
  for(const [start,y] of [[4,94],[7,137],[12,180]]){
   const px=x(Math.max(2,start-crossed));
   v+=antGlyph(px,y,ink,1);
   const right=start!==12;
   const name=start===4 && start-crossed<=2 ? 'from 4 · arrived' : 'from '+start;
   v+=label(px+(right?17:-17),y-7,name,18,ink,right?'start':'end');
  }
 }
 return fig(W,250,light?'Mira receives at mark 2. Three signals at marks 6, 10 and 12 point toward her.':
  'At '+time+' minutes Queen Mira stays at mark 2. Workers from 4, 7 and 12 are at marks '+
  [4,7,12].map(start=>Math.max(2,start-crossed).toFixed(2)).join(', ')+'.',v);
}
function antGlyph(x,y,color,size){
 return `<g transform="translate(${x} ${y}) scale(${size})" fill="${color}">`+
  path('M-3 -2 l-4 -5 -4 1 M0 -2 l1 -6 3 -1 M3 -2 l6 -4 3 1 M-3 2 l-4 5 -4 -1 M0 2 l1 6 3 1 M3 2 l6 4 3 -1 M-9 -1 l-4 -4 M-9 1 l-4 4',color,1.3)+
  '<circle cx="-7" r="3.3"/><circle cx="-1" r="2.8"/><ellipse cx="6" rx="5.5" ry="3.8"/></g>';
}
function budget(k){
 const W=dimension(),x=q=>38+(W-75)*q,y=100;
 let v=label(x(0),26,'Comoving distance crossed per doubling',narrow()?20:25,C.white)+line(x(0),y,x(1),y,C.grid,3);
 for(let i=0;i<Math.min(k,3);i++){
  let a=1-2**(-i),b=1-2**(-i-1),mid=x((a+b)/2);
  v+=line(x(a)+2,y,x(b)-2,y,i%2===0?C.teal:C.white,12)+label(mid,y-23,['½','¼','⅛'][i],25,i%2===0?C.teal:C.white,'middle');
  if(i===k-1) v+=label(mid,y+43,'a = '+2**i+' → '+2**(i+1),19,C.soft,'middle');
 }
 if(k>=4)v+=line(x(.875)+2,y,x(1),y,C.fire,5,dashed);
 [0,.5,.75,.875,1].forEach(q=>v+=line(x(q),y+12,x(q),y+20,C.soft,1.5));
 v+=label(x(0),y+56,'0',20)+label(x(1),y+56,'1',20,C.soft,'end');
 return fig(W,184,'Distance on a fixed comoving ruler in successive scale-factor doublings. Each segment is half the preceding length.',v);
}
// The launch ruler stays at t=0. Traces accumulate below it in cosmic time.
function rayplot(t=null){
 const W=dimension(),L=narrow()?51:82,R=W-24,T=92,B=300;
 const x=d=>L+d*(R-L)/2.25,y=u=>T+u*(B-T)/1.5;
 const rays=[[.5,'A',C.teal],[1,'B',C.white],[1.25,'C',C.fire]];
 let v=label(L,22,'Distance from Mira / ℓ',21,C.white);
 v+=line(L,T,R,T,C.soft,2)+label(L,T-12,'Mira',19,C.white,'middle');
 for(const d of [0,.5,1,1.25,2]){
  v+=line(x(d),T-4,x(d),T+4,C.soft,2)+label(x(d),T-29,String(d),16,C.soft,'middle');
 }
 if(t!==null){
  v+=line(L,T,L,B,C.soft,2);
  for(const u of [.5,1,1.5]){
   v+=line(L-5,y(u),R,y(u),C.grid,1)+label(L-10,y(u)+5,String(u),16,C.soft,'end');
  }
  v+=label(L,B+29,'Elapsed time × H  ↓',18,C.soft);
 }
 for(const [q,name,col] of rays){
  v+=dot(x(q),T,5,col)+label(x(q),T-10,name,17,col,'middle');
  if(t===null){
   v+=path(`M${x(q)-8} ${T} h-17 m5 -4 -5 4 5 4`,col,2);
   continue;
  }
  const arrived=q<1 && t>=Math.LN2;
  const until=q<1?Math.min(t,Math.LN2):t;
  const point=u=>[x(Math.max(0,1+(q-1)*Math.exp(u))),y(u)];
  const [px,py]=point(until);
  v+=curve(samples(point,0,until),col,3.5)+dot(px,py,5,col);
  if(arrived) v+=`<circle cx="${px}" cy="${py}" r="10" stroke="${col}" fill="none" stroke-width="2"/>`+label(px+15,py+5,'A reaches Mira',18,col);
 }
 return fig(W,342,t===null?'A, B and C emit light toward Mira, from distances 0.5, 1 and 1.25 horizon radii.':'Proper distance increases to the right, elapsed cosmic time increases downwards. The curves begin at the same three launch marks.'+(t>=Math.LN2?' A has arrived at Mira.':''),v);
}
function paperGeometry(planar=false){
 const name=planar?'planar':'global';
 const alt=planar?'The expanding chart fills the red triangle of the conformal diagram. The sloping sides correspond to the boundary cutting the embedded hyperboloid.':'A yellow rectangle shows the full two-dimensional de Sitter spacetime in conformal coordinates. Beside it, the same spacetime forms a hyperboloid with a circular waist.';
 return `<picture class="paper-geometry"><source media="(max-width:680px)" srcset="asplund-${name}-stack.png" width="1104" height="1164"><img src="asplund-${name}.png" width="1692" height="582" alt="${alt}"></picture>`;
}
function causal(which){
 const W=dimension(),H=300,x=q=>40+q*(W-80)/3.3,y=142,center=which?1.96:1.08;
 let v='';
 for(let j=0;j<=20;j++)v+=line(x(j*3.3/20),y-7,x(j*3.3/20),y+7,C.grid,2);
 v+=line(x(0),y,x(3.3),y,C.grid,2)+line(x(center-1),y,x(center+1),y,C.teal,5);
 [center-1,center+1].forEach(q=>v+=line(x(q),y-29,x(q),y+30,C.fire,2,dashed));
 [[1.08,'Mira'],[1.96,'Sol']].forEach(([q,n])=>{v+=radio(x(q),y-43,q===center?C.teal:C.soft)+label(x(q),y-86,n,23,q===center?C.teal:C.soft,'middle')});
 v+=label(x(center),y+68,'One horizon radius each way',20,C.teal,'middle');
 return fig(W,H,'One common spatial slice. The observer’s event horizon is one reference length away in each direction.',v);
}
function clocks(showDrift){
 const center=188, y=163, radius=138, source=center+radius/2;
 let v='';
 for(const k of [.25,.5,.75,1])v+=`<circle cx="${center}" cy="${y}" r="${radius*k}" stroke="${k===1?C.fire:C.grid}" fill="none" stroke-width="${k===1?2:1}" ${k===1?dashed:''}/>`;
 v+=line(source,y,center,y,C.teal,3)+path(`M${center+35} ${y-6} l-10 6 10 6`,C.teal,3);
 v+=dot(center,y,6,C.white)+dot(source,y,7,C.teal);
 v+=label(center-8,y+27,'Mira',21,C.white,'end')+label(source+4,y-18,'held clock',20,C.teal);
 v+=label(source+4,y-43,'r = ½ ℓ',21,C.teal);
 v+=label(center+3,y+54,'inward light',19,C.teal,'middle')+label(center,329,'horizon',20,C.fire,'middle');
 if(showDrift){
  v+=path(`M${source+8} ${y} h68 m-9 -6 9 6 -9 6`,C.white,3);
  v+=label(source+23,y+29,'comoving clock',19,C.white);
 }
 return fig(470,342,'From the emission event halfway to the horizon, light travels inward to Mira. The held clock stays at that radius.'+(showDrift?' A freely comoving clock passes the same event moving radially outward.':''),v);
}
function response(){
 const W=dimension(),L=55,R=W-38,B=192,T=32,x=q=>L+(R-L)*q/4,y=q=>B-(B-T)*q;
 let v=label(L,20,'Excitation / de-excitation rate',19,C.white)+line(L,T,L,B)+line(L,B,R,B);
 [0,1,2,3,4].forEach(q=>v+=label(x(q),B+23,String(q),16,C.soft,'middle'));
 [0,.5,1].forEach(q=>v+=label(L-11,y(q)+5,String(q),16,C.soft,'end'));
 v+=curve(samples(q=>[x(q),y(Math.exp(-q))],0,4),C.teal,4)+dot(x(1),y(Math.exp(-1)),6,C.fire)+label(x(1)+13,y(Math.exp(-1))-10,'0.37',19,C.fire)+label(R,B+50,'Energy gap / thermal energy',18,C.soft,'end');
 return fig(W,248,'Ideal equilibrium detector response. The ratio of upward to downward transitions is exp(−energy gap / thermal energy).',v);
}
function future(end=.46){
 const W=dimension(),L=55,R=W-29,T=49,B=258,x=u=>L+(R-L)*u/3.2,y=q=>B-(B-T)*q/1.8;
 let v=label(L,21,'Comoving distance crossed / ℓ',20,C.white)+line(L,T,L,B)+line(L,B,R,B);
 [0,.5,1,1.25,1.5].forEach(q=>v+=line(L,y(q),R,y(q),q===1.25?C.fire:C.grid,1.2,q===1.25?dashed:'')+label(L-7,y(q)+6,String(q),15,q===1.25?C.fire:C.soft,'end'));
 [0,1,2,3].forEach(u=>v+=label(x(u),B+24,String(u),16,C.soft,'middle'));
 v+=label(R,B+48,'Elapsed time × initial H',17,C.soft,'end');
 const de=u=>1-Math.exp(-u),dust=u=>2*((1+1.5*u)**(1/3)-1);
 v+=curve(samples(u=>[x(u),y(de(u))],0,end),C.teal,4)+curve(samples(u=>[x(u),y(dust(u))],0,end),C.white,3,'stroke-dasharray="8 5"');
 const hit=((1+.625)**3-1)/1.5;
 v+=label(R,y(1.25)-10,'C · 1¼ ℓ',18,C.fire,'end');
 if(end>=hit){
  v+=dot(x(hit),y(1.25),6,C.fire)+label(x(hit)-10,y(1.25)-9,'C reaches Mira',18,C.fire,'end');
 }

 return fig(W,317,'Integrated reach of light in two model futures with identical initial scale factor and expansion rate.',v);
}
function photo(){
 const panels=[
  [9,203,'CTIO 4-m · February 1997','Before discovery'],
  [432,628,'CTIO 4-m · March 1997','Discovery exposure'],
  [854,null,'HST/WFPC2 · April–May 1997','Follow-up with inset']
 ];
 const photos=panels.map(([left,center,date,description])=>{
  const zoom=narrow()&&center!==null;
  const view=zoom?`${center-80} 363 160 116`:`${left} 234 380 380`;
  return `<figure><figcaption>${date}</figcaption><svg viewBox="${view}" role="img" aria-label="${description} of SN 1997ap"><image href="sn1997ap.jpg" width="1280" height="898"/></svg></figure>`;
 }).join('');
 return '<div class="photo">'+photos+'</div>';
}
// Equal 2.5 nm bins from 620 to 800 nm; each trace independently normalized.
// Keck II final extraction sn9784_comb_wcrc.asc, and Wells et al. SN 1989B day −5
// sampled in the observed frame from Perlmutter et al. (1998), Fig. 1.
const keckFlux=[
 0.407, 0.536, 0.421, 0.26, 0.501, 0.613, 0.6, 0.535, 0.714, 0.664, 0.711, 0.524, 0.79,
 0.69, 0.66, 0.478, 0.43, 0.708, 0.413, 0.398, 0.399, 0.439, 0.364, 0.334, 0.319, 0.0,
 0.326, 0.326, 0.289, 0.367, 0.447, 0.443, 0.312, 0.473, 0.609, 0.739, 0.752, 0.956,
 0.74, 0.868, 0.851, 1.0, 0.681, 0.532, 0.669, 0.912, 0.936, 0.901, 0.892, 0.902, 0.832,
 0.874, 0.807, 0.796, 0.466, 0.814, 0.056, 0.475, 0.602, 0.66, 0.629, 0.783, 0.465,
 0.556, 0.755, 0.19, 0.277, 0.09, 0.656, 0.406, 0.688, 0.541
];
const referenceFlux=[
 0.436, 0.466, 0.509, 0.575, 0.624, 0.677, 0.666, 0.666, 0.732, 0.763, 0.745, 0.732,
 0.74, 0.74, 0.729, 0.668, 0.628, 0.601, 0.52, 0.409, 0.282, 0.173, 0.082, 0.029, 0.0,
 0.02, 0.075, 0.115, 0.145, 0.147, 0.159, 0.22, 0.288, 0.384, 0.5, 0.602, 0.681, 0.744,
 0.798, 0.824, 0.775, 0.856, 0.772, 0.654, 0.618, 0.61, 0.657, 0.732, 0.812, 0.906,
 0.967, 0.987, 1.0, 0.96, 0.872, 0.817, 0.763, 0.744, 0.719, 0.654, 0.573, 0.508, 0.455,
 0.399, 0.337, 0.273, 0.23, 0.195, 0.199, 0.253, 0.34, 0.394
];

function keckSpectrum(){
 const W=narrow()?460:700,L=12,R=W-22;
 const x=nm=>L+(nm-620)*(R-L)/180;
 const bands=[[685,690],[758,770]];
 // Bins overlapping a telluric band are omitted from both traces.
 function trace(values,baseline,color){
  let segments=[],points=[];
  for(let i=0;i<values.length;i++){
   const lo=620+i*2.5;
   if(bands.some(([a,b])=>lo<b && lo+2.5>a)){
    if(points.length)segments.push(curve(points,color,2.5));
    points=[];
   }else points.push([x(lo+1.25),baseline-70*values[i]]);
  }
  if(points.length)segments.push(curve(points,color,2.5));
  return segments.join('');
 }
 let v=label(L,22,'SN 1997ap · Keck II',20,C.white);
 for(const [a,b] of bands){
  v+=`<rect x="${x(a)}" y="32" width="${x(b)-x(a)}" height="189" fill="#70716c" opacity=".27"/>`;
 }
 v+=trace(keckFlux,112,C.white);
 v+='<g class="type-ia-reference">'+label(L,141,'SN 1989B · shifted Type Ia reference',19,C.teal)+trace(referenceFlux,221,C.teal)+'</g>';
 v+=line(L,228,R,228,C.soft,1);
 for(const n of [620,660,700,740,780,800])v+=line(x(n),228,x(n),234,C.soft,1)+label(x(n),253,String(n),16,C.soft,'middle');
 v+=label((L+R)/2,281,'Observed wavelength (nm)',19,C.white,'middle');
 return fig(W,290,'Independently scaled flux spectra. Both have a broad depression near 680 nm. Gray bands mark omitted atmospheric oxygen regions.',v);
}
function keckScene(showResult){
 const referenceImage='<figure class="identified-source"><svg viewBox="548 363 160 116" role="img" aria-label="CTIO March discovery exposure, enlarged around SN 1997ap"><image href="sn1997ap.jpg" width="1280" height="898"/></svg><figcaption>CTIO 4-m · March 1997</figcaption></figure>';
 const spectrum='<div id="motion"'+(showResult?'':' data-motion="spectrum"')+'>'+keckSpectrum()+'</div>';
 const caption='Relative flux · gray bands omit Earth’s O₂ absorption.';
 return '<div class="keck-scene">'+sourceIdentifier()+'<div class="keck-pair">'+referenceImage+'<figure>'+spectrum+'<figcaption>'+caption+'</figcaption></figure></div>'+
  '<div class="keck-reading">'+(showResult?redResult():sub('Keck II · 14 March 1997 UT. Compare the broad trough near 680 nm.'))+'</div></div>';
}
function echoDiagram(showReply){
 const W=dimension(),L=narrow()?60:128,R=W-(narrow()?53:118),B=282,T=64,mid=(T+B)/2;
 const tickY=n=>T+(B-T)*2**(-n);
 let v=label(L,23,'Conformal time ↑',20,C.white)+label(R+20,22,'Ticks count doublings',17,C.soft,'end');
 v+=line(L,B,L,T,C.grid,2)+line(R,B,R,T,C.grid,2)+line(L-8,T,R+8,T,C.soft,1.5,dashed);
 v+=label(R,T-9,'future infinity',18,C.soft,'end')+label(L-12,T+5,'∞',18,C.soft,'end');
 for(const n of [0,1,2,3]){
  const y=tickY(n);
  v+=line(L-7,y,L,y,C.soft,1.5)+label(L-12,y+5,String(n),17,C.soft,'end');
 }
 v+=label(L,B+28,'Mira',21,C.white,'middle')+label(R,B+28,'mirror A',21,C.white,'middle');
 v+=label((L+R)/2,B+60,'Comoving separation  ½ ℓ',20,C.soft,'middle');
 function leg(x1,y1,x2,y2,color,style=''){
  const dx=x2-x1,dy=y2-y1,angle=Math.atan2(dy,dx)*180/Math.PI;
  const head=`<g transform="translate(${x1+.57*dx} ${y1+.57*dy}) rotate(${angle})">${path('M-10 -6 L0 0 L-10 6',color,3)}</g>`;
  return line(x1,y1,x2,y2,color,3.5,style)+head;
 }
 v+=leg(L,B,R,mid,C.teal)+dot(L,B,6,C.teal)+dot(R,mid,7,C.teal)+label(R-5,mid+29,'reflected',19,C.teal,'end');
 if(showReply){
  v+=leg(R,mid,L,T,C.fire,dashed)+`<circle cx="${L}" cy="${T}" r="6" fill="${C.ink}" stroke="${C.fire}" stroke-width="2.5"/>`;
  const thirdX=L+(R-L)/4,thirdY=tickY(3);
  v+=line(L+3,thirdY,thirdX,thirdY,C.soft,1.5,dashed)+dot(thirdX,thirdY,5,C.fire);
  v+=label(thirdX+9,thirdY-9,'¼ of return left',17,C.fire);
 }
 return fig(W,355,'Conformal time increases upward. Equal intervals of cosmic proper time, one doubling each, occupy successively half the height. Mira and mirror A have fixed comoving separation of half a horizon unit.'+(showReply?' The inward ray points toward an open endpoint at future infinity.':''),v);
}
