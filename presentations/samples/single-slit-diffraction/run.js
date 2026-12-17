/* Discrete controls own the requested stop; the canvas owns continuous
   state. All paths, including keyboard and notes, land on the same stops. */
(function(){
'use strict';
const F=window.Frames, {beats}=window.Talk, count=beats.length;
const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('bench'),
 ctx=canvas.getContext('2d',{alpha:false}),dock=$('knob'),dial=$('dial'),label=$('knob-label'),
 read=$('reading'),status=$('status'),credits=$('credits'),math=$('math'),dialog=$('help');
const eqs=new Map(), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const lim=x=>Math.min(count,Math.max(1,Math.round(x)||1));
const hashIndex=()=>lim(Number(location.hash.slice(1).split('.')[0]));
let n=hashIndex(), visible=F.state(n), result={}, frame=null,serial=0,manualMotion=null;
let demoProgress=null,pauseAt=null,continueMove=null;
function reduced(){return manualMotion===null?reduce.matches:manualMotion}
function size(){
 const scale=Math.min(innerWidth/1600,innerHeight/900);
 document.documentElement.style.setProperty('--fit',scale);
 const px=Math.max(1,Math.min(2,scale*(devicePixelRatio||1)));
 const width=Math.round(1600*px),height=Math.round(900*px);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 ctx.setTransform(width/1600,0,0,height/900,0,0);
}
function equation({tex,x,y,sz,color,alpha},keys){
 const key=tex+'|'+sz+'|'+color;
 let el=eqs.get(key);
 if(!el){
   el=document.createElement('div');el.className='display-math';el.dataset.tex=tex;
   el.style.fontSize=sz+'px';el.style.color=color;
   katex.render(tex,el,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false,strict:'error'});
   math.append(el);eqs.set(key,el)
 }
 keys.add(key);el.hidden=false;el.style.left=x+'px';el.style.top=y+'px';el.style.opacity=String(alpha);
 // Reserve the analytical half of the stage at letterboxed sizes.
 const max=x>1000?Math.min(710,(1555-x)*2):1440;
 if(el.offsetWidth>max)el.style.fontSize=Math.floor(sz*max/el.offsetWidth)+'px';
}
function stop(){
 serial++;
 if(frame!==null)cancelAnimationFrame(frame);
 frame=null;demoProgress=null;pauseAt=null;continueMove=null;stage.dataset.paused='false';
}
function pause(){
 if(!continueMove)return;
 if(pauseAt===null){
   pauseAt=performance.now();
   if(frame!==null)cancelAnimationFrame(frame);
   frame=null;
   stage.dataset.moving='false';stage.dataset.paused='true';status.textContent='Paused';
 }else{
   stage.dataset.paused='false';stage.dataset.moving='true';status.textContent='Continuing';
   const delay=performance.now()-pauseAt;pauseAt=null;continueMove(delay);
 }
}
function render(s){
 visible=s;
 const keys=new Set();
 result=F.render(ctx,s,d=>equation(d,keys));
 for(const [key,el] of eqs)if(!keys.has(key))el.hidden=true;
 const k=F.knobs[n],alpha=F.smooth((s.t-(count-.54))/.54);
 credits.hidden=alpha<=.00001;
 credits.style.opacity=String(alpha);
 credits.inert=n!==count;
 // A slider belongs only to its own scientific state.
 const controlAlpha=k?F.smooth(1-Math.abs(s.t-n)/.34):0;
 dock.hidden=!k||controlAlpha<.001;
 dock.style.opacity=String(controlAlpha);
 dock.inert=dock.hidden;
 if(k&&!dock.hidden){
   const v=Math.max(k[2],Math.min(k[3],s[k[0]]));
   dial.value=String(v);
   read.textContent=F.format(n,v);
   dial.setAttribute('aria-valuetext',read.textContent);
   dial.style.setProperty('--q',(v-k[2])/(k[3]-k[2])*100+'%');
 }
 stage.dataset.at=s.t.toFixed(4);stage.dataset.ready='true';
}
const entries=TalkSources.collect(beats);
TalkSources.render($('bibliography'),entries,{columns:2});
const nav=ProjectionControls.mount({count,goTo(i){const seek=document.activeElement?.closest?.('.projection-seek');go(i+1,{jump:!!seek})},replayAtEnd:true});
function setStop(to){
 n=lim(to);nav.update(n-1);
 const b=beats[n-1],k=F.knobs[n];
 stage.dataset.beat=String(n);canvas.setAttribute('aria-label',b.title);
 status.textContent='View '+n+' of '+count+': '+b.title+(k?'. Use up and down for '+k[1]+'.':'');
 if(k){
    label.textContent=k[1];dial.min=String(k[2]);dial.max=String(k[3]);dial.step=String(k[4]);
    dial.setAttribute('aria-label',k[1]);
 }else if(document.activeElement===dial)stage.focus({preventScroll:true});
 if(location.hash!=='#'+n){
   try{history.replaceState(null,'','#'+n)}catch{location.hash=String(n)}
 }
 
}
function rest(s){
 render(s);frame=null;demoProgress=null;pauseAt=null;continueMove=null;stage.dataset.moving='false';stage.dataset.paused='false';
}
function go(to,{jump=false,replay=false}={}){
 to=lim(to);
 const prev=n,forward=to>prev;
 if(to===n&&!jump&&!replay)return;
 stop();
 if(replay)visible=F.state(Math.max(1,to-1));
 const before={...visible},after=F.state(to),id=serial;
 setStop(to);
 if(jump||reduced()||Math.abs(to-before.t)>2.45||to===1&&prev===count){
   rest(after);return;
 }
 const k=F.knobs[to],sweep=k&&(forward||replay);
 let ms=(([2,5,10,11,17,18,19,20,23,27,28,34,38,40].map(F.viewOf).includes(Math.max(to,prev))||(Math.max(to,prev)>=12&&Math.max(to,prev)<=16))?1520:1020);
 if(Math.abs(to-before.t)<1)ms=Math.max(190,ms*Math.abs(to-before.t));
 let start=performance.now();const stops=sweep?[after[k[0]],...k[6]]:[];
 let pace=0;
 if(sweep)pace=1150;
 stage.dataset.moving='true';
 function draw(now){
   if(serial!==id)return;
   const dt=Math.max(0,now-start);
   if(dt<ms)render(F.mix(before,after,F.smooth(dt/ms)));
   else if(sweep&&dt-ms<pace*(stops.length-1)){
     const f=(dt-ms)/pace,i=Math.floor(f),u=F.smooth((f-i)*1.26);
     const v=stops[i]+(stops[i+1]-stops[i])*u;
     demoProgress=f;render({...after,[k[0]]:v});
   }else{rest(after);return}
   frame=requestAnimationFrame(draw);
 }
 continueMove=delay=>{start+=delay;frame=requestAnimationFrame(draw)};
 draw(start);
}
function change(value){
 const k=F.knobs[n];if(!k)return;
 stop();
 const v=Math.round((Math.max(k[2],Math.min(value,k[3]))-k[2])/k[4])*k[4]+k[2];
 rest({...F.state(n),[k[0]]:Number(v.toFixed(6))});
}
dial.addEventListener('input',()=>change(dial.valueAsNumber));
dial.addEventListener('change',()=>{if(!dock.hidden)change(dial.valueAsNumber)});
function onKey(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||dialog.open)return;
 const key=e.key.toLowerCase(),t=e.target;
 if(t.tagName==='INPUT'&&['arrowleft','arrowright','arrowup','arrowdown','home','end'].includes(key))return;
 if((t.tagName==='BUTTON'||t.tagName==='A')&&['enter',' '].includes(key))return;
 let handled=true;
 if(key==='escape'){stage.focus({preventScroll:true})}
 else if(['arrowright',' ','pagedown','enter'].includes(key))go(n===count?1:n+1);
 else if(key==='arrowleft'||key==='pageup')go(n-1);
 else if(key==='home')go(1,{jump:true});
 else if(key==='end')go(count,{jump:true});
 else if(key==='r')e.shiftKey?go(1,{jump:true}):go(n,{replay:true});
 else if(key==='p')pause();
 else if(key==='m'){manualMotion=!reduced();if(reduced()&&continueMove)go(n,{jump:true});status.textContent=reduced()?'Reduced motion':'Motion enabled';}
 else if(key==='f'){
  const action=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();
  if(action?.catch)action.catch(()=>{status.textContent='Full screen unavailable. Use the browser’s own full-screen command.'});
 }
 else if(key==='?'||key==='h')dialog.showModal();
 else if(key==='arrowup'||key==='arrowdown'){
  const k=F.knobs[n];if(k)change(visible[k[0]]+(key==='arrowup'?1:-1)*k[4]*(e.shiftKey?10:1));else go(n+(key==='arrowup'?-1:1))
 }else handled=false;
 if(handled)e.preventDefault();
}


window.addEventListener('keydown',onKey);
window.addEventListener('resize',()=>{size();render(visible)});
window.addEventListener('hashchange',()=>{if(hashIndex()!==n)go(hashIndex(),{jump:true})});
reduce.addEventListener?.('change',()=>{if(reduced()&&continueMove)go(n,{jump:true})});
$('dismiss').addEventListener('click',()=>dialog.close());
document.querySelector('.projection-seek input').addEventListener('pointerup',()=>stage.focus({preventScroll:true}));
let touch=null;
canvas.addEventListener('touchstart',e=>{if(e.touches.length===1)touch=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
canvas.addEventListener('touchend',e=>{if(!touch)return;const t=e.changedTouches[0],x=t.clientX-touch[0],y=t.clientY-touch[1];touch=null;if(Math.abs(x)>55&&Math.abs(x)>1.6*Math.abs(y))go(n+(x<0?1:-1))},{passive:true});
size();go(n,{jump:true});
Promise.all([document.fonts.load('400 34px "Fira Sans"'),document.fonts.load('600 48px "Fira Sans"'),document.fonts.ready]).then(()=>render(visible)).catch(()=>render(visible));
window.apertureView=()=>({beat:n,model:{...visible},scene:JSON.parse(JSON.stringify(result)),moving:frame!==null,paused:pauseAt!==null,sweep:demoProgress,reduced:reduced(),count});
})();
