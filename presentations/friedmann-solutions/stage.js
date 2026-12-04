'use strict';
const stage=document.querySelector('#stage'),position=document.querySelector('#position');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,animation=0,displayed=null,origin=null,privateWindow=null,paused=false,elapsed=0,last=0;
position.max=scenes.length-1;
function renderInstrument(spec,value){
  displayed={id:spec.id,value};
  const el=document.querySelector('#instrument');
  if(!el)return;
  if(spec.id==='absorber'){
    if(!el.querySelector('.spectrum-panel'))el.innerHTML=absorberFigure(value);
    el.querySelector('.isotope-label').setAttribute('opacity',value);
  }
  else if(spec.id==='cell'){el.innerHTML=cell(value,spec.partition,spec.sweep)}
  else if(spec.id==='closed'||spec.id==='open'){
    const p=curved(spec.id,value);
    el.innerHTML=graph([spec.id],{...spec.axes,end:value,mark:p})+gauge(p.a,p.tau,2,spec.axes.showToday);
    el.className='compound';
  }else el.innerHTML=gauge(value,model[spec.id].tau(value));
}
function tick(time){
  const spec=scenes[current].instrument;
  elapsed+=last?time-last:0;last=time;
  const f=Math.min(1,elapsed/(spec.duration||1700)),ease=f*f*(3-2*f);
  renderInstrument(spec,origin+(spec.a-origin)*ease);
  if(f<1)animation=requestAnimationFrame(tick);else{animation=0;stage.dataset.moving='false'}
}
function go(i,replay=false){
  i=Math.max(0,Math.min(scenes.length-1,i));
  if(i===current&&!replay)return;
  const previous=current,scene=scenes[i],prior=displayed;
  cancelAnimationFrame(animation);animation=0;paused=false;last=0;elapsed=0;
  current=i;stage.dataset.moving='false';stage.dataset.instrument=scene.instrument?.id||'';stage.innerHTML='<section class="scene" aria-label="'+html(scene.title)+'">'+scene.view()+'</section>';stage.scrollTop=0;
  stage.querySelectorAll('[data-tex]').forEach(e=>katex.render(e.dataset.tex,e,{displayMode:true,throwOnError:true,output:'htmlAndMathml'}));
  const spec=scene.instrument;
  if(spec){
    const adjacent=Math.abs(i-previous)===1;
    origin=!replay&&adjacent&&prior?.id===spec.id?prior.value:spec.from??spec.a;
    if(origin===spec.a||reduce.matches)renderInstrument(spec,spec.a);
    else{stage.dataset.moving='true';renderInstrument(spec,origin);animation=requestAnimationFrame(tick)}
  }else displayed=null;
  position.value=i;position.style.setProperty('--progress',(100*i/(scenes.length-1))+'%');
  position.setAttribute('aria-valuetext',(i+1)+' of '+scenes.length+' · '+scene.title);
  history.replaceState(null,'','#'+(i+1));syncNotes();
}
function syncNotes(){if(privateWindow&&!privateWindow.closed)privateWindow.postMessage({type:'friedmann-notes',i:current,total:scenes.length,title:scenes[current].title,body:scenes[current].notes,next:scenes[current+1]?.title||'End of lecture'},'*')}
function notes(){
  if(privateWindow&&!privateWindow.closed){privateWindow.focus();return}
  privateWindow=window.open('notes.html','friedmannPrivateNotes','popup,width=650,height=730');
}
function control(key){
  if(['ArrowRight','ArrowDown',' ','PageDown'].includes(key))go(current+1);
  else if(['ArrowLeft','ArrowUp','PageUp'].includes(key))go(current-1);
  else if(key==='Home')go(0);
  else if(key==='End')go(scenes.length-1);
  else if(key.toLowerCase()==='n')notes();
  else if(key.toLowerCase()==='r')go(current,true);
  else if(key.toLowerCase()==='p'){
    if(animation){cancelAnimationFrame(animation);animation=0;paused=true}
    else if(paused){paused=false;last=0;animation=requestAnimationFrame(tick)}
  }else return false;
  return true;
}
window.addEventListener('message',e=>{if(e.source!==privateWindow)return;if(e.data==='ready')syncNotes();else if(typeof e.data?.key==='string')control(e.data.key)});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('a'))return;if(control(e.key))e.preventDefault()});
position.addEventListener('input',()=>go(Number(position.value)));
let down=null;
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('a'))down=[e.clientX,e.clientY]});
stage.addEventListener('pointercancel',()=>down=null);
stage.addEventListener('pointerup',e=>{if(!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx))return;
  go(current+(Math.abs(dx)>40?(dx<0?1:-1):(e.clientX<innerWidth*.32?-1:1)))});
go((Number(location.hash.slice(1))||1)-1);
