
'use strict';
const take=s=>document.querySelector(s), stage=take('#stage'), svg=take('#evidence'), mathBox=take('#math');
const dock=take('#dock'),ballot=take('#ballot'),gauge=take('#gauge'),sweep=take('#sweep'),controlName=take('#controlName');
const ledger=take('#ledger'),refs=take('#refs'),processing=take('#processing');
const speed=matchMedia('(prefers-reduced-motion: reduce)'),NS='http://www.w3.org/2000/svg';
const roll={18:[1,12],21:[1,12],22:[1,6],23:[6,12]};
const gears={
 11:{min:330,max:370,start:370,stop:336,ticks:['3.30','3.50','3.70'],title:'Voltage',value:k=>fmt(k/100)+' V',use:k=>370-k},
 28:{min:330,max:370,start:370,stop:330,ticks:['3.30','3.50','3.70'],title:'Voltage',value:k=>fmt(k/100)+' V',use:k=>370-k},
 36:{min:0,max:120,start:0,stop:80,ticks:['−3','0','+3'],title:'Curvature',value:k=>sign((k-60)/20),use:k=>k}
};
const track=ProjectionControls.mount({count:slides.length,replayAtEnd:true,goTo:j=>show(j+1,{direct:document.activeElement===seek||Math.abs(j+1-current)>1})});
const seek=take('.projection-seek input');seek.dataset.guilloche='off';
const discovery=new Set([7]);
let current=0,picture={map:new Map(),math:null},timer=null,raf=0,paused=false,using=false,selected=-1;
let currentGraphic=null,layoutTweak=1;
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const equal=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const toLoc=x=>x.toFixed(3);
function adjust(){
 const compact=innerHeight<520&&innerWidth>innerHeight, tools=!!(gears[current]||cases[current]);
 layoutTweak=compact?.88:1;
 if(currentGraphic)currentGraphic.setAttribute('transform',layoutTweak===1?'':'translate(76.8,-4) scale(.88)')
}
addEventListener('resize',adjust);
function attr(node,key,value){if(node.getAttribute(key)!==String(value))node.setAttribute(key,value)}
function put(node,obj){
 const {type,data:d,attr:a,txt,alpha=1}=obj;
 if(type==='path'){
  let s='M'+toLoc(d[2])+','+toLoc(d[3]);
  for(let k=4;k<d.length;k+=2)s+='L'+toLoc(d[k])+','+toLoc(d[k+1]);
  attr(node,'d',s);attr(node,'stroke-width',d[0]);attr(node,'opacity',d[1]*alpha)
 }else if(type==='text'){
  attr(node,'x',d[0]);attr(node,'y',d[1]);attr(node,'font-size',d[2]);attr(node,'opacity',alpha);
  if(node.textContent!==txt)node.textContent=txt
 }else if(type==='circle'){
  for(let [i,p] of ['cx','cy','r','stroke-width'].entries())attr(node,p,d[i]);
  attr(node,'opacity',d[4]*alpha)
 }else{
  for(let [i,p] of ['x','y','width','height'].entries())attr(node,p,d[i]);
  attr(node,'opacity',d[4]*alpha)
 }
 for(let [k,p] of Object.entries(a))attr(node,k,p)
}
function paint(next){
 if(!currentGraphic){currentGraphic=document.createElementNS(NS,'g');svg.append(currentGraphic);adjust()}
 const shown=Array.from(currentGraphic.children);
 const old=new Map(shown.map(e=>[e.dataset.key,e]));
 let order=0,reading=[];
 for(let obj of next.map.values()){
  let e=old.get(obj.id);
  if(e&&e.tagName!==obj.type){e.remove();e=null}
  if(!e){e=document.createElementNS(NS,obj.type);e.dataset.key=obj.id}
  put(e,obj);old.delete(obj.id);
  if(currentGraphic.children[order]!==e)currentGraphic.insertBefore(e,currentGraphic.children[order]||null);
  order++;
  if(obj.txt&&(obj.alpha??1)>.5)reading.push(obj.txt)
 }
 for(let e of old.values())e.remove();
 attr(svg,'aria-label',reading.join(', ')||'Crossing intervals');
 const m=next.math;
 mathBox.hidden=!m;
 if(m){
  if(m.source!==picture.math?.source)katex.render(m.source,mathBox,{displayMode:true,throwOnError:true,trust:false});
  mathBox.style.top=(m.y/7.2)+'%';
  mathBox.style.setProperty('--mobile-math',((m.y*.88-4)/7.2)+'%');mathBox.style.setProperty('--mobile-type',(m.size*.88/12.8)+'cqw');
  mathBox.style.fontSize=(m.size/12.8)+'cqw';
  mathBox.style.opacity=m.alpha??1
 }else if(mathBox.childNodes.length)mathBox.replaceChildren();
 picture=next
}
function moving(before,after,f,prompt){
 if(f>=1)return after;
 const box={map:new Map(),math:null};
 const enter=(d)=>smooth((f-.33-d*.46)/.34),leave=1-smooth(f/.29);
 const cover=current===1||current===2,amount=smooth((f-(cover?.04:.07))/.78);
 for(let [id,o] of before.map){
  const e=after.map.get(id);
  if(!prompt&&leave>0&&(!e||o.type!==e.type||o.data.length!==e.data.length||o.txt!==e.txt||!equal(o.attr,e.attr))){
   box.map.set(id,{...o,alpha:(o.alpha??1)*leave})
  }
 }
 for(let [id,e] of after.map){
  const o=before.map.get(id),match=o&&o.type===e.type&&o.data.length===e.data.length&&o.txt===e.txt&&equal(o.attr,e.attr);
  if(match){
   const d=e.data.map((w,i)=>point(o.data[i],w,amount));
   box.map.set(id,{...e,data:d,alpha:point(o.alpha??1,1,amount)})
  }else{
   const a=enter(e.type==='text'&&cover?.45:e.delay);
   if(a>0)box.map.set(id,{...e,alpha:a})
  }
 }
 if(before.math&&after.math&&before.math.source===after.math.source)box.math=after.math;
 else if(!prompt&&before.math&&leave>0)box.math={...before.math,alpha:leave*(before.math.alpha??1)};
 else if(after.math&&enter(.29)>0)box.math={...after.math,alpha:enter(.29)};
 return box
}
function plainValue(v){
 const mode=gears[current],f=mode.value(v);
 sweep.value=v;
 sweep.setAttribute('aria-valuetext',f);
 controlName.textContent=mode.title+' '+f;
 return compose(current,mode.use(v))
}
function refreshControl(j,immediate){
 const choice=cases[j],mode=gears[j];using=false;selected=-1;
 dock.hidden=!choice&&!mode;ballot.hidden=!choice;gauge.hidden=!mode;
 ballot.replaceChildren();
 if(choice){
  ballot.setAttribute('aria-label',choice[0]);
  choice[1].forEach((word,id)=>{
   const button=document.createElement('button');
   button.type='button';button.textContent=word;button.setAttribute('aria-pressed','false');
   button.onclick=()=>{
    selected=selected===id?-1:id;
    for(let [k,b] of [...ballot.children].entries())b.setAttribute('aria-pressed',String(k===selected));
   };
   ballot.append(button)
  })
 }
 if(!mode){take('#ticks').replaceChildren();controlName.textContent='';sweep.removeAttribute('aria-valuetext');return compose(j,0)}
 sweep.min=mode.min;sweep.max=mode.max;sweep.step=1;sweep.setAttribute('aria-label',mode.title);
 take('#ticks').replaceChildren(...mode.ticks.map(label=>{const e=document.createElement('span');e.textContent=label;return e}));
 return plainValue(immediate?mode.stop:mode.start)
}
function stop(){
 if(raf)cancelAnimationFrame(raf);
 timer=null;raf=0;paused=false;
 document.body.dataset.paused='false'
}
function settle(){
 if(!timer)return;
 const target=timer.final;stop();paint(gears[current]?plainValue(gears[current].stop):target)
}
function frame(now){
 raf=0;
 if(paused||!timer)return;
 if(timer.last==null)timer.last=now;
 const dt=now-timer.last;timer.elapsed+=dt;timer.last=now;
 if(timer.elapsed>=timer.total){settle();return}
 if(timer.elapsed<timer.dur)paint(moving(timer.from,timer.end,timer.elapsed/timer.dur,timer.protected));
 else if(timer.roll){
  const u=clamp((timer.elapsed-timer.dur)/timer.rollTime);
  const [start,end]=roll[current];
  paint(compose(current,Math.round(point(start,end,u))))
 }else if(gears[current]){
  const m=gears[current],f=smooth((timer.elapsed-timer.dur-240)/1600);
  paint(plainValue(Math.round(point(m.start,m.stop,f))))
 }else paint(timer.end);
 raf=requestAnimationFrame(frame)
}
function pause(){
 if(!timer)return;
 paused=!paused;timer.last=null;
 document.body.dataset.paused=String(paused);
 if(paused){cancelAnimationFrame(raf);raf=0}
 else raf=requestAnimationFrame(frame)
}
function readHash(){return clamp(Number(location.hash.match(/^#(\d+)(?:\.1)?$/)?.[1]||1),1,slides.length)}
function show(j,{direct=false,replay=false}={}){
 if(j<1||j>slides.length)return;
 const old=current,backward=j<old;
 if(!replay&&j===old&&!direct)return;
 stop();current=j;
 const refsOn=j>48;track.update(j-1);
 const protectedEntry=!!cases[j]||discovery.has(j)||(backward&&j>1);
 const immediate=direct||!old||speed.matches||refsOn||old>48;
 const target=refreshControl(j,immediate||backward);
 const before=picture;
 adjust();
 ledger.hidden=!refsOn;svg.style.display=refsOn?'none':'block';
 if(refsOn){
  refs.replaceChildren();processing.replaceChildren();
  const c=j-49;
  processing.hidden=c!==3;refs.hidden=c===3;
  if(c<3)TalkSources.render(refs,links.slice(c*4,c*4+4),{columns:1,start:1+4*c});
  else for(let s of credits){const p=document.createElement('p');p.innerHTML=s;processing.append(p)}
  ledger.scrollTop=0;
 }else{refs.replaceChildren();processing.replaceChildren()}
 if(immediate)paint(target);
 else{
  const dur=old===1||j===1?1580:cases[old]?1340:cases[j]?1100:1150;
  const from={map:new Map(),math:protectedEntry?target.math:null};
  if(protectedEntry){
   for(let [id,obj] of target.map){
    const prev=before.map.get(id);
    if(prev&&equal(prev.data,obj.data)&&prev.type===obj.type&&prev.txt===obj.txt&&equal(prev.attr,obj.attr))from.map.set(id,obj);
    else from.map.set(id,{...obj,alpha:id==='predict'?.74:obj.type==='text'?.83:1})
   }
   paint(from)
  }
  const tally=!!roll[j]&&old===j-1;
  const rollTime=tally?(j===18||j===21?1380:990):0;
  timer={from:protectedEntry?from:before,protected:protectedEntry,end:tally?compose(j,roll[j][0]):target,final:target,roll:tally,rollTime,dur,total:dur+rollTime+(gears[j]&&!backward?1900:0),elapsed:0,last:null};
  raf=requestAnimationFrame(frame)
 }
 document.body.dataset.beat=String(j);
 if(location.hash!=='#'+j)try{history.replaceState(null,'','#'+j)}catch{}
 window.dispatchEvent(new CustomEvent('scenechange',{detail:{j}}))
}
function control(e){
 const tag=e.target.tagName;
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='p'||e.key==='P'){e.preventDefault();pause();return}
 if(e.key==='r'||e.key==='R'){e.preventDefault();show(1,{direct:true,replay:true});return}
 if(e.target===sweep||e.target===seek)return;
 if((tag==='BUTTON'||tag==='A')&&[' ','Enter'].includes(e.key))return;
 if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();show(current===slides.length?1:current+1);return}
 if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){e.preventDefault();show(current-1);return}
 if(e.key==='Home'){e.preventDefault();show(1,{direct:true});return}
 if(e.key==='End'){e.preventDefault();show(slides.length,{direct:true})}
}
function ownGauge(){
 if(!gears[current])return;
 const v=sweep.valueAsNumber;
 using=true;stop();paint(plainValue(v))
}
sweep.addEventListener('input',ownGauge);
sweep.addEventListener('pointerdown',ownGauge);
sweep.addEventListener('focus',ownGauge);
seek.addEventListener('input',()=>{if(timer)show(seek.valueAsNumber+1,{direct:true})});
addEventListener('keydown',control);
addEventListener('hashchange',()=>show(readHash(),{direct:true}));
speed.addEventListener('change',()=>{if(speed.matches)settle()});
let gesture=null;
stage.addEventListener('touchstart',e=>{gesture=e.touches.length===1&&ledger.hidden?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
stage.addEventListener('touchend',e=>{
 if(!gesture||e.touches.length)return;
 const x=e.changedTouches[0].clientX-gesture[0],y=e.changedTouches[0].clientY-gesture[1];
 if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.8&&getSelection().isCollapsed)show(current+(x<0?1:-1));
 gesture=null
},{passive:true});
show(readHash(),{direct:true});
document.fonts.ready.then(()=>{document.body.dataset.ready='true'});

