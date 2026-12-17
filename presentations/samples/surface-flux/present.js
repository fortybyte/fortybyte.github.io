(function(){
'use strict';
const {beats,chapters}=Lecture,{clamp}=Flux,{morph,ramp,values,fmt,set,get}=Score;
const $=id=>document.getElementById(id);
const stage=$('stage'),world=$('world'),text=$('text'),controls=$('controls'),credits=$('credits');
const ctx=world.getContext('2d',{alpha:false}),draw=paintScene(ctx),last=beats.length-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const params=new URLSearchParams(location.search);
let at=0,shown=-1,view={...beats[0].scene},anchor,move=null,clock=.79,raf=0,previous=0;
let paused=params.get('still')==='1',vote=null,slider=null;
const referenceList=TalkSources.collect(beats);
TalkSources.render($('bibliography'),referenceList,{columns:1});
const navigation=ProjectionControls.mount({count:beats.length,replayAtEnd:true,
  goTo:i=>go(i,document.activeElement?.closest('.projection-seek')!==null)});
function fit(){
  const scale=Math.min(innerWidth/1600,innerHeight/900);
  stage.style.transform='translate(-50%,-50%) scale('+scale+')';
  const res=clamp(scale*(devicePixelRatio||1),1,2);
  world.width=Math.round(1600*res); world.height=Math.round(900*res);
  ctx.setTransform(world.width/1600,0,0,world.height/900,0,0);
  paint();
}
function fade(f){
  for(const el of [text,controls,credits])el.style.opacity=String(clamp(f,0,1));
  controls.inert=credits.inert=shown!==at||f<.08;
}
function button(name,fn){
  const el=document.createElement('button');el.textContent=name;el.type='button';
  el.onclick=()=>{if(shown===at){finish();fn(el)}};return el
}
function controlsFor(beat){
  controls.replaceChildren();controls.hidden=!beat.controls.length;slider=null;vote=null;
  for(const spec of beat.controls){
    if(spec==='flip'){
      const b=button('Flip normal',()=>{view.sign*=-1;sync();paint()});b.id='flip';controls.append(b);continue
    }
    if(spec==='vote'){
      for(const word of ['Vertical shadow','Oriented area','Divergence on the open roof']){
        const b=button(word,el=>{
          vote=word;
          for(const option of controls.querySelectorAll('button'))option.setAttribute('aria-pressed',String(option===el));
          $('announcement').textContent='Prediction: '+word;
        });
        b.setAttribute('aria-pressed','false');controls.append(b)
      }
      continue
    }
    const [key,title,min,max,step,suffix]=spec;
    const label=document.createElement('label'),range=document.createElement('input'),output=document.createElement('output');
    range.type='range';range.id='var-'+key;range.min=min;range.max=max;range.step=step;
    range.setAttribute('aria-label',title);output.setAttribute('for',range.id);
    label.append(title,range,output);controls.append(label);slider={range,output,key,suffix};
    range.addEventListener('input',()=>{
      if(shown!==at)return;
      const x=range.valueAsNumber;
      if(move)finish();
      set(view,key,x);sync();paint();
    });
    // Let a dragged slider relinquish the arrow keys; tabbing in still gives native control.
    range.addEventListener('pointerup',()=>range.blur());
  }
}
function install(i){
  shown=i;const beat=beats[i];
  credits.hidden=i!==last;text.innerHTML=beat.html;
  for(const node of text.querySelectorAll('[data-tex]')){
    katex.render(node.dataset.tex,node,{displayMode:true,trust:false,throwOnError:true,output:'htmlAndMathml'});
  }
  controlsFor(beat);
}
function sync(){
  if(shown!==at)return;
  if(slider){
    const {range,output,key,suffix}=slider;
    range.value=clamp(get(view,key),+range.min,+range.max);
    output.value=fmt(range.valueAsNumber)+suffix;
    range.style.setProperty('--pct',100*(range.valueAsNumber-range.min)/(range.max-range.min)+'%');
    range.setAttribute('aria-valuetext',output.value)
  }
  if($('flip'))$('flip').setAttribute('aria-pressed',String(view.sign<0));
  const metrics=values(view);
  for(const el of text.querySelectorAll('[data-value]'))el.textContent=metrics[el.dataset.value];
  const publicText=text.innerText.trim().replace(/\s+/g,' ').slice(0,220);
  world.setAttribute('aria-label',beats[at].name+(publicText?'. '+publicText:'. Model diagram.'));
}
function paint(){anchor=draw(view,clock)}
function settled(){
  move=null;view={...beats[at].scene};if(shown!==at)install(at);
  sync();fade(1);paint();
}
function finish(){if(move)settled()}
function advanceMotion(p){
  if(!move)return;
  if(p>=1){settled();return}
  const {from,to,opacity,same}=move;
  view=morph(from,to,p);
  if(!same && p>=.50 && shown!==at)install(at);
  // Retain the original camera trajectory. Replace the words only inside a silent interval.
  fade(same?opacity+(1-opacity)*ramp(p,0,.49):p<.5?opacity*(1-ramp(p,.02,.34)):ramp(p,.60,.93));
  if(shown===at)sync();
}
function active(){return move||(!paused&&!reduced.matches&&(view.opening||view.rain||view.through||view.swirl))}
function wake(){if(!raf && active()){previous=performance.now();raf=requestAnimationFrame(tick)}}
function tick(now){
  raf=0;
  if(!paused&&!reduced.matches)clock+=clamp(now-previous,0,60)/1000;
  previous=now;if(move)advanceMotion(clamp((now-move.start)/move.duration,0,1));paint();
  if(active())raf=requestAnimationFrame(tick);
}
function go(i,jump=false){
  i=clamp(i|0,0,last);
  const previousIndex=at;at=i;navigation.update(at);
  const beat=beats[at];
  if(location.hash!=='#'+(at+1)){
    try{history.replaceState(null,'','#'+(at+1))}catch(e){location.hash=String(at+1)}
  }
  stage.dataset.beat=String(at+1);
  $('announcement').textContent=(at+1)+' of '+beats.length+': '+beat.name;
  if(document.activeElement?.closest('#controls'))document.activeElement.blur();
  if(jump||reduced.matches||Math.abs(previousIndex-at)!==1){
    shown=-1;settled()
  }else{
    move={from:{...view},to:{...beat.scene},start:performance.now(),duration:Math.max(beat.motion,beats[previousIndex].motion),
      opacity:+text.style.opacity,same:shown===at};
    advanceMotion(0);
  }
  wake()
}
function togglePause(){paused=!paused;$('announcement').textContent=paused?'Ambient motion paused.':'Ambient motion on.';wake()}




function contents(){
  const d=$('contents');if(d.open){d.close();return}
  d.showModal();
}
for(const n of chapters){
  const el=document.createElement('button');el.innerHTML=beats[n-1].name+'<span>Slide '+n+'</span>';
  el.onclick=()=>{$('contents').close();go(n-1,true)};$('chapters').append(el)
}
$('contents').querySelector('.exit').onclick=()=>$('contents').close();
function reset(){clock=.79;go(at,true)}
function keys(e){
  if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
  const key=e.key.toLowerCase();
  if($('contents').open){if(key==='c')contents();return}
  if(key==='escape'&&e.target?.matches?.('input[type=range]')){e.target.blur();return}
  if(e.target?.matches?.('input[type=range]')&&['arrowleft','arrowright','arrowup','arrowdown','home','end','pageup','pagedown'].includes(key))return;
  if(e.target?.closest?.('a,button')&&[' ','enter'].includes(key))return;
  if(key==='c')contents();
  else if(key==='p')togglePause();
  else if(key==='home'||(key==='r'&&e.shiftKey)){clock=.79;go(0,true)}
  else if(key==='end')go(last,true);
  else if(key==='r')reset();
  else if(['arrowright','pagedown',' ','enter'].includes(key))go(at===last?0:at+1);
  else if(['arrowleft','pageup','backspace'].includes(key)){if(at>0)go(at-1)}
  else return;
  e.preventDefault()
}
function hashIndex(){const n=Number(location.hash.slice(1));return (Number.isInteger(n)&&n>0&&n<=beats.length)?n-1:0}
window.addEventListener('hashchange',()=>{const i=hashIndex();if(i!==at)go(i,true)});
window.addEventListener('resize',fit);window.addEventListener('keydown',keys);
reduced.addEventListener('change',()=>{if(reduced.matches)finish();paint();wake()});
fit();go(hashIndex(),true);
document.fonts.ready.then(()=>paint());
// Publicly inspectable scientific state. No network, file access or telemetry.
window.FluxTalk={
  seek:n=>go(n-1,true),go:n=>go(n-1),reset,pause:togglePause,
  inspect:()=>({n:at+1,shown:shown+1,view:{...view},anchor,metrics:values(view),time:clock,
    moving:Boolean(move),paused,reduced:reduced.matches,opacity:+text.style.opacity,vote}),
};
})();
