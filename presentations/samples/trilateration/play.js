(() => {
'use strict';
const $=id=>document.getElementById(id), {slides}=ThreadGuide;
const stage=$('stage'),canvas=$('drawing'),ctx=canvas.getContext('2d',{alpha:false});
const ctl=$('control'),knob=$('knob'),amount=$('amount'),caption=$('caption');
const choices=Jig.fresh(),media=matchMedia('(prefers-reduced-motion: reduce)');
const credits=$('credits'),status=$('status'),eqs=$('equations');
const refs=TalkSources.collect(slides);TalkSources.render($('bibliography'),refs,{columns:1});
const math={};
for(const [n,rows] of Object.entries(Side.formulas)){
  const group=document.createElement('div');group.hidden=true;
  for(const [y,sz,expr,anchor] of rows){
    const el=document.createElement('div');el.className='formula';el.style.top=y+'px';el.style.fontSize=sz+'px';
    el.style.color=({A:'#86d8ca',B:'#efabc6',C:'#ffd54a'})[anchor]||'#f2f0e9';
    katex.render(expr,el,{displayMode:true,throwOnError:true,trust:false,output:'htmlAndMathml'});
    group.append(el);
  }
  eqs.append(group);math[n]=group;
}
const urlIndex=()=>{const m=/^#([0-9]+)(?:\.1)?$/.exec(location.hash);return m?Jig.clamp(+m[1],1,slides.length):1;};
let target=urlIndex(),time=target,raf=0,paused=false,last=0,ready=false,dpr=1,speed=1;
let pose=Jig.pose(time,choices),drag=null,oldMath=null;
const nav=ProjectionControls.mount({count:slides.length,goTo:i=>go(i+1),replayAtEnd:true});
nav.update(target-1);
function fit() {
  const availableHeight=innerHeight<600?Math.max(200,innerHeight-60):innerHeight;
  const scale=Math.min(innerWidth/1440,availableHeight/810);
  const left=(innerWidth-1440*scale)/2, top=(innerHeight-810*scale)/2;
  knob.style.left=(left+837*scale)+'px';
  knob.style.top=(top+684*scale-22)+'px';
  knob.style.width=(520*scale)+'px';
  stage.style.transform='translate(-50%,-50%) scale('+scale+')';
  dpr=Math.min(2.5,Math.max(1,Math.ceil((devicePixelRatio||1)*scale*2)/2));
  const W=Math.round(1440*dpr),H=Math.round(810*dpr);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
  ctx.setTransform(W/1440,0,0,H/810,0,0);
  if(ready)render();
}
const isSettled=()=>Math.abs(time-target)<1e-9;



function setKnob(n) {
  const d=Jig.controls[n];
  if(!d){ctl.hidden=knob.hidden=true;return;}
  caption.textContent=d[0];knob.setAttribute('aria-label',d[0]);
  if(knob.min!==String(d[1]))knob.min=String(d[1]);
  if(knob.max!==String(d[2]))knob.max=String(d[2]);
  if(knob.step!==String(d[3]))knob.step=String(d[3]);
  knob.value=String(choices[n]);const text=Jig.value(n,choices[n]);amount.textContent=text;
  knob.setAttribute('aria-valuetext',text);
}
function render(){
  pose=Jig.pose(time,choices);
  const done=isSettled(), log=done?[]:null;
  Loom.paint(ctx,pose,log);
  stage.dataset.step=String(target);stage.dataset.time=String(time);stage.dataset.settled=String(ready&&done);
  stage.dataset.paused=String(paused);
  const group=math[pose.index];
  if(oldMath!==group){if(oldMath)oldMath.hidden=true;if(group)group.hidden=false;oldMath=group;}
  eqs.style.opacity=String(pose.holdAlpha);
  credits.hidden=pose.index!==48;
  credits.style.opacity=String(pose.holdAlpha);
  ctl.hidden=knob.hidden=!Jig.controls[target]||target!==pose.index||pose.holdAlpha<.01;
  ctl.style.opacity=knob.style.opacity=String(pose.holdAlpha);knob.disabled=!done;
  if(done) {
    setKnob(target);
    const c=Jig.controls[target],words=log.map(x=>x.s).join('. ');
    const textual=(Side.formulas[target]||[]).map(o=>o[2]).join('; ');
    const detail=target===48?'References and credits':words+(textual?'. '+textual:'');
    const next='Slide '+target+' of 48. '+detail+(c?'. '+c[0]+': '+Jig.value(target,choices[target]):'');
    canvas.setAttribute('aria-label',detail);if(status.textContent!==next)status.textContent=next;
  }
  canvas.style.cursor=Jig.controls[target]&&[4,15,17,20,26,29,34,36,37,41,42,46,47].includes(target)&&done?'grab':'default';
}
function stopFrame(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
function duration(edge) {
  return (({1:1540,2:1850,4:1230,5:1490,7:1230,13:1430,14:1040,15:1160,18:1240,20:1300,24:1060,25:1030,
    26:990,31:1000,32:1150,34:1700,35:1540,36:1510,39:1640,41:1280,42:1510,43:1080,45:1150,46:1750,47:820})[edge]||800)/speed;
}
function frame(now){
  raf=0;
  if(paused||isSettled())return;
  const elapsed=last?Math.max(0,Math.min(85,now-last)):0;last=now;
  const edge=target>time?Math.floor(time):Math.ceil(time)-1;
  const next=time+Math.sign(target-time)*elapsed/duration(edge);
  time=target>time?Math.min(target,next):Math.max(target,next);render();
  if(!isSettled())raf=requestAnimationFrame(frame);else last=0;
}
function storeHash(){
  const hash='#'+target;
  if(location.hash===hash)return;
  try{history.replaceState(null,'',hash);}catch(_){location.hash=hash;}
}
function go(n,instant=false) {
  if(!Number.isFinite(n))return;
  n=Jig.clamp(Math.round(n),1,48);
  const prior=target;
  target=n;nav.update(target-1);stopFrame();paused=false;drag=null;
  if(prior!==target&&document.activeElement===knob)knob.blur();
  setKnob(n);storeHash();
  // A scrub jumps to the chosen hold. An adjacent reversal always retains
  // the existing fractional pose, including the direction of the thread.
  if(instant||media.matches||Math.abs(target-time)>1.00001||!ready)time=target;
  render();if(!isSettled())raf=requestAnimationFrame(frame);
}
function alter(x) {
  const d=Jig.controls[target];if(!d||!Number.isFinite(x))return;
  const val=d[1]+Math.round((x-d[1])/d[3])*d[3];
  choices[target]=+Jig.clamp(val,d[1],d[2]).toFixed(6);
  if(!isSettled())go(target,true);else render();
}
function pause() {
  if(isSettled())return;paused=!paused;stopFrame();
  if(!paused)raf=requestAnimationFrame(frame);render();
}
function keys(ev){
  if(ev.metaKey||ev.altKey||ev.ctrlKey||ev.defaultPrevented)return;
  const key=ev.key,lower=key.toLowerCase(),d=Jig.controls[target];
  if(key==='Escape'){
    ev.preventDefault();
    if(!isSettled())go(target,true);
    else if(ev.target&&typeof ev.target.blur==='function')ev.target.blur();return;
  }
  if(ev.target===knob&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageDown','PageUp','Home','End'].includes(key))return;
  if(ev.target?.closest?.('button,a')&&[' ','Enter'].includes(key))return;
  if(ev.repeat && ['r','p'].includes(lower)){ev.preventDefault();return;}
  if(lower==='p')pause();
  else if(lower==='r'){if(target===1)go(1,true);else{time=target-1;go(target);}}
  else if(key==='0'&&d)alter(d[4]);
  else if(['[',']'].includes(key)&&d)alter(choices[target]+d[3]*(key===']'?1:-1));
  else if(key==='Home')go(1,true);
  else if(key==='End')go(48,true);
  else if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(key))go(target===48?1:target+1);
  else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(key))go(Math.max(1,target-1));
  else return;
  ev.preventDefault();
}
const world=ev=>{const b=canvas.getBoundingClientRect();return [((ev.clientX-b.left)*1440/b.width-pose.originX)/pose.k,(pose.originY-(ev.clientY-b.top)*810/b.height)/pose.k];};
function direct(ev) {
  const [x,y]=world(ev),deg=Math.atan2(y,x)*180/Math.PI;
  switch(target) {
    case 4:alter((deg+360)%360);break;
    case 15:case 17:alter(Math.abs(x)*2);break;
    case 20:alter(x);break;
    case 26:alter(Math.abs(Math.hypot(x+4,y)-5));break;
    case 29:case 34:alter(y);break;
    case 36:case 41:case 42:case 46:{
      let a=deg+(drag?.endpointA?180:0);
      if(a>270)a-=360;if(a< -90)a+=360;
      alter(a);break;
    }
    case 37:case 47:{
      const opts=Jig.controls[target][6];
      const keyed=opts.map((name,i)=>[name==='?'?Infinity:Jig.distance(Jig.sites[name],[x,y]),i]).sort((a,b)=>a[0]-b[0]);
      if(keyed[0][0]<1)alter(keyed[0][1]);return;
    }
  }
}
canvas.addEventListener('pointerdown',ev=>{
  if(!isSettled()||!Jig.controls[target]||ev.button>0||ev.isPrimary===false)return;
  const w=world(ev);if(Math.abs(w[0])>9.5||Math.abs(w[1])>9.5||ev.clientX>canvas.getBoundingClientRect().left+canvas.getBoundingClientRect().width*.57)return;
  drag={id:ev.pointerId,endpointA:Jig.distance(w,pose.A)<Jig.distance(w,pose.B)};
  if(canvas.setPointerCapture)canvas.setPointerCapture(ev.pointerId);direct(ev);
});
canvas.addEventListener('pointermove',ev=>{if(drag&&isSettled()&&ev.pointerId===drag.id)direct(ev);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null;});
knob.addEventListener('input',()=>alter(knob.valueAsNumber));
document.addEventListener('keydown',keys);
addEventListener('hashchange',()=>{if(urlIndex()!==target)go(urlIndex(),true);});
addEventListener('resize',fit);
if(media.addEventListener)media.addEventListener('change',()=>{if(media.matches)go(target,true);});
fit();
async function start(){
  try {
    if(document.fonts){
      await Promise.all([document.fonts.load('400 30px "Fira Sans"'),document.fonts.load('600 32px "Fira Sans"')]);
      for(const group of Object.values(math))group.hidden=false;
      void eqs.offsetWidth;
      await document.fonts.ready;
    }
  } finally {
    for(const group of Object.values(math)){
      group.hidden=false;
      for(const el of group.children)el.style.setProperty('--fit',String(Math.min(1,532/Math.max(1,el.offsetWidth))));
      group.hidden=true;
    }
    oldMath=null;ready=true;go(target,true);stage.dataset.fonts='ready';
  }
}
start();
})();
