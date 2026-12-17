'use strict';
const $=s=>document.querySelector(s);
const root=$('#stage'), evidence=$('#evidence');
const ink='#f2f0e9', gray='#bdbbb5', ground='#111111', teal='#86d8ca', pink='#ffabc5', gold='#ffd54a', red='#ff8675', rule='#5c5c57', lavender='#e1a8e2';
const cap=(n,a,b)=>Math.max(a,Math.min(b,n)),mul=(a,b,f)=>a+(b-a)*f, avg=a=>a.reduce((s,x)=>s+x,0)/a.length;
const FMT=(n,k=3)=>Number(n).toFixed(k).replace('-','−'), sign=(n,k=3)=>n>0?'+'+FMT(n,k):FMT(n,k), ms=(k)=>k*1000/4096;
const ny=1024, step=1000/4096, td=1/4096;
const labels={wide:['35–350 Hz',teal,''],narrow:['146–154 Hz',lavender,'5 4']};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
function layout(){
 W=root.clientWidth;H=root.clientHeight;port=H>W;
 H0=H-Math.max(8,Math.min(64,64-(innerHeight-H)/2)); 
 sz=cap(Math.min(W/42,H/22),15,37);tick=cap(.87*sz,12.5,30);tall=cap(sz*1.52,21,61);
 Full=box(W*.045,H0*.035,W*.91,H0*.93);
 L=port?slice(Full,0,.477):box(Full.x,Full.y,.47*Full.w,Full.h);
 R=port?slice(Full,.53,1):box(Full.x+.53*Full.w,Full.y,.47*Full.w,Full.h);
 layers=new Map();
}
function series(vals,xx,yy){
 return vals.map((v,i)=>(i?'L':'M')+xx(i).toFixed(2)+' '+yy(v,i).toFixed(2)).join(' ');
}
function small(r,f=1){return Math.max(12,Math.min(f*sz,r.w/13,r.h/5.6))}
function formula(id,r,e,f=tall){math(id,r,e,f)}
function question(id,r,q,size=tall){words(id,r,q,size,ink)}
function pair(id,rect,key,list){choice(id,rect,key,list.map(v=>[v,v]))}
function phaseColor(v){return v>=0?teal:pink}
function roundArr(a){return Array.from(a,x=>x)}
function adjust(a,mode){
 if(mode==='raw')return a;
 const m=avg(a),b=a.map(x=>x-m);
 if(mode==='center')return b;
 const rms=Math.sqrt(avg(b.map(y=>y*y)));
 return b.map(v=>v/rms);
}
function matched(source,b,k,mode='rms'){
 const {L,H}=source[b],x=adjust(L,mode),h=adjust(H.slice(40+k,40+k+ny).map(v=>-v),mode),p=x.map((v,i)=>v*h[i]);
 return {L:x,H:h,product:p,rho:avg(p),blocks:range(0,7).map(i=>avg(p.slice(i*128,(i+1)*128))/8)};
}
const gX=(a,x0,x1,t)=>mul(x0,x1,(t-a[0])/(a[1]-a[0]));
function rail(id,r,label,values,initial,step=1,format=n=>n){
 const h=44+1.32*tick,x=r.x+r.w*.04,w=r.w*.92,y=Math.round(r.y+(r.h-h)/2);
 atom(id,box(x,y,w,44),`<input type="range" id="${id}" aria-label="${label}" min="${values[0]}" max="${values.at(-1)}" step="${step}" value="${initial}" data-lab="${id}">`,{z:14});
 const m=s=>13+(w-26)*(s-values[0])/(values.at(-1)-values[0]);
 art(id+'-ticks',box(x,y+44,w,1.32*tick),values.map(n=>tx(m(n),.66*tick,format(n),tick,gray)).join(''));
}
function rect(x,y,w,h,c,extra=''){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`}
function line(x,y,u,v,c=rule,s=1.3,dash=''){return `<path d="M ${x} ${y} L ${u} ${v}" stroke="${c}" stroke-width="${s}" fill="none" stroke-dasharray="${dash||'none'}"/>`}
function path(d,c=ink,s=2,extra=''){return `<path d="${d}" stroke="${c}" stroke-width="${s}" fill="none" stroke-linejoin="round" ${extra}/>`}
function dot(x,y,r,c,hollow=false){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${hollow?ground:c}" stroke="${c}" stroke-width="${hollow?2:0}"/>`}
function ring(x,y,r,c){return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="2.5"/>`}
function tx(x,y,v,z=tick,c=ink,pos='middle',weight=400){return `<text x="${x}" y="${y}" font-size="${z}" font-weight="${weight}" fill="${c}" text-anchor="${pos}">${v}</text>`}
function arrow(x,y,x1,y1,c,sz=2.5){
  const a=Math.atan2(y1-y,x1-x),len=Math.min(4*sz,Math.hypot(y1-y,x1-x)*.45);
  const edge=z=>[x1-len*Math.cos(a+z),y1-len*Math.sin(a+z)].join(',');
  return line(x,y,x1,y1,c,sz)+`<polygon fill="${c}" points="${edge(.5)} ${x1},${y1} ${edge(-.5)}"/>`;
}
function svg(w,h,c,a=''){return `<svg ${a?'role="img" aria-label="'+a+'"':'aria-hidden="true"'} viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${c}</svg>`}
const stampCache=new Map();
function box(x,y,w,h){return {x,y,w,h}}
const slice=(r,a,b,x=0,w=1)=>box(r.x+x*r.w,r.y+a*r.h,r.w*w,(b-a)*r.h);
let W,H,H0,port,L,R,Full,sz,tick,tall,mapArea,layers;
function atom(id,r,html,opts={}){
  if(layers.has(id))throw Error('duplicate '+id);
  layers.set(id,{id,...r,html,z:opts.z||1,alpha:1,...opts});
}
function art(id,r,body,label='',opts={}){atom(id,r,svg(r.w,r.h,body,label),opts)}
function words(id,r,s,size=tall,c=ink,opts={}){
  atom(id,r,`<div class="words" style="font-size:${size}px;color:${c}">${s}</div>`,{fit:true,...opts});
}
const mathCache=new Map();
function math(id,r,expr,size=tall){
  if(!mathCache.has(expr))mathCache.set(expr,katex.renderToString(expr,{displayMode:true,trust:false,throwOnError:true}));
  atom(id,r,`<div class="equation" style="font-size:${size}px">${mathCache.get(expr)}</div>`,{fit:true});
}
function choice(id,r,label,opts){
  const h=cap(sz*2.15,44,72),f=cap(sz*1.1,16,40);
  atom(id,box(r.x,r.y+(r.h-h)/2,r.w,h),`<div id="${id}" class="vote" role="group" aria-label="${label}" style="font-size:${f}px">${opts.map(([k,v])=>`<button type="button" aria-pressed="false" data-vote="${id}" data-key="${k}">${v}</button>`).join('')}</div>`,{z:12});
}
function rail(id,r,label,values,initial,step=1,format=n=>n){
 const h=44+1.32*tick,x=r.x+r.w*.04,w=r.w*.92,y=Math.round(r.y+(r.h-h)/2);
 atom(id,box(x,y,w,44),`<input type="range" id="${id}" aria-label="${label}" min="${values[0]}" max="${values.at(-1)}" step="${step}" value="${initial}" data-lab="${id}">`,{z:14});
 const m=s=>13+(w-26)*(s-values[0])/(values.at(-1)-values[0]);
 art(id+'-ticks',box(x,y+44,w,1.32*tick),values.map(n=>tx(m(n),.66*tick,format(n),tick,gray)).join(''));
}

