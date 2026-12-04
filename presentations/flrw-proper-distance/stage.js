'use strict';
const display=document.querySelector('#composition'),screenArea=document.querySelector('#screen'),progress=document.querySelector('#progress');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,notes=null,anim=null,previousStart=null,elapsed=0,running=false,inFlight=0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function stopFrame(){cancelAnimationFrame(inFlight);running=false;previousStart=null;}
function noteUpdate(){
 if(!notes||notes.closed||current<0)return;
 const s=scenes[current];notes.postMessage({type:'lecture-cue',place:`Proper distance · ${current+1} of ${scenes.length}`,title:s.title,notes:s.notes,tex:''},'*');
}
let state={time:1,length:0,ray:0};
let selectedScale=.25, motionStart, motionGoal, duration=0, mode=null;
let localStroke=null, chartDuration=0;
const near=(a,b)=>Math.abs(a-b)<.000001;
function targetFor(kind){
 if(!kind)return {length:0,time:1,ray:0};
 const length=({origin:0,frame:.025,'local-ruler':.025,cell:1/16})[kind]??1;
 if(kind==='redshift-flight'||kind==='swap-bounds')return {length,time:1,ray:1};
 if(['trace','bounds','result'].includes(kind))return {length,time:.125,ray:1};
 if(kind==='ruler'||kind==='rate')return {length,time:selectedScale**1.5,ray:0};
 return {length,time:1,ray:0};
}
function modeAt(i){
 const body=scenes[i]?.body()??'';
 return /id="world" data-mode="([^"]+)"/.exec(body)?.[1];
}
function drawMotion(){
 const world=display.querySelector('#world');
 if(!world)return;
 world.innerHTML=spacetime(mode,state);
 world.parentElement.classList.toggle('measuring',mode==='sum'&&state.length<1);
 world.parentElement.classList.toggle('tracing',mode==='trace'&&state.ray<.99999);
 world.parentElement.classList.toggle('building-cell',mode==='cell'&&state.length<1/16);
 world.parentElement.classList.toggle('ray-origin',mode==='trace'&&state.ray<.065);
 if(localStroke){
  // Locate A, draw the displacement, hold it, then fade the equations.
  const localTime=elapsed-chartDuration;
  const fraction=reduce.matches?1:clamp((localTime-400)/1050,0,1);
  localStroke.innerHTML=localDisplacement(mode==='local-light',fraction);
  const opacity=reduce.matches?1:clamp((localTime-1680)/250,0,1);
  const equations=world.parentElement.querySelector('.eqs');
  equations.style.opacity=opacity;
  equations.style.visibility=opacity===0?'hidden':'visible';
 }
 if(mode==='redshift-flight'||mode==='swap-bounds'){
  const arrived=state.time===1&&state.ray===1;
  const settled=reduce.matches?Infinity:elapsed-chartDuration;
  world.parentElement.classList.toggle('awaiting-arrival',!arrived||settled<300);
  world.parentElement.classList.toggle('awaiting-swap',!arrived||settled<1500);
 }
 const ruler=display.querySelector('#motion');
 if(ruler){
  const scale=state.time**(2/3);
  ruler.innerHTML=rulers(scale);
  const slider=display.querySelector('#epoch');
  if(slider){slider.value=scale;display.querySelector('#aRead').value=scale.toFixed(2);}
 }
}
const mix=(a,b,f)=>a+(b-a)*f;
function sample(f){
 const start=motionStart,end=motionGoal;
 state.length=mix(start.length,end.length,f);
 if(!near(start.ray,end.ray)){
  // If the previous ruler was interrupted, first return its clock to A.
  // A partial ray is always grown or retracted on the actual dust geodesic.
  const startOnRay=(1-start.ray/2)**3,endOnRay=(1-end.ray/2)**3;
  const before=Math.abs(start.time-startOnRay),travel=Math.abs(endOnRay-startOnRay),after=Math.abs(end.time-endOnRay);
  const d=f*(before+travel+after);
  if(d<before){state.time=mix(start.time,startOnRay,d/before);state.ray=start.ray;}
  else if(d<=before+travel){
   state.time=mix(startOnRay,endOnRay,(d-before)/travel);
   state.ray=2*(1-Math.cbrt(state.time));
  }else{state.time=mix(endOnRay,end.time,(d-before-travel)/after);state.ray=end.ray;}
 }else{
  state.time=mix(start.time,end.time,f);
  state.ray=end.ray;
 }
 if(f>=1)state={...end};
 drawMotion();
}
function tick(now){
 if(!running)return;
 if(previousStart!==null)elapsed+=now-previousStart;
 previousStart=now;
 sample(chartDuration?clamp(elapsed/chartDuration,0,1):1);
 if(elapsed>=duration){stopFrame();return;}
 inFlight=requestAnimationFrame(tick);
}
function startMotion(prev,force){
 const oldMode=mode;
 mode=display.querySelector('#world')?.dataset.mode??null;
 anim=null;elapsed=0;localStroke=display.querySelector('.local-stroke');
 if(!mode)return;
 const replay=force||prev===-1||Math.abs(current-prev)>1;
 if(replay||!oldMode)state=targetFor(modeAt(current-1));
 if(mode==='ruler'){
  if(prev===current-1||replay){selectedScale=.25;}
  if(replay)state={time:1,length:1,ray:0};
  const slider=display.querySelector('#epoch');
  slider.addEventListener('pointerdown',stopFrame);
  slider.addEventListener('input',()=>{
   stopFrame();anim=null;
   selectedScale=Number(slider.value);
   state={length:1,time:selectedScale**1.5,ray:0};drawMotion();
  });
 }
 if(mode==='rate'&&oldMode==='ruler'&&!replay)selectedScale=state.time**(2/3);
 motionStart={...state};motionGoal=targetFor(mode);
 if(mode==='ruler'&&prev===current+1&&!replay)motionGoal={...state};
 const moving=Object.keys(state).some(k=>!near(state[k],motionGoal[k]));
 const signHold=mode==='redshift-flight'?380:mode==='swap-bounds'?1580:0;
 if(reduce.matches||(!moving&&!localStroke&&!signHold)){state={...motionGoal};drawMotion();return;}
 chartDuration=moving?(mode==='trace'||mode==='redshift-flight'||mode==='swap-bounds'?4200:mode==='ruler'?2800:mode==='sum'?2200:1200):0;
 duration=chartDuration+(localStroke?1930:signHold);
 anim=mode;
 drawMotion();running=true;inFlight=requestAnimationFrame(tick);
}
function go(i,force=false){
 const dest=clamp(Math.round(i),0,scenes.length-1);
 if(dest===current&&!force)return;
 const prev=current,oldGroup=scenes[prev]?.group;
 stopFrame();current=dest;
 const s=scenes[current];display.dataset.group=s.group;display.setAttribute('aria-label',s.title);display.innerHTML=s.body();
 for(const node of display.querySelectorAll('[data-tex]'))katex.render(node.dataset.tex,node,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
 const sameExpansionPlot=['opening','dust'].includes(oldGroup)&&['opening','dust'].includes(s.group);
 if(!display.querySelector('#world')&&!sameExpansionPlot&&oldGroup!==s.group&&prev!==-1&&!reduce.matches){
  display.getAnimations().forEach(a=>a.cancel());
  display.animate([{transform:'translateX('+((dest>=prev)?14:-14)+'px)',opacity:.65},{transform:'translateX(0)',opacity:1}],{duration:220,easing:'ease-out'});
 }
 progress.max=scenes.length-1;progress.value=current;progress.style.setProperty('--pc',(100*current/(scenes.length-1))+'%');progress.setAttribute('aria-valuetext',s.title);
 screenArea.scrollTop=0;history.replaceState(null,'','#'+(current+1));startMotion(prev,force);noteUpdate();
}
function openNotes(){
 if(notes&&!notes.closed){notes.close();notes=null;return;}
 notes=window.open('notes.html','properDistancePresenter','popup=yes,width=650,height=690');
 if(notes)notes.focus();
}
function keys(k){
 if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(k))go(current+1);
 else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k))go(current-1);
 else if(k==='Home')go(0);else if(k==='End')go(scenes.length-1);
 else if(k.toLowerCase()==='n')openNotes();
 else if(k.toLowerCase()==='r')go(current,true);
 else if(k.toLowerCase()==='p'&&anim){if(running)stopFrame();else if(!reduce.matches&&elapsed<duration){running=true;inFlight=requestAnimationFrame(tick);}}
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
reduce.addEventListener('change',()=>go(current,true));
go((parseInt(location.hash.slice(1),10)||1)-1);
