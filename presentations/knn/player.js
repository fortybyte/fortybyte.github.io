'use strict';
const el = id => document.getElementById(id);
const field=el('field'), ctx=field.getContext('2d'), layers=el('layers'), menu=el('menu');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0, pose={t:0}, job=null, frame=0, paused=false;
let example=examModel.sample();
const studyRows=examModel.study();
let studyK=15;
let keep=1, stored=examModel.memory(keep);
function memoryDescription(step){
  const n=stored.points.length,d=examModel.d;
  const vote=stored.passed+' pass votes, '+stored.failed+' fail votes. Prediction '+stored.prediction+'.';
  return step===6
    ? 'Lazy learning. '+n+' labeled examples with '+d+' features. Zero fitted weights. Storage grows as n times d. '+vote
    : 'One query compares '+n+' records with '+d+' features each, for '+(n*d)+' feature differences. Distances cost O(n d), full sorting O(n log n), voting O(k). '+vote;
}
function changeMemory(value){
  if(job||nav.boardOpen||menu.open||index!==6)return;
  keep=value;
  stored=examModel.memory(keep);
  const description=memoryDescription(index);
  field.setAttribute('aria-label',description);
  range.setAttribute('aria-valuetext',(index+1)+' of '+beats.length+'. '+description);
  el('status').textContent=description;
  paint();
}
function selectStudy(k){
  if(job||nav.boardOpen||menu.open||index<4)return;
  studyK=k;
  const row=studyRows.find(r=>r.k===k);
  const result=index===4
    ? row.passed+' pass votes and '+row.failed+' fail votes. Prediction '+row.prediction+'.'
    : row.errors.length+' errors in '+example.points.length+' leave-one-out predictions.';
  el('status').textContent='k = '+k+'. '+result;
  paint();
}
const nav=ProjectionControls.mount({count:beats.length,replayAtEnd:true,goTo:n=>go(n,document.activeElement?.type==='range'),onBoardChange:open=>{
  paused=open;
  if(open)cancelAnimationFrame(frame);
  else if(job){job.stamp=performance.now();frame=requestAnimationFrame(tick)}
}});
const range=document.querySelector('.projection-seek input');
range.addEventListener('pointerup',()=>range.blur());
function fit(){
  document.documentElement.style.setProperty('--fit',Math.min(innerWidth/1600,innerHeight/900));
}
fit();addEventListener('resize',fit);
let used;
const mathCache=new Map();
function layer(key,kind,x,y,alpha){
  let node=el(key);
  if(!node){node=document.createElement('div');node.id=key;node.className=kind;layers.append(node)}
  used.add(node);node.style.left=x+'px';node.style.top=y+'px';node.style.opacity=alpha;
  return node;
}
function tex(latex,x,y,px,alpha=1){
  if(alpha<.002)return;
  const node=layer('tex'+used.size,'math',x,y,alpha);
  node.style.fontSize=px+'px';
  if(node.dataset.latex!==latex){
    if(!mathCache.has(latex))mathCache.set(latex,katex.renderToString(latex,{displayMode:true,throwOnError:true,trust:false}));
    node.innerHTML=mathCache.get(latex);node.dataset.latex=latex;
  }
}
function choice(id,values,labels,selected,x,y,width,alpha=1){
  if(alpha<.002)return;
  const column=Array.isArray(y);
  const node=layer('choice-'+id,'buttons',x,column?(y[0]+y[y.length-1])/2:y,alpha);
  if(column){
    node.style.flexDirection='column';
    node.style.height=(y[y.length-1]-y[0]+60)+'px';
    node.style.gap=(y[1]-y[0]-60)+'px';
  }
  node.style.width=width+'px';
  node.setAttribute('role','group');
  node.setAttribute('aria-label',id==='memory'?'Include the stored example at (2, 5)?':'How many classmates vote?');
  if(!node.children.length){
    values.forEach((v,i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=labels[i];
      b.onclick=()=>{
        if(id==='memory')changeMemory(v);
        else if(column)selectStudy(v);
        else if(isExamPlot())setExam(examModel.sample(example.q.hours,example.q.quiz,v));
      };
      node.append(b);
    });
  }
  [...node.children].forEach((b,i)=>{
    b.disabled=id==='memory'?Boolean(job||index!==6):column?Boolean(job||index<4||index>5):!isExamPlot();
    if(column){
      const row=studyRows[i];
      const label=pose.t<4.5?row.passed+' pass, '+row.failed+' fail, predict '+row.prediction:
        row.errors.length+' leave-one-out errors out of '+example.points.length;
      b.setAttribute('aria-label',labels[i]+', '+label);
    }
    b.setAttribute('aria-pressed',values[i]===selected);
  });
}
function paint(){
  fit();
  used=new Set();
  ctx.setTransform(1.5,0,0,1.5,0,0);
  ctx.clearRect(0,0,1600,900);
  field.style.touchAction=isExamPlot()?'none':'pan-y';
  field.style.cursor=isExamPlot()?'crosshair':'default';
  ctx.save();
  drawExam(ctx,pose.t,{exam:pose.t>=5.3?stored:example,tex,choice,rows:studyRows,pick:studyK,keep,d:examModel.d});
  ctx.restore();
  for(const child of [...layers.children])if(!used.has(child))child.remove();
}
function tick(now){
  if(!job||paused)return;
  const j=job;
  j.time+=Math.max(0,now-j.stamp);
  j.stamp=now;
  pose={t:j.from.t+(j.to.t-j.from.t)*Math.min(1,j.time/j.duration)};
  if(j.time>=j.duration){pose=j.to;job=null}
  paint();
  if(job)frame=requestAnimationFrame(tick);
}
function tween(to,duration,instant=false){
  cancelAnimationFrame(frame);job=null;
  if(instant||reduced.matches){pose=to;paint();return}
  job={from:pose,to,duration,time:0,stamp:performance.now()};frame=requestAnimationFrame(tick);
}
function go(n,instant=false){
  if(nav.boardOpen||menu.open)return;
  if(index<4)studyK=15;
  if(index<6&&n>=6){keep=1;stored=examModel.memory(keep)}
  index=Math.max(0,Math.min(beats.length-1,n));
  const b=beats[index];
  nav.update(index);
  const description=index>=6?memoryDescription(index):b.description;
  const summary=(index+1)+' of '+beats.length+'. '+description;
  el('status').textContent=summary;
  field.setAttribute('aria-label',description);
  range.setAttribute('aria-valuetext',summary);
  history.replaceState(null,'','#'+(index+1));
  example=examModel.sample();
  const furthest=Math.max(b.t,pose.t);
  const duration=furthest>6?3550:furthest>4?2450:1150;
  tween({t:b.t},duration,instant||Math.abs(b.t-pose.t)>1||b.t===pose.t);
}
function replay(){
  if(index===0||index===3){go(index,true);return}
  pose={t:index-1};paint();go(index);
}
function list(){
  if(menu.open){menu.close();return}
  [...el('chapters').children].forEach((b,i)=>b.setAttribute('aria-current',index===i));
  menu.showModal();
  el('chapters').querySelector('[aria-current=true]').focus();
}
TalkSources.render(el('bibliography'),TalkSources.collect(beats),{columns:1});
beats.forEach((s,i)=>{
  const b=document.createElement('button'),n=i;
  b.innerHTML='<span>'+String(n+1).padStart(2,'0')+'</span>'+s.name;
  b.onclick=()=>{menu.close();go(n,true);el('contents').blur()};
  el('chapters').append(b);
});
el('contents').onclick=list;el('close').onclick=()=>menu.close();
function keys(e){
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||nav.boardOpen)return;
  const k=e.key.toLowerCase();
  if(menu.open){if(k==='c')menu.close();return}
  if(e.shiftKey&&/^arrow/.test(k)&&isExamPlot()){
    const {q,k:count}=liveExam();
    const step=(k==='arrowright'||k==='arrowup')?1:-1;
    const horizontal=k==='arrowright'||k==='arrowleft';
    setExam(examModel.sample(q.hours+(horizontal?step/10:0),q.quiz+(horizontal?0:step/10),count));
    e.preventDefault();return;
  }
  if((k===' '||k==='enter')&&e.target.closest?.('button,a'))return;
  switch(k){
    case 'arrowright':case 'arrowdown':case 'pagedown':case ' ':if(index+1<beats.length)go(index+1);break;
    case 'arrowleft':case 'arrowup':case 'pageup':go(index-1);break;
    case 'home':go(0,true);break;
    case 'end':go(beats.length-1,true);break;
    case 'r':replay();break;
    case 'c':list();break;
    case 'f':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.();break;
    default:return;
  }
  e.preventDefault();
}
addEventListener('keydown',keys);

function isExamPlot(){
  return !menu.open&&!nav.boardOpen&&index===3&&pose.t===3&&!job;
}
function liveExam(){return example}
function setExam(f){
  example=f;
  const msg=f.q.hours+' hours studied. Practice quiz '+f.q.quiz+' out of 10. '+f.k+' neighbors. Pass votes '+f.passed+', fail votes '+f.failed+'. Prediction '+f.prediction+'. Actual exam result unknown.';
  field.setAttribute('aria-label',msg);
  el('status').textContent=msg;
  paint();
}
function moveExam(e,initial=false){
  if(!isExamPlot())return false;
  const box=field.getBoundingClientRect();
  const x=(e.clientX-box.x)*1600/box.width,y=(e.clientY-box.y)*900/box.height;
  if(initial&&(x<137||x>783||y<125||y>771))return false;
  setExam(examModel.fromStage(x,y,example.k));
  return true;
}
let start=null,examPointer=null;
field.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  if(moveExam(e,true)){
    start=null;examPointer=e.pointerId;field.setPointerCapture(e.pointerId);return;
  }
  start=[e.clientX,e.clientY];
};
field.onpointermove=e=>{
  if(examPointer===e.pointerId)moveExam(e);

};
field.onpointerup=e=>{
  if(examPointer===e.pointerId){examPointer=null;moveExam(e);return}
  if(!start)return;
  const delta=e.clientX-start[0];if(Math.abs(delta)>55&&Math.abs(delta)>2*Math.abs(e.clientY-start[1]))go(index-Math.sign(delta));
  start=null;
};
field.onpointercancel=field.onlostpointercapture=()=>{start=null;examPointer=null};
const lectureReady=Promise.all([document.fonts.load('400 40px "Fira Sans"'),document.fonts.load('600 40px "Fira Sans"')]).then(()=>go((parseInt(location.hash.slice(1),10)||1)-1,true));
