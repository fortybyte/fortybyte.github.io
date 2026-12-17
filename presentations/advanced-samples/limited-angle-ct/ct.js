'use strict';
(() => {
const D=window.CT_MEASUREMENTS, W=D.walnut, C=D.cheese;
const st=document.querySelector('#stage'), panel=document.querySelector('#panel'), carrier=document.querySelector('#wa'), title=document.querySelector('#title'), live=document.querySelector('#live');
const palette={ink:'#efeee8',mute:'#b7c2bd',line:'#3d4c47',gold:'#ffd54a',teal:'#8fe0ce',pink:'#f6a6b4',red:'#f99c86',measured:'#efeee8',grid:'#25332f'};
const s={
 slice:['A. Kak and M. Slaney, SIAM CT text\n§3.2: projection and Fourier slice geometry','https://epubs.siam.org/doi/abs/10.1137/1.9780898719277.ch3'],
 qv:['E. T. Quinto, SIAM J. Math. Anal. (1993)\nBoundary orientations stably visible with limited data','https://epubs.siam.org/doi/abs/10.1137/0524069'],
 fbp:['FIPS walnut archive\nCC BY 4.0, GroundTruthReconstruction.mat','https://zenodo.org/records/1254206'],
 wal:['Hämäläinen et al., walnut geometry and vector order\np. 6, Figure 3','https://arxiv.org/pdf/1502.04064#page=6'],
 fit:['Hämäläinen et al., source ridge baseline\np. 8, 20 dispersed views','https://arxiv.org/pdf/1502.04064#page=8'],
 cl:['Hahn et al., Approximate Inverse for Limited-Angle CT\nInverse Problems (2026), §2.1, severe ill-posedness','https://arxiv.org/html/2510.04369v1#S2.SS1'],
 final:['Hahn et al., journal version\nInverse Problems (2026)','https://doi.org/10.1088/1361-6420/ae5844'],
 dm:['Shi et al., DM4CT\nICLR 2026, Table 2, simulated industrial conditions i and v','https://arxiv.org/html/2602.18589v1#S4.T2'],
 dmgeom:['DM4CT measurement protocols\nTable 3, 40 views with angle span changed','https://arxiv.org/html/2602.18589v1#A1.T3'],
 dmn:['DM4CT, Range–Null Space Decomposition\nAppendix A.4 and Figure 4 use configuration i','https://arxiv.org/html/2602.18589v1#A1.SS4'],
 cheese:['FIPS carved-cheese sinograms and operators\nCC BY 4.0, DataLimited_128x15 and DataFull_128x15','https://zenodo.org/records/1254210'],
 chg:['Bubba et al., carved-cheese geometry\n§3, detector and angular spacing','https://arxiv.org/html/1705.05732#S3'],
 license:['Creative Commons Attribution 4.0\nArchive reuse and changes','https://creativecommons.org/licenses/by/4.0/'],
 repro:['Evidence and numerical method\nInputs, ordering, and forward checks','evidence.html']
};
const b=[
 ['Limited-Angle X-Ray Tomography','cover',[s.fbp]],
 ['The shell in the slice','move',[s.fbp]],
 ['One angle, one profile','opening-profile',[s.fbp,s.wal]],
 ['One detector bin','one-bin',[s.wal]],
 ['A row of the CT operator','weighted-ray',[s.wal]],
 ['From transmission to attenuation','transmission',[s.wal]],
 ['Angle and detector position','sino',[s.fbp,s.wal]],
 ['The stage stops turning','blocked',[s.fbp]],
 ['Place the same 20 angles','sampling-predict',[s.fbp,s.fit]],
 ['Count and angular span','sampling-reveal',[s.fbp,s.fit]],
 ['Build the restricted forward model','restricted',[s.wal]],
 ['Ask what the prior chooses','objective',[s.fit,s.repro]],
 ['A narrow scan reconstruction','narrow',[s.repro]],
 ['Two reconstructions at equal view count','matched',[s.repro]],
 ['What the fit does and does not measure','metric',[s.repro]],
 ['Errors on each method’s own views','trainerr',[s.repro]],
 ['An independent detector check','testerr',[s.repro]],
 ['Two opposite stripe hypotheses','hypotheses',[s.repro]],
 ['Check a retained angle','same-predict',[s.repro]],
 ['Their predictions coincide','same-reveal',[s.repro]],
 ['Add a direction the restricted scanner cannot see','null-equality',[s.repro]],
 ['Recover an invisible component','null-project',[s.repro]],
 ['Choose the stripe amplitude','morph',[s.repro]],
 ['The dimension comes from actual rays','dimension',[s.repro]],
 ['Which directions does an angle constrain?','slice-hold',[s.slice,s.qv]],
 ['What is absent in the narrow spectrum?','slice-reveal',[s.slice,s.qv]],
 ['A finite ambiguity is not a theorem about all CT','fourier',[s.cl,s.final]],
 ['Which omitted angle should we measure?','angle-predict',[s.repro]],
 ['A prespecified rule for an extra view','angle-score',[s.repro]],
 ['The new profile is sealed','held-predict',[s.repro]],
 ['What the detector actually read','held-reveal',[s.repro]],
 ['A discriminating view need not certify either image','held-errors',[s.repro]],
 ['When a prior breaks a tie','posterior',[s.repro,s.dmn]],
 ['A matched comparison in DM4CT','paper-hold',[s.dm,s.dmgeom]],
 ['Method differences depend on the acquisition','paper-reveal',[s.dm,s.dmgeom]],
 ['The independent cheese scan','cheese-open',[s.cheese,s.chg]],
 ['Spend one more view on the cheese','cheese-predict',[s.cheese,s.chg,s.repro]],
 ['Let the new view answer its own question','cheese-reveal',[s.cheese,s.repro]],
 ['References and credits','refs',[s.license,s.repro]]
].map(([name,key,sources])=>({name,key,sources}));
const svg=(body,w=684,h=367,aria='')=>'<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+aria+'">'+body+'</svg>';
const el=(name,cls,inside)=>'<'+name+' class="'+cls+'">'+inside+'</'+name+'>';
const text=(x,y,val,cls='',anchor='start')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'">'+val+'</text>';
const line=(x1,y1,x2,y2,cls='line',style='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="'+cls+'" '+style+'/>';
const pct=(x,n=2)=>x.toFixed(n)+'%';
function h(t){return el('h2','stage-hd',t);}
function frame(name,caption,alt='',options={}) {
 return '<figure class="frame"><div class="img-wrap"><img class="im" alt="'+(alt||caption)+'" src="media/'+name+'.png">'+(options.zoom?'<i class="zoom-box'+(options.zoom==='cheese'?' cheese-zoom':'')+'" aria-hidden="true"></i>':'')+'</div>'+(caption?'<figcaption>'+caption+'</figcaption>':'')+'</figure>';
}
function collection(f,cls='two') {return el('div','collection '+cls,f.join(''));}
function wrap(body,cls='onecol') {return el('div',cls,body);}
function eq(l,center=true){return el('div','eq'+(center?' center':''),katex.renderToString(l,{throwOnError:true,displayMode:true}));}
function formulation(rows,x='',cls=''){return wrap(el('div','derivation '+cls,rows.map(r=>eq(r)).join('')+(x?el('div','caption',x):'')));}
function key(items){return el('div','legend',items.map(([label,col,dash])=>'<span style="--key:'+col+'"'+(dash?' data-dash':'')+'>'+label+'</span>').join(''));}
function controls(id,what,min,max,step,value,out) {
 return '<div class="controls"><label for="'+id+'">'+what+'</label><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" id="'+id+'"><output id="'+id+'value" for="'+id+'">'+out+'</output></div>';
}
function profile(profiles,{max=1,w=684,h=334,bin=false,yName='Log attenuation',rows=null,from=0,to=1}={}){
 const L=52,R=w-20,T=33,B=h-64, x=(p)=>L+(R-L)*p, y=(p)=>B-p*(B-T)/max;
 let body='';
 for(let i=0;i<=4;i++){const v=max*i/4;body+=line(L,y(v),R,y(v))+text(L-9,y(v)+7,v.toFixed(max>=2?1:2),'','end');}
 body+=line(L,T,L,B,'axis')+line(L,B,R,B,'axis')+text(L,T-11,yName)+text((L+R)/2,B+54,'Detector bin','','middle');
 const m=profiles[0][1].length;
 for(let j=0;j<=4;j++){const i=Math.round(j*(m-1)/4);body+=line(x(i/(m-1)),B,x(i/(m-1)),B+8,'axis')+text(x(i/(m-1)),B+27,''+(i+1),'','middle');}
 if(bin!==false){const xx=x(bin/(m-1));body+=line(xx,T,xx,B,'line','stroke-dasharray="4 4" style="stroke:'+palette.gold+'"');}
 for(const [name,v,col,dash] of profiles){
  let str='';const start=Math.floor(from*(m-1)),stop=Math.ceil(to*(m-1));for(let i=start;i<=stop;i++){const cmd=i===start?'M':'L';str+=cmd+x(i/(m-1)).toFixed(2)+' '+y(v[i]).toFixed(2);}
  body+='<path class="trace appear" data-signal="'+name+'-line" stroke="'+col+'" '+(dash?'stroke-dasharray="12 8"':'')+' d="'+str+'"/>';
  if(bin!==false)body+='<circle data-signal="'+name+'-mark" cx="'+x(bin/(m-1))+'" cy="'+y(v[bin])+'" r="5" fill="'+col+'"/>';
 }
 return svg(body,w,h,profiles.map(a=>a[0]).join(', ')+' across detector bins');
}
function imageRow(title,fs,cls='two'){return h(title)+wrap(collection(fs,cls),'wide');}
function angleMap(kind,choice) {
 const w=1250/2, dx=132, y=174, r=117;
 const gap=(d,a0,a1)=>{const u=d*Math.PI/180; return [a0+a1*Math.sin(u), y-a1*Math.cos(u)]}
 function clockOff(ind,left,caption,schedule){
  let out='<circle cx="'+left+'" cy="'+y+'" r="'+r+'" fill="#14201d" stroke="'+palette.line+'" stroke-width="1.5"/>';
  for(let j=0;j<120;j++){
   let a=j*3;const [x1,y1]=gap(a,left,r-5),[x2,y2]=gap(a,left,r+5);
   out+=line(x1,y1,x2,y2,'line','style="stroke:'+(ind.includes(j)?palette.gold:palette.line)+';stroke-width:'+(ind.includes(j)?3.2:1)+'"');
  }
  out+=text(left,y-1,caption,'angle','middle')+text(left,y+35,'20 views','','middle')+text(left,y-r-17,'0°','','middle')+text(left,y+r+31,schedule,'angle','middle');
  return out;
 }
 const a=W.seal.retained, f=W.seal.matched;
 if(kind==='narrow')return svg(clockOff(a,w/2,'57° span','Contiguous'),w,330,'20 positions at 3-degree increments spanning 0 to 57 degrees');
 if(kind==='both')return svg(clockOff(a,w/4-8,'57° span','Contiguous')+clockOff(f,3*w/4+9,'342° sampled span','Dispersed'),w,330,'20 positions on a 57-degree arc versus 20 equally spaced around a circle');
 return svg(clockOff(a,w/2,'57° span','Contiguous'),w,330,'20 contiguous angles');
}
function axisGap(title,list,opts){
 const w=790,h=354,L=71,R=765,T=54,B=293, ymax=opts.max;
 const p=(v)=>B-(B-T)*v/ymax, step=opts.step;
 let body='';for(let v=0;v<ymax+.01;v+=step){body+=line(L,p(v),R,p(v))+text(L-11,p(v)+7,v.toFixed(opts.digits||0),'','end');}
 const dx=(R-L)/list.length;
 for(let i=0;i<list.length;i++){
  const [label,v,col]=list[i],x=L+dx*i+dx/2;
  body+=text(x,B+30,label,'','middle');
  if(v!==null){const barw=Math.min(140,dx*.51);
   body+='<rect class="appear" x="'+(x-barw/2)+'" y="'+p(v)+'" width="'+barw+'" height="'+(B-p(v))+'" fill="'+col+'"/>'+text(x,p(v)-10,opts.value(v),'metric','middle');
  }
 }
 body+=text(L,T-25,title);
 return svg(body,w,h,opts.aria||title);
}
function sinogram(mode){
 const st0=mode==='blocked'?'sino-all':'sino-all';
 let body='<div class="sino-wrap"><img src="media/'+st0+'.png" class="mini-sino" alt="Measured walnut sinogram, columns are angles and rows are detector bins">';
 body+='<div class="cut'+(mode==='blocked'?'':' idle')+'" style="left:'+20/120*100+'%"></div><span class="sino-mark'+(mode==='blocked'?'':' idle')+'" style="left:'+20/120*100+'%"></span>';
 body+='</div><div class="checkline"><span>0°</span><span>Source rotation</span><span>357°</span></div>';
 return body;
}
function drawPixels(c,arr,N,colorHi){
 const context=c.getContext('2d'), f=context.createImageData(N,N);
 for(let x=0;x<N;x++)for(let y=0;y<N;y++){
  const q=Math.min(1,Math.max(0,arr[x*N+y]/colorHi))**.8;
  const k=4*(y*N+x);
  f.data[k]=12+q*(223-12); f.data[k+1]=16+q*(229-16); f.data[k+2]=15+q*(222-15); f.data[k+3]=255;
 }
 context.putImageData(f,0,0);
}
function drawStencil(c,stencil,N){
 const context=c.getContext('2d'), im=context.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const z=stencil[y][x],n=4*(y*N+x);
  const q=Math.min(1,z/.62)**.65;
  im.data[n]=19+236*q;im.data[n+1]=25+188*q;im.data[n+2]=23+51*q;im.data[n+3]=255;
 }
 context.putImageData(im,0,0);
}
function rayHold(){
 return h('Move along the detector')+wrap('<div class="canvas-box"><canvas id="raycanvas" width="82" height="82" aria-label="Nonzero coefficients of selected measured operator row"></canvas></div>'+el('div','',el('div','value-caption','Measured attenuation at 72°')+'<p class="value gold" id="ray-observed"></p>'+controls('ray','Detector bin index',0,W.raySweep.bins.length-1,1,3,W.raySweep.bins[3])),'split left-narrow');
}
function morphHold(){
 const y=W.retainedProfile;
 return h('Change the image without changing the fit')+wrap('<div class="canvas-box"><canvas id="modelcanvas" width="82" height="82" aria-label="Pixel blend of the two nonnegative hypotheses"></canvas><i class="crop"></i></div>'+el('div','',key([['Predicted',palette.teal,false],['Measured',palette.measured,true]])+profile([['Predicted',y.a,palette.teal,false],['Measured',y.measured,palette.measured,true]],{max:1,w:640,h:275})+controls('amp','Stripe amplitude λ',-1,1,.05,0,'0.00')),'split left-narrow');
}
function legendsHeld(v,measured){
 const ss=[['A',v.a,palette.pink,false],['B',v.b,palette.teal,true]];
 if(measured)ss.push(['Measured',v.measured,palette.measured,false]);
 return key(ss.map(d=>[d[0],d[2],d[3]]))+profile(ss,{max:1,bin:W.check.bin-1,w:780,h:345});
}
function angleBars(){
 const sp=W.separation, w=830,h=363,B=300,L=62,R=804,T=50,max=Math.max(...sp)*1.12;
 const px=(v)=>L+(R-L)*v/360, py=(v)=>B-(B-T)*v/max;
 let b='';for(const y of [0,.1,.2,.3,.4,.5]) b+=line(L,py(y),R,py(y))+text(L-10,py(y)+7,y.toFixed(1),'','end');
 for(const k of [0,90,180,270,360]) b+=line(px(k),T,px(k),B)+text(px(k),B+31,k+'°','','middle');
 b+='<rect x="'+L+'" y="'+T+'" width="'+(px(60)-L)+'" height="'+(B-T)+'" fill="#ffd54a0e"/>';
 for(const k of W.seal.holdout){
  const x=px(k*3), q=py(sp[k]), yes=k===W.seal.j;
  b+=line(x,q,x,B,'line','style="stroke:'+(yes?palette.gold:palette.teal)+';stroke-width:'+(yes?5:2)+'"');
 }
 b+=text(px(W.seal.degrees_from_first),py(sp[W.seal.j])-14,W.seal.degrees_from_first+'°','highlight','middle')+text(L,T-19,'Forecast separation (L2)');
 return svg(b,w,h,'Difference between the predicted profiles for all commonly withheld angles. The largest is 165°.');
}
function cheeseAngles(){
 const w=760,h=360,L=85,R=695,y=172,r=131;
 let g='<circle cx="'+(w/2)+'" cy="'+y+'" r="'+r+'" fill="#15201e" stroke="'+palette.line+'" stroke-width="2"/>';
 for(let j=0;j<15;j++){
  const angle=24*j,x=w/2+Math.sin(angle*Math.PI/180)*r,k=y-Math.cos(angle*Math.PI/180)*r;
  if([120,240].includes(angle)){
   const a=angle===120?'120°':'240°';
   g+='<circle cx="'+x+'" cy="'+k+'" r="11" fill="none" stroke="'+palette.gold+'" stroke-width="3"/>'+text(x+(angle===120?18:-18),k+8,a,'angle',angle===120?'start':'end');
  }else g+='<circle cx="'+x+'" cy="'+k+'" r="4" fill="'+palette.line+'"/>';
 }
 g+='<path d="M '+(w/2)+' '+(y-r)+' A '+r+' '+r+' 0 0 1 '+(w/2+Math.sin(84*Math.PI/180)*r)+' '+(y-Math.cos(84*Math.PI/180)*r)+'" fill="none" stroke="'+palette.teal+'" stroke-width="5"/>';
 g+=text(w/2,y+11,'15 retained','angle','middle');
 return svg(g,w,h,'Carved cheese, 15 angles along one arc, and two new candidate test angles');
}
function slicePicture(reveal){
 const cx=532,cy=184,r=136,w=684,h=365,loc=(a,mag)=>[cx+Math.cos(a)*mag,cy-Math.sin(a)*mag], rad=a=>a*Math.PI/180;
 let body='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#121917" stroke="#687574"/>';
 body+=text(532,25,'Spatial frequency','angle','middle');
 const normal=rad(36), p0=loc(normal,-r),p1=loc(normal,r);
 body+=line(...p0,...p1,'line','style="stroke:'+palette.gold+';stroke-width:4"');
 for(let i=0;i<=57&&reveal;i+=3){
  const a=rad(i),A=loc(a,-r),B=loc(a,r);
  body+=line(...A,...B,'line','style="stroke:'+palette.teal+';stroke-width:1.1;opacity:.57"');
 }
 const strip=(x,y,a,c)=>{
  const xx=Math.cos(a)*100, yy=-Math.sin(a)*100;
  return line(x-xx,y-yy,x+xx,y+yy,'line','style="stroke:'+c+';stroke-width:4"');
 };
 const v=rad(36+90),c2=rad(116+90);
 body+=text(171,25,'Ideal parallel geometry','angle','middle');
 body+=strip(167,161,v,reveal?palette.gold:palette.ink)+strip(167,245,c2,reveal?palette.pink:palette.ink);
 const c=Math.cos(v),s=Math.sin(v);
 for(const offset of [-27,27]){
   const bx=52+offset*Math.cos(normal),by=212-offset*Math.sin(normal),xx=c*57,yy=-s*57;
   body+=line(bx-xx,by-yy,bx+xx,by+yy,'line','style="stroke:#a8b7b6;stroke-width:1.75;stroke-dasharray:4 5"');
 }
 body+=text(53,318,'Parallel rays','','middle');
 body+=text(168,93,'Boundary A','','middle')+text(168,320,'Boundary B','','middle');
 body+=line(279,45,279,327,'line','style="stroke:#344544"');
 if(reveal){
  const n0=loc(rad(116),-r),n1=loc(rad(116),r);
  body+=line(...n0,...n1,'line','style="stroke:'+palette.pink+';stroke-width:2.7;stroke-dasharray:6 8"');
  body+=text(532,352,'20 normal angles from 0° through 57°','angle','middle');
 }
 return svg(body,w,h,reveal?'In the ideal parallel-beam example, the restricted set samples frequencies normal to A, not to B. This is not a direct Fourier transform of the fan-beam walnut scans.':'An ideal parallel-beam example. A 36-degree detector normal fixes one Fourier slice. Decide which of two slanted boundaries has that normal.');
}
function runScene(k){
 const own=(w)=>pct(W.err[w].retained_tight);
 const ownD=(w)=>pct(W.err[w].retained_spaced);
 const p=W.retainedProfile;
 const o=W.check.profile;
 const all=(m)=>pct(W.err[m].shared_holdout);
 switch(k){
 case 'cover':return '';
 case 'move':return '<div class="cover-side"><strong>1,200 views</strong><span>Filtered backprojection reference</span></div>';
 case 'opening-profile':return '<div class="cover-side">'+profile([['Measured',p.measured,palette.teal,false]],{max:1,w:602,h:321})+'</div>';
 case 'one-bin':return h('One detector bin')+wrap(key([['Measured projection at 36°',palette.teal,false]])+profile([['Measured',p.measured,palette.teal,false]],{max:1,w:800,h:342,bin:37}));
 case 'weighted-ray':return rayHold();
 case 'transmission':return h('Turn transmission into a line integral')+formulation(['I=I_0\\exp\\!\\left(-\\int_{\\ell_i}\\mu\\,ds\\right)','y_i=-\\log(I/I_0)','y_i\\simeq\\sum_j A_{ij}x_j'],'A nonzero weight is a path-length contribution.');
 case 'sino':return h('The measured sinogram')+wrap(sinogram(k));
 case 'blocked':return h('Keep the first 20 views')+wrap(sinogram(k));
 case 'sampling-predict':return h('You have 20 views')+wrap(angleMap('narrow'));
 case 'sampling-reveal':return h('Same budget, different positions')+wrap(angleMap('both'));
 case 'restricted':return h('Select rows, not pixels')+formulation(['\\underbrace{A}_{9840\\times 6724}x\\simeq y','A_K=S_K A,\\qquad y_K=S_K y','\\underbrace{A_K}_{1640\\times 6724}x\\simeq y_K'],'82 detector bins per view');
 case 'objective':return h('The fit needs a prior')+formulation(['\\hat x_K=\\arg\\min_{x\\geq0}\\ \\underbrace{\\|A_Kx-y_K\\|_2^2}_{\\text{measurements}}+\\underbrace{10\\,\\|x\\|_2^2}_{\\text{chosen penalty}}'],'Same pixels, penalty and solver in both arms.');
 case 'narrow':return imageRow('The first 20 views',[frame('tight','Contiguous','Nonnegative ridge reconstruction from contiguous real angles')]);
 case 'matched':return imageRow('Only the angular placement changed',[frame('tight','Contiguous'),frame('spaced','Dispersed')]);
 case 'metric':return h('Measure a reconstruction in detector space')+formulation(['e(J,x)=100\\,\\frac{\\|A_Jx-y_J\\|_2}{\\|y_J\\|_2}','J=\\text{the same angle set for both methods}'],'The held measurement is not a reconstruction.');
 case 'trainerr':return h('Each arm on its own 20 views')+wrap(axisGap('Relative detector error (%)',[['Contiguous',W.err.tight.retained_tight,palette.pink],['Dispersed',W.err.spaced.retained_spaced,palette.teal]],{max:10,step:2,value:x=>pct(x)}));
 case 'testerr':return h('Both arms on the same 84 withheld views')+wrap(axisGap('Relative detector error (%)',[['Contiguous',W.err.tight.shared_holdout,palette.pink],['Dispersed',W.err.spaced.shared_holdout,palette.teal]],{max:35,step:7,value:x=>pct(x)}));
 case 'hypotheses':return imageRow('Two stripe variants of the contiguous fit',[frame('hyp-a','A: negative contrast','Nonnegative hypothesis A with darker stripe',{zoom:true}),frame('hyp-b','B: positive contrast','Nonnegative hypothesis B with brighter stripe',{zoom:true})]);
 case 'same-predict':return h('Keep the same retained angle')+wrap(key([['Measured at 36°',palette.measured,false]])+profile([['Measured',p.measured,palette.measured,false]],{max:1,w:792,h:335}));
 case 'same-reveal':return h('The A and B forecasts lie on top of each other')+wrap(key([['A',palette.pink,false],['B',palette.teal,true],['Measured',palette.measured,false]])+profile([['Measured',p.measured,palette.measured,false],['A',p.a,palette.pink,false],['B',p.b,palette.teal,true]],{max:1,w:792,h:335}));
 case 'null-equality':return h('One invisible image direction')+formulation(['x_A=\\hat x-z,\\qquad x_B=\\hat x+z','A_K(x_B-x_A)=2A_Kz\\simeq0','\\|A_Kz\\|_\\infty=6.05\\times10^{-17}'],'Both images stay nonnegative.');
 case 'null-project':return h('Remove everything the retained rows can see')+wrap(collection([frame('seed','Stripe proposal g'),frame('null','Invisible part z')])+el('div','stage-foot',eq('z\\;\\propto\\;(I-V_rV_r^\\top)g',false)),'wide');
 case 'morph':return morphHold();
 case 'dimension':return h('The finite matrix has room for invisible changes')+formulation(['A_K\\in\\mathbb R^{1640\\times6724}','\\dim\\ker(A_K)\\geq6724-1640=5084'],'Nonnegativity can still cut the feasible set.');
 case 'slice-hold':return h('Which boundary can this view resolve?')+wrap(slicePicture(false));
 case 'slice-reveal':return h('Angle coverage governs edge visibility')+wrap(slicePicture(true)+el('div','sub','Frequency directions are perpendicular to the corresponding edges; the finite walnut test used the actual scanning operator.'));
 case 'fourier':return h('Continuous inversion is a different claim')+formulation(['\\mathcal F_s[\\mathcal Rf](\\theta,\\omega)=\\widehat f(\\omega\\theta)','\\text{Open wedge} \\nRightarrow \\text{stable inversion}'],'Ideal parallel-beam data; compact-support uniqueness does not give stability.');
 case 'angle-predict':return h('Where should the next view go?')+wrap(collection([frame('hyp-a','A'),frame('hyp-b','B')])+el('div','stage-foot','Choose before seeing the omitted detector data.'),'wide');
 case 'angle-score':return h('Choose the view where the forecasts disagree')+wrap(angleBars());
 case 'held-predict':return h('The two 165° forecasts')+wrap(legendsHeld(o,false));
 case 'held-reveal':return h('Now open the real 165° profile')+wrap(legendsHeld(o,true));
 case 'held-errors':return h('The closer candidate still fits badly')+wrap(axisGap('Relative error in the new profile (%)',[['A',W.err.A.extra,palette.pink],['B',W.err.B.extra,palette.teal],['Dispersed fit',W.err.spaced.extra,palette.gold]],{max:35,step:7,value:x=>pct(x)}));
 case 'posterior':return h('A prior can choose between tied predictions')+formulation(['p(x\\mid y_K)\\propto p(y_K\\mid A_Kx)\\,p(x)','A_Kx_A=A_Kx_B\\ \\Longrightarrow\\ \\frac{p(x_A\\mid y_K)}{p(x_B\\mid y_K)}=\\frac{p(x_A)}{p(x_B)}'],'Pointwise density ratio under a likelihood that depends only on the forward prediction.');
 case 'paper-hold':return h('DM4CT: match 40 views and change their span')+wrap('<table><thead><tr><th>Industrial CT</th><th>40 spread</th><th>40 in 135°</th></tr></thead><tbody><tr><td>SIRT</td><td>18.40</td><td>17.86</td></tr><tr><td>DPS</td><td>21.12</td><td>?</td></tr></tbody></table>'+el('div','sub','PSNR in dB (higher is better). Author-reported simulated views.'));
 case 'paper-reveal':return h('The gap changes under the angle restriction')+wrap('<table><thead><tr><th>Industrial CT</th><th>40 spread</th><th>40 in 135°</th></tr></thead><tbody><tr><td>SIRT</td><td>18.40</td><td>17.86</td></tr><tr><td>DPS</td><td>21.12</td><td class="gold">18.21</td></tr><tr><td>DDS</td><td>22.87</td><td>21.50</td></tr></tbody></table>'+el('div','sub','DM4CT Table 2. The walnut experiment did not run these models.'));
 case 'cheese-open':return imageRow('A second physical object',[frame('cheese-a','A','First nonnegative cheese hypothesis',{zoom:'cheese'}),frame('cheese-b','B','Second nonnegative cheese hypothesis',{zoom:'cheese'})]);
 case 'cheese-predict':return h('Choose one view on the carved cheese')+wrap(cheeseAngles());
 case 'cheese-reveal':
  const ke=C.case['120'],v=C.case['240'];
  return h('The new direction matters more than the count')+wrap('<table class="mini-table"><thead><tr><th>New angle</th><th>Forecast separation (L2)</th><th>A error</th><th>B error</th></tr></thead><tbody><tr><td>120°</td><td class="gold">'+ke.gap.toFixed(2)+'</td><td>'+pct(ke.aErr)+'</td><td>'+pct(ke.bErr)+'</td></tr><tr><td>240°</td><td>'+v.gap.toFixed(2)+'</td><td>'+pct(v.aErr)+'</td><td>'+pct(v.bErr)+'</td></tr></tbody></table>'+el('div','sub','A smaller scan error can carry less power to distinguish the two hypotheses.'));
 case 'refs':return '<div class="references"><h2>References and credits</h2><div id="references"></div><p class="source-sub">Measured CC BY data from the Finnish Inverse Problems Society. FBP is a display reference. All plots are editable local renders.</p></div>';
 }
 throw new Error('Unknown hold '+k);
}
let state=-1,paused=false,currentScientific=null,draggingSeek=false;
function ratio(){st.style.setProperty('--scale',Math.min(window.innerWidth/1280,window.innerHeight/720));}
function setScientific(k){
 if(k==='weighted-ray'){
  const c=document.querySelector('#raycanvas'), input=document.querySelector('#ray'),o=document.querySelector('#rayvalue'),v=document.querySelector('#ray-observed');
  const sync=()=>{const i=Number(input.value);drawStencil(c,W.raySweep.stencils[i],W.N);o.value=W.raySweep.bins[i]; v.textContent=W.raySweep.observed[i].toFixed(4);input.setAttribute('aria-valuetext','detector bin '+W.raySweep.bins[i]);};
  input.oninput=sync;sync();currentScientific={in:input,go:sync};
 }
 if(k==='morph'){
  const c=document.querySelector('#modelcanvas'),input=document.querySelector('#amp'),o=document.querySelector('#ampvalue');
  const sync=()=>{const a=Number(input.value),arr=W.latent.x.map((d,i)=>d+a*W.latent.z[i]);drawPixels(c,arr,W.N,W.display.attenuationMax);o.value=(a>0?'+':'')+a.toFixed(2);input.setAttribute('aria-valuetext','stripe amplitude '+a.toFixed(2));};
  input.oninput=sync;sync();currentScientific={in:input,go:sync};
 }
}
const nav=ProjectionControls.mount({count:b.length,goTo:j=>show(j,true),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
document.querySelector('.projection-seek input').addEventListener('pointerdown',()=>{draggingSeek=true;});
window.addEventListener('pointerup',()=>{draggingSeek=false;});
function show(j,fromControl=false){
 j=Math.min(b.length-1,Math.max(0,j|0));if(j===state)return;
 const last=state;state=j; paused=false;
 const beat=b[j],k=beat.key;
 currentScientific=null;
 if(last<0||Math.abs(j-last)>1||draggingSeek){document.body.classList.add('seek');requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.remove('seek')));}
 title.classList.toggle('off',j!==0);
 title.setAttribute('aria-hidden',String(j!==0));
 carrier.classList.toggle('off',j>2);carrier.classList.toggle('park',j===1||j===2);carrier.setAttribute('aria-hidden',String(j>2));
 st.dataset.beat=String(j+1); st.dataset.key=k;
 const priorKey=last>=0?b[last].key:'';
 const pair=(a,b)=>(priorKey===a&&k===b)||(priorKey===b&&k===a);
 const matchedProfile=pair('same-predict','same-reveal')||pair('held-predict','held-reveal');
 const matchedSino=pair('sino','blocked');
 if(matchedProfile){
    const temp=document.createElement('div');
    temp.innerHTML=runScene(k);
    panel.querySelector('h2').textContent=temp.querySelector('h2').textContent;
    panel.querySelector('.legend').replaceChildren(...temp.querySelector('.legend').children);
    const oldChart=panel.querySelector('.chart'),newChart=temp.querySelector('.chart');
    oldChart.setAttribute('aria-label',newChart.getAttribute('aria-label'));
    const old=[...oldChart.querySelectorAll('[data-signal]')];
    const newSignals=[...newChart.querySelectorAll('[data-signal]')];
    old.forEach(a=>{if(!newSignals.some(x=>x.dataset.signal===a.dataset.signal))a.remove();});
    newSignals.forEach(a=>{if(!old.some(x=>x.dataset.signal===a.dataset.signal))oldChart.append(a);});
 } else if(matchedSino){
    panel.querySelector('h2').textContent=k==='blocked'?'Keep the first 20 views':'The measured sinogram';
    panel.querySelectorAll('.cut,.sino-mark').forEach(el=>el.classList.toggle('idle',k!=='blocked'));
 } else {
    panel.className='panel';
    panel.innerHTML=runScene(k);
    if(k==='refs')TalkSources.render(document.querySelector('#references'),TalkSources.collect(b),{columns:3});
    if(j>0&&!(j===2&&last===1)){void panel.offsetWidth;panel.classList.add('on');}
 }
 if(j===1||j===2) panel.classList.add('cover-off');
 setScientific(k);
 live.textContent=beat.name;
 nav.update(j);
 history.replaceState(null,'','#'+(j+1));
 window.dispatchEvent(new CustomEvent('ct:beat',{detail:{index:j,name:beat.name,sources:beat.sources}}));
}
window.CT_DECK={get size(){return b.length;},get state(){return state;},get beat(){return b[state];},show};
function start(){ratio();const v=Number(location.hash.slice(1));show(Number.isFinite(v)&&v>=1?v-1:0);}
function stopMotion(){
 const acts=st.getAnimations({subtree:true});
 if(paused){acts.forEach(a=>a.play());paused=false;}else{acts.forEach(a=>a.pause());paused=true;}
}
function keyboard(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input, button, a, textarea, select'))return;
 const step={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,Enter:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1};
 if(Object.hasOwn(step,e.key)){e.preventDefault();show(state+step[e.key]);return;}
 if(e.key==='Home'||e.key.toLowerCase()==='r'){e.preventDefault();show(0);return;}
 if(e.key==='End'){e.preventDefault();show(b.length-1);return;}
 if(e.key.toLowerCase()==='p'){e.preventDefault();stopMotion();return;}
}
window.addEventListener('keydown',keyboard);
window.addEventListener('resize',ratio);
window.addEventListener('hashchange',()=>{const n=Number(location.hash.slice(1));if(Number.isInteger(n)&&n>0)show(n-1);});
start();
})();
