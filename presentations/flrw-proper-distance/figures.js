'use strict';
const ink='#111111', paper='#f2efe9', muted='#b8b9b6', grid='#404442', aqua='#95dacf', amber='#ffbd77';
const line=(x1,y1,x2,y2,color,width=2,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
const dot=(x,y,color)=>`<circle cx="${x}" cy="${y}" r="6.5" fill="${color}" stroke="${ink}" stroke-width="2"/>`;
const label=(x,y,value,color=muted,anchor='start',size=17)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-family="Fira,sans-serif" font-size="${size}">${value}</text>`;
const svg=(w,h,desc,inside,cls='')=>`<figure class="${cls}"><svg role="img" aria-label="${desc}" viewBox="0 0 ${w} ${h}">${inside}</svg></figure>`;
// Coordinates are the same on every cosmological view: chi/chi_g horizontally
// and t/t0 vertically. The published inset alone uses local x and c t.
const reception='#ff7773';
function spacetime(mode,state){
 const left=95,right=420, x=u=>left+(right-left)*u, y=t=>271-192*t;
 const now=y(1),then=y(.125), time=state.time,clockY=y(time);
 const hasRay=state.ray>0;
 const following=['bounds','redshift-flight','swap-bounds'].includes(mode);
 // For dust a=(t/t0)^(2/3); the marked event lies on the same null geodesic
 // as the existing E–A curve. Its z is relative to reception at A.
 const eventU=2*(1-Math.cbrt(time));
 const eventZ=Math.expm1(-2*Math.log(time)/3);
 const frames=['frame','local-ruler','cell','rate','local-light','trace'];
 const showFrame=frames.includes(mode);
 const distanceViews=['ruler','rate','local-light','trace','bounds','result'];
 let s=label(17,24,'Cosmic time t ↑')+line(left,44,left,280,muted)+line(right,44,right,280,muted);
 for(const u of [.25,.5,.75])s+=line(x(u),46,x(u),280,grid,1,'3 6');
 s+=label(left,312,'Observer',paper,'middle',20)+label(right,312,'Galaxy',paper,'middle',20)
    +label(256,342,'Comoving position χ →',muted,'middle',17);
 if(state.length>0){
  s+=line(left,now,x(state.length),now,amber,3);
  for(let i=1;i<=16*state.length;i++){let xx=x(i/16);s+=line(xx,now-4,xx,now+4,amber);}
  s+=dot(x(state.length),now,amber);
 }
 if(time<.9999){
  const slice=distanceViews.includes(mode)&&(!hasRay||mode==='result');
  s+=line(left,clockY,slice?right:x(following?eventU:(state.ray||1)),clockY,slice?amber:grid,slice?2:1.5,slice?'':'4 4');
  if(slice)s+=dot(right,clockY,amber);
 }
 if(hasRay){
  let path=[];
  for(let i=0;i<=64;i++){let u=state.ray*i/64;path.push(x(u)+','+y((1-u/2)**3));}
  s+=`<polyline fill="none" stroke="${aqua}" stroke-width="4" points="${path.join(' ')}"/>`;
  if(state.ray>.065){
   const u=.53*state.ray, px=x(u),py=y((1-u/2)**3);
   const angle=Math.atan2(288*(1-u/2)**2,right-left)*180/Math.PI;
   s+=`<path transform="translate(${px} ${py}) rotate(${angle})" d="M 9 -5 L 0 0 L 9 5" fill="none" stroke="${aqua}" stroke-width="3"/>`;
  }
  s+=dot(x(state.ray),y((1-state.ray/2)**3),aqua);
  if(state.ray>.34)s+=label(x(.52),y(.64),'Incoming light',aqua,'start',17);
  if(state.ray>.998)s+=label(right-7,then+24,'E · emission',aqua,'end',17);
 }
 if(showFrame){
  s+=`<rect x="${left-16}" y="${now-16}" width="32" height="32" fill="none" stroke="${reception}" stroke-width="1.7" stroke-dasharray="3 3"/>`;
 }
 s+=`<circle data-event="A" cx="${left}" cy="${now}" r="6.1" fill="${reception}" stroke="${ink}" stroke-width="1.4"/>`
   +label(left+21,now-21,'A · reception today',reception,'start',18);
 if(following){
  s+=label(right-8,then+44,'tₑ = t₀/8 · z = 3',aqua,'end')+label(left+28,now+24,'t₀ · z = 0',reception);
  s+=`<circle class="flight-event" data-z="${eventZ}" data-time="${time}" cx="${x(eventU)}" cy="${clockY}" r="8" fill="none" stroke="${paper}" stroke-width="2.4"/>`;
  s+=line(left,368,left+20,368,paper,2)+`<circle cx="${left+10}" cy="368" r="5" fill="${ink}" stroke="${paper}" stroke-width="2"/>`
    +label(left+28,374,'t / t₀ = '+time.toFixed(3)+'     ·     z = '+Math.abs(eventZ).toFixed(2),paper,'start',20);
 }
 // Keep today's clock tick visible as the guide reads earlier event times.
 if(time<.82)s+=line(left-12,now,left-2,now,muted,1.2)+label(left-20,now+5,'1.000',muted,'end',17);
 const clockColor=hasRay?aqua:paper;
 s+=line(left-12,clockY,left-2,clockY,clockColor,1.6)
   +label(left-20,clockY+5,time.toFixed(3),clockColor,'end',17)
   +label(left-20,clockY-12,'t / t₀',muted,'end',15);
 return svg(490,following?389:355,'Observer and galaxy on fixed worldlines. A is reception today. The observer clock shows '+time.toFixed(3)+' of the present cosmic age.',s,'map');
}
function rulers(a,presentGpc){
 const x0=65,w=505, row=(y,v,color,title)=>{
  const end=x0+w*v; let s=label(x0,y-20,title,color)+line(x0,y,end,y,color,3);
  for(let i=0;i<=8;i++){let x=x0+w*v*i/8;s+=line(x,y-5,x,y+5,color,2);}
  return s+dot(x0,y,color)+dot(end,y,color);
 };
 let s=row(48,1,muted,'Today')+row(121,a,amber,presentGpc?'At emission':'Selected epoch');
 s+=line(x0,160,x0+w,160,grid,2);
 for(let i=0;i<=4;i++){let x=x0+w*i/4;s+=line(x,156,x,167,muted)+label(x,188,presentGpc && i>0?(presentGpc*i/4).toFixed(2):['0','¼','½','¾','1'][i],muted,'middle');}
 s+=label(x0+w/2,217,presentGpc?'Proper distance (Gpc)':'Proper distance / present proper distance',paper,'middle',18);
 return svg(640,226,'Fixed comoving endpoints. The lower proper length is '+a.toFixed(2)+' times the upper length. Each interval is drawn on one common proper-distance scale.',s,'barfig');
}

// The published axes stay fixed. Each point of the overlay is a displacement
// in the local frame, drawn with the original equal scales for x and c t.
function localInterval(light){
 const alt=light?'The incoming local light path ends at event A.':'Two simultaneous events span a local ruler interval beginning at A.';
 return `<div class="local-panel"><span class="local-label">A · observer’s local frame</span><figure class="local-cone" role="img" aria-label="${alt}"><img src="media/local-light-cone.svg" alt=""><svg class="local-stroke" aria-hidden="true" viewBox="0 0 306 306"></svg></figure></div>`;
}
function localDisplacement(light,f){
 if(f<=0)return '';
 const a=153,dx=89*f,x=a+dx,y=light?a+dx:a;
 const color=light?'#006f77':'#a64d00';
 let marks='';
 if(light){
  marks+=line(a,a,a,y,'#565a57',1.7,'5 4')+line(a,y,x,y,'#565a57',1.7,'5 4');
  marks+=line(a,a,x,y,color,4);
  if(f>.2){
   const mid=a+dx/2;
   marks+=`<path transform="translate(${mid} ${mid})" d="M 8 1 L 0 0 L 1 8" fill="none" stroke="${color}" stroke-width="3"/>`;
  }
  if(f>.85)marks+=label(a-7,a+dx/2+3,'c dt',color,'end',16)+label(a+dx/2,y+20,'|dx|',color,'middle',16)+label(x+5,y+1,'light',color,'start',14);
 }else{
  marks+=line(a,a,x,y,color,5);
  if(f>.65)marks+=label(a+dx/2,y+20,'dx',color,'middle',16);
 }
 return marks+`<circle class="displacement-tip" cx="${x}" cy="${y}" r="4.3" fill="${color}"/>`;
}
function expansionHistory(dust){
 const src=dust?'friedmann-dust':'friedmann-universes';
 return `<figure class="expansion-history"><img src="media/${src}.svg" alt="Friedmann models share the same present separation and slope and diverge in the past and future.${dust?' The flat, matter-only curve bends downward and is marked in teal.':''}"></figure>`;
}
