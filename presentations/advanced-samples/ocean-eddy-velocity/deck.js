(()=>{
'use strict';
const D=window.EDDY,svg=document.querySelector('#plot'),ink=document.querySelector('#ink'),widgets=document.querySelector('#widgets'),sources=document.querySelector('#sources');
const W=1280,H=720,T='#93dfcd',P='#f0a9cc',Y='#ffd54a',R='#ff9989',I='#edf5ef',F='#abc1b9',B='#3c5552';
const OBS=['Liu et al., Scientific Data, December 6, 2026\nShipboard underway ADCP and observations','https://doi.org/10.1038/s41597-026-09000-6'];
const DATA=['Liu et al., Science Data Bank V2, ADCP.nc\nOriginal T1/T2 and F1–F7 data under CC BY 4.0','https://doi.org/10.57760/sciencedb.39349'];
const GRL=['Peng et al., Geophysical Research Letters, December 2026 issue\nSections 2.2 and 4.2, Figure 4 and supplementary Table S2','https://doi.org/10.1029/2026GL124374'];
const CODE=['Peng et al., Zenodo companion archive\nOriginal scripts, not used in the South China Sea replay','https://doi.org/10.5281/zenodo.20425306'];
const RIGHTS=['Creative Commons Attribution 4.0\nTerms for the original archived observations','https://creativecommons.org/licenses/by/4.0/'];
const deckLabels=['Title','Follow the sampled water','Two shallow vectors','Deep measurements withheld','Two different profiles','One held front','Two forecasts','Speed error','Vector error','An exact decomposition','Sweep the heading','Project the arrow','Learn a depth response','Fit only on T1','Hold whole transects','T2 comparison','Front speed','Front vector','Charge the direction','One held point','Retain a heading','Rotate one forecast','Transfer to the whole front','Try it on T2','Expose the surface clue','Surface validation','Independent velocity validation','Separate experiments','First check on unseen F7','Choose before observation','New deep observation','Score the three guesses','What would settle the question?','References'];
const slides=deckLabels.map((n,i)=>({n,sources:i===0?[OBS,DATA]:i<=23?[DATA,OBS]:i<=27?[GRL,CODE]:i<=32?[DATA,OBS]:[]}));
slides.at(-1).sources=[RIGHTS];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const tx=(x,y,s,k=27,c=I,a='start',weight=400)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" font-size="'+k+'" font-weight="'+weight+'" fill="'+c+'">'+esc(s)+'</text>';
const line=(x,y,x2,y2,c=B,w=1,d='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"'+(d?' stroke-dasharray="'+d+'"':'')+' />';
const rect=(x,y,w,h,c,s='none',rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+Math.max(0,w)+'" height="'+Math.max(0,h)+'" fill="'+c+'" stroke="'+s+'" rx="'+rx+'" />';
const circle=(x,y,r,c,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" />';
const path=(d,c,w=2,fill='none')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'" />';
const group=(s,a=1)=>'<g opacity="'+Math.max(0,Math.min(1,a))+'">'+s+'</g>';
const h=s=>tx(77,80,s,41,I,'start',600);
const sub=s=>tx(79,116,s,23,F);
const q=s=>tx(640,644,s,27,Y,'middle',600);
const len=v=>Math.hypot(...v),delta=(v,w)=>[v[0]-w[0],v[1]-w[1]],dot=(v,w)=>v[0]*w[0]+v[1]*w[1];
const fmt=(v,p=3)=>(v<0?'−':'')+Math.abs(v).toFixed(p);
const vfmt=(v,p=3)=>'('+v.map(z=>fmt(z,p)).join(', ')+')';
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));
const fromXY=(o,v,z)=>[o[0]+v[0]*z,o[1]-v[1]*z];
const rgba=(k,v)=>k.map((x,i)=>Math.round(mix(x,v[i],k[3]))).slice(0,3);
const arrow=(o,e,c=T,width=5,marker=10)=>{
 const dx=e[0]-o[0],dy=e[1]-o[1],l=Math.hypot(dx,dy); if(l<2)return circle(...o,3,c);
 const ux=dx/l,uy=dy/l, m=Math.min(marker,l*.65);
 return line(...o,...e,c,width)+path('M '+e.join(' ')+' L '+[e[0]-ux*m-uy*m*.55,e[1]-uy*m+ux*m*.55].join(' ')+' L '+[e[0]-ux*m+uy*m*.55,e[1]-uy*m-ux*m*.55].join(' ')+' Z',c,.5,c);
};
const axes=(o,x0,x1,y0,y1)=>line(x0,o[1],x1,o[1],B,2)+line(o[0],y0,o[0],y1,B,2)+tx(x1-2,o[1]+26,'east',19,F,'end')+tx(o[0]+12,y0+18,'north',19,F);
function columns(n,labels,x,y,w){return labels.map((a,i)=>rect(x+i*w,y,w-2,2,B)+tx(x+i*w+18,y+35,a,23,i===n?Y:F)).join('');}
const cDist=(a,b)=>len(delta(a,b));
const angle=(a,b)=>Math.atan2(a[1],a[0])-Math.atan2(b[1],b[0]);
const normAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const colors={copy:P,affine:Y,hybrid:'#a7c7ff',measured:T};
const lab={copy:'Copy the 20 m vector',affine:'T1 affine estimate',hybrid:'New speed, shallow heading',measured:'Measured'};
function mediaColor(v){
 const a=[29,48,45],b=v>=0?[128,196,173]:[188,102,126],t=clamp(Math.abs(v)/.56);
 return 'rgb('+a.map((x,i)=>Math.round(mix(x,b[i],t))).join(',')+')';
}
function section(t){
 const sweep=clamp((t-.25)/.75);
 const x=mix(685,160,sweep),y=mix(125,178,sweep),w=mix(552,1000,sweep),hh=mix(440,390,sweep),h0=hh/10,cols=D.title.length,cw=w/cols;
 let s='';
 D.title.forEach((r,i)=>r.slice(1).forEach((v,j)=>{s+=rect(x+i*cw,y+j*h0,cw+.15,h0+.12,mediaColor(v));}));
 if(t<.18){s+=group(tx(89,295,'Speed and Direction',55,I,'start',600)+tx(89,369,'Below an Ocean Eddy',55,I,'start',600),1-t/.18);}
 if(t>.50){
  let a=clamp((t-.50)*2);
  const ids=[27,48].map(e=>D.title.findIndex(r=>r[0]===e));
  s+=group(tx(82,91,'Eastward flow along the survey',40,I,'start',600)+tx(162,159,'Survey record',23,F)+tx(1160,159,'Eastward current (m/s)',23,F,'end')+
  [20,68,116,164].map(d=>tx(x-17,y+(d-20)/16*h0+h0*.70,d+' m',21,F,'end')).join('')+
  ids.map((k,j)=>line(x+(k+.5)*cw,y-8,x+(k+.5)*cw,y+hh+6,j?P:T,2,'5 4')+tx(x+(k+.5)*cw,y+hh+37,j?'B':'A',23,j?P:T,'middle',600)).join('')+
  [0,1,2,3,4].map((a,i)=>rect(690+i*80,628,76,12,mediaColor((a-2)/4))).join('')+tx(690,661,'−0.50',19,F)+tx(888,661,'0',19,F,'middle')+tx(1088,661,'+0.50',19,F,'end')+
  tx(158,607,'Shipboard observations',24,T,'start',600),a);
 }
 return s;
}
function shallow(i,p=1){
 const a=D.example[0],b=D.example[1],x1=340,x2=950,y=365,k=950;
 let s=h(i===2?'Two similar shallow measurements':'How different could they be below?')+sub('Observed at 20 m in the same transect');
 for(const [x,z,c,label] of [[x1,a,T,'A'],[x2,b,P,'B']]){
  const o=[x,y];s+=axes(o,x-150,x+180,y-158,y+50)+arrow(o,fromXY(o,z.visible,k),c,6,15)+tx(x-140,y-180,label,32,c,'start',600)+tx(x,y+111,vfmt(z.visible)+' m/s',28,c,'middle');
 }
 if(i===2)s+=tx(640,576,'Gap from unrounded vectors: '+D.shallowGapOriginal+' m/s',31,I,'middle',600);
 else s+=q('Would those two arrows constrain the deeper flow?');
 return s;
}
function profiles(i,p=1){
 let s=h('The deep profiles are different')+sub('Five measurements from 100 to 164 m');
 const a=D.example[0],b=D.example[1],x0=260,x1=1100,w=x1-x0,base=195;
 for(const [k,d] of D.depth.slice(5).entries()){
  const y=base+76*k;
  s+=tx(121,y+6,d+' m',22,F)+line(x0,y,x1,y,B,1)+line(x0+w*.5,y-23,x0+w*.5,y+22,B,1);
  for(const [z,c,j] of [[a,T,0],[b,P,1]]){
   const v=z.actual[k+5];const o=[x0+w*.5,y+(j?12:-12)], e=fromXY(o,v,430*p);
   s+=arrow(o,e,c,4,9);
  }
 }
 s+=tx(225,592,'A',23,T,'start',600)+tx(274,592,'B',23,P,'start',600);
 if(p>.7)s+=group(tx(1100,592,'Deep vector RMS gap: 0.346 m/s',28,I,'end',600),clamp((p-.7)/.3));
 return s;
}
const vecs=(ex,j)=>({measured:ex.actual[j+5],copy:ex.copy[j],affine:ex.affine[j],hybrid:ex.hybrid[j]});
function front(i,p=1){
 const ex=D.witness,d=vecs(ex,ex.j),title={5:'Keep the deep observation hidden',6:'Two forecasts at the same depth',7:'Which predicts the speed?',8:'Which predicts the velocity?'}[i];
 const o=[419,446], k=410;
 let s=h(title)+sub('One illustrative held frontal sample at '+D.depth[ex.j+5]+' m')+axes(o,176,772,180,568);
 const keys=i===5?['copy']:i===6?['copy','affine']:['copy','affine','measured'];
 for(const key of keys){
  const c=colors[key],v=d[key],e=fromXY(o,v,k);
  s+=arrow(o,e,c,6,13)+circle(...e,4,c);
 }
 if(i>=7){
  const m=d.measured;
  if(i===7){
   for(const k0 of ['copy','affine','measured'])s+=circle(...o,len(d[k0])*k,'none',colors[k0],k0==='measured'?2:1);
  }else{
   const e=fromXY(o,m,k),vals=[['copy',P],['affine',Y]];
   for(const [s0,col] of vals){const a=fromXY(o,d[s0],k);s+=line(...e,mix(e[0],a[0],p),mix(e[1],a[1],p),col,4,'8 6');}
  }
 }
 for(const [j,key] of (i===5?['copy']:keys).entries()){
  const y=239+j*79,v=d[key], m=d.measured;
  s+=line(790,y-9,827,y-9,colors[key],5)+tx(841,y,lab[key],25,colors[key]);
  if(i===6)s+=tx(842,y+30,fmt(len(v))+' m/s predicted speed',22,F);
  if(i>=7&&key!=='measured')s+=tx(842,y+30,fmt(i===7?Math.abs(len(v)-len(m)):cDist(v,m))+' m/s error',22,F);
 }
 if(i===6)s+=q('A shorter arrow is not necessarily a closer arrow.');
 if(i===7)s+=q('The fitted speed is closer.');
 if(i===8&&p>.7)s+=group(q('The fitted velocity is farther away.'),clamp((p-.7)/.3));
 return s;
}
let values={angle:65,probe:65,blend:0};
function geom(i,p=1){
 const q0=.45,r=.46,a=(i===10?values.angle:82)*Math.PI/180;
 const obs=[q0,0],pred=[r*Math.cos(a),r*Math.sin(a)],o=[325,400],k=490;
 let s=h(i===9?'Split the error into two costs':i===10?'Turn without changing speed':'Project onto the measured heading')+
     sub(i===10?'Illustrative arrows with fixed magnitudes 0.45 and 0.46 m/s':'Use one triangle, not two incompatible metrics')+axes(o,135,698,150,474);
 const e=fromXY(o,obs,k),v=fromXY(o,pred,k);
 s+=arrow(o,e,T,6,15)+arrow(o,v,Y,6,15)+line(...e,mix(e[0],v[0],p),mix(e[1],v[1],p),P,4,'7 5');
 s+=tx(e[0]+12,e[1]+52,'measured',22,T);
 if(i===10){s+=tx(752,173,values.angle+'° between vectors',28,Y);}
 else s+=tx(v[0]+85,v[1]+5,'prediction',22,Y);
 if(i===11){s+=line(v[0],v[1],v[0],o[1],F,2,'4 4')+circle(v[0],o[1],5,P)+tx(100,480,'Signed parallel projection and cross-flow are different.',24,F);}
 const speed=(r-q0)**2,phase=2*q0*r*(1-Math.cos(a));
 if(i===10){
  const scale=450/(4*q0*r);
  s+=tx(753,233,'Squared speed error',26,F)+tx(1120,233,fmt(speed,4),28,I,'end')+line(751,253,1125,253,B,2)+rect(751,248,speed*scale,12,P);
  s+=tx(753,317,'Direction penalty',26,F)+tx(1120,317,fmt(phase,4),28,I,'end')+line(751,337,1125,337,B,2)+rect(751,332,Math.min(375,phase*scale),12,Y);
  s+=tx(753,411,'Squared vector error',26,F)+tx(1120,411,fmt(speed+phase,4),28,I,'end')+tx(1120,446,'m²/s²',21,F,'end');
 }
 return s;
}
function training(i){
 const title={12:'Fit the response to shallow flow',13:'Freeze all coefficients',14:'Withhold complete transects'}[i];
 let s=h(title);
 if(i===12){
  const o=[314,394],k=500;
  const mu=D.coef.mu,tar=D.coef.at148,source=[values.probe/200-0.2,.30],de=delta(source,mu),b=D.coef.b148;
  const pred=[tar[0]+de[0]*b[0][0]+de[1]*b[1][0],tar[1]+de[0]*b[0][1]+de[1]*b[1][1]];
  s+=axes(o,102,580,167,454)+arrow(o,fromXY(o,source,k),T,6,12)+tx(125,484,'Illustrative 20 m input',27,T)+arrow(o,fromXY(o,pred,k),Y,5,10)+tx(125,516,'Estimated 148 m output',26,Y);
  s+=tx(880,256,'Illustrative input',26,F,'middle')+tx(880,300,vfmt(source)+' m/s',28,T,'middle')+tx(880,365,'Fitted output',26,F,'middle')+tx(880,411,vfmt(pred)+' m/s',28,Y,'middle')+tx(884,458,'Change eastward input only.',21,F,'middle');
 }else if(i===13){
  s+=sub('T1 affine estimate: a linear map and an offset, fit on 49 profiles')+tx(201,220,'Centered shallow components',28,T)+tx(201,500,'Output means restored after fitting.',25,F)+tx(201,541,'0.025 m/s is a ridge scale, not an instrument specification.',22,F);
 }else{
  const cohorts=[[D.n.T1,'Fit',T,'T1'],[D.n.T2,'Hold',P,'T2'],[D.n.Fronts,'Hold',Y,'F1–F7']];
  for(const [j,[n,k,c,v]] of cohorts.entries()){const x=90+390*j;s+=rect(x,255,335,245,'#1c2b29',B,8)+tx(x+30,311,v,29,c,'start',600)+tx(x+30,365,n+' profiles',37,I,'start',600)+tx(x+30,414,k==='Fit'?'Learn the mapping':'No refitting',24,F);}
  s+=q('Held targets at five common depths: 100, 116, 132, 148 and 164 m.');
 }
 return s;
}
function pairedBars({title,desc,k1,k2,vals,unit='m/s',max=.34,choice=false,p=1,note=''}){
 let s=h(title)+sub(desc);const starts=[181,700], xw=405;
 for(let a=0;a<2;a++){
  const x=starts[a];s+=tx(x,205,[k1,k2][a],26,F);
  for(let j=0;j<vals.length;j++){
    const [v1,v2,l,c]=vals[j],y=260+108*j, v=[v1,v2][a];
    s+=tx(x,y-12,l,23,c)+rect(x,y,xw,22,'#20332f')+rect(x,y,xw*clamp(v/max)*p,22,c);
    if(p>.06)s+=tx(x+xw,y+54,fmt(p*v)+' '+unit,24,I,'end');
  }
 }
 if(note&&p>.85)s+=group(q(note),clamp((p-.85)/.15));
 return s;
}
function scores(i,p=1){
 const a=D.score.T2,b=D.score.Fronts,rows=(d,keys)=>keys.map(k=>[d[k].speed_rmse,d[k].component_rmse,lab[k],colors[k]]);
 if(i===15)return pairedBars({title:'The affine estimate improves both on T2',desc:'Same 62 held profiles at five common depths',k1:'Speed RMSE',k2:'Component RMSE',vals:rows(a,['copy','affine']),max:.34,p});
 if(i===16||i===17){
  let s=h(i===16?'Fronts: test the speeds first':'Now test the velocity components')+sub('Same 70 profiles from seven fronts, held at five common depths');
  const var0=i===16?'speed_rmse':'component_rmse',max=.34;
  for(const [i,k] of ['copy','affine'].entries()){const v=b[k][var0],x=250,y=268+133*i,w=700;s+=tx(x,y-15,lab[k],27,colors[k])+rect(x,y,w,36,'#273a35')+rect(x,y,w*v/max*p,36,colors[k])+tx(x+w,y+76,fmt(v*p)+' m/s',29,I,'end');}
  if(p>.85)s+=group(q(i===16?'Lower speed error. Is that enough?':'The ranking reverses.'),clamp((p-.85)/.15));
  return s;
 }
 if(i===22)return pairedBars({title:'New speed, shallow heading',desc:'Held frontal transects, no refit',k1:'Speed RMSE',k2:'Component RMSE',vals:rows(b,['copy','affine','hybrid']),max:.34,p});
 if(i===23)return pairedBars({title:'But borrow the heading on T2?',desc:'Same 62 T2 profiles, same five blocked levels',k1:'Speed RMSE',k2:'Component RMSE',vals:rows(a,['copy','affine','hybrid']),max:.34,p,note:'Keeping the shallow heading can hurt.'});
 return '';
}
function budget(i,p=1){
 const met=D.score.Fronts,x=260,w=680;
 let s=h(i===18?'Who used the squared-error budget?':'One measured example exposes the cost')+sub(i===18?'Mean squared vector error over the same frontal vectors':'Held selected F6 record, 164 m');
 const vs=vecs(D.witness,D.witness.j);
 const rows=i===18?['copy','affine'].map(k=>[lab[k],met[k].speed_mse,met[k].direction_mse]):['copy','affine'].map(k=>{
  const b=(len(vs[k])-len(vs.measured))**2;return [lab[k],b,cDist(vs[k],vs.measured)**2-b];
 });
 const top=i===18? .17:.40;
 rows.forEach(([n,a,b],j)=>{const y=252+j*136;s+=tx(x,y-16,n,25,I)+rect(x,y,w,38,'#26342e')+rect(x,y,w*p*a/top,38,P)+rect(x+w*p*a/top,y,w*p*b/top,38,Y)+tx(x+w,y+76,fmt((a+b)*p,4)+' m²/s²',26,F,'end');});
 s+=rect(263,554,16,16,P)+tx(292,570,'Squared speed error',23,F)+rect(593,554,16,16,Y)+tx(623,570,'Direction penalty',23,F);
 return s;
}
function hybrid(i,p=1){
 const v=vecs(D.witness,D.witness.j),o=[520,344],k=392,am=len(v.affine);
 const start=Math.atan2(v.affine[1],v.affine[0]),diff=normAngle(Math.atan2(v.copy[1],v.copy[0])-start);
 const t=i===21?values.blend/100:p;
 const a=start+diff*t;const b=[am*Math.cos(a),am*Math.sin(a)];
 let s=h(i===20?'Keep the speed. Change the heading.':'Rotate the same learned speed')+sub(i===20?'Keep the fitted radius and turn toward the observed 20 m heading.':'Start at the fitted heading and turn toward the observed 20 m direction.')+axes(o,202,920,177,520)+circle(...o,am*k,'none',B,2)+arrow(o,fromXY(o,v.copy,k),P,4,12)+arrow(o,fromXY(o,v.measured,k),T,5,12)+arrow(o,fromXY(o,b,k),Y,7,15);
 s+=tx(876,251,'Measured deep vector',22,T)+tx(876,298,'Observed 20 m heading',22,P)+tx(876,345,'Rotating forecast',22,Y)+tx(876,400,fmt(len(b))+' m/s fixed radius',24,I)+tx(876,478,fmt(cDist(b,v.measured))+' m/s vector error',23,I);
 return s;
}
function research(i,p=1){
 let s=h({24:'A different experiment with satellite data',25:'Which model best fits the surface?',26:'Which model best matches deep velocity?',27:'Two checks, two winners'}[i])+sub(i===25?'Mean held sea-surface-height anomaly RMSE':i===26?'Reported velocity RMSE across two independently held ADCP transects':'Peng et al., western Mediterranean, 2026');
 if(i===24){
   const a=[[970,'Future validation',P],[447,'Assimilation ends',Y],[180,'Assimilate',T]];
   s+=tx(174,244,'Surface Water and Ocean Topography (SWOT)',30,T)+line(174,334,1102,334,B,4)+a.map(([x,z,c])=>circle(x,334,9,c)+tx(x,392,z,25,c,x===970?'end':'start')).join('');
   s+=tx(174,470,'Assimilation uses observations to update a model state.',29,I)+tx(174,518,'Shipboard velocity was never assimilated.',27,T);
 }else if(i===25||i===26){
  const a=i===25?[1.63,1.98]:[100,80],uw=i===25?'cm':'% of SWOT-only error',max=i===25?2.1:110;
  [['SWOT only',P],['Joint assimilation',Y]].forEach(([name,c],j)=>{
   const x=232,y=262+115*j,w=740,v=a[j];
   s+=tx(x,y-15,name,29,c)+rect(x,y,w,30,'#253833')+rect(x,y,w*v/max*p,30,c)+tx(x+w,y+64,(i===25?fmt(v*p,2):Math.round(v*p))+' '+uw,27,I,'end');
  });
  if(i===26&&p>.87)s+=group(q('Compare against independently held shipboard ADCP.'),clamp((p-.87)/.13));
 }else{
  s+=tx(180,259,'Surface height validation',28,F)+tx(730,259,'Held velocity sections',28,F)+tx(180,327,'SWOT only',43,P,'start',600)+tx(730,327,'Joint',43,Y,'start',600)+line(643,216,643,380,B,1)+tx(640,529,'Do not use one measured variable to certify another.',32,I,'middle',600);
 }
 return s;
}
function transfer(i,p=1){
 const data=D.transfer,v=vecs(data,data.j),o=[426,435],k=420;
 let s=h({28:'A new front. Same procedure.',29:'Commit a comparison first',30:'Reveal the 164 m measurement',31:'A matched test of all three'}[i])+sub('First complete F7 record; deepest scored bin fixed');
 if(i===28){
  const d=data.visible;s+=axes(o,180,910,154,516)+arrow(o,fromXY(o,d,k),P,6,12)+tx(839,267,'Measured at 20 m',28,P)+tx(839,314,vfmt(d)+' m/s',25,F)+q('Only the shallow observation enters the estimators.');return s;
 }
 if(i===31){
  const m=v.measured;
  const rows=['copy','affine','hybrid'].map(k0=>[Math.abs(len(v[k0])-len(m)),cDist(v[k0],m),lab[k0],colors[k0]]);
  return pairedBars({title:'Same learned speed, different vector error',desc:'Deep observation reveals the error at 164 m',k1:'Speed error',k2:'Vector error',vals:rows,max:.50,p,note:'Shared fitted magnitude: '+D.transferSharedRadius+' m/s (rounded).'});
 }
 s+=axes(o,156,900,148,549);
 for(const [idx,key] of ['copy','affine','hybrid','measured'].entries()){
  if(i===29&&key==='measured')continue;
  const e=fromXY(o,v[key],k);const a=key==='measured'?p:1;
  s+=group(arrow(o,e,colors[key],key==='measured'?7:5,13)+line(869,205+idx*75,901,205+idx*75,colors[key],5)+tx(917,214+idx*75,lab[key],24,colors[key])+tx(917,249+idx*75,vfmt(v[key])+' m/s',22,F),a);
 }
 if(i===29)s+=tx(160,597,'Components shown rounded.',22,F)+q('Which forecasts tie in speed error?');
 else if(p>.86)s+=group(q('Affine and hybrid share '+D.transferSharedRadius+' m/s (rounded).'),clamp((p-.86)/.14));
 return s;
}
function finish(){
 return h('Test the quantity you need')+tx(640,262,'A good speed forecast does not certify direction.',37,I,'middle',600)+tx(640,349,'Below an eddy, measure vectors at depth.',36,T,'middle',600)+tx(640,494,'A held transect is not a new independent ocean campaign.',28,F,'middle');
}
function body(i,p=1){
 if(i<=1)return section(i);
 if(i<=3)return shallow(i);
 if(i===4)return profiles(i,p);
 if(i<=8)return front(i,p);
 if(i<=11)return geom(i,p);
 if(i<=14)return training(i);
 if(i<=17||i===22||i===23)return scores(i,p);
 if(i===18||i===19)return budget(i,p);
 if(i===20||i===21)return hybrid(i,p);
 if(i<=27)return research(i,p);
 if(i<=31)return transfer(i,p);
 if(i===32)return finish();
 return '';
}
const eq={
 9:[[719,236,525,28,'\\|\\hat{\\mathbf{u}}-\\mathbf{u}\\|^2 = \\hat{s}^2+s^2-2\\hat{s}s\\cos\\theta'],[719,351,525,28,'=(\\hat{s}-s)^2+2\\hat{s}s(1-\\cos\\theta)']],
 11:[[698,235,481,30,'\\hat u_{\\parallel}=\\hat s\\cos\\theta'],[698,326,481,30,'\\hat u_{\\perp}=\\hat s\\sin\\theta']],
 13:[[198,270,855,34,'B=(X^\\top X+(n-1)\\lambda^2 I)^{-1}X^\\top Y'],[198,374,855,34,'\\hat{\\mathbf{u}}_d=\\bar{\\mathbf{u}}_d+(\\mathbf{u}_{20}-\\bar{\\mathbf{u}}_{20})B_d']]
};
const controls={
 10:{k:'angle',name:'Angle between the vectors',min:0,max:180,step:1,ticks:['0°','90°','180°'],value:v=>v+' degrees'},
 12:{k:'probe',name:'Illustrative eastward input at 20 m',min:0,max:140,step:1,ticks:['−0.20 m/s','+0.15 m/s','+0.50 m/s'],value:v=>fmt(v/200-.2)+' metres per second'},
 21:{k:'blend',name:'Rotation toward the observed 20 m heading',min:0,max:100,step:1,ticks:['Fitted heading','Half rotation','Observed 20 m heading'],value:v=>v+' percent of the rotation'}
};
let current=-77, cm=-77;
function math(i,a=1){
 if(current!==i){
  ink.replaceChildren();
  for(const [x,y,w,fs,ex] of (eq[i]??[])){
   const div=document.createElement('div');div.className='math';div.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;font-size:'+fs+'px';
   katex.render(ex,div,{throwOnError:true,displayMode:false});ink.append(div);
  }
  current=i;
 }
 ink.style.opacity=String(a);
}
function widget(i){
 if(cm===i)return;cm=i;widgets.replaceChildren();
 const spec=controls[i];if(!spec)return;
 const div=document.createElement('div'),label=document.createElement('label'),inp=document.createElement('input'),ticks=document.createElement('div');
 inp.type='range';inp.id='science-'+spec.k;inp.min=spec.min;inp.max=spec.max;inp.step=spec.step;inp.value=values[spec.k];inp.setAttribute('aria-valuetext',spec.value(inp.valueAsNumber));label.textContent=spec.name;label.htmlFor=inp.id;ticks.className='tickrow';
 for(const a of spec.ticks){let e=document.createElement('span');e.textContent=a;ticks.append(e);}
 div.append(label,inp,ticks);widgets.append(div);
 inp.addEventListener('input',()=>{values[spec.k]=inp.valueAsNumber;inp.setAttribute('aria-valuetext',spec.value(values[spec.k]));draw(frame);});
}
let frame=0, running=null, paused=false, pending=0;const stats={camera:0,deep:0,vector_error:0,budget:0,forecast:0,transfer:0};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const pairs={"0:1":"camera","3:4":"deep","7:8":"vector_error","17:18":"budget","19:20":"forecast","29:30":"transfer"};
function draw(i,p=1,f=i,kind=''){
 const moving=p<.9999&&i!==f;
 sources.hidden=i!==33||moving;
 let s='';
 if(!moving){s=body(i);math(i);widget(i);}
 else{
  widget(-1);
  let z=i>f?p:1-p;
  if(kind==='camera'){stats.camera=z;s=section(z);math(-1);}
  else if(kind==='deep'){
   s=z<.32?group(shallow(3),1-z/.32):group(profiles(4,clamp((z-.34)/.66)),clamp((z-.34)*2.5));stats.deep=z;math(-1);
  }
  else if(kind==='vector_error'){stats.vector_error=z;s=z<.25?group(front(7),1-z/.25):group(front(8,clamp((z-.25)/.75)),clamp((z-.25)*3));math(-1);}
  else if(kind==='budget'){stats.budget=z;s=z<.33?group(scores(17),1-z/.33):group(budget(18,clamp((z-.34)/.66)),clamp((z-.34)*3));math(-1);}
  else if(kind==='forecast'){stats.forecast=z;s=z<.30?group(budget(19),1-z/.30):group(hybrid(20,clamp((z-.31)/.69)),clamp((z-.31)*3));math(-1);}
  else if(kind==='transfer'){stats.transfer=z;s=transfer(30,z);math(-1);}
  else{const a=p<.42?1-p/.42:clamp((p-.57)/.43);const w=p<.42?f:i;s=group(body(w),a);math(w,a);}
 }
 svg.innerHTML=s;
}
const now=()=>performance.now();
const navigate=ProjectionControls.mount({count:slides.length,goTo:n=>go(n,false),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
function announce(){
 navigate.update(frame);
 document.querySelector('#position').textContent='Slide '+(frame+1)+' of '+slides.length;
 dispatchEvent(new CustomEvent('talk:frame',{detail:{frame}}));
}
function renderStep(z){const rb=running;if(!rb)return;rb.t=clamp(z);const a=rb.t*rb.t*(3-2*rb.t);draw(rb.to,a,rb.from,rb.kind);}
function tick(t){
 if(!running||paused)return;
 const z=running.unit+(t-running.s)/running.d;
 if(z>=1){running=null;draw(frame);return;}
 renderStep(z);pending=requestAnimationFrame(tick);
}
function go(n,animate=true){
 n=Math.max(0,Math.min(slides.length-1,+n));if(n===frame)return;
 let prev=frame, old=running;
 cancelAnimationFrame(pending);
 paused=false;running=null;
 frame=n;announce();
 const pair=pairs[[Math.min(n,prev),Math.max(n,prev)].join(':')];
 if(animate&&!reduce.matches&&Math.abs(n-prev)===1){
  const unit=old&&old.from===n&&old.to===prev?1-old.t:0;
  running={from:prev,to:n,t:unit,unit,s:now(),d:pair?1450:650,kind:pair??''};renderStep(unit);pending=requestAnimationFrame(tick);
 }else draw(frame);
}
function hold(){
 if(!running)return;
 paused=!paused;cancelAnimationFrame(pending);
 if(!paused){running.unit=running.t;running.s=now();pending=requestAnimationFrame(tick);}
 else renderStep(running.t);
}
function replay(){
 const n=frame;if(!n){go(1,false);go(0,false);return;}
 go(n-1,false);go(n,true);
}
addEventListener('keydown',e=>{
 if(['INPUT','BUTTON','A'].includes(e.target.tagName))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();go(frame+1);}
 else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(frame-1);}
 else if(e.key.toLowerCase()==='p'){e.preventDefault();hold();}
 else if(e.key.toLowerCase()==='r'){e.preventDefault();replay();}
 else if(e.key==='Home'){e.preventDefault();go(0,false);}
 else if(e.key==='End'){e.preventDefault();go(slides.length-1,false);}
});
const resize=()=>document.documentElement.style.setProperty('--scale',String(Math.min(innerWidth/W,innerHeight/H)));
addEventListener('resize',resize);resize();announce();draw(0);
TalkSources.render(document.querySelector('#links'),TalkSources.collect(slides),{columns:1});
window.Deck={slides,count:slides.length,go,replay,get frame(){return frame},get progress(){return running?.t??1},get playing(){return!!running&&!paused},get stats(){return {...stats}}};
})();
