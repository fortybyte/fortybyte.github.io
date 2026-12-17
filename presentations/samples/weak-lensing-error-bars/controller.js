'use strict';
(() => {
 const by=id=>document.getElementById(id);
 const stage=by('stage'),ink=by('ink'),math=by('math'),dock=by('dock'),credits=by('credits');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const total=readings.length,frameCount=DATA.groups.length;
 const clamp=u=>Math.max(0,Math.min(1,u)),smooth=u=>{u=clamp(u);return u*u*(3-2*u)};
 const nav=ProjectionControls.mount({count:total,goTo:i=>travel(i+1,document.activeElement?.matches('.projection-seek input')),replayAtEnd:true});
 const rail=document.querySelector('.projection-seek input');
 rail.dataset.guilloche='off';
 const nodes=new Map(),attrs=new Map();
 let view={marks:new Map()},goal={},target=0,current=0,animation=0,fromTime=0,fromFrame,ms=0;
 let scale=1,sy=0,sx=0,touched=null,paused=false,pausedAt=0;
 let focused='',choice=-1,science=null,taskValue=null;
 const fmt=v=>String(Math.round(v*100)/100);
 function resize(){
  const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
  scale=Math.min(w/1600,h/900);
  sx=(w-1600*scale)/2;sy=(h-900*scale)/2;
  stage.style.transform='translate('+sx+'px,'+sy+'px) scale('+scale+')';
  const narrow=w<565,portrait=h>w,phone=h<495&&!portrait;
  let phys=Math.min(1600*scale*.78,w-36),cx=w/2,cy=sy+797*scale;
  if(portrait)cy=Math.min(h-116,sy+900*scale+37);
  else if(phone||narrow){
   phys=Math.min(w-128,1600*scale*.76);
   cx=Math.min(w/2,w-117-phys/2);cy=h-43;
  }else if(h<665){cx=Math.min(w/2,w-112-phys/2);cy=Math.min(sy+795*scale,h-48)}
  Object.assign(dock.style,{width:phys+'px',left:cx+'px',top:cy+'px',fontSize:Math.max(12,Math.min(35,scale*32,phys/24))+'px'});
 }
 addEventListener('resize',resize);resize();
 function newNode(m){
  const formula=m.tag==='math';
  const el=formula?document.createElement('div'):document.createElementNS('http://www.w3.org/2000/svg',m.tag);
  el.dataset.mark=m.id;
  if(formula){
   el.className='formula';
   el.dataset.tex=m.word;
   katex.render(m.word,el,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
  }else if(m.tag==='text')el.textContent=m.word;
  nodes.set(m.key,el);attrs.set(m.key,{});
  (formula?math:ink).append(el);
  return el;
 }
 function paint(viewport){
  view=viewport;
  const marks=viewport.marks;
  for(let [k,node] of nodes)if(!marks.has(k)){node.remove();nodes.delete(k);attrs.delete(k)}
  const zz=[];
  for(let [k,m] of marks){
   if(m.a.opacity<=0){nodes.get(k)?.remove();nodes.delete(k);attrs.delete(k);continue}
   const el=nodes.get(k)||newNode(m), was=attrs.get(k);
   for(let [a,val] of Object.entries(m.a)){
    if(val===was[a])continue;
    if(m.tag==='math'){
     if(a==='fill')el.style.color=val;
     if(a==='opacity')el.style.opacity=val;
     if(a==='x')el.style.left=val+'px';
     if(a==='y')el.style.top=val+'px';
     if(a==='font-size')el.style.fontSize=val+'px';
    }else el.setAttribute(a,Array.isArray(val)?val.join(' '):val);
    was[a]=val;
   }
   if(m.tag!=='math')zz.push(el);
  }
  // Re-establish paint order after arbitrary seeking or a rapid reversal.
  let next=ink.firstElementChild;
  for(let el of zz){if(el!==next)ink.insertBefore(el,next);else next=next.nextElementSibling;}
 }
 function stageAt(t){
  if(t>=1){finish();return}
  const next=new Map(),a=fromFrame.marks,b=goal.marks,e=smooth(t);
  const unchanged=[...b.keys()].some(k=>a.has(k));
  const leave=1-smooth(unchanged?t/.31:(t-.065)/.26);
  const enter=smooth(unchanged?(t-.47)/.38:(t-.345)/.34);
  const protect=(m)=>m.id==='model'||m.id==='realize';
  const realign=(shape,m,f,g,r)=>{
    if(!f||!g)return;
    const [x,y]=f.a.points,[u,v]=g.a.points;
    const oldSpan=f.a.points.at(-2)-x,newSpan=g.a.points.at(-2)-u;
    const oldJump=f.a.points[131]-y,newJump=g.a.points[131]-v;
    if(Math.abs(oldSpan)>1&&Math.abs(oldJump)>1)shape.points=m.a.points.map((j,i)=>i%2?j+r*(v+(j-y)*newJump/oldJump-j):j+r*(u+(j-x)*newSpan/oldSpan-j));
  };
  for(let [k,m] of a)if(!b.has(k)&&leave>.001&&!m.reveal){
     const shape={...m.a,opacity:m.a.opacity*(protect(m)?1-smooth(t/.17):leave)};
     if(m.id.startsWith('layer')&&goal.n===2){
       const f=[...a.values()].find(v=>v.id==='profile'),g=[...b.values()].find(v=>v.id==='profile');
       realign(shape,m,f,g,e);
     }
     next.set(k,{...m,a:shape});
  }
  for(let [k,m] of b){
   const l=a.get(k);
   if(!l){
    const alpha=m.reveal?0:protect(m)?smooth((t-.81)/.18):enter;
    if(alpha>.001){
      const shape={...m.a,opacity:m.a.opacity*alpha};
      if(m.id.startsWith('layer')&&goal.n===1){
        const f=[...b.values()].find(v=>v.id==='profile'),g=[...a.values()].find(v=>v.id==='profile');
        realign(shape,m,f,g,1-e);
      }
      next.set(k,{...m,a:shape});
    }
   }else{
    const p={...m.a};
    for(let [key,x] of Object.entries(p)){
      const y=l.a[key];
      if(typeof x==='number'&&typeof y==='number')p[key]=y+(x-y)*e;
      if(Array.isArray(x)&&Array.isArray(y)&&y.length===x.length)p[key]=x.map((q,i)=>y[i]+(q-y[i])*e);
      if(typeof x==='string'&&x!==y&&e<.54)p[key]=y;
    }
    next.set(k,{...m,a:p});
   }
  }
  const wide=next.get('rect#shade');
  let radius=null;
  if(wide&&fromFrame.values?.radius!=null&&goal.values.radius!=null&&[34,35].includes(goal.n)&&[34,35].includes(fromFrame.n)){
   radius=wide.a.width/41000;
   const pair=scene(35,null,radius).marks;
   const row=m=>/^(hit|miss|gain|row)\d/.test(m.id);
   for(let [k,m] of next)if(row(m))next.delete(k);
   for(let [k,m] of pair)if(row(m)||m.id.startsWith('inside'))next.set(k,m);
   for(let [k,m] of next)if(['gp','gainKey','gainText'].includes(m.id))next.delete(k);
  }
  paint({marks:next,n:goal.n,values:{radius}});
 }
 function landing(){
   const s=ctrl(target),vote=Array.isArray(controls[target]),last=target>frameCount;
   credits.hidden=!last;
   if(last){
    const which=target-frameCount-1;
    TalkSources.render(by('refs'),refChunks[which],{columns:1,start:1+refChunks.slice(0,which).flat().length});
    by('credit').textContent=creditsText[which];
   }
   if(s||vote)showControls();
   const pieces=goal.tally.map(a=>a.words);
   if(target===39)pieces.push('Repeat hits first, Group hits second.');
   by('evidence').setAttribute('aria-label',last?'References and credits':pieces.join('; '));
   by('state').textContent='Slide '+target+' of '+total;
   document.body.dataset.position=target;
   document.body.dataset.settled='yes';
   dispatchEvent(new CustomEvent('hold',{detail:{n:target,total}}));
 }
 function finish(){
  cancelAnimationFrame(animation);animation=0;
  current=target;
  paint(goal);
  landing();
 }
 function advanceClock(time){
   if(paused)return;
   const t=clamp((time-fromTime)/ms);
   stageAt(t);
   if(t<1)animation=requestAnimationFrame(advanceClock);
 }
 function select(i){
    choice=choice===i?-1:i;
    [...dock.querySelectorAll('button')].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===choice)));
 }
 function showControls(){
   dock.hidden=false;
   const s=ctrl(target);
   if(s){
    dock.dataset.kind='slider';const label=document.createElement('label'),read=document.createElement('output');
    label.htmlFor='probe';label.textContent=s.name;read.setAttribute('for','probe');
    science=document.createElement('input');
    Object.assign(science,{type:'range',min:s.min,max:s.max,step:s.step,value:taskValue,id:'probe'});
    const setValue=()=>{
     taskValue=science.valueAsNumber;
     const shown=s.show(taskValue);
     read.textContent=shown;science.setAttribute('aria-valuetext',shown);
    };
    science.oninput=()=>{
      setValue();
      goal=scene(target,taskValue);paint(goal);
      by('evidence').setAttribute('aria-label',goal.tally.map(a=>a.words).join('; '));
    };
    dock.append(label,science,read);setValue();
   }else{
    dock.dataset.kind='vote';
    controls[target].forEach((s,i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=s;
      b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>select(i));
      dock.append(b);
    });
   }
   resize();
 }
 function travel(to,immediate=false,force=false){
   if(!Number.isInteger(to)||to<1||to>total)return;
   if(target===to&&!force)return;
   const origin=target||to;
   cancelAnimationFrame(animation);animation=0;paused=false;
   nav.update(to-1);
   target=to;taskValue=ctrl(to)?.d??null;choice=-1;science=null;
   document.body.dataset.settled='no';
   dock.replaceChildren();dock.hidden=true;credits.hidden=true;by('refs').replaceChildren();by('credit').textContent='';
   by('evidence').setAttribute('aria-label','');
   if(location.hash!=='#'+to){try{history.replaceState(null,'','#'+to)}catch{}}
   fromFrame=view;goal=scene(to,taskValue);
   if(immediate||reduce.matches||Math.abs(to-origin)!==1||origin>frameCount||to>frameCount){finish();return}
   ms=(origin+to===3)?1280:([4,6,9,12,16,22,30,33,35,45,47,52].includes(Math.max(origin,to))?910:675);
   fromTime=performance.now();animation=requestAnimationFrame(advanceClock);
 }
 const insideControl=t=>t.matches?.('input,button,a,textarea,select')||t.closest?.('dialog');
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||document.querySelector('dialog[open]'))return;
   if(e.key.toLowerCase()==='r'){e.preventDefault();travel(target,true,true);return}
   if(e.key.toLowerCase()==='p'&&animation){e.preventDefault();if(paused){fromTime+=performance.now()-pausedAt;paused=false;animation=requestAnimationFrame(advanceClock)}else{pausedAt=performance.now();paused=true;cancelAnimationFrame(animation)}return}
   if(e.target===science||e.target===rail)return;
   if((e.key===' '||e.key==='Enter')&&insideControl(e.target))return;
   const k=e.key;
   if(['ArrowRight','ArrowDown','PageDown',' '].includes(k)){e.preventDefault();travel(Math.min(total,target+1))}
   else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k)){e.preventDefault();travel(Math.max(1,target-1))}
   else if(k==='Home'||k==='End'){e.preventDefault();travel(k==='Home'?1:total,true)}
 });
 stage.addEventListener('pointerdown',e=>{if(!insideControl(e.target))touched=[e.clientX,e.clientY]});
 stage.addEventListener('pointerup',e=>{
  if(!touched)return;
  const [a,b]=touched;touched=null;
  const dx=e.clientX-a,dy=e.clientY-b;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.45)travel(target+(dx<0?1:-1));
 });
 stage.addEventListener('pointercancel',()=>touched=null);
 addEventListener('hashchange',()=>{const id=Number(location.hash.slice(1));if(id>=1&&id<=total)travel(id,true)});
 reduce.addEventListener('change',()=>{if(animation)finish()});
 window.Lens=Object.freeze({go:travel,position:()=>target,count:total});
 const start=Number(location.hash.slice(1));travel(Number.isInteger(start)&&start>=1&&start<=total?start:1,true);
})();
