'use strict';
window.Projection=(()=>{
const byId=id=>document.getElementById(id);
const shell=document.querySelector('main');
const stage=byId('stage'),canvas=byId('plate'),eq=byId('equation'),tools=byId('tools'),knob=byId('sweep'),ballot=byId('ballot'),credits=byId('credits'),sources=byId('sources'),reading=byId('reading');
const ctx=canvas.getContext('2d',{alpha:false});
const palette={ivory:'#f2f0e9',ash:'#bdbbb5',sub:'#858580',ground:'#111111',grid:'#535350',pale:'#333331',teal:'#86d8ca',pink:'#f3a6c9',gold:'#ffd54a',red:'#ff8a7f'};
const {ivory,ash,sub,ground,grid,pale,teal,pink,gold,red}=palette;
const list=(n)=>Array.from({length:n},(_,i)=>i);
const clamp=(s,lo=0,hi=1)=>Math.max(lo,Math.min(hi,s));
const mix=(a,b,t)=>a+(b-a)*clamp(t);
const cubic=t=>{t=clamp(t);return t*t*(3-2*t)};
const over=(q,a,b)=>cubic((q-a)/(b-a));
const format=n=>n.toLocaleString('en-US');
const percent=(x,n=2)=>(100*x).toFixed(n)+'%';
const active=new Map();
const c=(min,max,hold,label,trace,valueText,width=1100,x=800,y=738)=>({min,max,hold,label,trace,valueText,width,x,y});
const frame=(v)=>'Source frame '+v;
const config={
  3:c(0,31,31,'Parallel playback position',[[0,0],[.68,23],[.78,23],[1,31]],v=>'Frame '+(v+1)+' of 32',1100,800,720),
  4:c(0,31,15,'Match the same plate in both orders',[[0,0],[.62,31],[1,15]],v=>'Source frame '+(46+v),1100,800,734),
  6:c(46,77,62,'Inspect the feet above the bar',[[0,46],[.7,77],[1,62]],frame,1100,800,737),
 10:c(0,12,4,'Padding on each side in frames',[[0,12],[.60,0],[1,4]],v=>v+' extra frame'+(v===1?'':'s')+' on each side'),
 13:c(0,16,8,'Start of a 20 percent window',[[0,0],[.63,16],[1,8]],v=>'From '+v*5+' to '+(v+4)*5+' percent'),
 18:c(0,9,2,'Minimum overlap score',[[0,5],[.29,0],[.70,9],[1,2]],v=>v===0?'Any positive intersection':'At least '+(v/10).toFixed(1)),
 24:c(1,2,1,'Published sampling budget',[[0,1],[.4,2],[.72,2],[1,1]],v=>v===1?'One frame per second':'Two frames per second',740),
 31:c(180,211,211,'Inspect bob position by frame',[[0,180],[1,211]],frame,990,800,746),
 32:c(190,201,195,'Inspect the gate',[[0,190],[.6,201],[1,195]],frame),
 34:c(0,5,2,'Phase for a six-frame stride',[[0,0],[.61,5],[1,2]],v=>'Offset '+v+' source frame'+(v===1?'':'s'),830),
 35:c(0,3,1,'Phase for a four-frame stride',[[0,0],[.63,3],[1,1]],v=>'Offset '+v+' source frame'+(v===1?'':'s'),830),
 36:c(0,99,33,'Wait to first sample as a fraction of the period',[[0,0],[.65,99],[1,33]],v=>v+' percent of a period'),
 37:c(0,30,15,'Sampling rate',[[0,0],[.68,30],[1,15]],v=>(v/2).toFixed(1)+' frames per second',1080),
 44:c(12,24,18,'Inspect every frame of the handoff',[[0,12],[.72,24],[1,18]],frame),
 47:c(12,24,18,'Inspect peak sound level by displayed frame cell',[[0,12],[.65,24],[1,18]],frame),
 50:c(0,1,0,'Position shared by both tests',[[0,0],[.28,0],[.42,1],[.68,1],[.82,0],[1,0]],v=>v?'Same last frame':'Same first frame',750,800,743)
};
const votes={
 15:['Whole clip','Fixed window','Tie'],
 22:['Higher','Lower','Unchanged'],
 39:['Both rules','Start only','Change only','Neither'],
 45:['A only','B only','Both','Neither']
};
const slower={3:2450,4:2250,6:2450,10:2630,13:3410,18:3820,24:2620,31:2180,32:2710,34:2500,35:2420,36:3250,37:3760,44:3140,47:2760,50:6200};
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const state={q:1,target:1,scale:1,demo:null,move:null,hold:false,ready:false,playing:false,origin:0,duration:0,ctrl:null,chart:null,refs:null};
let nav,id,hook,transitions,liveText,amEq,liveLabels,descriptions,lastEq='',renderCache=new Map();
function layout(){
 const sw=shell.clientWidth,sh=shell.clientHeight;
 state.vw=sw;state.vh=sh;state.small=Math.min(sw/1600,sh/900)<.61;
 const room=state.small?Math.max(50,sh-136):sh;
 const scale=Math.min(sw/1600,room/900);
 const density=Math.min(2,Math.max(1,scale*(devicePixelRatio||1)));
 const width=Math.round(1600*density);
 if(canvas.width!==width||canvas.height!==Math.round(900*density)){
   canvas.width=width;canvas.height=Math.round(900*density);
 }
 state.scale=scale;state.left=(sw-1600*scale)/2;state.top=(room-900*scale)/2;
 stage.style.transform='translate('+state.left+'px,'+state.top+'px) scale('+scale+')';
 ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 place();
 if(state.ready)draw();
}
function place(){
 const a=config[state.target],w=state.scale,h=state.top;
 if(a)Object.assign(tools.style,{width:Math.max(55,a.width*w)+'px',left:(state.left+(a.x-a.width/2)*w)+'px',top:(state.small?h+888*w:Math.min(state.vh-91,h+a.y*w-22))+'px'});
 if(votes[state.target]){
   const size=Math.min(state.vw-12,Math.max(356,1050*w));
   Object.assign(ballot.style,{width:size+'px',left:((state.vw-size)/2)+'px',top:(state.small?h+855*w:Math.min(state.vh-91,h+730*w-22))+'px'});
 }
}
function paint(alpha,fn){if(alpha<=.001)return;ctx.save();ctx.globalAlpha*=Math.min(alpha,1);fn();ctx.restore()}
function text(s,x,y,size=36,color=ivory,align='left',weight=400){
 if(!s&&s!==0)return;
 s=String(s);
 ctx.save();ctx.font=weight+' '+size+'px "Fira Sans",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
 ctx.fillText(s,x,y);
 if(ctx.globalAlpha>.82)liveLabels.push(s);
 ctx.restore();
}
function mid(s,x,y,size=36,color=ivory,weight=400){text(s,x,y,size,color,'center',weight)}
function end(s,x,y,size=36,color=ivory,weight=400){text(s,x,y,size,color,'right',weight)}
function rect(x,y,w,h,c=grid){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function border(x,y,w,h,c=grid,r=2){ctx.strokeStyle=c;ctx.lineWidth=r;ctx.strokeRect(x,y,w,h)}
function segment(x,y,u,v,c=grid,r=2,d=[]){ctx.save();ctx.strokeStyle=c;ctx.lineWidth=r;ctx.setLineDash(d);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.restore()}
function path(coords,color=ivory,width=3,dash=[]){
 if(coords.length<2)return;
 ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.lineCap='round';ctx.lineJoin='round';
 coords.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();
}
function arrow(x,y,u,v,c=teal,w=4){
 const angle=Math.atan2(v-y,u-x),a=13+w;segment(x,y,u,v,c,w);
 path([[u-a*Math.cos(angle-.6),v-a*Math.sin(angle-.6)],[u,v],[u-a*Math.cos(angle+.6),v-a*Math.sin(angle+.6)]],c,w)
}
function circle(x,y,r,c=ivory,stroke=null,width=2){
 ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);if(c){ctx.fillStyle=c;ctx.fill()}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
function math(s,x=800,y=350,size=58,opacity=1){
 if(ctx.globalAlpha*opacity<.02)return;
 amEq=true;
 if(lastEq!==s){
  if(!renderCache.has(s))renderCache.set(s,katex.renderToString(s,{displayMode:true,strict:'error',throwOnError:true,trust:false}));
  eq.innerHTML=renderCache.get(s);lastEq=s;
 }
 eq.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+size+'px;opacity:'+ctx.globalAlpha*opacity;
 eq.hidden=false;
}
function framePic(name,k,x,y,w,h,crop){
 const a=recordings[name],img=byId(name),ix=Math.round(k)-a.first;
 if(ix<0||ix>=a.count)throw Error('Missing source frame '+name+':'+k);
 const [u,v,d,z]=crop||[0,0,a.width,a.height];
 ctx.drawImage(img,(ix%a.columns)*a.width+u,Math.floor(ix/a.columns)*a.height+v,d,z,x,y,w,h);
}
function ticks(n,labels,colors=ash){
 const {x,width:w,y}=config[n];
 const span=w/2-13/state.scale;
 const base=state.small?810:Math.min(y+Math.max(41,22/state.scale+20),805);
 labels.forEach((s,i)=>{const {min,max}=config[n],fraction=i/(labels.length-1),rounded=Math.floor(fraction*(max-min))/(max-min);mid(s,x+mix(-span,span,rounded),base,state.small?Math.min(46,Math.max(27,12/state.scale)):27,colors)})
}
function activeValue(n){return active.has(n)?active.get(n):config[n]?.hold}
function draw(){
 if(!state.ready)return;
 if(state.vw!==shell.clientWidth||state.vh!==shell.clientHeight)return layout();
 liveLabels=[];amEq=false;
 ctx.globalAlpha=1;ctx.textBaseline='middle';rect(0,0,1600,900,ground);
 const q=state.q,n=state.target;
 const start=Math.floor(q),part=q-start;
 const b=evidence.beats[n-1];
 const visible=Math.round(q);
 let opacity=1;
 if(part>.000001&&start<evidence.beats.length&&hook(start)!==hook(start+1)){
   opacity=part<.5?1-over(part,.02,.48):over(part,.52,1);
   paint(opacity,()=>hook(visible)(visible,activeValue(visible)));
 }else hook(visible)(q,activeValue(visible));
 if(!amEq)eq.hidden=true;
 if(visible>50){
  const r=evidence.beats[visible-1];
  if(state.refs!==visible){TalkSources.render(sources,r.sources,{columns:2,start:r.first});state.refs=visible}
  credits.style.opacity=opacity;credits.hidden=false;
 }else{credits.hidden=true;state.refs=null}
 const textOut=b.desc+' '+liveLabels.join('. ');
 canvas.setAttribute('aria-label',textOut);
 document.body.dataset.view=String(+q.toFixed(4));
 if(!state.demo&&!state.move){
   const tell=b.desc+' '+(config[n]?config[n].valueText(activeValue(n)):'');
   if(tell!==liveText){reading.textContent=tell;liveText=tell}
 }
}
function seekKnob(n,v,drawNow=false){
 v=Math.round(v);active.set(n,v);
 const cfg=config[n];
 knob.value=v;knob.setAttribute('aria-valuetext',cfg.valueText(v));
 if(drawNow)draw();
}
function setControls(){
 const n=state.target,cfg=config[n],items=votes[n];
 tools.hidden=!cfg;ballot.hidden=!items;ballot.replaceChildren();
 if(cfg){
   knob.min=cfg.min;knob.max=cfg.max;knob.step=1;knob.setAttribute('aria-label',cfg.label);
   seekKnob(n,cfg.hold);
 }
 if(items){
   items.forEach((label,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>{
      const had=b.getAttribute('aria-pressed')==='true';
      Array.from(ballot.children).forEach(x=>x.setAttribute('aria-pressed','false'));
      b.setAttribute('aria-pressed',String(!had));
    });ballot.append(b);
   });
 }
 place();
 dispatchEvent(new Event('guilloche:refresh'));
}
function showDemo(n,now,manual=false){
 const cfg=config[n];
 if(!cfg||(!manual&&reduced.matches))return;
 const dur=slower[n]||2500;
 state.demo={start:now,n,paused:false,end:dur};
 seekKnob(n,cfg.trace[0][1]);
 document.body.dataset.motion='demo';
 schedule();
}
function stopDemo(){
 state.demo=null;
 if(!state.move)document.body.dataset.motion='still';
}
function arrive(now,allow=true){
 state.q=state.target;state.move=null;state.demo=null;
 setControls();
 document.body.dataset.motion='still';
 if(allow)showDemo(state.target,now);
 draw();
}
function schedule(){if(!id)id=requestAnimationFrame(pulse)}
function pulse(now){
 id=0;
 if(state.move){
  const {a,b,start,dur}=state.move;
  const t=clamp((now-start)/dur);
  state.q=mix(a,b,cubic(t));
  if(t>=1)return arrive(now);
  draw();schedule();
 }else if(state.demo&&!state.demo.paused){
   const {n,start,end}=state.demo,points=config[n].trace;
   const t=clamp((now-start)/end);
   let last=points[0];
   for(let k=1;k<points.length;k++){
     const next=points[k];
     if(t<=next[0]){
       const r=(t-last[0])/(next[0]-last[0]);
       const linear=[3,31].includes(n);
       const v=Math.round(mix(last[1],next[1],linear?r:cubic(r)));
       if(v!==activeValue(n))seekKnob(n,v,true);
       break;
     }
     last=next;
   }
   if(t>=1){stopDemo();seekKnob(n,config[n].hold,true);return}
   schedule();
 }
}
function choose(n,explicit=false){
 if(!state.ready)return;
 n=clamp(Math.round(n),1,evidence.beats.length);
 if(n===state.target&&!explicit)return;
 const last=state.target;
 state.target=n;state.demo=null;state.move=null;state.hold=false;
 document.body.dataset.beat=n;
 nav.update(n-1);
 if((tools.contains(document.activeElement)||ballot.contains(document.activeElement))&&last!==n)document.activeElement.blur();
 tools.hidden=true;ballot.hidden=true;ballot.replaceChildren();
 try{history.replaceState(null,'','#'+n)}catch{}
 dispatchEvent(new CustomEvent('talkposition',{detail:n}));
 const seek=explicit||reduced.matches||Math.abs(last-n)>1;
 const now=performance.now();
 if(seek){arrive(now,false);return}
 const dur=(transitions[Math.min(last,n)]||680)*Math.min(1.65,Math.max(.12,Math.abs(state.q-n)));
 if(config[n])active.set(n,config[n].trace[0][1]);
 state.move={a:state.q,b:n,dur,start:now};
 document.body.dataset.motion='move';schedule();
}
function toggle(){
 const d=state.demo,now=performance.now();
 if(d){
  if(d.paused){d.start+=now-d.when;d.paused=false;document.body.dataset.motion='demo';schedule()}
  else{d.paused=true;d.when=now;document.body.dataset.motion='pause'}
 }else if(!state.move){showDemo(state.target,now,true);draw()}
}
function manual(){stopDemo();seekKnob(state.target,+knob.value,true)}
function boot(scene,delays){
 hook=scene;transitions=delays;
 nav=ProjectionControls.mount({count:evidence.beats.length,goTo:i=>choose(i+1),replayAtEnd:true});
 // The native position control is a seek, not a request to replay a transition.
 const seek=document.querySelector('.projection-seek input');
 seek.setAttribute("data-guilloche","off");
 seek.addEventListener('input',()=>{choose(seek.valueAsNumber+1,true)});
 knob.addEventListener('input',manual);
 knob.addEventListener('pointerdown',stopDemo);
 knob.addEventListener('focus',()=>{if(knob.matches(':focus-visible'))stopDemo()});
 window.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('textarea,[contenteditable=true]'))return;
   if(e.key==='Escape'){e.target.blur?.();return}
   if(e.target.tagName==='INPUT'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageDown','PageUp'].includes(e.key))return;
   if(e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;
   if(/^([1-4])$/.test(e.key)&&!ballot.hidden){e.preventDefault();ballot.children[+e.key-1]?.click();return}
   if(e.key===' '||['PageDown','ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();choose(state.target===evidence.beats.length?1:state.target+1)}
   else if(['PageUp','ArrowLeft','ArrowUp','Backspace'].includes(e.key)){e.preventDefault();choose(state.target-1)}
   else if(e.key==='Home'||e.key==='End'){e.preventDefault();choose(e.key==='Home'?1:evidence.beats.length,true)}
   else if(e.key.toLowerCase()==='p'){e.preventDefault();toggle()}
   else if(e.key.toLowerCase()==='r'){e.preventDefault();arrive(performance.now())}
 });
 const hash=()=>{const v=parseInt(location.hash.slice(1),10);choose(Number.isInteger(v)?v:1,true)};
 window.addEventListener('hashchange',hash);window.addEventListener('resize',layout);
 reduced.addEventListener('change',()=>arrive(performance.now(),false));
 Promise.all([...[...document.images].map(x=>x.decode()),document.fonts.load('400 32px "Fira Sans"'),document.fonts.load('600 48px "Fira Sans"')]).then(()=>{
  state.ready=true;layout();hash();document.body.dataset.ready='true';
 });
}
return {...palette,ctx,paint,text,mid,end,rect,border,segment,path,arrow,circle,math,framePic,ticks,activeValue,list,clamp,mix,cubic,over,format,percent,boot,state};
})();
