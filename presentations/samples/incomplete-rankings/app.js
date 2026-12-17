/* All state stays in this document. No fetch, external assets, random draws or timers that advance slides. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('stagecanvas'),g=canvas.getContext('2d',{alpha:false});
 const maths=$('math'),handles=$('controls'),dock=$('deck-sliders'),ref=$('references'),spoken=$('spoken');
 const {slides}=Guide,N=slides.length,F=Festival,opts=matchMedia('(prefers-reduced-motion: reduce)');
 const asBeat=x=>Math.min(N,Math.max(1,Math.round(Number(x)||1)));
 const readHash=()=>asBeat(location.hash.slice(1).split('.')[0]);
 const fmt=(el,o)=>Object.assign(el.style,{left:o.x+'px',top:o.y+'px',fontSize:o.size+'px',opacity:String(o.alpha),color:o.color});
 const mathNodes=new Map(),sources=TalkSources.collect(slides);
 TalkSources.render($('refs'),sources,{columns:2});
 let n=readHash(),state=F.init(),frame=F.scene(n,state),target=frame,cycle=null,raf=0,scale=1,stageX=0,stageY=0,touch=null,ready=false;
 let fromRef=n===N?1:0,refAlpha=fromRef;
 const indicator=ProjectionControls.mount({count:N,goTo:i=>{
   if(n===N&&i===0)state=F.init();
   go(i+1,{immediate:Math.abs(n-i-1)>1});
 },replayAtEnd:true});
 function fit(){
   const w=Math.max(1,innerWidth),h=Math.max(70,innerHeight);
   scale=Math.min(w/1600,h/900,(h-65)/813);
   const x=Math.max(0,(w-scale*1600)/2),y=Math.max(0,Math.min((h-scale*900)/2,h-65-813*scale));
   stageX=x;stageY=y;stage.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
   const ratio=Math.min(2.5,Math.max(1,(window.devicePixelRatio||1)*scale));
   const cw=Math.round(1600*ratio), ch=Math.round(900*ratio);
   if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
   g.setTransform(cw/1600,0,0,ch/900,0,0);
   paint(frame,refAlpha);makeHandles(target);makeRanges(target,stage.dataset.settled==='true');
 }
 function paint(map,opacity){
   frame=map;refAlpha=opacity;
   Paper.paint(g,map);
   const keep=new Set();
   for(const o of map.values())if(o.kind==='formula'&&o.alpha>0){
      const k=o.id;keep.add(k);
      let el=mathNodes.get(k);
      if(!el){el=document.createElement('div');el.className='equation';mathNodes.set(k,el);maths.append(el)}
      if(el.dataset.tex!==o.tex){
         katex.render(o.tex,el,{displayMode:true,throwOnError:true,trust:false,output:'htmlAndMathml'});
         el.dataset.tex=o.tex;
      }
      fmt(el,o);
      const ratio=Math.min(1,o.max/Math.max(1,el.offsetWidth));
      el.style.transform='translate(-50%,-50%) scale('+ratio+')';
   }
   for(const [k,el]of mathNodes)if(!keep.has(k)){el.remove();mathNodes.delete(k)}
   ref.hidden=opacity<=.001;
   ref.style.opacity=String(opacity);ref.inert=opacity<.95;
 }
 function selected(map){return [...map.values()].filter(o=>o.action)}
 function makeRanges(map,visible){
    const existing=new Map([...dock.children].map(w=>[w.dataset.action,w]));
    for(const o of selected(map).filter(o=>o.kind==='slider')){
      let wrap=existing.get(o.action);existing.delete(o.action);
      if(!wrap){
        wrap=document.createElement('div');wrap.className='science-range';wrap.dataset.action=o.action;
        const el=document.createElement('input');el.id='act-'+o.id;el.type='range';
        el.min=o.min;el.max=o.max;el.step=1;el.value=o.value;el.setAttribute('aria-label',o.aria);
        el.addEventListener('input',()=>change(o.action,el.valueAsNumber,true));
        const limits=document.createElement('div');limits.className='range-labels';limits.setAttribute('aria-hidden','true');
        const stop=[o.min,Math.round((o.min+o.max)/2),o.max];
        for(const v of stop){const number=document.createElement('span');number.textContent=String(v);limits.append(number)}
        wrap.append(el,limits);dock.append(wrap);
      }
      const el=wrap.children[0];el.value=o.value;
      el.setAttribute('aria-valuetext',o.action==='serial'?'Ticket '+o.value:o.value+' out of 20, '+5*o.value+' percent');
      wrap.hidden=!visible;wrap.inert=!visible;
      const width=Math.max(52,o.w*scale+26);
      Object.assign(wrap.style,{left:stageX+o.x*scale-width/2+'px',top:stageY+o.y*scale-22+'px',width:width+'px'});
    }
    for(const w of existing.values())w.remove();
 }
 function makeHandles(map){
    const choices=selected(map).filter(o=>o.kind!=='slider');
    const existing=new Map([...handles.children].map(el=>[el.id,el]));
    for(const o of choices){
      const id='act-'+o.id;let el=existing.get(id);existing.delete(id);
      if(!el){
        el=document.createElement('button');el.id=id;el.type='button';
        el.addEventListener('click',()=>change(o.action,o.value));handles.append(el);
      }
      const row=o.action.startsWith('slot')?'Ticket '+(16+Number(o.action.slice(4)))+': ':'';
      el.setAttribute('aria-label',row+o.aria);
      el.dataset.action=o.action;
      el.dataset.value=o.value;
      el.setAttribute('aria-pressed',String(!!o.picked));
      if(o.num!=null)el.setAttribute('aria-keyshortcuts',String(o.num));
      const w=o.w,h=Math.min(n===42?122:116,Math.max(o.h,32/scale));
      Object.assign(el.style,{left:o.x-w/2+'px',top:o.y-h/2+'px',width:w+'px',height:h+'px'});
    }
    for(const el of existing.values())el.remove();
 }
 function describe(map){
   const a=['Position '+n+' of '+N+'.'];
   if(n===43){
      const phrase=id=>map.get(id).text;
      a.push(phrase('peaks')+'.');
      for(let i=0;i<4;i++){
        a.push(i+(i===1?' name':' names')+' added: '+phrase('count'+i+0)+' Moon '+(i===0?'win':'wins')+', '+phrase('count'+i+1)+' Peaks wins with a draw, '+phrase('count'+i+2)+' without a draw.');
      }
      a.push('Totals: '+phrase('totals0')+' Moon wins, '+phrase('totals1')+' Peaks wins with a draw, '+phrase('totals2')+' without.',phrase('noprobs'));
      spoken.textContent=a.join(' ');return;
   }
   for(const o of map.values()){
      if(o.kind==='text'&&o.text)a.push(o.text);
      if(o.kind==='ticket'&&o.w>170)a.push('Ranked ticket '+(o.cover?'':o.serial+': ')+Reel.list(o.card,', then '));
      if(o.kind==='ticket'&&o.w<170&&o.serial)a.push('Stub '+o.serial);
      if(o.kind==='button'&&o.picked)a.push('Selected: '+o.label);
   }
   if(n===38)a.push('The twenty-seven Moon symbols correspond to twenty-seven distinct combinations.');
   if(n===42)a.push('Keys 1, 2 and 3 select a ticket. Brackets change its fallback.');
   spoken.textContent=a.join('. ');
 }
 function settle(){
   if(raf)cancelAnimationFrame(raf);raf=0;cycle=null;
   paint(target,n===N?1:0);stage.dataset.settled='true';stage.dataset.paused='false';
   makeRanges(target,true);describe(target);
 }
 function tick(t){
   raf=0;if(!cycle||cycle.paused)return;
   const p=Paper.clamp((t-cycle.start)/cycle.ms);
   if(p>=1){settle();return}
   const op=n===N?fromRef+(1-fromRef)*Paper.ease((p-.58)/.42):fromRef*(1-Paper.ease(p/.39));
   paint(Paper.composeFrame(cycle.from,target,p),op);
   raf=requestAnimationFrame(tick);
 }
 function direct(from,ms,immediate=false){
   cancelAnimationFrame(raf);raf=0;fromRef=refAlpha;
   target=F.scene(n,state);
   stage.dataset.beat=String(n);stage.dataset.settled='false';stage.dataset.paused='false';
   const fast=immediate||opts.matches||!ready;
   indicator.update(n-1);makeHandles(target);makeRanges(target,fast);
   if(fast){settle();return}
   cycle={from,ms,start:performance.now(),paused:0};
   paint(from,fromRef);raf=requestAnimationFrame(tick);
 }
 function go(x,{immediate=false,save=true}={}){
   const next=asBeat(x),prior=n;
   if(n===next&&!immediate)return;
   n=next;
   if(save&&location.hash!=='#'+n){
     try{history.replaceState(null,'','#'+n)}catch(e){/* Local file paths need not support changing the fragment. */}
   }
   const ms=(n===1||prior===1)?1170:([8,11,22,34,35,40,41,45].includes(Math.max(n,prior))?970:655);
   direct(frame,ms,immediate||Math.abs(n-prior)>1);
 }
 function change(action,value,instant=false){
   state=F.modify(state,action,value);
   const rapid=instant||action.startsWith('vote')||action.startsWith('slot')||action==='activeRow'||action==='pick';
   direct(frame,action==='compare'?680:350,rapid);
 }
 function pause(){
   if(!cycle)return;
   if(!cycle.paused){
      cycle.paused=performance.now();cancelAnimationFrame(raf);raf=0;stage.dataset.paused='true';
   }else{
      cycle.start+=performance.now()-cycle.paused;cycle.paused=0;stage.dataset.paused='false';raf=requestAnimationFrame(tick);
   }
 }
 function replay(){
   if(n===1){paint(F.scene(2,state),0);direct(frame,1170);return}
   paint(F.scene(n-1,state),0);direct(frame,n===2?1170:950);
 }
 function reset(){
   const field=F.stateKey(n,state),init=F.init();
   if(field.startsWith('vote'))delete state.votes[n];
   else state[field]=init[field];
   if(n===42)state.activeRow=0;
   direct(frame,250,true);
 }
 function stepControl(direction){
   if(n===42){
      const key='-MRP'.indexOf(state.triplet[state.activeRow]);
      change('slot'+state.activeRow,(key+direction+4)%4);return;
   }
   const choices=selected(target),o=choices[0];if(!o)return;
   if(o.kind==='slider'){
     change(o.action,Math.min(o.max,Math.max(o.min,o.value+direction)),true);return;
   }
   const last=choices.findIndex(k=>k.picked);
   const index=last<0?(direction>0?0:choices.length-1):(last+direction+choices.length)%choices.length;
   change(choices[index].action,choices[index].value);
 }
 
 function keydown(e){
   if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
   const k=e.key,low=k.toLowerCase(),tag=e.target?.tagName?.toLowerCase();
   if(tag==='input'&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','End','Home','PageUp','PageDown'].includes(k))return;
   if((tag==='button'||tag==='a')&&(k==='Enter'||k===' '))return;
   let done=true;
   if(k==='Escape'){e.target?.blur?.()}
   else if(k==='ArrowRight'||k==='ArrowDown'||k==='PageDown'||k===' '||k==='Enter')go(n+1);
   else if(k==='ArrowLeft'||k==='ArrowUp'||k==='PageUp'||k==='Backspace')go(n-1);
   else if(k==='Home')go(1,{immediate:true});
   else if(k==='End')go(N,{immediate:true});
   else if(low==='p'&&!e.repeat)pause();
   else if(low==='r'&&!e.repeat){
     if(e.shiftKey){state=F.init();go(1,{immediate:true})}else replay();
   }else if(k==='0')reset();
   else if(k==='['||k===']')stepControl(k==='['?-1:1);
   else if(/^[1-9]$/.test(k)){
     const i=Number(k);
     if(n===42&&i<4)change('activeRow',i-1);
     else{const item=selected(target).find(o=>o.num===i);if(item)change(item.action,item.value)}
   }else done=false;
   if(done)e.preventDefault();
 }
 


 
 
 
 window.addEventListener('keydown',keydown);
 window.addEventListener('resize',fit);
 window.addEventListener('hashchange',()=>go(readHash(),{immediate:true,save:false}));
 opts.addEventListener?.('change',()=>{if(opts.matches)settle()});
 canvas.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)touch={x:e.clientX,y:e.clientY,id:e.pointerId}});
 canvas.addEventListener('pointercancel',()=>{touch=null});
 canvas.addEventListener('pointerup',e=>{
    const start=touch;touch=null;if(!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(Math.abs(dx)>Math.max(31,53*scale)&&Math.abs(dx)>1.5*Math.abs(dy))go(n+(dx<0?1:-1));
 });
 indicator.update(n-1);fit();settle();
 const readySet=()=>{ready=true;stage.dataset.fonts='ready';fit();if(!cycle)settle()};
 if(document.fonts){
    Promise.all([document.fonts.load('400 34px "Fira Sans"'),document.fonts.load('600 34px "Fira Sans"'),document.fonts.ready]).then(readySet,()=>{
       readySet();stage.dataset.fonts='fallback';
    });
 }else readySet();
})();

