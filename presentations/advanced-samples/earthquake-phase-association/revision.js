"use strict";
(() => {
 const f=[...document.querySelectorAll('.frame')], position=document.getElementById('position');
 const limit=n=>Math.max(0,Math.min(f.length-1,n|0));
 let id=0, animate, ready=false;
 const nav=ProjectionControls.mount({count:f.length,goTo,replayAtEnd:true});
 function goTo(step,hash=true) {
   const n=limit(step);
   if(ready && n===id) return;
   f.forEach((node,i)=>{node.hidden=i!==n;node.inert=i!==n});
   animate?.cancel();
   if(ready && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
     const tails=[...f[n].querySelectorAll('[data-enter]')];
     for(const elt of tails) elt.animate([{opacity:0},{opacity:1}],{duration:430,easing:'ease-out'});
     if(!tails.length) animate=f[n].animate([{opacity:.92},{opacity:1}],{duration:260,easing:'ease-out'});
   }
   id=n;ready=true;nav.update(n);
   position.textContent='Advance '+(n+1)+' of '+f.length;
   if(hash) history.replaceState({},'', '#'+(n+1));
 }
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.matches('input,button,a,select,textarea,[contenteditable]'))return;
  const keys={ArrowRight:1,PageDown:1,' ':1,ArrowLeft:-1,PageUp:-1};
  if(e.key in keys){e.preventDefault();goTo(id+keys[e.key]);}
  if(['Home','End','r','R'].includes(e.key)){e.preventDefault();goTo(e.key==='End'?f.length-1:0);}
 });
 addEventListener('hashchange',()=>goTo(Number(location.hash.slice(1))-1,false));
 goTo(Number(location.hash.slice(1))-1,false);
})();
