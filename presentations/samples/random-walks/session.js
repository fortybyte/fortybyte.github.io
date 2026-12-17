(function(){
'use strict';
const M=window.Walk,F=window.Picture,script=window.Runbook,beats=script.beats;
const $=id=>document.getElementById(id);
const stage=$('stage'),canvas=$('field'),ctx=canvas.getContext('2d',{alpha:false});
const options=$('options'),eqBox=$('math'),credits=$('end'),aria=$('status');
const user=M.scratch(),motion=matchMedia('(prefers-reduced-motion: reduce)');
const valid=n=>Math.min(beats.length,Math.max(1,Number.isFinite(n)?Math.round(n):1));
const hashN=()=>valid(parseInt(location.hash.slice(1),10)||1);
const make=(parent,tag,content)=>{const el=parent.ownerDocument.createElement(tag);if(content!=null)el.textContent=content;parent.append(el);return el};
const fields=Object.keys(F.tex).map(key=>{
  const el=make(eqBox,'div');el.className='equation';el.hidden=true;el.dataset.tex=F.tex[key];
  katex.render(F.tex[key],el,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false,strict:'error'});
  return [key,el];
});
const mathEls=Object.fromEntries(fields);
TalkSources.render($('bibliography'),TalkSources.collect(beats),{columns:2});
let goal=hashN(),pos=goal,frame=0,active=false,ready=false,paused=false,tick=null;
let visibleButtons=[],lastOptions='',scene,scale=1,dragSeek=false,keyboardSeek=false;
let ratio=1;
const durations={12:1520,13:1390,15:1370,17:1200,21:1370,24:1610,27:1250,30:1430,33:1420,34:1320,36:1310,39:1380,1:2300,2:3050,3:1060,4:1970,5:1550,6:1350,8:2410,10:1330,14:1250,16:1380,18:1400,25:1450,28:1380,29:1800,31:1340,35:1600,37:1280,40:1420,43:1510,44:3570,45:1790};
function updatePosition(){
  const wanted='#'+goal;
  if(location.hash!==wanted)try{history.replaceState(null,'',wanted)}catch(err){location.hash=wanted}
}
function rescale(){
  scale=Math.min(innerWidth/1440,innerHeight/810);stage.style.setProperty('--frame-scale',String(scale));
  const next=Math.max(1,Math.min(2,Math.ceil(scale*(devicePixelRatio||1))));
  if(canvas.width!==next*1440||canvas.height!==next*810){ratio=next;canvas.width=1440*ratio;canvas.height=810*ratio}
  ctx.setTransform(ratio,0,0,ratio,0,0);
  if(ready)render();
}
function setOption(key,idx){
  if(active||!M.groups[goal])return;
  const spec=M.groups[goal].find(g=>g[0]===key);if(!spec||idx<0||idx>=spec[2].length)return;
  user[key]=idx;render();
}
function choices(){
  const groupList=M.groups[goal];
  const want=groupList&&!active&&Math.abs(pos-goal)<1e-6;
  options.hidden=!want;
  if(!want)return;
  const id=String(goal);
  if(lastOptions!==id) {
    options.replaceChildren();visibleButtons=[];lastOptions=id;
    for(let [key,name,values,labels] of groupList){
      const op=make(options,'div');op.className='choices';op.setAttribute('role','group');op.setAttribute('aria-label',name);
      make(op,'span',name);
      for(let k=0;k<values.length;k++){
        const str=String(labels?labels[k]:values[k]).replace('-','−'),button=make(op,'button',str);
        button.type='button';button.dataset.group=key;button.dataset.choice=String(k);
        button.setAttribute('aria-label',name+': '+str);button.setAttribute('aria-keyshortcuts',String(visibleButtons.length+1));
        button.addEventListener('click',()=>setOption(key,k));visibleButtons.push({button,key,k});
      }
    }
  }
  for(const b of visibleButtons)b.button.setAttribute('aria-pressed',String(user[b.key]===b.k));
}
function render(){
  scene=F.frame(ctx,pos,user);
  for(let [,el] of fields)if(!el.hidden)el.hidden=true;
  for(let entry of scene.eq){
    const el=mathEls[entry.key];el.hidden=false;
    el.style.left=entry.x+'px';el.style.top=entry.y+'px';el.style.fontSize=entry.size+'px';el.style.opacity=String(entry.alpha);
  }
  credits.hidden=pos<=47.52;credits.style.opacity=String(Math.max(0,Math.min(1,(pos-47.52)/.44)));
  choices();stage.dataset.position=String(pos);stage.dataset.beat=String(goal);stage.dataset.settled=String(!active&&pos===goal&&ready);
  stage.dataset.paused=String(paused);
  if(!active&&pos===goal){
    const shown=scene.labels.filter(t=>t.alpha>.8).map(t=>t.str).join(', ');
    const label=shown||'References and credits';
    canvas.setAttribute('aria-label',label);aria.textContent='Position '+goal+' of '+beats.length+'. '+label;
  }
}
function stop(){
  if(frame)cancelAnimationFrame(frame);frame=0;tick=null;active=false;paused=false;
}
function travel(now){
  if(!active||paused)return;
  if(tick===null)tick=now;
  const dt=Math.min(70,Math.max(now-tick,0));tick=now;
  const direction=Math.sign(goal-pos);
  const between=direction>0?Math.floor(pos):Math.ceil(pos)-1;
  const next=pos+direction*dt/(durations[between]||1040);
  if((goal-next)*direction<=.00001||motion.matches){stop();pos=goal;render();return}
  pos=next;render();frame=requestAnimationFrame(travel);
}
function visit(n,instant=false,restart=false){
  goal=valid(n);
  navigation.update(goal-1);updatePosition();stop();
  if(restart&&goal>1&&!motion.matches)pos=goal-1;
  if(instant||!ready||motion.matches||Math.abs(pos-goal)>1.98||Math.abs(pos-goal)<.00001){
    pos=goal;render();return;
  }
  active=true;render();frame=requestAnimationFrame(travel);
}
function pause(){
  if(!active)return;
  paused=!paused;tick=null;
  if(frame)cancelAnimationFrame(frame);
  if(!paused)frame=requestAnimationFrame(travel);
  render();
}
function reset(){
  Object.assign(user,M.scratch());lastOptions='';visit(1,true)
}



function key(event){
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  const k=event.key,one=k.toLowerCase(),tag=event.target?.tagName;
  if((k===' '||k==='Enter')&&['BUTTON','A'].includes(tag))return;
  if(k==='Escape'){
    document.activeElement?.blur?.();
    return;
  }
  if(k==='ArrowRight'||k==='PageDown'||k===' '||k==='Enter'){
    if(goal===beats.length)reset();else visit(goal+1);
  }else if(k==='ArrowLeft'||k==='PageUp'||k==='Backspace')visit(goal-1);
  else if(k==='Home')visit(1,true);
  else if(k==='End')visit(beats.length,true);
  else if(one==='r'){if(event.shiftKey)reset();else visit(goal,false,true)}
  else if(one==='p')pause();
  else if(/^[1-9]$/.test(k)&&!options.hidden){
    const b=visibleButtons[Number(k)-1];if(b)setOption(b.key,b.k);
  }else return;
  event.preventDefault()
}
const navigation=ProjectionControls.mount({count:beats.length,replayAtEnd:true,goTo(i){
  if(i===0&&goal===beats.length&&!dragSeek&&!keyboardSeek)reset();else visit(i+1,dragSeek||keyboardSeek)
}});
const slider=document.querySelector('.projection-seek input');
slider.addEventListener('input',()=>{dragSeek=true;queueMicrotask(()=>dragSeek=false)},true);
slider.addEventListener('keydown',()=>{keyboardSeek=true;queueMicrotask(()=>keyboardSeek=false)},true);
window.addEventListener('keydown',e=>key(e));
window.addEventListener('hashchange',()=>{if(hashN()!==goal)visit(hashN(),true)});
window.addEventListener('resize',rescale);
motion.addEventListener?.('change',()=>{if(motion.matches)visit(goal,true)});
let touch=null;
canvas.addEventListener('pointerdown',e=>{touch=[e.clientX,e.clientY]});
canvas.addEventListener('pointercancel',()=>touch=null);
canvas.addEventListener('pointerup',e=>{
  if(!touch)return;
  const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;
  if(Math.abs(dx)>50&&Math.abs(dy)<Math.abs(dx)/2)visit(goal-Math.sign(dx));
});
window.walkSnapshot=()=>({beat:goal,position:pos,settings:{...user},settled:!active&&ready,paused,scale,labels:scene.labels.map(z=>z.str),math:scene.eq.map(z=>z.key),anchors:scene.anchors.map(a=>({...a}))});
navigation.update(goal-1);rescale();
Promise.all([document.fonts.load('400 35px "Fira Sans"'),document.fonts.load('600 35px "Fira Sans"'),document.fonts.ready]).then(()=>{
  stage.dataset.fonts='ready';ready=true;visit(goal,true);
}).catch(()=>{stage.dataset.fonts='fallback';ready=true;visit(goal,true)});
})();
