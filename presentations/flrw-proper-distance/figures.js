'use strict';
const ink='#111111', paper='#f2efe9', muted='#b8b9b6', grid='#404442', aqua='#95dacf', amber='#ffbd77';
const line=(x1,y1,x2,y2,color,width=2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,color)=>`<circle cx="${x}" cy="${y}" r="6.5" fill="${color}" stroke="${ink}" stroke-width="2"/>`;
const label=(x,y,value,color=muted,anchor='start',size=17)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-family="Fira,sans-serif" font-size="${size}">${value}</text>`;
const svg=(w,h,desc,inside,cls='')=>`<figure class="${cls}"><svg role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}">${inside}</svg></figure>`;
// Cosmic time is linear. On a dust-only light path, chi/chi_g = 2[1-(t/t0)^(1/3)] for z=3.
function spacetime(mode){
 const x=u=>85+326*u, y=t=>270-210*t;
 const now=y(1),then=y(1/8);
 let s=label(18,22,'Cosmic time ↑')+line(x(0),40,x(0),277,muted)+line(x(1),40,x(1),277,muted);
 for(const u of [.25,.5,.75])s+=line(x(u),40,x(u),277,grid,1,'3 6');
 s+=label(x(0),307,'Observer',paper,'middle',19)+label(x(1),307,'Galaxy',paper,'middle',19);
 s+=label(250,339,'Comoving position →',muted,'middle');
 const slice=(Y,text,color)=>line(x(0),Y,x(1),Y,color,3)+dot(x(0),Y,color)+dot(x(1),Y,color)+label(x(.48),Y-10,text,color,'middle');
 if(mode==='photon'||mode==='both'){
  let points=[];
  for(let i=0;i<=120;i++){let t=.125+.875*i/120;points.push([x(2*(1-Math.cbrt(t))),y(t)].join(','));}
  s+=`<polyline points="${points.join(' ')}" fill="none" stroke="${aqua}" stroke-width="4"/>`;
  const t=.47, p=x(2*(1-Math.cbrt(t))),q=y(t);
  s+=`<path d="M ${p+12} ${q+3} L ${p} ${q} L ${p+3} ${q+12}" fill="none" stroke="${aqua}" stroke-width="3"/>`;
  if(mode==='photon')s+=label(x(.52),y(.6),'Incoming light',aqua)+label(x(1)-8,then+22,'Emission',paper,'end')+label(x(0)+12,now-8,'Reception today',paper);
  s+=dot(x(1),then,aqua)+dot(x(0),now,aqua);
 }
 if(['slice','cell','both'].includes(mode))s+=slice(now,'Today',amber);
 if(mode==='both')s+=slice(then,'At emission',amber);
 if(mode==='cell')s+=line(x(.25),now,x(.5),now,paper,7)+dot(x(.25),now,paper)+dot(x(.5),now,paper);
 return svg(495,350,'Worldlines of an observer and a comoving galaxy. '+({slice:'A horizontal line joins simultaneous events today.',cell:'A small segment is highlighted on the constant-time path.',photon:'An incoming light ray connects emission at the galaxy to reception today.',both:'Horizontal lines at emission and today span the same comoving coordinates. A curved ray joins events on different slices.'}[mode]),s,'map');
}
function rulers(a){
 const x0=65,w=505, row=(y,v,color,title)=>{
  const end=x0+w*v; let s=label(x0,y-20,title,color)+line(x0,y,end,y,color,3);
  for(let i=0;i<=8;i++){let x=x0+w*v*i/8;s+=line(x,y-5,x,y+5,color,2);}
  return s+dot(x0,y,color)+dot(end,y,color);
 };
 let s=row(48,1,muted,'Today')+row(121,a,amber,'Selected epoch');
 s+=line(x0,160,x0+w,160,grid,2);
 for(let i=0;i<=4;i++){let x=x0+w*i/4;s+=line(x,156,x,167,muted)+label(x,188,['0','¼','½','¾','1'][i],muted,'middle');}
 s+=label(x0+w/2,217,'Proper distance / present proper distance',paper,'middle',18);
 return svg(640,226,'Fixed comoving endpoints. The lower proper length is '+a.toFixed(2)+' times the upper length. Each interval is drawn on one common proper-distance scale.',s,'barfig');
}
