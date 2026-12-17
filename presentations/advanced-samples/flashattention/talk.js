((G)=>{
'use strict';
const D=G.FlashSections;
const flat=D.flatMap((s,section)=>Array.from({length:s.count},(_,a)=>({section,a})));
const byId=id=>document.getElementById(id);
const sc=byId('stage'),canvas=byId('picture'),over=byId('overlay'),controls=byId('interactive'),sr=byId('sr');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const state={n:0,section:0,pos:0,tile:6,reverse:false,raf:0,paused:false};
let nav, activeLab=false, citing=false, htmlKey='', srcWarning='';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mk=(x)=>katex.renderToString(x,{throwOnError:false,strict:'ignore',output:'htmlAndMathml'});
const math=new Map();
function markup(e){
 if(!math.has(e.latex))math.set(e.latex,mk(e.latex));
 return '<div class="math" style="left:'+e.x+'px;top:'+e.y+'px;font-size:'+e.size+'px;color:'+e.color+';opacity:'+e.alpha+'">'+math.get(e.latex)+'</div>';
}
function bibliography(){
 const r=document.createElement('section');r.className='refs';r.setAttribute('aria-label','References');
 r.innerHTML='<h1>References and credits</h1><nav id="biblio" aria-label="Source links"></nav>'
  +'<p class="credit">Benchmarks are reported by their authors. A100 measurements redrawn from Dao et al., 2022, Figure 2; Flash-Decoding timings use the authors’ batch-8, 8,192-key kernel setting; the BERT split is a CPU replay, not a local benchmark. BERT matrices: locally recomputed from Google’s Apache-2.0 checkpoint. All other stage artwork is code-rendered; no local GPU benchmark.</p>';
 over.replaceChildren(r);
 TalkSources.render(byId('biblio'), TalkSources.collect(D), {columns:3});
}
function lab(on){
 if(on===activeLab)return;
 activeLab=on;controls.replaceChildren();if(!on)return;
 const c=document.createElement('div');c.id='labcontrols';
 c.innerHTML='<label for="block">Keys per tile <input id="block" type="range" min="2" max="13" step="1"><output for="block" id="tile-n"></output></label>'
 +'<button id="order" type="button" aria-pressed="false">Reverse tile order</button>';
 controls.append(c);
 const slider=byId('block'),order=byId('order'),label=byId('tile-n');
 const set=()=>{slider.value=state.tile;label.value=state.tile;order.setAttribute('aria-pressed',String(state.reverse));};
 set(); slider.addEventListener('input',()=>{state.tile=slider.valueAsNumber;set();paint();});
 order.addEventListener('click',()=>{state.reverse=!state.reverse;set();paint();});
}
function paint(opacity=1){
 const s=D[state.section],r=G.FlashRender[s.draw](state.pos,state);
 canvas.style.opacity=String(opacity);
 if(canvas.innerHTML!==r.html)canvas.innerHTML=r.html;
 over.style.opacity=String(opacity);
 if(r.refs){
  if(!citing){bibliography();citing=true;htmlKey='';}
 }else{
  const next=r.math.map(markup).join('');
  if(next!==htmlKey || citing){over.innerHTML=next;htmlKey=next;citing=false;}
 }
 lab(r.lab);
 if(sr.textContent!==r.alt){sr.textContent=r.alt;}
 sc.setAttribute('data-advance',String(state.n+1));
 sc.setAttribute('data-section',s.draw);
}
const ease=x=>x*x*(3-2*x);
function clamp(n){return Math.max(0,Math.min(flat.length-1,Math.round(n)));}
function animate(fn,dur,done){
 const start=performance.now();
 function tick(t){const u=Math.min(1,(t-start)/dur);fn(ease(u));if(u<1)state.raf=requestAnimationFrame(tick);else{state.raf=0;done?.();}}
 state.raf=requestAnimationFrame(tick);
}
function go(ix,opt={}){
 if(!Number.isFinite(ix))return;
 const n=clamp(ix), prev=state.n, from=state.pos, to=flat[n];
 const same=state.section===to.section, move=state.raf===0 || state.section===flat[prev].section;
 cancelAnimationFrame(state.raf);state.raf=0;state.n=n;nav.update(n);
 sc.dataset.target=String(n+1);
 if(!opt.noHash) history.replaceState(null,'','#'+(to.section+1)+'.'+(to.a+1));
 dispatchEvent(new CustomEvent('flash-position',{detail:n}));
 if(reduce.matches||opt.immediate||state.paused||Math.abs(n-prev)>1||!move){
   state.section=to.section;state.pos=to.a;paint();return;
 }
 if(same){
   animate(u=>{state.pos=from+(to.a-from)*u;paint();},state.section===0&&Math.min(from,to.a)<.7?1060:690,()=>{state.pos=to.a;paint();});
 }else{
   animate(u=>{if(u<.41){paint(1-u/.41);}
     else{state.section=to.section;state.pos=to.a;paint((u-.41)/.59);}
   },380,()=>{state.section=to.section;state.pos=to.a;paint();});
 }
}
function indexOfHash(){
 const m=location.hash.match(/^#(\d+)\.(\d+)$/);
 return m?Math.max(0,flat.findIndex(x=>x.section===Number(m[1])-1&&x.a===Number(m[2])-1)):0;
}
function resize(){
 const s=Math.min(innerWidth/1600,innerHeight/900);
 sc.style.setProperty('--scale',String(s));
}
nav=ProjectionControls.mount({count:flat.length,goTo:(ix)=>go(ix,{immediate:Math.abs(ix-state.n)>1}),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
addEventListener('resize', resize);
addEventListener('hashchange',()=>go(indexOfHash(),{immediate:true,noHash:true}));
addEventListener('keydown',(ev)=>{
 if(ev.defaultPrevented||ev.altKey||ev.ctrlKey||ev.metaKey)return;
 const interactive=ev.target instanceof HTMLElement&&/^(INPUT|BUTTON|A|TEXTAREA|SELECT)$/.test(ev.target.tagName);
 if(ev.key.toLowerCase()==='p'&&!interactive){
   ev.preventDefault();
   if(state.raf){cancelAnimationFrame(state.raf);state.raf=0;state.paused=true;return;}
   if(state.paused){state.paused=false;go(state.n,{immediate:true});}
   return;
 }
 if(interactive)return;
 if(['ArrowRight','PageDown',' '].includes(ev.key)){ev.preventDefault();go(state.n+1);}
 else if(['ArrowLeft','PageUp','Backspace'].includes(ev.key)){ev.preventDefault();go(state.n-1);}
 else if(ev.key==='Home'){ev.preventDefault();go(0,{immediate:true});}
 else if(ev.key==='End'){ev.preventDefault();go(flat.length-1,{immediate:true});}
});
resize();
G.FlashPreview={count:flat.length, goTo:(i)=>go(i,{immediate:true}), at:()=>({...state}),sections:D.map(x=>[x.draw,x.count])};
go(indexOfHash(),{immediate:true,noHash:true});
})(globalThis);

