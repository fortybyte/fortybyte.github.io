'use strict';
const $=s=>document.getElementById(s),stage=$('stage'),field=$('field'),plot=$('plot'),ink=$('ink'),dial=$('dial'),refsView=$('refs'),contents=$('contents');
const graph=mountGraph(stage),order=mountOrder(stage,()=>draw(),()=>reduced.matches);
const refs=TalkSources.collect(slides),perPage=4;
for(let j=0;j<refs.length;j+=perPage)slides.push({id:'refs'+j,name:'References and credits '+(1+j/perPage),n:1,sources:[],offset:j});
const steps=slides.flatMap(s=>Array.from({length:s.n},(_,b)=>({id:s.id,b,s})));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0,view=null,level=1,u=0,frame=0,playing=null,activeDial=null,nav,refOffset=-1;
const deck=window.deck={steps,slides,refs,go,get index(){return index},get u(){return u},get moving(){return !!playing},get variable(){return activeDial?.value}};
function resize(){stage.style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1600,innerHeight/900)+')'}
addEventListener('resize',resize);resize();
function bibliography(offset){
 if(offset===refOffset)return;
 refOffset=offset;refsView.innerHTML='<div></div><div class="credits"></div>';
 TalkSources.render(refsView.firstChild,refs.slice(offset,offset+perPage),{columns:2,start:offset+1});
 if(offset===0)refsView.insertAdjacentHTML('afterbegin','<h1>References and credits</h1>');
 else refsView.firstChild.style.paddingTop='118px';
 if(offset+perPage<refs.length){refsView.lastChild.hidden=true;return}
 refsView.lastChild.innerHTML='Logos from USAAIO and the IOAI media kit. Venue and organization logos belong to their owners. Ishihara images and masks from the presenter’s 2026 camp notebook. Figures by Vaswani et al., Su et al. (<a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-nc-nd/4.0/">CC BY-NC-ND 4.0</a>), Press et al., Ronneberger et al., Ho et al. and Lipman et al., from the papers listed here. Token IDs from <a target="_blank" rel="noopener" href="https://github.com/openai/gpt-2">GPT-2</a>. Fira Sans by Carrois Apostrophe, <a target="_blank" rel="noopener" href="fonts/OFL.txt">SIL Open Font License</a>. Equations use <a target="_blank" rel="noopener" href="katex/LICENSE">KaTeX</a> and <a target="_blank" rel="noopener" href="katex/FONT-LICENSE">its fonts</a>. Navigation by Immersive Science Talks. Slider by Guilloché C2.';
}
function draw(){
 svg='';html=''; field.hidden=!['vision','diffusion','campTime','lineage','origins','reuse','limits'].includes(view.id);
 order.show(view.id==='challenge'&&u<=2);
 $('usa').hidden=$('ioai').hidden=!(view.id==='intro'&&u<2||view.id==='closing');
 refsView.hidden=view.offset===undefined;
 if(!refsView.hidden)bibliography(view.offset);
 else view.paint(u,activeDial?.value);
 plot.innerHTML=svg;ink.innerHTML=html;
 stage.style.opacity=level;
}
function setScene(s,b){if(view!==s&&s.id==='challenge')order.reset();graph.show(['comparison','finish'].includes(s.id),s.id==='finish');view=s;u=b;stage.setAttribute('aria-label',s.name)}
function slider(spec,instant){
 if(!spec){activeDial=null;dial.hidden=true;return}
 dial.disabled=false;activeDial={...spec,value:instant?spec.end:spec.min};
 dial.min=spec.min;dial.max=spec.max;dial.step=spec.step||1;dial.value=activeDial.value;
 dial.style.left=spec.x+'px';dial.style.top=spec.y+'px';dial.style.width=spec.w+'px';dial.style.opacity=1;
 dial.setAttribute('aria-label',spec.label);dial.hidden=false;
}
function stop(){cancelAnimationFrame(frame);playing=null}
dial.oninput=()=>{if(activeDial&&!dial.disabled){stop();activeDial.value=dial.valueAsNumber;draw()}};
dial.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End','PageDown','PageUp'].includes(e.key))e.stopPropagation()});
function tween(ms,paint,done){
 const motion={start:performance.now(),ms,paint,done,paused:false};
 function tick(now){
  if(playing!==motion||motion.paused)return;
  const p=clamp((now-motion.start)/ms);paint(p);
  if(p>=1){playing=null;done?.()}else frame=requestAnimationFrame(tick)
 }
 motion.tick=tick;playing=motion;frame=requestAnimationFrame(tick)
}
function hold(){
 if(!playing)return;
 if(playing.paused){playing.start+=performance.now()-playing.paused;playing.paused=false;frame=requestAnimationFrame(playing.tick)}
 else{playing.paused=performance.now();cancelAnimationFrame(frame)}
}
function demo(spec){
 slider(spec,true);
 tween(3550,t=>{
   const a=t<.24?mix(spec.end,spec.min,smooth(t/.24)):t<.75?mix(spec.min,spec.max,smooth((t-.24)/.51)):mix(spec.max,spec.end,smooth((t-.79)/.21));
   dial.value=a;activeDial.value=dial.valueAsNumber;draw()
 })
}
function go(i,instant=false){
 if(nav?.boardOpen||i<0||i>=steps.length)return;
 const prev=index;index=i;nav.update(i);stop();
 const {s,b}=steps[i],spec=s.dial&&s.dial.at===b?s.dial:null;
 history.replaceState(null,'','#'+(i+1));
 dispatchEvent(new CustomEvent('positionchange',{detail:i}));
 if(instant||!view||reduced.matches||Math.abs(i-prev)>1){
  level=1;setScene(s,b);slider(spec,true);draw();return
 }
 const from=u,opacity=level,old=activeDial,initial=old?.value,dialOpacity=Number(dial.style.opacity);
 if(old){dial.blur();dial.disabled=true}
 function finish(){level=1;setScene(s,b);slider(spec,true);draw();if(spec)demo(spec)}
 if(view===s){
  const ms=(s.time?.[Math.max(b,Math.round(u))]||900)*Math.max(.5,Math.min(1.3,Math.abs(b-from)));
  tween(ms,p=>{
    const a=smooth(p);u=mix(from,b,a);level=mix(opacity,1,a);
    if(old){dial.value=mix(initial,old.end,a);old.value=dial.valueAsNumber;dial.style.opacity=mix(dialOpacity,spec?1:0,ramp(p,0,.4))}
    draw()
  },finish)
 }else{
  let entered=false;
  tween(620,p=>{
    if(p<.45){level=opacity*(1-smooth(p/.45));stage.style.opacity=level}
    else{
     level=smooth((p-.45)/.55);
     if(!entered){entered=true;setScene(s,b);slider(spec,true);dial.disabled=true;draw()}
     stage.style.opacity=level
    }
  },finish)
 }
}
function replay(){
 const i=index;
 if(i===0){go(0,true);return}
 go(i-1,true);go(i)
}
let resumeAfterBoard=false;
nav=ProjectionControls.mount({
 count:steps.length,goTo:i=>go(i,document.activeElement?.closest('.projection-seek')!=null),replayAtEnd:true,
 onBoardChange(open){
  if(open){
   resumeAfterBoard=!!playing&&!playing.paused;
   if(resumeAfterBoard)hold()
  }else if(resumeAfterBoard&&playing?.paused)hold();
  order.suspend(open)
 }
});
// Preserve the deck's thin navigation rail, with an outline only for keyboard input.
const seek = document.querySelector('.projection-seek input');
seek.dataset.guilloche='off';
for (const input of [seek,dial]) {
 input.addEventListener('pointerdown',()=>input.classList.add('by-pointer'));
 for (const event of ['keydown','blur']) input.addEventListener(event,()=>input.classList.remove('by-pointer'));
}
function menu(){
 if(contents.open){contents.close();return}
 contents.innerHTML='<header>Quick Guide to Positional Encoding in USAAIO<button aria-label="Close contents">×</button></header><div></div>';
 contents.querySelector('button').onclick=()=>contents.close();
 for(const s of slides){
   const btn=document.createElement('button');btn.textContent=s.name;btn.setAttribute('aria-current',s===steps[index].s);
   btn.onclick=()=>{contents.close();go(steps.findIndex(q=>q.s===s),true)};
   contents.lastChild.append(btn)
 }
 contents.showModal();contents.querySelector('[aria-current=true]')?.focus()
}
addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.defaultPrevented)return;
 const k=e.key.toLowerCase();
 if(k==='c'){menu();return}
 if(contents.open||document.querySelector('dialog[open]'))return;
 if((e.key===' '||e.key==='Enter')&&e.target.closest('button,a'))return;
 if(k==='p')hold();
 else if(k==='r')replay();
 else if(k==='home')go(0,true);
 else if(k==='end')go(steps.length-1,true);
 else if(k==='f'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
 else if(['arrowright','arrowdown','pagedown',' '].includes(k))go(index+1);
 else if(['arrowleft','arrowup','pageup','backspace'].includes(k))go(index-1);
 else return;
 e.preventDefault()
});
let touch;
stage.addEventListener('pointerdown',e=>{if(!e.target.closest('input,a,button')&&e.pointerType==='touch')touch=e.clientX});
stage.addEventListener('pointerup',e=>{if(touch!=null&&Math.abs(touch-e.clientX)>65)go(index+Math.sign(touch-e.clientX));touch=null});
addEventListener('hashchange',()=>go(Math.min(steps.length-1,Math.max(0,Math.trunc(Number(location.hash.slice(1)))-1||0)),true));
go(Math.min(steps.length-1,Math.max(0,Math.trunc(Number(location.hash.slice(1)))-1||0)),true);

for(const id of ['redFive','greenFive','blueFive','generatedFive','taskOne','taskTwo']){
 const frame=$(id);
 if(!frame.complete)frame.addEventListener('load',()=>{if(!field.hidden)draw()},{once:true})
}
mountPapers(()=>{if(!field.hidden)draw()});
document.fonts.ready.then(()=>{titlePlaces.clear();tokenPlaces.clear();draw()});
