'use strict';
const display=document.querySelector('#composition'),screenArea=document.querySelector('#screen'),progress=document.querySelector('#progress');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,notes=null,anim=null,previousStart=null,elapsed=0,running=false,inFlight=0,demoValue=0;
const durations={ants:6400,rays:4300,future:4800,spectrum:2200,cell:3300};
let rulerSnapshot=1;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function stopFrame(){cancelAnimationFrame(inFlight);running=false;previousStart=null;}
function noteUpdate(){
 if(!notes||notes.closed||current<0)return;
 const s=scenes[current];notes.postMessage({type:'lecture-cue',place:`De Sitter space · ${current+1} of ${scenes.length}`,title:s.title,notes:s.notes,tex:''},'*');
}
function drawMotion(){
 if(!anim)return;
 const target=document.querySelector('#motion');
 if(!target)return;
 if(['ants-ready','ants','light-launch'].includes(anim)){
  const light=anim==='light-launch';
  target.innerHTML=walkingRuler(light?rulerSnapshot:demoValue,light);
  if(anim==='ants'){
   document.querySelector('#demo').value=demoValue;
   const reading=document.querySelector('#walk-reading');
   const completedDoubling=demoValue>=1;
   const message=completedDoubling?'Even with unlimited time, a worker can cross only about 4.33 original tick intervals.':'Follow the worker from 4 toward mark 2.';
   if(reading.textContent!==message)reading.textContent=message;
   reading.classList.toggle('after-mark',completedDoubling);
  }
 }
 if(anim==='cell'){
  const a=1+demoValue,kind=target.dataset.kind;
  const exponent={matter:-3,radiation:-4,vacuum:0}[kind];
  target.innerHTML=doubledCube(kind,a);
  display.querySelector('#demo').value=demoValue;
  display.querySelector('#cell-scale').textContent=a.toFixed(2);
  display.querySelector('#cell-density').textContent='Energy density · '+(100*a**exponent).toLocaleString('en-US',{maximumFractionDigits:2})+'% of its starting value';
  const conclusion=display.querySelector('.cell-conclusion');
  conclusion.style.visibility=demoValue>=1?'visible':'hidden';
 }
 if(anim==='spectrum'){
  const layer=target.querySelector('.type-ia-reference');
  layer.style.opacity=clamp((elapsed-1100)/650,0,1);
  layer.setAttribute('aria-hidden',String(elapsed<=1100));
 }
 if(anim==='rays'||anim==='future'){
  const fraction=clamp(elapsed/durations[anim],0,1);
  target.innerHTML=anim==='rays'?rayplot(1.5*fraction):future(.46+(3.2-.46)*fraction);
  const result=display.querySelector('.result');
  result.classList.toggle('settled',fraction>=1);
  result.setAttribute('aria-hidden',String(fraction<1));
 }
}
function tick(now){
 if(!running)return;
 if(previousStart!==null)elapsed+=now-previousStart;
 previousStart=now;
 const duration=durations[anim];
 if(anim==='ants'||anim==='cell')demoValue=clamp(elapsed/duration,0,1);
 drawMotion();
 if(elapsed>=duration){stopFrame();return;}
 inFlight=requestAnimationFrame(tick);
}
function startMotion(startFraction=0,holdFraction=false){
 anim=display.querySelector('#motion')?.dataset.motion??null;
 demoValue=startFraction;elapsed=startFraction*(durations[anim]??0);
 if(!anim)return;
 if(anim==='ants-ready'||anim==='light-launch'){drawMotion();return;}
 const slider=display.querySelector('#demo');
 if(slider){
  const takeOver=()=>stopFrame();
  slider.addEventListener('pointerdown',takeOver);
  slider.addEventListener('input',()=>{takeOver();demoValue=Number(slider.value);elapsed=demoValue*durations[anim];drawMotion();});
 }
 if(holdFraction){drawMotion();return;}
 if(reduce.matches){elapsed=durations[anim];demoValue=1;drawMotion();return;}
 drawMotion();if(startFraction<1){running=true;inFlight=requestAnimationFrame(tick);}
}
function go(i,force=false){
 const dest=clamp(Math.round(i),0,scenes.length-1);
 if(dest===current&&!force)return;
 const prev=current,oldGroup=scenes[prev]?.group;
 const nextMotion=scenes[dest].group==='rubber';
 if(anim==='ants'&&nextMotion)rulerSnapshot=demoValue;
 if(nextMotion&&oldGroup!=='rubber')rulerSnapshot=1;
 const returningFromLight=anim==='light-launch'&&dest<prev;
 const keepCell=anim==='cell'&&scenes[dest].group==='cell'&&dest!==prev;
 const startFraction=keepCell?demoValue:(returningFromLight?rulerSnapshot:0);
 const holdFraction=keepCell&&!running;
 stopFrame();current=dest;
 const s=scenes[current];display.dataset.group=s.group;display.innerHTML=s.body();
 for(const node of display.querySelectorAll('[data-tex]'))katex.render(node.dataset.tex,node,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
 if(oldGroup!==s.group&&prev!==-1&&!reduce.matches){
  display.getAnimations().forEach(a=>a.cancel());
  display.animate([{transform:'translateX('+((dest>=prev)?14:-14)+'px)',opacity:.65},{transform:'translateX(0)',opacity:1}],{duration:220,easing:'ease-out'});
 }
 progress.max=scenes.length-1;progress.value=current;progress.style.setProperty('--pc',(100*current/(scenes.length-1))+'%');progress.setAttribute('aria-valuetext',s.title);
 screenArea.scrollTop=0;history.replaceState(null,'','#'+(current+1));startMotion(startFraction,holdFraction);noteUpdate();
}
function openNotes(){
 if(notes&&!notes.closed){notes.close();notes=null;return;}
 notes=window.open('notes.html','deSitterPresenter','popup=yes,width=650,height=690');
 if(notes)notes.focus();
}
function keys(k){
 if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(k))go(current+1);
 else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k))go(current-1);
 else if(k==='Home')go(0);else if(k==='End')go(scenes.length-1);
 else if(k.toLowerCase()==='n')openNotes();
 else if(k.toLowerCase()==='r')go(current,true);
 else if(k.toLowerCase()==='p'&&durations[anim]){if(running)stopFrame();else if(!reduce.matches&&elapsed<(durations[anim])){running=true;inFlight=requestAnimationFrame(tick);}}
 else if(k==='Escape'&&notes&&!notes.closed){notes.close();notes=null;}
 else return false;return true;
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.target.matches('input,a')&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End','Enter',' '].includes(e.key))return;
 if(keys(e.key))e.preventDefault();
});
window.addEventListener('message',e=>{if(!notes||e.source!==notes)return;if(e.data?.type==='lecture-notes-ready')noteUpdate();if(e.data?.type==='lecture-key')keys(e.data.key);});
progress.addEventListener('input',()=>go(Number(progress.value)));
let pointer=null;
screenArea.addEventListener('pointerdown',e=>{if(!e.target.closest('input,a,label'))pointer=[e.clientX,e.clientY];});
screenArea.addEventListener('pointercancel',()=>pointer=null);
screenArea.addEventListener('pointerup',e=>{
 if(!pointer)return;let [x,y]=pointer;pointer=null;
 if(e.target.closest('input,a,label'))return;
 let dx=e.clientX-x,dy=e.clientY-y;
 if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy)){go(current+(dx<0?1:-1));return;}
 if(Math.abs(dx)+Math.abs(dy)>16)return;
 if(x>innerWidth*2/3)go(current+1);
 else if(x<innerWidth/3)go(current-1);
});
window.addEventListener('hashchange',()=>go((parseInt(location.hash.slice(1),10)||1)-1));
let mobile=narrow();
window.addEventListener('resize',()=>{if(narrow()!==mobile){mobile=narrow();go(current,true);}});
reduce.addEventListener('change',()=>go(current,true));
go((parseInt(location.hash.slice(1),10)||1)-1);
