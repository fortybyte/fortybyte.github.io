(() => {
'use strict';
const elem=id=>document.getElementById(id);
const stage=elem('theater'),svg=elem('picture'),forms=elem('research-ui'),math=elem('equations'),refs=elem('refs'),say=elem('announce');
const D=RESULTS.main,T=RESULTS.transfer,O=RESULTS.opening;
const work=D.runs['single-1847'], repeat=D.runs['single-3921'], mixed=D.runs['mixed-1847'],mixed2=D.runs['mixed-3921'];
const C={ink:'#f2f0e9',muted:'#bdbbb5',rule:'#494946',grid:'#323232',teal:'#86d8ca',yellow:'#ffd54a',red:'#f07665',pink:'#f294b9',blue:'#a5a8f4', bg:'#111111'};
const G=[15,31,63,127];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), int=x=>Math.round(x), mix=(a,b,q)=>a+(b-a)*q;
const held=(p,k)=>clamp(p-k+1,0,1), smooth=t=>t*t*(3-2*t);
const p100=(v,d=1)=>`${(100*v).toFixed(d)}%`, plus=(v,d=2)=>`${v>=0?'+':'−'}${Math.abs(100*v).toFixed(d)}`;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const text=(x,y,s,sz=28,color=C.ink,opt={})=>`<text x="${x}" y="${y}" font-size="${sz}" fill="${color}" opacity="${opt.a??1}" text-anchor="${opt.anchor??'start'}" class="${opt.bold?'semibold':''}">${esc(s)}</text>`;
const line=(x1,y1,x2,y2,color=C.rule,o=1,w=1,d='')=>`<line class="axis" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${color}" opacity="${o}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
const rect=(x,y,w,h,fill=C.rule,o=1,rx=0)=>`<rect x="${x}" y="${y}" width="${Math.max(w,0)}" height="${Math.max(h,0)}" rx="${rx}" fill="${fill}" opacity="${o}"/>`;
const circ=(x,y,r,fill,o=1,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${o}" stroke="${stroke}" stroke-width="2"/>`;
const group=(s,a=1)=>a<=.001?'':`<g opacity="${a}">${s}</g>`;
const path=(d,stroke,w=2.6,o=1,dash='')=>`<path class="trace" d="${d}" stroke="${stroke}" fill="none" opacity="${o}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-linecap="round" stroke-linejoin="round"/>`;
const coords=(xs,ys,loop=true)=>xs.length?ys.map((v,i)=>`${i===0?'M':'L'}${xs[i].toFixed(2)},${v.toFixed(2)}`).join('')+(loop?`L${(xs[0]+(xs[xs.length-1]-xs[0])*xs.length/(xs.length-1)).toFixed(2)},${ys[0].toFixed(2)}`:''):'';
const desc=(t,d)=>`<title>${esc(t)}</title><desc>${esc(d)}</desc>`;
const calc=(f,n)=>Array.from({length:n},(_,i)=>f(i/n,i));
const finite=a=>a.every(Number.isFinite);
const rms=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length);
const capval=(v,cap)=>Math.max(-cap,Math.min(cap,v));
const rangeMax=(...a)=>Math.max(.22,...a.flat().map(Math.abs))*1.11;
const capTick=(v)=>Number(v.toFixed(2));
const series=(a,x,y,w,h,cap,color,o=1,d='',wgt=2.8,collapse=NaN,unfold=o)=>{
  const xs=a.map((_,i)=>x+i*w/a.length);
  const ys=a.map(v=>{const vv=y+h/2-capval(v,cap)*h/(2*cap);return Number.isFinite(collapse)?mix(collapse,vv,unfold):vv;});
  return path(coords(xs,ys),color,wgt,o,d);
};
const dots=(a,x,y,w,h,cap,color,o=1,rad=4.2)=>a.map((v,i)=>circ(x+i*w/a.length,y+h/2-capval(v,cap)*h/(2*cap),rad,color,o)).join('');
const axes=(x,y,w,h,cap,xLabel='x in one period',yl='u',opts={})=>{
  const y0=y+h/2;
  let s=line(x,y0,x+w,y0,C.grid,.9)+line(x,y,x,y+h,C.rule)+line(x,y+h,x+w,y+h,C.rule);
  const step=opts.mini?2:4;
  for(let i=0;i<=step;i++){
    const a=x+i*w/step; s+=line(a,y+h,a,y+h+8,C.muted,.65);
    const frac=i/step;
    s+=text(a,y+h+32,i===0?'0':i===step?'1':Number(frac.toFixed(2)),21,C.muted,{anchor:'middle'});
  }
  [0,.5,1].forEach(frac=>{const v=(1-2*frac)*cap,j=y+frac*h; const rounded=capTick(v);s+=line(x-7,j,x,j,C.muted,.7)+text(x-15,j+7,rounded===0?'0':rounded,21,C.muted,{anchor:'end'});});
  if(xLabel)s+=text(x+w-3,y+h+60,xLabel,22,C.muted,{anchor:'end'});
  return s+text(x-7,y-24,yl,24,C.muted);
};
const label=(x,y,t,color=C.ink,dash='')=>line(x,y-7,x+42,y-7,color,1,3,dash)+text(x+55,y,t,27,color);
const title=(value,sub='')=>text(117,113,value,50,C.ink,{bold:true})+(sub?text(120,159,sub,26,C.muted):'');
const centered=(y,value,sz=46,color=C.ink)=>text(800,y,value,sz,color,{anchor:'middle',bold:true});
const scaleEq=String.raw;
let E=[];
function eq(e,x,y,px,alpha=1,center=true){if(alpha>.01)E.push({e,x,y,px,alpha,center});}
const LINKS={
  archive:['PDEBench Datasets, DaRUS V8\nBurgers, file 268190 (CC BY 4.0)','https://doi.org/10.18419/DARUS-2986'],
  pde:['Takamoto et al., PDEBench (NeurIPS 2022)\n§3 and Appendix D','https://arxiv.org/abs/2210.07182'],
  alias:['S. A. Orszag, J. Atmospheric Sciences 1971\nAliasing and filtering of generated high modes','https://journals.ametsoc.org/abstract/journals/atsc/28/6/1520-0469_1971_028_1074_oteoai_2_0_co_2.xml'],
  original:['Li et al., Fourier Neural Operator (ICLR 2021)\n§4 and §5','https://openreview.net/forum?id=c8P9NQVtmnO'],
  crop:['Gao et al., Discretization-invariance? (ICLR 2025)\n§4.1 and §4.3: CROP','https://proceedings.iclr.cc/paper_files/paper/2025/file/313829757739365201b5adb3a1cbd9bd-Paper-Conference.pdf'],
  false:['Sakarvadia et al., The False Promise of Zero-Shot Super-Resolution (ICLR 2026)\n§3 and §4.2','https://openreview.net/pdf?id=hkF7ZM7fEp'],
  limits:['Colagrande et al., Limits of Resolution Equivariance (ICLR workshop 2026)\n§2 and Figure 1','https://arxiv.org/html/2606.00677v1#S2'],
  license:['Creative Commons Attribution 4.0\nOriginal archive data license','https://creativecommons.org/licenses/by/4.0/']
};
const scenes=[
 ['Opening','opening',['Opening','Follow the front','Unmarked comparison','Check the archived state','Operator task'],['archive','pde','original']],
 ['Same input across grids','grids',['Periodic trace','Keep the band','Change the grid','Reveal the retained coefficients','Add actual measurements'],['archive','crop','false']],
 ['Resampling','fourier',['Correct padding','Why the scale matters','Compare in the same space'],['original','limits']],
 ['Noncommuting activation','mixing',['One mode','Square the mode','Predict the alias','Fold on 15 samples','Unfold on a finer grid','Test another harmonic'],['crop','original','alias']],
 ['Actual layer','tap',['Fourier block','Before GELU','After GELU','Measure the discrepancy'],['original','crop','limits']],
 ['Matched inference','pairs',['Match the input','Run at 15 then resample','Run directly at 127','Compare one held-out pair','Read the penalty'],['archive','limits']],
 ['One front, two kinds of error','spatial',['Keep a seventeen-sample window around the front','Measure the errors there','Ask where the rest of the error goes'],['archive','pde']],
 ['Hard test','cohort',['A comparison per trajectory','Find the mean','Bootstrap rows','Check a second fit'],['archive']],
 ['Error in two bands','energy',['Project the residual','Add squared energies','Read both terms','Check the spectrum'],['limits','false']],
 ['New input information','native',['Keep the route fixed','Replace only the input band','Test the resolutions'],['archive','false']],
 ['Training design','methods',['Fixed latent grid','Replacement batches','Matched comparison','Show the gain and cost'],['crop','false']],
 ['Held-out decision','transfer',['The 47-point brief','Choose a deployment action','Check bulk on sealed rows','Read the new band','Check against the gate','Decide what you would claim','Close'],['archive','false','limits']],
 ['References','credits',['References and credits'],['license']]
];
let B=0;
const beats=scenes.flatMap(([chapter,key,marks,src])=>marks.map((label,j)=>({chapter,key,label,j,i:B++,sources:src.map(k=>LINKS[k])})));
const settings={grid:0,harm:5,sweep:3,choice:''};
let uiKey='',current=0,visible=0,job=0,anchor=performance.now(),run=false,from=0,between=0,pause=false,pausedAt=0,deckAlpha=1;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const openCut=()=>{const heatRatio=50/(O.nTime-1);return heatRatio;};
const overview=(p)=>{
  const a=held(p,1),b=held(p,2),c=held(p,3),d=held(p,4),q=smooth(a);
  const y=mix(244,117,q),h=mix(546,263,q), x=116,w=1368, cut=y+h*openCut(), fx=x+O.frontPhase*w;
  let s=desc('Archived Burgers trajectory','One periodic Burgers trajectory forms a steep front. The highlighted time slice becomes a graph aligned to the same spatial coordinate.');
  s+=`<image href="trajectory.png" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" opacity="${1-.57*d}"/>`;
  s+=text(x,155,'Fourier Neural Operators Across Grids',65,C.ink,{a:1-a,bold:true});
  s+=group(line(x,cut,x+w,cut,C.yellow,.9,2)+circ(fx,cut,9,C.yellow,1,'#111111')+text(x+w-12,cut-14,'t = 0.50',23,C.yellow,{anchor:'end'}),a*(1-d*.72));
  s+=group(line(x-24,y+12,x-24,y+h-18,C.muted,1,2)+path('M '+(x-31)+','+(y+h-29)+'L '+(x-24)+','+(y+h-17)+'L '+(x-17)+','+(y+h-29),C.muted,2)+
    text(x-37,y+41,'Time',23,C.muted,{anchor:'end'}),a);

  const xx=116, yy=492, H=219, cap=rangeMax(D.truth,work.fine.example,work.low.example);
  s+=group(axes(xx,yy,w,H,cap,'x in one period','u'),a);
  s+=group(line(fx,cut,fx,yy+H,C.yellow,.47,1,'4 6')+circ(fx,yy+H/2-D.truth[Math.floor(O.frontPhase*127)]*H/(2*cap),7,C.yellow,.7),a*(1-c*.36)*.9);
  s+=series(D.truth,xx,yy,w,H,cap,C.teal,a*(1-b+c),'',3,cut,q);
  s+=series(work.low.example,xx,yy,w,H,cap,C.pink,b*(1-.78*d),'7 7',2.5);
  s+=series(work.fine.example,xx,yy,w,H,cap,C.blue,b*(1-.78*d),'',2.5);
  s+=group(label(121,430,'15 then resample',C.pink,'7 7')+label(514,430,'Direct at 127',C.blue),b*(1-d));
  s+=group(label(900,430,'PDEBench reference',C.teal),c*(1-d));
  s+=group(text(x,96,'How does the front move?',40,C.ink,{bold:true}),d);
  eq(scaleEq`\partial_t u+\partial_x\left(u^2/2\right)=\frac{\nu}{\pi}\partial_{xx}u\quad(\nu=10^{-3})`,800,421,33,d);
  return s;
};
function spectralSample(a,n){
  const mids=(n-1)/2,N=a.length, pre=a.reduce((s,v)=>s+v,0)/N;
  const coef=Array.from({length:mids},(_,i)=>{let r=0,h=0;const k=i+1;
    for(let j=0;j<N;j++){const th=2*Math.PI*k*j/N;r+=a[j]*Math.cos(th)/N;h+=a[j]*Math.sin(th)/N;}
    return [r,h];});
  return calc(x=>pre+2*coef.reduce((s,[r,h],k)=>{const th=2*Math.PI*(k+1)*x;return s+r*Math.cos(th)+h*Math.sin(th);},0),n);
}
const sampleGrid=Object.fromEntries(G.map(g=>[g,spectralSample(D.inP7,g)]));
function lowPassOfFine(arr,cap){
  const l=arr.length;
  const coefficients=Array.from({length:cap+1},(_,k)=>{
    let re=0,im=0; for(let j=0;j<l;j++){const w=2*Math.PI*k*j/l;re+=arr[j]*Math.cos(w)/l;im+=arr[j]*Math.sin(w)/l;}
    return [re,im];
  });
  return calc(x=>coefficients.reduce((v,[re,im],k)=>{const w=2*Math.PI*k*x;return v+(k===0?1:2)*(re*Math.cos(w)+im*Math.sin(w));},0),l);
}
const nativeGrid=Object.fromEntries(G.map(n=>[n,lowPassOfFine(D.inFull,Math.floor(n/2))]));
function stems(values,x,y,w,h,opts={}){
  const {log=false,c=C.teal,max=1,min=1e-10,opacity=1,end=values.length-1,kLabel='cycles per period',noTicks=false,note='',width=4}=opts;
  let s=line(x,y+h,x+w,y+h,C.rule)+line(x,y,x,y+h,C.rule), H=k=>log?clamp((Math.log10(Math.max(k,min))-Math.log10(min))/(Math.log10(max)-Math.log10(min)),0,1):clamp(k/max,0,1);
  for(let j=0;j<=end;j++){
    const v=values[j]??0,p=x+j*w/Math.max(1,end);if(H(v)>0)s+=line(p,y+h,p,y+h-H(v)*h,c,opacity,width);
  }
  if(!noTicks){
    const list=end<=15?[0,Math.floor(end/2),end]:[0,7,15,31,end].filter(i=>i<=end);
    [...new Set(list)].forEach(k=>{const p=x+k*w/Math.max(1,end);s+=line(p,y+h,p,y+h+8,C.muted,.6)+text(p,y+h+32,k,21,C.muted,{anchor:'middle'});});
    if(kLabel)s+=text(x+w,y+h+60,kLabel,22,C.muted,{anchor:'end'});
    if(note)s+=text(x,y-21,note,22,C.muted);
    if(log)for(const v of [min,Math.sqrt(min*max),max]){
      const Y=y+h-H(v)*h; s+=line(x-8,Y,x,Y,C.muted,.7)+text(x-13,Y+7,'10^'+Math.log10(v).toFixed(0),18,C.muted,{anchor:'end'});
    }
  }
  return s;
}
function grids(p){
  const b=held(p,1), c=held(p,2),d=held(p,3),e=held(p,4);
  const n=G[settings.grid], cap=rangeMax(D.inFull,D.inP7);const W=mix(1290,793,smooth(c)),y=259,h=341;
  let s=desc('A periodic initial field resampled','Sample count changes without new measured Fourier coefficients when the periodic input is limited to k at most 7.');
  s+=title(p<3.5?'Same field, different samples':'Same grid, different input');
  s+=axes(137,y,W,h,cap,'x in one period','u at t = 0');
  s+=series(D.inP7,137,y,W,h,cap,C.teal,1-.61*e);
  s+=series(D.inFull,137,y,W,h,cap,C.pink,e,'7 7',2.8);
  s+=dots(e>.9?D.inFull:sampleGrid[n],137,y,W,h,cap,C.teal,b*(1-.73*e),n>63?2.9:4.8);
  s+=group(label(137,212,'P₇ initial field',C.teal)+label(507,212,'Native archive band at 127',C.pink,'7 7'),e);
  const power7=D.inPower.map((v,i)=>i<=7?v:0);
  s+=group(stems(D.inPower,1020,298,449,290,{log:true,end:19,max:.1,min:1e-9,c:C.pink,opacity:e,note:'Power per mode'})+
     stems(power7,1020,298,449,290,{log:true,end:19,max:.1,min:1e-9,c:C.teal,opacity:d,noTicks:true})+
     line(1020+7*449/19,290,1020+7*449/19,603,C.yellow,d*(1-.37*e),2,'4 6')+
     text(1185,257,'k ≤ 7',30,C.yellow,{a:d}),c);
  if(p<3.55)eq(scaleEq`x_j=x_0+j/N,\;j=0,\ldots,N-1`,1141,755,32,c);
  if(e>.01)s+=text(1118,789,'New coefficients',32,C.pink,{a:e});
  return s;
}
function fourier(p){
  const a=held(p,1),b=held(p,2);
  let s=desc('Fourier resampling of a periodic signal','The physical coefficients use the forward 1/N normalization. Extending the coefficient array preserves the old amplitude; unnormalized padding would shrink it.');
  s+=title('Keep the coefficients, not the raw FFT values');
  eq(scaleEq`c_k=\frac1N\sum_{j=0}^{N-1}u(x_j)e^{-2\pi i j k/N}`,800,232,54,1-.63*b);
  eq(scaleEq`u(x_j')=\sum_{k=-7}^{7} c_k e^{2\pi i j k/M}`,800,375,54,a*(1-.63*b));
  s+=group(line(199,455,1400,455,C.rule)+label(199,530,'A constant of 1 stays 1.',C.teal)+
      label(199,612,'Raw FFT zero-padding without rescaling: 15/127.',C.red,'7 7'),a*(1-b));
  s+=group(centered(535,'Same coordinates. Same physical units.',48,C.ink),b);
  eq(scaleEq`U_{15\to127}P_7u \;\; \text{and}\;\; y_{127}\quad\text{both live on the 127-point grid.}`,800,665,35,b);
  return s;
}
const wave=(k,n)=>calc(x=>Math.cos(2*Math.PI*k*x),n);
function mixing(p){
  const a=held(p,1),b=held(p,2),c=held(p,3),d=held(p,4),e=held(p,5),k=settings.harm, folded=Math.abs((((2*k+7)%15)+15)%15-7);
  const w=wave(k,241),u=w.map(v=>v*v),t=wave(k,15).map(v=>v*v), alias=calc(x=>.5+.5*Math.cos(2*Math.PI*folded*x),241);
  const X=132,Y=212,W=1308,H=mix(390,275,smooth(b)), cap=1.16;
  let s=desc('Squaring a single Fourier mode','Squaring creates two harmonics at zero and twice the starting frequency. On a 15-point grid a high harmonic can fold into a low one while keeping the same samples.');
  s+=title(p<.5?'One starting mode':p<1.5?'Square the feature':'Where does the new mode land?');
  s+=axes(X,Y,W,H,cap,'',a>.5?'z²':'z');
  s+=series(w,X,Y,W,H,cap,C.teal,1-a);
  s+=series(u,X,Y,W,H,cap,C.teal,a*(1-.64*c+.64*d));
  s+=series(alias,X,Y,W,H,cap,C.pink,c*(1-.48*d),'7 7');
  s+=dots(t,X,Y,W,H,cap,C.yellow,b,5.6);
  if(a<1 || b<1)eq(scaleEq`\cos^2(2\pi kx)=\tfrac12+\tfrac12\cos(2\pi\,(2k)x)`,800,712,43,a*(1-b));
  if(p<.5)eq(scaleEq`z(x)=\cos(2\pi\,${k}x)`,798,700,50,1-2*a);
  const PX=157,PW=1275,PY=582,PH=114, kf=2*k;
  const px=j=>PX+j*PW/15;
  s+=group(line(PX,PY+PH,PX+PW,PY+PH,C.rule)+line(px(7.5),PY-8,px(7.5),PY+PH+7,C.yellow,.7,2,'4 6')+
    text(px(7.5),PY-22,'15-point Nyquist edge',23,C.yellow,{anchor:'middle'})+
    [0,5,10,15].map(i=>text(px(i),PY+PH+32,i,21,C.muted,{anchor:'middle'})).join('')+
    text(PX+PW,PY+PH+63,'Original frequency (cycles per period)',22,C.muted,{anchor:'end'})+
    line(px(0),PY+PH,px(0),PY+13,C.teal,.85,4)+
    line(px(kf),PY+PH,px(kf),PY+50,C.teal,1-c+.96*d,4)+
    line(px(mix(kf,folded,smooth(c))),PY+PH,px(mix(kf,folded,smooth(c))),PY+50,C.pink,c,4)+
    (c>.65?text(px(folded)+13,PY+42,'k = '+folded,28,C.pink,{a:c}):'')+
    (d>.65?text(px(kf)+13,PY+42,kf===folded?'same k':'k = '+kf,27,C.teal,{a:d,anchor:kf>13?'end':'start'}):''),b);
  s+=group(label(176,176,'Pad then square',C.teal)+label(530,176,'Square then pad',C.pink,'7 7'),d);
  return s;
}
const node=(x,y,w,h,labelText,color=C.teal)=>rect(x,y,w,h,'#1a2020',1,5)+line(x,y,x+w,y,color,.75,2)+text(x+w/2,y+h/2+10,labelText,28,color,{anchor:'middle'});
const arrow=(x,y,X,Y,c=C.muted,a=1)=>{const t=Math.atan2(Y-y,X-x);return line(x,y,X,Y,c,a,2)+path(`M${X-11*Math.cos(t-.52)},${Y-11*Math.sin(t-.52)}L${X},${Y}L${X-11*Math.cos(t+.52)},${Y-11*Math.sin(t+.52)}`,c,2,a);};
function tap(p){
  const a=held(p,1),b=held(p,2),c=held(p,3),z=work.tap;
  let s=desc('An actual feature through one FNO block','The linear branch gives the same matched-input feature to float precision. The GELU step and Fourier lifting do not generally commute.');
  s+=title(p<.65?'One block of the trained FNO':p<1.65?'Before GELU':'After GELU');
  s+=group(node(130,340,270,110,'FFT → modes 0–7')+node(130,521,270,110,'Pointwise linear',C.blue)+
    arrow(400,395,635,476,C.teal)+arrow(400,576,635,487,C.blue)+circ(683,481,38,'#262628')+text(683,492,'+',38,C.ink,{anchor:'middle'})+
    arrow(723,481,938,481)+node(945,426,274,108,'GELU',C.pink)+arrow(1220,481,1420,481),1-a);
  eq(scaleEq`z = \mathcal F_N^{-1}(R \mathcal F_N v) + Wv\qquad v^{+}=\mathrm{GELU}(z)`,800,230,52,1-a);
  const X=132,Y=262,W=1290,H=408, cap=rangeMax(z.z,z.g,z.lowG);
  s+=group(axes(X,Y,W,H,cap,'x in one period','One feature channel'),a*(1-c*.66));
  s+=series(z.z,X,Y,W,H,cap,C.teal,a*(1-b)*(1-c));
  s+=series(z.fineZ,X,Y,W,H,cap,C.pink,a*(1-b),'6 8',2);
  s+=series(z.g,X,Y,W,H,cap,C.teal,b*(1-c*.75));
  s+=series(z.lowG,X,Y,W,H,cap,C.pink,b*(1-c*.75),'6 8',2);
  s+=group(label(147,202,'Native at 127',C.teal)+label(537,202,'15 then resample',C.pink,'6 8'),a*(1-c*.92));
  if(p>=.9&&p<2.05){
    eq(scaleEq`\max\,|\,U_{15\to127}z_{15}-z_{127}\,|=3.2\times10^{-6}`,800,792,34,a*(1-b));
  }
  if(b>.01 && c<.8){
    const values=z.g.map((v,i)=>z.lowG[i]-v), x1=980,y1=345,w1=425,h1=164,lim=Math.max(.005,...values.map(Math.abs))*1.18;
    s+=group(rect(x1-46,y1-42,w1+58,h1+100,'#151617',.97,4)+axes(x1,y1,w1,h1,lim,'','Difference',{mini:true})+
    series(values,x1,y1,w1,h1,lim,C.red,1),b*(1-c/.8));
  }
  s+=group(rect(132,373,1290,266,C.bg,.98)+text(168,462,p100(z.tapMismatch),92,C.yellow,{bold:true})+
    text(542,440,'Mean GELU discrepancy over channels and trajectories',36,C.ink)+text(544,500,'Same pre-activation, sampled before or after GELU.',28,C.muted)+
    text(544,554,'Not a percentage of PDE prediction error.',28,C.muted),c);
  return s;
}
function pairCurves(yy,lh,hi,op={}) {
  const X=132,Y=op.y??262,W=1300,H=op.h??406, cap=rangeMax(yy,lh,hi);
  return axes(X,Y,W,H,cap,'x in one period','u at t = 0.50')+
    series(yy,X,Y,W,H,cap,C.teal,op.ref??1,'',3.55)+series(lh,X,Y,W,H,cap,C.pink,op.low??1,'7 7',3)+
    series(hi,X,Y,W,H,cap,C.blue,op.fine??1,'',2.8);
}
function pairs(p){
  const a=held(p,1),b=held(p,2),c=held(p,3),d=held(p,4);
  let s=desc('Two inference protocols for the same simulated trajectory','The weights, retained input Fourier coefficients and 127-point reference are held fixed. Only the execution grid changes between routes.');
  s+=title(p<2.7?'Change only the execution grid':'Compare to the same reference');
  s+=group(node(102,373,225,110,'Same P₇ input')+line(327,430,392,430,C.muted,1,2)+
    arrow(392,430,507,320,C.pink,a)+arrow(392,430,507,542,C.blue,b)+
    group(node(516,266,211,106,'FNO at 15',C.pink)+arrow(727,320,837,320,C.pink)+node(845,266,231,106,'Resample to 127',C.pink)+
      arrow(1076,320,1181,428,C.pink),a)+
    group(node(516,488,224,106,'Resample to 127',C.blue)+arrow(740,542,837,542,C.blue)+node(845,488,231,106,'FNO at 127',C.blue)+
      arrow(1076,542,1181,432,C.blue),b)+
    group(node(1190,374,282,108,'127-point reference'),Math.max(a,b)),1-c);
  if(c>.01){
    s+=group(pairCurves(D.truth,work.low.example,work.fine.example,{y:270,h:381})+
      label(133,201,'Reference',C.teal)+label(491,201,'15 then resample',C.pink,'7 7')+label(909,201,'Direct at 127',C.blue),c);
    const one=work.low.values[0], two=work.fine.values[0];
    s+=group(text(132,797,p100(one,2),57,C.pink,{bold:true})+text(496,797,p100(two,2),57,C.blue,{bold:true})+
      text(922,797,'Relative L² error',31,C.muted),d);
  }
  if(d<.98)eq(scaleEq`E=\frac{\|\hat y-y\|_2}{\|y\|_2}`,1286,778,36,c*(1-d));
  return s;
}
function spatial(p){
 const w=8, pos=Math.floor(O.frontPhase*D.truth.length), n=D.truth.length, X=132,Y=259,H=340,Wd=1300;
 const x1=X+(pos-w-.5)*Wd/n,x2=X+(pos+w+.5)*Wd/n;
 const q=held(p,1), t=held(p,2);
 const err=pred=>pred.map((v,i)=>(v-D.truth[i])**2);
 const fraction=e=>e.slice(pos-w,pos+w+1).reduce((a,b)=>a+b,0)/e.reduce((a,b)=>a+b,0);
 const pools=[err(work.low.example),err(work.fine.example)], fractions=pools.map(fraction);
 let s=desc('One front, two kinds of error','A 17-point window around the marked front occupies 13.4 percent of the grid. The fraction of squared error in that window depends on the route and the rest of the trajectory.');
 s+=title('Does the front explain the whole error?');
 s+=group(rect(x1,Y,x2-x1,H,C.yellow,.17)+pairCurves(D.truth,work.low.example,work.fine.example,{y:Y,h:H})+
    line(x1,Y,x1,Y+H,C.yellow,.7,2,'6 8')+line(x2,Y,x2,Y+H,C.yellow,.7,2,'6 8')+
    text((x1+x2)/2,227,'17 of 127 points',28,C.yellow,{anchor:'middle'})+
    label(135,183,'Reference',C.teal)+label(459,183,'15 then resample',C.pink,'7 7')+
    label(982,183,'Direct at 127',C.blue),1-t);
 if(q>.01)s+=group(text(136,780,'Share of squared error at this front',30,C.ink)+
    text(835,786,p100(fractions[0],1),55,C.pink,{bold:true})+text(1194,786,p100(fractions[1],1),55,C.blue,{bold:true}),q*(1-t));
 if(t>.01){
  s+=group(text(153,225,'Same squared-error budget, split by position',32,C.muted)+
     text(580,304,'In the marked window',30,C.yellow)+text(1155,304,'Elsewhere',30,C.muted),t);
  for(let j=0;j<2;j++){
    const y=390+171*j,c=j?C.blue:C.pink,f=fractions[j], l=778*f*t;
    s+=group(text(458,y+19,j?'Direct at 127':'15 then resample',39,c,{anchor:'end'})+
       rect(535,y-22,778,55,'#41484a')+rect(535,y-22,l,55,C.yellow)+
       text(538+l/2,y+17,p100(f,1),30,'#171719',{anchor:'middle',bold:true})+
       text(535+(l+778)/2,y+17,p100(1-f,1),30,C.ink,{anchor:'middle'}),t);
  }
  s+=group(text(153,758,'One archived trajectory. A larger share need not mean a larger absolute error.',28,C.muted),t);
 }
 return s;
}
function cohort(p){
  const a=held(p,1),b=held(p,2),c=held(p,3);
  const V=work.fine.values.map((v,i)=>100*(v-work.low.values[i]));
  const x=168,w=1264, cap=Math.ceil(Math.max(...V.map(Math.abs))/5)*5, Y=541;
  const px=z=>x+w/2+z*w/(2*cap);
  let s=desc('Paired error differences on 128 archived simulations','Direct at 127 improves the mean but has higher error on some trajectories. Intervals resample trajectories within one fit.');
  s+=group(title('One comparison per trajectory'),clamp(1-2*a,0,1))+group(title('Finer helps on average. Not on every run.'),clamp(2*a-1,0,1));
  s+=text(x,172,'PDEBench Burgers, 128 untouched trajectories',27,C.muted);
  s+=line(x,Y,x+w,Y,C.rule,1,1)+line(px(0),227,px(0),Y+14,C.yellow,.8,2);
  const cols=Array(90).fill(0);
  V.forEach(v=>{
    const bin=clamp(int((v+cap)*89/(2*cap)),0,89), col=cols[bin]++;
    s+=circ(px(v),Y-13-col*13,5.5,v>0?C.red:C.teal,.87);
  });
  [-cap,-cap/2,0,cap/2,cap].forEach(z=>{s+=line(px(z),Y,px(z),Y+9,C.muted)+text(px(z),Y+37,z>0?'+'+z:z,21,C.muted,{anchor:'middle'});});
  s+=text(x,Y+80,'Direct − low+resample relative L² (percentage points)',27,C.ink)+
    text(x,253,'Finer helps',30,C.teal)+text(x+w,253,'Finer hurts',30,C.red,{anchor:'end'});
  const drawCI=(d,y,n,col)=>{
    const [m,l,r]=d.map(v=>100*v);
    return line(px(l),y,px(r),y,col,1,4)+line(px(l),y-10,px(l),y+10,col,1,2)+line(px(r),y-10,px(r),y+10,col,1,2)+
    circ(px(m),y,8,col)+text(px(r)+18,y+8,n,25,col);
  };
  s+=group(text(x,663,`Fit 1: ${p100(work.low.rel,2)} → ${p100(work.fine.rel,2)}`,32,C.ink)+
    text(x+w,663,`${work.nFineWorse} of 128 worse`,32,C.red,{anchor:'end'}),a);
  s+=group(drawCI(work.delta,720,`${plus(work.delta[0])} [${plus(work.delta[1])}, ${plus(work.delta[2])}]`,C.teal),b);
  s+=group(text(x,805,`Fit 2: ${p100(repeat.low.rel,2)} → ${p100(repeat.fine.rel,2)}`,32,C.ink)+
    drawCI(repeat.delta,795,`${plus(repeat.delta[0])} [${plus(repeat.delta[1])}, ${plus(repeat.delta[2])}]`,C.blue)+
    text(x+w,805,`${repeat.nFineWorse} of 128 worse`,32,C.red,{anchor:'end'}),c);
  if(b>.5){
    // Keep the first interval labels distinct from the mean and count lines.
    s+=text(x,729,'95% paired bootstrap',23,C.muted,{a:b});
  }
  return s;
}
function energy(p){
  const a=held(p,1),b=held(p,2),c=held(p,3),ex=D.diagnostic;
  let s=desc('Partition by resolved and new Fourier modes','Parseval splits squared error into two disjoint bands. In the selected harm case, inspect which term got worse; do not generalize from the selected case.');
  s+=title(p<1.6?'Where did the error go?':p<2.73?'A real case that got worse':'Power is not a prediction');
  eq(scaleEq`\|e\|_2^2=\|P_7e\|_2^2+\|(I-P_7)e\|_2^2\quad\text{where}\quad e=\hat y-y`,800,258,48,1-b);
  s+=group(text(195,443,'Representable on 15 points',36,C.teal)+text(908,443,'New band',36,C.red)+
      rect(192,487,636,38,C.teal,.84,3)+rect(832,487,533,38,C.red,.75,3),a*(1-b));
  if(ex && b>.001){
    const v=ex.methods['1847'],max=Math.max(...v.low.energySplit,...v.fine.energySplit,v.low.rel**2,v.fine.rel**2)*1.04;
    const k=583/max, X=858;
    s+=group(pairCurves(ex.truth,v.low.example,v.fine.example,{y:259,h:276})+
      label(129,191,'Reference',C.teal)+label(488,191,'15 then resample',C.pink,'7 7')+label(889,191,'Direct at 127',C.blue)+
      text(132,669,`Row ${ex.id}, example selected after scoring`,28,C.muted)+
      text(132,725,`${p100(v.low.rel,2)} → ${p100(v.fine.rel,2)}`,61,C.red,{bold:true})+
      text(853,637,'Squared relative error',25,C.muted)+
      [v.low,v.fine].map((g,i)=>{const Y=658+i*51;return rect(X,Y,g.energySplit[0]*k,33,C.teal)+rect(X+g.energySplit[0]*k,Y,g.energySplit[1]*k,33,C.red);}).join('')+
      label(X,809,'k ≤ 7',C.teal)+label(X+289,809,'k > 7',C.red),b*(1-c));
  }
  if(c>.001){
    const x=187,y=265,w=1212,h=428,n=31,l=1e-8,m=1;
    s+=group(stems(D.truthPower,x,y,w,h,{log:true,end:n,min:l,max:m,c:C.teal,note:'Mean energy by mode',width:4})+
       stems(work.fine.power,x+5,y,w,h,{log:true,end:n,min:l,max:m,c:C.blue,noTicks:true,width:3})+
       stems(work.low.power,x+10,y,w,h,{log:true,end:n,min:l,max:m,c:C.pink,noTicks:true,width:3})+
       line(x+7.3*w/n,y-2,x+7.3*w/n,y+h+10,C.yellow,1,2,'5 6')+
       label(208,792,'Reference',C.teal)+label(561,792,'Direct',C.blue)+label(910,792,'Low + resample',C.pink),c);
  }
  return s;
}
function native(p){
  const a=held(p,1),b=held(p,2),row=work.sweep[settings.sweep], delta=row.nativeVsMatched;
  const X=170,Y=286,W=1270,H=339, plotted=nativeGrid[row.n],cap=rangeMax(D.inP7,plotted);
  let s=desc('Change information while holding inference grid fixed','Both input routes execute at the same grid. The difference in result is the effect of supplying more measured coefficients at that grid, not the effect of gridding alone.');
  s+=title('Switch the input, not the grid');
  s+=axes(X,Y,W,H,cap,'x in one period','u at t = 0');
  s+=series(D.inP7,X,Y,W,H,cap,C.teal,1-.46*a);
  s+=series(plotted,X,Y,W,H,cap,C.pink,a*(1-b*.22),'7 7',3.2);
  s+=label(172,225,'Same low-band input',C.teal)+group(label(748,225,'Native fine input',C.pink,'7 7'),a);
  if(a>.1){
    s+=group(text(922,720,`${p100(D.inputTailFraction,2)} of input energy beyond k = 7 at 127`,26,C.muted),a*(1-b));
  }
  if(b>.01){
    s+=group(text(940,725,`${plus(delta[0])} pp`,56,C.yellow,{bold:true})+
      text(940,764,'Native − matched mean error',26,C.ink)+
      text(940,804,`95% interval [${plus(delta[1])}, ${plus(delta[2])}]`,23,C.muted),b);
  }
  return s;
}
function methods(p){
  const a=held(p,1),b=held(p,2),c=held(p,3);
  let s=desc('Fixed latent grids and mixed-resolution training','CROP keeps the internal grid and its represented band consistent. The matched network comparison introduces 31-point training batches while holding trajectory IDs and updates fixed.');
  s+=title(p<.65?'CROP: keep the latent grid fixed':'Mix two training grids',p>.99&&p<2.99?'Dual-resolution training after Sakarvadia et al.':'');
  s+=group(node(134,366,265,109,'Project to a band')+arrow(399,421,516,421)+
    node(529,366,452,109,'Run on one lattice',C.blue)+arrow(981,421,1090,421)+node(1101,366,345,109,'Query on new grid')+
    centered(637,'A fixed band cannot return discarded modes.',47,C.yellow),1-a);
  const blocks=(isMixed,y)=>{
    let out='';for(let j=0;j<24;j++){
      const col=j%4===3&&isMixed?C.yellow:C.teal;
      out+=rect(416+j*40,y,29,isMixed&&j%4===3?76:39,col,.91,3);
    }
    return out;
  };
  s+=group(text(136,220,'24 updates per epoch',28,C.muted)+text(136,338,'Single grid',32,C.ink)+text(136,446,'Mixed grids',32,C.ink)+
    blocks(false,307)+blocks(true,414)+label(417,545,'15 sites per trajectory',C.teal)+label(866,545,'31 sites per trajectory',C.yellow),a*(1-c));
  s+=group(text(136,649,'Same rows, initialization and optimizer updates.',38,C.ink)+text(136,725,'26.7% more training grid sites in the mixed arm.',30,C.muted),b*(1-c));
  if(c>.001){
    const values=[[work.fine.rel,mixed.fine.rel],[repeat.fine.rel,mixed2.fine.rel]],base=342,span=876;
    s+=group(rect(123,268,1354,570,C.bg,.97)+text(137,306,'Mean relative L² on the same 127-point test',34,C.ink)+
      values.map(([x,y],i)=>{
        const Y=414+i*178;
        return text(137,Y+18,`Fit ${i+1}`,29,C.muted)+rect(base,Y,x/.30*span,45,C.blue,.86,2)+rect(base,Y+56,y/.30*span,43,C.teal,.84,2)+
          text(base+x/.30*span+22,Y+33,p100(x,2),29,C.blue)+text(base+y/.30*span+22,Y+89,p100(y,2),29,C.teal);
      }).join('')+
      label(345,825,'Direct, 15-only training',C.blue)+label(890,825,'Direct, mixed training',C.teal),c);
  }
  return s;
}
function transfer(p){
  const a=held(p,1),b=held(p,2),c=held(p,3),d=held(p,4),e=held(p,5),one=T.runs['1847'],two=T.runs['3921'];
  const Y=300,X=153,W=1260,H=311,cap=rangeMax(T.truth,T.input);
  let s=desc('Held-out test at a third deployment grid','Choose how to report a 47-node forecast when high-frequency accuracy must be under 50 percent relative to the true high-frequency band.');
  s+=title(p<1.8?'New deployment: 47 points':p<2.8?'Bulk structure':'Do we recover the new band?');
  s+=group(axes(X,Y,W,H,cap,'x in one period','Sensor input')+series(T.input,X,Y,W,H,cap,C.teal)+
    dots(T.input,X,Y,W,H,cap,C.teal,.8,3.8)+
    text(X,197,'Input measured only through k = 7',32,C.ink)+text(X,757,'Can you certify ≤ 50% error above k = 7?',43,C.yellow,{a:a*.99,bold:true}),1-b);
  if(b>.001){
    const results=[['Low + resample',one.low,C.pink],['Direct at 47',one.fine,C.blue],['Mixed fit at 47',one.mixed,C.teal]];
    if(c<.999){
      const max=.015,PX=561,PW=768,PY=342;
      s+=group(text(151,216,'32 sealed trajectories: retained-band MSE',32,C.ink)+
        results.map(([nm,v,col],i)=>{
          const q=PY+i*114,l=v.bulkMSE/max*PW;return text(148,q+31,nm,32,col)+rect(PX,q,l,44,col,.82,4)+text(PX+l+23,q+32,v.bulkMSE.toFixed(4),28,col);
        }).join('')+text(147,769,'Second fit reverses the 15-then-resample/direct order.',27,C.muted),b*(1-c));
    }
    if(c>.001){
      const max=1.2,PX=551,PW=788,PY=342;
      const cutoff=PX+PW*T.gate/max;
      s+=group(text(148,216,'Mean relative L² in k > 7',32,C.ink)+
        results.map(([nm,v,col],i)=>{
          const q=PY+i*110,l=v.bandRel/max*PW, t=[two.low,two.fine,two.mixed][i].bandRel/max*PW;
          return text(147,q+31,nm,32,col)+rect(PX,q,l,44,col,.84,4)+text(PX+Math.max(l,t)+19,q+31,p100(v.bandRel,0),28,col)+
            group(circ(PX+t,q+22,9,C.bg,1,C.ink),e);
        }).join('')+group(circ(1208,226,8,C.bg,1,C.ink)+text(1232,235,'Fit 2',25,C.muted),e)+group(line(cutoff,267,cutoff,PY+273,C.yellow,.95,2,'5 7')+
        text(cutoff,259,'50% gate',25,C.yellow,{anchor:'middle'}),d)+
        group(text(147,741,'No method clears the gate in either fit.',38,C.yellow,{bold:true})+
          text(149,802,settings.choice==='audit'?'Collecting a fine reference is the defensible next step.':
            settings.choice==='low'?'A 15-point output has no modes above 7 to certify.':
            settings.choice==='native'?'Extra modes are present, but the measured errors are too high.':'A larger grid is not evidence of recovery.',26,C.muted),e),c);
    }
  }
  return s;
}
const render={opening:overview,grids,fourier,mixing,tap,pairs,spatial,cohort,energy,native,methods,transfer,credits:()=>''};
function sceneParams(v){
  const base=Math.floor(clamp(v,0,beats.length-1)), j=beats[base], next=beats[Math.min(base+1,beats.length-1)];
  const amount=v-base;
  if(j.key!==next.key){
    if(amount<=.5)return {j,p:j.j,alpha:1-smooth(2*amount)};
    return {j:next,p:next.j,alpha:smooth(2*amount-1)};
  }
  return {j,p:j.j+amount,alpha:1};
}
const mathCache=new Map();
let prevMarkupKey='';
function paint(v){
  const {j,p,alpha}=sceneParams(v);
  E=[];
  const markup=render[j.key](p);
  svg.innerHTML=markup;
  svg.style.opacity=alpha;
  svg.setAttribute('aria-label',j.chapter+': '+j.label);
  refs.hidden=j.key!=='credits';
  refs.style.opacity=alpha;
  const eqkey=E.map(z=>[z.e,z.x,z.y,z.px,(z.alpha*1000).toFixed(0),z.center].join('|')).join('\n');
  if(eqkey!==prevMarkupKey){
    math.innerHTML=E.map(o=>{
      if (!mathCache.has(o.e))mathCache.set(o.e,katex.renderToString(o.e,{throwOnError:false,strict:'ignore'}));
      return `<div class="equation ${o.center?'center':''}" style="left:${o.x/16}%;top:${o.y/9}%;font-size:${o.px/16}cqw;opacity:${o.alpha}">${mathCache.get(o.e)}</div>`;
    }).join('');prevMarkupKey=eqkey;
  }
  math.style.opacity=alpha;
  forms.style.opacity=j.key===beats[current].key?Math.min(1,alpha*2):'0';
}
function rangeControl(id,label,min,max,value,ticks,left,top,width,display,updated){
  const wrap=document.createElement('div');wrap.className='research-range';
  Object.assign(wrap.style,{left:left+'%',top:top+'%',width:width+'%'});
  const L=document.createElement('label');L.setAttribute('for',id);L.textContent=label;
  const input=document.createElement('input'); input.type='range';input.id=id;input.min=min;input.max=max;input.step=1;input.value=value;
  const out=document.createElement('output');out.htmlFor=id;
  const T=document.createElement('div');T.className='ticks';T.setAttribute('aria-hidden','true');
  for(const v of ticks){const z=document.createElement('span');z.textContent=v;T.append(z);}
  function seen(){const val=display(input.valueAsNumber);out.value=val;input.setAttribute('aria-valuetext',val);}
  input.addEventListener('input',()=>{seen();updated(input.valueAsNumber);paint(visible);});
  wrap.append(L,input,out,T);forms.append(wrap);seen();
}
function control(j,reset=false){
  const mode=j.key==='grids'&&j.j>=1&&j.j<=3?'grid':j.key==='mixing'&&j.j===5?'harm':j.key==='native'&&j.j===2?'sweep':j.key==='transfer'&&j.j===1?'choose':'';
  if(mode===uiKey&&!reset)return;
  uiKey=mode; forms.replaceChildren();
  if(mode==='grid') rangeControl('instrument-N','Sample count',0,3,settings.grid,['15','31','63','127'],8.7,79.7,39,v=>String(G[v]),v=>settings.grid=v);
  if(mode==='harm') rangeControl('harmonic-k','Starting mode k',2,7,settings.harm,['2','3','4','5','6','7'],8.7,83.9,34,v=>String(v),v=>settings.harm=v);
  if(mode==='sweep') rangeControl('sweep-N','Inference points',0,3,settings.sweep,['15','31','63','127'],10.7,79.8,39,v=>String(G[v]),v=>settings.sweep=v);
  if(mode==='choose'){
    const group=document.createElement('div');group.className='decision';group.setAttribute('aria-label','Choose your deployment action');group.setAttribute('role','group');
    Object.assign(group.style,{left:'9.4%',right:'9.4%',top:'87.5%'});
    for (const [code,label] of [['low','15 then resample'],['native','Run at 47'],['audit','Collect a fine reference']]){
      const button=document.createElement('button');button.type='button';button.textContent=label;button.setAttribute('aria-pressed',String(settings.choice===code));
      button.addEventListener('click',()=>{settings.choice=code;for(const s of group.children)s.setAttribute('aria-pressed',String(s===button));say.textContent='Choice recorded: '+label;});
      group.append(button);
    }
    forms.append(group);
  }
}
function fit(){
  const w=Math.min(innerWidth,(innerHeight-52)*16/9),h=9*w/16;
  Object.assign(stage.style,{width:w+'px',height:h+'px',left:(innerWidth-w)/2+'px',top:(innerHeight-48-h)/2+'px'});
}
addEventListener('resize',fit);fit();
refs.innerHTML='<h1>References and credits</h1><div id="bib"></div><p class="credit">Trajectory image and traces: original renderings from CC BY 4.0 PDEBench simulations. Measured predictions: compact 1D FNO pilot, not a reproduction of the Darcy result.<br>Fira Sans: SIL Open Font License. KaTeX: MIT. Projection and Guilloché C2: supplied local assets.</p>';
TalkSources.render(elem('bib'),TalkSources.collect(beats),{columns:2});
const nav=ProjectionControls.mount({count:beats.length,goTo:target=>go(target,'seek'),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
function frame(now){
  if(pause){job=0;return;}
  const t=clamp((now-anchor)/between,0,1);
  visible=t>=1?current:mix(from,current,smooth(t)); paint(visible);
  if(t<1){job=requestAnimationFrame(frame);run=true;}
  else{job=0;run=false;}
}
function go(n,kind='step'){
  n=clamp(int(Number(n)||0),0,beats.length-1);
  if(n===current && kind!=='init'){nav.update(n);return;}
  const previous=current;current=n;nav.update(current);cancelAnimationFrame(job);job=0;
  if(n===0 && n<previous){settings.grid=0;settings.sweep=3;settings.harm=5;settings.choice='';}
  if(beats[n].key==='grids'&&beats[n].j===1&&beats[previous].key!=='grids')settings.grid=0;
  if(beats[n].key==='grids'&&beats[n].j===2&&beats[previous].j===1)settings.grid=1;
  if(beats[n].key==='grids'&&beats[n].j===3&&beats[previous].j===2)settings.grid=3;
  if(beats[n].key==='grids'&&uiKey==='grid'&&elem('instrument-N')){
    const input=elem('instrument-N');input.value=settings.grid;input.dispatchEvent(new Event('input'));
  }
  if(beats[n].key==='mixing'&&beats[previous].key!=='mixing')settings.harm=5;
  control(beats[n],n===0);
  if(kind!=='init') history.replaceState(null,'','#'+(n+1));
  document.documentElement.dataset.beat=String(n+1);
  say.textContent=beats[n].chapter+'; '+beats[n].label;
  dispatchEvent(new CustomEvent('lecture-beat',{detail:{index:n,count:beats.length}}));
  if(reduced.matches||kind==='init'||Math.abs(n-previous)>1||pause){
    visible=n;run=false;paint(n);return;
  }
  from=visible; anchor=performance.now(); between=beats[n].key==='opening'?980:beats[n].key===beats[previous].key?440:390;
  if(Math.abs(from-n)<1e-5){visible=n;paint(n);return;}
  job=requestAnimationFrame(frame);run=true;
}
function pauseToggle(){
  pause=!pause;
  if(pause){pausedAt=performance.now();cancelAnimationFrame(job);job=0;}
  else if(run&&Math.abs(visible-current)>.0001){anchor+=performance.now()-pausedAt;job=requestAnimationFrame(frame);}
  document.documentElement.dataset.paused=String(pause);
  say.textContent=pause?'Animation paused':'Animation resumed';
}
function interact(evt){
  const k=evt.key,isRange=evt.target instanceof HTMLInputElement&&evt.target.type==='range';
  if(evt.altKey||evt.ctrlKey||evt.metaKey||evt.defaultPrevented)return;
  if(isRange&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(k))return;
  if(evt.target instanceof HTMLElement&&['BUTTON','A','INPUT'].includes(evt.target.tagName)&&[' ','Enter'].includes(k))return;
  const f={'ArrowRight':()=>go(current+1),'ArrowDown':()=>go(current+1),'PageDown':()=>go(current+1),' ':()=>go(current+1),
           'ArrowLeft':()=>go(current-1),'ArrowUp':()=>go(current-1),'PageUp':()=>go(current-1),'Home':()=>go(0),'End':()=>go(beats.length-1),
           'r':()=>go(0),'p':()=>pauseToggle()}[k];
  if(f){evt.preventDefault();f();}
}
addEventListener('keydown',interact);
reduced.addEventListener('change',()=>{if(reduced.matches){cancelAnimationFrame(job);job=0;visible=current;run=false;paint(visible);}});
const initial=/^#\d+$/.test(location.hash)?parseInt(location.hash.slice(1),10)-1:0;
window.Lecture=Object.freeze({beats,get index(){return current;},get view(){return visible;}});
go(initial,'init');
})();
