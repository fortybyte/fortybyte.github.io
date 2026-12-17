'use strict';
(()=>{
 const $=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const rail=$('experiment'),box=$('railBox'),operations=$('operate'),ballot=$('ballot'),choices=[...ballot.children];
 const config={
   16:{id:'offset',min:0,max:273.15,step:.05,start:273.15,at:100,end:273.15,label:'Offset added to forecast and reference',unit:''},
   33:{id:'gain',min:-1,max:1,step:.01,start:0,at:0,end:-1,label:'Forecast contrast multiplier',unit:''},
   39:{id:'split',min:0,max:90,step:1,start:35,at:35,end:90,label:'Error angle in the construction',unit:' degrees'},
   49:{id:'test',min:0,max:90,step:1,start:0,at:20,end:90,label:'Redistribute the same total miss',unit:' degrees'}
 };
 const controls={offset:273.15,gain:-1,split:90,test:90};
 const votes={}, transient=new Set([20,37,45,48,49,50,54]);
 let goal=0,pos=0,change=null,auto=null,scheduled=0,paused=false,freezeTime=0,lastState=-1;
 function fit(){
   const scale=Math.min(innerWidth/1600,innerHeight/900);
   document.documentElement.style.setProperty('--zoom',String(scale));
 }
 fit();addEventListener('resize',fit);
 const navigation=ProjectionControls.mount({count:HOLDS.length,goTo:navigate,replayAtEnd:true});
 const seek=document.querySelector('.projection-seek input');
 seek.dataset.guilloche='off';
 let dragging=false;
 function hashNow(){
   if(location.hash!=='#'+(goal+1))history.replaceState(null,'','#'+(goal+1));
 }
 seek.addEventListener('pointerdown',()=>dragging=true);
 addEventListener('pointerup',()=>{if(dragging){dragging=false;hashNow()}});addEventListener('pointercancel',()=>{if(dragging){dragging=false;hashNow()}});
 function locationIndex(){
   const v=Number(location.hash.slice(1));
   return Number.isInteger(v)&&v>=1&&v<=HOLDS.length?v-1:0;
 }
 function drawOne(g,id,p,motion){
   g.sheet.hidden=false;g.sheet.style.transform='translate3d('+motion+'px,0,0)';
   g.sheet.inert=Math.abs(motion)>.01;
   g.reset();painters[HOLDS[id].scene](g,p,controls);g.finish();
 }
 function render(){
   const left=Math.floor(pos),right=Math.ceil(pos),f=pos-left;
   const same=left===right||(HOLDS[left].scene===HOLDS[right].scene&&!transient.has(left));
   if(same){drawOne(display[0],left,pos,0);display[1].sheet.hidden=true}
   else if(bridges.join(display[0],left,f,controls)){display[1].sheet.hidden=true}
   else{
     drawOne(display[0],left,left,-1600*f);
     drawOne(display[1],right,right,1600*(1-f));
   }
   if(pos===goal){
    const names=display[0].labels.querySelectorAll('.mark:not([style*="display: none"])');
    $('frame').setAttribute('aria-label','Position '+(goal+1)+' of '+HOLDS.length);
    $('announce').textContent=Array.from(names).filter(x=>x.style.display!=='none').map(n=>n.querySelector('annotation')?.textContent||n.textContent).join('. ');
   }
 }
 function refreshValue(c,v){
   rail.value=v;
   const k=rail.valueAsNumber;
   controls[c.id]=k;rail.setAttribute('aria-valuetext',k+c.unit);
 }
 function act(autoRun=false){
   const c=config[goal],voting=goal===46||goal===47;
   box.hidden=!c;ballot.hidden=!voting;operations.hidden=!c&&!voting;
   if(voting){
     choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===votes[goal])));
   }
   if(c){
     rail.min=c.min;rail.max=c.max;rail.step=c.step;rail.setAttribute('aria-label',c.label);
     if(autoRun&&!reduce.matches){
       refreshValue(c,c.start);auto={when:performance.now(),c,path:[c.start,c.min,c.at,c.at,c.max,c.end]};
     }else refreshValue(c,controls[c.id]);
   }
 }
 choices.forEach((b,i)=>b.addEventListener('click',()=>{
   if(goal!==46&&goal!==47)return;
   if(votes[goal]===i)delete votes[goal];else votes[goal]=i;
   act();
 }));
 function seize(){auto=null;paused=false}
 rail.addEventListener('pointerdown',seize);rail.addEventListener('keydown',e=>{
   if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))seize();
 });
 rail.addEventListener('input',()=>{seize();const c=config[goal];if(c){refreshValue(c,rail.value);render()}});
 function schedule(){if(!scheduled&&!paused)scheduled=requestAnimationFrame(tick)}
 function tick(t){
   scheduled=0;
   if(paused)return;
   if(change){
     const f=clamp((t-change.when)/change.duration);
     pos=mix(change.from,goal,soft(f));
     if(f===1){pos=goal;const demo=change.demo;change=null;act(demo)}
   }
   if(auto){
     const tms=clamp((t-auto.when)/4200),s=tms*5,j=min(4,Math.floor(s));
     refreshValue(auto.c,mix(auto.path[j],auto.path[j+1],soft(s-j)));
     if(tms===1)auto=null;
   }
   render();
   if(change||auto)schedule();
 }
 function pause(){
   if(!change&&!auto)return;
   if(!paused){paused=true;freezeTime=performance.now()}
   else{
    paused=false;const dt=performance.now()-freezeTime;
    if(change)change.when+=dt;
    if(auto)auto.when+=dt;
    schedule();
   }
 }
 function navigate(i,instant=false,replay=false){
   const next=clamp(i,0,HOLDS.length-1);
   if(next===goal&&!instant&&!replay)return;
   const before=goal;goal=next;
   navigation.update(goal);
   if(!dragging)hashNow();
   if(goal===0){for(const k in votes)delete votes[k];for(const c of Object.values(config))controls[c.id]=c.end}
   const c=config[goal],demo=(goal>before||replay)&&!!c;
   if(c)controls[c.id]=(demo&&!instant&&!reduce.matches)?c.start:c.end;
   const skip=instant||dragging||document.activeElement===seek||reduce.matches||abs(next-before)>1;
   paused=false;auto=null;change=null;
   if(operations.contains(document.activeElement))document.activeElement.blur();
   operations.hidden=true;
   if(skip||pos===goal){
     pos=goal;act(replay&&!skip);render();if(auto)schedule();return;
   }
   const dur=([0,2,3,5,6,8,10,19,23,28,29,37].includes(Math.floor(min(pos,goal)))?1600:920);
   change={from:pos,when:performance.now(),duration:dur*min(1.20,max(.32,abs(pos-goal))),demo};
   schedule();
 }
 function replay(){
   if(goal===0){navigate(0,true);return}
   const dest=goal;
   navigate(goal-1,true);navigate(dest,false,true);
 }
 function keys(e){
   if(e.metaKey||e.altKey||e.ctrlKey)return;
   if(e.key.toLowerCase()==='r'){e.preventDefault();replay();return}
   if(e.key.toLowerCase()==='p'){e.preventDefault();pause();return}
   if(e.target?.matches?.('input,textarea')||((e.key===' '||e.key==='Enter')&&e.target?.matches?.('button,a')))return;
   if([' ','ArrowRight','ArrowDown','PageDown','Enter'].includes(e.key)){e.preventDefault();navigate(goal+1)}
   else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){e.preventDefault();navigate(goal-1)}
   else if(e.key==='Home'){e.preventDefault();navigate(0,true)}
   else if(e.key==='End'){e.preventDefault();navigate(HOLDS.length-1,true)}
 }
 window.addEventListener('keydown',keys);
 window.addEventListener('hashchange',()=>navigate(locationIndex(),true));
 reduce.addEventListener('change',()=>navigate(goal,true));
 let down=null;
 $('frame').addEventListener('pointerdown',e=>{if(e.target.closest('a'))return;down=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId)});
 $('frame').addEventListener('pointerup',e=>{
   if(!down)return;
   const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
   if(abs(dx)>55&&abs(dx)>1.5*abs(dy))navigate(goal+(dx<0?1:-1));
 });
 window.addEventListener('pointercancel',()=>down=null);
 navigate(locationIndex(),true);
})();
