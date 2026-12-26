'use strict';
const beats = slides.flatMap(slide => Array.from({length:slide.parts},(_,k)=>({slide,k})));
const entries = TalkSources.collect(slides);
const $ = id=>document.getElementById(id);
const controls = $('control'), dial = $('dial'), scene = $('scene'), contents = $('contents');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let index=0, shown, motion, frame, paused=false, lastSources;
const nav=ProjectionControls.mount({
  count:beats.length,goTo:i=>go(i,document.activeElement?.type==='range' && document.activeElement!==dial),
  replayAtEnd:true,onBoardChange:()=>{resumeClock();}
});
function resize(){
  const scale=Math.min(innerWidth/1600,innerHeight/900);
  $('stage').style.transform=`scale(${scale}) translate(-50%,-50%)`;
}
resize();
addEventListener('resize',resize);
function target(i){
  const {slide,k}=beats[i];
  const a={};
  for(const [key,vals] of Object.entries(slide.params||{})) a[key]=vals[k];
  return {slide,s:k,a,opacity:1};
}
function draw(state){
  shown=state;
  const {slide,s,a,opacity}=state;
  scene.style.opacity=opacity;
  scene.innerHTML=slide.draw(s,a);
  if(['opening','predict'].includes(slide.id)){
    const chart=scene.querySelector('svg');
    const outcome = 'Six prior students studied from one to six hours. The first three failed and the last three passed. A different student studied four hours. Their result is unknown. Passing requires 70 out of 100.';
    const info = slide.id==='opening'||s<3 ? '' : ' A yellow point marks a probability of 73.1 percent.'+(s<4?'':' The cutoff is '+fmt(a.t,2)+'.');
    if(chart){chart.setAttribute('role','img');chart.setAttribute('aria-label',outcome+info)}
  }
  if($('bibliography'))TalkSources.render($('bibliography'),entries,{columns:3});
  const opt=slide.control;
  const stop=opt?.at??(slide.parts-1);
  const reveal=opt?.manual ? ramp(1-Math.abs(s-stop),.5,.85) : show(stop-Math.abs(s-stop),stop);
  const active=opt&&reveal>0;
  controls.hidden=!active;
  controls.inert=slide!==beats[index].slide||beats[index].k!==stop;
  if(active){
    const {key,label,min,max,step,digits}=opt;
    if(dial.dataset.key!==slide.id){
      dial.dataset.key=slide.id;
      Object.assign(dial,{min,max,step});
      controls.querySelector('label').textContent=label;
    }
    dial.value=a[key];
    const n=dial.valueAsNumber;
    controls.querySelector('output').textContent=fmt(n,digits);
    controls.style.opacity=opacity*reveal;
  }
}
dial.oninput=()=>{
  if(nav.boardOpen||controls.inert)return;
  motion=null;
  paused=false;
  const state=target(index);
  state.a[state.slide.control.key]=dial.valueAsNumber;
  draw(state);

};
const ease=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
function transition(from,to,t){
  if(from.slide!==to.slide){
    if(t<.5) return {...from,opacity:from.opacity*(1-ease(t/.45))};
    return {...to,opacity:ease((t-.55)/.45)};
  }
  const f=ease(t);
  const a={};
  for(const key in to.a) a[key]=lerp(from.a[key]??to.a[key],to.a[key],f);
  return {slide:to.slide,s:lerp(from.s,to.s,f),a,opacity:lerp(from.opacity,1,f)};
}
function tick(now){
  if(!motion||paused||nav.boardOpen||contents.open)return;
  const m=motion;
  m.elapsed+=Math.max(0,Math.min(80,now-m.time));
  m.time=now;
  if(m.elapsed>=m.duration||reduced.matches){draw(m.to);motion=null;return}
  const t=m.elapsed/m.duration;
  const state=transition(m.from,m.to,t);
  draw(state);
  frame=requestAnimationFrame(tick);
}
function resumeClock(){
  cancelAnimationFrame(frame);
  if(!motion||paused||nav.boardOpen||contents.open)return;
  motion.time=performance.now();
  frame=requestAnimationFrame(tick);
}
function go(i,seek=false,replay=false){
  if(nav.boardOpen||i<0||i>=beats.length)return;
  if(contents.open)contents.close();
  const old=index;

  if(motion&&!seek&&!replay&&i!==old)draw(target(old));
  index=i;
  nav.update(i);
  const {slide,k}=beats[i], dest=target(i);
  const name=`${i+1} of ${beats.length}. ${slide.title}. Part ${k+1} of ${slide.parts}.`;
  document.querySelector('.projection-seek input').setAttribute('aria-valuetext',name);
  $('position').textContent=name;
  if(location.hash!=='#'+(i+1))history.replaceState(null,'','#'+(i+1));
  paused=false;
  motion=null;
  cancelAnimationFrame(frame);
  if(dial===document.activeElement)dial.blur();
  if(replay && k>0)draw(target(i-1));
  if(!shown||seek||reduced.matches||(!replay&&old===i))draw(dest);
  else{
    const duration=shown.slide!==slide?360:slide.speed?.[Math.max(k,Math.ceil(shown.s))]||440;
    motion={from:shown,to:dest,duration,elapsed:0};
    resumeClock();
  }

}
function menu(){
  if(contents.open){contents.close();return}
  const links=$('links');
  links.replaceChildren();
  for(const slide of slides){
    const i=beats.findIndex(b=>b.slide===slide);
    const btn=document.createElement('button');
    btn.innerHTML=`<span>${i+1}</span>${slide.title}`;
    btn.onclick=()=>go(i,true);
    if(slide===beats[index].slide)btn.setAttribute('aria-current','true');
    links.append(btn);
  }
  contents.showModal();
  links.querySelector('[aria-current]')?.focus();
}
$('close').onclick=()=>contents.close();
contents.onclose=resumeClock;
function keys(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||nav.boardOpen)return;
  const key=e.key.toLowerCase();
  if(contents.open){if(key==='c')contents.close();return}
  if(e.target.closest?.('select')||e.target===dial&&['arrowleft','arrowright','arrowdown','arrowup','home','end','pageup','pagedown'].includes(key))return;
  if((key==='enter'||key===' ')&&e.target.closest?.('button,a'))return;
  let action;
  if(['arrowright','arrowdown',' ','pagedown','enter'].includes(key))action=()=>go((index+1)%beats.length,index===beats.length-1);
  if(['arrowleft','arrowup','pageup','backspace'].includes(key))action=()=>go(index-1);
  if(key==='home')action=()=>go(0,true);
  if(key==='end')action=()=>go(beats.length-1,true);
  if(key==='r')action=()=>go(index,false,true);
  if(key==='p')action=()=>{if(motion){paused=!paused;resumeClock();}};
  if(key==='s')action=()=>{
    const first=beats.findIndex(b=>b.slide.id==='references');
    if(index>=first&&lastSources!==undefined)go(lastSources,true);
    else {lastSources=index;go(first,true)}
  };
  if(key==='c')action=menu;
  if(key==='escape')action=()=>e.target.blur?.();
  if(action){e.preventDefault();if(!e.repeat)action()}
}

scene.addEventListener('click',event=>{
  if(event.button!==0||event.target.closest('a,button,input,select')||nav.boardOpen||contents.open||!getSelection().isCollapsed)return;
  if(index<beats.length-1)go(index+1);
});
window.addEventListener('keydown',e=>keys(e));
window.addEventListener('hashchange',()=>{const i=Number(location.hash.slice(1))-1;if(Number.isInteger(i))go(i,true)});
const first=Number(location.hash.slice(1))-1;
go(beats[first]?first:0,true);
