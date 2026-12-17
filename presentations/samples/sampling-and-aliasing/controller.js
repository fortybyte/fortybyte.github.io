(function(){
'use strict';
const M=window.AliasingModel,T=window.AliasingTalk,D=window.AliasingScenes;
const $=id=>document.getElementById(id);
const stage=$('stage'),cv=$('stagePicture'),cx=cv.getContext('2d'),typeset=$('typeset'),settings=$('settings'),credits=$('credits'),live=$('messages');
const beats=T.beats,n=beats.length,entries=TalkSources.collect(beats);
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const setting=M.initial(),init=M.initial(),metadata=new Map();
const posOfHash=()=>D.clamp(parseInt(location.hash.slice(1),10)||1,1,n);
const nav=ProjectionControls.mount({count:n,goTo:i=>go(i+1,document.activeElement===document.querySelector('.projection-seek input')?'seek':'step'),replayAtEnd:true});
const progress=document.querySelector('.projection-seek input');
let beat=posOfHash(),position=beat,request=0,pixelRatio=1,widget=0,paused=false,front=0,target=0,started=0,travel=0;
let screenshotState=null,run=null,runRequest=0,runLast=null,running=false;
const play=$('play'),transport=$('transport');
function replayStatus(){
  if(!run)return;
  const pos=M.replay(run.rig,run.time);
  const description='Slow motion. Time '+pos.t.toFixed(3)+' s. Frame '+pos.n+' at '+pos.stamp.toFixed(3)+' s. The camera holds the last exposure.';
  cv.setAttribute('aria-label',description);
  if(!running)live.textContent=description;
  const resume=$('resume');
  resume.textContent=running?'Pause':pos.t>=1?'Replay':reduce.matches?'Next photo':'Play';
  $('backFrame').disabled=pos.t<=0;$('nextFrame').disabled=pos.t>=1;
}
function stopRun(){
  if(runRequest)cancelAnimationFrame(runRequest);
  runRequest=0;running=false;runLast=null;
}
function leaveRun(repaint=true){
  if(!run)return;stopRun();run=null;transport.hidden=true;
  if(repaint){paint(beat);updateReadout();play.focus();}
}
function runTick(now){
  if(!running||!run)return;
  const dt=runLast===null?0:Math.min(110,Math.max(0,now-runLast));
  runLast=now;run.time=Math.min(1,run.time+dt/10000);
  if(run.time>=1)stopRun();
  paint(beat);if(running)runRequest=requestAnimationFrame(runTick);
}
function stepInside(delta){
  if(!run)return;stopRun();
  const slots=2*run.rig.F,x=run.time*slots;
  run.time=D.clamp((delta>0?Math.floor(x+1e-8)+delta:Math.ceil(x-1e-8)+delta)/slots);paint(beat);
}
function toggleRun(){
  const rig=M.rig(beat,setting);if(!rig)return;halt();
  if(run&&running){stopRun();paint(beat);return;}
  const fresh=!run;
  if(fresh)run={rig,time:0};
  else if(run.time>=1)run.time=0;
  else if(reduce.matches){run.time=Math.min(1,(Math.floor(run.time*rig.F+1e-8)+1)/rig.F);paint(beat);return;}
  running=!reduce.matches;paint(beat);if(fresh)$('resume').focus();
  if(running)runRequest=requestAnimationFrame(runTick);
}
play.onclick=toggleRun;
$('resume').onclick=toggleRun;
$('backFrame').onclick=()=>stepInside(-1);
$('nextFrame').onclick=()=>stepInside(1);
$('exitReplay').onclick=()=>leaveRun(true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){stopRun();paint(beat);}});

TalkSources.render($('bibliography'),entries,{columns:2});
function viewText(i){
  const camera=setting.camera,sym=setting.symRate;
  const descriptions={
    1:'A close view of a machined wheel. The gold stripe with a forked tip points up.',
    2:'At six frames per second the gold mark visits twelve, ten, eight and six on a clock face.',
    3:'A sixth of a second separates two frames: twelve and ten. Clockwise counts as positive.',
    4:'From twelve to ten, a sixty-degree counterclockwise step.',
    5:'A clockwise step of three hundred degrees lands at exactly the same location.',
    6:'Six frames per second. The two rates are minus one and plus five turns per second.',
    7:'Two rows of seven frames agree in every column, from zero to one second.',
    8:'Same seven photos at minus one and '+(-1+6*setting.laps)+' turns per second.',
    9:'Matching rates include minus seven, minus one, five, eleven and seventeen turns per second.',
    10:'The difference is k n full turns at every frame n.',
    11:'Between the recorded frames at zero and one sixth of a second there is room for one more picture.',
    12:'The two marks are '+M.arcGap(-setting.fraction/6,5*setting.fraction/6).toFixed(0)+' degrees apart at '+setting.fraction+' of the interval.',
    13:'The new simulated photograph shows the gold stripe at five o’clock.',
    14:'The simulated new frame matches the plus-five prediction, opposite the minus-one prediction.',
    15:'At twelve frames per second, plus five and plus seventeen still produce identical pictures.',
    16:'Only plus five is inside the allowed interval, minus five to plus five.',
    17:'The same wheel photographed five times per second. Every stripe points straight up.',
    18:'At ten frames per second the dashed spoke marks the previous frame at the top. The gold spoke is at the bottom in the new frame. Which directions fit these frames?',
    19:'Both directions fit. Two equally short semicircles have opposite directions.',
    20:'To guarantee the direction under the known bound, take more than twice M frames per second.',
    21:'The motor speed is '+M.sign(setting.motor)+' turns per second. At '+camera+' frames per second, the shortest matching rate is '+M.names(M.periodic(setting.motor,camera).alias)+' turns per second. The graph shows the shortest match for each motor speed. At a half-repeat both signs fit.',
    22:'At twelve frames per second a gold stripe travels from twelve to five o’clock.',
    23:'The same photographs with the unique paint removed. All four spokes now look alike. Which way does it appear to turn?',
    24:'A short match turns back thirty degrees. The motor moved forward one hundred fifty degrees.',
    25:'Four repeats per turn give twenty repeats per second, matching minus four at twelve frames per second.',
    26:'Minus four repeats per second divided by four repeats per turn is minus one turn per second.',
    27:'For q repeats per turn, take more than twice q times the maximum rotation rate.',
    28:'Four identical spokes at '+sym+' frames per second: '+M.names(M.periodic(5,sym,4).alias)+' turns per second by shortest-step matching.',
    29:(setting.marked?'One painted spoke.':'Four alike.')+' Shortest match at twelve frames per second: '+M.names(M.periodic(5,12,setting.marked?1:4).alias)+' turns per second.',
    30:'Identical stripes repeat every forty centimeters. A fixed ruler runs left to right.',
    31:'The upper stripes are at minus forty, zero and forty centimeters. A sixth of a second later stripes are at minus ten and thirty.',
    32:'Assume the belt moves at a constant speed and direction. The magnitude of the belt velocity is at most two hundred centimeters per second. Compare both frames at the fixed zero marks. Which speeds fit both frames and the limit?',
    33:'A gap admits at most thirty-three and one-third centimeters of travel. The matching steps are minus ten plus forty times an integer. Only zero and one fit as that integer. The solid arrow goes left ten centimeters. The dashed arrow goes right thirty centimeters.',
    34:'The signed velocities are minus sixty and plus one hundred eighty centimeters per second.',
    35:'Assume the belt moves at a constant speed and direction. Choose the lowest of six, nine, ten and twelve frames per second that separates the two possible velocities.',
    36:'At one over '+setting.pairRate+' seconds the two stripe displacements are '+M.sign(-60/setting.pairRate)+' and '+M.sign(180/setting.pairRate)+' centimeters with a forty centimeter repeat. '+(setting.pairRate===6?'Their stripe positions coincide.':setting.pairRate===9?'The positions differ; nine is the lowest offered rate that separates the pair.':'The positions differ. Check whether a lower offered rate could work.'),
    37:'Choose the lowest listed rate that distinguishes every constant speed from minus two hundred to plus two hundred centimeters per second, using only two successive frames at the new rate.',
    38:setting.boundRate===12?'At twelve frames per second, the extreme speeds leave different patterns.':'At '+setting.boundRate+' frames per second, opposite steps of twenty centimeters make coincident stripe patterns.',
    39:'More than ten frames per second is required. Twelve gives a largest possible step of sixteen and two thirds centimeters.',
    40:'The first frame has stripes at minus forty, zero and plus forty centimeters. One twelfth of a second later the stripes are at minus twenty-five, plus fifteen and plus fifty-five centimeters. Assume the belt moves at a constant speed and direction. The speed limit is two hundred centimeters per second. What signed speed fits these two frames and the bound?',
    41:'The three photographs at zero, a twelfth and a sixth of a second. The missing one is at five o’clock.',
    42:'References and credits.'
  };
  return descriptions[i];
}



function settingsFor(pos){
  const active=Math.round(pos),def=M.widgets[active],alpha=def?D.at(pos,active):0;
  if(!def||alpha<.001){settings.hidden=true;widget=0;return;}
  if(widget!==active){
    widget=active;settings.replaceChildren();settings.dataset.lab=String(active===21);
    const title=document.createElement('div');title.id='settingTitle';title.textContent=def.title;
    const group=document.createElement('div');group.setAttribute('role','group');group.setAttribute('aria-labelledby','settingTitle');
    def.data.forEach((v,j)=>{
      const button=document.createElement('button');button.type='button';button.textContent=def.labels?def.labels[j]:String(v);
      button.setAttribute('aria-keyshortcuts',String(j+1));button.dataset.value=String(v);
      button.addEventListener('click',()=>choose(active,j));group.append(button);
    });
    if(active===21){
      const panel=document.createElement('div'),head=document.createElement('div'),label=document.createElement('label'),value=document.createElement('output'),input=document.createElement('input'),camera=document.createElement('div');
      panel.id='motorPanel';head.id='motorTitle';label.htmlFor='motorRange';label.textContent='Motor speed';value.id='motorReadout';value.setAttribute('aria-hidden','true');head.append(label,value);
      input.type='range';input.id='motorRange';input.min=M.motorRange.min;input.max=M.motorRange.max;input.step=M.motorRange.step;
      input.addEventListener('input',()=>chooseMotor(input.valueAsNumber));panel.append(head,input);
      camera.id='cameraPanel';camera.append(title,group);settings.append(panel,camera);
    }else settings.append(title,group);
  }
  if(active===21){const range=$('motorRange'),reading=M.sign(setting.motor)+' turn'+(Math.abs(setting.motor)===1?'':'s')+'/s';range.value=setting.motor;range.setAttribute('aria-valuetext',reading);$('motorReadout').textContent=reading;}
  for(const b of settings.querySelectorAll('button'))b.setAttribute('aria-pressed',String(setting[def.key]===Number(b.dataset.value)));
  settings.hidden=false;settings.style.opacity=String(alpha);settings.inert=active!==beat;
}
function paint(p){
  position=p;
  cx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
  const scene=D.draw(cx,p,setting,run?M.replay(run.rig,run.time):null);screenshotState=scene;
  const used=new Set();
  for(const {id,tex,x,y,alpha,sz} of scene.math){
    let holder=metadata.get(id);
    if(!holder){holder=document.createElement('div');holder.setAttribute('data-tex',tex);katex.render(tex,holder,{displayMode:true,throwOnError:true,output:'htmlAndMathml',trust:false});metadata.set(id,holder);typeset.append(holder);}
    holder.hidden=false;holder.style.opacity=String(alpha);holder.style.left=x+'px';holder.style.top=y+'px';holder.style.fontSize=sz+'px';used.add(id);
  }
  for(const [id,node] of metadata)if(!used.has(id))node.hidden=true;
  if(run){settings.hidden=true;widget=0;transport.hidden=false;play.hidden=true;replayStatus();}
  else{settingsFor(p);transport.hidden=true;play.hidden=!M.rig(beat,setting)||Math.abs(p-beat)>.4;play.style.opacity=String(D.at(p,beat));}
  credits.hidden=p<41.56;credits.inert=beat!==42;credits.style.opacity=String(D.at(p,42));
  stage.dataset.position=p.toFixed(5);stage.dataset.settled=String(Math.abs(p-beat)<1e-8);
}
function updateReadout(){
  cv.setAttribute('aria-label',viewText(beat));live.textContent='Frame '+beat+' of '+n+'. '+viewText(beat);
}
function resize(){
  const zoom=Math.min(innerWidth/1600,innerHeight/900);
  stage.style.setProperty('--zoom',String(zoom));
  const ratio=Math.min(2.5,Math.max(1,Math.ceil(zoom*(window.devicePixelRatio||1)*4)/4));
  if(ratio!==pixelRatio){pixelRatio=ratio;cv.width=1600*ratio;cv.height=900*ratio;}
  paint(position);
}
function halt(){if(request)cancelAnimationFrame(request);request=0;paused=false;}
function tick(now){
  if(!started)started=now;
  let progress=D.clamp((now-started)/travel);
  if(progress>=1){request=0;paint(target);return;}
  paint(front+(target-front)*progress);request=requestAnimationFrame(tick);
}
function start(){
  front=position;target=beat;started=0;const n=Math.floor(Math.min(target,front));travel=(n===1?2020:n===11?1650:[6,10,14,16,21,29,34,35,39,40].includes(n)?1320:n<6||n===23?1140:860)*Math.abs(target-front);
  if(travel<8){paint(target);return;}request=requestAnimationFrame(tick);
}
function choose(i,index){
  const def=M.widgets[i];if(beat!==i||!def||index<0||index>=def.data.length)return;
  leaveRun(false);halt();setting[def.key]=def.data[index];paint(i);updateReadout();
}
function chooseMotor(v){
  if(beat!==21||!Number.isFinite(v))return;
  leaveRun(false);halt();setting.motor=M.chooseMotor(v);paint(21);updateReadout();
}
function go(i,mode='step'){
  const next=D.clamp(i,1,n),old=beat;
  leaveRun(false);halt();beat=next;
  if(next===1)Object.assign(setting,init);
  if(old===35&&next===36)setting.pairRate=setting.beltChoice??9;
  if(old===37&&next===38)setting.boundRate=setting.allChoice??10;
  if(next===38&&Math.abs(next-old)>1)setting.boundRate=init.boundRate;
  if(next===36&&Math.abs(next-old)>1)setting.pairRate=init.pairRate;
  if(next===12&&old===13)setting.fraction=.5;
  nav.update(next-1);stage.dataset.beat=String(next);stage.dataset.settled='false';
  if(location.hash!=='#'+next){
    try{history.replaceState(null,'','#'+next);}catch{}
  }
  updateReadout();
  if(mode==='seek'||reduce.matches||Math.abs(position-next)>1.01||next===old){paint(beat);return;}
  start();
}
function onKey(event){
  if(event.ctrlKey||event.altKey||event.metaKey)return;
  const k=event.key.toLowerCase(),tag=event.target&&event.target.tagName;
  if(k==='escape'){if(run)leaveRun(true);else if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();return;}
  if(tag==='INPUT'&&['arrowleft','arrowright','arrowup','arrowdown','home','end','pageup','pagedown',' ','enter'].includes(k))return;
  if((tag==='BUTTON'||tag==='A')&&(k===' '||k==='enter'))return;
  if(k==='t'&&M.rig(beat,setting)){event.preventDefault();toggleRun();return;}
  if(run&&['[',']'].includes(k)){event.preventDefault();stepInside(k==='['?-1:1);return;}
  if(k==='p'){event.preventDefault();if(run){toggleRun();return;}if(request){halt();paused=true;}else if(paused){paused=false;start();}return;}
  if(k==='r'){event.preventDefault();leaveRun(false);const def=M.widgets[beat];if(def)setting[def.key]=init[def.key];if(beat===21)setting.motor=init.motor;halt();updateReadout();if(reduce.matches||beat===1)paint(beat);else{paint(beat-1);start();}return;}
  if(/^[1-7]$/.test(k)&&M.widgets[beat]){event.preventDefault();choose(beat,Number(k)-1);return;}
  if(k==='home'||k==='end'){event.preventDefault();go(k==='home'?1:n,'seek');return;}
  if(k==='arrowright'||k==='pagedown'||k===' '||k==='enter'){event.preventDefault();go(beat===n?1:beat+1);return;}
  if(k==='arrowleft'||k==='pageup'||k==='backspace'){event.preventDefault();go(beat-1);}
}
let swipe=null;
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')swipe=[e.clientX,e.clientY];});
cv.addEventListener('pointerup',e=>{if(!swipe)return;const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;if(Math.abs(dx)>38&&Math.abs(dx)>2*Math.abs(dy))go(beat+(dx>0?-1:1));});
cv.addEventListener('pointercancel',()=>{swipe=null;});
document.addEventListener('keydown',onKey);window.addEventListener('hashchange',()=>go(posOfHash(),'seek'));
window.addEventListener('resize',resize);reduce.addEventListener('change',e=>{if(e.matches)go(beat,'seek');});
go(beat,'seek');resize();
Promise.all([document.fonts.load('400 40px "Fira Sans"'),document.fonts.load('600 72px "Fira Sans"'),document.fonts.ready]).then(()=>{paint(position);stage.dataset.fonts='ready';});
})();
