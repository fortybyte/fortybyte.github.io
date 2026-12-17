(() => {
'use strict';
const one=q=>document.querySelector(q),stage=one('#stage'),refs=one('#refs'),actions=one('#actions'),reading=one('#reading');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const first={1:[1,4],2:[5,2,3],4:[15],7:[6],9:[7],22:[8,9,10],34:[11],52:[12,13,14],53:[17,18,19]};
const slides=Array.from({length:53},(_,i)=>({sources:[0,16,...(first[i+1]||[])].map(j=>BOOKS[j])}));
const all=TalkSources.collect(slides);
for(let i=0;i<all.length;i+=5)slides.push({sources:all.slice(i,i+5)});
const total=slides.length;
const days=[
 'U.S. DOT FHWA (2016), NGSIM. Adapted I-80 tracks, crossings and replots: CC BY-SA 3.0. See the measurement record for transformations and attribution.',
 'Front positions come from video transcriptions. Vehicle shapes, stripes and pavement are illustrations. The lettering and colors do not identify actual cars.',
 'The I-24 studies use other data and methods. The I-80 grouping and reconstruction here are simplified classroom calculations.',
 'The lane counts are direct measurements of changing membership. They illustrate shared exchange without running a neural model.'
];
const defaults=()=>({track:350,deadline:277,cross:335,slope:-9,threshold:15,grid:2,phase:0,visible:23,diagnose:-13.09,entry:163,count:350,side:422,region:2,lo:1100,hi:1300});
const controls={
 3:[['track',150,350,1,'Elapsed time from 17:02']],
 10:[['deadline',258,277,1,'Last available position time']],
 14:[['cross',163,335,1,'Time of the crossing sweep']],
 18:[['slope',-20,-4,.1,'Trial slope']],
 26:[['threshold',12,20,1,'Speed threshold']],
 29:[['grid',0,3,1,'Grid spacing'],['phase',0,3,1,'Grid offset']],
 36:[['visible',1,23,1,'Absolute misses included, latest first']],
 39:[['diagnose',-20,-9,.01,'Slope at the original anchor']],
 41:[['entry',160,165,1,'Time at entry gate']],
 42:[['count',150,350,1,'Count interval from 17:02']],
 48:[['side',418,425,1,'Record time from 17:07']],
 51:[['lo',1096,1104,4,'Entry gate'],['hi',1296,1304,4,'Exit gate']]
};
const choices={13:['Upstream','Same place','Downstream'],34:['Carried slope','Tie','Fixed place'],45:['Yes','No'],50:['Lane 2','Lane 3','Both lanes']};
const tours={
 3:[['track',5900,[150,350]]],
 10:[['deadline',4780,[258,276,276,277]]],
 14:[['cross',6700,[163,335]]],
 18:[['slope',6500,[-9,-20,-4,-9]]],
 26:[['threshold',6600,[15,12,20,15]]],
 29:[['grid',4700,[2,0,3,2]],['phase',3500,[0,3,0]]],
 36:[['visible',4960,[1,23]]],
 39:[['diagnose',6100,[-13.09,-20,-9,-13.09]]],
 41:[['entry',3860,[160,162,162,163,163,165,163]]],
 42:[['count',8600,[150,350]]],
 48:[['side',5100,[421,418,421,421,422,422,425,422]]],
 51:[['lo',3700,[1100,1096,1104,1100]],['hi',3700,[1300,1296,1304,1300]]]
};
function val(key,v,s){
 if(key==='grid')return [1,2,4,8][v]+' ft';
 if(key==='phase')return [1,2,4,8][s.grid]*v/4+' ft';
 if(key==='lo'||key==='hi')return v+' ft';
 if(key==='visible')return v+' of 23';
 if(['diagnose','slope','threshold'].includes(key))return v+' ft/s';
 return (v/10).toFixed(1)+' s';
}
const clip=(x,a,b)=>Math.max(a,Math.min(x,b)),step=(x,a)=>+(Math.round(x/a)*a).toFixed(4);
const memory=Array.from({length:total+1},defaults);
let current=1,playhead=1,clock=0,request=0,fly=null,tour=null,paused=false,layoutKey=0,refKey=0;
const nav=ProjectionControls.mount({count:total,goTo:i=>{
 const reset=i===0&&current===total;if(reset)clear();
 choose(i+1,{jump:Math.abs(i+1-current)!==1||seeking});
},replayAtEnd:true});
const scrub=one('.projection-seek input');
scrub.dataset.guilloche='off';
let seeking=false;
scrub.addEventListener('input',()=>{seeking=true;queueMicrotask(()=>{seeking=false})},true);
function size(){
 const w=innerWidth,h=innerHeight,s=Math.min(w/1600,h/900,Math.max(.1,(h-71)/755));
 const top=Math.max(0,Math.min((h-900*s)/2,h-71-755*s));
 stage.style.setProperty('--scale',s);stage.style.top=(top+450*s)+'px';
 const y=h>w?Math.min(h-82,top+913*s+12):Math.min(h-67,Math.max(top+748*s,top+805*s-24));
 const wide=y+50>h-62?w-224:w-24;
 const width=Math.max(160,Math.min(965,wide,Math.max(329,s*1120)));
 actions.style.width=width+'px';actions.style.top=y+'px';actions.style.left=(w-width)/2+'px';
}
function setControls(){
 const specs=controls[current],menu=choices[current],now=memory[current];
 if(layoutKey!==current){
  layoutKey=current;actions.replaceChildren();actions.hidden=!menu&&!specs;
  if(menu){
   actions.role='group';actions.setAttribute('aria-label',current===50?'Count region':'Prediction');
   for(const [i,choice]of menu.entries()){
    const button=document.createElement('button');button.type='button';button.textContent=choice;
    button.addEventListener('click',()=>{
     take();now[current===50?'region':'pick']=i;frame();
    });
    actions.append(button);
   }
  }else if(specs){
   actions.role='group';actions.setAttribute('aria-label','Measurement controls');
   for(const [name,min,max,interval,caption]of specs){
    const input=document.createElement('input');
    Object.assign(input,{type:'range',min,max,step:interval,value:now[name],name});
    input.setAttribute('aria-label',caption);
    input.addEventListener('pointerdown',()=>{take();frame()});
    input.addEventListener('keydown',e=>{
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','End','Home'].includes(e.key)){
       take();e.stopPropagation();
      }
    });
    input.addEventListener('input',()=>{const x=input.valueAsNumber;take();now[name]=x;frame()});
    actions.append(input);
   }
  }
  size();
 }
 if(specs)for(const input of actions.children){
   const k=input.name,v=now[k];
   if(input.valueAsNumber!==v)input.value=v;
   input.setAttribute('aria-valuetext',val(k,v,now));
 }
 if(menu)for(const [i,b]of Array.from(actions.children).entries())b.setAttribute('aria-pressed',now[current===50?'region':'pick']===i?'true':'false');
}
function showReferences(n,alpha){
 if(n<54||alpha<=.002){refs.hidden=true;return;}
 if(refKey!==n){
  TalkSources.render(one('#bibliography'),slides[n-1].sources,{columns:2,start:5*(n-54)+1});
  one('#credit').textContent=days[n-54];refKey=n;
 }
 refs.hidden=false;refs.style.opacity=alpha;
}
function frame(){
 const lo=Math.floor(playhead),hi=Math.ceil(playhead),p=playhead-lo;
 const a=Chart.compose(lo,memory[lo],!!fly&&current<lo&&[14,35,38,46,48].includes(lo));
 const b=hi!==lo?Chart.compose(hi,memory[hi],[14,35,38,46,48].includes(hi)):undefined;
 if(lo===11&&hi===12){
  const part=clip((p-.16)/.68,0,1),mid=Chart.compose(0,{rewind:258-Math.round(part*95)});
  if(p<.16)Plate.view(a,mid,p/.16);
  else if(p>.84)Plate.view(mid,b,(p-.84)/.16);
  else Plate.view(mid);
 }else Plate.view(a,b,p);
 const main=p>.5?hi:lo,weight=clip((Math.abs(.5-p)-.075)/.425,0,1);
 showReferences(main,weight);
 setControls();
 const buttons=main===current&&weight>.02;
 actions.inert=!buttons;
 actions.style.opacity=buttons?weight:0;
 if(!fly&&(!tour||paused)){
  const rd=main<54?[a.description,...a.words,...a.math.map(x=>x.v)].join('. '):'References and credits, '+(main-53)+' of 4.';
  if(reading.textContent!==rd)reading.textContent=rd;
 }
}
function take(){cancelAnimationFrame(request);tour=fly=null;paused=false;playhead=current;notify()}
function launch(){
 if(!paused&&(fly||tour)){
  cancelAnimationFrame(request);clock=performance.now();request=requestAnimationFrame(tick);
 }
}
function tick(now){
 const elapsed=Math.max(0,now-clock);clock=now;
 if(paused)return;
 if(fly){
  fly.elapsed+=elapsed;
  const t=clip(fly.elapsed/fly.ms,0,1);
  playhead=fly.a+(current-fly.a)*t;
  if(t>=1){playhead=current;fly=null;}
 }else if(tour){
  tour.time+=elapsed;
  const [k,ms,keys]=tours[current][tour.phase];
  const phase=clip((tour.time-720)/ms,0,1)*(keys.length-1),i=Math.min(keys.length-2,Math.floor(phase));
  const f=phase-i,unit=controls[current].find(q=>q[0]===k)[3];
  const local=['slope','threshold','diagnose','grid','phase','lo','hi'].includes(k)?f*f*(3-2*f):f;
  memory[current][k]=step(keys[i]+local*(keys[i+1]-keys[i]),unit);
  if(tour.time>=ms+720){
   if(++tour.phase===tours[current].length)tour=null;else tour.time=0;
  }
 }
 frame();if(fly||tour)request=requestAnimationFrame(tick);else notify();
}
function toggle(){
 if(!fly&&!tour)return;
 paused=!paused;if(paused){cancelAnimationFrame(request);frame()}else launch();notify();
}
function clear(){for(const s of memory){Object.assign(s,defaults());delete s.pick}}
const id=()=>clip(Number(location.hash.slice(1).match(/^[0-9]+/u)?.[0])||1,1,total);
const notify=()=>dispatchEvent(new CustomEvent('road-change'));
function choose(n,style={}){
 n=clip(n,1,total);
 const prior=current;
 if(n===prior&&!style.jump&&!style.replay)return;
 cancelAnimationFrame(request);
 current=n;nav.update(current-1);if(current!==prior)reading.textContent="";
 if(location.hash!=='#'+n)history.replaceState(null,'','#'+n);
 paused=false;tour=fly=null;
 const move=!style.jump&&!reduce.matches;
 if(move&&(n>prior||style.replay)&&tours[n]){
  tour={time:0,phase:0};
  for(const [key,ms,values]of tours[n])memory[n][key]=values[0];
 }
 if(move){
   if(style.replay&&!tour)playhead=n===1?2:n-1;
   if(playhead!==n){
    const long=Math.min(playhead,n)<2;
    const pair=Math.max(prior,n);
    const ms=long?1620:pair===12?3100:[4,5,14,15,16,22,23,37,38,39].includes(pair)?1070:625;
    fly={elapsed:0,a:playhead,ms:Math.max(165,ms*Math.min(1.32,Math.abs(n-playhead)))};
   }
 }else{
  playhead=n;
  if(style.replay)Object.assign(memory[n],defaults());
 }
 frame();notify();launch();
}
function key(e){
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(e.target?.closest?.('a,button,input')&&[' ','enter'].includes(k))return;
 if(['arrowright','arrowdown','pagedown',' ','enter'].includes(k)){if(current===total)clear();choose(current<total?current+1:1)}
 else if(['arrowleft','arrowup','pageup','backspace'].includes(k))choose(current-1);
 else if(k==='home')choose(1,{jump:true});
 else if(k==='end')choose(total,{jump:true});
 else if(k==='p')toggle();
 else if(k==='r'&&e.shiftKey){clear();choose(1,{jump:true})}
 else if(k==='r')choose(current,{replay:true});
 else if(k==='0'){
   take();Object.assign(memory[current],defaults());delete memory[current].pick;frame();notify();
 }else return;
 e.preventDefault();
}
window.RoadShow={get number(){return current},get moving(){return !!(fly||tour)},get paused(){return paused},get selection(){return memory[current].pick},get slides(){return slides},choose,toggle,key};
addEventListener('resize',()=>{size();frame()});
addEventListener('keydown',key);
addEventListener('hashchange',()=>choose(id(),{jump:true}));
reduce.addEventListener('change',()=>choose(current,{jump:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(fly||tour)&&!paused)toggle()});
size();choose(id(),{jump:true});
Promise.all([400,600].map(w=>document.fonts.load(w+' 36px "Fira Sans"'))).then(()=>frame());
})();
