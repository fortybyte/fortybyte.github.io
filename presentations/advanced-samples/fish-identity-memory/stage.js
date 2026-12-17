(() => {
const D=window.FISH,S=window.FISH_SCENES,stage=document.querySelector('#stage'),where=document.querySelector('#presentation'),photo=document.querySelector('#photo'),car=document.querySelector('#carrier'),marks=document.querySelector('#marks'),live=document.querySelector('#live');
const teal='#70d7c6',pink='#edadd1',gold='#f1d76b',red='#f5997c',muted='#b9c1b4';
const F=(x,n=3)=>Number(x).toFixed(n);
const A=['Track A','Track B'], rr={correct:'Annotated-correct',wrong:'Annotated-wrong',unresolved:'Unresolved'};
const esc=s=>String(s).replace(/[<>&"]/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[ch]));
const cls=s=>rr[s]==='Annotated-correct'?'good':rr[s]==='Annotated-wrong'?'fail':'';
const choices={};let at=0,paused=false,canon='',animations=[];
function H(x){return '<h1 class="h">'+esc(x)+'</h1>'}
function N(x){return '<p class="footer-note">'+x+'</p>'}
function L(x){return '<p class="line">'+x+'</p>'}
function M(x,sz=''){return '<div class="math '+sz+'" data-tex="'+esc(x)+'"></div>'}
function mb(s){return '<div class="mathbox">'+s+'</div>'}
function P(x){return '<aside class="sidepanel">'+x+'</aside>'}
function B(x){return '<div class="biggrid">'+x+'</div>'}
function num(x){return '<div class="readout">'+x+'</div>'}
function Sm(C){return [C[0][0]+C[1][1],C[0][1]+C[1][0]]}
function dot(a,b){return a.reduce((n,x,i)=>n+x*b[i],0)}
function U(a){const k=Math.hypot(...a);return a.map(x=>x/k)}
function C(X,Y){return X.map(a=>Y.map(b=>Math.max(0,1-dot(a,b))))}
const cell=(a,c='')=>'<td class="'+c+'">'+a+'</td>';
function table(head,body,wide=false){return '<table class="matrix'+(wide?' wide':'')+'"><thead><tr>'+head.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+body.map(([title,...cells])=>'<tr><th scope="row">'+title+'</th>'+cells.join('')+'</tr>').join('')+'</tbody></table>'}
function mat(Ax,pick){return table(['','Left detection','Right detection'],Ax.map((a,i)=>[A[i],...a.map((val,j)=>cell(F(val),pick!=null&&j===(pick?1-i:i)?'chosen':''))]))}
function paircost(z,win) {return table(['Pairing','Sum'],[['A→left',cell(F(z[0]),win===0?'chosen':'')],['A→right',cell(F(z[1]),win===1?'chosen':'')]])}
function readrow(name,p){return [name,cell(F(p.s[0])),cell(F(p.s[1])),cell(F(p.margin)),cell(rr[p.result],cls(p.result))]}
function phi(e,a){
 const h=e.old[0],y=e.new[e.assoc.assignment?1:0],q=U(h.map((x,i)=>(1-a)*x+a*y[i]));
 return 180*Math.acos(Math.max(-1,Math.min(1,dot(h,q))))/Math.PI;
}
function angle(e){
 const h=.65,b=phi(e,1),m=phi(e,h),X=t=>44+24*t;
 return '<div class="angle" aria-label="Exact angular separation of the track A descriptors in their shared feature plane"><svg viewBox="0 0 565 144" role="img"><line x1="44" y1="63" x2="524" y2="63" stroke="#728178"/>'+
 [0,5,10,15,20].map(z=>'<path d="M'+X(z)+' 58v10" stroke="#728178"/><text x="'+X(z)+'" y="92" text-anchor="middle" class="axislabel">'+z+'°</text>').join('')+
 [['Old prototype',0,teal,'start',32],['Updated',m,gold,'middle',19],['Assigned crop',b,pink,'end',45]].map(([z,t,c,anchor,yy])=>'<circle cx="'+X(t)+'" cy="63" r="6" fill="'+c+'"/><text x="'+X(t)+'" y="'+yy+'" fill="'+c+'" font-size="19" text-anchor="'+anchor+'">'+z+'</text>').join('')+
 '<text x="284" y="126" text-anchor="middle" class="axislabel">Turn away from the previous Track A descriptor</text></svg></div>';
}
function heldBars(z) {
 const rows=[['Always write',z.always],['Selective gate',z.gate],['Never write',z.never]];
 return '<div class="counts-panel"><div class="countkey"><span class="teal">Correct</span><span class="red">Wrong</span><span>Unresolved</span></div>'+rows.map(([name,x])=>'<div class="countrow"><span>'+name+'</span><div class="counttrack" aria-hidden="true">'+[[x.correct,'correct'],[x.wrong,'wrong'],[x.unresolved,'unresolved']].map(([n,k])=>'<i class="'+k+'" style="width:'+100*n/1608+'%"></i>').join('')+'</div><div class="countnums" aria-label="Correct, wrong, unresolved">'+[x.correct,x.wrong,x.unresolved].map((q,i)=>'<b class="'+['teal','red',''][i]+'">'+q+'</b>').join('')+'</div></div>').join('')+'</div>';
}

function crops(e,u){return '<div class="dualcrop">'+e.crops[u].map((p,i)=>'<div><img src="'+p+'" alt="Same observed crop '+(i===0?'left':'right')+'"><span>'+(i===0?'Left':'Right')+'</span></div>').join('')+'</div>'}
function chooseHTML(id,options){return '<div class="choice" aria-label="Record a guess">'+options.map(x=>'<button data-c="'+id+'" data-v="'+esc(x)+'" aria-pressed="'+(choices[id]===x)+'">'+esc(x)+'</button>').join('')+'</div>'}
function classPhoto(cls,e,u,mode){
 const old=car.className;car.className=cls;
 if(!e){marks.replaceChildren();return}
 const p=e.images[u];if(photo.getAttribute('src')!==p)photo.src=p;
 let rect='',poly='',xy='';
 if(mode==='hist'||mode==='predict'){
  for(let i=0;i<2;i++){const q=Object.values(e.prefix).slice(0,u===-12?1:4).map(x=>ctr(x[i]));const t=[teal,pink][i];poly+='<polyline class="trail" stroke="'+t+'" points="'+q.map(a=>a.join(',')).join(' ')+'"/>';}
 }
 const bs=e.boxes[u];
 if(mode==='locator'){
  const x=Math.min(...bs.map(z=>z[0]))-32,y=Math.min(...bs.map(z=>z[1]))-26,r=Math.max(...bs.map(z=>z[0]+z[2]))+32,b=Math.max(...bs.map(z=>z[1]+z[3]))+26;
  rect='<rect x="'+x+'" y="'+y+'" width="'+(r-x)+'" height="'+(b-y)+'" rx="5" stroke="#d4dfd4" stroke-opacity=".9" stroke-width="4" stroke-dasharray="12 9" fill="none"/>';
 }

 if(mode==='predict'){
  e.assoc.predictedCenter.forEach(([x,y],i)=>{const c=[teal,pink][i];xy+='<path d="M'+(x-12)+' '+y+'h24M'+x+' '+(y-12)+'v24" stroke="'+c+'" stroke-width="7"/>';});
 }
 if(mode==='hist'||mode==='slots'||mode==='proj'||mode==='truth'||mode==='query'){
  bs.forEach(([x,y,w,h],i)=>{
   let c= mode==='hist'?[teal,pink][i]:mode==='truth'?[teal,pink][e.anchorCols[i]===e.ids[0]?0:1]:mode==='proj'?[teal,pink][e.assoc.assignment?1-i:i]:gold;
   const nm=mode==='hist'?['A','B'][i]:mode==='truth'?['A','B'][e.anchorCols[i]===e.ids[0]?0:1]:mode==='proj'?['A','B'][e.assoc.assignment?1-i:i]:['L','R'][i];
   const dy=Math.max(8,y-34-(i?0:9));const dx=Math.min(1880,x+(i===1?Math.max(0,w-35):0));
   rect+='<rect class="roi" stroke="'+c+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4"/><rect fill="'+c+'" x="'+dx+'" y="'+dy+'" width="35" height="34" rx="2"/><text class="tag" x="'+(dx+6)+'" y="'+(dy+28)+'">'+nm+'</text>';
  });
 }
 marks.innerHTML=poly+rect+xy;
}
function ctr(b){return [b[0]+.5*b[2],b[1]+.5*b[3]]}
function side(s,e,u,mode,x){classPhoto('side',e,u,mode);return H(s.title)+P(x)}
function panel(s,e,u,mode,x){classPhoto(x?'medium':'large',e,u,mode);return H(s.title)+(x?N(x):'')}
function dock(e,u){const p=e.probes.find(x=>x.offset===u);return p}
function bar({labels,series,desc,xmax,unit,threshold}){
 const W=1180,H=390,x=218,y=255,w=790,h=270;
 const ax=[0,.25,.5,.75,1].map(t=>'<line x1="'+(x+w*t)+'" x2="'+(x+w*t)+'" y1="36" y2="'+y+'" class="gridline"/><text class="axislabel" x="'+(x+w*t)+'" y="'+(y+30)+'" text-anchor="middle">'+Math.round(t*xmax)+'</text>').join('');
 const d=series.map((a,i)=>{const Y=60+(i*62);let xoff=x;return '<text class="axislabel" x="'+(x-13)+'" y="'+(Y+13)+'" text-anchor="end">'+labels[i]+'</text>'+a.map(([z,color])=>{const z1=w*z/xmax,o=xoff;xoff+=z1;return '<rect x="'+o+'" y="'+Y+'" width="'+z1+'" height="23" rx="2" fill="'+color+'"/><text class="numlabel" x="'+(o+z1+10)+'" y="'+(Y+17)+'">'+z+'</text>'}).join('')}).join('');
 const t=threshold?'<line x1="'+(x+w*threshold/xmax)+'" x2="'+(x+w*threshold/xmax)+'" y1="36" y2="'+y+'" stroke="'+gold+'" stroke-dasharray="8 5"/>':'';
 return '<div class="spectrum"><svg viewBox="0 0 '+W+' '+H+'" aria-label="'+esc(desc)+'" role="img">'+ax+'<path class="axis" d="M'+x+' 36V'+y+'H'+(x+w)+'"/>'+t+d+'<text class="axislabel" x="'+(x+w*.5)+'" y="'+(y+63)+'" text-anchor="middle">'+esc(unit)+'</text></svg></div>'
}
function render(s){
 const e=D.cases[s.k],u=s.offset,m=D.cases.main;
 switch(s.kind){
 case 'cover':classPhoto('cover',m,-12,'bare');return '<h1 class="title">Identity Memory<br>in Fish Tracking</h1>';
 case 'look': return panel(s,e,u,'bare');
 case 'history': return panel(s,e,u,'hist');
 case 'moving': return panel(s,e,u,'hist');
 case 'forecast':return side(s,e,u,'predict',M(String.raw`\widehat{c}_t=2c_{t-3}-c_{t-6}`,'medium')+L('Forecast each center from its previous two readings.'));
 case 'pairing':return side(s,e,u,'slots',table(['','Left','Right'],[['Pairing 1',cell('A'),cell('B')],['Pairing 2',cell('B'),cell('A')]])+L('Each box must be used once.'));
 case 'costeq':classPhoto('',null);return H(s.title)+mb(M(String.raw`d_{ij}^{\mathrm{app}}=1-h_i^\top e_j`)+M(String.raw`C_{ij}=0.35\, d_{ij}^{\mathrm{motion}}+0.65\, d_{ij}^{\mathrm{app}}`)+M(String.raw`J_1=C_{AL}+C_{BR}\qquad J_2=C_{AR}+C_{BL}`)+L('h: earlier appearance; e: current crop. Motion distance is normalized by box scale.'));
 case 'now':return side(s,e,u,'proj',mat(e.assoc.C,e.assoc.assignment)+paircost(e.assoc.tot,e.assoc.assignment));
 case 'initial':return side(s,e,u,'truth',L('Cheaper: '+(e.assoc.assignment?'A→right':'A→left')+'.')+L('Release labels: <span class="teal">'+(e.anchorCols[0]===e.ids[0]?'A→left':'A→right')+'</span>.')+L('These labels are not new measurements of identity.'));
 case 'fork':classPhoto('',null);return H(s.title)+B('<div class="rule"><div><h2>Current association</h2>'+M(String.raw`\hat\pi_t=\operatorname*{argmin}_{\pi}\sum_i C_{i\pi(i)}`,'medium')+L('Use the same pairing in both forks.')+'</div><div><h2>Appearance memory</h2>'+M(String.raw`g_t\in\{\mathrm{write},\,\mathrm{hold}\}`,'medium')+L('Change only whether this observation is stored.')+'</div></div>');
 case 'gallery':classPhoto('',null);return H(s.title)+B(A.map((a,i)=>'<div class="tape"><b class="'+(i?'pink':'teal')+'">'+a+'</b>'+[-12,-9,-6,-3].map(z=>'<div class="crop-panel"><img src="'+e.crops[z][i]+'" alt="Track '+(i?'B':'A')+' history crop, offset '+z+'"><span>'+z+' frames</span></div>').join('')+'</div>').join(''));
 case 'update':classPhoto('',null);return H(s.title)+mb(M(String.raw`h_{\mathrm{hold}}=h`)+M(String.raw`h_{\mathrm{write}}=\frac{(1-\alpha)h+\alpha e}{\|(1-\alpha)h+\alpha e\|_2}`)+M(String.raw`\alpha=0.65`,'medium'))+angle(D.cases.main);
 case 'confidence':return side(s,e,u,'slots',M(String.raw`m=\frac{|J_1-J_2|}{(J_1+J_2)/2}`,'medium')+L('Pairing margin: <span class="em">'+F(e.margin*100,2)+'%</span>')+L('Held if margin &lt;5% or box IoU &gt;25%.')+L('Here: hold appearance, keep the current match.'));
 case 'later':return panel(s,e,u,'query','Same two boxes after 12 frames. Nothing was written between these readings.');
 case 'compare':return side(s,e,u,'query',table(['Memory','A→left','A→right'],[['Hold',cell(F(dock(e,u).keep.s[0])),cell(F(dock(e,u).keep.s[1]))],['Write',cell(F(dock(e,u).put.s[0])),cell(F(dock(e,u).put.s[1]))]])+L('Which pair has lower total appearance distance?'));
 case 'slider':return side(s,e,u,'query','<div id="memo-rows"></div><div class="slider-panel"><label for="memory-weight">New crop weight α</label><input id="memory-weight" type="range" data-guilloche="c2" min="0" max="1" step=".01" value=".65"><div id="memo-value"></div></div>');
 case 'choose':return side(s,e,u,'query',L('Commit only if the cost gap is at least 0.035.')+table(['Memory','Gap'],[['Hold',cell(F(dock(e,u).keep.margin))],['Write',cell(F(dock(e,u).put.margin))]])+chooseHTML('main',['Both decide','One decides','Neither decides']));
 case 'caseout':return side(s,e,u,'query',table(['Memory','12 frames','24 frames'],[['Hold',cell(rr[e.probes[1].keep.result],cls(e.probes[1].keep.result)),cell(rr[e.probes[2].keep.result],cls(e.probes[2].keep.result))],['Write',cell(rr[e.probes[1].put.result]),cell(rr[e.probes[2].put.result])]])+L('The wrong current assignment was identical in both forks.'));
 case 'rule':classPhoto('',null);return H(s.title)+B(table(['Later read','Operational definition'],[['<span class="teal">Annotated-correct</span>',cell('Sufficient gap; both assignments agree with labels.')],['<span class="red">Annotated-wrong</span>',cell('Sufficient gap; the chosen pairing disagrees.')],['Unresolved',cell('Gap below 0.035; no identity call.')]],true));
 case 'split':classPhoto('',null);return H(s.title)+B('<div class="rule"><div><h2>Two calibration clips</h2>'+num(D.calibration.episodes+' eligible episodes')+L('Choose the gate using only these rows.')+'</div><div><h2>Four held clips</h2>'+num(D.test.episodes+' eligible episodes')+L('Three later probes each. Same bay and camera.')+'</div></div>')+N('All sampled boxes exist at all eight instants; no test of a fully hidden fish returning.');
 case 'counts':classPhoto('',null);{const z=D.test.scores;return H(s.title)+heldBars(z)+N('1,608 later pair probes, not 1,608 independent recordings. This simple gate did not improve the aggregate.');}
 case 'riskhold':case 'riskshow':{
  classPhoto('',null);const z=D.test.scores, reveal=s.kind==='riskshow', rows=[['Always write',z.always],['Selective gate',z.gate],['Never write',z.never]];
  const get=([name,x])=>{const n=x.correct+x.wrong+x.unresolved, called=x.correct+x.wrong;
    return [name,cell(called.toLocaleString()+' / '+n.toLocaleString()),cell(x.wrong),cell(x.unresolved,'muted'), ...(reveal?[cell(F(100*called/n,1)+'%'),cell(F(100*x.wrong/called,1)+'%')]:[])];};
  return H(reveal?'Calling less did not reduce the error rate.':'Which policy made fewer errors per call?')+
    B(table(['Write policy','Answered','Wrong','Unresolved',...(reveal?['Coverage','Error in answers']:[])],rows.map(get),true))+
    N(reveal?'Denominator for error is answered probes; coverage is answered ÷ all probes. The comparison is descriptive.':'Hold the 1,608-probe cohort fixed. Pick a denominator before comparing policies.');
 }
 case 'wrongfits':classPhoto('',null);return H(s.title)+B(table(['On 536 held episodes','Number'],[['Gate withheld write',cell('9')],['Incorrect initial associations',cell('2')],['Incorrect initial associations blocked',cell('0','fail')]],true))+N('Low margin and overlap flag ambiguity; neither detects every error.');
 case 'qa':classPhoto('',null);return H(s.title)+B(table(['Held set after label sanity checks','Correct','Wrong','Unresolved'],[['Write every time',cell('854'),cell('78'),cell('664')],['Use the gate',cell('851'),cell('79'),cell('666')]],true))+N('532 episodes after excluding near-duplicate boxes or extreme short-time jumps. Direction unchanged.');
 case 'register0':classPhoto('',null);return H(s.title)+B(table(['Same labeled frame','Cost margin','5% gate'],[['Registered archive MP4',cell('4.58%'),cell('Hold','winner')],['Exact annotated PNG',cell('8.53%'),cell('Write','fail')]],true))+N('Pairing is unchanged. The gate, not the fish identity, flips under the decoder and preprocessing change.');
 case 'amt0':classPhoto('',null);return H(s.title)+B(table(['MFT25, fixed detections','HOTA ↑','AssA ↑'],[['All matched writes',cell('47.973'),cell('33.189')],['Stage + geometry / appearance',cell('51.367'),cell('37.968')],['Add crowd freeze',cell('53.473','winner'),cell('41.112','winner')]],true))+N('AquaMambaTrack (2026), Table 5. Their encoder and gate; not this lecture’s lab.');
 case 'amt1':classPhoto('',null);return H(s.title)+B(table(['MFT25, score threshold 0.15','HOTA ↑','Identity switches ↓'],[['SU-T with ReID',cell('49.502'),cell('381','winner')],['AquaMambaTrack',cell('53.473','winner'),cell('507')]],true))+N('AquaMambaTrack, Table 2. A better aggregate score does not promise fewer switch events.');
 case 'amt2':classPhoto('',null);return H(s.title)+B('<div class="rule"><div><h2>One marked event</h2>'+L('Figure 13: a locally successful short recovery in SN-013.')+'</div><div><h2>Whole sequence</h2>'+L('SN-013 is among the aggregate losses against SU-T with ReID.')+L('Eight paired sequences did not establish general superiority.')+'</div></div>')+N('Same original research, different units of analysis.');
 case 'twoViews':classPhoto('',null);return H(s.title)+mb(M(String.raw`u_1\leftrightarrow u_2\quad\xrightarrow{\mathrm{triangulate}}\quad X`)+M(String.raw`r_i=\|\Pi_i(X)-u_i\|_2`)+L('TrackFish3D uses calibrated, synchronized views and reprojection consistency, not access to a hidden single-view label.')+L('3D-ZeF: 81.1% 3D MOTA vs 77.4% for the best geometry-only baseline in that paper.'));
 case 'transfer1':return panel(s,e,u,'locator');
 case 'transfer2':return side(s,e,u,'slots',L('Same accepted pairing in both forks.')+L('Margin: <span class="nums">'+F(e.margin*100,1)+'%</span>')+L('Box IoU: <span class="nums">'+F(e.overlap*100,1)+'%</span>')+chooseHTML('transfer',['Write','Hold']));
 case 'transfer3':{const p=dock(e,u);return side(s,e,u,'query',table(['Memory','Gap','Read'],[['Hold',cell(F(p.keep.margin)),cell(rr[p.keep.result],cls(p.keep.result))],['Write',cell(F(p.put.margin)),cell(rr[p.put.result])]])+L('One held recording, 24 frames later.'));}
 case 'backfire':return side(s,e,u,'slots',L('Another close approach.')+L('Box IoU '+F(e.overlap*100,1)+'%. Earlier gate: hold.')+chooseHTML('cost',['Hold still helps','It can hurt','No way to tell yet']));
 case 'backfire2':return side(s,e,u,'query',table(['Memory','Correct','Unresolved'],[['Hold',cell('0'),cell('3')],['Write',cell('3','good'),cell('0')]])+L('Registered video. Exact PNG check: write 3/3; hold 1/3.'));
 case 'close':return panel(s,e,u,'query','A match may be usable now without being reliable enough to teach the next match.');
 case 'refs':classPhoto('',null);return H(s.title)+'<div class="refs"><div id="refs"></div><p class="credit">Underwater images and annotations: SFISHTRACK, Sánchez Cano et al., CC BY 4.0. Video frames decoded, downscaled and cropped; overlays and analysis are new. No MFT25 or TrackFish3D images are redistributed.</p></div>';
 default:throw Error(s.kind);
 }
}
function show(n,opt={}){
 n=Math.max(0,Math.min(S.length-1,Number(n)));if(!Number.isInteger(n))return;
 const before=at,s=S[n], old=S[before];
 if(!opt.replay&&n===0&&before===0&&canon)return;
 // CSS transitions continue from the computed rect if arrow travel is interrupted.
 animations.forEach(x=>x.cancel());animations=[];
 if(opt.seek){car.style.transition='none';}
 at=n;stage.dataset.pos=n+1;where.innerHTML=render(s);
 if(opt.seek){void car.offsetWidth;car.style.removeProperty('transition');}
 const moving=[old.kind,s.kind].every(x=>['cover','look'].includes(x));
 if(!paused&&!opt.seek&&!moving&&!matchMedia('(prefers-reduced-motion: reduce)').matches)animations.push(where.animate([{opacity:0.25},{opacity:1}],{duration:155,easing:'ease-out'}));
 where.querySelectorAll('[data-tex]').forEach(x=>katex.render(x.dataset.tex,x,{displayMode:true,throwOnError:true}));
 const refs=document.querySelector('#refs');if(refs)TalkSources.render(refs,TalkSources.collect(S),{columns:2});
 const ctl=document.querySelector('#memory-weight');
 if(ctl){
  function upd(){const v=ctl.valueAsNumber,e=D.cases.main,p=dock(e,12),y=e.assoc.assignment?e.new.slice().reverse():e.new;
   const hh=e.old.map((a,i)=>U(a.map((q,j)=>(1-v)*q+v*y[i][j])));
   const ss=Sm(C(hh,p.e)),g=Math.abs(ss[0]-ss[1]),sel=g<.035?'Unresolved':ss[0]<ss[1]?'A→left':'A→right';
   document.querySelector('#memo-rows').innerHTML=paircost(ss,g<.035?null:+(ss[1]<ss[0]));
   document.querySelector('#memo-value').textContent='α '+F(v,2)+'; turn '+F(phi(e,v),1)+'°; gap '+F(g)+'; '+sel;
   ctl.setAttribute('aria-valuetext',F(v,2)+', '+sel);
  }
  ctl.addEventListener('input',upd);ctl.addEventListener('keydown',x=>{if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(x.key))x.stopPropagation();});upd();
 }
 where.querySelectorAll('button[data-c]').forEach(b=>b.addEventListener('click',()=>{choices[b.dataset.c]=b.dataset.v;where.querySelectorAll('button[data-c]').forEach(q=>q.setAttribute('aria-pressed',q===b));}));
 live.textContent=s.title;nav.update(n);const h='#'+String(n+1).padStart(2,'0');canon=h;
 if(location.hash!==h)history.replaceState(null,'',h);
 window.dispatchEvent(new CustomEvent('fish-position',{detail:{n,title:s.title}}));
}
const nav=ProjectionControls.mount({count:S.length,goTo:n=>show(n,{seek:document.activeElement?.type==='range'}),replayAtEnd:true});document.querySelector('.projection-seek input').dataset.guilloche='off';
function replay(){
 if(at===1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){car.style.transition='none';car.className='cover';void car.offsetWidth;car.style.removeProperty('transition');show(1,{replay:true});}
 else show(at,{replay:true});
}
function toggle(){
 const xs=[...document.getAnimations()].filter(x=>x.effect?.target===car||x.effect?.target===where);
 if(paused){xs.forEach(x=>x.play());paused=false;}else{xs.forEach(x=>x.pause());paused=true;}
 stage.dataset.paused=paused?'true':'false';
}
document.addEventListener('keydown',e=>{
 if(['A','INPUT','BUTTON'].includes(document.activeElement?.tagName)&&['Enter',' ','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 let q=null;switch(e.key){case 'ArrowRight':case 'PageDown':case ' ':q=at+1;break;case 'ArrowLeft':case 'PageUp':q=at-1;break;case 'Home':q=0;break;case 'End':q=S.length-1;break;case 'r':case 'R':e.preventDefault();replay();return;case 'p':case 'P':e.preventDefault();toggle();return;}
 if(q!==null){e.preventDefault();show(q);}
});
window.addEventListener('hashchange',()=>{if(location.hash!==canon)show(Number(location.hash.slice(1))-1,{seek:true});});
Object.assign(window,{FISHTALK:{show,scenes:S,replay,toggle,get at(){return at}}});
show(/^#\d+$/.test(location.hash)?Number(location.hash.slice(1))-1:0,{seek:true});
})();
