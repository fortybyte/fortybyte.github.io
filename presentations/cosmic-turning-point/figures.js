'use strict';
const matter=.315, vacuum=.685, H0=67.4;
const atTurn=Math.cbrt(matter/(2*vacuum));
const age=a=>2*(3.085677581e19/3.15576e16/H0)/(3*Math.sqrt(vacuum))*Math.asinh(Math.sqrt(vacuum/matter)*a**1.5);
const hubble=a=>H0*Math.sqrt(matter/a**3+vacuum);
const mint='#95dacf',amber='#ffbd77',ink='#efece6',dim='#b8b9b6';
const math=(tex,size='')=>'<div class="math '+size+'" data-tex="'+tex+'"></div>';
const line=(x,y,x2,y2,color='#454745',width=1)=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"/>`;
const label=(x,y,s,c=dim,align='start',size=16)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${align}" font-size="${size}">${s}</text>`;
const dot=(x,y,c,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const svg=(w,h,alt,content)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${content}</svg>`;
function photo(){
 return '<div class="exposures">'+[[9,'February · CTIO'],[432,'March · CTIO'],[854,'April–May · Hubble']].map(([x,s])=>`<figure><div class="crop"><img draggable="false" src="sn1997ap.jpg" alt="SN 1997ap field, ${s}" style="left:${-100*x/380}%"></div><figcaption>${s}</figcaption></figure>`).join('')+'</div>';
}
function balance(a){
 const m=matter/a**3,v=2*vacuum;
 const rows=[[m,'Matter',mint],[v,'Cosmological constant',amber]];
 return '<figure class="density-bars"><figcaption>Opposing terms in units of today’s critical density</figcaption><div class="bars">'+rows.map(([n,s,c])=>`<div><div class="barlabel"><span>${s}</span><b style="color:${c}">${n.toFixed(2)}</b></div><div class="track"><div style="background:${c};width:${100*n/3.6}%"></div></div></div>`).join('')+'</div></figure>';
}
function volumeComparison(){
 const w=narrow()?410:950, start=narrow()?49:86, span=w-2*start;
 let rows=photoMask();
 for(const [a,y] of [[.5,42],[1,142]]){
  const end=start+a*span;
  rows+=line(start,y,end,y,mint,1.5);
  rows+='<g transform="translate('+start+' '+y+')">'+galaxyPhoto('ngc1309',86,73)+'</g>';
  rows+='<g transform="translate('+end+' '+y+')">'+galaxyPhoto('ngc5584',70,74)+'</g>';
  rows+=label((start+end)/2,y+25,(100*a)+' Mpc',ink,'middle',16);
 }
 return '<figure class="viz">'+svg(w,194,'Same two Hubble galaxy portraits at calculated separations of 50 and 100 Mpc.',rows)+'</figure>';
}

// Selected Table 2 values underlying Busca et al. (2013), Fig. 21.
// Each row gives z, H(z)/(1+z), and its quoted uncertainty in km/s/Mpc.
const buscaRates = [
 [2.30,67.8,2.4], [.73,56.2,4.0], [.60,54.9,3.8], [.57,58.8,2.9],
 [.44,57.4,5.4], [.35,60.8,3.6], [0,73.8,2.5]
];
const firstScale=1/(1+buscaRates[0][0]);
const historyAges=[age(firstScale),age(atTurn),age(1)];
const distanceToday=100;
const speedAt=a=>distanceToday*a*hubble(a);
function scaleAtTime(t){
 // Invert the analytic flat matter-plus-vacuum age used throughout the lecture.
 return (Math.sinh(t*Math.asinh(Math.sqrt(vacuum/matter))/age(1))/Math.sqrt(vacuum/matter))**(2/3);
}
function historyGeometry(){
 const width=narrow()?410:960, height=narrow()?425:440;
 const left=narrow()?53:75,right=width-37,top=narrow()?161:211,bottom=height-54;
 const x=t=>left+(t-historyAges[0])/(historyAges[2]-historyAges[0])*(right-left);
 const y=v=>bottom-(v-4800)/(7900-4800)*(bottom-top);
 return {width,height,left,right,top,bottom,x,y};
}
function galaxyPhoto(file,w,h){
 return `<svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" viewBox="0 0 100 100" preserveAspectRatio="none"><image href="${file}.jpg" width="100" height="100" preserveAspectRatio="none" mask="url(#portrait-edge)"/></svg>`;
}
function photoMask(){
 return '<defs><radialGradient id="soft-edge"><stop offset="62%" stop-color="white"/><stop offset="100%" stop-color="black"/></radialGradient><mask id="portrait-edge" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1"><rect width="1" height="1" fill="url(#soft-edge)"/></mask></defs>';
}
function historyGraphic(withPair=true){
 const {width,height,left,right,top,bottom,x,y}=historyGeometry();
 const mobile=narrow(), cy=mobile?65:90;
 const wA=mobile?85:167,wB=mobile?70:134;
 const leftPhoto=mobile?48:98,rightPhoto=width-leftPhoto;
 let shapes=photoMask()+line(leftPhoto,cy,rightPhoto,cy,'#333');
 shapes+=`<line id="separation" y1="${cy}" y2="${cy}" stroke="${mint}" stroke-width="1.5"/>`;
 shapes+=`<g id="galaxy-A">${galaxyPhoto('ngc1309',wA,wA*0.93)}${label(0,mobile?52:92,'NGC 1309',dim,'middle',14)}</g>`;
 shapes+=`<g id="galaxy-B">${galaxyPhoto('ngc5584',wB,wB*1.13)}${label(0,mobile?52:92,'NGC 5584',dim,'middle',14)}</g>`;
 if(!withPair)shapes='';
 shapes+=label(left,top-10,'Recession speed (km/s)',ink,'start',17);
 for(const v of [5000,6000,7000]){
  shapes+=line(left,y(v),right,y(v))+label(left-7,y(v)+5,v.toLocaleString('en-US'),dim,'end',14);
 }
 shapes+=line(left,bottom,right,bottom);
 for(const t of [3,6,9,12,historyAges[2]]){
  shapes+=line(x(t),bottom,x(t),bottom+5)+label(x(t),bottom+23,t===historyAges[2]?'Today':t,dim,'middle',15);
 }
 shapes+=label((left+right)/2,height-4,'Cosmic age (billion years)',ink,'middle',17);
 const pts=Array.from({length:220},(_,i)=>{
  const a=firstScale+(1-firstScale)*i/219;
  return x(age(a))+','+y(speedAt(a));
 }).join(' ');
 shapes+=`<polyline points="${pts}" fill="none" stroke="${mint}" stroke-width="3.5"/>`;
 for(const [z,rate,e] of buscaRates){
  const px=x(age(1/(1+z))),hi=y((rate+e)*distanceToday),lo=y((rate-e)*distanceToday);
  shapes+=line(px,hi,px,lo,amber,1.6)+line(px-4,hi,px+4,hi,amber)+line(px-4,lo,px+4,lo,amber)+dot(px,y(rate*distanceToday),amber,3.5);
 }
 shapes+='<line id="speed-tangent" stroke="'+ink+'" stroke-width="2.4"/>';
 shapes+='<line id="time-cursor" stroke="'+ink+'" stroke-dasharray="3 4" y1="'+top+'" y2="'+bottom+'"/><circle id="at-speed" r="6" stroke="'+ink+'" stroke-width="2" fill="#111"/>';
 if(!withPair){
  const cropY=top-30;
  return `<svg viewBox="0 ${cropY} ${width} ${height-cropY}" role="img" aria-label="Expansion history with the tangent at the selected age">${shapes}</svg>`;
 }
 return svg(width,height,'Two observed supernova-host portraits with a calculated separation above their recession speed against cosmic age. A time cursor marks the current model speed. Orange measurements have uncertainty bars.',shapes);
}
function historySlide(){
 return '<p class="history-question">What caused the universe to start expanding faster?</p>'+
 '<figure class="history-figure">'+historyGraphic()+'<figcaption><span class="cool">━ Estimated history</span> · <span class="warm">● Measurements</span></figcaption></figure>'+
 '<div class="history-readout"><span id="clock-read"></span><span id="distance-read"></span><span id="speed-read"></span></div>';
}
function paintHistory(t){
 const {width}=historyGeometry();
 const left=narrow()?48:98, cy=narrow()?65:90;
 const a=scaleAtTime(t),v=speedAt(a),pos=left+a*(width-2*left);
 const get=id=>document.getElementById(id);
 get('galaxy-A').setAttribute('transform','translate('+left+' '+cy+')');
 get('galaxy-B').setAttribute('transform','translate('+pos+' '+cy+')');
 get('separation').setAttribute('x1',left);
 get('separation').setAttribute('x2',pos);
 paintCurvePoint(a);
 get('clock-read').textContent=t.toFixed(1)+' billion years';
 get('distance-read').textContent=(a*distanceToday).toFixed(1)+' Mpc apart';
 get('speed-read').textContent=Math.round(v).toLocaleString('en-US')+' km/s';
}

function paintCurvePoint(a){
 const {x,y}=historyGeometry(), t=age(a), speed=speedAt(a);
 // d(v)/dt = D0 H0² (ΩΛ a − Ωm / (2a²)), converted to km/s per Gyr.
 const slope=distanceToday*H0**2*(vacuum*a-matter/(2*a*a))*3.15576e16/3.085677581e19;
 const tangent=document.querySelector('#speed-tangent');
 const t1=Math.max(historyAges[0],t-.85),t2=Math.min(historyAges[2],t+.85);
 tangent.setAttribute('x1',x(t1));tangent.setAttribute('x2',x(t2));
 tangent.setAttribute('y1',y(speed+(t1-t)*slope));tangent.setAttribute('y2',y(speed+(t2-t)*slope));
 const cursor=document.querySelector('#time-cursor'),point=document.querySelector('#at-speed');
 cursor.setAttribute('x1',x(t));cursor.setAttribute('x2',x(t));
 point.setAttribute('cx',x(t));point.setAttribute('cy',y(speed));
}
function balanceSlide(){
 return '<figure class="linked-curve">'+historyGraphic(false)+'</figure><div id="motion">'+balance(.5)+'</div>'+
 '<div class="balance-controls"><label class="control">Scale factor <output id="aRead" for="epoch"></output><input type="range" id="epoch" min=".45" max="1" step=".001" aria-label="Scale factor"></label><p class="balance-answer">Acceleration is zero.</p></div>';
}
