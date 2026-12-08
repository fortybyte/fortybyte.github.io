'use strict';
const C={ink:'#111111',white:'#eeeae3',soft:'#b6b3ac',grid:'#414640',teal:'#8ed8c3',fire:'#ffad69',gold:'#f3d277'};
const narrow=()=>matchMedia('(max-width:680px)').matches;
const dimension=()=>narrow()?480:1000;
const line=(x,y,a,b,stroke=C.grid,w=2,extra='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
const dot=(x,y,r,fill=C.teal)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const label=(x,y,s,size=22,fill=C.soft,anchor='start')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;
const path=(d,color,w=3,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const fig=(w,h,desc,inner)=>`<svg class="visual" role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
const curve=(points,color,w=3,extra='')=>points.length<2?'':path(points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' '),color,w,extra);
const dashed='stroke-dasharray="6 7"';
const fade='stroke-dasharray="3 8"';

/* Shared cosmology: flat model, H0 = 67.36 km/s/Mpc (1/H0 = 14.52 Gyr), Om = 0.315. */
const H0G=1/14.52,OM=0.315,OL=0.685;
const aLCDM=t=>Math.cbrt(OM/OL)*Math.sinh(1.5*Math.sqrt(OL)*H0G*t)**(2/3); // t in Gyr from the Big Bang
const T0=Math.asinh(Math.sqrt(OL/OM))/(1.5*Math.sqrt(OL)*H0G); // ~13.81 Gyr

/* Precomputed future histories, t measured in Gyr from today, a(0)=1. */
const histories={};
function futures(){
 if(histories.rip)return histories;
 let a=1,t=0,pts=[[0,1]];
 while(a<1000&&t<40){ // constant w = -3/2 phantom: eps_de ~ a^{3/2}
  a+=a*H0G*Math.sqrt(OM/a**3+OL*a**1.5)*0.004;t+=0.004;
  if(a<6&&(t-pts[pts.length-1][0]>=0.05||a-pts[pts.length-1][1]>=0.05))pts.push([t,a]);
 }
 histories.rip=pts;histories.tRip=t; // ~22.6 Gyr
 // Toy decaying vacuum: addot/a = H0^2( -Om/2a^3 + OL(1 - t/tau) ), tau tuned so the
 // turnaround lands at the +11 Gyr reported by Luu, Qiu & Tye (2025).
 const tau=2.5;let v=H0G;a=1;t=0;const cr=[[0,1]];let turn=null;
 while(a>0.01&&t<40){
  v+=a*H0G*H0G*(-OM/(2*a**3)+OL*(1-t/tau))*0.002;a+=v*0.002;t+=0.002;
  if(turn===null&&v<0)turn=[t,a];
  if(t-cr[cr.length-1][0]>=0.02||a<=0.012)cr.push([t,a]);
 }
 histories.crunch=cr;
 histories.turn=turn;histories.tCrunch=t; // turnaround ~+10.9, crunch ~+23.1
 return histories;
}

/* ---- Opening: the DESI DR2 measurement ---- */
/* Pixel calibration of the bundled panel (1600 x 1329): w0 = -1 at x=268, w0 = 0 at x=1455;
   wa = 0 at y=97, wa = -3 at y=1130. */
const WX=w0=>268+1187*(w0+1), WY=wa=>97-wa*(1033/3);
function desiPanel(stage){
 let v=`<use href="#desi-source"/>`;
 if(stage>=1){
  v+=`<circle cx="${WX(-1)}" cy="${WY(0)}" r="26" fill="none" stroke="#0e7f63" stroke-width="7"/>`;
  v+=label(WX(-1)+44,WY(0)-30,'constant vacuum',40,'#0e7f63');
 }

 return `<div class="panel"><svg role="img" aria-label="DESI DR2 posterior contours for w0 and wa, with the cosmological-constant point marked where the dashed lines cross" viewBox="0 0 1600 1329">${v}</svg></div>`;
}

/* ---- The dial: one exponent decides how dark energy scales ---- */
function dialFigure(w,stepped=false){
 const W=dimension(),H=narrow()?430:470,L=86,R=W-30,Tp=36,B=H-66;
 const X=la=>L+(R-L)*la/3, Y=le=>B-(B-Tp)*(le+12)/19; // log10 a in [0,3], log10 eps in [-12,7]
 let v=line(L,Tp,L,B)+line(L,B,R,B);
 for(const le of [-12,-6,0,6])v+=line(L-7,Y(le),L,Y(le))+label(L-13,Y(le)+8,le?'10'+sup(le):'1',20,C.soft,'end');
 for(const la of [0,1,2,3])v+=line(X(la),B,X(la),B+7)+label(X(la),B+32,la?'×10'+(la>1?sup(la):''):'today',20,C.soft,'middle');
 v+=label(L-66,Tp-12,'energy density ε/ε₀',21,C.soft);
 v+=label(R,B+56,'scale factor a →',21,C.soft,'end');
 const clipEnd=s=>{ // line le = -s*la from the origin, clipped to the plotted box
  let la=3,le=-s*3;
  if(le>7){le=7;la=7/(-s);}else if(le<-12){le=-12;la=12/s;}
  return [la,le];
 };
 const seg=(s,col,wd,extra='')=>{const[la,le]=clipEnd(s);return curve([[X(0),Y(0)],[X(la),Y(le)]],col,wd,extra);};
 const matter=seg(3,C.white,2.5,dashed)+label(X(2.45),Y(-6.75),'matter a⁻³',21,C.white);
 const radiation=seg(4,C.soft,2,dashed)+label(X(1.72),Y(-8.35),'radiation a⁻⁴',21,C.soft);
 v+=stepped?`<g data-step="1">${matter}</g><g data-step="2">${radiation}</g>`:matter+radiation;
 const s=3*(1+w),[ea,ee]=clipEnd(s);
 v+=seg(s,C.gold,5)+dot(X(ea),Y(ee),8,C.gold);
 return fig(W,H,'Energy density against scale factor on logarithmic axes: matter falls as a cubed, radiation faster, and the dark-energy line tilts with the chosen w.',v);
}
const sup=n=>`<tspan dy="-7" font-size="14">${n}</tspan><tspan dy="7"> </tspan>`;
function dialReading(w){
 const kind=w<-1.001?['grows as the volume grows','warm']:(w>-0.999?['thins away','']:['stays exactly constant','teal']);
 return `w = <b>${w.toFixed(2)}</b> · dark energy ${kind[1]?`<b class="${kind[1]}">${kind[0]}</b>`:kind[0]}`;
}

/* ---- The spine: three futures from the same present ---- */
function fateMap(fraction=1){
 const W=dimension(),H=narrow()?470:520,L=80,R=W-36,Tp=30,B=H-64;
 const h=futures();
 const X=t=>L+(R-L)*(t+14)/40, Y=a=>B-(B-Tp)*a/5.75; // t-t0 in [-14,+26] Gyr, a in [0,4.6]
 let v=line(L,Tp,L,B)+line(L,B,R,B);
 for(const t of [-10,0,10,20])v+=line(X(t),B,X(t),B+7)+label(X(t),B+32,t===0?'now':(t>0?'+':'')+t+' Gyr',20,C.soft,'middle');
 for(const a of [1,2,3,4,5])v+=line(L-7,Y(a),L,Y(a))+label(L-13,Y(a)+8,String(a),20,C.soft,'end');
 v+=label(L-58,Tp-8,'Separation (today = 1)',21,C.soft)+line(L,Y(1),X(0),Y(1),C.grid,1.5,dashed);
 const past=[];for(let t=0.15;t<=T0;t+=0.28)past.push([X(t-T0),Y(aLCDM(t))]);
 past.push([X(0),Y(1)]);
 v+=curve(past,C.white,3.5);
 const lim=fraction*26;
 const fr=[];for(let dt=0;dt<=Math.min(lim,26);dt+=0.3)fr.push([X(dt),Y(aLCDM(T0+dt))]);
 const rip=h.rip.filter(p=>p[0]<=lim&&p[1]<=5.7).map(([t,a])=>[X(t),Y(a)]);
 const crunch=h.crunch.filter(p=>p[0]<=lim).map(([t,a])=>[X(t),Y(a)]);
 for(const [track,col] of [[fr,C.teal],[rip,C.fire],[crunch,C.gold]]){
  v+=curve(track,col,5);
  if(lim<=16.01&&track.length){
   const [x,y]=track[track.length-1];
   v+=`<circle data-trace cx="${x}" cy="${y}" r="5" fill="${col}"/>`;
  }
 }
 v+=dot(X(0),Y(1),8,C.white);
 if(lim>=h.tRip)v+=line(X(h.tRip),Tp,X(h.tRip),B,C.fire,2,dashed)+label(X(h.tRip)-10,Tp+22,'a → ∞',21,C.fire,'end');
 if(lim>=h.tCrunch)v+=label(X(h.tCrunch)+10,Y(0.12),'a → 0',21,C.gold);
 if(lim>=26){
  v+=label(X(18),Y(aLCDM(T0+18))+34,'keeps doubling',21,C.teal,'middle');
  v+=dot(X(h.turn[0]),Y(h.turn[1]),7,C.gold)+label(X(h.turn[0])-14,Y(h.turn[1])-18,'turnaround',20,C.gold,'middle');
 }
 return fig(W,H,'Scale factor against time: one calculated reference history branches at the present into a mint curve that keeps doubling, an orange curve that diverges at a finite future time, and a gold curve that turns around and falls back to zero.',v);
}

/* ---- The long ruler: eras of the far future, eta = log10(time in years) ---- */
const ERAS=[['Stelliferous',8,14,'#28352f'],['Degenerate',14,37.5,'#2e2b26'],['Black Hole',37.5,100,'#232735'],['Dark',100,1e9,'#191922']];
const EVENTS=[ // [eta, row 1..4 above the band, text]
 [10.14,1,'today · η ≈ 10'],
 [14,2,'last stars form, then gutter out'],
 [19.5,3,'galaxies evaporate their stars'],
 [30,4,'central black holes swallow what remains'],
 [37,1,'protons decay'],
 [65,2,'last stellar black holes evaporate'],
 [98,3,'last galactic black holes evaporate'],
];
function eraRuler(eta=106,extended=false){
 const W=dimension(),H=460,L=30,R=W-30,hi=extended?145:106;
 const X=e=>L+(R-L)*(e-8)/(hi-8);
 const bt=330,bh=46;
 let v='';
 for(const[name,a,b,col]of ERAS){
  const x1=X(a),x2=X(Math.min(b,hi));
  v+=`<rect x="${x1}" y="${bt}" width="${x2-x1}" height="${bh}" fill="${col}"/>`;
  if(!(extended&&x2-x1<80))v+=label((x1+x2)/2,bt+bh+64,name,21,C.soft,'middle');
 }
 for(const e of [20,40,60,80,100,...(extended?[120,140]:[])])
  v+=line(X(e),bt+bh,X(e),bt+bh+6,C.grid,1.5)+label(X(e),bt+bh+30,'10'+sup(e)+'yr',18,'#7a7a72','middle');
 const rowY=r=>bt-28-(r-1)*52;
 for(const[e,row,text]of EVENTS){
  if(e>hi)continue;
  const surfaced=Math.max(0,Math.min(1,(eta-e)/1.5)); // labels surface as the cursor passes
  const o=extended?1:surfaced*(1-0.78*Math.max(0,Math.min(1,(eta-e-3)/6))); // then recede once the cursor moves on
  if(o===0)continue;
  const y=rowY(row),end=e>hi-16;
  v+=`<g opacity="${o.toFixed(2)}">`+line(X(e),bt,X(e),y,C.gold,2)+label(X(e)+(end?-6:6),y-8,text,20,C.white,end?'end':'start')+'</g>';
 }
 if(extended){
  const y=rowY(4);
  v+=line(X(139),bt,X(139),y,'#b89ae0',3);
  v+=label(X(139)-6,y-8,'expected vacuum decay · 10¹³⁹ yr',21,'#b89ae0','end');
  v+=label((X(106)+X(145))/2,bt+bh/2+7,'…',22,'#6a6a64','middle');
 }
 if(eta<=hi)v+=path(`M${X(eta)} ${bt-4} l-9 -16 h18 z`,C.gold,2,`fill="${C.gold}"`);
 return fig(W,H,'A logarithmic ruler of future time in years, divided into the Stelliferous, Degenerate, Black Hole and Dark eras, with labeled events lighting up as the cursor passes them.',v);
}
function etaReading(eta){
 const yrs=eta<12?Number((10**(eta-9)).toPrecision(2))+' billion years':'10'+String(Math.round(eta)).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')+' years';
 return `η = <b>${eta.toFixed(1)}</b> · ${yrs}`;
}

/* ---- The countdown: unbinding before a Big Rip (w = −3/2, Caldwell et al. Table I) ---- */
const RIPEVENTS=[ // [log10 seconds before the rip, name, time-before label]
 [16.5,'galaxy clusters','1 Gyr before'],
 [15.28,'the Milky Way','60 Myr before'],
 [6.9,'the Solar System','3 months before'],
 [3.26,'the Earth','30 minutes before'],
 [-19,'atoms','10⁻¹⁹ s before'],
];
function glyph(i,x,y,s,dispersed){
 const c=dispersed?C.fire:C.white,d=dispersed?2:0;
 const parts={
  0:[[0,0],[14,-8],[-13,-10],[8,12],[-10,9],[2,-16]].map(([a,b])=>dot(x+a*(1+d),y+b*(1+d),3.4,c)).join(''),
  1:dispersed?path(`M${x-22} ${y}h10 M${x-4} ${y}h8 M${x+12} ${y}h10`,c,3):`<ellipse cx="${x}" cy="${y}" rx="22" ry="8" fill="none" stroke="${c}" stroke-width="3"/>`+dot(x,y,4.5,c),
  2:dispersed?dot(x-16,y-6,3,c)+dot(x+14,y+8,2.4,c)+dot(x+4,y-12,2,c)+dot(x,y,5,c):`<circle cx="${x}" cy="${y}" r="16" fill="none" stroke="${c}" stroke-width="2.4"/>`+dot(x,y,5,c)+dot(x+16,y,3,c),
  3:dispersed?path(`M${x-9} ${y-9}l-7 -7 M${x+9} ${y-9}l7 -7 M${x-9} ${y+9}l-7 7 M${x+9} ${y+9}l7 7`,c,3.4)+`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${c}" stroke-width="3"/>`:`<circle cx="${x}" cy="${y}" r="13" fill="${c}"/>`,
  4:dispersed?dot(x,y,3,c)+dot(x-15,y+4,2.2,c)+dot(x+13,y-7,2.2,c):`<ellipse cx="${x}" cy="${y}" rx="17" ry="6.5" fill="none" stroke="${c}" stroke-width="2.2" transform="rotate(-30 ${x} ${y})"/><ellipse cx="${x}" cy="${y}" rx="17" ry="6.5" fill="none" stroke="${c}" stroke-width="2.2" transform="rotate(30 ${x} ${y})"/>`+dot(x,y,3.4,c),
 };
 return parts[i];
}
const RIPICONS=['countdown-cluster','countdown-milkyway','countdown-solarsystem','countdown-earth','countdown-atom'];
// Rendered once per visit; updateRipCountdown mutates it each frame so the <image> elements persist (recreating them strobes).
function ripCountdown(){
 const W=dimension(),H=narrow()?460:450,L=44,R=W-44,B=H-58;
 const lo=17.4,hiNeg=-20; // log10 seconds remaining, sweeping left to right
 const X=ls=>L+(R-L)*(lo-ls)/(lo-hiNeg);
 let v='<defs><clipPath id="ripclip"><circle cx="0" cy="0" r="40"/></clipPath></defs>'+line(L,B,R,B);
 for(const ls of [15,10,5,0,-5,-10,-15])v+=line(X(ls),B,X(ls),B+7,C.grid,1.5)+label(X(ls),B+30,'10'+sup(ls)+'s',18,'#7a7a72','middle');
 v+=label(L,B+54,'time remaining before the rip →',20,C.soft);
 RIPEVENTS.forEach(([ls,name,when],i)=>{
  const x=X(ls),gy=B-112-(i%2)*96;
  v+=`<g class="rip-event" data-ls="${ls}">`
   +`<line class="rip-line" x1="${x}" y1="${B}" x2="${x}" y2="${gy+44}" stroke="${C.grid}" stroke-width="2"/>`
   +`<g transform="translate(${x} ${gy})" clip-path="url(#ripclip)"><image class="rip-icon" href="media/${RIPICONS[i]}.jpg" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid slice"/></g>`
   +`<circle class="rip-ring" cx="${x}" cy="${gy}" r="40.75" fill="none" stroke="#3a3a36" stroke-width="1.5"/>`
   +`<g class="rip-debris" style="display:none">${glyph(i,x,gy,1,true)}</g>`
   +`<text class="rip-name" x="${x}" y="${gy-68}" fill="${C.soft}" font-size="20" text-anchor="middle">${name}</text>`
   +label(x,gy-48,when,18,'#7a7a72','middle')
   +'</g>';
 });
 v+=`<path id="rip-cursor" data-l="${L}" data-r="${R}" d="M${L} ${B+2} l-9 16 h18 z" fill="${C.fire}" stroke="${C.fire}" stroke-width="2" stroke-linejoin="round"/>`;
 return fig(W,H,'A countdown axis of time remaining before the Big Rip on shrinking logarithmic steps: clusters, the Milky Way, the Solar System, the Earth and atoms unbind in turn as the cursor sweeps right.',v);
}
function updateRipCountdown(fraction){
 const cur=document.getElementById('rip-cursor');if(!cur)return;
 const L=+cur.dataset.l,R=+cur.dataset.r,lo=17.4,hiNeg=-20;
 const cursor=lo-fraction*(lo-hiNeg);
 cur.setAttribute('transform',`translate(${(R-L)*fraction} 0)`);
 for(const g of document.querySelectorAll('.rip-event')){
  const gone=+g.dataset.ls>=cursor;
  g.querySelector('.rip-line').setAttribute('stroke',gone?C.fire:C.grid);
  g.querySelector('.rip-icon').setAttribute('opacity',gone?0.16:1);
  g.querySelector('.rip-ring').setAttribute('stroke',gone?C.fire:'#3a3a36');
  g.querySelector('.rip-debris').style.display=gone?'':'none';
  g.querySelector('.rip-name').setAttribute('fill',gone?C.fire:C.soft);
 }
}

/* ---- The classic crunch: closed matter universe (cycloid) ---- */
function cycloid(){
 const W=narrow()?440:760,H=narrow()?300:340,L=56,R=W-30,Tp=30,B=H-56;
 const X=u=>L+(R-L)*u/(2*Math.PI),Y=a=>B-(B-Tp)*a/2.15;
 const pts=[];for(let th=0.02;th<=2*Math.PI;th+=0.05)pts.push([X(th-Math.sin(th)),Y(1-Math.cos(th))]);
 let v=line(L,Tp,L,B)+line(L,B,R,B)+curve(pts,C.gold,4.5);
 v+=label(L-8,Tp+6,'a',21,C.soft,'end')+label((L+R)/2,B+30,'time →',21,C.soft,'middle');
 v+=dot(X(Math.PI),Y(2),7,C.gold)+label(X(Math.PI),Y(2)-16,'turnaround',20,C.gold,'middle');
 v+=label(X(0.25),B+30,'bang',20,C.soft,'middle')+label(X(2*Math.PI-0.25),B+30,'crunch',20,C.soft,'middle');
 return fig(W,H,'Scale factor of a closed matter universe: a symmetric arch from Big Bang through turnaround to Big Crunch.',v);
}

/* ---- The modern crunch: decaying dark energy, with the sky warming on the way down ---- */
function crunchScene(fraction=1){
 const W=dimension(),H=narrow()?460:500,L=80,R=W-36,Tp=32,B=H-64;
 const h=futures(),lim=fraction*h.tCrunch;
 const X=t=>L+(R-L)*(t+14)/40,Y=a=>B-(B-Tp)*a/2.1;
 let v=line(L,Tp,L,B)+line(L,B,R,B);
 for(const t of [-10,0,10,20])v+=line(X(t),B,X(t),B+7)+label(X(t),B+32,t===0?'now':(t>0?'+':'')+t+' Gyr',20,C.soft,'middle');
 for(const a of [1,2])v+=line(L-7,Y(a),L,Y(a))+label(L-13,Y(a)+8,String(a),20,C.soft,'end');
 v+=label(L-58,Tp-8,'scale factor a',21,C.soft);
 const past=[];for(let t=0.4;t<=T0;t+=0.3)past.push([X(t-T0),Y(aLCDM(t))]);
 past.push([X(0),Y(1)]);
 v+=curve(past,C.white,3);
 const seg=h.crunch.filter(p=>p[0]<=lim);
 v+=curve(seg.map(([t,a])=>[X(t),Y(a)]),C.gold,5);
 v+=dot(X(0),Y(1),7,C.white);
 if(lim>=h.turn[0])v+=dot(X(h.turn[0]),Y(h.turn[1]),7,C.gold)+label(X(h.turn[0]),Y(h.turn[1])-20,'turnaround · +11 Gyr',20,C.gold,'middle');
 const cur=seg[seg.length-1]??[0,1];
 v+=dot(X(cur[0]),Y(cur[1]),7,C.fire);
 // Wien peak per unit wavelength. Its physical wavelength scales with the same a as the curve.
 const wavelength=1063*cur[1],sx=um=>L+(R-L)*(Math.log10(um)-1)/(Math.log10(2200)-1),sy=H+43;
 v+=line(L,sy,R,sy,C.grid,2)+label(L,H+14,'CMB peak wavelength',21,C.soft);
 for(const [um,name] of [[10,'10 μm'],[100,'100 μm'],[1000,'1 mm']]){
   v+=line(sx(um),sy-7,sx(um),sy+7,C.soft,1.5)+label(sx(um),sy+28,name,18,C.soft,um===10?'start':'middle');
 }
 v+=dot(sx(Math.max(10,wavelength)),sy,7,C.teal);
 return fig(W,H+78,'Scale factor and CMB peak wavelength for a toy decaying-dark-energy model: a reference ΛCDM past, a turnaround eleven billion years from now, then contraction back toward zero.',v);
}
function crunchReading(fraction){
 const h=futures(),lim=fraction*h.tCrunch;
 const seg=h.crunch.filter(p=>p[0]<=lim),cur=seg[seg.length-1]??[0,1];
 const T=2.725/Math.max(cur[1],0.011);
 return `t = <b>${cur[0]<0.05?'now':'+'+cur[0].toFixed(1)+' Gyr'}</b> · sky temperature ${T<10?T.toFixed(2):Math.round(T)} K${T>200?' — <b>approaching room temperature, everywhere, and still rising</b>':''}`;
}

/* ---- Vacuum decay: the potential and the bubble ---- */
function vacuumScene(fraction=1){
 const W=dimension(),H=narrow()?420:440;
 const L=70,mid=W*0.54,Tp=36,B=H-60;
 const X=u=>L+(mid-110-L)*u,Y=p=>B-40-(B-70-Tp)*p;
 // Hand-drawn schematic: a shallow bowl (our vacuum), a barrier, then a deep descent.
 let v=path(`M${X(0)} ${Y(0.62)} C ${X(0.03)} ${Y(0.44)} ${X(0.06)} ${Y(0.40)} ${X(0.11)} ${Y(0.43)} C ${X(0.19)} ${Y(0.50)} ${X(0.25)} ${Y(0.64)} ${X(0.34)} ${Y(0.64)} C ${X(0.44)} ${Y(0.64)} ${X(0.52)} ${Y(0.45)} ${X(0.62)} ${Y(0.32)} C ${X(0.74)} ${Y(0.17)} ${X(0.86)} ${Y(0.08)} ${X(0.97)} ${Y(0.045)}`,C.white,4);
 v+=dot(X(0.075),Y(0.407),8,C.teal)+label(X(0.1),Y(0.407)+34,'our vacuum · 125 GeV Higgs',20,C.teal);
 v+=label(X(0.34),Y(0.72),'barrier',20,C.soft,'middle');
 v+=label(X(0.97),Y(0.12),'deeper vacuum (schematic)',20,C.fire,'end');
 v+=label(L,B+34,'Higgs field strength →',20,C.soft);
 v+=label(L-14,Tp-10,'energy of empty space',21,C.soft);
 const cx=mid+(W-60-mid)/2,cy=(Tp+B)/2+6;
 const radius=4+128*fraction,observer=cx+105;
 v+=line(cx,cy,observer,cy,C.grid,1,dashed);
 v+=`<circle cx="${cx}" cy="${cy}" r="${radius}" fill="#b89ae0" fill-opacity=".10" stroke="#b89ae0" stroke-width="3"/>`;
 v+=dot(cx,cy,4,'#b89ae0')+dot(observer,cy,6,radius>=105?'#b89ae0':C.white);
 v+=label(observer,cy+34,'observer',19,C.soft,'middle')+label(cx,cy+165,'bubble wall',21,'#b89ae0','middle');
 return fig(W,H,'Left: a schematic Higgs potential with our vacuum behind a barrier and a deeper vacuum beyond it. Right: a single bubble wall expands to reach a marked observer.',v);
}

/* ---- One pointing: Roman takes the Abell 3128 exposure (schematic, not to scale) ---- */
function observeSvg(f){
 let v='';
 for(let i=0;i<110;i++){const x=(i*137.3)%1280,y=(i*211.7)%720,r=0.7+((i*53)%100)/125;
  v+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#cfccc5" opacity="${(0.22+((i*29)%50)/130).toFixed(2)}"/>`;}
 const fade=Math.min(1,f/.15), bob=6*Math.sin(2*Math.PI*f);
 const ax=879, ay=418+bob*0.56;
 const u=Math.max(0,Math.min(1,(f-.15)/.2));
 const img=Math.max(0,Math.min(1,(f-.78)/.22));
 if(u>0){
  const p=(tx,ty)=>[(ax+(tx-ax)*u).toFixed(1),(ay+(ty-ay)*u).toFixed(1)];
  const[p1x,p1y]=p(600,140),[p2x,p2y]=p(600,492);
  v+=`<polygon points="${ax},${ay.toFixed(1)} ${p1x},${p1y} ${p2x},${p2y}" fill="${C.gold}" opacity="${(0.14-0.09*img).toFixed(3)}"/>`;
 }
 let chips='';
 for(let i=0;i<18;i++){
  if(f<=.3+.025*i)continue;
  const r=Math.floor(i/6),c=i%6;
  const x=94+c*84, y=152+r*110+3*Math.pow(c-2.5,2);
  chips+=`<rect x="${x}" y="${y.toFixed(1)}" width="74" height="100" rx="3" fill="none" stroke="${C.gold}" stroke-width="1.6"/>`;
 }
 if(chips)v+=`<g opacity="${(1-0.75*img).toFixed(2)}">${chips}</g>`;
 if(img>0)v+=`<g opacity="${img.toFixed(2)}"><use href="#abell-source" transform="translate(80 140) scale(0.40625)"/></g>`;
 v+=`<g opacity="${fade.toFixed(2)}"><use href="#craft-source" transform="translate(610 ${(210+bob).toFixed(1)}) scale(0.56)"/></g>`;
 if(img>0)v+=label(80,126,'Abell 3128 · one pointing, eighteen detectors',20,C.soft,'start');
 return `<svg viewBox="0 0 1280 720" role="img" aria-label="Illustration of the Roman spacecraft taking the Abell 3128 exposure: a beam opens onto the eighteen-detector footprint and the real image appears inside it">${v}</svg>`;
}
