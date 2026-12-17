'use strict';
const count=slides.length, reduce=matchMedia('(prefers-reduced-motion: reduce)');
let n=1,token=0,frame=0,run=null,stopped=false,tour=0,resizing=false,disposed=false;
const votes={},defaults={guess:0,lag:0,budgetA:20,budgetB:20},controls={...defaults},loaded={},readyParts=new Set(),byNode=new Map();
const sealedHolds=new Set([1,7,8,9,10,11,12,14,15,16,17,19,20,22,24,30,31,35,36,37,39,43,45]);

const smooth=f=>{const s=cap(f,0,1);return s*s*(3-2*s)};
const interval=(a,b,p)=>smooth((p-a)/(b-a));
const nav=ProjectionControls.mount({count,goTo:i=>show(i+1,document.activeElement?.type==='range'&&document.activeElement.closest('nav')),replayAtEnd:true});
const seek=$('.projection-seek input');
seek.dataset.guilloche='off';
seek.addEventListener('input',ev=>{ev.stopImmediatePropagation();show(seek.valueAsNumber+1,true)},true);
function msg(s){$('#status').textContent=s}
function create(atom){
 const d=document.createElement('div');
 d.className='atom';d.dataset.part=atom.id;
 d.style.zIndex=atom.z;
 d.innerHTML=atom.html;
 evidence.append(d);
 if(atom.references){
   const {entries,start}=atom.references;
   TalkSources.render(d.querySelector('#links'),entries,{columns:port?1:2,start});
 }
 if(atom.fit){
   d.style.width=atom.w+'px';d.style.height=atom.h+'px';
   const s=d.firstElementChild;
   const ratio=Math.min(1,atom.w/Math.max(1,s.scrollWidth),atom.h/Math.max(1,s.scrollHeight));
   if(ratio<1)s.style.transform=`scale(${ratio})`;
 }
 return d;
}
function patch(d,s,live){
 const b=d.style;
 b.left=s.x+'px';b.top=s.y+'px';b.width=s.w+'px';b.height=s.h+'px';b.opacity=s.alpha;
 if(s.span){
  const j=(11-s.span)/2;d.firstElementChild.setAttribute('viewBox',`${j} ${j} ${s.span} ${s.span}`);
  d.firstElementChild.style.overflow='hidden';
 }
 if(s.sweep)b.clipPath=s.fill<.999?`inset(0 ${100*(1-s.fill)}% 0 0)`:'none';
 if(d.inert===live)d.inert=!live;
 byNode.set(d,s);
}
function discard(d){if(!d)return;d.remove();byNode.delete(d)}
function reflect(){
 for(let el of evidence.querySelectorAll('button[data-vote]')){
   const {vote,key}=el.dataset;
   const state=votes[vote];
   el.setAttribute('aria-pressed',String(key===state));
 }
 for(const el of evidence.querySelectorAll('input[data-lab]')){
   el.value=controls[el.id];
   el.setAttribute('aria-valuetext',el.id.startsWith('budget')?FMT(el.valueAsNumber/1000,3)+' score deficit':el.value+' samples, '+sign(ms(el.valueAsNumber),3)+' milliseconds');
 }
}
function draw(p){
 const {paths,first,zoom}=run;
 for(const a of paths){
  const {from,to}=a;
  if(!to){
    const end=first?.255:.418;
    const alpha=from.alpha*(1-interval(.012,end,p));
    if(alpha<=.001){discard(a.el);a.el=null;continue}
    patch(a.el,{...from,alpha},false);continue;
  }
  const q=first?interval(.248,.975,p):interval(.055,.952,p);
  const fade=from?mul(from.alpha,1,interval(.024,.957,p)):interval(to.late?.922:first?.751:.433,to.late||first?.997:.887,p);
  if(fade<=.001)continue;
  const s={...to,alpha:fade,fill:from?mul(from.fill||0,1,q):interval(.422,.9,p)};
  if(from)for(const k of ['x','y','w','h','span'])if(to[k]!==undefined)s[k]=mul(from[k],to[k],q);
  if(!a.el)a.el=create(to);
  patch(a.el,s,true);
 }
 reflect();
}
function finish(){
 const {target,automatic}=run;run=null;stopped=false;
 document.body.dataset.moving='false';
 if(target===n&&automatic&&!reduce.matches)startTour(n);
}
function tickFrame(now){
 if(!run||stopped)return;
 if(!run.start)run.start=now;
 const p=Math.min(1,(now-run.start)/run.ms);
 draw(p);
 if(p<1)frame=requestAnimationFrame(tickFrame);
 else finish();
}
function settle(){
 if(run){cancelAnimationFrame(frame);run.automatic=false;draw(1);finish()}
}
function syncSnap(){
 const goal=compose(n,votes,controls);
 transition(goal,true,false,false);
}
function transition(goal,snap,first,automatic){
 cancelAnimationFrame(frame);stopped=false;
 const left=new Set(byNode.keys()),paths=[];
 for(const [id,to] of goal){
   const node=[...left].find(d=>{const s=byNode.get(d);return id===s.id&&to.html===s.html&&(!resizing||!to.fit&&!to.references)});
   if(node)left.delete(node);
   paths.push({from:node?byNode.get(node):null,to,el:node});
 }
 for(let node of left)paths.push({from:byNode.get(node),el:node});
 const zoom=false;
 run={paths,first,zoom,ms:first?1370:1025,start:0,target:n,automatic};
 document.body.dataset.moving='true';
 if(snap||reduce.matches){draw(1);finish()} else frame=requestAnimationFrame(tickFrame);
}
function updateControl(id,value){
 controls[id]=value;syncSnap();
}
const tours={14:['lag',-16,16,0],24:['budgetA',0,20,2],35:['budgetB',10,20,12]};
function stopTour(){
 cancelAnimationFrame(tour);tour=0;
 document.body.dataset.tour='false';
}
function startTour(page){
 if(!tours[page])return;
 const [id,low,high,mid]=tours[page],start=performance.now();
 document.body.dataset.tour='true';
 const animate=t=>{
   if(stopped||n!==page||reduce.matches){stopTour();return}
   const u=(t-start)/1000,step=1;
   const raw=u<.2?low:u<1.5?mul(low,mid,interval(.2,1.5,u)):u<2.35?mid:u<4.8?mul(mid,high,interval(2.35,4.8,u)):u<5.6?high:mul(high,defaults[id],interval(5.6,6.7,u));
   const v=low+Math.round((raw-low)/step)*step;
   if(controls[id]!==v)updateControl(id,v);
   if(u<6.7)tour=requestAnimationFrame(animate);else stopTour();
 };
 tour=requestAnimationFrame(animate);
}
// Rewind into a staged question is a change of evidence boundary, not merely opacity.
function sealBackwards(goal){
 cancelAnimationFrame(frame);
 frame=0;run=null;stopped=false;
 const kept=new Set();
 for(const [node,from] of [...byNode].sort((a,b)=>b[1].alpha-a[1].alpha)){
   const to=goal?.get(from.id);
   if(!to||kept.has(from.id)){discard(node);continue}
   kept.add(from.id);
   if(to.html===from.html)continue;
   // Retain camera position, but substitute the admissible (for example unmarked) plot immediately.
   const clean={...to,x:from.x,y:from.y,w:from.w,h:from.h,alpha:from.alpha,fill:to.sweep?from.fill:1};
   discard(node);
   const d=create(to);
   patch(d,clean,true);
 }
}
function loadPart(f){
 if(!loaded[f])loaded[f]=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=f+'.js';s.onload=()=>{readyParts.add(f);resolve()};s.onerror=()=>reject(f);document.head.append(s);
 });
 return loaded[f];
}
async function show(next,snap=false,replay=false){
 const pos=cap(next,1,count),old=n,seq=++token;
 stopTour();
 if(old===pos&&document.body.dataset.ready&&!replay){settle();return}
 n=pos;
 nav.update(n-1);
 if(n===1||replay){
   if(n===1){for(const k of Object.keys(votes))delete votes[k];Object.assign(controls,defaults)}
   if(replay)for(const key of evidence.querySelectorAll('[data-vote]'))delete votes[key.dataset.vote];
 }
 const auto=Boolean(tours[n])&&(!snap||replay)&&(old<n||replay)&&!reduce.matches;
 if(auto){const [id,low]=tours[n];controls[id]=low}
 if(replay&&!auto)Object.assign(controls,defaults);
 const required=[];
 if(n>=2&&n<=16||n===28)required.push('pilot');
 if(n>=16&&n<=25||n===47)required.push('aprofile');
 if(n>=18&&n<=25||n===28||n>=43&&n<=44||n===47)required.push('aresult');
 if(n===29)required.push('kernel');
 if(n===30)required.push('transfer');
 if(n>=31&&n<=35)required.push('bprofile');
 if(n>=32&&n<=35||n>=43&&n<=44)required.push('bresult');
 if(n>=37&&n<=40)required.push('beforeprofile');
 if(n===38||n===40)required.push('beforeresult');
 if(n>=41&&n<=42)required.push('afterresult','afterprofile');
 const sealed=sealedHolds.has(n)&&(pos<old||replay);
 const admitted=sealed&&required.every(f=>readyParts.has(f))?compose(n,votes,controls):null;
 if(sealed)sealBackwards(admitted);
 try{await Promise.all(required.map(loadPart))}catch(err){
  if(seq===token){settle();msg('A local data file is missing: '+err+'.js');document.body.dataset.error='missing data'}
  return;
 }
 if(seq!==token)return;
 const first=old+n===3&&(old===1||n===1);
 const target=compose(n,votes,controls);
 transition(target,!!snap||Math.abs(old-n)>1||replay,first,auto);
 document.body.dataset.position=n;
 history.replaceState(null,'','#'+n);
 msg('Slide '+n+' of '+count);
 document.dispatchEvent(new CustomEvent('position',{detail:{n}}));
 document.body.dataset.ready='true';
}
function interrupt(){
 if(tour)stopTour();
 if(run)settle();
}
evidence.addEventListener('pointerdown',e=>{if(e.target.closest('[data-lab],button'))interrupt()},true);
evidence.addEventListener('input',e=>{
 const s=e.target;if(!s.dataset.lab)return;
 const v=s.valueAsNumber;interrupt();updateControl(s.id,v);
});
evidence.addEventListener('click',e=>{
 const el=e.target.closest('button[data-vote]');if(!el)return;
 interrupt();const {vote,key}=el.dataset;
 votes[vote]=key;
 reflect();
 msg((el.getAttribute('aria-label')||el.textContent)+' selected');
});
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.target.closest('input')){
  if(e.target.dataset.lab)interrupt();
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','End','Home','PageUp','PageDown'].includes(e.key))return;
 }
 if(e.target.closest('button,a')&&['Enter',' '].includes(e.key))return;
 if(e.key==='Escape'){document.activeElement?.blur();return}
 if(e.key.toLowerCase()==='p'){
  e.preventDefault();
  if(tour){stopTour();return}
  if(!run)return;
  if(stopped){run.start+=performance.now()-run.pause;stopped=false;frame=requestAnimationFrame(tickFrame)}
  else{stopped=true;run.pause=performance.now();cancelAnimationFrame(frame)}
  return;
 }
 if(e.key.toLowerCase()==='r'){e.preventDefault();show(n,true,true);return}
 if(['ArrowRight','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();show(n===count?1:n+1)}
 else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();show(n-1)}
 else if(e.key==='Home'){e.preventDefault();show(1,true,true)}
 else if(e.key==='End'){e.preventDefault();show(count,true)}
});
let gesture;
addEventListener('touchstart',e=>{
 const p=e.touches[0];gesture=e.touches.length===1&&!e.target.closest('button,input,nav,a,#links')?[p.clientX,p.clientY]:null;
},{passive:true});
addEventListener('touchend',e=>{
 if(!gesture||e.touches.length)return;
 const p=e.changedTouches[0],dx=p.clientX-gesture[0],dy=p.clientY-gesture[1];gesture=null;
 if(Math.abs(dx)>62&&Math.abs(dx)>Math.abs(dy)*2.1)show(n+(dx>0?-1:1));
},{passive:true});
addEventListener('hashchange',()=>{const i=Number(location.hash.slice(1));if(Number.isInteger(i)&&i>=1&&i<=count)show(i,true)});
function resize(){
 if(!document.body.dataset.ready||Number(document.body.dataset.position)!==n)return;
 stopTour();settle();resizing=true;syncSnap();resizing=false;
}
addEventListener('resize',resize);
reduce.addEventListener('change',resize);
Promise.all([document.fonts.load('400 18px "Fira Sans"'),document.fonts.load('600 18px "Fira Sans"')]).then(()=>{
 const i=Number(location.hash.slice(1));show(Number.isInteger(i)&&i>=1&&i<=count?i:1,true);
});

