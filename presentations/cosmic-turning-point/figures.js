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
 return '<div class="bars">'+rows.map(([n,s,c])=>`<div><div class="barlabel"><span>${s}</span><b style="color:${c}">${n.toFixed(2)}</b></div><div class="track"><div style="background:${c};width:${100*n/3.6}%"></div></div></div>`).join('')+'</div>';
}
function curve(mode){
 const w=narrow()?410:920,h=narrow()?292:300,L=51,R=w-24,T=34,B=h-57;
 const x=a=>L+(age(a)-age(.25))/(age(1)-age(.25))*(R-L);
 const speed=mode==='speed';
 const val=a=>speed?a*hubble(a)*100:hubble(a);
 const min=speed?5500:0,max=speed?8100:330;
 const y=n=>B-(n-min)/(max-min)*(B-T);
 let marks=label(L,T-13,speed?'Pair’s recession speed (km/s)':'Hubble parameter (km/s/Mpc)',ink);
 for(const tick of speed?[5600,6200,6800,7400,8000]:[0,100,200,300]){
  marks+=line(L,y(tick),R,y(tick))+label(L-6,y(tick)+5,tick,dim,'end',14);
 }
 for(const a of [.25,atTurn,1])marks+=line(x(a),B,x(a),B+5)+label(x(a),B+23,age(a).toFixed(1),dim,'middle');
 marks+=label((L+R)/2,h-4,'Cosmic age (billion years)',dim,'middle');
 const points=Array.from({length:221},(_,i)=>{const a=.25+i*.75/220;return x(a)+','+y(val(a));}).join(' ');
 marks+=`<polyline points="${points}" fill="none" stroke="${mint}" stroke-width="4"/>`;
 marks+=line(x(atTurn),y(val(atTurn)),x(atTurn),B,amber)+dot(x(atTurn),y(val(atTurn)),amber);
 return svg(w,h,speed?'Recession speed falls to 5,919 km/s at age 7.7 billion years, then rises to 6,740.':'Hubble parameter declines through the transition and reaches 67.4 today.',marks);
}
function pairRuler(){
 const W=narrow()?410:860,L=28,R=W-45;
 const rows=[[.5,43,'Half today’s scale'],[1,123,'Today']];
 let marks='';
 for(const [a,y,s] of rows){
  const end=L+a*(R-L);marks+=label(L,y-15,s,dim)+line(L,y,end,y,mint,3)+dot(L,y,ink)+dot(end,y,mint)+label(end,y+25,(100*a)+' Mpc',ink,'middle',16);
 }
 return '<figure class="viz">'+svg(W,155,'Same comoving pair, 50 Mpc separation at half scale and 100 Mpc today.',marks)+'</figure>';
}
function cubeDiagram(){
 const box=(x,y,side,n)=>{
  const dx=side*.32,dy=-side*.32;
  let g='';
  for(let k=0;k<=n;k++){
   const u=side*k/n;
   g+=line(x+u,y,x+u,y+side,mint)+line(x,y+u,x+side,y+u,mint);
   g+=line(x+u,y,x+u+dx,y+dy,mint)+line(x+side,y+u,x+side+dx,y+u+dy,mint);
   g+=line(x+dx*k/n,y+dy*k/n,x+side+dx*k/n,y+dy*k/n,mint);
   g+=line(x+side+dx*k/n,y+dy*k/n,x+side+dx*k/n,y+side+dy*k/n,mint);
  }
  return g;
 };
 return '<figure class="viz">'+svg(510,190,'A cube twice as wide, tall, and deep has eight times the volume.',box(34,93,56,1)+box(283,39,112,2)+label(76,178,'1 volume',ink,'middle',18)+label(356,178,'8 volumes',ink,'middle',18)+label(182,102,'× 2 in length',dim,'middle',16))+'</figure>';
}
