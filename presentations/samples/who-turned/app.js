(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'),surface=$('plate'),g=surface.getContext('2d'),page=$('page');
const scene=RotationScene,lab=RotationLab,units=Rigid,real=SofaEvidence;
const slides=[1,2,3,4,23,24,25,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22];
const source=['Schöps, Sattler and Pollefeys, ETH3D sofa_shake, BAD SLAM (CVPR 2019)\nReal RGB-D training capture. CC BY-NC-SA 4.0.','https://eth3d.ethz.ch/slam_datasets'];
const format=['ETH3D SLAM documentation\nAligned depth, pinhole intrinsics and camera-to-world mocap conventions','https://eth3d.ethz.ch/slam_documentation'];
const reproduce=['ETH3D credit, exact frames, and processed evaluation data','data-credits.html'];
const sceneTitles=Object.freeze(["Who Turned?","A camera take","Two world histories","The fixed rack","What point did we follow?","Anchor and time","One fit for both plates?","Two independent knobs","Why the complex sum works","A rotation in space","An exact fit, with support","Three marks survive","Zero can hide a dimension","An ambiguous reappearance","A perfect wrong match","TAPIP3D tests the frame","TrackCraft3R tests the address","MoSE3 tests tracks and rigidity","Would you issue this pose?","Error among issued poses","A perfect fit can rotate the wrong world.","References and credits","Did the sofa turn?","Measure in a fixed world","Keep the rejected pairs"]);
const references=Object.freeze([["Synthetic rotation study\nExact tracks, frozen policies and held-out generator","experiment.js"],["Zhang et al., TAPIP3D (NeurIPS 2025)\n§3, §4.2/Table 5: persistent coordinates and neighborhood attention","https://arxiv.org/html/2504.14717v2"],["Nam et al., TrackCraft3R (NeurIPS 2026)\n§4, Tables 3–4, Appendix C: where, what, and when","https://arxiv.org/html/2605.12587"],source,format,reproduce,["Cheng et al., MoSE3 (NeurIPS 2026 Spotlight)\n§3, Table 3, Appendices A.2 and C: tracks and rigidity with weighted Horn","https://arxiv.org/html/2610.03716"],["Horn, Closed-form solution of absolute orientation (JOSA A, 1987)\n§§2B, 3E–H and 4; Appendix A3: centroiding and quaternion eigensolution","https://people.csail.mit.edu/bkph/papers/Absolute_Orientation.pdf#page=3"],["MoSE3 author project page\nNeurIPS spotlight listing and illustrated method","https://mose3-tracker.github.io/"]]);

const media=matchMedia('(prefers-reduced-motion: reduce)');const still=new URLSearchParams(location.search).has('still');
const reduced=()=>media.matches||still;
const hidden=['clock','lab','rail','vote','sources','capture','realAudit'];
const ease=x=>Math.max(0,Math.min(1,x))**2*(3-2*Math.max(0,Math.min(1,x)));
const base={camera:true,weight:1,twist:60,offset:0,clock:1,vote:null,audit:null,run:1,real:{record:real.featured}};
const colors=['gold','mint','rose','red'];
const nav=ProjectionControls.mount({count:slides.length,goTo:i=>seek(i+1,document.activeElement!==document.querySelector('.projection-seek input')),replayAtEnd:true});
const num=(x,p=2)=>Number(x).toFixed(p).replace(/^-/,'−');
const pct=x=>Math.round(x*100)+'%';
const choice=id=>$(id)?.getAttribute('aria-pressed')==='true';
const tex=(s,k='')=>'<div class="math '+k+'">'+katex.renderToString(s,{throwOnError:true,strict:'ignore'})+'</div>';
const head=(s,k='')=>'<h1 class="top '+k+'">'+s+'</h1>';
const bottom=(s,k='')=>'<div class="bottom '+k+'">'+s+'</div>';
const col=(q,k='')=>'<div class="stack '+k+'">'+q+'</div>';
const label=s=>'<div class="label">'+s+'</div>';
const small=s=>'<div class="smalltext">'+s+'</div>';
const read=(s,k='')=>'<span class="reading '+k+'">'+s+'</span>';
const count=(s,value,k='')=>'<div class="stack">'+label(s)+read(value,k)+'</div>';
const two=(a,b)=>'<div class="counters">'+a+b+'</div>';
const titleID=n=>slides[n-1];
const percent=(x,y)=>x+'/'+y;
const elected=lab.cohort(true);
const useRe=new Set([2,3,4,11]);
// Keep each selected table cell beside a zero-based bar in that study’s units.
function paper(scope,metric,limit,groups,unit=''){
 const track=(value)=>'<span aria-hidden="true" style="display:block;height:20px;background:#d7ded9">'+
   '<span style="display:block;height:100%;background:#26766a;width:'+(100*Number(value)/limit)+'%"></span></span>';
 const group=([condition,rows])=>'<tbody><tr><th scope="col" style="font-size:30px">'+condition+'</th>'+
   '<th scope="col" aria-label="Scale"><span aria-hidden="true" style="display:flex;justify-content:space-between;font-weight:400;color:#515a54">'+
   '<span>0'+unit+'</span><span>'+limit+unit+'</span></span></th><th scope="col" class="value">'+metric+'</th></tr>'+
   rows.map(([item,value])=>'<tr><th scope="row" style="font-size:32px;font-weight:400">'+item+'</th>'+
     '<td>'+track(value)+'</td><td class="value">'+value+unit+'</td></tr>').join('')+'</tbody>';
 return '<section class="paper" style="top:50%;transform:translateY(-54%);min-height:0;padding:32px 47px">'+
   '<table style="table-layout:fixed"><caption style="text-align:left;font-size:36px;font-weight:600;padding:0 15px 14px">'+scope+'</caption>'+
   '<colgroup><col style="width:44%"><col><col style="width:14%"></colgroup>'+groups.map(group).join('')+'</table></section>';
}
const matte=(t,k='')=>'<div class="heads '+k+'">'+t+'</div>';
function auditSofa(){
 const record=real.featured,z=record.observations,w=z.map(v=>v.weight);
 const fit=(x,y)=>units.fit3(z.map(p=>p[x]),z.map(p=>p[y]),w);
 const C=fit('x_cam','y_cam'),W=fit('x_world','y_world'),eye=units.eye(3);
 const err=(f,x,y)=>units.rms(z.filter(v=>v.role==='heldout').map(v=>units.sub(v[y],units.gyro(f.R,f.t,v[x]))));
 const raw_deg=units.relativeAngle(C.R,eye),world_deg=units.relativeAngle(W.R,eye);
 const ec=err(C,'x_cam','y_cam'),ew=err(W,'x_world','y_world');
 const angleDifference=Math.max(Math.abs(raw_deg-record.raw_deg),Math.abs(world_deg-record.world_deg));
 const validationDifference=Math.max(Math.abs(ec-ew),Math.abs(ew-record.heldoutRMSE_m));
 return {raw_deg,world_deg,heldoutRMSE_m:ew,angleDifference,validationDifference,agreement:angleDifference<1e-7&&validationDifference<1e-9};
}
function cases(){
 const pairs=real.pairs;
 const countIssued=rows=>rows.filter(z=>z.status==='ok').length+' of '+rows.length;
 return '<section class="paper" style="top:82px;min-height:0"><table>'+
 '<caption style="font-size:37px;text-align:left;padding:0 15px 16px;font-weight:600">Frames four steps apart in the static ETH3D sofa scene</caption>'+
 '<thead><tr><th scope="col">Frames</th><th scope="col">Evidence</th><th class="value" scope="col">Camera fit</th><th class="value" scope="col">World fit</th></tr></thead><tbody>'+
 pairs.map(z=>'<tr><td>'+z.frame[0]+' → '+z.frame[1]+'</td><td>'+(z.status==='ok'?z.fitN+' fit tracks, '+z.evalN+' held out':z.status==='mocap_gap'?'Gap in motion capture':'Too few tracks ('+z.nDepth+')')+'</td><td class="value">'+(z.status==='ok'?num(z.raw_deg,3)+'°':'—')+'</td><td class="value">'+(z.status==='ok'?num(z.world_deg,3)+'°':'—')+'</td></tr>').join('')+
 '</tbody></table><p style="font-size:31px;margin:25px 15px 0"><strong>'+countIssued(pairs)+' held-back pairs yielded a pose.</strong> At eight frames apart, '+countIssued(real.earlier)+' different pairs did.</p></section>';
}
function validation(){
 const rows=[['worldA','Every part-only fit'],['residual','Residual check'],['geometry','Residual + geometry'],['evidence','Add frame and ID checks']];
 const columns='grid-template-columns:355px 1fr 119px 317px';
 return '<section class="validation" style="top:132px"><div class="result" style="'+columns+';font-weight:600">'+
   '<span>Checks</span><span>'+elected.summary.worldA.total+' held-out simulations</span>'+
   '<span style="text-align:right">Issued</span><span style="text-align:right">Wrong among issued</span></div>'+
 rows.map(([k,l])=>{
  const a=elected.summary[k], cells=Array.from({length:a.total},(_,i)=>'<i class="'+(i<a.bad?'bad':i<a.issued?'ok':'held')+'"></i>').join('');
  const summary='Issued '+a.issued+' of '+a.total+' poses; '+a.bad+' of '+a.issued+' issued poses exceeded five degrees.';
  return '<div class="result" style="'+columns+'"><span>'+l+'</span><span class="tape" role="img" aria-label="'+summary+'">'+cells+'</span><strong>'+a.issued+'/'+a.total+'</strong><strong>'+a.bad+'/'+a.issued+'</strong></div>';
 }).join('')+
 '<div class="key" style="margin-left:375px"><span class="red">Rotation error &gt; '+lab.LOCK.badAngle+'°</span><span class="mint">Within '+lab.LOCK.badAngle+'°</span><span>Withheld</span></div>'+
 '<p class="fault" style="color:inherit;margin-top:55px">In <span style="color:var(--gold)">all six wrong poses</span> that passed every check, the rack moved as one piece.</p></section>';
}
function html(n,s){
 switch(n){
 case 1:return '<h1 class="hero">Who<br>Turned?</h1>';
 case 2:return head('Did the plate turn in the world?','small');
 case 3:return head('Two world histories, one sensor trace','small');
 case 4:return head('The fixed rack','small')+col(tex(String.raw`x_c=dK^{-1}[u,v,1]^\mathsf{T}`,'large')+tex(String.raw`x_w=R_c^\mathsf{T}(x_c-b_c)`,'large')+
   small('Camera orientation and translation come from independent reference evidence.'),'mid');
 case 23:return head('Did the sofa turn?')+bottom('Two frames of a real RGB-D capture','');
 case 24:{
   const a=s.audit||real.featured;
   const note=s.audit?(a.agreement?'Offline Horn matches stored SVD within 10⁻⁷°; same '+num(a.heldoutRMSE_m*1000)+' mm held-out RMSE.':'Numerical rerun disagreeing with stored values; check the paired observations.'):'180 seeds → 30 checked → 28 depth pairs (19 fit, 9 reserved); same '+num(a.heldoutRMSE_m*1000)+' mm held-out RMSE.';
   return head('The sofa is the static reference','small')+
    '<div class="bottom higher">'+two(count(s.audit?'Horn: separate camera frames':'Separate camera frames',num(a.raw_deg,3)+'°','rose'),count(s.audit?'Horn: common mocap frame':'Common mocap frame',num(a.world_deg,3)+'°','mint'))+'</div>'+
    '<div class="bottom" style="top:811px;font-size:26px">'+note+'</div>';
 }
 case 25:return cases();
 case 5:return head('Which mark is the original one?','small');
 case 6:return head('Same anchor, new timestamp','small')+bottom(tex(String.raw`P_j(t_j) \quad\longrightarrow\quad P_0(t_j)`,'large').replace('class="math large"','class="math large" style="display:inline-block;margin-left:-570px;"'));
 case 7:return head('One fit for both plates?','small')+col(matte('All eight tracks agree on their identities.')+small('Do they agree on one rigid motion?'),'mid');
 case 8:{
  const f=lab.planarFit(s.camera,s.weight).fit;
  return head('Two knobs, two failure modes','small')+col(two(count('Fitted rotation',num(f.angle,3)+'°'),count('Support RMSE',num(f.err,4),'mint'))+small('Four points on each plate. First plate weights stay at 1.'),'mid')
 }
 case 9:return head('The complex correlation','small')+col(tex(String.raw`t=\mu_y-q\mu_x,\quad |q|=1`,'large')+tex(String.raw`C=\sum_i w_i(y_i-\mu_y)\overline{(x_i-\mu_x)}`,'small rose')+
   tex(String.raw`E(q)=E_0-2\operatorname{Re}(\overline q C)`)+tex(String.raw`q=\frac{C}{|C|}\quad(C\ne0)`,'gold')+small('If C is zero, no unique best angle.'),'wide');
 case 10:return head('From the plane to space','small')+col(tex(String.raw`\Sigma=\sum_i w_i(x_i-\mu_x)(y_i-\mu_y)^\mathsf{T}`,'small')+
   tex(String.raw`H=\begin{pmatrix}\operatorname{tr}\Sigma&v^\mathsf{T}\\v&\Sigma+\Sigma^\mathsf{T}-\operatorname{tr}(\Sigma)I\end{pmatrix}`,'small')+
   tex(String.raw`v=(\Sigma_{23}-\Sigma_{32},\,\Sigma_{31}-\Sigma_{13},\,\Sigma_{12}-\Sigma_{21})^\mathsf{T}`,'small')+
   tex(String.raw`q=\underset{\|q\|=1}{\arg\max}\;q^\mathsf{T}Hq`,'gold')+small('Choose the eigenvector for the largest algebraic eigenvalue.'),'wide tight');
 case 11:return head('A proper rigid fit','small')+col(tex(String.raw`q=(.891,\ .177,\ .277,\ .313)`,'large')+
   tex(String.raw`t=\mu_y-R(q)\mu_x`)+two(count('Rotation angle',num(scene.S.theta,0)+'°'),count('Top eigenvalue gap',num(scene.S.fit.e[0]-scene.S.fit.e[1],3),'mint'))+small('The five weighted points agree to rounding.'),'wide');
 case 12:return head('Three marks survive','small')+col(matte('Report a full 3D orientation?')+small('The three tracks match and the fit residual is zero.'),'mid');
 case 13:{
  const r=lab.rail(s.twist,s.offset);
  return head('Twist hidden by the rail','small')+col(tex(String.raw`\Delta=2r\left|\sin(\theta/2)\right|`,'large')+two(count('Candidate separation',num(r.chord,3)),count('Endpoint tolerance',num(r.tolerance,3),'mint'))+
   small(r.chord<=2*r.tolerance?'The endpoint tolerance discs can overlap.':'The endpoint tolerance discs separate.'),'tight');
 }
 case 14:return head('Can the marks tell us which was which?','small');
 case 15:return head('Both assignments fit. Only one is true.','small')+bottom('90° rotation error with a zero fit residual');
 case 16:return paper('TAPIP3D on LSFOdyssey with supplied depth and poses','AJ<sub>3D</sub> ↑',100,[
   ['3D position and visibility',[
     ['Pixels + depth','63.4'],['Camera XYZ','67.1'],['World XYZ','70.7']]],
   ['Attention in world coordinates',[
     ['Point to neighborhood','62.1'],['Neighborhood to neighborhood','70.7']]]]);
 case 17:return paper('TrackCraft3R mean tracking scores','AJ ↑',1,[
   ['Frozen VAE with ViPE across benchmarks',[
     ['No first-frame anchor','0.5135'],['No target-time RoPE alignment','0.4450'],['Full model','0.5609']]],
   ['Synthetic scenes only, no retraining',[
     ['DA3 depth and poses','0.6005'],['Ground-truth depth and poses','0.7649']]]]);
 case 18:return paper('MoSE3 per-pixel poses on iTACO with reduced training','RRE ↓',40,[
   ['Relative rotation error',[
     ['Track-only with nearest neighbors','31.11'],['Track-only with rigid grouping','24.30'],['Joint training with the same grouping','17.27']]]],'°');
 case 19:return head('Would you issue this pose?','small')+col(label('Held-back synthetic fixture')+small('Independent camera checks and tag checks passed.')+
   two(count('Fit RMSE',num(scene.U.fitA.err,3)),count('Second spread ratio',num(scene.U.fitA.spread,4),'mint'))+small('What evidence would you request next?'),'case');
 case 20:return validation();
 case 21:return '<h1 class="hero" style="font-size:75px;top:305px">A perfect fit<br>can rotate the<br>wrong world.</h1>';
 default:return '';
 }
}
let index=1,state={...base},shown=0,displayKey='',seq=null,anim=null,frame=0,heldAt=null,flow=0,lastPaintRun=0;
const data=(id,v,k)=>{$(id).value=String(v);$(id).setAttribute('aria-valuetext',k)};
function visible(n){
 for(const e of hidden)$(e).hidden=!((e==='clock'&&(n===5||n===6))||(e==='lab'&&n===8)||(e==='rail'&&n===13)||(e==='vote'&&(n===12||n===19))||(e==='sources'&&n===22)||(e==='capture'&&(n===23||n===24))||(e==='realAudit'&&n===24));
 surface.setAttribute('aria-label',sceneTitles[n-1]);
 for(const [id,on] of [['t1',state.clock===1],['t2',state.clock===2],['camera',!state.camera],['world',state.camera],['issue',state.vote==='issue'],['hold',state.vote==='hold'],['refit',!!state.audit]])$(id).setAttribute('aria-pressed',String(on));
 $('refit').textContent=state.audit?'Show stored SVD':'Refit with Horn';
 data('weight',state.weight,num(state.weight));$('weightValue').textContent=num(state.weight);
 data('twist',state.twist,state.twist+' degrees');$('twistValue').textContent=state.twist+'°';
 data('offset',state.offset,num(state.offset)+' scene units');$('offsetValue').textContent=num(state.offset);
}
function layer(n,s,alpha){
 const k=[n,s.clock,s.camera,s.weight,s.offset,s.twist,!!s.audit].join('/');
 if(k!==displayKey){
  page.innerHTML=html(n,s);displayKey=k;visible(n);
 }
 page.style.opacity=String(alpha);
 shown=n;
}
function paint(t=performance.now()){
 if(heldAt!==null)t=heldAt;
 let n=titleID(index),s=state,alpha=1,openingFlow=n===2?1:null;
 if(seq){
  const f=ease((t-seq.at)/seq.duration);
  if(seq.opening){
   n=2;openingFlow=seq.fromFlow+(seq.toFlow-seq.fromFlow)*f;
   s={...state,run:seq.toFlow===1?seq.from.run+(1-seq.from.run)*ease((f-.64)/.36):seq.from.run*(1-f)};
   const active=titleID(index);
   const old=seq.fromId;
   const a=active===1?(f<.46?old:1):(f<.46?1:active);
   scene.draw(g,n,s,openingFlow);layer(a,s,f<.46?1-f/.46:(f-.46)/.54);
   flow=openingFlow;lastPaintRun=s.run;stage.dataset.scene=String(active);stage.dataset.busy='true';return
  }
  if(f<.4){n=seq.fromId;s=seq.from;alpha=1-f/.4}
  else{alpha=Math.max(0,(f-.45)/.55)}
 }
 scene.draw(g,n,s,openingFlow);
 layer(n,s,alpha);flow=openingFlow??0;lastPaintRun=n===1?0:s.run;
 stage.dataset.scene=String(titleID(index));stage.dataset.busy=String(!!(seq||anim))
}
function queue(){if(!frame&&heldAt===null)frame=requestAnimationFrame(tick)}
function tick(t){
 frame=0;
 if(heldAt!==null)return;
 if(seq&&t>=seq.at+seq.duration){
  const go=seq.startMotion,n=titleID(index),wasOpening=seq.opening;seq=null;
  if(go&&!wasOpening)startMotion(n,t);
  if(wasOpening)state.run=1;
 }
 if(anim){
  const f=Math.max(0,Math.min(1,(t-anim.at)/anim.duration)),u=ease(f);
  if(anim.type==='run')state.run=u;
  else if(anim.type==='weight')state.weight=Math.round((f<.4?1-.7*ease(f/.4):f<.62?.3:.3*(1-ease((f-.62)/.38)))*100)/100;
  else if(anim.type==='offset')state.offset=Math.round((f<.43?.25*ease(f/.43):f<.68?.25:.25-.23*ease((f-.68)/.32))*100)/100;
  if(anim.type!=='run')visible(titleID(index));
  if(f>=1)anim=null;
 }
 paint(t);if(seq||anim)queue()
}
function startMotion(n,t=performance.now(),manual=false){
 if(reduced())return;
 if(useRe.has(n)){state.run=0;anim={type:'run',at:t,duration:n===2?1730:1590};queue()}
 else if(n===8&&manual){state.weight=1;anim={type:'weight',at:t,duration:5800};queue()}
 else if(n===13&&manual){state.twist=60;state.offset=0;anim={type:'offset',at:t,duration:5800};queue()}
}
function seeks(t){try{history.replaceState(null,'','#'+t)}catch{}}
function seek(t,animate=false){
 t=Math.round(Math.max(1,Math.min(slides.length,t===slides.length+1?1:t)));
 const old=titleID(index),prior={...state,run:lastPaintRun},priorFlow=flow,wasOpening=seq?.opening;
 index=t;const n=titleID(t);nav.update(t-1);seeks(t);
 const keepTime=[5,6].includes(old)&&[5,6].includes(n)?prior.clock:1;
 state={...base,clock:keepTime};seq=null;anim=null;heldAt=null;
 if(animate&&old!==n&&!reduced()){
  const opening=(old===1&&n===2)||(old===2&&n===1);
  if(!opening&&useRe.has(n))state.run=0;
  seq={opening,fromId:old,from:prior,fromFlow:wasOpening?priorFlow:old===1?0:(priorFlow||1),toFlow:n===1?0:1,at:performance.now(),duration:opening?1830:630,startMotion:useRe.has(n)};
  queue()
 }
 sync();paint();
}
function pause(){
 const now=performance.now();
 if(heldAt!==null){const dt=now-heldAt;if(seq)seq.at+=dt;if(anim)anim.at+=dt;heldAt=null;queue()}
 else if(seq||anim){heldAt=now;if(frame)cancelAnimationFrame(frame);frame=0}
 sync()
}
function status(){
 const n=titleID(index);
 if(n===24&&state.audit)return state.audit.agreement?'Offline Horn confirms the stored real-data fit.':'The two numeric fits differ.';
 if(n===8){const m=lab.planarFit(state.camera,state.weight).fit;return (state.camera?'Rack':'Sensor')+' rotation '+num(m.angle,3)+' degrees'}
 if(n===13)return 'Candidate endpoint separation '+num(lab.rail(state.twist,state.offset).chord,3);
 if(state.vote)return 'Vote recorded: '+(state.vote==='issue'?'issue pose':'hold pose');
 return ''
}
function sync(){
 $('status').textContent='Position '+index+' of '+slides.length+'. '+sceneTitles[titleID(index)-1]+'. '+status();
}
function adjust(id,k,value){
 $(id).addEventListener('click',()=>{
  if(!$(id).parentElement.hidden){state[k]=value;anim=null;paint();visible(titleID(index));sync()}
 })
}
$('refit').addEventListener('click',()=>{if(!$('realAudit').hidden){state.audit=state.audit?null:auditSofa();paint();visible(titleID(index));sync()}});
adjust('t1','clock',1);adjust('t2','clock',2);adjust('camera','camera',false);adjust('world','camera',true);adjust('issue','vote','issue');adjust('hold','vote','hold');
for(const [id,key] of [['weight','weight'],['twist','twist'],['offset','offset']]){
 $(id).addEventListener('pointerdown',()=>{anim=null;heldAt=null});
 $(id).addEventListener('input',()=>{
    if(!$(id).closest('#lab,#rail').hidden){anim=null;heldAt=null;state[key]=$(id).valueAsNumber;paint();visible(titleID(index));sync()}
 });
}
function replay(){
 if(reduced()){state.run=1;paint();sync();return;}
 seq=null;anim=null;heldAt=null;
 startMotion(titleID(index),performance.now(),true);paint();sync()
}
function key(e){
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key;
 if(k==='Escape'){e.target?.blur?.();return}
 if(e.target?.closest?.('input')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(k))return;
 if(e.target?.closest?.('input,button,a')&&(k==='Enter'||k===' '))return;
 const steps={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1};
 if(k in steps){e.preventDefault();seek(index+steps[k],true)}
 else if(k==='Home')seek(1);
 else if(k==='End')seek(slides.length);
 else if(k.toLowerCase()==='r')replay();
 else if(k.toLowerCase()==='p')pause();
}
function fitStage(){
 const a=Math.min(innerWidth/1600,innerHeight/900),q=Math.max(1,Math.min(2,a*devicePixelRatio));
 stage.style.transform='scale('+a+')';surface.width=Math.round(1600*q);surface.height=Math.round(900*q);g.setTransform(q,0,0,q,0,0);paint()
}
addEventListener('keydown',key);
addEventListener('resize',fitStage);
media.addEventListener('change',()=>{if(reduced()){seq=null;anim=null;state.run=1;paint()}});
addEventListener('hashchange',()=>{const k=Number(location.hash.slice(1));if(Number.isInteger(k)&&k>0&&k!==index)seek(k)});
TalkSources.render($('refs'),references,{columns:2});
document.fonts.ready.then(fitStage);
fitStage();seek(Number(location.hash.slice(1))||1);
window.WhoTurned=Object.freeze({seek,replay,pause,status:()=>({index,scene:titleID(index),shown,busy:!!(seq||anim),paused:heldAt!==null,realAudit:state.audit,values:{camera:state.camera,weight:state.weight,twist:state.twist,offset:state.offset,clock:state.clock,vote:state.vote,run:state.run},count:slides.length})});
})();

