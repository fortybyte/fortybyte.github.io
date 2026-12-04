'use strict';
const display=document.querySelector('#composition'),screenArea=document.querySelector('#screen'),progress=document.querySelector('#progress');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,notes=null,anim=null,previousStart=null,elapsed=0,running=false,inFlight=0,demoValue=0;
let historyClock=historyAges[0],clockFrom=historyClock,clockTo=historyClock;
let duration=4200;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function stopFrame(){cancelAnimationFrame(inFlight);running=false;previousStart=null;}
function noteUpdate(){
 if(!notes||notes.closed||current<0)return;
 const s=scenes[current];notes.postMessage({type:'lecture-cue',place:`Cosmic expansion · ${current+1} of ${scenes.length}`,title:s.title,notes:s.notes,tex:''},'*');
}
let balanceScale=.5,balanceFrom=.5,balanceTo=.5;
function drawBalance(a){
 balanceScale=a;
 const density=display.querySelector('.density-bars');
 const matterTerm=matter/a**3;
 density.querySelector('.barlabel b').textContent=matterTerm.toFixed(2);
 density.querySelector('.track div').style.width=100*matterTerm/3.6+'%';
 paintCurvePoint(a);
 display.querySelector('#aRead').value=a.toFixed(3);
 display.querySelector('#epoch').value=a;
 display.classList.toggle('show-balance-answer',scenes[current].phase==='answer'&&Math.abs(a-atTurn)<1e-9);
}
let revealLevel=0,revealFrom=0,revealTo=0;
function setReveal(node,amount){
 node.style.opacity=amount;
 node.setAttribute('aria-hidden',amount<.01?'true':'false');
}
function paintResidual(level){
 revealLevel=level;
 const visible=n=>clamp(n,0,1);
 for(const bin of display.querySelectorAll('[data-far]')){
  setReveal(bin,visible((level-Number(bin.dataset.far)*.25)*2));
 }
 setReveal(display.querySelector('.distance-model'),visible(level-1));
 const captions=display.querySelectorAll('.residual-caption p');
 setReveal(captions[0],visible(1-level*4));
 setReveal(captions[1],visible((level-.83)*6)*visible(1-(level-1)*4));
 setReveal(captions[2],visible((level-1.65)/.35));
}
function tick(now){
 if(!running)return;
 if(previousStart!==null)elapsed+=now-previousStart;
 previousStart=now;demoValue=clamp(elapsed/duration,0,1);
 if(anim==='history'){
  historyClock=clockFrom+(clockTo-clockFrom)*demoValue;paintHistory(historyClock);
 }else if(anim==='residual'){
  paintResidual(revealFrom+(revealTo-revealFrom)*demoValue);
 }else drawBalance(balanceFrom+(balanceTo-balanceFrom)*demoValue);
 if(elapsed>=duration){stopFrame();return;}
 inFlight=requestAnimationFrame(tick);
}
function startMotion(previous,mode){
 if(scenes[current].group==='history'){
  anim='history';
  if(mode==='replay')historyClock=historyAges[Math.max(0,current-1)];
  else if(scenes[previous]?.group!=='history')historyClock=historyAges[current];
  clockFrom=historyClock;clockTo=historyAges[current];
  duration=Math.max(1,Math.abs(clockTo-clockFrom)*670);
  elapsed=0;
  if(reduce.matches||Math.abs(clockTo-clockFrom)<1e-10){
   historyClock=clockTo;elapsed=duration;paintHistory(historyClock);return;
  }
  paintHistory(historyClock);running=true;inFlight=requestAnimationFrame(tick);return;
 }
 const phase=scenes[current].phase;
 if(scenes[current].group==='residual'){
  anim='residual';revealTo=['near','far','model'].indexOf(phase);
  if(mode==='replay')revealLevel=Math.max(0,revealTo-1);
  else if(scenes[previous]?.group!=='residual')revealLevel=revealTo;
  revealFrom=revealLevel;elapsed=0;duration=Math.max(1,Math.abs(revealTo-revealFrom)*1350);
  if(reduce.matches||revealFrom===revealTo){elapsed=duration;paintResidual(revealTo);return;}
  paintResidual(revealFrom);running=true;inFlight=requestAnimationFrame(tick);return;
 }
 if(!phase){anim=null;return;}
 anim='balance';
 balanceTo=phase==='early'?.5:phase==='sweep'?1:atTurn;
 if(mode==='replay'){
  balanceScale=phase==='predict'?.5:phase==='sweep'?atTurn:balanceTo;
 }else if(scenes[previous]?.group!=='balance'){
  balanceScale=phase==='sweep'?atTurn:balanceTo;
 }
 balanceFrom=balanceScale;elapsed=0;
 duration=Math.max(1,Math.abs(balanceTo-balanceFrom)*8500);
 const slider=display.querySelector('#epoch');
 slider.disabled=phase!=='sweep';
 display.classList.toggle('interactive-balance',phase==='sweep');
 slider.onpointerdown=stopFrame;
 slider.oninput=()=>{
  stopFrame();balanceFrom=Number(slider.value);elapsed=0;duration=Math.max(1,(1-balanceFrom)*8500);
  drawBalance(balanceFrom);
 };
 if(reduce.matches||Math.abs(balanceTo-balanceFrom)<1e-10){
  elapsed=duration;drawBalance(balanceTo);return;
 }
 drawBalance(balanceFrom);running=true;inFlight=requestAnimationFrame(tick);
}
function go(i,mode){
 const dest=clamp(Math.round(i),0,scenes.length-1);
 if(dest===current&&!mode)return;
 const prev=current,oldGroup=scenes[prev]?.group;
 stopFrame();current=dest;
 const s=scenes[current];display.dataset.group=s.group;
 display.classList.toggle('opening-hold',dest===0);
 if(oldGroup!==s.group||!['history','balance','residual'].includes(s.group)||mode==='resize')display.innerHTML=s.body();
 for(const node of display.querySelectorAll('[data-tex]'))katex.render(node.dataset.tex,node,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
 if(oldGroup!==s.group)display.getAnimations().forEach(a=>a.cancel());
 if(oldGroup!==s.group&&s.group!=='residual'&&prev!==-1&&!reduce.matches){
  display.animate([{transform:'translateX('+((dest>=prev)?14:-14)+'px)',opacity:.65},{transform:'translateX(0)',opacity:1}],{duration:220,easing:'ease-out'});
 }
 progress.max=scenes.length-1;progress.value=current;progress.style.setProperty('--pc',(100*current/(scenes.length-1))+'%');progress.setAttribute('aria-valuetext',s.title);
 screenArea.scrollTop=0;history.replaceState(null,'','#'+(current+1));startMotion(prev,mode);noteUpdate();
}
function openNotes(){
 if(notes&&!notes.closed){notes.close();notes=null;return;}
 notes=window.open('notes.html','expansionTurningPointPresenter','popup=yes,width=650,height=690');
 if(notes)notes.focus();
}
function keys(k){
 if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(k))go(current+1);
 else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k))go(current-1);
 else if(k==='Home')go(0);else if(k==='End')go(scenes.length-1);
 else if(k.toLowerCase()==='n')openNotes();
 else if(k.toLowerCase()==='r')go(current,'replay');
 else if(k.toLowerCase()==='p'&&anim){if(running)stopFrame();else if(!reduce.matches&&elapsed<duration){running=true;inFlight=requestAnimationFrame(tick);}}
 else if(k==='Escape'&&notes&&!notes.closed){notes.close();notes=null;}
 else return false;return true;
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.target.matches('input,a,button')&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End','PageUp','PageDown','Enter',' '].includes(e.key))return;
 if(keys(e.key))e.preventDefault();
});
window.addEventListener('message',e=>{if(!notes||e.source!==notes)return;if(e.data?.type==='lecture-notes-ready')noteUpdate();if(e.data?.type==='lecture-key')keys(e.data.key);});
progress.addEventListener('input',()=>go(Number(progress.value)));
let pointer=null;
screenArea.addEventListener('pointerdown',e=>{if(!e.target.closest('input,a,label,button'))pointer=[e.clientX,e.clientY];});
screenArea.addEventListener('pointercancel',()=>pointer=null);
screenArea.addEventListener('pointerup',e=>{
 if(!pointer)return;let [x,y]=pointer;pointer=null;
 if(e.target.closest('input,a,label,button'))return;
 let dx=e.clientX-x,dy=e.clientY-y;
 if(Math.abs(dx)>48&&Math.abs(dx)>1.4*Math.abs(dy)){go(current+(dx<0?1:-1));return;}
 if(Math.abs(dx)+Math.abs(dy)>16)return;
 if(x>innerWidth*2/3)go(current+1);
 else if(x<innerWidth/3)go(current-1);
});
window.addEventListener('hashchange',()=>go((parseInt(location.hash.slice(1),10)||1)-1));
function narrow(){return innerWidth<=700;}
let mobile=narrow();
window.addEventListener('resize',()=>{if(narrow()!==mobile){mobile=narrow();go(current,'resize');}});
reduce.addEventListener('change',()=>go(current,'media'));
go((parseInt(location.hash.slice(1),10)||1)-1);
