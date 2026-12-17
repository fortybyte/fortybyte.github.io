(function(){
'use strict';
const el=id=>document.getElementById(id), M=window.CoveModel, slides=window.CoveSlides;
const stage=el('stage'), actions=el('actions'), display=el('display'), equations=el('equations');
const C=display.getContext('2d',{alpha:false}); C.scale(1.5,1.5);
const engine=makeCoveStage(C,(w,h)=>{const t=document.createElement('canvas');t.width=w;t.height=h;return t;});
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const math={};for(const [id,tex] of Object.entries(engine.tex)){
  const d=document.createElement('div');d.className='eq';d.hidden=true;d.dataset.tex=tex;
  katex.render(tex,d,{displayMode:true,output:'htmlAndMathml',throwOnError:true,trust:false});
  equations.append(d);math[id]=d;
}
const nav=ProjectionControls.mount({count:slides.length,goTo:i=>{const seek=document.activeElement?.matches('input[type=range]');go(i+1,!!seek);},replayAtEnd:true});
TalkSources.render(el('bibliography'),TalkSources.collect(slides),{columns:2});
const getBeat=()=>Math.min(slides.length,Math.max(1,Number(location.hash.slice(1))|0));
let beat=getBeat(),position=beat,state=M.initials(),last={},request=0,paused=false,ready=false;
let start=position,startTime=0,length=0,desiredHash=location.hash,activeGroup='',tickStamp=0;
const clamp=(n,x,y)=>Math.max(x,Math.min(y,n));
function resize(){
  stage.style.transform='scale('+Math.min(innerWidth/1440,innerHeight/810)+') translate(-50%,-50%)';
}
resize();window.addEventListener('resize',resize);



function controls(){
  const ctl=M.control(beat,state);
  if(!ctl){actions.hidden=true;return;}
  if(activeGroup!==ctl.key){
    actions.replaceChildren();
    ctl.labels.forEach((label,i)=>{
      const b=document.createElement('button'),span=document.createElement('span');
      b.type='button';span.className='key';span.setAttribute('aria-hidden','true');span.textContent=String(i+1);
      b.append(span,label);b.setAttribute('aria-label',label);b.setAttribute('aria-keyshortcuts',String(i+1));b.addEventListener('click',()=>choose(i));actions.append(b);
    });
    activeGroup=ctl.key;
  }
  [...actions.children].forEach((b,i)=>{if(ctl.actions?.includes(i))b.removeAttribute('aria-pressed');else b.setAttribute('aria-pressed',String(ctl.selected===i));});
  actions.hidden=false;
}
function describe(){
  const answers=[];
  if(beat===1||beat===2)answers.push('Striped windsock above the sea, attached to the mast at its wide right end.');
  if(beat===3||beat===4)answers.push('Four similar images. The same mast and local burst, small differences in folds of cloth and waves. The third is tracked.');
  if(beat===4)answers.push('First two outlined as training, last two for scoring.');
  if(beat>=5&&beat<=8)answers.push('Rows A through H. Each has two visits of three bursts. Four frames per burst. '+(beat===8?'Score first pair and train on last pair.':'Train on the first pair and score the last pair in each burst.'));
  if(beat===10)answers.push('An uncovered sock and 192 success marks from the original test.');
  if(beat===11)answers.push('An opaque shutter covers the fabric; the original training labels remain unchanged.');
  if(beat===13)answers.push('The two training labels at 41 percent and stamp 1 both point left.');
  if(beat===14)answers.push('Truth '+(state.flipped?'right':'left')+'. Prediction left.');
  if(beat>=15&&beat<=18)answers.push('C, visit 1: left, right, left. Visit 2: '+(beat<18?'three unknown directions.':'right, left, left.'));
  if(beat===19)answers.push('For each camera, first visit in training, second for scoring.');
  if(beat===21)answers.push('All frames at A, B, C and D held out. Only E through H in training.');
  if(beat===22||beat===23)answers.push('Training arrows: E and F right, G and H left. The coordinate increases by six percentage points from cove to cove.');
  if(beat===24)answers.push('The six held bursts are left, right, left, right, left, left.');
  if(beat===29||beat===30){
    const stats=M.weightScores(beat===29?0:state.copies);
    answers.push(stats.groups.map(g=>M.names[g.site]+': '+g.hits+' of '+g.n+' original scores correct'+(g.copies>1?', counted '+g.copies+' times':'')).join('; ')+'.');
    if(beat===30)answers.push(M.scoreCanShow(state)?stats.hits+' correct of '+stats.rows+' counted rows. '+stats.groups.length+' unique coves.':'Rates hidden until reveal.');
  }
  if(beat===28)answers.push('True direction left. Predicted '+M.label(M.qAt(state.inspect).prediction)+'.');
  if(beat===31||beat===32||beat===33||beat===34)answers.push('A through H in order: right, right, left, left, right, right, left, left.');
  if(beat===33)answers.push('Top: A B G H filled. Bottom: A D E H filled. All other squares are hollow.');
  if(beat===34)answers.push(M.sweeps[state.set].bySite.map(q=>M.names[q.site]+' takes the vote of '+M.names[q.source]).join('; ')+'.');
  if(beat===35||beat===36)answers.push('At 64, 72, 80, 88, 96, 104, 112, 120 and 128 correct frames, the counts are 1, 0, 1, 4, 4, 1, 3, 3 and 1.');
  if(beat>=37&&beat<=43){
    const cut=beat===37?-1:beat%2===0?state['loom'+(1+(beat-38)/2)]:(beat-39)/2;
    if(cut===-1)answers.push('Three rows of loom readings over four weeks; no split has been drawn.');
    else for(let r=0;r<3;r++)answers.push('Loom '+M.names[r]+': '+[0,1,2,3].map(c=>M.loom(r,c,cut)).join(', ')+'.');
  }
  const ctl=M.control(beat,state);
  if(ctl&&ctl.selected>=0)answers.push('Selected: '+ctl.labels[ctl.selected]+'.');
  return answers.join(' ');
}
function draw(t){
  position=clamp(t,1,slides.length);
  last=engine.draw(position,state);
  const settled=Math.abs(position-beat)<1e-7;
  stage.dataset.settled=String(settled);stage.dataset.beat=String(beat);
  stage.dataset.position=position.toFixed(4);
  for(const d of Object.values(math))d.hidden=true;
  for(const f of last.math){const d=math[f.id];d.hidden=false;Object.assign(d.style,{left:f.x+'px',top:f.y+'px',fontSize:f.size+'px',opacity:String(f.alpha)});}
  const refs=el('credits');refs.hidden=position<=45.6;refs.style.opacity=String(clamp((position-45.6)/.4,0,1));
  if(settled){
    controls();
    const cue=[last.words.map(w=>w.a).join('. '),describe()].filter(Boolean).join('. ');
    el('reading').textContent='Slide '+beat+'. '+(cue||slides[beat-1].title);
    display.setAttribute('aria-label',cue||slides[beat-1].title);
  }else{actions.hidden=true;}
}
function choose(index){
  if(!M.control(beat,state))return;
  stop();state=M.command(state,beat,index);draw(beat);
}
function stop(){cancelAnimationFrame(request);request=0;paused=false;}
function animate(now){
  if(paused)return;
  if(!startTime)startTime=now;
  tickStamp=now;
  const k=clamp((now-startTime)/length,0,1);
  draw(k===1?beat:start+(beat-start)*k);
  if(k<1)request=requestAnimationFrame(animate);else request=0;
}
function go(n,instant=false,replay=false,external=false){
  if(!Number.isInteger(n)||n<1||n>slides.length)return;
  stop();const before=beat;
  beat=n;nav.update(beat-1);
  if(!external){
    desiredHash='#'+beat;
    if(location.hash!==desiredHash){try{history.replaceState(null,'',desiredHash);}catch(_){location.hash=desiredHash;}}
  }
  if(replay&&beat>1)position=beat-1;
  if(beat===1&&before===slides.length){state=M.initials();instant=true;}
  if(document.activeElement&&actions.contains(document.activeElement)&&beat!==before)document.activeElement.blur();
  
  if(instant||reduced.matches||Math.abs(position-beat)>2.01||!ready||Math.abs(position-beat)<.00001){draw(beat);return;}
  start=position;startTime=0;
  length=(Math.min(start,beat)<2.01?1350:([5,9,11,19,20,24,25,35].includes(Math.ceil(Math.max(start,beat)))?1000:750))*Math.abs(beat-position);
  draw(position);request=requestAnimationFrame(animate);
}
function pause(){
  if(!request&&!paused)return;
  if(!paused){paused=true;cancelAnimationFrame(request);request=0;return;}
  if(startTime)startTime+=performance.now()-tickStamp;
  paused=false;request=requestAnimationFrame(animate);
}
function keys(e){
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
  const k=e.key.toLowerCase(),target=e.target;
  if(target&&target.matches?.('input[type=range]')&&['arrowleft','arrowright','arrowup','arrowdown','home','end','pageup','pagedown'].includes(k))return;
  if((k===' '||k==='enter')&&target?.closest?.('a,button'))return;
  if(['arrowright','pagedown',' ','enter'].includes(k))go(beat===slides.length?1:beat+1);
  else if(['arrowleft','pageup'].includes(k))go(beat-1);
  else if(k==='home')go(1,true);
  else if(k==='end')go(slides.length,true);
  else if(k==='r')go(beat,false,true);
  else if(k==='p')pause();
  else if(k==='escape'){document.activeElement?.blur?.();}
  else if(k==='0'){stop();state=M.initials();draw(beat);}
  else if(/^[1-9]$/.test(k))choose(Number(k)-1);
  else return;
  e.preventDefault();
}
window.addEventListener('keydown',keys);
window.addEventListener('hashchange',()=>{if(location.hash!==desiredHash){desiredHash=location.hash;go(getBeat(),true,false,true);}});
reduced.addEventListener?.('change',()=>{if(reduced.matches)go(beat,true);});
let down=null;
display.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
display.addEventListener('pointerup',e=>{if(!down)return;
  const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.8)go(beat+(dx>0?-1:1));
});
display.addEventListener('pointercancel',()=>{down=null;});
nav.update(beat-1);draw(beat);
Promise.all([document.fonts.load('400 32px "Fira Sans"'),document.fonts.load('600 32px "Fira Sans"'),document.fonts.ready])
.then(()=>{ready=true;stage.dataset.fonts='ready';draw(position);});
})();
