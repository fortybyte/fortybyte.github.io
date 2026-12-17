'use strict';
const D=MICRO_DATA, $=id=>document.getElementById(id), scene=$('scene'), stage=$('stage'), plate=$('plate'), pers=$('persistent');
const esc=x=>String(x).replace(/[&<>"']/g,c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'})[c]);
const ref={
data:['Prakash et al., Mouse skull nuclei source stacks\nZenodo 5156960, CC BY 4.0','https://doi.org/10.5281/zenodo.5156960'],
pre:['Salmon et al., Low-COSDD\nDecember 16, 2026 preprint, §2.2 and Eq. 3','https://arxiv.org/html/2612.26863v1#S2.SS2'],
fig:['Low-COSDD original figure and license\nFig. 1, CC BY 4.0','https://arxiv.org/html/2612.26863v1#S2.F1'],
tab:['Low-COSDD reported results\nTable 1 and §3.3','https://arxiv.org/html/2612.26863v1#S3.T1'],
coarse:['Low-COSDD reported coarsening control\nFig. 2 and §3.4','https://arxiv.org/html/2612.26863v1#S3.SS4'],
cos:['Salmon and Krull, Unsupervised Denoising for Signal-Dependent and Row-Correlated Imaging Noise\nWACV 2025, §§3–4','https://openaccess.thecvf.com/content/WACV2025/papers/Salmon_Unsupervised_Denoising_for_Signal-Dependent_and_Row-Correlated_Imaging_Noise_WACV_2025_paper.pdf#page=3'],
vst:['Herbreteau et al., Self-Calibrated Variance-Stabilizing Transformations\nICCV 2025, fluorescence microscopy in §4.3','https://openaccess.thecvf.com/content/ICCV2025/papers/Herbreteau_Self-Calibrated_Variance-Stabilizing_Transformations_for_Real-World_Image_Denoising_ICCV_2025_paper.pdf#page=6'],
pn:['Prakash et al., Fully Unsupervised Probabilistic Noise2Void\nOpen author implementation and calibration notebooks','https://github.com/juglab/PPN2V']
};
const story=[
['cover','',['data']],
['look','',['data']],
['dark','What does a dark pixel tell us?',['data']],
['loc','Two addresses on one acquisition',['data']],
['native','The same addresses across repeated exposures',['data']],
['nrefs','Average separate repeats',['data']],
['codeask','Which readings become zero?',['data']],
['code','The detector codes are a new representation',['data']],
['density','A code is an interval',['pre']],
['edgeask','What interval produces zero?',['pre']],
['edge','The zero bin has no left edge',['pre']],
['math','The density is not the probability',['pre']],
['psum','Where does the missing mass go?',['pre']],
['meanlab','When the latent mean passes the boundary',['pre']],
['posterior','What can one zero tell us about its source?',['pre']],
['tiles','Fit on different repeats and tiles',['data']],
['fit','Same logistic family. Different fitting targets.',['data','pre']],
['calask','Which fit will predict the observed zero rate?',['data']],
['cal','The held zero rate',['data']],
['loss','Score each output probability',['data']],
['fine','The native-bin control',['data','coarse']],
['inferask','Does better prediction recover the signal?',['data']],
['posteriorfit','Invert with the same intensity prior',['data']],
['recover','Error against the disjoint repeat mean',['data']],
['dimbright','Look again inside the dim subset',['data']],
['coordsask','Will one zero identify its address?',['data']],
['quantlab','Recode the same twenty held readings',['data']],
['new','Where does the highest code get its mass?',['pre']],
['newanswer','The upper edge gathers the opposite tail',['pre']],
['paper','Low-COSDD: separate microscope experiments',['fig','tab']],
['factorial','Change the observation model within a family',['tab']],
['mechanisms','Two distinct assumptions',['cos','vst','pre','pn']],
['return','',['data']],
['refs','References and credits',['data','pre','fig','tab','coarse','cos','vst','pn']]
];
const slides=story.map(([id,title,ks])=>({id,title,sources:ks.map(k=>ref[k])}));
slides.splice(11,0,...["One code covers a whole interval", "Subtract cumulative mass, not signal height"].map((title,i)=>({id:'rb'+i,title,sources:[ref.pre,['Krull et al.: Noise2Void, CVPR 2019, §3','https://openaccess.thecvf.com/content_CVPR_2019/html/Krull_Noise2Void_-_Learning_Denoising_From_Single_Noisy_Images_CVPR_2019_paper.html']]})));
const get=k=>D.q[k], active=()=>get('4s'), f=(v,n=2)=>Number(v).toFixed(n), pct=(v,n=1)=>f(v*100,n)+'%', sep=v=>Number(v).toLocaleString('en-US');
const series=(d,family='logistic')=>d.results[family], nll=(d,k)=>series(d)[k].nll;
const methods=[['center','Center fit','p'],['mass','Bin-mass fit','t'],['omit-tail','Cut-tail fit','r']];
const axisColor='var(--axis)', ink='var(--ink)', teal='var(--teal)', yellow='var(--yellow)', pink='var(--pink)', red='var(--red)';
const L=(x,y,X,Y,k='ax',w=1.5,extra='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" class="${k}" stroke-width="${w}" ${extra}/>`;
const T=(x,y,s,size=24,opts='')=>`<text x="${x}" y="${y}" font-size="${size}" ${opts}>${esc(s)}</text>`;
const C=(x,y,r,c='var(--teal)',opts='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${opts}/>`;
const S=(body,desc,w=1120,h=472)=>`<svg class="plot" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(desc)}">${body}</svg>`;
const P=(pts,k='t')=>`<path class="trace ${k}" d="${pts.map(([x,y],i)=>(i?'L':'M')+f(x,2)+' '+f(y,2)).join(' ')}"/>`;
const txt=(s,c='')=>`<p class="${c}">${s}</p>`;
const tex=s=>`<span data-tex="${esc(s)}"></span>`;
const head=(s,b)=>`<div class="frame"><h2 class="head">${s}</h2>${b}</div>`;
const numeric=(rows)=>`<div class="simple">${rows.map(([label,num,color])=>`<div class="token"><span>${label}</span><strong class="figure-n ${color||''}">${num}</strong></div>`).join('')}</div>`;
const math=(terms,classes='mid')=>`<div class="math-region ${classes}">${terms.map(q=>typeof q==='string'?tex(q):q.text).join('')}</div>`;
const chart=(content)=>`<div class="main-chart">${content}</div>`;
const vsvg=(value, isHi, figureMode, x, P0=0)=>`<rect x="${x}" y="${figureMode?'74':'33'}" width="96" height="${isHi?110:86}" rx="0" fill="none" stroke="${isHi?pink:teal}" stroke-width="2" />`;
function posSVG(){let W=500;let f0=350;const marks=D.witness.slice(0,2).map((m,i)=>{const [r,c]=m.rawLoc;let col=i?pink:teal,letter=i?'B':'A';const x=c*W/512,y=r*W/512;return C(x,y,10,'none','stroke="#111" stroke-width="6"')+C(x,y,10,'none',`class="plot-marker" stroke="${col}" stroke-width="3"`)+T(x+14,Math.max(26,y-10),letter,28,`class="plot-marker-label" style="fill:${col};paint-order:stroke;stroke:#111;stroke-width:4px"`)});return S(marks.join(''),'Two held addresses marked on the raw acquisition',W,W)}
function pairPlot(mode){
  const two=D.witness.slice(0,2), colors=[teal,pink];
  const obs=two.map(m=>m.held);
  const stretch=active();
  const min=Math.min(...obs.flat(),stretch.black-stretch.q/2), max=Math.max(...obs.flat(),stretch.black+stretch.q*.75);
  const lo=Math.floor(min/250)*250,hi=Math.ceil(max/250)*250, x=i=>98+950*i/19, y=a=>382-(a-lo)/(hi-lo)*300;
  const tick=Array.from({length:5},(_,i)=>lo+(hi-lo)*i/4).map(u=>L(98,y(u),1056,y(u),'rule')+T(83,y(u)+8,sep(Math.round(u)),24,'text-anchor="end" class="secondary"')).join('');
  const lines=obs.map((v,j)=>P(v.map((a,i)=>[x(i),y(a)]),j?'p':'t')+v.map((a,i)=>C(x(i),y(a),5,colors[j])).join('')).join('');
  const edge=stretch.black+stretch.q/2, band=(mode==='code'||mode==='ask')?`<rect x="98" y="${y(edge)}" width="952" height="${382-y(edge)}" fill="var(--yellow)" opacity=".16"/>`+L(98,y(edge),1051,y(edge),'y',2)+T(1050,y(edge)-14,mode==='code'?'Zero, below cutoff':'Cutoff '+sep(Math.round(edge)),27,'text-anchor="end"'):'';
  const means=mode==='refs'?two.map((m,j)=>L(98,y(m.testLocation),1052,y(m.testLocation),j?'p':'t',1.7,'stroke-dasharray="11 8"')+T(1058,j?63:35,`${j?'B':'A'} mean: ${sep(Math.round(m.testLocation))}`,25,'text-anchor="end"')).join(''):'';
  return S(tick+'<g data-layer="band">'+band+'</g><g data-layer="obs">'+lines+'</g><g data-layer="means">'+means+'</g>'+L(98,382,1055,382)+T(600,429,'Held repeat index',24,'text-anchor="middle" class="secondary"')+T(98,44,'Native detector units',24,'class="secondary"')+T(98,408,'120',23,'class="secondary"')+T(1055,408,'158',23,'text-anchor="end" class="secondary"')+T(100,30,'',20)+C(132,455,7,teal)+T(149,464,'A',25)+C(212,455,7,pink)+T(229,464,'B',25),'Two raw intensity traces from twenty whole held measurements. A teal and B pink.');
}
const logistic=(x,m,s)=>1/(1+Math.exp(-(x-m)/s));
function density(mode,mean=.15,upper=false){
  const W=870,H=405;const lo=-3.45,hi=3.45, left=54,right=826, baseline=317, x=z=>left+(right-left)*(z-lo)/(hi-lo);
  const sigma=.55, p=z=>{const v=logistic(z,mean,sigma);return v*(1-v)/sigma}, y=z=>baseline-495*p(z);
  const pz=logistic(.5,mean,sigma), limited=pz-logistic(-.5,mean,sigma);
  const cur=Array.from({length:181},(_,i)=>lo+(hi-lo)*i/180);
  const fill=(a,b,k)=>`<path class="${k}" d="M${x(a)} ${baseline} ${Array.from({length:90},(_,i)=>a+(b-a)*i/89).map(z=>'L'+f(x(z),3)+' '+f(y(z),3)).join(' ')} L${x(b)} ${baseline}Z"/>`;
  let body='';
  body+='<g data-layer="mass">';
  if(mode==='interior')body+=fill(.5,1.5,'bounded');
  if(mode==='edge'||mode==='sum'||mode==='mu')body+=fill(-.5,.5,'bounded')+fill(lo,-.5,'unbounded');
  if(mode==='upper')body+=fill(1.5,hi,'unbounded');
  body+='</g><g data-layer="curve">'+P(cur.map(z=>[x(z),y(z)]),'t')+'</g>'+L(left,baseline,right,baseline);
  for(const z of [-2.5,-1.5,-.5,.5,1.5,2.5])body+=L(x(z),baseline-5,x(z),baseline+9)+T(x(z),baseline+39,z,23,'text-anchor="middle" class="secondary"');
  body+=T((left+right)/2,401,'Latent detector value / bin width',22,'text-anchor="middle" class="secondary"');
  body+='<g data-layer="anno">';
  if(mode==='interior')body+=T(x(1),56,'Code 1',31,'text-anchor="middle"');
  if(mode==='edge'||mode==='sum'||mode==='mu')body+=T(x(-1.7),81,'Clipped tail',28,'text-anchor="middle"')+T(x(0),127,'Center bin',25,'text-anchor="middle"')+L(x(-.5),baseline,x(-.5),191,'ax',1,'stroke-dasharray="6 7"')+L(x(.5),baseline,x(.5),103,'ax',1,'stroke-dasharray="6 7"');
  if(mode==='edgeask')body+=L(x(.5),baseline,x(.5),103,'ax',2,'stroke-dasharray="6 7"')+T(x(.5),89,'Threshold',28,'text-anchor="middle"');
  if(mode==='upper')body+=L(x(1.5),baseline,x(1.5),116,'ax',2,'stroke-dasharray="6 7"')+T(x(1.65),84,'Upper saturation',28,'text-anchor="middle"');
  body+='</g>';
  return {img:S(body,'A logistic density with a fixed code-width axis. Filled regions are integrated probability.',W,H),p:pz,b:limited};
}
function observedChart(kind, show=true){
 let q=active(), ss=series(q);
 const points=kind==='zeros'?[['Observed',q.seen0,'t'],['Center fit',ss.center.pred0,'p'],['Bin-mass fit',ss.mass.pred0,'t'],['Cut-tail fit',ss['omit-tail'].pred0,'r']]
 :kind==='scores'?[['Center fit',ss.center.nll,'p'],['Bin-mass fit',ss.mass.nll,'t'],['Cut-tail fit',ss['omit-tail'].nll,'r']]
 :methods.slice(0,2).map(([id,l,c])=>[l,ss[id].rmse[kind],c]);
 const higher=kind==='zeros'?'Zero output rate':kind==='scores'?'Held negative log likelihood (nats per code)':'Error (native detector units RMSE)';
 const mx=Math.max(...points.map(v=>v[1])), cap=kind==='zeros'?Math.ceil(mx*5)/5:kind==='scores'?Math.ceil(mx*2)/2:Math.ceil(mx/100)*100;
 const li=kind==='zeros'? (x)=>pct(x) :kind==='scores'?(x)=>f(x,3):(x)=>f(x,1);
 const cv=Array.from({length:5},(_,i)=>i*cap/4);
 let b=cv.map(v=>{let x=223+774*v/cap;return L(x,65,x,382,'rule')+T(x,416,kind==='zeros'?pct(v,0):f(v,kind==='scores'?2:0),23,'text-anchor="middle" class="secondary"')}).join('');
 for(const [i,[l,v,k]] of points.entries()){
    const y=82+i*79,x=223+774*v/cap;
    b+=T(207,y+39,l,29,'text-anchor="end"')+L(223,y+28,x,y+28,k,23)+C(x,y+28,6,k==='p'?pink:k==='r'?red:teal)+T(Math.min(1060,x+17),y+38,show?li(v):'?',28,x+18>1060?'':'');
 }
 b+=T(611,459,higher,25,'text-anchor="middle" class="secondary"');
 return S(b,higher);
}
function validationGrid(){
 const x0=43,y0=7,s=41;let out='';
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)out+=`<rect x="${x0+j*s}" y="${y0+i*s}" width="${s-3}" height="${s-3}" fill="${(i+j)%2?pink:teal}" fill-opacity="${(i+j)%2?.55:.66}"/>`;
 return S(out+T(39,364,'64 × 64 detector-pixel tiles',23,'class="secondary"'),'Checkerboard location split. Alternating adjacent tiles are calibration and held groups.',424,392)
}
function posterplot(){
 const z=active(),p=D.prior, w=series(z).mass.post0, w2=series(z).center.post0;
 const x=(i)=>85+i*785/(p.length-1), mx=Math.max(...w,...w2), y=(v)=>360-v*250/mx;
 let b=L(85,360,881,360)+P(w.map((v,i)=>[x(i),y(v)]),'t')+P(w2.map((v,i)=>[x(i),y(v)]),'p');
 b+=T(86,66,'Posterior probability per prior quantile',24,'class="secondary"')+T(85,400,sep(Math.round(p[0]))+' native units',25)+T(878,400,sep(Math.round(p.at(-1))),25,'text-anchor="end"')+T(875,33,'Center fit mean: '+sep(Math.round(series(z).center.est0)),25,'text-anchor="end" style="fill:var(--pink)"')+T(875,67,'Bin-mass fit mean: '+sep(Math.round(series(z).mass.est0)),25,'text-anchor="end" style="fill:var(--teal)"');
 return S(b,'The same prior 128 calibrated intensities reweighted by the probability of getting one zero.',920,440)
}
function quantView(q){
 const w=q.witness.slice(0,2), n=20, xs=i=>28+i*40.6;let b='';
 for(const j of [0,1]){
    const Y=95+j*128,z=w[j];
    b+=T(28,Y-21,`${j?'B':'A'}: ${Math.round(z.p0*n)} of ${n} readings are zero`,32);
    z.codes.forEach((v,i)=>{const x=xs(i), k=j?pink:teal;b+=`<rect x="${x}" y="${Y}" width="34" height="47" class="code-tile ${v===0?'is-zero':''}" fill="${v===0?yellow:k}" opacity="${v===0?.9:.58}" />`+T(x+17,Y+33,v,22,`text-anchor="middle" class="code-digit ${v===0?'is-zero':''}"`);});
 }
 b+=T(29,362,'The experiment changes digital coding, not the exposure.',26,'class="secondary"');
 return S(b,'The same twenty held native readings at each of two addresses are recoded. Yellow marks code zero.',867,400);
}
function table(columns,rows){
 return `<table class="table"><thead><tr>${columns.map(q=>'<th scope="col">'+q+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>i===0?`<th scope="row">${x}</th>`:`<td class="${typeof x==='object'?'high':''}">${typeof x==='object'?x.h:x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
const stagePlot=(content)=>'<div class="main-chart" style="max-height:483px;width:1100px;left:64px">'+content+'</div>';
function renderBody(i){
 const {id,title}=slides[i], q=active(), ss=series(q), nw=get('native'), H=(x)=>head(title,x), F=(x)=>'<div class="block">'+x+'</div>';
 switch(id){
 case "rb0":case "rb1":return RevisionBridge.full("quant",Number(id.at(-1)));
 case 'cover': case 'look':case 'return': return '';
 case 'dark':return '<div style="position:absolute;left:84px;top:243px;width:420px"><h2>'+title+'</h2></div>';
 case 'loc':return H(`<div style="position:absolute;left:1px;top:135px;width:500px;height:500px;"><img src="media/nuclei-full.png" alt="Actual fluorescence field" width="500" height="500"><div style="position:absolute;inset:0">${posSVG()}</div></div><div class="addr">${D.witness.slice(0,2).map((m,j)=>`<div><h3><span class="tag ${j?'alt':''}">${j?'B':'A'}</span>Row ${m.rawLoc[0]}, column ${m.rawLoc[1]}</h3></div>`).join('')}</div>`);
 case 'native':return H(chart(pairPlot('native')));
 case 'nrefs':return H(chart(pairPlot('refs')));
 case 'codeask':return H(chart(pairPlot('ask')));
 case 'code':return H(chart(pairPlot('code')));
 case 'density':return H(stagePlot(density('interior').img));
 case 'edgeask':return H(stagePlot(density('edgeask').img));
 case 'edge':return H(stagePlot(density('edge').img));
 case 'math':return H(math(['P(C=k\\mid s)=F(k+\\tfrac12\\mid s)-F(k-\\tfrac12\\mid s)','P(C=0\\mid s)=F(\\tfrac12\\mid s)']));
 case 'psum':return H(math(['\\underbrace{F(\\tfrac12)}_{0}+\\sum_{k=1}^{K-1}\\underbrace{[F(k+\\tfrac12)-F(k-\\tfrac12)]}_{k}+\\underbrace{[1-F(K-\\tfrac12)]}_{K}=1',{text:txt('The interior boundaries cancel. Cutting the tails drops probability.','sub')}]));
 case 'meanlab':return H(`<div class="lab"><div class="lab-left"><label for="mean">Latent mean (bin units)</label><input id="mean" type="range" min="-1.5" max="1.5" step=".05" value=".15"><output id="meanVal" for="mean">0.15</output><div class="lab-legend" id="meanP"></div></div><div class="lab-chart" id="dst"></div></div>`);
 case 'posterior':return H(math(['p(s\\mid C=0)\\;\\propto\\;\\color{#ffd54a}{P(C=0\\mid s)}\\;p(s)',{text:txt('Less information is not the same as no information.','major')}]));
 case 'tiles':return H(`<div class="lab" style="grid-template-columns:440px 1fr;top:153px;"><div style="height:432px">${validationGrid()}</div><div style="display:grid;gap:24px"><p class="major measured">Fit: ${sep(q.fitSamples)} codes</p><p class="major alt">Held: ${sep(q.testSamples)} codes</p><p class="sub">Different repeats. Different tile parity.</p></div></div>`);
 case 'fit':return H(F(txt('Center fit takes the printed number literally.','major')+txt('Bin-mass fit computes how that number was produced.','major')+txt('Cut-tail fit drops mass beyond the lowest and highest intervals.','major')));
 case 'calask':return H(numeric([['Actual held zero rate',pct(q.seen0),'mono measured']]));
 case 'cal':return H(chart(observedChart('zeros'))+'<p class="small scope">Imposed bins: ' + sep(q.q) + ' native units.</p>');
 case 'loss':return H(chart(observedChart('scores'))+'<p class="small scope">Same held codes and normalized scoring rule.</p>');
 case 'fine':return H(table(['Native 1-unit bins','Center fit','Bin-mass fit'],[['Logistic NLL',f(nll(nw,'center'),6),f(nll(nw,'mass'),6)],['Normal NLL',f(series(nw,'normal').center.nll,6),f(series(nw,'normal').mass.nll,6)]]));
 case 'inferask':return H(F(txt('Same data.','major')+txt('Different question.','big-quote')));
 case 'posteriorfit':return H(chart(posterplot()));
 case 'recover':return H(chart(observedChart('all')));
 case 'dimbright':return H(table(['Held pixels','Center fit','Bin-mass fit'],[['Dim',f(ss.center.rmse.dim,1),f(ss.mass.rmse.dim,1)],['Bright',f(ss.center.rmse.bright,1),f(ss.mass.rmse.bright,1)],['All',f(ss.center.rmse.all,1),f(ss.mass.rmse.all,1)]]).replace('</table>','</table><p class="small" style="text-align:center;margin-top:23px">Native detector units RMSE. Lower is better.</p>'));
 case 'coordsask':return H(numeric(D.witness.slice(0,2).map((w,j)=>[`${j?'B':'A'} reference mean`,sep(Math.round(w.testLocation)),j?'alt':'measured']))+'<p class="small separate">Other raw repeats, not inputs to reconstruction.</p>');
 case 'quantlab':return H(`<div class="lab"><div class="lab-left"><label for="coarse">Coarse bin width</label><input id="coarse" type="range" min="1" max="3" step="1" value="1"><output id="qVal" for="coarse"></output><div class="lab-legend" id="qUnit">Native detector units</div></div><div class="lab-chart" id="qChart"></div></div>`);
 case 'new':return H(math(['C\\in\\{0,1,2\\}',{text:txt('The 1 → 2 transition is at 1.5.','major')}]));
 case 'newanswer':return H(stagePlot(density('upper',.15,true).img));
 case 'paper':return H('<img class="paper-figure" src="media/low-cosdd-figure1.png" alt="Original Low-COSDD Figure 1. Dendrite, Soma and Myeloid noisy intensity distributions, low-SNR original, continuous Gaussian and discrete logistic comparisons, and high-SNR comparison">');
 case 'factorial':return H(table(['COSDD SI-PSNR (dB)','Gaussian<br>density','Logistic<br>density','Logistic<br>bin mass'],[['Dendrite','23.85','23.95',{h:'24.26'}],['Soma','26.94','27.10',{h:'27.42'}],['Myeloid','19.47','19.24',{h:'19.80'}]]));
 case 'mechanisms':return H(F(txt('Noise2VST: stabilize <span class="mark">variance</span>.','major')+txt('Low-COSDD: assign probability to <span class="mark">the observed code</span>.','major')+txt('COSDD can also model correlations within a row.','sub')));
 case 'refs':return H('<div class="refpane"><div id="citations"></div><p class="credit">Image: Prakash, Lalit, Tomancak, Krull and Jug, CC BY 4.0. Linear display mapping from archived native values. Low-COSDD Figure 1 is the unedited original, CC BY 4.0. The Evidence archive includes the data subset, scripts and separate claim provenance.</p></div>');
 default:throw Error(id);
 }
}
let cur=-1, timeout=0, frame=0, paused=false, want=0;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function size(){const z=Math.min(innerWidth/1440,innerHeight/810); stage.style.transform=`translate(-50%, -50%) scale(${z})`; }
addEventListener('resize',size);size();
const htitle=$('cover-title');
function platePose(u,opacity){
 const x=712+(400-712)*u,y=68-(u*10),sc=1.035-.02*u;
 plate.style.transform=`translate(${x}px,${y}px) scale(${sc})`;
 htitle.style.opacity=opacity;
}
const entry=continuousEntry(platePose);
const nav=ProjectionControls.mount({count:slides.length,goTo:go,replayAtEnd:true});
document.querySelector('.projection-seek input')?.setAttribute('data-guilloche','off');
function side(){plate.style.transform='translate(644px, 64px) scale(1.035)';htitle.style.opacity='0';}
function setup(id){
 if(id==='meanlab'){const e=$('mean'),upd=()=>{const m=+e.value,o=density('mu',m);$('dst').innerHTML=o.img;$('meanVal').textContent=f(m,2);$('meanP').innerHTML=`Full zero bin: <strong class="mark">${pct(o.p)}</strong><br>Center interval only: ${pct(o.b)}`;e.setAttribute('aria-valuetext',f(m,2)+' bin units');};e.oninput=upd;upd();}
 if(id==='quantlab'){const e=$('coarse'),upd=()=>{const k=['1s','2s','4s'][+e.value-1],q=get(k);$('qVal').textContent=sep(q.q);$('qUnit').textContent='Native detector units';$('qChart').innerHTML=quantView(q);e.setAttribute('aria-valuetext',sep(q.q)+' native detector units');};e.oninput=upd;upd();}
 if(id==='refs')TalkSources.render($('citations'),TalkSources.collect(slides),{columns:2});
 for(const e of scene.querySelectorAll('[data-tex]'))window.katex.render(e.dataset.tex,e,{throwOnError:true,displayMode:true});
}
function showBody(i){
 const id=slides[i].id;
 scene.innerHTML=renderBody(i);
 setup(id);scene.classList.remove('outgoing');
}
function handoff(i,old){
  const groups=[['native','nrefs','codeask','code'],['density','edgeask','edge']];
  if(old<0||!groups.some(g=>g.includes(slides[i].id)&&g.includes(slides[old].id)))return false;
  const pane=document.createElement('div');pane.innerHTML=renderBody(i);
  const now=scene.querySelector('.frame');const next=pane.querySelector('.frame');
  if(!now||!next)return false;
  now.firstElementChild.textContent=next.firstElementChild.textContent;
  for(const layer of ['band','means','mass','anno']){
    const a=now.querySelector('[data-layer='+layer+']'), b=next.querySelector('[data-layer='+layer+']');
    if(a&&b){a.innerHTML=b.innerHTML;if(a.innerHTML&&!paused)a.animate([{opacity:.08},{opacity:1}],{duration:520,easing:'ease-out'});}
  }
  scene.classList.remove('outgoing');
  return true;
}
function announce(){
 dispatchEvent(new CustomEvent('talk:slide',{detail:{index:cur,count:slides.length,slide:slides[cur]}}));
}
function go(n,animate=true){
 n=Math.max(0,Math.min(slides.length-1,Math.trunc(n)));
 if(cur===n)return;
 const old=cur;cur=n;want=n;
 clearTimeout(timeout);cancelAnimationFrame(frame);
 document.body.dataset.beat=String(n+1);
 nav.update(n);
 try { history.replaceState(null,'','#'+(n+1)); } catch (error) { }
 const id=slides[n].id;
 const isPair=(old===0&&n===1)||(old===1&&n===0);
 if(isPair&&animate){pers.hidden=false;showBody(n);if(paused){entry.stop();return announce()}entry.to(n,1260);return announce();}
 entry.stop();
 if(n===0||n===1){pers.hidden=false;entry.seek(n);}
 if(n===2){pers.hidden=false;side();}
 if(id==='return'){pers.hidden=false;entry.seek(1);}
 if(n>2&&id!=='return'){pers.hidden=true;}
 if(!animate||old<0||motion.matches||paused||n<3||id==='return'||slides[old]?.id==='return')showBody(n);
 else if(!handoff(n,old)){scene.classList.add('outgoing');timeout=setTimeout(()=>{if(cur===n)showBody(n)},138);}
 announce();
}
function keys(e){
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key.toLowerCase()==='p'&&!e.shiftKey){
   paused=!paused;document.body.classList.toggle('paused',paused);
   if(paused)entry.stop();
   else if(cur<=1)entry.to(cur,1260);
   e.preventDefault();return;
 }
 if(e.target.closest?.('input,button,a,select,textarea,summary'))return;
 const k=e.key;if(k==='ArrowRight'||k===' '||k==='PageDown'){go(cur===slides.length-1?0:cur+1);e.preventDefault();}
 if(k==='ArrowLeft'||k==='PageUp'){go(cur-1);e.preventDefault();}
 if(k==='Home'){go(0,false);e.preventDefault();}
 if(k==='End'){go(slides.length-1,false);e.preventDefault();}
}
document.addEventListener('keydown',keys);
addEventListener('hashchange',()=>go(Number(location.hash.slice(1))-1||0,false));
window.talk={go,get index(){return cur},get count(){return slides.length},get all(){return slides},get entry(){return entry.value}};
const init=Number(location.hash.slice(1))-1;go(Number.isFinite(init)&&init>=0?init:0,false);
