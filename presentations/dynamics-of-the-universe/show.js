'use strict';
const scenes=stageLecture([...window.openingScenes,...window.densityScenes.slice(0,2),...window.radiationFieldScenes,...window.densityScenes.slice(2),...window.lawScenes,...window.fateScenes.flatMap(scene=>scene.key==="einstein-static"?[scene,...window.interludeScenes]:[scene]),...window.topologyScenes,...window.historyScenes,...window.supernovaScenes,...window.ageScenes,
 {key:'references',title:'References',notes:'The central lecture is Timm Wrase’s Dynamics of the universe. The M4 opening, the fixed-rate age test using an independently estimated stellar age, and the controlled numerical comparisons are additions for this presentation.'}]);
const get=id=>document.getElementById(id),plate=get('plate'),math=get('math'),main=document.querySelector('main');
const position=get('position');position.max=scenes.length-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=-1, progress=1, frame=0, notesWindow=null;
function resizeMath(){
 if(!math.firstElementChild||math.hidden)return;
 math.style.fontSize='';
 const label=math.querySelector('.katex-html');
 if(!label)return;
 const width=label.getBoundingClientRect().width;
 if(width>math.clientWidth-4)math.style.fontSize=(parseFloat(getComputedStyle(math).fontSize)*(math.clientWidth-4)/width)+'px';
}
function render(){
 const scene=scenes[current];if(!scene?.draw)return;
 const {width,height}=plate.getBoundingClientRect();if(!width||!height)return;
 plate.setAttribute('viewBox','0 0 '+width+' '+height);plate.replaceChildren();scene.draw(plate,width,height,progress);
}
function syncNotes(){
 if(!notesWindow||notesWindow.closed)return;
 const scene=scenes[current];
 notesWindow.postMessage({type:'lecture-cue',title:scene.title,notes:scene.notes,tex:scene.tex,place:(current+1)+' / '+scenes.length},'*');
}
function go(i,animate=true){
 i=Math.max(0,Math.min(scenes.length-1,i));if(i===current)return;
 const prev=current; current=i;position.value=i;position.style.setProperty('--read',(100*i/(scenes.length-1))+'%');position.setAttribute('aria-valuetext',(i+1)+' of '+scenes.length);const scene=scenes[i],ref=scene.key==='references';
 cancelAnimationFrame(frame);
 main.dataset.scene=scene.key;main.classList.toggle('opening',scene.full||scene.key==='m4-field'||scene.key.startsWith('balance-'));
 const base=scene.baseKey||scene.key, group=compositionFor(base), old=scenes[prev];
 const previousGroup=old && compositionFor(old.baseKey||old.key);
 main.classList.toggle('paired',['fluids','ages'].includes(group)||base==='cosmic-thermometer');
 const claim=get('claim');claim.hidden=!scene.claim;claim.replaceChildren();
 if(scene.claim){const emphasis=document.createElement('strong');emphasis.textContent=scene.claim[1];claim.append(scene.claim[0]+' ',emphasis);}
 for(const item of [plate,math,claim])for(const a of item.getAnimations())a.cancel();
 if(animate && !reduced.matches && old){
   const direction=i>prev?1:-1;
   if(group!==previousGroup && !ref){
     for(const item of [plate,math])item.animate([{opacity:.1,transform:'translateX('+direction*75+'px)'},{opacity:1,transform:'translateX('+(-direction*4)+'px)',offset:.82},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.26,.86,.44,.985)'});
   }
   if(scene.claim)claim.animate([{opacity:0,transform:'translateY(36px)'},{opacity:1,transform:'translateY(-4px)',offset:.76},{opacity:1,transform:'none'}],{duration:530,easing:'cubic-bezier(.22,.72,.28,1)'});
 }
 get('refs').hidden=!ref;plate.toggleAttribute('hidden',ref);
 updateFilm(scene,old,animate&&i===prev+1&&!reduced.matches);
 const projectedTex=scene.tex||(old?.track&&old.track===scene.track&&old.phase>scene.phase&&progress>scene.phase?old.tex:null);
 math.hidden=ref||!projectedTex;math.replaceChildren();
 if(projectedTex){katex.render(projectedTex,math,{displayMode:true,throwOnError:true});resizeMath();document.fonts.ready.then(resizeMath);}
 get('prev').disabled=i===0;get('next').textContent=ref?'↺':'→';get('next').setAttribute('aria-label',ref?'Replay presentation':'Next slide');
 plate.setAttribute('aria-label',scene.title);syncNotes();
 const continuous=Boolean(scene.track);
 const target=scene.phase??1;
 const move=animate&&!reduced.matches&&Math.abs(i-prev)===1;
 if(continuous){
   if(!move||old?.track!==scene.track)progress=target;
 }else{
   progress=move&&i>prev&&!scene.still&&!scene.claim&&!ref?0:1;
 }
 render();
 if(progress===target)return;
 const initial=progress,start=performance.now();
 const duration=continuous?Math.abs(target-initial)*(scene.duration||1400):scene.duration||900;
 function tick(now){
   const t=Math.min(1,(now-start)/duration);
   progress=initial+(target-initial)*(continuous?t:t*t*(3-2*t));
   render();if(t<1)frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
}
const film=get('film'), still=get('film-still'), filmStage=get('film-stage');
function updateFilm(scene,old,play){
 film.pause();
 filmStage.hidden=scene.track!=='m4';
 if(filmStage.hidden)return;
 if(scene.film){
   filmStage.dataset.skipped='false';
   film.hidden=!play;still.hidden=play;
   if(play){
     film.currentTime=0;
     film.play().catch(()=>{if(scenes[current].film&&film.paused){film.hidden=true;still.hidden=false;}});
   }
 }else{
   // A presenter may leave while the movie is playing. Hold that frame under
   // the released end still until the circles are visible, before reframing.
   if(old?.film)filmStage.dataset.skipped=String(play&&!film.hidden&&!film.ended);
   if(old?.track!=='m4')filmStage.dataset.skipped='false';
   film.hidden=filmStage.dataset.skipped!=='true';still.hidden=false;
 }
}
function togglePlayback(){
 if(!scenes[current].film||reduced.matches)return;
 if(!film.paused){film.pause();return;}
 if(!still.hidden||film.ended)film.currentTime=0;still.hidden=true;film.hidden=false;film.play().catch(()=>{film.hidden=true;still.hidden=false;});
}
get('film-stage').onclick=togglePlayback;
function toggleNotes(){
 if(notesWindow&&!notesWindow.closed){notesWindow.close();notesWindow=null;return;}
 notesWindow=window.open('notes.html','wrase-speaker','popup,width=680,height=650');
}
window.addEventListener('message',e=>{
 if(!notesWindow||e.source!==notesWindow)return;
 if(e.data?.type==='lecture-notes-ready'){syncNotes();return;}
 if(e.data?.type==='lecture-key'&&typeof e.data.key==='string')handleKey({key:e.data.key,preventDefault(){},target:document.body});
});
function handleKey(e){
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.target===position&&['ArrowLeft','ArrowRight','Home','End','PageUp','PageDown'].includes(e.key))return;
 if(e.key.toLowerCase()==='p'&&scenes[current].film){e.preventDefault();togglePlayback();return;}
 if(e.key.toLowerCase()==='n'){e.preventDefault();toggleNotes();return;}
 if(e.key==='Escape'&&notesWindow&&!notesWindow.closed){notesWindow.close();notesWindow=null;return;}
 if(e.key===' '&&e.target.closest?.('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();go(current+1);}
 if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(current-1);}
 if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:scenes.length-1,false);}
}
get('prev').onclick=()=>go(current-1);get('next').onclick=()=>go(current===scenes.length-1?0:current+1);
document.addEventListener('keydown',handleKey);
position.addEventListener('input',()=>go(Number(position.value),false));
let down=null;
plate.addEventListener('pointerdown',e=>{if(e.button===0){down=[e.clientX,e.clientY,e.pointerId];plate.setPointerCapture(e.pointerId);}});
plate.addEventListener('pointercancel',()=>down=null);
plate.addEventListener('pointerup',e=>{if(!down||down[2]!==e.pointerId)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
 if(Math.abs(dx)>42&&Math.abs(dx)>1.35*Math.abs(dy))go(current+(dx<0?1:-1));else if(Math.hypot(dx,dy)<10)go(current+1);});
const layoutObserver=new ResizeObserver(()=>{resizeMath();render();});layoutObserver.observe(main);layoutObserver.observe(plate);
reduced.addEventListener('change',()=>{if(reduced.matches){if(scenes[current].film)updateFilm(scenes[current],null,false);cancelAnimationFrame(frame);progress=scenes[current].phase??1;for(const a of document.getAnimations())a.cancel();render();}});
window.addEventListener('pagehide',()=>{if(notesWindow&&!notesWindow.closed)notesWindow.close();});
go(0,false);
