"use strict";
(()=>{
const H=window.BikeHolds,D=window.OsloDraw,root=document.body,
 svg=document.getElementById('plot'), eq=document.getElementById('equation'),cover=document.getElementById('title'),
 acc=document.getElementById('accessible'),ballot=document.getElementById('ballot'),lab=document.getElementById('lab'),
 range=document.getElementById('sweep'),refs=document.getElementById('bibliography'),links=document.getElementById('links');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), TEACH=H.NOTES.length, stepRefs=3;
const COUNT=TEACH+Math.ceil(H.refs.length/stepRefs);
const NS='http://www.w3.org/2000/svg';
let beat=1,current=null,painted=new Map(),queue=null,seekNext=false,opt=null,choice=null,refBeat=0;
const live=new Map();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t,
 ease=t=>t*t*(3-2*t);
function rgb(h){return /^#[0-9a-f]{6}$/i.test(h||'')?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):null}
function mixColor(a,b,t){const p=rgb(a),q=rgb(b);return !p||!q?t<.5?a:b:'rgb('+p.map((x,i)=>Math.round(lerp(x,q[i],t))).join(',')+')';}
const re=/[-+]?\d*\.?\d+(?:e[-+]?\d+)?/ig;
function mixPath(a,b,t){
 const x=a.match(re),y=b.match(re);
 if(!x||!y||x.length!==y.length||a.replace(re,'?')!==b.replace(re,'?'))return t<.5?a:b;
 let i=-1;
 return b.replace(re,()=>{i++;return (Math.round(1000*lerp(+x[i],+y[i],t))/1000).toString()});
}
function fade(item,v){return {e:item.e,t:item.t,a:{...item.a,opacity:clamp(v*+(item.a.opacity??1),0,1)}};}
function mingle(old,next,t){
 let out=new Map();
 for(const [k,a] of old){
  const b=next.get(k);
  if(!b||a.e!==b.e||a.t!==b.t&&a.e==='text'){
   if(t<.42)out.set(k,fade(a,1-ease(t/.42)));
  }
 }
 for(const [k,b] of next){
  const a=old.get(k);
  if(!a||a.e!==b.e||a.t!==b.t&&b.e==='text'){
   if(t>.48)out.set(k,fade(b,ease((t-.48)/.52)));
   continue;
  }
  const q={}, u=ease(t);
  for(const [tag,v] of Object.entries(b.a)){
   const w=a.a[tag];
   if(w===undefined||w===v)q[tag]=v;
   else if(typeof w==='number'&&typeof v==='number')q[tag]=lerp(w,v,u);
   else if(tag==='d')q[tag]=mixPath(w,v,u);
   else if(tag==='fill'||tag==='stroke')q[tag]=mixColor(w,v,u);
   else q[tag]=u<.5?w:v;
  }
  out.set(k,{e:b.e,t:b.t,a:q});
 }
 return out;
}
function paint(m){
 let index=0;
 for(const [k,v] of m){
  let e=live.get(k);
  if(!e||e.localName!==v.e){
   if(e)e.remove();
   e=document.createElementNS(NS,v.e);
   e.dataset.shape=k;
   svg.append(e); live.set(k,e);
  }
  if(svg.children[index]!==e)svg.insertBefore(e,svg.children[index]??null);
  for(const old of e.getAttributeNames())if(old!=='data-shape'&&!(old in v.a))e.removeAttribute(old);
  for(const [a,vv] of Object.entries(v.a))if(e.getAttribute(a)!==String(vv))e.setAttribute(a,String(vv));
  if(v.t!==null&&e.textContent!==v.t)e.textContent=v.t;
  index++;
 }
 for(const [k,e] of live)if(!m.has(k)){e.remove();live.delete(k);}
 painted=m;
}
function notes(n){
 const ref=n>TEACH;
 if(ref&&refBeat!==n){
  const cut=(n-TEACH-1)*stepRefs;
  TalkSources.render(links,H.refs.slice(cut,cut+stepRefs),{columns:1,start:cut+1});
  document.getElementById('credit').textContent=n===COUNT?'Derived Oslo City Bike data, NLOD 2.0. No operator endorsement. Original diagrams.':'';
  refBeat=n;
 }
 refs.hidden=!ref;
}
function setMath(frame,shown){
 const has=shown&&frame.math;
 eq.hidden=!has;
 if(has){
  eq.style.top=100*frame.eqY/720+'%';
  if(eq.dataset.math!==frame.math){window.katex.render(frame.math,eq,{displayMode:true,output:'htmlAndMathml',throwOnError:true});eq.dataset.math=frame.math;}
 } else if(eq.childElementCount){eq.replaceChildren();delete eq.dataset.math;}
}
function region(n){
 const q=H.PT[n],cfg=H.PTs[n];
 lab.hidden=!cfg;ballot.hidden=!q;
 if(!cfg&&document.activeElement===range)range.blur();
 root.dataset.action=cfg?'slider':q?'vote':'none';
 ballot.replaceChildren();
 if(cfg){
  range.min=cfg.min;range.max=cfg.max;range.value=opt??cfg.v;
  range.setAttribute('aria-label',cfg.label);range.setAttribute('aria-valuetext',String(range.valueAsNumber));
 }else{range.removeAttribute('aria-valuetext');range.setAttribute('aria-label','Scientific slider');}
 if(q){
  ballot.setAttribute('aria-label',q[0]);
  for(const [i,word] of q[1].entries()){
   const b=document.createElement('button');
   b.type='button';b.textContent=word;b.setAttribute('aria-pressed','false');
   b.addEventListener('click',()=>pick(i));ballot.append(b);
  }
 }
}
function pick(i){
 const candidates=Array.from(ballot.children);
 if(ballot.hidden||!candidates[i])return;
 choice=i;
 candidates.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 acc.textContent='Prediction recorded: '+candidates[i].textContent+'.';
}
function syncSemantic(n){
 acc.textContent=H.aS[n]??H.NOTES[n-1]??'References and credits';
}
function nowFrame(value=opt,replay=1){
 return beat<=TEACH?H.draw(beat,{v:value,replay}):{m:new Map(),math:null,eqY:null};
}
function snap(){
 current=nowFrame();paint(current.m);
 cover.hidden=beat!==1;cover.style.opacity='1';
 setMath(current,true); root.dataset.animating='false';root.dataset.phase='1';
}
function stop(){
 if(queue?.id)cancelAnimationFrame(queue.id);
 queue=null;root.dataset.animating='false';root.dataset.paused='false';
}
function tick(ts){
 if(!queue||queue.paused)return;
 if(queue.last===null)queue.last=ts;
 else {queue.spent+=Math.min(64,Math.max(0,ts-queue.last));queue.last=ts;}
 const t=clamp(queue.spent/queue.duration,0,1);
 root.dataset.phase=t.toFixed(4);
 if(t>=1){stop();snap();return;}
 if(queue.replay){
  const fadePoint=.2;
  if(t<fadePoint){
   const initial=nowFrame(opt,0);
   paint(mingle(queue.before,initial.m,t/fadePoint));
  } else paint(nowFrame(opt,ease((t-fadePoint)/(1-fadePoint))).m);
 }else paint(mingle(queue.before,current.m,t));
 const from=queue.from;
 if(from===1&&beat!==1){cover.hidden=t>.37;cover.style.opacity=String(1-clamp(t/.37,0,1));}
 else if(beat===1){cover.hidden=t<.56;cover.style.opacity=String(clamp((t-.56)/.44,0,1));}
 setMath(current,t>.75);
 queue.id=requestAnimationFrame(tick);
}
function pass(index,kind='step'){
 const n=clamp(index,1,COUNT),old=beat;
 if(n===beat&&kind!=='replay')return;
 const from=painted;
 stop();
 beat=n;root.dataset.beat=String(n);opt=H.PTs[n]?.v??null;choice=null;
 projection.update(n-1);notes(n);region(n);syncSemantic(n);
 current=nowFrame();
 const categorical=kind==='seek'||reduce.matches||n>TEACH||old>TEACH||!!H.PT[n]||old===33&&n===32||n===33;
 if(categorical){snap();return;}
 setMath(current,false);
 const first=old===1||n===1;
 const isReplay=!!H.R[n]&&(old<n||kind==='replay');
 queue={id:null,from:old,before:from,last:null,spent:0,duration:isReplay?2050:first?1240:650,replay:isReplay,paused:false};
 root.dataset.animating='true';root.dataset.phase='0';queue.id=requestAnimationFrame(tick);
}
const projection=ProjectionControls.mount({count:COUNT,goTo(i){
 pass(i+1,seekNext?'seek':(i===0&&beat===COUNT?'seek':'step'));
 seekNext=false;
},replayAtEnd:true});
const nav=document.querySelector('.projection-seek input');
nav.dataset.guilloche='off';
nav.addEventListener('input',()=>{seekNext=true;},true);
range.addEventListener('input',()=>{
 if(lab.hidden)return;
 stop();
 opt=range.valueAsNumber;
 range.setAttribute('aria-valuetext',String(opt));
 const state=current=nowFrame();
 paint(state.m);setMath(state,true);root.dataset.phase='1';
 acc.textContent=range.getAttribute('aria-label')+': '+opt+'.';
});
function pause(){
 if(!queue)return;
 if(queue.paused){queue.paused=false;root.dataset.paused='false';queue.last=null;queue.id=requestAnimationFrame(tick);}
 else {if(queue.id)cancelAnimationFrame(queue.id);queue.id=null;queue.paused=true;root.dataset.paused='true';}
}
window.addEventListener('keydown',e=>{
 const key=e.key.toLowerCase();
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const tag=e.target?.tagName??'';
 if(/^(input|textarea)$/i.test(tag)&&[' ','enter','home','end','arrowup','arrowdown','arrowleft','arrowright'].includes(key))return;
 if(/^(button|a)$/i.test(tag)&&[' ','enter'].includes(key))return;
 if(['arrowright','arrowdown','pagedown',' '].includes(key)){e.preventDefault();pass(beat===COUNT?1:beat+1);}
 else if(['arrowleft','arrowup','pageup'].includes(key)){e.preventDefault();pass(beat-1);}
 else if(key==='home'){e.preventDefault();pass(1,'seek');}
 else if(key==='end'){e.preventDefault();pass(COUNT,'seek');}
 else if(key==='p'){e.preventDefault();pause();}
 else if(key==='r'){e.preventDefault();pass(beat,'replay');}
 else if(/^[1-4]$/.test(key)&&!ballot.hidden){e.preventDefault();pick(Number(key)-1);}
});
reduce.addEventListener('change',()=>{if(reduce.matches){stop();snap();}});
root.dataset.beat='1';root.dataset.paused='false';root.dataset.ready='yes';root.dataset.action='none';
region(1);syncSemantic(1);snap();
})();
