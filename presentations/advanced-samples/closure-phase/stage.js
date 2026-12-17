'use strict';
(()=>{
const D=window.EHT, W=D.witness,T=D.transfer, NI=D.inverse,C=D.cov, E=D.advariant,M=D.fit.models;
const face=document.getElementById('face'), NS='http://www.w3.org/2000/svg';
const cols=['var(--teal)','var(--pink)','var(--yellow)'], mute='var(--muted)', rule='var(--rule)', ink='var(--projection-ink)', teal=cols[0], pink=cols[1], yellow=cols[2], red='var(--red)';
const cut=(x,a,b)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
const rnd=(x,n=1)=>Number(x).toFixed(n), zz=(x,n=2)=>(x>=0?'+':'−')+rnd(Math.abs(x),n), deg=(x,n=2)=>zz(x,n)+'°';
const dm=(x)=>((x+180)%360+360)%360-180;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const forced=matchMedia('(forced-colors: active)');
const src={
 calibration:['EHT 2019 M87 Paper III, calibration and closure phase definition','https://doi.org/10.3847/2041-8213/ab0c57'],
 imaging:['EHT 2019 M87 Paper IV, observing coverage and imaging choices','https://doi.org/10.3847/2041-8213/ab0e85'],

 origin:['EHT calibrated Stokes I, 2017\n2019-D01-01, ODC PDDL','https://doi.org/10.25739/g85n-f134'],
 raw:['Exact CSV archives and station codes\nEvent Horizon Telescope (2019)','https://github.com/eventhorizontelescope/2019-D01-01'],
 phi:['Closure Statistics in Interferometric Data\nBlackburn et al. (2020), covariance and phase design','https://doi.org/10.3847/1538-4357/ab8469'],
 model:['Closure-only image objectives\nChael et al. (2018), loss and forward Fourier model','https://doi.org/10.3847/1538-4357/aab6a8'],
 gauge:['Co-polar closure invariants\nThyagarajan, Nityananda and Samuel (2022)','https://doi.org/10.1103/PhysRevD.105.043019'],
 new:['Independent interferometric observable confirms the M87* shadow\nLai et al., Nature (11 Nov 2026)','https://doi.org/10.1038/s41586-026-11241-9'],
 method:['Nature paper methods, Eq. 1 and Fig. 1\nAuthor copy and unmodified figure, CC BY 4.0','https://arxiv.org/html/2611.20418v1#Sx4.SSx2'],
 fig:['Lai et al. Fig. 1, native image\nAuthors’ CC BY 4.0 version','https://arxiv.org/html/2611.20418v1#Sx2.F1'],
 code:['GenDIReCT\nAuthor reconstruction implementation and releases','https://github.com/samlaihei/GenDIReCT'],
 lic:['Creative Commons Attribution 4.0 International\nLicense for Lai et al. Fig. 1','https://creativecommons.org/licenses/by/4.0/'],
 transfer:['EHT calibrated Stokes I, 2018\n2024-D01-01, independent observing epoch, ODC PDDL','https://doi.org/10.25739/epm5-r371'],
 codes18:['Exact 2018 station codes and CSV archive\nEvent Horizon Telescope (2024)','https://github.com/eventhorizontelescope/2024-D01-01']
};
const N=37;
const priorIndices={"0": 0, "1": 1, "2": 2, "3": 3, "6": 4, "7": 5, "8": 6, "9": 7, "11": 8, "12": 9, "13": 10, "14": 11, "15": 12, "16": 13, "17": 14, "18": 15, "19": 16, "21": 17, "22": 18, "23": 19, "24": 20, "25": 21, "26": 22, "27": 23, "28": 24, "29": 25, "30": 26, "31": 27, "34": 28, "35": 29, "36": 30};
const addedSources={4:[src.origin,src.calibration],5:[src.origin,src.calibration],10:[src.origin,src.calibration],20:[src.imaging,src.origin,src.phi],32:[src.transfer,src.calibration],33:[src.transfer,src.calibration]};
const sources=Array.from({length:N},(_,k)=>{
 const i=priorIndices[k];
 return {sources:addedSources[k]|| (i<8?[src.origin,src.raw]:i<17?[src.phi,src.gauge,src.origin]:i<24?[src.model,src.origin,src.transfer]:i<28?[src.new,src.method,src.fig,src.code,src.lic]:i<30?[src.transfer,src.codes18,src.gauge]:[])};
});
function elm(name,attr={},parent=face){const e=document.createElement(name);for(const [k,v] of Object.entries(attr)){if(k==='s')e.textContent=v;else e.setAttribute(k,v)}parent.append(e);return e}
function svg(p,n,a){const e=document.createElementNS(NS,n);for(const [k,v] of Object.entries(a))e.setAttribute(k,v);p.append(e);return e}
const stage=(a)=>svg(face,'svg',{viewBox:'0 0 1280 720',class:'plot',role:'img','aria-label':a});
const grp=(p,a={})=>svg(p,'g',a);
const lin=(p,x1,y1,x2,y2,stroke=rule,sw=1.5,dash='')=>svg(p,'line',{x1,y1,x2,y2,stroke,'stroke-width':sw,'stroke-dasharray':dash});
const cc=(p,x,y,r,fill='none',stroke='none',sw=1)=>svg(p,'circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':sw});
const rec=(p,x,y,width,height,fill='none',stroke='none')=>svg(p,'rect',{x,y,width,height,fill,stroke});
function tx(p,x,y,s,o={}){const a=svg(p,'text',{x,y,'text-anchor':o.a||'start',class:o.cls||'',style:o.c?'fill:'+o.c:''});a.textContent=s;return a}
const note=(s)=>elm('p',{class:'prompt',s});
const hd=(s)=>elm('h2',{s});
function eq(s,className=''){let e=elm('div',{class:'formula '+className});katex.render(s,e,{displayMode:true,throwOnError:true,output:'htmlAndMathml'});return e}
function ar(p,x,y,a,b,c,w=3,opt={}){
 const g=grp(p,opt), ang=Math.atan2(b-y,a-x), sx=a-8*Math.cos(ang), sy=b-8*Math.sin(ang);
 lin(g,x,y,sx,sy,c,w);
 svg(g,'path',{d:`M${a} ${b}L${a-15*Math.cos(ang-.36)} ${b-15*Math.sin(ang-.36)}L${a-15*Math.cos(ang+.36)} ${b-15*Math.sin(ang+.36)}Z`,fill:c});
 return g;
}
const caseEdge=(w,a,b)=>{
 const f=a<b?1:-1, k=f>0?a+'-'+b:b+'-'+a;
 const i=w.edges.indexOf(k),d=w.d[i];
 if(!d)throw Error('Missing '+k);
 return {a,b,k,u:d[0]*f,v:d[1]*f,m:d[2],p:d[3]*f,s:d[4],f};
};
const ring=(w)=>w.tri.map((a,j)=>caseEdge(w,a,w.tri[(j+1)%3]));
const loop=ring(W), fin=ring(T);
const loopMath=(p)=>p.map(x=>x.p).reduce((a,b)=>a+b,0);
const strain=(r)=>r[2]/r[4];
const bformat=(a,b)=>a+' → '+b;
const numtext=(p,x,y,s,o={})=>tx(p,x,y,s,{cls:(o.cls||'')+' num',...o});
function dotmap(p) {
 const g=grp(p,{class:'uv-observation'});
 const palettes=['#243340','#345968','#417b85','#519e9f','#7cd2c1','#b5ecdb'];
 const paths=palettes.map(()=>[]);
 for(const d of D.map){
  const bin=cut(Math.floor((Math.log10(Math.max(.004,d[2]))+2.4)*2.15),0,5);
  for(const s of [1,-1]){
    const x=s*d[0], y=-s*d[1];
    paths[bin].push(`M${x.toFixed(5)} ${y.toFixed(5)}h.011`);
  }
 }
 paths.forEach((pa,i)=>svg(g,'path',{d:pa.join(''),fill:'none',stroke:forced.matches?ink:palettes[i],
   'stroke-width':i>3?2.45:1.65,'stroke-linecap':'round','vector-effect':'non-scaling-stroke',opacity:i<2?.50:.78}));
 return g;
}
let intro=null, ent=0, target=0;
function axisUv(p,x,y,s,opacity,wit=true){
 const g=grp(p,{opacity});
 for(let i=-8;i<=8;i+=2){lin(g,x+i*s,y-288,x+i*s,y+288,rule,.9);lin(g,x-8*s,y-i*s,x+8*s,y-i*s,rule,.9);}
 for(const i of [-8,-4,0,4,8]){tx(g,x+i*s,y+267,String(i).replace('-','−'),{a:'middle',cls:'axis'});}
 for(const i of [-6,-3,0,3,6]){tx(g,x-8*s-23,y-i*s+7,String(i).replace('-','−'),{a:'end',cls:'axis'});}
 tx(g,x-8*s,y-306,'v (Gλ)',{a:'start',cls:'axis'});
 tx(g,x+8*s+14,y+267,'u (Gλ)',{cls:'axis'});
 return g;
}
function opening(t){
 if(!intro){
   face.replaceChildren();
   const p=stage('M87 actual Earth-rotation samples in the Fourier plane, 11 April 2017');
   intro={p,point:dotmap(p),title:elm('h1',{'aria-label':'Closure Phase in Radio Astronomy'})};
   intro.title.append('Closure Phase',document.createElement('br'),'in Radio Astronomy');
 }
 let x=mix(892,645,t),y=mix(357,338,t),s=mix(43,48,t);
 intro.point.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
 intro.title.style.opacity=String(cut(1-t/.58,0,1));intro.title.style.visibility=t>.59?'hidden':'visible';
 intro.axes?.remove();
 if(t>.72) intro.axes=axisUv(intro.p,x,y,s,(t-.72)/.28);
}
let vectorScene=null, closureMotion=0, closureGoal=0, closeRAF=0;
function uvToLoop(t){
 if(!vectorScene){
  face.replaceChildren();
  const p=stage('Three real Fourier sample coordinates form a closed array loop');
  const F=dotmap(p);F.setAttribute('transform','translate(645 338) scale(48)');
  const grid=axisUv(p,645,338,48,1);
  const faint=grp(p);W.d.forEach((d,i)=>{if(!loop.some(o=>o.k===W.edges[i]))cc(faint,645+d[0]*48,338-d[1]*48,5,ink);});
  tx(faint,122,92,'04:11:25 UTC',{cls:'small num',c:ink});
  const F0=grp(p);const G=grp(p);
  vectorScene={p,F,grid,faint,F0,G};
 }
 const {F,grid,faint,F0,G}=vectorScene;
 F.setAttribute('opacity',.64*(1-t));grid.setAttribute('opacity',1-t);faint.setAttribute('opacity',1-t);
 F0.replaceChildren();G.replaceChildren();
 const v=loop[0],n=Math.hypot(v.u,v.v), u=v.u/n, k=v.v/n;
 const desired=loop.map(z=>[z.u*u+z.v*k,-z.u*k+z.v*u]);
 const start=[274,367], points=[start];
 desired.forEach(([x,y])=>points.push([points.at(-1)[0]+x*131,points.at(-1)[1]-y*131*11]));
 const ends=[];
 loop.forEach((z,j)=>{
   const initial=[645+z.u*48,338-z.v*48], a=points[j],b=points[j+1], contact=[mix(initial[0],b[0],t),mix(initial[1],b[1],t)];
   ends.push(contact);cc(F0,...contact,7,cols[j]);
   const lt=Math.max(0,(t-.2)/.8),st=[mix(645,a[0],t),mix(338,a[1],t)];
   if(lt>0){const q=ar(G,...st,...contact,cols[j],4);q.setAttribute('opacity',lt);}
   const ab=[t>.4?(st[0]+contact[0])/2:contact[0],t>.4?(st[1]+contact[1])/2:contact[1]];
   const dx=mix([11,17,-14][j],[0,33,-20][j],t), dy=mix([-18,-14,26][j],[-35,-20,39][j],t);
   const h=tx(F0,ab[0]+dx,ab[1]+dy,bformat(z.a,z.b),{a:t>.5?'middle':j===2?'end':'start',cls:'small',c:cols[j]});
   // Retire the point labels before substituting midpoint labels.
   if(t>.25&&t<.55)h.setAttribute('opacity',String(Math.abs(t-.40)/.15));
 });
 if(t>.62){
  const q=grp(G,{opacity:(t-.62)/.38});
  lin(q,90,544,221,544,ink,2);
  tx(q,92,574,'1 Gλ along the long axis',{cls:'tiny',c:mute});
  tx(q,91,621,'Perpendicular scale ×11',{cls:'tiny',c:mute});
 }
}
function closeMove(to){
 cancelAnimationFrame(closeRAF);closureGoal=to;
 if(reduce.matches){closureMotion=to;uvToLoop(to);return}
 if(paused){uvToLoop(closureMotion);return}
 const start=closureMotion,born=performance.now(),dur=Math.max(180,1280*Math.abs(start-to));
 const tick=t=>{if(paused)return;const f=cut((t-born)/dur,0,1);closureMotion=f===1?to:mix(start,to,ease(f));uvToLoop(closureMotion);if(f<1)closeRAF=requestAnimationFrame(tick)};
 closeRAF=requestAnimationFrame(tick);
}
function correctedAngles(rows,kind,v){
 const a=rows.map(o=>o.p);
 if(kind==='station'){a[0]+=v;a[2]-=v}
 if(kind==='edge'){a[1]+=v}
 if(kind==='stored-last'){a[2]-=v}
 return a.map(dm);
}
function gainLaw(cl='gain-rule'){
 return eq("V'_{ij}=g_i V_{ij}g_j^{*},\\qquad i\\to j",cl);
}
function phasorPlot(rows,mode,modeV=0,hide=false,explain=false){
 const p=stage('Three complex samples with directed phases');
 const centers=[254,640,1026];const y=335;const r=98;
 const collection=[];
 for(let j=0;j<3;j++){
   const z=rows[j],x=centers[j],c=cols[j];
   tx(p,x,146,bformat(z.a,z.b),{a:'middle',c});
   cc(p,x,y,r,'none',rule,2);
   lin(p,x-1.12*r,y,x+1.12*r,y,rule,.8);
   lin(p,x,y-1.12*r,x,y+1.12*r,rule,.8);
   const rotor=grp(p,{transform:`translate(${x} ${y})`});ar(rotor,0,0,.86*r,0,c,4);
   cc(p,x,y,4,c);
   const val=numtext(p,x,490,'',{a:'middle',c});
   collection.push({rotor,val,x,y});
 }
 const label=hide?null:tx(p,640,556,'',{a:'middle',cls:'large num',c:teal});
 const paint=(v)=>{
  const angles=correctedAngles(rows,mode,v);
  angles.forEach((a,j)=>{const z=collection[j];z.rotor.setAttribute('transform',`translate(${z.x} ${z.y}) rotate(${-a})`);z.val.textContent=deg(a,4)});
  if(label)label.textContent='Sum '+deg(dm(angles.reduce((a,b)=>a+b,0)),4);
  return angles;
 };
 paint(modeV);
 return paint;
}
function input(id,text,min,max,value,step,format,on){
 const box=elm('div',{class:'labs one'}), lab=elm('div',{class:'lab'},box);
 elm('label',{for:id,s:text},lab);const o=elm('output',{for:id},lab);
 const r=elm('input',{id,'aria-label':text,type:'range',min,max,step,value},lab);
 function get(v){r.value=String(v);const n=+r.value;o.textContent=format(n);r.setAttribute('aria-valuetext',format(n));on(n);}
 r.addEventListener('input',()=>{cancelAnimationFrame(sweepRAF);programResume=null;get(+r.value)});
 r.addEventListener('pointerdown',()=>{cancelAnimationFrame(sweepRAF);programResume=null;});
 r.addEventListener('keydown',()=>{cancelAnimationFrame(sweepRAF);programResume=null;});
 get(value);
 return {r,get};
}
let sweepRAF=0,programResume=null,paused=false,mainRAF=0,state=-1;
function automatic(ctrl,end,dur=1150){
 if(reduce.matches)return;
 const launch=()=>{
  let v0=+ctrl.r.value,t0=performance.now();
  function take(t){if(paused)return;const f=cut((t-t0)/dur,0,1);ctrl.get(mix(v0,end,ease(f)));if(f<1)sweepRAF=requestAnimationFrame(take)}
  if(v0!==end&&!paused)sweepRAF=requestAnimationFrame(take);
 };
 programResume=launch;launch();
}
function bigAggregate(){
 const p=stage('Actual-baseline gauge-injection result from 11 April 2017');const q=D.globalCheck['2017Apr11'];
 const x=v=>360+v*4.1, y=[260,408], hi=1098;hd('Same data, new station phases');
 for(const k of [0,45,90,135,180]){lin(p,x(k),195,x(k),486,rule,1);tx(p,x(k),518,k+'°',{a:'middle',cls:'axis'});}
 tx(p,83,y[0]+8,'Baseline phase',{cls:'small'});tx(p,83,y[1]+8,'Triangle phase',{cls:'small'});
 ar(p,x(0),y[0],x(q.edge_median),y[0],pink,9);cc(p,x(0),y[1],13,teal);tx(p,x(q.edge_median)+25,y[0]+9,rnd(q.edge_median,2)+'° median change',{c:pink,cls:'small'});
 tx(p,x(0)+22,y[1]+8,'< 1.1 × 10⁻¹³° largest change',{c:teal,cls:'small'});
 tx(p,85,581,q.vis_n.toLocaleString()+' baselines; '+q.phase_n.toLocaleString()+' independent triangle coordinates',{cls:'axis'});
}
const sites4=['AA','AZ','LM','PV'];
const siteXY={'AA':[230,207],'AZ':[587,207],'LM':[587,516],'PV':[230,516]};
function graph(mode){
 const p=stage('Complete measured four-station subgraph');
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
   const u=sites4[i],v=sites4[j],a=siteXY[u],b=siteXY[v], k=u+'-'+v;
   const ss='AZ-PV'===k;
   let color=mode==='cov'&&ss?yellow:mode==='rank'?teal:rule;
   lin(p,...a,...b,color,ss&&mode==='cov'?5:2.2,mode==='cov'&&!ss?'5 6':'');
 }
 sites4.forEach((z,i)=>{const [x,y]=siteXY[z];cc(p,x,y,24,'var(--projection-ground)',ink,3);tx(p,x,y+(i<2?-36:54),z,{a:'middle',cls:'small',c:ink});});
 if(mode==='rank'){
   tx(p,835,285,'6 baseline phases',{cls:'large'});tx(p,835,356,'3 relative station phases',{cls:'small',c:mute});tx(p,835,460,'3 independent phases',{cls:'large',c:teal});eq('c_{012}-c_{013}+c_{023}-c_{123}=0','low');
 }else if(mode==='ask'){
   tx(p,835,289,'4 measured triangles',{cls:'large'});
   tx(p,835,360,'6 baseline phases',{cls:'small',c:mute});
   note('How many independent triangle phases can you make?');
 }else{
   const ordered=[['AA','AZ','PV'],['AZ','LM','PV']];
   ordered.forEach((l,j)=>{
     const [a,b,c]=l; const x=767, yy=286+j*110;
     [a,b,c,a].forEach((t,k)=>{let col=([a,b,c,a][k-1]==='AZ'&&t==='PV'||[a,b,c,a][k-1]==='PV'&&t==='AZ')?yellow:ink;
         tx(p,x+k*103,yy,t,{a:'middle',cls:'large',c:col});if(k<3)tx(p,x+52+k*103,yy,'→',{a:'middle',cls:'small',c:mute});});
   });
   note('If AZ → PV drifts by +1°, which way does each sum move?');
 }
}
function covPlot(){
 const p=stage('Correlated phase noise from the shared measured baseline');
 const x0=558,y0=365,sc=9;
 rec(p,342,149,432,432,'var(--tint)');
 for(const t of [-20,-10,0,10,20]){
  lin(p,x0+t*sc,150,x0+t*sc,581,rule,t===0?1.8:1);
  lin(p,342,y0-t*sc,775,y0-t*sc,rule,t===0?1.8:1);
  tx(p,x0+t*sc,610,t+'°',{a:'middle',cls:'tiny num',c:mute});
  tx(p,325,y0-t*sc+7,t+'°',{a:'end',cls:'tiny num',c:mute});
 }
 for(const [x,y] of C.sample){if(Math.abs(x)>24||Math.abs(y)>24)continue;cc(p,x0+x*sc,y0-y*sc,3.6,teal).setAttribute('opacity','.45')}
 tx(p,552,649,'AA → AZ → PV → AA',{a:'middle',c:mute,cls:'small'});
 tx(p,92,330,'AZ → LM',{c:mute,cls:'small'});tx(p,92,361,'→ PV → AZ',{c:mute,cls:'small'});
 tx(p,855,269,'ρ '+rnd(C.empRho,3),{c:teal,cls:'large num'});
 tx(p,855,321,'Seeded thermal draws',{c:mute,cls:'small'});
 tx(p,855,420,'ρ '+rnd(C.approxRho,3),{c:pink,cls:'large num'});
 tx(p,855,472,'Linear noise estimate',{c:mute,cls:'small'});
}
function amp(mode){
 const P=stage('Four measured amplitudes paired into a gain-invariant ratio');
 const indices=W.quadMask.map((v,i)=>[v,i]).filter(z=>z[0]);
 const top=indices.filter(z=>z[0]>0),bot=indices.filter(z=>z[0]<0);
 const ys=[250,434],positions=[];
 [top,bot].forEach((sel,j)=>{sel.forEach((r,k)=>{
   const key=W.edges[r[1]],x=267+k*320;
   tx(P,x,ys[j]-67,key.replace('-',' — '),{a:'middle',c:mode==='amp'&&key.startsWith('AA-')?yellow:ink});
   const label=tx(P,x,ys[j],rnd(W.d[r[1]][2],4)+' Jy',{a:'middle',cls:'large num'});
   positions.push({key,index:r[1],label,sign:r[0]});
 });tx(P,427,ys[j],'×',{a:'middle',c:mute,cls:'large'})});
 lin(P,155,304,704,304,rule,3);
 const out=mode==='amp'?tx(P,907,321,'',{a:'middle',c:teal,cls:'major num'}):null;
 if(mode==='ask')note('Double AA’s gain. What happens to the ratio?');
 const paint=(factor)=>{
  let sum=0;
  for(const v of positions){const mag=W.d[v.index][2]*(v.key.startsWith('AA-')?factor:1);v.label.textContent=rnd(mag,4)+' Jy';sum+=v.sign*Math.log(mag);}
  if(out)out.textContent=rnd(Math.exp(sum),5);
 };
 if(mode==='amp'){const q=input('gain-mag','AA amplitude multiplier',.5,2,1,.01,v=>rnd(v,2)+'×',paint);automatic(q,2)}
}
function translation(answer){
 const p=stage('Translate one entire source across the field');
 const x0=322,y0=345;lin(p,x0-150,y0,x0+150,y0,rule);lin(p,x0,y0-122,x0,y0+130,rule);
 const shift=answer?110:0;cc(p,x0,y0,63,'none',teal,4);cc(p,x0,y0,41,'none',teal,2);
 if(answer){const q=grp(p,{class:'mark-added'});cc(q,x0+shift,y0+45,63,'none',pink,4);cc(q,x0+shift,y0+45,41,'none',pink,2);ar(q,x0,y0,x0+shift,y0+45,yellow,3);tx(q,x0+84,y0+133,'Shifted image',{c:pink,cls:'small'});}
 if(!answer){
  eq('I_\\Delta(x)=I(x-\\Delta)\\quad\\Longrightarrow\\quad V_\\Delta(k)=e^{-2\\pi i k\\cdot\\Delta}V(k)','higher');
  eq('k_1+k_2+k_3=0','narrow');
  note('What changes in the loop sum if the whole image slides?');
 }else{
  tx(p,648,261,'Image position is not fixed',{c:teal,cls:'large'});
  tx(p,648,337,'Closures cannot calibrate total flux',{cls:'small'});
  const de=Math.abs(E.phaseDefectDeg);
  tx(p,648,432,'Rounding in this file: '+de.toExponential(1)+'°',{c:mute,cls:'small num'});
  eq('\\Delta\\Phi=-2\\pi(k_1+k_2+k_3)\\cdot\\Delta=0','low');
 }
}
function matIntro(){
 const p=stage('A real Fourier sampling matrix with eight complex observations and fixed equal-flux DC');
 const x0=401, y0=168; const g=grp(p);
 for(let i=0;i<17;i++)for(let j=0;j<52;j++){
   const cell=NI.grid[Math.round(j*38/51)], yy=NI.grid[(j*7)%39];
   const k=W.d[Math.floor((i-1)/2)];
   const angle=k?2*Math.PI*.00484813681109536*(k[0]*cell+k[1]*yy):0;
   const w=i===0?1:i%2?Math.cos(angle):-Math.sin(angle);
   rec(g,x0+j*12,y0+i*24,10,21,w>.6?teal:w<-0.6?pink:w>0?'#304e5d':'#2d344e').setAttribute('opacity',.42+(Math.abs(w)*.35))
 }
 tx(p,717,109,'1,521 image cells',{a:'middle',cls:'large'});
 tx(p,91,321,'8 complex rows',{cls:'large'});tx(p,91,361,'+ equal flux',{cls:'large',c:mute});
 tx(p,715,620,'Actual Fourier rows, 52 of 1,521 columns shown',{a:'middle',cls:'small',c:mute});
}
const valToColour=(v,hi)=>{const q=cut(v/hi,0,1)**.43;
 const c=q<.42?[Math.round(9+q*30),Math.round(17+q*197),Math.round(23+q*234)]:[Math.round(21+(q-.42)*395),Math.round(100+(q-.42)*239),Math.round(121+(q-.42)*185)];return `rgb(${c.join(',')})`
};
const mx=Math.max(...NI.lo,...NI.hi);
function heat(p,vals,x,y,s,rangeMax,grid=39,limit=55){
  const cv=elm('canvas',{width:grid,height:grid,'aria-hidden':'true',class:'map-image'});
  cv.style.cssText=`position:absolute;top:${y}px;left:${x}px;width:${s}px;height:${s}px;image-rendering:pixelated`;
  const ctx=cv.getContext('2d');
  function redraw(a){for(let k=0;k<a.length;k++){
      if(forced.matches){const q=cut(a[k]/rangeMax,0,1),g=Math.round((1-q**.44)*254);ctx.fillStyle=`rgb(${g},${g},${g})`}
      else ctx.fillStyle=valToColour(a[k],rangeMax);
      ctx.fillRect(k%grid,grid-1-Math.floor(k/grid),1,1);
  }}
  redraw(vals);
  const overlay=svg(face,'svg',{viewBox:'0 0 1280 720',class:'plot',role:'presentation','aria-hidden':'true'});
  rec(overlay,x,y,s,s,'none',rule);
  lin(overlay,x,y+s+7,x+s*.19,y+s+7,ink,2);
  tx(overlay,x,y+s+32,rnd(limit*2*.19,0)+' μas',{cls:'tiny',c:mute});
  return {redraw,scalar:()=>[],overlay,x,y,s};
}
function planes(p){
 const cons=NI.showing, G={x:930,y:351,s:650};
 function pos(z){return [G.x+G.s*z[0],G.y-G.s*z[1]]}
 lin(p,705,G.y,1168,G.y,rule,1.4);lin(p,G.x,167,G.x,532,rule,1.4);
 tx(p,1155,G.y+40,'Re',{cls:'small',c:mute});tx(p,G.x-25,179,'Im',{cls:'small',c:mute,a:'end'});
 return {cons,pos,cx:G.x,cy:G.y};
}
function nullScene(run){
 const p=stage('Two positive fixed-flux image solutions and eight same snapshot model coefficients');
 hd('The same eight measured slots');
 tx(p,908,135,'Calculated complex values at eight measured (u,v) coordinates',{a:'middle',cls:'small',c:mute});
 const x=436,y=125,s=339;const X=heat(p,NI.lo,108,y,s,mx);const Q=planes(p);
 const q=p;
 const over=X.overlay;
 const pointer=tx(over,101,548,'',{cls:'large num',c:teal});
 const pos=Q.cons.map((z,j)=>{const [a,b]=Q.pos(z.lo);cc(p,a,b,6,teal,ink,1);
  return {item:run?cc(p,a,b,7,'none',pink,2):null,data:z};});
 if(!run){
    pointer.textContent='One constructed image';
    note('Can a different nonnegative image leave all eight values unchanged?');
 }else{
    cc(over,108+s/2,y+s/2,s*10/110,'none',ink,1.8);
    const r=input('null-mix','Image interpolation',0,1,0,.01,t=>rnd(t*100,0)+'%',t=>{
      X.redraw(NI.lo.map((a,i)=>mix(a,NI.hi[i],t)));
      pointer.textContent=rnd(100*mix(NI.loCenter,NI.hiCenter,t),3)+'% central flux';
      pos.forEach(({item,data})=>{const [a,b]=Q.pos(data.lo.map((v,i)=>mix(v,data.hi[i],t)));item.setAttribute('cx',a);item.setAttribute('cy',b);});
    });
    automatic(r,1,1650);
 }
}
function newCoord(){
 const p=stage('A later measured UV location gives different predictions for these constructed images');
 const o=NI.checks[0], Q=planes(p),a=Q.pos(o.lo),b=Q.pos(o.hi);
 hd('A ninth sample can separate them');
 const x=211,y=335,sc=44;
 cc(p,x+o.u*sc,y-o.v*sc,9,yellow);
 lin(p,76,y,531,y);lin(p,x,147,x,528);
 tx(p,87,166,'v (Gλ)',{cls:'axis'});
 tx(p,545,y+18,'u (Gλ)',{cls:'axis'});
 tx(p,103,551,'AA → SM at 06:11:55 UTC',{cls:'small num',c:mute});
 for(const [v,color,title,dx,dy] of [[a,teal,'Image 1',17,34],[b,pink,'Image 2',-13,-22]]){cc(p,v[0],v[1],10,color);tx(p,v[0]+dx,v[1]+dy,title,{a:dx<0?'end':'start',c:color,cls:'small'});}
 lin(p,...a,...b,yellow,2.5,'5 6');
 tx(p,918,572,rnd(Math.hypot(o.lo[0]-o.hi[0],o.lo[1]-o.hi[1]),4)+' normalized-flux separation',{a:'middle',cls:'small num'});
}
function fitProtocol(){
 const p=stage('One training observation and two untouched closure evaluations');
 const yy=310; const data=[[182,'11 Apr 2017','Fit both families'],[639,'10 Apr 2017','Frozen evaluation'],[1098,'21 Apr 2018','Frozen evaluation']];
 lin(p,182,yy,1098,yy,rule,3);data.forEach(([x,a,b],i)=>{
  cc(p,x,yy,i?9:13,i?ink:teal);
  tx(p,x,yy-60,a,{a:'middle',cls:'large'});tx(p,x,yy+62,b,{a:'middle',cls:'small',c:i?mute:teal});
 });
 eq('r_\\phi=\\operatorname{wrap}(C\\phi_{\\rm model}-C\\phi_{\\rm data}),\\qquad r_a=A\\log\\!|V_{\\rm model}|-A\\log\\!|V_{\\rm data}|','low');
 note('Same rules, eight parameters per family.');
}
function analyticImages(){
 const p=stage('Two teaching fits, ring plus Gaussian envelope and two Gaussians');
 const arr=D.fittedImages, N=arr.grid, a=arr.ring, b=arr.gaussian;
 const max=Math.max(...a,...b);
 const L=heat(p,a,220,179,354,max,N),R=heat(p,b,710,179,354,max,N);
 tx(L.overlay,397,129,'Blurred ring + halo',{a:'middle',cls:'large',c:teal});
 tx(R.overlay,887,129,'Two Gaussians',{a:'middle',cls:'large',c:pink});
 note('Fitted only on the 11 April 2017 closure data.');
}
function scores(){
 const p=stage('Held residual measures for frozen model families; lower is better');
 const shapes=['ring','gaussian'], keys=['2017Apr10','2018Apr21'];
 const panels=[['Phase residual RMS','phaseWRMS',227],['Log-amplitude residual RMS','lnAmpWRMS',461]];
 for(const [title,key,y0] of panels){
  tx(p,82,y0-79,title,{cls:'small',c:mute});
  for(let j=0;j<2;j++){
    const y=y0+j*68,x=405,jy=[teal,pink];
    tx(p,82,y+10,['10 Apr 2017','21 Apr 2018'][j],{cls:'small'});
    for(let k=0;k<2;k++){
      const score=M[shapes[k]].tested[keys[j]][key], xa=x+score*139, yy=y+k*22;
      lin(p,x,yy,xa,yy,jy[k],8);
      tx(p,xa+17,yy+6,rnd(score,3),{cls:'tiny mono',c:jy[k]});
    }
  }
 }
 tx(p,990,130,'Ring + halo',{cls:'small',c:teal});
 tx(p,990,167,'Two Gaussians',{cls:'small',c:pink});
 tx(p,83,643,'Residuals in estimated noise units',{cls:'axis'});
}
function adScene(mode){
 const p=stage('Co-polar closure advariants for the observed three AA triangles');
 const y=185;hd(mode?'The normalization test':'Three triads with the same reference');
 if(!mode){
  gainLaw('gain-rule secondary');
  eq("\\mathcal A'_{0ab}=V'_{0a}\\,(V'_{ab}{}^*)^{-1}\\,V'_{b0}",'separate');
  E.rows.forEach((z,i)=>tx(p,264+i*375,251,z.join(' → ')+' → AA',{a:'middle',cls:'small',c:cols[i]}));
  note('What common factor survives in all three values?');
 }else{
  const labels=['Measured A','After gains','Normalized (both)'];
  const c=[teal,pink,yellow], v=[E.original,E.shifted,E.norm];
  const fmt=([a,b])=>rnd(a,3)+' '+(b>=0?'+':'−')+' '+rnd(Math.abs(b),3)+'i';
  labels.forEach((z,j)=>tx(p,153+j*390,y,z,{cls:'large',c:c[j]}));
  v.forEach((r,j)=>r.forEach((z,i)=>tx(p,154+j*390,264+i*65,fmt(z),{cls:'small num',c:c[j]})));
  eq("\\mathbf{A}'=|g_0|^2\\mathbf{A}\\quad\\Longrightarrow\\quad \\frac{\\mathbf{A}'}{\\|\\mathbf{A}'\\|_2}=\\frac{\\mathbf{A}}{\\|\\mathbf{A}\\|_2}",'low');
 }
}
function natureFigure(){
 const p=stage('Published GenDIReCT composite image reconstructions from 2017, 2018 and 2021');
 hd('Closure-conditioned images in Nature');
 elm('img',{class:'scifigure',src:'media/lai-figure1.png',alt:'Lai et al. original Fig. 1: columns for 2017, 2018 and 2021; upper unconvolved ring images and lower 20 microarcsecond convolved images.'});
}
function natureNumbers(){
 const p=stage('Comparison of two reported diameter measures in publication');
 hd('Which features agree across methods?');
 const x=v=>217+(v-38)*124,y=[310,436];
 for(let k=38;k<=45;k++){
   lin(p,x(k),208,x(k),531,rule,1);
   tx(p,x(k),572,k+' μas',{a:'middle',cls:'tiny num',c:mute});
 }
 [[42.2,1.5,'Closure-conditioned images',teal],[42.3,1.1,'Geometric forward model',pink]].forEach(([v,u,s,c],i)=>{
   lin(p,x(v-u),y[i],x(v+u),y[i],c,5); cc(p,x(v),y[i],10,c);
   tx(p,92,y[i]-37,s,{c,cls:'small'});tx(p,x(v+u)+17,y[i]+9,rnd(v,1)+' ± '+rnd(u,1)+' μas',{cls:'small num',c})
 });
 tx(p,91,614,'Lai et al. (2026): means and dispersion across epochs',{cls:'small',c:mute});
}
function transfer(answer=false){
 const p=stage('Fresh measured 2018 triangle with signed phase perturbation test');
 hd('21 April 2018 observing night');
 const edges=fin.map(z=>[bformat(z.a,z.b),deg(z.p,4)]); const mxs=[268,642,1012];
 edges.forEach(([s,n],j)=>{tx(p,mxs[j],212,s,{a:'middle',cls:'large',c:cols[j]}); tx(p,mxs[j],271,n,{a:'middle',cls:'small num'});});
 if(!answer){
   tx(p,119,408,'Add 20° at station AA.',{cls:'large'});
   tx(p,119,472,'Separately, add 20° only to the archived AA → MG phase.',{cls:'large'});
   gainLaw('gain-rule transfer-rule');
   note('Predict the loop sum in each case.');
 }else{
   const [s,g,e]=[correctedAngles(fin,'station',0),correctedAngles(fin,'station',20),correctedAngles(fin,'stored-last',20)].map(q=>deg(dm(q.reduce((a,b)=>a+b,0)),4));
   ['Observed','Station AA +20°','Stored AA → MG +20°'].forEach((l,i)=>{
    tx(p,mxs[i],433,l,{a:'middle',cls:'small',c:mute});tx(p,mxs[i],498,[s,g,e][i],{a:'middle',cls:'large num',c:i===2?pink:teal})
   });
   note('A stable closure is not a unique image.');
 }
}

// Keep all angular arithmetic on the exact EHT witness, not rounded graphic labels.
function singleOrientation(){
 const p=stage('A single 2017 EHT baseline drawn in its two orientations');
 const z=caseEdge(W,'AA','LM'), rev=caseEdge(W,'LM','AA');
 hd('Reverse the baseline, reverse its phase');
 for(const [k,me] of [z,rev].entries()){
  const x=370+537*k,y=333,co=k?pink:teal;
  cc(p,x,y,100,'none',rule,2);
  lin(p,x-130,y,x+129,y,rule);lin(p,x,y-126,x,y+126,rule);
  const rot=grp(p,{transform:`translate(${x} ${y}) rotate(${-me.p})`});
  ar(rot,0,0,89,0,co,5);
  tx(p,x,162,bformat(me.a,me.b),{a:'middle',c:co,cls:'large'});
  tx(p,x,516,deg(me.p,4),{a:'middle',c:co,cls:'large num'});
 }
 eq('V_{ji}=V_{ij}^{*}','low');
}
function phaseLedger(reveal){
 const p=stage('Trace station AA across an outgoing and an incoming measured EHT baseline');
 hd(reveal?'Add the same station error on both sides':'Follow one station through the loop');
 const sum=dm(loopMath(loop));
 const xs=[254,640,1026];
 loop.forEach((z,i)=>{
  const x=xs[i],k=i===0?72:i===2?-72:0;
  const e=tx(p,x,216,"",{a:'middle',c:cols[i],cls:'large'});
  for(const word of [z.a,' → ',z.b]){
   const w=svg(e,'tspan',word==='AA'?{fill:yellow}:{});w.textContent=word;
  }
  tx(p,x,305,deg(z.p,4),{a:'middle',c:cols[i],cls:'large num'});
  if(reveal){
   ar(p,x,333,x,380,rule,3);
   tx(p,x,426,k===0?'No AA term':(k>0?'+72° at AA':'−72° at AA'),{a:'middle',c:k?yellow:mute,cls:'small'});
   tx(p,x,492,deg(dm(z.p+k),4),{a:'middle',c:cols[i],cls:'large num'});
  }
 });
 if(reveal){
  tx(p,640,603,'Loop phase '+deg(sum,4),{a:'middle',c:teal,cls:'large num'});
 }else{
  tx(p,640,413,'Station term = first phase minus second phase',{a:'middle',cls:'small',c:mute});
  lin(p,197,448,1084,448,rule,2);
  tx(p,640,502,'If AA’s phase moves, which two arrows inherit it?',{a:'middle',cls:'large'});
 }
}
function twoKinds(){
 const p=stage('Shift one image or add structure that eight sampled coordinates do not constrain');
 hd('An invariant is not a complete image');
 for(const [x,a,b,co] of [[95,'Known symmetry','Translation changes phases but not their closed sum.',teal],[689,'Missing information','A new sample may separate two image shapes.',pink]]){
  rec(p,x,214,497,291,'var(--tint)',rule,2);
  tx(p,x+32,282,a,{c:co,cls:'large'});
  const split=b.indexOf(' ',Math.floor(b.length*.55));
  tx(p,x+32,349,b.slice(0,split),{cls:'small'});tx(p,x+32,386,b.slice(split+1),{cls:'small'});
 }
 note('Next, hold the target and the eight sample coordinates fixed.');
}
function missingLeg(answer){
 const p=stage('2018 real three station EHT triangle, hypothetical dropped LM to MG baseline');
 const xy=[[286,477],[547,185],[809,477]];
 hd('What if the array loses one baseline?');
 fin.forEach((z,i)=>{
  const a=xy[i],b=xy[(i+1)%3],c=i===1?red:cols[i];
  const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d);
  const outside=(from,sgn)=>from.map((n,j)=>n+sgn*d[j]*31/l);
  const from=outside(a,1), to=outside(b,-1);
  if(i===1){lin(p,...from,...to,c,3,'9 7');ar(p,to[0]-17*d[0]/l,to[1]-17*d[1]/l,...to,c,3);}
  else ar(p,...from,...to,c,6);
  const t=[a[0]*.57+b[0]*.43,a[1]*.57+b[1]*.43];
  tx(p,t[0]+(i===0?-53:32),t[1]+(i===2?30:-24),i===1?'Unavailable':deg(z.p,4),{a:'middle',c,cls:'small num'});
 });
 fin.forEach((z,j)=>{const a=xy[j];cc(p,...a,22,'var(--projection-ground)',ink,2);tx(p,a[0],a[1]+(j===1?-43:58),z.a,{a:'middle',cls:'large'});});
 if(answer){
  tx(p,927,260,'No 3-edge loop',{cls:'large',c:red});
  tx(p,927,320,'Two correlations remain.',{cls:'small'});
  tx(p,927,362,'Neither is closure phase.',{cls:'small'});
 }else note('Can the remaining two legs cancel every station term?');
}

function refs(){
 hd('References and credits');
 const a=elm('div',{class:'references'});TalkSources.render(a,TalkSources.collect(sources),{columns:3});
 const g=elm('p',{class:'helper refs-credit'});
 g.textContent='Measured visibility rows: EHT, ODC PDDL. Figure: Lai et al. 2026, CC BY 4.0, unmodified. All other visuals are rendered from archived values or declared calculations.';
}
function frame(i){
 intro=null;face.replaceChildren();
 switch(i){
  case 4:singleOrientation();break;
  case 5:phaseLedger(false);break;
  case 6:phasorPlot(loop,'station',0,true);gainLaw();note('Add 72° at AA. Which arrows turn, and what does the sum do?');break;
  case 7:{let p=phasorPlot(loop,'station',0,false);let r=input('phase-gain','AA phase shift',-120,120,0,1,v=>deg(v,0),p);automatic(r,72);break;}
  case 8:phasorPlot(loop,'edge',0,true);note('Add 35° just to AZ → LM. What changes now?');break;
  case 9:{let p=phasorPlot(loop,'edge',0,false);let r=input('edge-phase','AZ → LM phase error',-85,85,0,1,v=>deg(v,0),p);automatic(r,35);break;}
  case 10:phaseLedger(true);break;
  case 11:bigAggregate();break;
  case 12:graph('ask');break;
  case 13:graph('rank');break;
  case 14:graph('cov');break;
  case 15:covPlot();break;
  case 16:amp('ask');break;
  case 17:amp('amp');break;
  case 18:translation(false);break;
  case 19:translation(true);break;
  case 20:twoKinds();break;
  case 21:matIntro();break;
  case 22:nullScene(false);break;
  case 23:nullScene(true);break;
  case 24:newCoord();break;
  case 25:fitProtocol();break;
  case 26:analyticImages();break;
  case 27:scores();break;
  case 28:adScene(false);break;
  case 29:adScene(true);break;
  case 30:natureFigure();break;
  case 31:natureNumbers();break;
  case 32:missingLeg(false);break;
  case 33:missingLeg(true);break;
  case 34:transfer(false);break;
  case 35:transfer(true);break;
  case 36:refs();break;
 }
}
const isFocus=(e)=>e.target instanceof HTMLElement&&e.target.matches('input,textarea,select,button,a');
const nav=ProjectionControls.mount({count:N,goTo:i=>go(i,true),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
function move(to){
 cancelAnimationFrame(mainRAF);target=to;
 if(reduce.matches){ent=to;opening(ent);return}
 if(paused){opening(ent);return}
 const start=ent, began=performance.now(),dur=Math.max(180,1330*Math.abs(to-start));
 function tick(t){if(paused)return;const f=cut((t-began)/dur,0,1);ent=f===1?to:mix(start,to,ease(f));opening(ent);if(f<1)mainRAF=requestAnimationFrame(tick);}
 mainRAF=requestAnimationFrame(tick);
}
function go(i,seek=false){
 i=cut(i|0,0,N-1);if(i===state)return;
 const prev=state;state=i;nav.update(i);
 cancelAnimationFrame(sweepRAF);programResume=null;
 document.querySelector('#position').textContent='Slide '+(i+1)+' of '+N;
 if(i<2){
  vectorScene=null;cancelAnimationFrame(closeRAF);
  if(seek||prev<0||prev>=2){cancelAnimationFrame(mainRAF);ent=i;target=i;opening(ent);}
  else move(i);
 }else if(i<4){
   intro=null;cancelAnimationFrame(mainRAF);
   if(seek||prev<2||prev>3){cancelAnimationFrame(closeRAF);closureMotion=i-2;closureGoal=i-2;uvToLoop(closureMotion);}
   else closeMove(i-2);
 }else{intro=null;vectorScene=null;cancelAnimationFrame(mainRAF);cancelAnimationFrame(closeRAF);frame(i);}
 dispatchEvent(new CustomEvent('phase-position',{detail:i}));
}
const sizing=()=>document.documentElement.style.setProperty('--stage-scale',Math.min(innerWidth/1280,innerHeight/720));
addEventListener('resize',sizing);sizing();
forced.addEventListener('change',()=>{if(state<2){intro=null;opening(ent)}else if(state<4){vectorScene=null;uvToLoop(closureMotion)}else frame(state)});
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||isFocus(e))return;
 if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();go(state+1)}
 if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(state-1)}
 if(e.key==='Home'){e.preventDefault();go(0,true)}
 if(e.key==='End'){e.preventDefault();go(N-1,true)}
 if(e.key.toLowerCase()==='p'){e.preventDefault();paused=!paused;
  if(paused){cancelAnimationFrame(mainRAF);cancelAnimationFrame(closeRAF);cancelAnimationFrame(sweepRAF);}
  else if(state<2&&ent!==target)move(target);
  else if(state>=2&&state<4&&closureMotion!==closureGoal)closeMove(closureGoal);
  else if(programResume)programResume();
 }
});
window.PhaseStage={get index(){return state},get paused(){return paused},get entry(){return ent},get geometric(){return closureMotion},count:N,go,assets:sources};
go(0,true);
})();
