'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), viz=$('evidence'), mathematics=$('math'), ref=$('refs'), control=$('controls'), vote=$('vote'), knob=$('science'), rail=$('rail'), rmo=matchMedia('(prefers-reduced-motion:reduce)'); 
let page=0,shown=new Map(),run=null,job=0,paused=false;
const descriptions=["A Pivot for Two Angles. Upper and lower pressure taps on the symmetric airfoil outline; one leading-edge tap is yellow.","Recorded pressure coefficients at 10.0254 degrees. Upper and lower tap positions differ. The selected upper tap is x over c .0135, pressure coefficient minus 3.6981.","A close view of the four pressure taps around .02 chord. Lower taps at .0122 and .0251; upper taps at .0135 and .0271.","Four pressure taps surround but do not occupy .02 chord. Decide how to obtain a pressure difference at that common location.","Each surface is interpolated separately. The lower-minus-upper pressure coefficient at .02 chord is about 4.347.","Reconstructed lower-minus-upper pressure coefficient across .02 to .90 chord. It is not extended through either end.","Signed integral of the gap over the common window. At 10.0254 degrees N is 0.838105.","The same pressure strips now have signed lever arms relative to the quarter chord.","The normal-pressure moment at the quarter chord is about minus .00919.","N is .838105 and moment at .25 is minus .00919. Predict its sign after moving the reference to .35.","Moving from .25 to .35 chord adds about .08381, giving a positive normal-pressure moment of about .07462.","A pivot control varies only the moment calculation; the signed normal resultant remains constant.","At .25 chord the normal moment is negative and its slope is positive. Is its zero ahead, there, or behind?","The zero of this single modeled trace is Q divided by N, about .26096 chord.","Reconstructed pressure gap at .0169 degrees; signed contributions yield a small negative normal resultant.","Increase Q by .001 at fixed N in each of the two displayed settings. Which zero moves farther?","The same first moment increment moves the near-level zero minus .06769 chord and the other zero plus .00119 chord.","Illustrative recomputations removing one eligible interior tap at a time. The near-level case has the wider spread of inferred zeros.","In this hypothetical uniform-gap shift, net N is exactly zero but every pivot has the same negative normal-pressure moment.","The first two modeled moment curves and their zero baseline. Are the curves equal at zero, above zero, or never?","The matched moment is positive .000540 at p equals .261605 chord.","At the first pair's match p equals the difference of first moments divided by the difference of normal resultants.","Add .001 to each displayed numerator while keeping its own denominator fixed. Decide which p moves farther.","The low-force zero moves minus .067690 chord, while the first pair's match moves plus .001172 chord.","Measured staggered pressure taps at 15.0299 degrees. This setting has not been used to fit the first pair.","Frozen p .261605. First pair moment .000540. Third setting N 1.129070 and Q .290270. Is the third modeled moment higher, equal or lower?","At the first pair's match, the third modeled moment is higher by about .004560.","The original pair matches at .261605 chord; the last two match at .245932 chord.","With the pivot control, compare the three modeled normal-pressure moments computed from the same selected window.","Five possible integration windows. Decide whether a window change may flip the sign of the third trace's gap.","The third trace stays above the fitted pair for these five deterministic choices of integration window.","The same held gap is positive in both linear and nearest-tap reconstructions.","One hundred seventeen tests remove one interior tap each. The held gap ranges from about .00330 to .00666, not a confidence interval.","Original NASA tunnel Test 119 Run 43, Table II, records 4, 11 and 16. Their actual Mach and Reynolds numbers differ slightly despite common nominal settings.","Airfoil schematic: the calculated strip excludes both end intervals and does not include the axial pressure contribution.","Another near-level trace from a different tunnel regime. Its force differs from the first near-level trace by only .0067675.","The width is the largest modeled moment minus the smallest among the three.","At the original fit the three-moment width is .004560 versus tolerance .004. Can the width reach that tolerance by changing p?","At .257618446 chord, the width is minimized at .0034003 and meets a .004 tolerance for the three modeled traces.","The largest of an increasing and a decreasing difference is a lower bound on the spread. The bound is attained where those differences cross.","Two different outcomes on the same measurements: an exact match for two, and smallest nonzero width for three."];
const clock=()=>performance.now(),clamp=t=>Math.max(0,Math.min(1,t)), smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const strip=ProjectionControls.mount({count:slides.length,replayAtEnd:true,goTo:x=>goto(x+1,document.activeElement===navInput,'nav')});
const navInput=document.querySelector('.projection-seek input');
navInput.dataset.guilloche='off';
const esc=s=>String(s).replace(/[&<>]/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[a]));
function mark(o){
 const {id,type,v,fill,stroke,sw,opacity,dash,weight=400}=o;
 const p=' data-key="'+id+'" stroke="'+stroke+'" stroke-width="'+sw+'" fill="'+fill+'"'+(opacity!==1?' opacity="'+opacity+'"':'')+(dash?' stroke-dasharray="'+dash+'"':'');
 if(type==='line')return '<line'+p+' x1="'+v[0]+'" y1="'+v[1]+'" x2="'+v[2]+'" y2="'+v[3]+'"/>';
 if(type==='text')return '<text'+p+' font-weight="'+weight+'" x="'+v[0]+'" y="'+v[1]+'" font-size="'+v[2]+'" dominant-baseline="central" text-anchor="'+o.anchor+'">'+esc(o.text)+'</text>';
 if(type==='rect')return '<rect'+p+' x="'+v[0]+'" y="'+v[1]+'" width="'+Math.max(0,v[2])+'" height="'+Math.max(0,v[3])+'" rx="'+v[4]+'"/>';
 if(type==='circle')return '<circle'+p+' cx="'+v[0]+'" cy="'+v[1]+'" r="'+v[2]+'"/>';
 if(type==='path'){let d='M'+v.join(' ')+(o.closed?'Z':'');return '<path'+p+' d="'+d+'" stroke-linejoin="round" stroke-linecap="round"/>'}
 if(type==='dots'){
   const d=o.coords.trim().split(' ').filter(Boolean).map(pair=>'M'+pair+(o.miss?'v4':'v.01')).join('');
   return '<path'+p+' stroke-linecap="'+(o.miss?'square':'round')+'" d="'+d+'"/>'
 }
 return '';
}
const texCache=new Map();
function equation(o){
 if(!texCache.has(o.tex))texCache.set(o.tex,katex.renderToString(o.tex,{displayMode:true,throwOnError:true,output:'htmlAndMathml',trust:false}));
 const [x,y,f,w]=o.v;
 let node=mathematics.querySelector('[data-key="'+o.id+'"]');
 if(!node){node=document.createElement('div');node.dataset.key=o.id;mathematics.append(node)}
 if(node.dataset.tex!==o.tex){node.innerHTML=texCache.get(o.tex);node.dataset.tex=o.tex}
 Object.assign(node.style,{left:100*x/W+'%',top:100*y/H+'%',fontSize:f*scale+'px',color:o.fill,opacity:o.opacity});
 const wid=node.getBoundingClientRect().width;if(wid>w*scale)node.style.fontSize=(f*scale*w*scale/wid)+'px';
}
function paint(items){
 let svg='',equations=[];
 for(const item of items.values()){
   if(item.opacity<=.0005)continue;
   if(item.type==='math'){equations.push(item);continue}
   svg+=mark(item);
 }
 viz.innerHTML=svg;
 for(const e of [...mathematics.children])if(!equations.find(x=>e.dataset.key===x.id))e.remove();
 for(const e of equations)equation(e);
 shown=items;
}
function makeVotes(a){
 vote.replaceChildren();vote.removeAttribute('aria-label');vote.removeAttribute('role');
 if(!a)return;
 vote.setAttribute('role','group');vote.setAttribute('aria-label',a.label);
 a.options.forEach(txt=>{
  const b=document.createElement('button');b.type='button';b.textContent=txt;b.setAttribute('aria-pressed','false');
  b.onclick=()=>{for(const x of vote.children)x.setAttribute('aria-pressed',String(x===b))};vote.append(b)
 });
}
function description(){
 if(page>lessons){viz.setAttribute('aria-hidden','true');return}
 viz.removeAttribute('aria-hidden');
 let v=descriptions[page-1];
 if(page===12||page===29){
   const p=+knob.value;
   v+=' Pivot '+n(p,4)+'. '+(page===12?'Current modeled moment '+signed(moment(1,p),6):'Current modeled moments: '+[0,1,2].map(i=>signed(moment(i,p),6)).join(', '));
 }
 viz.setAttribute('aria-label',v);
}
function controls(a){
 control.hidden=!a;
 makeVotes(a&&a.options?a:null);
 rail.hidden=!a||!!a.options;
 if(!rail.hidden){
  $('label').textContent=a.label;
  knob.min=a.min;knob.max=a.max;knob.step=a.step;knob.value=a.val;
  knob.setAttribute('aria-label',a.label+', fraction of chord');
  knob.setAttribute('aria-valuetext',a.fmt(+knob.value));
  $('ticks').innerHTML='<i></i><i></i><i></i>';
 }
}
function size(){
 const ww=innerWidth,hh=innerHeight;portrait=ww/hh<.98; W=portrait?640:1280;H=portrait?840:720;
 const clearance=(ww<=520?161:98);
 const hhA=hh-clearance;
 scale=Math.max(.1,Math.min(ww/W,hhA/H));
 stage.style.width=W*scale+'px';stage.style.height=H*scale+'px';
 stage.style.top=Math.max(0,(hhA-H*scale)*.5)+'px';
 viz.setAttribute('viewBox','0 0 '+W+' '+H);
 $('bib').style.fontSize=(portrait?Math.min(27*scale,20):Math.min(31*scale,34))+'px';
}
function same(a,b){return a&&b&&a.type===b.type&&a.v.length===b.v.length&&a.text===b.text&&a.tex===b.tex&&a.coords===b.coords}
function mix(a,b,t){return a+(b-a)*t}
function blend(a,b,t){return {...b,v:b.v.map((v,j)=>mix(a.v[j],v,t)),sw:mix(a.sw,b.sw,t),opacity:mix(a.opacity,b.opacity,t)}}
function group(n){
 return n<=2?0:n<=5?1:n<=9?2:n<=14?3:n<=19?4:n<=22?5:n<=24?6:n===25?7:n<=29?8:n<=33?9:n<=36?10:n<=41?11:12
}
function transit(src,dst,t,from,to){
 if(t>=1)return dst;
 const first=from===1&&to===2||from===2&&to===1, shield=from>to||protect.has(to);
 const family=group(from)===group(to),u=smooth(t),items=new Map();
 const identical=(a,b)=>same(a,b)&&a.v.every((v,j)=>Math.abs(v-b.v[j])<.001);
 const preserved=(id,own)=>first&&id==='pin'&&same(src.get(id),own)||((family||first)&&same(src.get(id),own)&&(!shield||identical(src.get(id),own)));
 if(!shield||first&&from===1){
    for(const [id,mark]of src){
      if(preserved(id,dst.get(id)))continue;
      const f=smooth(t/(first?.57:['text','math'].includes(mark.type)?.37:.69));
      if(f<1)items.set('out-'+id,{...mark,id:'out-'+id,opacity:mark.opacity*(1-f)})
    }
 }
 for(const [id,mark]of dst){
    const prev=src.get(id);
    if(preserved(id,mark)){items.set(id,blend(prev,mark,u));continue}
    let enter=shield&&!first?.88+.12*u:smooth((t-(first?.22:['text','math'].includes(mark.type)?.35:.18))/(first?.78:['text','math'].includes(mark.type)?.65:.82));
    if(from===4&&to===5&&['edge0','edge1','measure','q1','q2','gap','cp'].includes(id)){
      const z=['edge0','edge1','measure','q1','q2','gap','cp'].indexOf(id);
      enter=smooth((t-.06-.08*z)/.34)
    }
    if(from===26&&to===27&&(id==='crossg2'||id==='crossm2'||id==='gap')){
      enter=smooth((t-(id==='gap'?.61:.24))/(id==='gap'?.39:.70))
    }
    if(enter>.0005)items.set(id,{...mark,opacity:mark.opacity*enter})
 }
 return items
}
function cancel(){cancelAnimationFrame(job);run=null;job=0;paused=false}
function val(){return portal[page]&&!portal[page].options?+knob.value:null}
function manual(){if(!portal[page]||portal[page].options)return;cancel();knob.setAttribute('aria-valuetext',portal[page].fmt(val()));paint(draw(page,val()));description()}
function takeover(){if(!portal[page]||portal[page].options)return;if(run)manual()}
knob.addEventListener('input',manual);knob.addEventListener('pointerdown',takeover);
knob.addEventListener('keydown',e=>{if(['Home','End','ArrowRight','ArrowLeft','PageUp','PageDown','ArrowUp','ArrowDown'].includes(e.key)){takeover();e.stopPropagation()}});
function tick(t){
 if(!run||paused)return;
 let {from,to,at,duration,src,dst,sweep}=run;
 const f=clamp((t-at)/duration);
 if(f<1)paint(transit(src,dst,f,from,to));
 else if(sweep&&t-at<duration+4000){
  const a=portal[to],p=clamp((t-at-duration)/4000);
  let v=p<.29?mix(a.val,a.min,smooth(p/.29)):p<.69?mix(a.min,a.max,smooth((p-.29)/.4)):p<.75?a.max:mix(a.max,a.val,smooth((p-.75)/.25));
  knob.value=v;knob.setAttribute('aria-valuetext',a.fmt(+knob.value));paint(draw(to,+knob.value));description()
 }else{
  if(sweep){knob.value=portal[to].val;knob.setAttribute('aria-valuetext',portal[to].fmt(+knob.value))}
  paint(dst);description();run=null;return;
 }
 job=requestAnimationFrame(tick)
}
function goto(n,hard=false,kind=''){
 n=Math.max(1,Math.min(slides.length,n));const from=page,src=shown;
 cancel();page=n;strip.update(n-1);
 if(location.hash!=='#'+page)history.replaceState(null,'','#'+page);
 document.documentElement.dataset.beat=String(page);controls(portal[n]);description();
 const entry=slides[n-1];
 ref.hidden=!entry.refs;
 if(!ref.hidden){TalkSources.render($('bib'),entry.refs,{columns:1,start:entry.start});paint(new Map())}
 else{
  $('bib').replaceChildren();
  const dst=draw(page,val());
  if(hard||!from||rmo.matches||Math.abs(n-from)>1||from===n||from>lessons)paint(dst);
  else{
   const slow=from<=2&&n<=2;
   run={src,dst,from,to:n,at:clock(),duration:slow?1600:[5,11,14,21,27,39,40].includes(n)?1120:760,sweep:n>from&&portal[n]&&!portal[n].options};
   tick(run.at)
  }
 }

}
function replay(){
 const n=page;
 if(n===1||n>lessons){goto(n,true);return}
 if(rmo.matches){goto(n,true);return}
 cancel();
 const src=draw(n-1,portal[n-1]?.val??0),dst=draw(n,portal[n]?.val??0);
 controls(portal[n]);description();
 run={src,dst,from:n-1,to:n,at:clock(),duration:n===2?1600:[5,11,14,21,27,39,40].includes(n)?1120:760,sweep:!!portal[n]&&!portal[n].options};
 tick(run.at)
}
function pause(){
 if(!run)return;
 if(paused){run.at+=clock()-run.pauseAt;paused=false;job=requestAnimationFrame(tick)}
 else{cancelAnimationFrame(job);paused=true;run.pauseAt=clock()}
}
function redraw(){
 if(!page)return;
 cancel();size();
 if(page<=lessons)paint(draw(page,val()))
}
addEventListener('resize',redraw);if(window.visualViewport)visualViewport.addEventListener('resize',redraw);
rmo.addEventListener('change',redraw);
addEventListener('hashchange',()=>goto(parseInt(location.hash.slice(1),10)||1,true));
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key;
 if((k===' '||k==='Enter')&&e.target.closest('button,a,input'))return;
 const fn=()=>{switch(k){
  case 'ArrowRight':case 'PageDown':case ' ':case 'Enter':return ()=>goto(page+1);
  case 'ArrowLeft':case 'PageUp':return ()=>goto(page-1);
  case 'Home':return ()=>goto(1,true);
  case 'End':return ()=>goto(slides.length,true);
  case 'p':case 'P':return pause;
  case 'r':case 'R':return replay;
 }};
 const f=fn();if(f){e.preventDefault();f()}
});
let swipe=null;stage.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('a'))swipe=[e.clientX,e.clientY]});
stage.addEventListener('pointerup',e=>{if(!swipe)return;const [x,y]=swipe;swipe=null;if(Math.abs(e.clientX-x)>50&&Math.abs(e.clientY-y)<28)goto(page+(e.clientX<x?1:-1))});
stage.addEventListener('pointercancel',()=>swipe=null);
size();goto(parseInt(location.hash.slice(1),10)||1,true);
Promise.all([document.fonts.load('400 32px "Fira Sans"'),document.fonts.load('600 32px "Fira Sans"')]).then(()=>document.fonts.ready).then(redraw);

