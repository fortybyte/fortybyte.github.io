'use strict';
const $=s=>document.querySelector(s);
const ui={stage:$('main'),math:$('.typeset'),buttons:$('#choices'),lab:$('#lab'),refs:$('#refs'),status:$('#shadow')};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const frames=slides.length;
const overview=ProjectionControls.mount({count:frames,goTo:k=>go(k+1,'seek'),replayAtEnd:true});
const seek=$('.projection-seek input');seek.dataset.guilloche='off';
let n=0,dim=1,drawn=new Map(),pending=null,auto=null,frame=0,paused=false,frozen=0,activeLab=null;
const smooth=t=>t*t*(3-2*t);
const interp=(a,b,t)=>a+(b-a)*t;
function fit(){
 const W=document.documentElement.clientWidth,H=document.documentElement.clientHeight;
 const active=Boolean(activities[n]),tight=W<860||H<=520;
 const use=active&&tight;
 const narrowLandscape=!use&&W>=600&&H<=520;
 const free=use?(W>=600?H-105:H-153):narrowLandscape?H-89:H;
 const k=Math.min(W/1280,free/(use?590:narrowLandscape?619:720),H/720);
 const y=use?Math.max(0,(free-582*k)/2):narrowLandscape?Math.max(0,(free-619*k)/2):Math.max(0,(H-720*k)/2);
 ui.stage.style.transform='translate('+(W-1280*k)/2+'px,'+y+'px) scale('+k+')';
 const yy=use?Math.min(H-(W>=600?70:119),y+608*k+17):Math.min(H-78,y+613*k);
 const overlap=yy+27>=H-88;
 const room=overlap?W-103:W;
 for(const elt of [ui.lab,ui.buttons]){
  elt.style.top=yy+'px';elt.style.left=room/2+'px';elt.style.maxWidth=(room-16)+'px'
 }
 const scale=Math.max(1.5,Math.min(2.5,k*devicePixelRatio));
 if(field.width!==Math.round(scale*1280)){
  field.width=Math.round(scale*1280);field.height=Math.round(scale*720);dim=field.width/1280;
 }
 paint(drawn)
}
function paint(set){
 drawn=set;
 ctx.setTransform(dim,0,0,dim,0,0);
 ctx.globalAlpha=1;ctx.lineCap='round';ctx.lineJoin='round';fill(-1,-1,1283,723,paper);
 const used=new Set();
 for(const obj of set.values()){
  if(obj.a<=.001)continue;
  if(obj.source){
   let box=Array.from(ui.math.children).find(el=>el.dataset.source===obj.source);
   if(!box){
    box=document.createElement('div');box.dataset.source=obj.source;
    katex.render(obj.source,box,{displayMode:true,throwOnError:true,strict:'error',trust:false});
    ui.math.append(box)
   }
   const [x,y,s]=obj.p;
   Object.assign(box.style,{left:x+'px',top:y+'px',fontSize:s+'px',color:obj.color,opacity:obj.a});
   used.add(box)
  }else {
   ctx.save();ctx.globalAlpha=obj.a;obj.draw(obj.p);ctx.restore()
  }
 }
 for(const el of Array.from(ui.math.children))if(!used.has(el))el.remove()
}
function describe(set){
 const arr=[];
 for(const item of set.values()) if(item.label||item.source)arr.push(item.label||item.source);
 const label=(n===2||n===contentCount)?'The same observed water-level curve, flattened from the opening view.':arr.join('. ');
 field.setAttribute('aria-label',label||'References and credits')
}
function morph(from,to,t){
 if(t>=1)return to;
 const out=new Map(),ease=smooth(lim(t/.775));
 for(const [id,a] of from)if(!to.has(id)){
  const w=(a.label||a.source)?.36:.51;
  if(t<w)out.set(id,{...a,a:a.a*(1-smooth(lim(t/w)))})
 }
 for(const [id,b]of to){
  const a=from.get(id);
  if(a){
   out.set(id,{...b,p:b.p.map((v,i)=>interp(a.p[i],v,ease)),a:interp(a.a,1,ease)})
  }else{
   const start=(b.label||b.source)?(b.label&&/^[+−]?\d[\d., ]* (?:cm|m|cm²|m²)\b/.test(b.label)?.78:.52):.235;
   const alpha=smooth(lim((t-start)/(1-start)));
   if(alpha>0)out.set(id,{...b,a:alpha,p:b.isBar?[b.p[0],b.p[1],b.p[2]*smooth(lim((t-.235)/.54))]:b.p})
  }
 }
 return out
}
function sample(t){
 frame=0;
 if(paused)return;
 if(pending){
  const age=lim((t-pending.at)/pending.ms);
  paint(morph(pending.from,pending.to,age));
  if(age>=1)pending=null
 }
 if(auto&&!pending&&activeLab&&t>=auto.at){
  const b=auto.def;
  const z=lim((t-auto.at)/2870);
  let raw=z<.2?interp(b.value,b.min,smooth(z/.2)):z<.74?interp(b.min,b.max,smooth((z-.2)/.54)):interp(b.max,b.value,smooth((z-.74)/.26));
  let tick=lim(b.min+Math.round((raw-b.min)/b.step)*b.step,b.min,b.max);
  if(tick!==activeLab.valueAsNumber){activeLab.value=tick;refreshLab(false)}
  if(z===1)auto=null
 }
 if(pending||auto)frame=requestAnimationFrame(sample)
}
function stop(){
 if(frame)cancelAnimationFrame(frame);frame=0;auto=null;pending=null;paused=false;ui.status.hidden=true
}
function pause(){
 if(paused){
  const dt=performance.now()-frozen;
  if(pending)pending.at+=dt;if(auto)auto.at+=dt;
  paused=false;ui.status.hidden=true;
  if(pending||auto)frame=requestAnimationFrame(sample)
 }else{
  paused=true;frozen=performance.now();if(frame)cancelAnimationFrame(frame);frame=0;ui.status.hidden=false;
 }
}
function refreshLab(manual=true){
 if(!activeLab)return;
 if(manual)stop();
 const def=activities[n],v=activeLab.valueAsNumber;
 activeLab.setAttribute('aria-valuetext',v+def.unit);
 const set=compose(n,v);paint(set);describe(set)
}
function control(def){
 ui.lab.hidden=ui.buttons.hidden=true;
 ui.buttons.replaceChildren();ui.lab.replaceChildren();activeLab=null;
 if(Array.isArray(def)){
  ui.buttons.setAttribute('aria-label',def[0]);
  for(const a of def.slice(1)){
   const b=document.createElement('button');b.type='button';b.textContent=a;b.setAttribute('aria-pressed','false');
   b.addEventListener('click',()=>{
    const prior=b.getAttribute('aria-pressed')==='true';
    for(const button of ui.buttons.children)button.setAttribute('aria-pressed','false');
    b.setAttribute('aria-pressed',String(!prior))
   });
   ui.buttons.append(b)
  }
  ui.buttons.hidden=false
 }else if(def){
  const el=document.createElement('input');el.type='range';
  el.min=def.min;el.max=def.max;el.step=def.step;el.value=def.value;
  el.setAttribute('aria-label',def.name);
  el.setAttribute('aria-valuetext',def.value+def.unit);
  el.addEventListener('pointerdown',()=>refreshLab());
  el.addEventListener('keydown',e=>{
    if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','PageUp','PageDown','End','Home'].includes(e.key)){stop();e.stopPropagation()}
  });
  el.addEventListener('input',()=>refreshLab());
  const end=x=>{const span=document.createElement('span');span.textContent=x+def.unit;return span};
  ui.lab.append(end(def.min),el,end(def.max));ui.lab.hidden=false;
  activeLab=el
 }
}
function stageDecision(old,target){
 const room=new Map();
 for(const [id,mark] of target){
  const previous=old.get(id);
  const still=previous&&previous.p.length===mark.p.length&&previous.p.every((v,i)=>v===mark.p[i]);
  room.set(id,still||mark.label||mark.source?mark:{...mark,a:.88});
 }
 return room
}
function go(index,reason='step'){
 const to=lim(index,1,frames),prev=n;
 if(to===prev&&reason!=='replay')return;
 const stamp=performance.now(),def=activities[to],old=drawn;
 stop();n=to;overview.update(n-1);
 ui.refs.hidden=true;ui.refs.replaceChildren();
 if(n>contentCount){
  const st=slides[n-1].start,heading=document.createElement('h1');heading.textContent='References and credits';
  const block=document.createElement('div');
  TalkSources.render(block,biblio.slice(st,st+4),{columns:1,start:st+1});
  ui.refs.append(heading,block);ui.refs.hidden=false;ui.refs.scrollTop=0
 }
 if(location.hash!=='#'+n)history.replaceState(null,'','#'+n);
 const target=compose(n,def?.value);describe(target);
 const skip=reason==='open'||Math.abs(n-prev)>1||n>contentCount||prev>contentCount||reduced.matches;
 const backward=n<prev&&n!==1;
 const reset=reason==='replay'||backward;
 const decision=Array.isArray(def)||spokenDecisions.has(n);
 const ms=[1,2].includes(n)?1220:[4,5,6,14,19,21,28,29,35,43,44,45,50,52].includes(n)?865:670;
 if(skip){
  paint(target)
 }else if(decision){
  const prepared=stageDecision(old,target);
  paint(prepared);
  pending={at:stamp,from:prepared,to:target,ms:reset?480:ms}
 }else if(reset){
  const safe=new Map();
  for(const [id,z] of target){
   let prior=old.get(id);
   if(z.label||z.source)safe.set(id,z);
   else if(id==='r/tide-day'&&prior)safe.set(id,prior);
   else safe.set(id,{...z,a:.88})
  }
  pending={at:stamp,from:safe,to:target,ms:480};
  paint(safe)
 }else{
  const clean=def?new Map([...old].filter(([id,m])=>!(m.label&&m.p[1]>565&&!target.has(id)))):old;
  if(clean!==old)paint(clean);
  pending={at:stamp,from:clean,to:target,ms}
 }
 control(def);
 if(activeLab&&!reduced.matches)auto={at:stamp+(pending?.ms||0)+240,def};
 fit();
 if(pending||auto)frame=requestAnimationFrame(sample);
 dispatchEvent(new CustomEvent('stage-change',{detail:{n}}))
}
function startHere(){
 const key=Number.parseInt(location.hash.slice(1),10);
 return Number.isFinite(key)?lim(key,1,frames):1
}
addEventListener('resize',fit);
addEventListener('hashchange',()=>go(startHere(),'open'));
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return;
 if(e.target.closest('button,a')&&[' ','Enter'].includes(e.key))return;
 if(e.key==='p'||e.key==='P'){if(!e.repeat)pause()}
 else if(e.key==='r'||e.key==='R')go(n,'replay');
 else if([' ','ArrowRight','PageDown','ArrowDown','Enter'].includes(e.key))go(n+1);
 else if(['ArrowLeft','PageUp','ArrowUp','Backspace'].includes(e.key))go(n-1);
 else if(e.key==='Home')go(1);
 else if(e.key==='End')go(frames);
 else return;
 e.preventDefault()
});
reduced.addEventListener('change',()=>go(n,'replay'));
Promise.all([document.fonts.load('400 35px "Fira Sans"'),document.fonts.load('600 45px "Fira Sans"')]).then(()=>paint(drawn));
go(startHere(),'open');

