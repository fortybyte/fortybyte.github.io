'use strict';
(() => {
const by = q=>document.querySelector(q), svg=by('#stage'), eq=by('#formula'), ctr=by('#controls'), refs=by('#references');
const D=window.STEREO, P=D.photo.MotorcycleE, Q=D.photo.PianoL, M=D.aggregate;
const C={bg:'#10191e',plate:'#16252a',line:'#395057',muted:'#b2c5c4',ink:'#eef3ee',teal:'#77dfd4',pink:'#efa0bd',yellow:'#ffd54a',red:'#ff8585',steel:'#889b9f',deep:'#0b1115'};
const source={
 data:['Middlebury Stereo datasets\nImage reuse terms and original credit','https://vision.middlebury.edu/stereo/data/'],
 paper:['Scharstein et al., high-resolution stereo\nGCPR 2014, §§3–5','https://www.cs.middlebury.edu/~schar/papers/datasets-gcpr2014.pdf'],
 bench:['Middlebury Stereo benchmark\nTraining pairs and quarter-resolution ground truth','https://vision.middlebury.edu/stereo/submit3/'],
 scene:['Middlebury v3 training metadata\nExposure, lighting and rectification variants','https://vision.middlebury.edu/stereo/submit3/datasets/training.php'],
 cen:['Zabih and Woodfill, Census\nECCV 1994, §2','https://courses.cs.duke.edu/spring06/cps296.1/handouts/Zabih%20Woodfill%201994.pdf'],
 illum:['Hirschmüller and Scharstein, radiometric differences\nTPAMI 2009, controlled exposures and lighting','https://doi.org/10.1109/TPAMI.2008.221'],
 confidence:['Hu and Mordohai (2012), TPAMI\n§3: cost-curve confidence and left–right agreement','https://mordohai.github.io/public/Hu_EvalutionOfConfidence_PAMI12fin.pdf#page=3'],
 calibration:['Middlebury Motorcycle-imperfect calibration\nUse f and principal-point offset divided by four for the 741×497 view','https://vision.middlebury.edu/stereo/data/scenes2014/datasets/Motorcycle-imperfect/calib.txt'],
 geometry:['Scharstein et al., Middlebury 2014 data\nCalibration file format and Z = baseline × f / (disparity + doffs)','https://vision.middlebury.edu/stereo/data/scenes2014/'],
 follow:['Poggi, Tosi and Mattoccia (2017), ICCV\n§§3–5: confidence and generalization on different stereo pipelines','https://openaccess.thecvf.com/content_ICCV_2017/papers/Poggi_Quantitative_Evaluation_of_ICCV_2017_paper.pdf#page=3'],
 fs:['Wen et al., FoundationStereo\nCVPR 2025, §§3.2–3.5','https://openaccess.thecvf.com/content/CVPR2025/papers/Wen_FoundationStereo_Zero-Shot_Stereo_Matching_CVPR_2025_paper.pdf']
};
const originalMeta=[
 ['Left–Right Consistency in Stereo',['data']],['Carry the photograph',['paper']],['Choose a left patch',['bench']],['Find a corresponding row',['scene']],['Move the disparity hypothesis',[]],['Freeze a forward winner',[]],['Search backward independently',[]],['Reveal the closed return',[]],['Reduce the cycle to algebra',[]],['A small cost table',[]],['Pairwise minima need not be physical',[]],['Ask an independent instrument',['paper']],['Reveal the observed error',['bench']],['What counts as eligible?',['bench']],['Coverage is retained over eligible',[]],['Risk is wrong over retained',[]],['What changes with a new score?',['cen','illum']],['Recompute the real witness',['cen']],['Vary the acceptance tolerance',[]],['Read the default rates',[]],['Restrict to the common set',[]],['Compare exposure with the geometry held',['scene','illum']],['New PianoL observation',['data','scene']],['Predict a second closed loop',[]],['Read the independent PianoL result',['bench']],['Transfer the population distinction',[]],['Why modern stereo aggregates costs',['fs']],['What context cannot certify',['fs']],['A fresh decision',[]],['Show both compatible worlds',[]],['Return to the same pixel',[]],['References and credits',[]]
].map(([title,keys])=>({title,sources:keys.map(k=>source[k])}));
const stereoFlow=[0,1,2,3,4,5,'ambiguity','ambiguityAnswer',6,7,8,9,10,11,12,'depth','depthAnswer',13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31];
const extraStereo={ambiguity:['Does the winner stand alone?','confidence'],ambiguityAnswer:['A cost margin is not a calibrated probability','confidence'],depth:['What distance would the pitch imply?','calibration'],depthAnswer:['The scale of the wrong depth','calibration']};
const meta=stereoFlow.map(k=>typeof k==='number'?originalMeta[k]:({title:extraStereo[k][0],sources:[source[extraStereo[k][1]],source[k.startsWith('depth')?'geometry':'follow']]}));
const esc=x=>String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[k]));
const num=x=>Number(x).toLocaleString('en-US'), pc=x=>(100*x).toFixed(1)+'%', fixed=x=>Number(x).toFixed(2), lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), ease=t=>t*t*(3-2*t);
const T=(x,y,t,n=31,c=C.ink,a='start',w=400)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+c+'" text-anchor="'+a+'" font-weight="'+w+'">'+esc(t)+'</text>';
const R=(x,y,w,h,f=C.plate,s='none',sw=1,rx=8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
const L=(x,y,a,b,c=C.line,w=2,d='')=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>';
const O=(x,y,r,c,stroke='none',sw=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
const path=(d,c,w=3,dash='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
const G=(s,z)=>'<g opacity="'+clamp(z,0,1)+'">'+s+'</g>';
const heading=(t)=>T(72,75,t,47,C.ink,'start',600);
const marker=(x,y,c,r=11)=>O(x,y,r,C.deep,c,3)+O(x,y,3,c);
const ring=(x,y,c,r=15)=>O(x,y,r,'none',c,3)+L(x-r-7,y,x-r+5,y,c,2)+L(x+r-5,y,x+r+7,y,c,2)+L(x,y-r-7,x,y-r+5,c,2)+L(x,y+r-5,x,y+r+7,c,2);
function arrow(x,y,u,v,c=C.yellow,t=1,sw=4){
 const a=lerp(x,u,t),b=lerp(y,v,t), n=Math.hypot(a-x,b-y);
 if(n<1)return '';
 const dx=(a-x)/n,dy=(b-y)/n;
 return L(x,y,a,b,c,sw)+path('M'+(a-12*dx-6*dy)+' '+(b-12*dy+6*dx)+' L'+a+' '+b+' L'+(a-12*dx+6*dy)+' '+(b-12*dy-6*dx),c,sw);
}
const conf=(x,y,w,h,cx,cy,span)=>({x,y,w,h,cx,cy,span});
const mix=(a,b,t)=>Object.fromEntries(Object.keys(a).map(k=>[k,lerp(a[k],b[k],t)]));
const hero=conf(602,92,606,532,384,254,665), wide=conf(148,70,984,570,375,248,741);
const crop=conf(148,100,984,510,P.x,P.y,342);
const left=conf(75,136,540,304,P.x,P.y,222), right=conf(665,136,540,304,P.x-26,P.y,222);
const panelL=conf(70,133,550,265,P.x,P.y,204), panelR=conf(660,133,550,265,P.x-31,P.y,165);
const heldL=conf(70,133,550,287,Q.x,Q.y,186), heldR=conf(660,133,550,287,Q.x-35,Q.y,178);
function place(r,x,y){
 const scale=r.w/r.span, sh=r.h/scale;
 return [r.x+(x-(r.cx-r.span/2))*scale,r.y+(y-(r.cy-sh/2))*scale];
}
function image(r,name,side,tag=''){
 const p=D.photo[name], f=r.w/r.span, sh=r.h/f, a=r.cx-r.span/2,b=r.cy-sh/2;
 return '<svg x="'+r.x+'" y="'+r.y+'" width="'+r.w+'" height="'+r.h+'" viewBox="'+a+' '+b+' '+r.span+' '+sh+'" overflow="hidden"><rect x="'+a+'" y="'+b+'" width="'+r.span+'" height="'+sh+'" fill="'+C.deep+'"/><image href="media/'+name+'-'+side+'.jpg" x="0" y="0" width="'+p.width+'" height="'+p.height+'" preserveAspectRatio="none"/></svg>'+R(r.x,r.y,r.w,r.h,'none',C.line,2,0)+(tag?T(r.x,r.y-20,tag,26,C.muted):'');
}
function mark(r,x,y,c){return ring(...place(r,x,y),c,13)}
function stripe(r,y,c){const [,v]=place(r,r.cx,y);return L(r.x+1,v,r.x+r.w-1,v,c,2,'7 8')}
function conn(a,b,c,k){return arrow(a[0],a[1],b[0],b[1],c,k,4)}
function pair(name,mode,trial=0,showTruth=false,activation=1,rA=panelL,rB=panelR){
 const p=D.photo[name], m=p.methods[mode]; const y=p.y;
 let s=image(rA,name,0,'Left camera')+image(rB,name,1,'Right camera')+
  stripe(rA,y,C.steel)+stripe(rB,y,C.steel)+mark(rA,p.x,y,C.teal);
 const x=p.x-trial, [a,b]=place(rB,x,y);
 s+=mark(rB,x,y,C.yellow);
 if(showTruth){const [u,v]=place(rB,p.x-p.truth,y);s+=L(u,v-29,u,v-12,C.teal,3)+marker(u,v,9,C.teal)+T(u,v-40,'Reference',23,C.teal,'middle',600)}
 if(activation<0){
  const sta=place(rB,m.xr,y), fin=place(rA,m.ret,y);
  s+=conn([sta[0],sta[1]+35],[fin[0],fin[1]+35],C.pink,-activation);
 }else if(activation>0){
  const sta=place(rA,p.x,y);
  s+=conn([sta[0],sta[1]+35],[a,b+35],C.yellow,activation);
 }
 return s;
}
function chart(curve,r,opt={}){
 const {x,y,w,h}=r,res=opt.max??Math.ceil(Math.max(...curve.filter(x=>x!==null))/5)*5, top=Math.max(res,.1);
 const X=d=>x+w*d/(curve.length-1), Y=s=>y+h-h*clamp(s/top,0,1);
 let s=R(x,y,w,h,'#111d23',C.line,1,0);
 for(const f of [0,.5,1]){
  let yy=Y(top*f); s+=L(x,yy,x+w,yy,C.line)+T(x-15,yy+6,Math.round(top*f),19,C.muted,'end');
 }
 for(const k of [0,Math.round((curve.length-1)/2),curve.length-1]){
  s+=L(X(k),y+h,X(k),y+h+6,C.steel)+T(X(k),y+h+26,k,19,C.muted,'middle');
 }
 s+=path(curve.map((a,i)=>a===null?'':(i===0?'M':'L')+X(i)+' '+Y(a)).join(' '),opt.color??C.teal,3);
 if(opt.value!==undefined){
  const v=clamp(opt.value,0,curve.length-1), n=Math.round(v), xx=X(v),cn=curve[n];
  if(cn!==null)s+=L(xx,y+2,xx,y+h,opt.mc??C.yellow,2,'3 7')+marker(xx,Y(cn),opt.mc??C.yellow,7);
 }
 s+=T(x,y-12,opt.label??'Mean absolute grayscale difference',22,C.muted);
 if(opt.xlabel)s+=T(x+w,y+h+26,opt.xlabel,19,C.muted,'end');
 return s;
}
const chartRow={x:135,y:459,w:1010,h:101};
const mainCost={x:132,y:205,w:1013,h:330};
function track(r,n,keep,red,showKeep,showRisk,method){
 const {x,y,w}=r,v=keep/n;
 let s=R(x,y,w,36,C.line,'none',0,2);
 if(showKeep)s+=R(x,y,w*v,36,method==='census'?C.pink:C.teal,'none',0,2);
 if(showRisk)s+=R(x,y,w*red/n,36,C.red,'none',0,2);
 return s;
}
function tiles(x,y,m,d='illum'){
 let s='';
 for(let j=0;j<m.length;j++)for(let i=0;i<m[j].length;i++){
  const z=m[j][i],q=Math.max(0,Math.min(240,z));s+=R(x+i*46,y+j*46,42,42,d==='illum'?'rgb('+q+','+q+','+q+')':(z?C.teal:C.line),'none',0,2);
 }
 return s;
}
const base=[[12,34,45],[24,60,50],[42,78,78]];
const bits=[[1,1,1],[1,0,1],[1,0,0]];
function riskTable(name,show=false,joint=false,coverage=false){
 const v=M[name], a=joint?v.intensity.joint:v.intensity.curve[1],b=joint?v.census.joint:v.census.curve[1];
 let s=heading(joint?'The same accepted pixels':'Accept: round-trip residual ≤ 1 px')+
  T(78,155,'Matching cost',27,C.muted)+T(510,155,'Retained',27,C.muted)+T(837,155,'Disparity error > 2 px',27,C.muted)+
  T(837,183,joint?'Same denominator':'Among each method’s retained pixels',20,C.muted);
 const row=(y,label,color,w)=>R(72,y-58,1135,122,C.plate,'none',0,0)+T(98,y+12,label,35,color,'start',600)+
   T(512,y+12,num(w.n),44,C.ink,'start',600)+T(838,y+12,show?pc(w.risk):'—',48,show?C.red:C.steel,'start',600);
 s+=row(255,'Intensity',C.teal,a)+row(410,'Census',C.pink,b);
 if(coverage){s+=T(512,551,pc(a.coverage)+' / '+pc(b.coverage),34,C.ink,'start',600)+T(512,588,'of all eligible pixels',24,C.muted)}
 if(joint)s+=T(98,622,'Same reference-valid left IDs, retained by both.',28,C.muted);
 return s;
}
function toy(n,answer,p){
 const a=n===1?[[1,5],[4,2]]:[[8,2],[3,9]], Ls=n===1?['A','B']:['U','V'],Rs=n===1?['X','Y']:['J','K'];
 let s=heading(n===1?'Four possible pairings':'What survives the two-way check?')+T(180,225,'Left',26,C.muted)+T(495,146,'Right',26,C.muted,'middle');
 for(let j=0;j<2;j++){
  s+=T(385+j*220,200,Rs[j],42,C.muted,'middle',600)+T(215,285+j*132,Ls[j],42,C.muted,'middle',600);
  for(let i=0;i<2;i++){
   const b=n===1?i===j:i!==j;
   s+=R(296+i*220,229+j*132,178,109,C.plate,answer&&b?C.yellow:C.line,answer&&b?4:1,4)+T(385+i*220,299+j*132,a[j][i],52,answer&&b?C.yellow:C.ink,'middle',600);
  }
 }
 if(answer){
  s+=G(T(752,270,'A consistent world',32,C.yellow,'start',600)+T(752,316,n===1?'A→X, B→Y':'U→K, V→J',31)+T(752,418,'Another possible world',32,C.pink,'start',600)+T(752,465,n===1?'A→Y, B→X':'U→J, V→K',31),p??1);
 }else s+=T(750,294,'Each side chooses',34,C.ink)+T(750,338,'its lowest-cost partner.',34,C.ink);
 s+=T(297,537,'Software-only cost table',24,C.muted);
 return s;
}
const equation={
 8:[[String.raw`x_R=x_L-d_f\quad\Longrightarrow\quad x_L^\prime=x_L-d_f+d_b`,640,240,42],[String.raw`e=|x_L^\prime-x_L|=|d_b-d_f|`,640,385,52]],
 11:[[String.raw`\mathrm{bad}_2=\mathbb{1}\{\,|d_f-d_{\rm ref}|>2\,\}`,640,457,42]],
 14:[[String.raw`\mathrm{coverage}=\frac{\#\,\mathrm{retained}}{\#\,\mathrm{eligible}}`,640,520,40]],
 15:[[String.raw`\mathrm{risk}=\frac{\#\,\mathrm{bad\ and\ retained}}{\#\,\mathrm{retained}}`,640,554,38]],
 16:[[String.raw`I_a<I_b\;\Longrightarrow\;g(I_a)<g(I_b)`,640,536,39]],
 20:[[String.raw`S_{\cap}= S_{\rm int}\cap S_{\rm cen}`,640,535,33]],
 27:[[String.raw`\operatorname*{argmin}_{d}\;C(x,y,d)\;\ne\;d_{\rm ref}\quad\text{in general}`,640,423,39]],
};
const openingTexts=(a=1)=>G(T(73,307,'Left–Right',68,C.ink,'start',600)+T(73,386,'Consistency',68,C.ink,'start',600)+T(73,464,'in Stereo',68,C.ink,'start',600),a);
let cur=0,target=0,locked=false,anim=null,frameReq=0,version=0,visual='',activeCtrl='',focusAt=-1;
const scenario={trial:24,tol:1};
function scene(i){
 let s='', ref=false;
 const a=P.methods.intensity,c=P.methods.census,m=Q.methods.intensity, q=M.MotorcycleE;
 switch(i){
 case 0: return image(hero,'MotorcycleE',0)+openingTexts();
 case 1: return image(wide,'MotorcycleE',0);
 case 2: return image(crop,'MotorcycleE',0)+mark(crop,P.x,P.y,C.teal);
 case 3: return pair('MotorcycleE','intensity',scenario.trial,false,0,left,right)+T(70,514,'Pick a right-hand patch.',35,C.ink,'start',600)+ring(850,501,C.yellow,10)+T(876,513,'Trial candidate',28,C.yellow);
 case 4: return pair('MotorcycleE','intensity',scenario.trial,false,0,conf(70,115,550,275,P.x,P.y,204),conf(660,115,550,275,P.x-28,P.y,165))+
   chart(a.forward,{x:135,y:429,w:1010,h:105},{value:scenario.trial,label:'Mean absolute difference'});
 case 5: return heading('Forward search')+chart(a.forward,mainCost,{value:a.d,label:'Mean absolute grayscale difference'})+
  T(140,617,'Chosen disparity',28,C.muted)+T(432,624,a.d+' px',52,C.yellow,'start',600)+T(762,615,'Is the return guaranteed?',33,C.ink,'start',600);
 case 6: return heading('Independent reverse search')+chart(a.reverse,mainCost,{color:C.pink,label:'Mean absolute grayscale difference'})+
  T(140,617,'Right center is fixed at x = '+a.xr,29,C.muted)+T(745,617,'Scan left centers',29,C.pink);
 case 7: return pair('MotorcycleE','intensity',a.d,false,-1)+
   T(115,506,'Left start',24,C.muted)+T(115,563,P.x,52,C.teal,'start',600)+
   T(503,506,'Right match',24,C.muted)+T(503,563,a.xr,52,C.yellow,'start',600)+
   T(892,506,'Left return',24,C.muted)+T(892,563,a.ret,52,C.pink,'start',600);
 case 8: return heading('What does the loop measure?')+T(640,550,'No reference disparity appears.',36,C.yellow,'middle',600);
 case 9: return toy(1,false);
 case 10: return toy(1,true);
 case 11: return image(conf(78,124,478,260,P.x,P.y,218),'MotorcycleE',0,'Passive stereo')+
   T(654,176,'Independent reference',44,C.ink,'start',600)+T(654,232,'Active structured light',30,C.teal,'start',600)+T(654,277,'Benchmark disparity',27,C.muted);
 case 12: return pair('MotorcycleE','intensity',a.d,true,-1)+
   T(73,500,'Round-trip residual',24,C.muted)+T(73,561,a.e+' px',53,C.teal,'start',600)+
   T(517,500,'Reference disparity',24,C.muted)+T(517,561,fixed(P.truth)+' px',53,C.teal,'start',600)+
   T(944,500,'Error',24,C.muted)+T(944,561,fixed(Math.abs(P.truth-a.d))+' px',53,C.red,'start',600);
 case 13: return heading('Which pixels count?')+T(110,203,'Finite interior reference values',28,C.muted)+
   track({x:110,y:248,w:1060},q.n,0,0,false,false,'intensity')+T(110,367,num(q.n),74,C.ink,'start',600)+T(110,425,'eligible positions',31,C.muted);
 case 14: return heading('How many do we keep?')+track({x:110,y:230,w:1060},q.n,q.intensity.curve[1].n,0,true,false,'intensity')+
   T(110,334,num(q.intensity.curve[1].n),56,C.teal,'start',600)+T(338,329,'retained',28,C.muted)+T(1167,334,pc(q.intensity.curve[1].coverage),56,C.yellow,'end',600);
 case 15: return heading('How many of those are wrong?')+track({x:110,y:210,w:1060},q.n,q.intensity.curve[1].n,q.intensity.curve[1].bad,true,true,'intensity')+
   T(110,321,num(q.intensity.curve[1].bad),53,C.red,'start',600)+T(347,317,'error > 2 px',29,C.muted)+T(1170,321,pc(q.intensity.curve[1].risk),59,C.red,'end',600)+
   T(110,391,num(q.intensity.curve[1].n)+' retained',32,C.teal,'start',600);
 case 16: return heading('Compare order, not brightness')+
   tiles(213,185,base)+tiles(566,185,base.map(a=>a.map(x=>Math.min(240,Math.round(x*2.7+18)))))+tiles(920,185,bits,'bits')+
   arrow(390,251,538,251,C.yellow)+arrow(748,251,891,251,C.yellow)+T(280,375,'Toy patch',25,C.muted,'middle')+T(633,375,'Brighter',25,C.muted,'middle')+T(985,375,'Same comparisons',25,C.muted,'middle')+T(640,448,'One bit per neighbor: darker than center.',30,C.ink,'middle');
 case 17: return pair('MotorcycleE','census',c.d,true,-1)+T(92,502,'Census disparity',28,C.pink)+T(414,507,c.d+' px',47,C.yellow,'start',600)+T(823,502,'Reference '+fixed(P.truth)+' px',31,C.teal);
 case 18: {
  const XX=u=>140+966*u,YY=u=>493-314*u;
  const risk=(curve,color)=>path(curve.map((v,j)=>(j===0?'M':'L')+XX(v.coverage)+' '+YY(v.risk)).join(' '),color,3);
  const k=q.intensity.curve[scenario.tol], a0=q.census.curve[scenario.tol];
  s=heading('Risk and coverage move separately')+T(140,155,'Error > 2 px among retained',22,C.muted);
  for(let n=0;n<3;n++){const f=n/2;s+=L(140,YY(f),1106,YY(f),C.line)+T(121,YY(f)+6,pc(f),20,C.muted,'end')+T(XX(f),523,pc(f),20,C.muted,'middle')}
  s+=risk(q.intensity.curve,C.teal)+risk(q.census.curve,C.pink)+marker(XX(k.coverage),YY(k.risk),C.teal,8)+marker(XX(a0.coverage),YY(a0.risk),C.pink,8)+
   T(223,122,'Intensity',25,C.teal,'start',600)+T(432,122,'Census',25,C.pink,'start',600)+T(645,551,'Coverage',22,C.muted,'middle');
  return s;
 }
 case 19: return riskTable('MotorcycleE',true,false,true);
 case 20: return riskTable('MotorcycleE',true,true,false);
 case 21: {
  const D0=M.Motorcycle,D1=M.MotorcycleE;
  return heading('Change exposure, not the scene')+image(conf(72,155,540,255,P.x-27,P.y,250),'Motorcycle',1,'Original right view')+
   image(conf(667,155,540,255,P.x-27,P.y,250),'MotorcycleE',1,'Changed exposure')+
   T(77,500,'Intensity risk',30,C.teal)+T(580,501,pc(D0.intensity.curve[1].risk),38,C.ink,'end',600)+T(1190,501,pc(D1.intensity.curve[1].risk),38,C.red,'end',600)+
   T(77,575,'Census risk',30,C.pink)+T(580,576,pc(D0.census.curve[1].risk),38,C.ink,'end',600)+T(1190,576,pc(D1.census.curve[1].risk),38,C.ink,'end',600);
 }
 case 22: return image(conf(148,70,984,572,353,234,707),'PianoL',0);
 case 23: return pair('PianoL','intensity',m.d,false,-1,heldL,heldR)+
   T(72,516,'Forward',27,C.muted)+T(72,566,m.d+' px',47,C.yellow,'start',600)+
   T(454,516,'Reverse',27,C.muted)+T(454,566,m.back+' px',47,C.pink,'start',600)+
   T(827,516,'Can we claim it is correct?',32,C.ink,'start',600);
 case 24: return pair('PianoL','intensity',m.d,true,-1,heldL,heldR)+
   T(72,516,'Round-trip residual',26,C.muted)+T(72,570,m.e+' px',48,C.teal,'start',600)+
   T(476,516,'Reference',26,C.muted)+T(476,570,fixed(Q.truth)+' px',48,C.teal,'start',600)+
   T(864,516,'Error',26,C.muted)+T(864,570,fixed(Math.abs(Q.truth-m.d))+' px',48,C.red,'start',600);
 case 25: return riskTable('PianoL',true,true,false);
 case 26: {
  let s=heading('A whole cost volume');
  for(let j=3;j>=0;j--){
   const x=292+76*j,y=358-54*j;
   s+=R(x,y,450,173,j===0?'#21343a':'#16272e',j===0?C.teal:C.line,2,3);
   for(let c=1;c<7;c++)s+=L(x+450*c/7,y,x+450*c/7,y+173,C.line);
   for(let r=1;r<4;r++)s+=L(x,y+173*r/4,x+450,y+173*r/4,C.line);
   s+=O(x+253,y+86,9,j===0?C.yellow:C.pink);
  }
  return s+T(297,580,'Nearby image locations',26,C.muted)+T(989,287,'Disparity',30,C.muted)+T(982,395,'Aggregate evidence',28,C.teal);
 }
 case 27: return heading('A better score is still a score')+T(640,245,'Test on independent disparities.',43,C.ink,'middle',600);
 case 28: return toy(2,false);
 case 29: return toy(2,true);
 case 30: return image(conf(75,91,707,482,385,253,570),'MotorcycleE',0)+mark(conf(75,91,707,482,385,253,570),P.x,P.y,C.teal)+
   T(841,284,'A loop can',46,C.ink,'start',600)+T(841,348,'close and',46,C.ink,'start',600)+T(841,412,'still be wrong.',46,C.yellow,'start',600);
 case 31: return '';
 }
 return s;
}
function directed(v){
 const i=Math.floor(v),j=Math.ceil(v),t=v-i,p=ease(t);
 if(i===j)return scene(i);
 if(i===0)return image(mix(hero,wide,p),'MotorcycleE',0)+openingTexts(Math.max(0,1-2.5*t));
 if(i===1){let r=mix(wide,crop,p);return image(r,'MotorcycleE',0)+G(mark(r,P.x,P.y,C.teal),clamp((t-.57)/.43,0,1));}
 if(i===2){
  let r=mix(crop,left,p), k=clamp((t-.24)/.76,0,1);
  return image(r,'MotorcycleE',0)+mark(r,P.x,P.y,C.teal)+
   G(image(right,'MotorcycleE',1,'Right camera')+stripe(r,P.y,C.steel)+stripe(right,P.y,C.steel)+mark(right,P.x-scenario.trial,P.y,C.yellow)+T(r.x,r.y-20,'Left camera',26,C.muted)+T(70,514,'Pick a right-hand patch.',35,C.ink,'start',600)+ring(850,501,C.yellow,10)+T(876,513,'Trial candidate',28,C.yellow),k);
 }
 if(i===3){
  const a=mix(left,conf(70,115,550,275,P.x,P.y,204),p),b=mix(right,conf(660,115,550,275,P.x-28,P.y,165),p);
  return pair('MotorcycleE','intensity',scenario.trial,false,0,a,b)+
   G(T(70,514,'Pick a right-hand patch.',35,C.ink,'start',600)+ring(850,501,C.yellow,10)+T(876,513,'Trial candidate',28,C.yellow),Math.max(0,1-3*t))+
   G(chart(P.methods.intensity.forward,{x:135,y:429,w:1010,h:105},{value:scenario.trial,label:'Mean absolute difference'}),clamp((t-.54)/.46,0,1));
 }
 if(i===4){
  const a=P.methods.intensity,r=mix({x:135,y:429,w:1010,h:105},mainCost,p);
  return G(pair('MotorcycleE','intensity',scenario.trial,false,0,conf(70,115,550,275,P.x,P.y,204),conf(660,115,550,275,P.x-28,P.y,165)),Math.max(0,1-3*t))+
   chart(a.forward,r,{value:lerp(scenario.trial,a.d,p),label:'Mean absolute difference'})+
   G(heading('Forward search')+T(140,617,'Chosen disparity',28,C.muted)+T(432,624,a.d+' px',52,C.yellow,'start',600)+T(762,615,'Is the return guaranteed?',33,C.ink,'start',600),clamp((t-.62)/.38,0,1));
 }
 if(i===6){
  const a=P.methods.intensity;
  return G(scene(6),Math.max(0,1-3*t))+G(pair('MotorcycleE','intensity',a.d,false,-clamp((t-.6)/.4,0,1)),clamp((t-.35)/.35,0,1))+
   G(T(115,506,'Left start',24,C.muted)+T(115,563,P.x,52,C.teal,'start',600)+T(503,506,'Right match',24,C.muted)+T(503,563,a.xr,52,C.yellow,'start',600)+T(892,506,'Left return',24,C.muted)+T(892,563,a.ret,52,C.pink,'start',600),Math.max(0,4*t-3));
 }
 if(i===9||i===28){return toy(i===9?1:2,t>.45,clamp((t-.52)/.48,0,1));}
 if(i===11){
  const a=P.methods.intensity;
  return G(scene(11),Math.max(0,1-2.6*t))+
   G(pair('MotorcycleE','intensity',a.d,t>.74,-1),clamp((t-.42)/.48,0,1))+
   G(T(73,500,'Round-trip residual',24,C.muted)+T(73,561,a.e+' px',53,C.teal,'start',600)+T(517,500,'Reference disparity',24,C.muted)+T(517,561,fixed(P.truth)+' px',53,C.teal,'start',600)+T(944,500,'Error',24,C.muted)+T(944,561,fixed(Math.abs(P.truth-a.d))+' px',53,C.red,'start',600),clamp((t-.76)/.24,0,1));
 }
 if(i===13||i===14){
  const q=M.MotorcycleE,x=q.intensity.curve[1];
  const b=i===13?{x:110,y:lerp(248,230,p),w:1060}:{x:110,y:lerp(230,210,p),w:1060};
  const cut=z=>z.replace(/<rect x="110" y="(248|230|210)"[^>]+\/>/g,'');
  return track(b,q.n,i===13?lerp(0,x.n,p):x.n,i===13?0:lerp(0,x.bad,p),true,i===14,'intensity')+
   G(cut(scene(i)),clamp(1-2.4*t,0,1))+G(cut(scene(j)),clamp((t-.52)/.48,0,1));
 }
 if(i===22){
  const a=conf(148,70,984,572,353,234,707),r=mix(a,heldL,p),f=clamp((t-.36)/.64,0,1);
  return image(r,'PianoL',0)+G(mark(r,Q.x,Q.y,C.teal)+stripe(r,Q.y,C.steel),f)+
    G(image(heldR,'PianoL',1,'Right camera')+stripe(heldR,Q.y,C.steel)+mark(heldR,Q.methods.intensity.xr,Q.y,C.yellow)+conn(place(heldR,Q.methods.intensity.xr,Q.y),place(r,Q.x,Q.y),C.pink,f),f)+
    G(T(72,516,'Forward',27,C.muted)+T(72,566,Q.methods.intensity.d+' px',47,C.yellow,'start',600)+T(454,516,'Reverse',27,C.muted)+T(454,566,Q.methods.intensity.back+' px',47,C.pink,'start',600)+T(827,516,'Can we claim it is correct?',32,C.ink,'start',600),Math.max(0,4*t-3));
 }
 if(i===23){
  const a=Q.methods.intensity;
  return pair('PianoL','intensity',a.d,t>.52,-1,heldL,heldR)+
   G(T(72,516,'Forward',27,C.muted)+T(72,566,a.d+' px',47,C.yellow,'start',600)+T(454,516,'Reverse',27,C.muted)+T(454,566,a.back+' px',47,C.pink,'start',600)+T(827,516,'Can we claim it is correct?',32,C.ink,'start',600),Math.max(0,1-3*t))+
   G(T(72,516,'Round-trip residual',26,C.muted)+T(72,570,a.e+' px',48,C.teal,'start',600)+T(476,516,'Reference',26,C.muted)+T(476,570,fixed(Q.truth)+' px',48,C.teal,'start',600)+T(864,516,'Error',26,C.muted)+T(864,570,fixed(Math.abs(Q.truth-a.d))+' px',48,C.red,'start',600),clamp((t-.58)/.42,0,1));
 }
 return t<.45?G(scene(i),1-t/.45):t<.55?'':G(scene(j),(t-.55)/.45);
}
let renderEq=-2;
function formulas(i){
 if(renderEq===i)return;
 renderEq=i;
 eq.replaceChildren();
 for(const [latex,x,y,size] of equation[i]??[]){
  const w=document.createElement('div');w.className='eq';w.style.cssText='left:'+x+'px;top:'+y+'px;font-size:'+size+'px';
  katex.render(latex,w,{throwOnError:true,displayMode:true,output:'htmlAndMathml'});
  eq.append(w);
 }
}
const controls={
 4:{key:'trial',label:'Trial disparity  d = xL − xR',min:0,max:P.nz-1,unit:'px'},
 18:{key:'tol',label:'Maximum round-trip residual',min:0,max:20,unit:'px'}
};
function mountControl(i){
 const cfg=controls[i]; if((cfg?.key??'')===activeCtrl)return;
 activeCtrl=cfg?.key??''; ctr.replaceChildren();if(!cfg)return;
 const form=document.createElement('form');form.setAttribute('aria-label',cfg.label);
 const label=document.createElement('label');label.htmlFor='experiment';label.textContent=cfg.label;
 const out=document.createElement('output');out.htmlFor='experiment';
 const sl=document.createElement('input');sl.id='experiment';sl.type='range';sl.min=cfg.min;sl.max=cfg.max;sl.step=1;sl.value=scenario[cfg.key];sl.setAttribute('aria-label',cfg.label);
 function update(){const v=scenario[cfg.key];out.value=v+' '+cfg.unit;sl.setAttribute('aria-valuetext',out.value);}
 update();
 sl.addEventListener('input',()=>{if(anim)go(stereoFlow.indexOf(i),true);scenario[cfg.key]=Number(sl.value);update();render();});
 form.append(label,out,sl);ctr.append(form);
}
function stereoExtension(i){
 const a=P.methods.intensity, actual=P.truth;
 let s='';
 if(i.startsWith('ambiguity')){
  const c=a.forward, best=a.d, compare=c.map((v,j)=>[j,v]).filter(([j,v])=>Number.isFinite(v)&&Math.abs(j-best)>1).sort((a,b)=>a[1]-b[1])[0];
  s=heading('Does the winner stand alone?')+chart(c,mainCost,{value:best,label:'Mean absolute grayscale difference'});
  s+=T(1090,550,'Candidate disparity (px)',22,C.muted,'end');
  if(i==='ambiguityAnswer'){
   const [j,v]=compare, m=c[best];
   s+=T(140,582,'Winner '+best+' px: '+fixed(m),34,C.yellow,'start',600)+T(794,582,'Other disparity '+j+' px: '+fixed(v),33,C.pink,'start',600);
   s+=T(140,642,'Margin excludes the winner’s immediate neighbors.',26,C.muted);
  }else s+=T(140,610,'Look beyond the neighboring disparities.',33,C.muted);
 }else{
  const answer=i==='depthAnswer', ruler=(y,k,color)=>L(280,y,280+k,y,color,7)+O(280+k,y,8,color);
  const max=100,L0=830/max,off=131.111/4,fb=193.001*3997.684/4/1000;
  s=heading('What does a bad disparity do to depth?')+T(280,164,'Effective disparity: add the 32.78 px camera offset',27,C.muted);
  s+=T(245,223,'Predicted',34,C.pink,'end')+ruler(211,(a.d+off)*L0,C.pink)+T(315+(a.d+off)*L0,223,fixed(a.d+off)+' px',36,C.pink,'start',600);
  s+=T(245,313,'Reference',34,C.teal,'end')+ruler(301,(actual+off)*L0,C.teal)+T(300+(actual+off)*L0,313,fixed(actual+off)+' px',36,C.teal,'start',600);
  if(answer){ s+=T(638,459,fixed(fb/(a.d+off))+' m vs '+fixed(fb/(actual+off))+' m',69,C.yellow,'middle',600)+T(638,534,'Depth is inversely proportional to effective disparity.',31,C.ink,'middle');}
  else s+=T(638,473,'Which puts the point farther from the cameras?',35,C.ink,'middle',600);
 }
 return s;
}
function revisedStereo(v){
 const at=clamp(Math.round(v),0,stereoFlow.length-1),i=stereoFlow[at],frac=v-at,o=stereoFlow[at+Math.sign(frac)];
 if(typeof i==='number'&&typeof o==='number'&&Math.abs(i-o)===1)return directed(i+frac);
 const shot=typeof i==='number'?directed(i):stereoExtension(i);
 return G(shot,clamp(1-Math.abs(frac)/.49,0,1));
}
function render(){
 const f=revisedStereo(cur);
 if(f!==visual){visual=f;svg.innerHTML=f;}
 const ci=cur===Math.round(cur)?stereoFlow[cur]:-1;
 formulas(ci); mountControl(ci);refs.hidden=ci!==31;
}
function stop(){if(frameReq)cancelAnimationFrame(frameReq);frameReq=0;anim=null;}
function tick(now){
 if(!anim||locked)return;
 const p=clamp((now-anim.start)/anim.ms,0,1);
 cur=p>=1?target:lerp(anim.from,target,ease(p)); render();
 if(p<1)frameReq=requestAnimationFrame(tick);
 else {stop();notify();}
}
const nav=ProjectionControls.mount({count:meta.length,replayAtEnd:true,goTo:i=>go(i,document.activeElement?.matches?.('.projection-seek input')||false)});
by('.projection-seek input').dataset.guilloche='off';
function notify(){window.dispatchEvent(new CustomEvent('stereo-state',{detail:{index:target,position:cur,paused:locked}}));}
function go(i,instant=false){
 const n=clamp(Math.round(i),0,meta.length-1); if(n===target&&cur===n&&!anim)return;
 stop();target=n;nav.update(n);locked=false;version++;
 const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(instant||red||Math.abs(cur-n)<1e-5){cur=n;render();notify();return;}
 const base=[0,1,2,3,4,6,9,11,13,14,22,23,28].some(k=>Math.min(cur,n)>=k&&Math.max(cur,n)<=k+1)?1270:550;
 anim={start:performance.now(),from:cur,ms:Math.max(250,base*Math.min(1,Math.abs(n-cur)))};frameReq=requestAnimationFrame(tick);notify();
}
function move(d){
 const n=locked?(d>0?Math.ceil(cur-1e-5):Math.floor(cur+1e-5)):target+d;
 if(locked&&Math.round(cur)===cur)go(cur+d);
 else if(locked&&n===target){const old=target;target=cur;go(old);}
 else go(n);
}
function pause(){
 if(!anim&&!locked)return;
 if(locked){
  locked=false;anim={start:performance.now(),from:cur,ms:Math.max(250,1300*Math.abs(target-cur))};frameReq=requestAnimationFrame(tick);
 }else{locked=true;if(frameReq)cancelAnimationFrame(frameReq);frameReq=0;}
 notify();
}
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,button,a,textarea,select'))return;
 if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();move(1);}
 if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();move(-1);}
 if(e.key==='Home'){e.preventDefault();go(0,true);}
 if(e.key==='End'){e.preventDefault();go(meta.length-1,true);}
 if(e.key===' '){e.preventDefault();if(anim||locked)pause();else move(1);}
});
function size(){
 const fit=Math.min(innerWidth/1280,Math.max(200,innerHeight-48)/720);
 by('#presentation').style.setProperty('--fit',fit);
 by('#presentation').style.top=(innerHeight-29)/2+'px';
}
addEventListener('resize',size);
const rs=document.createElement('section');const h=document.createElement('h2');h.textContent='References and credits';refs.append(h,rs);
TalkSources.render(rs,TalkSources.collect(meta),{columns:2});
const aside=document.createElement('aside');aside.textContent='The photographs are from the Middlebury Stereo Datasets. Real values come from a local audit of the released quarter-resolution training pairs; the software-only figures are drawn for this talk. FoundationStereo was not run.';refs.append(aside);
window.StereoTalk={count:meta.length,sequence:stereoFlow,go,index:()=>target,position:()=>cur,paused:()=>locked,scene:i=>meta[i],model:()=>({...scenario}),get version(){return version}};
size();render();
})();
