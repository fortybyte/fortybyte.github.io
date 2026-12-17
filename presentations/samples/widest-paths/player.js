'use strict';
/* The clock is a coordinate on a continuous lecture. Reversing changes the
   destination, not the frame under the viewer. Ordinary votes never grade. */
(function(){
 const M=window.Ridge,W=window.BayViews,F=window.BayScene,A=window.ChartArt;
 const total=49;
 const $=id=>document.getElementById(id);
 const stage=$('stage'),canvas=$('bay'),math=$('math'),controls=$('controls'),description=$('description'),refs=$('refs');
 const ctx=canvas.getContext('2d',{alpha:false});
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const safe=v=>Math.max(1,Math.min(total,Number(v)||1));
 const hash=()=>Math.round(safe(location.hash.slice(1)));
 TalkSources.render($('links'),window.BayReferences,{columns:2});
 let target=hash(),position=target,paused=false,extraReduce=false,timer=0,previous=0,ready=false;
 let z=M.defaults(),mathKey='',buttonKey='',scrollKey='',settings={},activeView=null;
 const quiet=()=>media.matches||extraReduce;
 const settled=()=>Math.abs(target-position)<1e-8;
 const make=(width,height)=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c;};
 function fit(){
   const s=Math.min(innerWidth/1600,innerHeight/900);
   stage.style.transform='scale('+s+')';
 }
 window.addEventListener('resize',fit);fit();
 function duration(n){
   if(n===1)return 1740;
   if([2,4,5,7,11,14,17,18,24,28,29,30,34,35,37,38,40,42,45,47].includes(n))return 1190;
   if([33,36,46,48].includes(n))return 820;
   return 660;
 }
 const nav=ProjectionControls.mount({count:total,replayAtEnd:true,goTo:index=>{
   const next=index+1;
   if(target===total&&next===1)z=M.defaults();
   move(next,Math.abs(next-target)!==1||document.activeElement?.type==='range'&&!controls.contains(document.activeElement));
 }});
 function remember(){
   nav.update(target-1);
   stage.dataset.beat=String(target);
   if(location.hash!=='#'+target){
     try{history.replaceState(null,'','#'+target);}catch{/* Some file viewers disable history. */}
   }
 }
 function formulas(list,opacity){
   const signature=list.map(e=>e.tex+'@'+e.x+','+e.y+','+e.size).join('|');
   if(signature!==mathKey){
     math.replaceChildren();mathKey=signature;
     for(const e of list){
       const item=document.createElement('div');item.dataset.tex=e.tex;
       Object.assign(item.style,{left:e.x+'px',top:e.y+'px',fontSize:e.size+'px'});
       katex.render(e.tex,item,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
       math.append(item);
       if(item.offsetWidth>e.w)item.style.fontSize=Math.floor(e.size*e.w/item.offsetWidth)+'px';
     }
   }
   math.style.opacity=String(opacity);
 }
 function hint(view){
   const n=view.n,parts=[view.sr||view.title,view.hint,view.foot,view.bottom];
   if(n===2)parts.push('Cross the raised paths from the left lighthouse to the right one.');
   if([3,4].includes(n)||n>=8&&n<=33||n===47||n===48){
     const time=n<=4||n>=31&&n<=33;
     const E=M.edges(n===30?{AB:z.upper}:n>=31&&n<=33?{AB:7}:n>=47?{AB:9,DE:9}:{});
     if(n===29)parts.push('Left: A B raised to 9 gives 9. Right: D E raised to 9 gives 7.');
     else parts.push((time?'Minutes: ':'Elevations in metres: ')+E.filter(e=>!(n>=31&&n<=33)||e.h>=7).map(e=>e.a+' '+e.b+' '+(time?e.m:e.h)).join('; '));
   }
   if(n===7)parts.push('Water '+z.water+' m, clearance '+(5-z.water)+' m.');
   if(n===20)parts.push(view.status+'. Reached: '+M.search(M.edges(),z.limit).reached.join(', '));
   if(n===26)parts.push(view.status.groups.map(a=>a.join(', ')).join('; '));
   if(n===30)parts.push('Best floor '+view.status.floor+' metres on '+view.status.path.split('').join(', '));
   if(n===33)parts.push((z.timing?'All qualifying links':'Forest only')+'. '+view.result+' on '+view.status.route.path.split('').join(', ')+'. A B '+(z.timing?'is retained':'was skipped')+'.');
   if(n>=34&&n<=36)parts.push('Top limit 5 litres per second. Bottom limit 7 litres per second.');
   if(n===36)parts.push('Delivered '+(view.status[0]+view.status[1])+', unmet '+view.status[2]+'.');
   if(n>=38&&n<=46)parts.push(M.board(n===46?z.fix<0?13:z.fix:-1).map((row,i)=>'Row '+(i+1)+': '+row.join(', ')).join('. '));
   if(n===44)parts.push(view.status.path.length?'Crossing found':'No crossing');
   if(n===45||n===46)parts.push('Start at any qualifying cell on the left edge. The goal is to reach the right edge. Steps must share a side.');
   if(n===49)parts.push('References and credits');
   return parts.filter(Boolean).join('. ');
 }
 function place(el,x,y,w,h){
   Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});controls.append(el);
 }
 function update(field,value){
   if(!ready||!settled())return;
   z[field]=value;draw();
 }
 function button(text,id,fn,x,y,w,h,type=''){
   const el=document.createElement('button');el.type='button';el.className=type;el.dataset.action=id;
   el.setAttribute('aria-label',text);el.addEventListener('click',fn);place(el,x,y,w,h);settings[id]=el;
 }
 function build(view){
   const n=view.n;
   for(const c of view.controls){
     if(c.kind==='choice'){
       button(c.text,c.field+c.index,()=>update(c.field,c.index),c.x,c.y,c.w,c.h);
     }else{
       const input=document.createElement('input');input.type='range';input.min=c.min;input.max=c.max;input.step=c.step;
       input.setAttribute('aria-label',c.text);input.dataset.action=c.field;
       input.addEventListener('input',()=>update(c.field,input.valueAsNumber));
       const l=c.x+Math.min(327,c.w*.31),r=c.x+c.w-116;place(input,l-15,c.y,r-l+30,c.h);
       settings[c.field]=input;
     }
   }
   if(n===11){
     for(const v of M.V){
       const [x,y]=A.P[v];button('Junction '+v,'node'+v,()=>update('user',M.keyPath(z.user,v)),x-43,y-43,86,86,'node');
     }
   }else if(n===45||n===46){
     for(let id=0;id<54;id++){
       const [x,y]=F.cell(id);
       button('Row '+(Math.floor(id/9)+1)+', column '+(id%9+1)+', original score '+M.samples[Math.floor(id/9)][id%9],'pixel'+id,()=>update('fix',id),x-43,y-43,86,86,'pixel');
     }
   }
 }
 function layers(view,isRest){
   const key=isRest?String(view.n):'';
   if(buttonKey!==key){
     controls.replaceChildren();settings={};buttonKey=key;
     if(isRest)build(view);
   }
   if(!isRest)return;
   for(const c of view.controls){
     if(c.kind==='choice')settings[c.field+c.index].setAttribute('aria-pressed',String(c.selected));
     else{
       settings[c.field].value=c.value;
       const units=c.units?' '+c.units:'';
       settings[c.field].setAttribute('aria-valuetext',c.value+units);
     }
   }
   if(view.n===11)for(const id of M.V){
     const el=settings['node'+id];
     el.setAttribute('aria-pressed',String(z.user.includes(id)));
     el.setAttribute('aria-disabled',String(M.keyPath(z.user,id)===z.user));
   }
   if(view.n===45||view.n===46){
     const now=z.fix<0?(view.n===46?13:-1):z.fix;
     for(let id=0;id<54;id++){
       const el=settings['pixel'+id];
       el.setAttribute('aria-pressed',String(now===id));el.tabIndex=id===(now<0?31:now)?0:-1;
     }
   }
   const summarised=hint(view);
   if(summarised!==scrollKey){description.textContent=summarised;scrollKey=summarised;}
 }
 function draw(){
   if(!ready)return;
   const {view,opacity}=F.render(ctx,position,z,make);
   activeView=view;stage.dataset.settled=String(settled());stage.dataset.paused=String(paused);stage.dataset.reduced=String(quiet());
   formulas(view.math,opacity);layers(view,settled());
   refs.hidden=view.n!==total;refs.style.opacity=String(opacity);
 }
 function frame(now){
   timer=0;if(paused||settled())return;
   const step=Math.min(90,Math.max(0,now-previous));previous=now;
   const dir=target>position?1:-1;
   const segment=dir===1?Math.floor(position):Math.ceil(position)-1;
   const moveBy=step/duration(segment)*Math.max(1,Math.min(5,Math.abs(target-position)));
   position=quiet()||moveBy>=Math.abs(target-position)?target:position+dir*moveBy;
   draw();if(!settled())timer=requestAnimationFrame(frame);
 }
 function begin(){
   if(timer)cancelAnimationFrame(timer);timer=0;
   if(quiet()||settled()){position=target;paused=false;}
   draw();
   if(!settled()&&!paused&&ready){previous=performance.now();timer=requestAnimationFrame(frame);}
 }
 function move(to,snap=false){
   target=Math.round(safe(to));paused=false;if(snap||!ready)position=target;
   remember();begin();
 }
 function seek(p){
   target=Math.round(safe(p));position=safe(p);paused=!settled();
   if(timer)cancelAnimationFrame(timer);timer=0;
   remember();draw();
 }
 function reset(){
   const defaults=M.defaults();
   for(const c of W.heading(target,z).controls)z[c.field]=defaults[c.field];
   if(target===11||target===12)z.user=defaults.user;
   if(target===45||target===46)z.fix=defaults.fix;
   draw();
 }
 function key(e){
   if(e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return;
   const key=e.key.length===1?e.key.toLowerCase():e.key;
   const t=e.target;
   if((key===' '||key==='Enter')&&['BUTTON','A'].includes(t?.tagName))return;
   if(t?.type==='range'&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(key))return;
   const readyForInput=settled()&&!!activeView;
   if(key==='Escape'){if(t?.blur)t.blur();}
   else if(key==='ArrowRight'||key==='PageDown'||key===' '||key==='Enter'){
     if(target<total)move(target+1);
   }else if(key==='ArrowLeft'||key==='PageUp'||key==='Backspace'){
     if(key==='Backspace'&&target===11&&readyForInput)update('user',z.user.slice(0,-1)||'S');
     else move(target-1);
   }else if(key==='Home'){move(1,true);}
   else if(key==='End'){move(total,true);}
   else if(key==='r'&&!e.repeat){
     if(target===1)move(2);
     else {position=target-1;move(target);}
   }else if(key==='p'&&!e.repeat){if(!settled()){paused=!paused;begin();}}
   else if(key==='m'&&!e.repeat){extraReduce=!extraReduce;begin();}
   else if(key==='0'){reset();}
   else if(readyForInput&&target===11&&M.V.includes(key.toUpperCase()))update('user',M.keyPath(z.user,key.toUpperCase()));
   else if(readyForInput&&(target===45||target===46)&&['i','j','k','l'].includes(key)){
     const cur=z.fix<0?(target===46?13:31):z.fix;
     const x=A.clamp(cur%9+(key==='l')-(key==='j'),0,8),y=A.clamp(Math.floor(cur/9)+(key==='k')-(key==='i'),0,5),id=x+y*9;
     update('fix',id);if(t?.className==='pixel')settings['pixel'+id].focus({preventScroll:true});
   }else if(readyForInput){
      const choice=activeView.controls.find(c=>c.kind==='choice'&&c.key===key),dial=activeView.controls.find(c=>c.kind==='dial');
      if(choice)update(choice.field,choice.index);
      else if(dial&&['[',']','-','=','+'].includes(key))update(dial.field,A.clamp(dial.value+(['[','-'].includes(key)?-1:1)*dial.step,dial.min,dial.max));
      else return;
   }else return;
   e.preventDefault();
 }
 document.addEventListener('keydown',key);
 window.addEventListener('hashchange',()=>move(hash(),true));
 if(media.addEventListener)media.addEventListener('change',begin);else if(media.addListener)media.addListener(begin);
 remember();
 const fonts=document.fonts;
 const load=fonts?Promise.all([fonts.load('400 40px "Fira Sans"'),fonts.load('600 40px "Fira Sans"'),fonts.ready]):Promise.resolve();
 load.then(()=>{stage.dataset.fonts='ready';},()=>{stage.dataset.fonts='fallback';}).then(()=>{ready=true;begin();});
})();
