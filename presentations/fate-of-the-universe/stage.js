'use strict';
const display=document.querySelector('#composition'),screenArea=document.querySelector('#screen');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,notes=null,anim=null,previousStart=null,elapsed=0,running=false,inFlight=0;
let manualValue=null; // slider takeover value for the active motion
let filmPlaying=true; // embedded film state, toggled by P
let derivationLines=[],derivationStep=0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

function humanRemaining(logS){
 const s=10**logS;
 if(s>=3.156e15)return Number((s/3.156e16).toPrecision(2))+' Gyr';
 if(s>=3.156e12)return Math.round(s/3.156e13)+' Myr';
 if(s>=3.156e7)return Number((s/3.156e7).toPrecision(2))+' yr';
 if(s>=86400)return Math.round(s/86400)+' days';
 if(s>=60)return Math.round(s/60)+' min';
 if(s>=1e-3)return s.toPrecision(2)+' s';
 return '10'+String(Math.round(logS)).split('').map(d=>'⁻-0123456789'.includes(d)?({'-':'⁻'}[d]??'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]):d).join('')+' s';
}
let mapStart=0;
const MOTIONS={
 observe:{dur:9000,param:f=>f,endValue:1,draw:f=>{const t=display.querySelector('#motion');if(t)t.innerHTML=observeSvg(f);}},
 bubble:{dur:4400,param:f=>f,endValue:1,draw:f=>{
  display.querySelector('#motion').innerHTML=vacuumScene(f);
 }},
 arrive:{dur:13000,param:f=>f,endValue:1,draw:arriveField},
 isolate:{dur:1600,param:f=>f,endValue:1,draw:isolateField},
 branches:{dur:10500,param:f=>f,endValue:1,draw:expansionBranches},
 spectrum:{dur:1900,param:f=>f,endValue:1,draw:spectrumCamera},
 dial:{dur:7000,
  // dwell at −1 (the hinge) and at −2 (the rising phantom line), then park at −1
  param:f=>f<=0.28?-(f/0.28)
   :f<=0.40?-1
   :f<=0.62?-1-(f-0.40)/0.22
   :f<=0.74?-2
   :-2+(f-0.74)/0.26,
  endValue:-1,
  draw(v){
   const target=display.querySelector('#motion');target.innerHTML=dialFigure(v,true);applyStepVisibility();
   const slider=display.querySelector('#demo');if(slider)slider.value=v;
   const out=display.querySelector('#dial-reading');if(out)out.innerHTML=dialReading(v);
  },
  fromSlider:v=>Number(v)},
 fates:{dur:8500,param:f=>mapStart===0?f:mix(mapStart,1,Math.max(0,(f-.13)/.87)),endValue:1,
  draw(v){display.querySelector('#motion').innerHTML=fateMap(v);}},
 eras:{dur:14000,param:f=>10+96*f,endValue:106,
  draw(v){
   display.querySelector('#motion').innerHTML=eraRuler(v,false);
   const slider=display.querySelector('#demo');if(slider)slider.value=v;
   const out=display.querySelector('#era-reading');if(out)out.innerHTML=etaReading(v);
  },
  fromSlider:v=>Number(v)},
 rip:{dur:10000,param:f=>f**1.6,endValue:1, // ease-in: early casualties get ≥1 s each, the run to atoms accelerates
  draw(v){
   const target=display.querySelector('#motion');
   if(!target.querySelector('svg'))target.innerHTML=ripCountdown();
   updateRipCountdown(v);
   const out=display.querySelector('#rip-reading');
   if(out)out.innerHTML=v>=1?'<b>t = t<sub>rip</sub></b> · the scale factor reaches infinity':'time remaining: <b>'+humanRemaining(17.4-37.4*v)+'</b>';
  }},
 crunch:{dur:8000,param:f=>f,endValue:1,
  draw(v){
   display.querySelector('#motion').innerHTML=crunchScene(v);
   const out=display.querySelector('#crunch-reading');if(out)out.innerHTML=crunchReading(v);
  }},
 ascend:{dur:12000,param:f=>f,endValue:1,draw:drawAscend},
 descend:{dur:13000,param:f=>f,endValue:1,draw:drawDescend},
};
function stopFrame(){cancelAnimationFrame(inFlight);running=false;previousStart=null;}
function applyStepVisibility(){
 for(const node of display.querySelectorAll('[data-step]'))node.setAttribute('aria-hidden',String(Number(node.dataset.step)>derivationStep));
}
function showDerivationStep(step){
 derivationStep=step;
 navigation.update(offsets[current]+step);
 derivationLines.forEach((line,index)=>line.setAttribute('aria-hidden',String(index>step)));
 applyStepVisibility();
}
function advance(direction){
 const step=derivationStep+direction;
 if(step>=0 && step<scenes[current].steps){showDerivationStep(step);noteUpdate();}
 else go(current+direction,false,direction<0);
}
function noteUpdate(){
 if(!notes||notes.closed||current<0)return;
 const s=scenes[current];notes.postMessage({type:'lecture-cue',place:`Fates of the universe · ${current+1} of ${scenes.length}`+(s.steps>1?` · Step ${derivationStep+1} of ${s.steps}`:''),title:s.title,notes:s.notes,tex:''},'*');
}
function drawMotion(){
 const m=MOTIONS[anim];if(!m||!display.querySelector('#motion'))return;
 const v=manualValue!==null?manualValue:m.param(clamp(elapsed/m.dur,0,1));
 m.draw(v);
}
function tick(now){
 if(!running)return;
 if(previousStart!==null)elapsed+=now-previousStart;
 previousStart=now;
 drawMotion();
 if(elapsed>=MOTIONS[anim].dur){stopFrame();return;}
 inFlight=requestAnimationFrame(tick);
}
function startMotion(){
 anim=display.querySelector('#motion')?.dataset.motion??null;
 manualValue=null;elapsed=0;
 if(!anim)return;
 const m=MOTIONS[anim];
 const slider=display.querySelector('#demo');
 if(slider&&m.fromSlider){
  const takeOver=()=>stopFrame();
  slider.addEventListener('pointerdown',takeOver);
  slider.addEventListener('input',()=>{takeOver();manualValue=m.fromSlider(slider.value);drawMotion();});
 }
 if(reduce.matches){manualValue=m.endValue;drawMotion();return;}
 drawMotion();running=true;inFlight=requestAnimationFrame(tick);
}
function prepareFilm(){
 const film=display.querySelector('#observed-m4');
 if(!film)return;
 const hold=()=>{film.hidden=true;display.querySelector('#m4-end').hidden=false;};
 if(reduce.matches){hold();return;}
 film.addEventListener('ended',hold,{once:true});
 film.addEventListener('error',hold,{once:true});
 film.play().catch(()=>{if(film.isConnected)hold();});
}
function renderScene(s,step){
 filmPlaying=true;
 display.querySelector('video')?.pause();
 display.dataset.group=s.group;display.innerHTML=s.body();
 for(const node of display.querySelectorAll('[data-tex]'))katex.render(node.dataset.tex,node,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
 derivationLines=Array.from(display.querySelectorAll('.derivation > .formula'));
 showDerivationStep(clamp(step,0,Math.max(0,s.steps-1)));
 prepareFilm();prepareCoda(reduce.matches);
}
function go(i,force=false,showLast=false,requestedStep=null){
 const dest=clamp(Math.round(i),0,scenes.length-1);
 if(dest===current&&!force)return;
 const prev=current,oldGroup=scenes[prev]?.group;
 const enteringMap=scenes[dest].group==='map'&&anim==='branches'&&!reduce.matches;
 const stage=display.querySelector('.field-stage');
 const tracers=enteringMap?Array.from(stage.querySelectorAll('[data-right]'),node=>{
   const matrix=node.getScreenCTM();return {x:matrix.e,y:matrix.f,size:78*matrix.a};
 }):[];
 mapStart=enteringMap?Number(stage.dataset.time)/26:0;
 document.querySelectorAll('.transfer-tracer').forEach(node=>node.remove());
 stopFrame();current=dest;
 const s=scenes[current];renderScene(s,requestedStep??(showLast?Infinity:0));
 if(!enteringMap&&oldGroup!==s.group&&prev!==-1&&!reduce.matches){
  display.getAnimations().forEach(a=>a.cancel());
  display.animate([{transform:'translateX('+((dest>=prev)?14:-14)+'px)',opacity:.65},{transform:'translateX(0)',opacity:1}],{duration:220,easing:'ease-out'});
 }
 screenArea.scrollTop=0;history.replaceState(null,'','#'+(current+1));startMotion();if(enteringMap)landOnGraph(tracers);noteUpdate();
}
function openNotes(){
 if(notes&&!notes.closed){notes.close();notes=null;return;}
 notes=window.open('notes.html','fatesPresenter','popup=yes,width=650,height=690');
 if(notes)notes.focus();
}
const fullscreenButton=document.querySelector('#fullscreen');
const fullscreenStatus=document.querySelector('#fullscreen-status');
function syncFullscreen(){
 const active=Boolean(document.fullscreenElement);
 const label=active?'Exit fullscreen (F or Esc)':'Enter fullscreen (F)';
 fullscreenButton.title=label;
 fullscreenButton.setAttribute('aria-label',label);
 fullscreenButton.querySelector('path').setAttribute('d',active?'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
 fullscreenStatus.textContent='';
 if(active)screenArea.focus({preventScroll:true});
}
async function toggleFullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch{
  fullscreenStatus.textContent='Fullscreen is unavailable in this window.';
 }
}
fullscreenButton.hidden=!document.fullscreenEnabled;
fullscreenButton.addEventListener('click',toggleFullscreen);
document.addEventListener('fullscreenchange',syncFullscreen);
function keys(k){
 if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(k))advance(1);
 else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k))advance(-1);
 else if(k==='Home')go(0);else if(k==='End')go(scenes.length-1);
 else if(k.toLowerCase()==='f' && document.fullscreenEnabled)toggleFullscreen();
 else if(k==='Escape' && document.fullscreenElement)toggleFullscreen();
 else if(k.toLowerCase()==='n')openNotes();
 else if(k.toLowerCase()==='r')go(current,true);
 else if(k.toLowerCase()==='p'&&display.querySelector('video:not([hidden])')){
  const video=display.querySelector('video');
  if(video.paused)video.play().catch(()=>{});else video.pause();
 }
 else if(k.toLowerCase()==='p'&&display.querySelector('#film')){
  display.querySelector('#film').contentWindow.postMessage(JSON.stringify({event:'command',func:filmPlaying?'pauseVideo':'playVideo',args:[]}),'*');
  filmPlaying=!filmPlaying;
 }
 else if(k.toLowerCase()==='p'&&MOTIONS[anim]){if(running)stopFrame();else if(!reduce.matches&&manualValue===null&&elapsed<MOTIONS[anim].dur){running=true;inFlight=requestAnimationFrame(tick);}}
 else if(k==='Escape'&&notes&&!notes.closed){notes.close();notes=null;}
 else return false;return true;
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
 if(e.repeat && e.key.toLowerCase()==='f')return;
 if(e.target===fullscreenButton && (e.key==='Enter'||e.key===' '))return;
 if(e.target.matches('input')&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End','Enter',' '].includes(e.key))return;
 if(e.target.matches('a,button')&&['Enter',' '].includes(e.key))return;
 if(keys(e.key))e.preventDefault();
});
window.addEventListener('message',e=>{if(!notes||e.source!==notes)return;if(e.data?.type==='lecture-notes-ready')noteUpdate();if(e.data?.type==='lecture-key')keys(e.data.key);});
display.addEventListener('click',e=>{
 const b=e.target.closest('[data-film]');if(!b)return;
 const f=display.querySelector('#film');
 if(f){f.src=FILM(b.dataset.film);filmPlaying=true;}
 for(const x of display.querySelectorAll('[data-film]'))x.classList.toggle('active',x===b);
});
let pointer=null;
screenArea.addEventListener('pointerdown',e=>{if(!e.target.closest('input,a,label,button,iframe'))pointer=[e.clientX,e.clientY];});
screenArea.addEventListener('pointercancel',()=>pointer=null);
screenArea.addEventListener('pointerup',e=>{
 if(!pointer)return;let [x,y]=pointer;pointer=null;
 if(e.target.closest('input,a,label,button,iframe'))return;
 let dx=e.clientX-x,dy=e.clientY-y;
 if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy)){advance(dx<0?1:-1);return;}
 if(Math.abs(dx)+Math.abs(dy)>16)return;
 if(x>innerWidth*2/3)advance(1);
 else if(x<innerWidth/3)advance(-1);
});
window.addEventListener('hashchange',()=>go((parseInt(location.hash.slice(1),10)||1)-1));
let mobile=narrow();
window.addEventListener('resize',()=>{
 if(narrow()===mobile)return;
 mobile=narrow();
 const keepManual=manualValue,keepElapsed=elapsed,wasRunning=running;
 stopFrame();
 renderScene(scenes[current],derivationStep);
 anim=display.querySelector('#motion')?.dataset.motion??null;
 if(anim){
  manualValue=keepManual;elapsed=keepElapsed;
  const m=MOTIONS[anim],slider=display.querySelector('#demo');
  if(slider&&m.fromSlider){
   const takeOver=()=>stopFrame();
   slider.addEventListener('pointerdown',takeOver);
   slider.addEventListener('input',()=>{takeOver();manualValue=m.fromSlider(slider.value);drawMotion();});
  }
  drawMotion();
  if(wasRunning&&!reduce.matches&&manualValue===null&&elapsed<m.dur){running=true;inFlight=requestAnimationFrame(tick);}
 }
});
reduce.addEventListener('change',()=>go(current,true));
const offsets=[];
const positions=scenes.flatMap((scene,i)=>{
 offsets.push(i===0?0:offsets[i-1]+scenes[i-1].steps);
 return Array.from({length:scene.steps},(_,step)=>({i,step}));
});
const navigation=ProjectionControls.mount({count:positions.length,replayAtEnd:true,goTo:index=>{
 const {i,step}=positions[index];
 if(i===current){showDerivationStep(step);noteUpdate();}
 else go(i,false,false,step);
}});
go((parseInt(location.hash.slice(1),10)||1)-1);
