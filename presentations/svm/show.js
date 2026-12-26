(() => {
  const stage=document.getElementById('stage'),copy=document.getElementById('copy');
  const canvas=document.getElementById('scene'),announce=document.getElementById('announce');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0, live, opacity=1, motion, raf, pausedAt, content, active;
  let rotation=-.36, orbit=null, pointed=-1;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>x*x*(3-2*x);
  function resize() {
    stage.style.setProperty('--fit',Math.min(innerWidth/1600,innerHeight/900));
  }
  function populate(html) {
    if(content===html)return;
    const hasFocus=copy.contains(document.activeElement);
    content=html;copy.innerHTML=html;
    const refs=document.getElementById('refs');
    if(refs)TalkSources.render(refs,markup,{columns:3});
    if(hasFocus)copy.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function render(v,html,alpha=1,words=1) {
    live=v;opacity=alpha;
    populate(html);copy.style.opacity=words;
    copy.toggleAttribute('inert',words<.2);
    Diagrams.draw(live,opacity);
  }
  function tick(now) {
    if(!motion || pausedAt!=null)return;
    const {from,to,start,duration,previous,html,initial,words}=motion;
    const t=reduced.matches?1:clamp((now-start)/duration);
    if(t===1) {
      motion=null;render(to,html);stage.dataset.moving='false';
      return;
    }
    const same=previous===html;
    const next=t>=.38;
    const leavesLift=from.twin>0 && to.kind==='ring' && !to.twin;
    const arrival=leavesLift?.60:.38;
    const a=same?mixOpacity(words,t):next?ease(clamp((t-arrival)/.38)):words*(1-ease(t/.38));
    let v,visibility;
    if(from.kind===to.kind) {
      v=Diagrams.between(from,to,ease(t));visibility=mixOpacity(initial,t);
    } else {
      v=next?to:from;
      visibility=next?ease(clamp((t-.38)/.62)):initial*(1-ease(t/.38));
    }
    render(v,next?html:previous,visibility,a);
    raf=requestAnimationFrame(tick);
  }
  function mixOpacity(from,t) {return from+(1-from)*ease(t);}
  function transition(view,html,duration) {
    cancelAnimationFrame(raf);
    const to=Diagrams.frame(view);
    if(!live||!duration||reduced.matches) {
      motion=null;render(to,html);stage.dataset.moving='false';return;
    }
    stage.dataset.moving='true';
    motion={from:live,to,start:performance.now(),duration,html,previous:content,
            initial:opacity,words:Number(copy.style.opacity)};
    tick(motion.start);
  }
  function boardChange(show) {
    if(show){
      if(orbit)endOrbit({pointerId:orbit.pointer});
      pausedAt=performance.now();cancelAnimationFrame(raf);}
    else {
      if(motion)motion.start+=performance.now()-pausedAt;
      pausedAt=null;
      if(motion)raf=requestAnimationFrame(tick);
    }
  }
  const nav=ProjectionControls.mount({
    count:steps.length,goTo:i=>go(i,document.activeElement?.type==='range'),
    replayAtEnd:true,onBoardChange:boardChange
  });
  function describe() {
    canvas.setAttribute('aria-label',active.description);
    announce.textContent=`${index+1} of ${steps.length}. ${active.name}. ${active.description}`;
  }
  function go(i,instant=false) {
    if(nav.boardOpen||!Number.isInteger(i)||!steps[i])return;
    const before=index;
    resetInteraction(!steps[before].view.twin || !steps[i].view.twin);
    index=i;active=steps[i];
    nav.update(i);
    stage.dataset.step=i+1;
    describe();
    if(location.hash!=='#'+(i+1))history.replaceState(null,'','#'+(i+1));
    const duration=steps[Math.max(i,before)].duration;
    transition(active.view,active.content,instant||Math.abs(i-before)!==1?0:duration);
  }
  function replay() {
    if(nav.boardOpen)return;
    resetInteraction(true);
    const step=steps[index],prev=steps[Math.max(0,index-1)];
    nav.update(index);
    if(index && !reduced.matches)render(Diagrams.frame(prev.view),prev.content);
    active=step;
    describe();
    transition(step.view,step.content,index?step.duration:0);
  }
  function restore(){
    const n=Number(location.hash.slice(1));
    const anchor={57:'return',58:'vote',59:'close',60:'refs'}[n];
    const i=anchor?steps.findIndex(s=>s.id===anchor):n-1;
    go(steps[i]?i:0,true);
  }
  copy.addEventListener('click',e=>{
    const button=e.target.closest('button[data-value]');
    if(nav.boardOpen||!button||!steps[index].choose)return;
    if(button.getAttribute('aria-pressed')==='true'){
      if(button.innerText==='3D') {resetInteraction(true);Diagrams.draw(live,opacity);}
      return;
    }
    const next=steps[index].choose(Number(button.dataset.value));
    active={...steps[index],...next};
    describe();
    resetInteraction(false);
    transition(next.view,next.content,920);
  });
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.metaKey||e.altKey||e.ctrlKey||nav.boardOpen)return;
    if(e.target.closest?.('a,button,input')&&['Enter',' '].includes(e.key))return;
    if((e.key==='['||e.key===']')&&canTurn()){
      rotateTo(rotation+(e.key===']'?.16:-.16));e.preventDefault();return;
    }
    switch(e.key.toLowerCase()){
      case 'arrowright':case 'arrowdown':case ' ':case 'enter':case 'pagedown':go(index+1);break;
      case 'arrowleft':case 'arrowup':case 'pageup':go(index-1);break;
      case 'home':go(0,true);break;
      case 'end':go(steps.length-1,true);break;
      case 'r':replay();break;
      case 'f':if(document.fullscreenElement) document.exitFullscreen();else document.documentElement.requestFullscreen?.();break;
      default:return;
    }
    e.preventDefault();
  });
  function resetInteraction(resetAngle) {
    if(orbit && canvas.hasPointerCapture(orbit.pointer))canvas.releasePointerCapture(orbit.pointer);
    orbit=null;pointed=-1;Diagrams.highlight(-1);canvas.style.cursor='';
    if(resetAngle){rotation=-.36;Diagrams.angle(rotation);}
  }
  function linked(){return !motion&&!nav.boardOpen&&active?.view.twin;}
  function canTurn(){return linked()&&!active.view.side&&!active.view.top;}
  function rotateTo(radians) {
    rotation=radians;Diagrams.angle(rotation);Diagrams.draw(live,opacity);
  }
  function local(e) {
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)*1600/r.width,(e.clientY-r.top)*900/r.height];
  }
  function pointAt(i){
    if(i===pointed)return;
    pointed=i;Diagrams.highlight(i);Diagrams.draw(live,opacity);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!linked()||e.button!==0)return;
    const [x,y]=local(e);
    if(y<130||y>760)return;
    const i=Diagrams.nearest(x,y);
    if(i>=0)pointAt(i);
    if(canTurn()&&x>710){
      orbit={pointer:e.pointerId,x,angle:rotation};
      canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
      e.stopPropagation();e.preventDefault();
    }else if(i>=0)e.stopPropagation();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!linked())return;
    const [x,y]=local(e);
    if(orbit&&orbit.pointer===e.pointerId){
      rotateTo(orbit.angle+(x-orbit.x)*.010);return;
    }
    if(e.pointerType==='touch')return;
    const i=Diagrams.nearest(x,y);
    canvas.style.cursor=canTurn()&&x>710&&y>130&&y<760?'grab':i>=0?'crosshair':'';
    pointAt(i);
  });
  function endOrbit(e) {
    if(orbit?.pointer!==e.pointerId)return;
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    orbit=null;canvas.style.cursor=canTurn()?'grab':'';
  }
  canvas.addEventListener('pointerup',endOrbit);
  canvas.addEventListener('pointercancel',endOrbit);
  canvas.addEventListener('lostpointercapture',endOrbit);
  canvas.addEventListener('pointerleave',e=>{if(!orbit&&linked()&&e.pointerType!=='touch')pointAt(-1);});
  let startX,startY;
  stage.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||e.target.closest('button,a'))return;
    startX=e.clientX;startY=e.clientY;
  });
  stage.addEventListener('pointerup',e=>{
    if(startX==null||e.pointerType!=='touch')return;
    const d=e.clientX-startX;
    if(Math.abs(d)>52&&Math.abs(d)>Math.abs(e.clientY-startY)*2)go(index-Math.sign(d));
    startX=null;
  });
  addEventListener('resize',resize);
  addEventListener('hashchange',restore);
  resize();restore();
  document.fonts.ready.then(()=>Diagrams.draw(live,opacity));
})();
