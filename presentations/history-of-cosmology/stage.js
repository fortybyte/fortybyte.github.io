'use strict';
const stage = document.querySelector('.scene');
const progress = document.querySelector('#progress');
const screenArea = document.querySelector('#screen');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const frames = episodes.flatMap(ep => ep.frames.map(frame => ({...frame, episode:ep.name})));
const escapeText = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const credits = episodes.map(ep => ({name:ep.name, credits:ep.credits}));
credits.push({name:'Projection and type',credits:[
  {label:'Fira Sans',detail:'Carrois Type Design and Mozilla. Local Regular and SemiBold fonts. SIL Open Font License in fonts/OFL.txt.',url:'fonts/OFL.txt'},
  {label:'KaTeX 0.16.22',detail:'Local renderer and embedded fonts. MIT and SIL Open Font License. Equations remain editable in the chapter scripts.',url:'katex/LICENSE'}
]});
frames.push({episode:'References',name:'Sources and image credits',notes:'Select a chapter for its historical sources, data transformations and image credits. Home returns to the first plate.',html:
  '<section class="credit-page"><h1>Sources and image credits</h1>'+credits.map(ep =>
    '<details><summary>'+escapeText(ep.name)+'</summary><ul class="credit-list">'+ep.credits.map(c =>
      '<li><a href="'+escapeText(c.url)+'" target="_blank" rel="noopener noreferrer">'+escapeText(c.label)+'</a><span>'+escapeText(c.detail)+'</span></li>'
    ).join('')+'</ul></details>').join('')+'</section>'});
let position = -1;
let presenter;
let previousLayers=new Set();
function publishNotes(){
  if (presenter && !presenter.closed) presenter.postMessage({type:'history-cue',position,total:frames.length,
    episode:frames[position].episode,name:frames[position].name,notes:frames[position].notes,
    entries:frames.map(f=>f.episode+' · '+f.name)},'*');
}
// Retain unchanged plates, plot axes and equations when a new layer is revealed.
function alignChildren(live, incoming){
  for(let i=0;i<incoming.childNodes.length;i++){
    const next=incoming.childNodes[i], old=live.childNodes[i];
    if(!old){live.appendChild(next.cloneNode(true));continue;}
    if(old.nodeName!==next.nodeName){old.replaceWith(next.cloneNode(true));continue;}
    if(next.nodeType!==Node.ELEMENT_NODE){if(old.nodeValue!==next.nodeValue)old.nodeValue=next.nodeValue;continue;}
    if(old.isEqualNode(next))continue;
    const keepMath=next.hasAttribute('data-tex') && next.dataset.tex===old.dataset.tex && old.querySelector('.katex');
    for(const k of old.getAttributeNames())if(!next.hasAttribute(k))old.removeAttribute(k);
    for(const k of next.getAttributeNames())if(old.getAttribute(k)!==next.getAttribute(k))old.setAttribute(k,next.getAttribute(k));
    if(!keepMath)alignChildren(old,next);
  }
  while(live.childNodes.length>incoming.childNodes.length)live.lastChild.remove();
}
function go(target,replay=false){
  const next=Math.max(0,Math.min(frames.length-1,Math.round(target)));
  if(!Number.isFinite(next)||(next===position&&!replay))return;
  const prev=frames[position], f=frames[next], template=document.createElement('template');
  template.innerHTML=f.html;
  const layerSignatures=[...template.content.querySelectorAll('[data-reveal]')].map(el=>el.outerHTML);
  const newScene=!prev || prev.episode!==f.episode;
  if(newScene)stage.replaceChildren(template.content.cloneNode(true));else alignChildren(stage,template.content);
  for(const el of stage.querySelectorAll('[data-tex]'))if(!el.querySelector('.katex'))katex.render(el.dataset.tex,el,{displayMode:!el.hasAttribute('data-inline'),throwOnError:true});
  // Only new readings move. Repeated photographs and axes remain registered.
  if(!reduced.matches && prev){
    const motion=newScene?[stage]:[...stage.querySelectorAll('[data-reveal]')].filter((el,i)=>replay||!previousLayers.has(layerSignatures[i]));
    for(const el of motion){
      el.getAnimations().forEach(a=>a.cancel());
      el.animate(newScene?[{opacity:.6,transform:'translateX('+((next>=position)?9:-9)+'px)'},{opacity:1,transform:'none'}]:[{opacity:.2},{opacity:1}],
        {duration:newScene?185:230,easing:'ease-out'});
    }
  }
  previousLayers=new Set(layerSignatures);
  position=next;progress.max=frames.length;progress.value=next+1;
  progress.style.setProperty('--pct',(100*next/(frames.length-1))+'%');
  progress.setAttribute('aria-valuetext',f.name);
  stage.setAttribute('aria-label',f.name);screenArea.scrollTop=0;
  history.replaceState(null,'','#'+(next+1));publishNotes();
}
function notesWindow(){
  if(presenter && !presenter.closed){presenter.focus();return;}
  presenter=window.open('notes.html','cosmologyHistoryNotes','popup=yes,width=680,height=780');
}
function navigation(key){
  switch(key){
    case 'ArrowRight':case 'ArrowDown':case ' ':case 'PageDown':case 'Enter':go(position+1);break;
    case 'ArrowLeft':case 'ArrowUp':case 'Backspace':case 'PageUp':go(position-1);break;
    case 'Home':go(0);break;case 'End':go(frames.length-1);break;
    case 'r':case 'R':go(position,true);break;
    case 'n':case 'N':notesWindow();break;
    case 'f':case 'F':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});break;
    default:return false;
  }return true;
}
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.target.closest('input,button,summary,a,select'))return;
  if(navigation(e.key))e.preventDefault();
});
window.addEventListener('message',e=>{
  if(!presenter||e.source!==presenter)return;
  if(e.data?.type==='history-ready')publishNotes();
  if(e.data?.type==='history-key')navigation(e.data.key);
  if(e.data?.type==='history-go')go(e.data.target);
});
progress.addEventListener('input',()=>go(Number(progress.value)-1));
let gesture;
screenArea.addEventListener('pointerdown',e=>{
  gesture=e.target.closest('a,button,input,select,details,.credit-page')?null:[e.clientX,e.clientY];
});
screenArea.addEventListener('pointercancel',()=>gesture=null);
screenArea.addEventListener('pointerup',e=>{
  if(!gesture)return;
  const [x,y]=gesture,dx=e.clientX-x,dy=e.clientY-y;gesture=null;
  if(Math.abs(dx)>42 && Math.abs(dx)>1.2*Math.abs(dy)){go(position+(dx<0?1:-1));return;}
  if(Math.abs(dx)+Math.abs(dy)<15)go(position+(x<innerWidth*.29?-1:1));
});
window.addEventListener('hashchange',()=>go((Number(location.hash.slice(1))||1)-1));
go((Number(location.hash.slice(1))||1)-1);
