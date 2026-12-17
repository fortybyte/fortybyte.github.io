(()=>{
'use strict';
const $=s=>document.getElementById(s),stage=$('stage'),plate=$('plate'),ctx=plate.getContext('2d'),equations=$('math'),dock=$('dock'),sweep=$('sweep'),ballot=$('ballot'),credits=$('credits');
const {holds,controls:experiments,votes,render}=window.Lesson,count=holds+3;
const refs=TalkSources.collect(window.studySources),reduce=matchMedia('(prefers-reduced-motion: reduce)'),
 scale=t=>Math.max(0,Math.min(t,1)),ease=t=>(t=scale(t),t*t*(3-2*t)),mix=(x,y,t)=>x+(y-x)*t;
let index=0,position=1,goal=1,prior=null,stopped=false,rAF=0,scaleFactor=1,dragging=false,guarded=null;
const coldTargets=new Set([4,5,9,10,14,15,18,19,23,24,27,28,29,30,31,40]);
const state=Object.fromEntries(Object.entries(experiments).map(([k,v])=>[k,v.start])),selected={};
const live=new Map();
let pw=0;
function drawMark(m,g,alpha,tick){
 if(alpha<.001||!(goal>=m.gate&&(index===goal||Math.floor(position)>=m.gate)))return;
 const [x,y,u,v,w]=g;
 ctx.strokeStyle=m.color;ctx.fillStyle=m.color;ctx.globalAlpha=alpha;
 switch(m.kind){
  case 'line':ctx.beginPath();ctx.lineWidth=w;ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();break;
  case 'path':ctx.beginPath();ctx.lineWidth=m.width||3;ctx.moveTo(x,y);for(let i=2;i<g.length;i+=2)ctx.lineTo(g[i],g[i+1]);ctx.stroke();break;
  case 'bar':ctx.fillRect(x,y,u,v);break;
  case 'dot':ctx.beginPath();ctx.arc(x,y,u,0,2*Math.PI);ctx.fill();break;
  case 'ring':ctx.beginPath();ctx.arc(x,y,u,0,2*Math.PI);ctx.lineWidth=v;ctx.stroke();break;
  case 'arc':ctx.beginPath();ctx.arc(x,y,u,v,w);ctx.lineWidth=m.width||3;ctx.stroke();break;
  case 'word':ctx.font=(v||400)+' '+u+'px "Fira Sans",sans-serif';ctx.textBaseline='middle';ctx.textAlign=m.align;ctx.fillText(m.word,x,y);break;
  case 'math':{
   let el=live.get(m.id);if(!el){el=document.createElement('div');live.set(m.id,el);equations.append(el)}
   if(el.dataset.tex!==m.word){el.dataset.tex=m.word;katex.render(m.word,el,{displayMode:true,throwOnError:true,trust:false})}
   Object.assign(el.style,{left:x+'px',top:y+'px',fontSize:u+'px',opacity:''+alpha,color:m.color});el.turn=tick;break;
  }
 }
}
function painting(n,other=0){
 ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,1600,900);ctx.lineCap='round';ctx.lineJoin='round';
 const tick=++pw;
 if(guarded){
  const safe=render(goal,state[goal]),interval=Math.max(.001,Math.abs(guarded.from-goal));
  const phase=1-Math.abs(position-goal)/interval;
  for(const m of safe.values())drawMark(m,m.points,m.alpha*(.63+.37*ease(phase)),tick);
  for(const [k,el]of live)if(el.turn!==tick){el.remove();live.delete(k)}
  ctx.globalAlpha=1;return safe;
 }
 const aa=render(n,state[n]),bb=other?render(n+1,state[n+1]):new Map();
 const smooth=(a,b)=>b&&a.kind===b.kind&&a.word===b.word&&a.points.length===b.points.length&&a.align===b.align&&a.color===b.color&&a.gate===b.gate;
 for(let a of aa.values()){
  const b=bb.get(a.id);
  if(smooth(a,b)){
   const t=ease(other);
   drawMark(a,a.points.map((p,i)=>mix(p,b.points[i],t)),mix(a.alpha,b.alpha,t),tick);
  }else drawMark(a,a.points,a.alpha*(1-ease((other-.08)/(a.word?.32:.54))),tick);
 }
 for(let b of bb.values())if(!smooth(b,aa.get(b.id)))drawMark(b,b.points,b.alpha*ease((other-(b.word?.55:.34))/(b.word?.38:.60)),tick);
 for(const [k,el]of live)if(el.turn!==tick){el.remove();live.delete(k)}
 ctx.globalAlpha=1;
 return aa;
}
function resize(){
 scaleFactor=Math.min(innerWidth/1600,innerHeight/900);document.documentElement.style.setProperty('--zoom',scaleFactor);
 const portrait=innerHeight>innerWidth;
 const nominal=innerHeight/2+350*scaleFactor+(portrait?46:0),baseSafe=innerHeight-69;
 const safe=baseSafe-(!portrait&&innerHeight<=450?10:0);
 document.documentElement.style.setProperty('--dock-shift',Math.max(0,nominal-baseSafe)+'px');
 dock.style.top=Math.round(Math.min(safe,nominal))+'px';
 dock.style.width=Math.round(Math.max(110,Math.min(innerWidth-20,(sweep.hidden?1300:850)*scaleFactor+(portrait?144:0))))+'px';
 dispatchEvent(new Event('guilloche:refresh'));
}
function changeControl(n){
 const e=experiments[n];state[n]=sweep.valueAsNumber;sweep.setAttribute('aria-valuetext',e.name(state[n]));drawHeld(n);
}
function vote(n,i){
 selected[n]=selected[n]===i?undefined:i;
 [...ballot.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(selected[n]===j)));
}
function setup(n){
 const e=experiments[n],v=votes[n];
 dock.hidden=!(e||v);sweep.hidden=!e;ballot.hidden=!v;ballot.replaceChildren();
 if(e){
  Object.assign(sweep,{min:e.lo,max:e.hi,step:e.step,value:state[n]});sweep.setAttribute('aria-label',e.label);
  sweep.setAttribute('aria-valuetext',e.name(state[n]));
 }
 if(v)for(let i=0;i<v.length;i++){
  const b=document.createElement('button');b.type='button';b.textContent=v[i];b.setAttribute('aria-pressed',String(selected[n]===i));
  b.onclick=()=>vote(n,i);ballot.append(b);
 }
 resize();
}
function drawHeld(n){
 const marks=painting(n);
 plate.setAttribute('aria-label',[...marks.values()].filter(x=>x.word&&x.gate<=n).map(x=>x.word).join('; '));
}
function showRefs(n){
 const k=n-holds-1,s=k*4;
 TalkSources.render($('sources'),refs.slice(s,s+4),{columns:2,start:s+1});
 $('credit').innerHTML=[
 'Microsoft Azure LLM inference trace (2023), CC BY 4.0. Adapted elapsed clocks, subsets, toy scheduling model and original drawings.',
 '<a href="AZURE-LICENSE.txt">Source license</a>. Device performance, completion times and actual dispatch data are not supplied by the trace.',
 'Fira Sans: <a href="fonts/OFL.txt">SIL Open Font License</a>. Equations: <a href="katex/LICENSE">KaTeX</a> and <a href="katex/FONT-LICENSE">font licenses</a>.'
 ][k]||'';
}
const duration=n=>({1:1710,2:1150,3:1080,4:1210,5:1160,6:1240,7:1450,8:1330,9:1240,10:1260,13:1330,14:1180,17:1140,19:1150,21:1230,23:1260,24:1440,25:1290,26:1180,27:1500,28:1380,29:1490,30:1270,33:1110,34:1280,35:1310,36:1180,39:1410,40:1380,43:1270,44:1750})[n]||1010;
const nav=ProjectionControls.mount({count,goTo:i=>navigate(i+1,dragging||document.activeElement===document.querySelector('.projection-seek input')),replayAtEnd:true});
const seek=document.querySelector('.projection-seek input');seek.dataset.guilloche='off';
seek.addEventListener('input',()=>{dragging=true;queueMicrotask(()=>dragging=false)},{capture:true});
function settle(){
 position=goal;index=goal;prior=null;stopped=false;guarded=null;document.body.dataset.motion='still';
 cancelAnimationFrame(rAF);rAF=0;
 credits.hidden=goal<=holds;plate.hidden=goal>holds;equations.hidden=goal>holds;
 if(goal>holds)showRefs(goal);else drawHeld(goal);
 setup(goal);
}
function animate(now){
 if(stopped)return;
 if(prior===null)prior=now;
 const edge=position>goal?goal:Math.floor(position),elapsed=now-prior;prior=now;
 position+=Math.sign(goal-position)*Math.min(elapsed/duration(edge),Math.abs(goal-position));
 if(Math.abs(goal-position)<1e-7){settle();return}
 const n=Math.floor(position);painting(n,position-n);rAF=requestAnimationFrame(animate);
}
function navigate(n,instant=false,again=false){
 n=Math.max(1,Math.min(count,n));if(n===goal&&index===n&&!instant&&!again)return;
 const was=goal;goal=n;stopped=false;prior=null;cancelAnimationFrame(rAF);
 guarded=coldTargets.has(n)&&(votes[n]||n<was||n<=position||again)?{from:position}:null;
 if(guarded&&votes[n])delete selected[n];
 nav.update(n-1);document.body.dataset.beat=String(n);
 if(location.hash!=='#'+n){try{history.replaceState(null,'','#'+n)}catch{location.hash=String(n)}}
 if(n===1&&was===count){for(const [k,e]of Object.entries(experiments))state[k]=e.start;for(const k of Object.keys(selected))delete selected[k]}
 if(instant||reduce.matches||Math.abs(n-position)>1||n>holds||position>holds||position===n){settle();return}
 index=0;document.body.dataset.motion='moving';dock.hidden=true;plate.removeAttribute('aria-label');
 if(dock.contains(document.activeElement))document.activeElement.blur();
 painting(Math.floor(position),position%1);rAF=requestAnimationFrame(animate);
}
function toggle(){
 if(index)return;stopped=!stopped;document.body.dataset.motion=stopped?'paused':'moving';
 cancelAnimationFrame(rAF);if(!stopped){prior=null;rAF=requestAnimationFrame(animate)}
}
function clearChoice(){
 if(!index)settle();if(experiments[goal]){sweep.value=experiments[goal].start;changeControl(goal)}
 else if(votes[goal]){delete selected[goal];setup(goal)}
}
sweep.addEventListener('input',()=>{if(experiments[index])changeControl(index)});
function decode(){const n=Number(location.hash.slice(1));return Number.isInteger(n)&&n>=1&&n<=count?n:1}
addEventListener('hashchange',()=>navigate(decode(),true));
addEventListener('resize',resize);
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 const key=e.key,target=e.target,form=target===sweep||target===seek;
 if(form&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(key))return;
 if((key===' '||key==='Enter')&&target?.matches('button,a'))return;
 if(['ArrowDown','ArrowRight','PageDown',' '].includes(key))navigate(goal+1);
 else if(['ArrowUp','ArrowLeft','PageUp','Backspace'].includes(key))navigate(goal-1);
 else if(key==='Home')navigate(1,true);
 else if(key==='End')navigate(count,true);
 else if(key.toLowerCase()==='p')toggle();
 else if(key.toLowerCase()==='r'){if(e.shiftKey)navigate(1,true);else if(goal>1&&goal<=holds&&!reduce.matches){position=goal-1;navigate(goal,false,true)}}
 else if(key==='0')clearChoice();
 else if(key==='Escape'&&form)target.blur();
 else return;e.preventDefault();
});
let start;
stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{
 if(!start)return;const p=e.changedTouches[0],x=p.clientX-start.clientX,y=p.clientY-start.clientY;
 if(Math.abs(x)>Math.max(45,2*Math.abs(y)))navigate(goal+(x<0?1:-1));start=null;
},{passive:true});
reduce.addEventListener('change',()=>{if(reduce.matches&&!index)settle()});
resize();
Promise.all([document.fonts.load('400 40px "Fira Sans"'),document.fonts.load('600 70px "Fira Sans"')]).then(()=>{
 navigate(decode(),true);document.body.dataset.ready='true';
});
})();




