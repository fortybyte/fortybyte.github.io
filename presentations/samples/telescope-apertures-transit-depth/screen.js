'use strict';
(()=>{
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const main=$('stage'),svg=$('plate'),math=$('typeset'),ballot=$('ballot'),range=$('sweep'),dial=$('dial'),bib=$('references');
const {slides,entries,count,per,credits}=program;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const dataFiles=new Map(),marks=new Map(),fadeIn=[.46,.94];
let hold=1,ticket=0,anim=null,handle=0,scene=null,selected=-1;
const clip=v=>Math.max(0,Math.min(1,v)),ease=p=>p*p*(3-2*p),phase=(p,a,b)=>ease(clip((p-a)/(b-a)));
const nav=ProjectionControls.mount({count,goTo:n=>move(n+1,document.activeElement===seek||seeking),replayAtEnd:true});
const seek=document.querySelector('.projection-seek input');
seek.dataset.guilloche='off';
let seeking=false;
seek.addEventListener('input',()=>{seeking=true;queueMicrotask(()=>seeking=false)},{capture:true});
function acquire(name){
 if(dataFiles.has(name))return dataFiles.get(name);
 const p=new Promise((ok,fail)=>{const el=document.createElement('script');el.src=name+'.js';el.onload=ok;el.onerror=()=>fail(Error('Unavailable local data: '+name));document.head.append(el)});
 dataFiles.set(name,p);return p
}
function ensure(n){
 const needs=[];
 if(n>=38&&n<=49){needs.push('frame');if(n===39||n===40)needs.push('sum')}
 if(n>=41&&n<=50){
  const a=acquire('frame').then(()=>acquire('direct'));return Promise.all(n>=47?[a,acquire('stack')]:[a])
 }
 if(n>=51&&n<=55)needs.push('stack');
 if(!needs.length)return null;
 return Promise.all(needs.map(acquire))
}
function key(m){return m.tag+' '+m.id+' '+(m.words??'')+(m.id==='pos'?' '+m.attrs['text-anchor']:'')}
function create(m){
 const el=m.tag==='tex'?document.createElement('div'):document.createElementNS(NS,m.tag);
 if(m.tag==='tex'){
  katex.render(m.words,el,{displayMode:false,throwOnError:true,strict:'error',trust:false,output:'htmlAndMathml'});
  math.append(el)
 }else{
  if(m.words!=null)el.textContent=m.words;
  svg.append(el)
 }
 el.setAttribute('data-mark',m.id);
 el.style.opacity='0';
 const record={...m,el,attrs:{},alpha:0};
 marks.set(key(m),record);
 return record
}
function write(el,tag,a,v){
 if(tag==='tex'){
  if(a==='x')el.style.left=v/16+'%';
  else if(a==='y')el.style.top=v/9+'%';
  else if(a==='size')el.style.fontSize=v/16+'cqw';
  else if(a==='fill')el.style.color=v
 }else el.setAttribute(a,v)
}
function apply(record,attrs,alpha){
 for(const a in attrs)if(record.attrs[a]!==attrs[a])write(record.el,record.tag,a,attrs[a]);
 if(alpha!==record.alpha)record.el.style.opacity=alpha;
 record.attrs=attrs;record.alpha=alpha
}
function wipe(k,m){m.el.remove();marks.delete(k)}
function ordered(){
 for(const {el} of [...marks.values()].filter(m=>m.tag!=='tex').sort((a,b)=>a.z-b.z))svg.append(el)
}
function fill(to,instant,old,n){
 cancelAnimationFrame(handle);anim=null;
 const dest=new Map([...to.marks.values()].map(m=>[key(m),m]));
 const tasks=[];
 const discovery=(old===1&&n===2||old===2&&n===1),pool=old+n===37&&Math.abs(old-n)===1;
 const clear=to.vote&&old>n;
 const regroup=old+n===27&&Math.abs(old-n)===1;
 for(const [k,m] of marks)if(!dest.has(k)){
  if(instant||clear||m.alpha<.001)wipe(k,m);
  else tasks.push({m,from:m.attrs,alpha:m.alpha,vanish:true})
 }
 for(const [k,now] of dest){
  const prev=marks.get(k),m=prev||create(now);
  if(instant){apply(m,now.attrs,1);continue}
  const start=prev?m.attrs:{...now.attrs},enter=!prev||m.alpha===0;
  const numeric=[],color=[];
  if(enter){
   if(now.id.startsWith('connecting'))start.y2=start.y1;
   if(now.id.startsWith('endB')&&old===33&&n===34)start.r=0;
   if(now.id.startsWith('freq'))start.width=0;
   apply(m,start,0)
  }
  for(const a in now.attrs)if(start[a]!==now.attrs[a]){
   if(typeof start[a]==='number'&&typeof now.attrs[a]==='number')numeric.push(a);
   else if(/^#[0-9a-f]{6}$/i.test(start[a])&&/^#[0-9a-f]{6}$/i.test(now.attrs[a]))color.push(a)
  }
  if(enter||m.alpha!==1||numeric.length||color.length||Object.keys(now.attrs).some(a=>start[a]!==now.attrs[a])){
   const stagger=/^p(P|centre|flank)(\d+)$/.exec(now.id);
   const late=(n===19&&['pooled','fuse','halfread'].includes(now.id))||(regroup&&now.tag==='text');
   const reveal=stagger?[.34+.45*Number(stagger[2])/165,.53+.45*Number(stagger[2])/165]:late?[.79,1]:now.id.startsWith('connecting')?[.22,.88]:fadeIn;
   tasks.push({m,from:start,to:now.attrs,alpha:m.alpha,enter,numeric,color,reveal})
  }
 }
 ordered();
 const delay=discovery?1300:pool?1320:old===33&&n===34?1180:1000;
 if(!instant&&tasks.length){
  anim={n,tasks,delay,t0:performance.now(),paused:0,discovery,pool,regroup};
  document.body.dataset.motion='running';
  handle=requestAnimationFrame(frame)
 }else document.body.dataset.motion='still'
}
function frame(now){
 if(!anim||anim.paused)return;
 const p=clip((now-anim.t0)/anim.delay),t=phase(p,...(anim.pool?[.18,.82]:anim.discovery?[.12,.94]:anim.regroup?[.30,.74]:[.16,.82]));
 for(const task of anim.tasks){
  const {m,from,to,alpha,vanish,enter,numeric,color,reveal}=task;
  if(vanish){
   if(p>=(anim.regroup?.29:.39)){if(m.el.isConnected)wipe(key(m),m)}
   else apply(m,from,alpha*(1-phase(p,0,anim.regroup?.27:.37)));
   continue
  }
  if(p===1){apply(m,to,1);continue}
  let z=enter?phase(p,reveal[0],reveal[1]):t;
  const values={...to};
  for(const k of numeric)values[k]=from[k]+(to[k]-from[k])*z;
  for(const k of color)values[k]=Optics.mix(from[k],to[k],z);
  apply(m,values,alpha+(1-alpha)*z)
 }
 const incoming=String(phase(p,.54,.95));
 for(const el of [dial,ballot])if(!el.hidden)el.style.opacity=incoming;
 if(p<1)handle=requestAnimationFrame(frame);
 else{document.body.dataset.motion='still';anim=null}
}
function pause(){
 if(!anim)return;
 if(anim.paused){
  anim.t0+=performance.now()-anim.paused;anim.paused=0;
  document.body.dataset.motion='running';handle=requestAnimationFrame(frame)
 }else{
  anim.paused=performance.now();cancelAnimationFrame(handle);document.body.dataset.motion='paused'
 }
}
function controls(to,instant){
 selected=-1;
 if(document.activeElement===range||ballot.contains(document.activeElement))main.focus({preventScroll:true});
 ballot.hidden=!to.vote;dial.hidden=!to.dial;
 ballot.replaceChildren();$('ticks').replaceChildren();
 if(to.vote){
  const v=to.vote;
  ballot.setAttribute('aria-label',v.title);
  v.labels.forEach((label,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;
   b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',v.spoken[i]);
   b.addEventListener('click',()=>{
    selected=selected===i?-1:i;
    [...ballot.children].forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===selected)))
   });
   ballot.append(b)
  })
 }else ballot.removeAttribute('aria-label');
 if(to.dial){
  const d=to.dial;range.min=d.min;range.max=d.max;range.step=d.step;range.value=d.value;
  range.setAttribute('aria-label',d.name);range.setAttribute('aria-valuetext',d.aria);
  d.labels.forEach((s,i)=>{const z=document.createElement('span');z.style.left=(i*50)+'%';z.textContent=s;$('ticks').append(z)});
  dispatchEvent(new Event('guilloche:refresh'))
 }else{range.removeAttribute('aria-label');range.removeAttribute('aria-valuetext')}
 ballot.style.opacity=dial.style.opacity=instant?'1':'0'
}
function draw(n,old,instant){
 const reading=n>slides.length;
 svg.style.display=math.style.display=reading?'none':'';
 bib.hidden=!reading;
 document.body.dataset.hold=n;
 if(reading){
  const i=n-slides.length-1;
  const to={marks:new Map()};fill(to,true,old,n);controls(to,true);
  TalkSources.render($('bibliography'),entries.slice(i*per,(i+1)*per),{columns:1,start:i*per+1});
  $('credit').textContent=credits[i];scene=null
 }else{
  $('bibliography').replaceChildren();$('credit').textContent='';
  scene=compose(n);svg.setAttribute('aria-label',scene.alt);
  controls(scene,instant);fill(scene,instant,old,n);
  if(!anim)ballot.style.opacity=dial.style.opacity='1'
 }
 document.body.dataset.ready='true'
}
function move(pos,hard=false){
 const next=Math.max(1,Math.min(count,pos)),old=hold,id=++ticket;
 if(!Number.isFinite(next))return;
 hold=next;nav.update(hold-1);
 if(location.hash!=='#'+hold){try{history.replaceState(null,'','#'+hold)}catch{}}
 const instant=hard||reduced.matches||Math.abs(hold-old)!==1||old>slides.length;
 const pending=ensure(hold);
 if(!pending){draw(hold,old,instant);return}
 document.body.dataset.ready='false';
 pending.then(()=>{if(id===ticket)draw(hold,old,instant)}).catch(error=>{if(id===ticket){document.body.dataset.ready='error';throw error}})
}
range.addEventListener('input',()=>{
 if(!scene?.dial||Number(document.body.dataset.hold)!==hold)return;
 const now=compose(hold,range.valueAsNumber);
 range.setAttribute('aria-valuetext',now.dial.aria);dial.style.opacity='1';
 svg.setAttribute('aria-label',now.alt);fill(now,true,hold,hold);scene=now
});
function go(key,shift=false){
 switch(key){
  case 'ArrowRight':case 'PageDown':case ' ':case 'Enter':case 'ArrowDown':move(hold===count?1:hold+1);break;
  case 'ArrowLeft':case 'ArrowUp':case 'PageUp':move(hold-1);break;
  case 'Home':move(1,true);break;case 'End':move(count,true);break;
  case 'P':case 'p':pause();break;
  case '0':move(hold,true);break;
  case 'r':case 'R':move(1,true);break;
  default:return false
 }
 return true
}
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 const t=e.target;if(t===range||t===seek){
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))return;
  if(e.key==='Escape'){t.blur();e.preventDefault();return}
 }
 if(t.closest?.('button,a')&&[' ','Enter'].includes(e.key))return;
 if(go(e.key,e.shiftKey))e.preventDefault()
});
main.addEventListener('click',e=>{
 if(e.target.closest('button,input,a,#ballot,#dial,#references')||e.defaultPrevented)return;
 move(hold===count?1:hold+1)
});
reduced.addEventListener('change',()=>move(hold,true));
function route(){return /^#\d+$/.test(location.hash)?Number(location.hash.slice(1)):1}
addEventListener('hashchange',()=>move(route(),true));
move(route(),true);
})();
