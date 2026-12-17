'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), viz=$('evidence'), mathematics=$('math'), ref=$('refs'), control=$('controls'), vote=$('vote'), knob=$('science'), rail=$('rail'), rmo=matchMedia('(prefers-reduced-motion:reduce)'); 
let page=0,shown=new Map(),run=null,job=0,paused=false,scaleAt=0;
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
function controls(a){
 control.hidden=!a;
 makeVotes(a&&a.options?a:null);
 rail.hidden=!a||!!a.options;
 if(!rail.hidden){
  $('label').textContent=a.label;
  knob.min=a.min;knob.max=a.max;knob.step=a.step;knob.value=a.val;
  knob.setAttribute('aria-label',a.label);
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
function splitRows(src,dst,t){
 const pieces=new Map(),n=[0,0,0,0];
 for(const [key,v] of src)if(!key.startsWith('date')&&t<.19)pieces.set('gone-'+key,{...v,id:'gone-'+key,opacity:v.opacity*(1-smooth(t/.19))});
 const f=smooth((t-.08)/.68),g=smooth((t-.71)/.29);
 for(let j=0;j<ext.length;j++){
  const key='date'+j,mark=src.get(key);if(!mark)continue;
  const k=+(ext[j][1]>=25),hit=+(ext[j].at(-1)<=D.q),rate=k?A1:A0;
  const p=n[k*2+hit]++, bin=(hit?0:rate), width=hit?rate:(1-rate);
  const cells=k?(hit?53:59):(hit?287:28);
  const x=W*(.08+.84*(bin+width*(Math.floor(p/3)+.5)/Math.ceil(cells/3)));
  const y=H*(.23+k*.29+.08*((p%3+.5)/3));
  const a=mark.v,b=hit?[x,y,a[2]]:[x,y-4,x,y+4];
  const color=hit?(k?P:A):R;
  pieces.set(key,{...mark,opacity:mark.opacity*(1-g),v:a.map((z,l)=>mix(z,b[l],f)),fill:hit?color:'none',stroke:hit?'none':R})
 }
 for(const [key,o] of dst)pieces.set(key,{...o,opacity:o.opacity*(o.type==='text'?smooth((t-.66)/.34):g)});
 return pieces
}
function transit(src,dst,t,from,to){
 if(t>=1)return dst;
 if(from===31&&to===32&&src.has('date426'))return splitRows(src,dst,t);
 const items=new Map(),opening=(to===1&&from===2)||(to===2&&from===1);
 const back=from>to&&!opening,shield=(back||protect.has(to))&&!opening;
 const s=smooth(t),titleOut=smooth(t/.25);
 const sameFamily=(from<=4&&to<=4)||(from>=7&&from<=11&&to>=7&&to<=11)||(from>=12&&from<=16&&to>=12&&to<=16)||(from>=20&&from<=21&&to>=20&&to<=21)||(from>=26&&from<=27&&to>=26&&to<=27)||(from===32&&to===33)||(from===36&&to===37)||(from===38&&to===39)||(from>=40&&from<=42&&to>=40&&to<=42)||(from>=43&&from<=46&&to>=43&&to<=46);
 if(!shield){
  for(const [key,o] of src){
   if(sameFamily&&same(o,dst.get(key)))continue;
   const leave=opening&&key.startsWith('d')?smooth((t-.12)/.63):opening?titleOut:smooth(t/.38);
   if(leave<1)items.set('gone-'+key,{...o,id:'gone-'+key,opacity:o.opacity*(1-leave)})
  }
 }
 for(const [key,o] of dst){
  const a=src.get(key),match=sameFamily&&same(a,o),isMark=o.type!=='text'&&o.type!=='math';
  if(opening&&match){items.set(key,blend(a,o,s));continue}
  if(match&&!shield){
    if((to===14||to===15)&&o.type==='text'&&key.startsWith('lbl'))items.set(key,{...o,opacity:o.opacity});
    else items.set(key,blend(a,o,s));continue;
  }
  if(match&&shield&&to===13&&from===12){
    const item=blend(a,o,s);
    if(o.type==='text'&&key.startsWith('lbl'))item.opacity=o.opacity*(1-smooth(t/.12)+smooth((t-.88)/.12));
    items.set(key,item);continue
  }
  if(match&&shield&&a.v.every((v,j)=>Math.abs(v-o.v[j])<.01)&&a.fill===o.fill&&a.stroke===o.stroke){items.set(key,{...o});continue}
  let appear=opening?(key.startsWith('title')?smooth((t-.68)/.32):smooth((t-.35)/.65)):(shield?smooth(t):smooth((t-.39)/.61));
  if(shield)appear=.82+.18*appear;
  if(to===13&&from===12&&key.startsWith('rank')&&key!=='rankunits')appear=smooth((t-.77)/.23);
  if(!opening&&!shield&&!sameFamily)appear=smooth((t-.32)/.68);
  let el={...o,opacity:o.opacity*appear};
  if(!opening&&!shield&&isMark&&sameFamily&&['delta','gap','qpeak','diff','e0','e1','daily','cut','time'].includes(key)&&o.type==='line')el.v=[o.v[0],o.v[1],mix(o.v[0],o.v[2],appear),mix(o.v[1],o.v[3],appear)];
  if(shield&&!sameFamily&&o.type!=='dots'){
    const distance=H*.019*(1-s)*(from>to?-1:1);
    el.v=o.v.map((z,j)=>j===1||j%2===1&&['line','path'].includes(o.type)?z+distance:z)
  }
  if(shield&&sameFamily&&!match&&o.type==='line'&&key==='daily')el.v=[o.v[0],o.v[1],mix(o.v[0],o.v[2],s),o.v[3]];
  if(shield&&sameFamily&&!match&&o.type==='text'&&key==='mean')el.opacity=smooth((t-.29)/.71);
  if(appear>.0005)items.set(key,el);
 }
 return items
}
function cancel(){cancelAnimationFrame(job);run=null;job=0;paused=false}
function val(){return portal[page]&&!portal[page].options?+knob.value:null}
function manual(){if(!portal[page]||portal[page].options)return;cancel();knob.setAttribute('aria-valuetext',portal[page].fmt(val()));paint(draw(page,val()))}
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
  knob.value=v;knob.setAttribute('aria-valuetext',a.fmt(+knob.value));paint(draw(to,+knob.value))
 }else{
  if(sweep){knob.value=portal[to].val;knob.setAttribute('aria-valuetext',portal[to].fmt(+knob.value))}
  paint(dst);run=null;return;
 }
 job=requestAnimationFrame(tick)
}
function goto(n,hard=false,kind=''){
 n=Math.max(1,Math.min(slides.length,n));const from=page,src=shown;
 cancel();page=n;strip.update(n-1);
 if(location.hash!=='#'+page)history.replaceState(null,'','#'+page);
 document.documentElement.dataset.beat=String(page);controls(portal[n]);
 const entry=slides[n-1];
 ref.hidden=!entry.refs;
 if(!ref.hidden){TalkSources.render($('bib'),entry.refs,{columns:1,start:entry.start});paint(new Map())}
 else{
  $('bib').replaceChildren();
  const dst=draw(page,val());
  if(hard||!from||rmo.matches||Math.abs(n-from)>1||from===n||from>lessons)paint(dst);
  else{
   const slow=from<=2&&n<=2;
   run={src,dst,from,to:n,at:clock(),duration:slow?1450:n===13&&from===12||n===32&&from===31?1180:740,sweep:n>from&&portal[n]&&!portal[n].options};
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
 controls(portal[n]);
 run={src,dst,from:n-1,to:n,at:clock(),duration:n===2?1450:n===13||n===32?1180:740,sweep:!!portal[n]&&!portal[n].options};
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

