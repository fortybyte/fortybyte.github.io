(() => {
'use strict';
const data=SPLAT, W=data.witness, K=data.cases, N=data.spp, U=[1,4,8,16,32,64,128];
const SOURCE=['Shared Test Models, Raymond Y. Fei\nCC0 archive and pinned release','https://github.com/raymondyfei/SharedTestModels/tree/92aec9410cd3cbc661d4c4e3c5e8c78157357988'];
const SPZ=['Niantic SPZ\nReference file format','https://github.com/nianticlabs/spz'];
const ORIGINAL=['Kerbl et al., 3D Gaussian Splatting\n2023, §6 and Eq. 3','https://arxiv.org/abs/2308.04079'];
const STEADY=['Windisch et al., SteadySplats\nOctober 2026, §§3.2, 4.1–4.3, Table 1','https://arxiv.org/html/2610.05576v1#S5'];
const STEADYFIG=['SteadySplats, original kitchen ablation\nFigure 10a, CC BY 4.0','https://arxiv.org/html/2610.05576v1/Figures/Visual_Comparison/kitchen_visual_comparison_2x2_split.png'];
const BOX=['Ding et al., AbacusGS\nNovember 2026, §§3.3–3.4, Table 5','https://arxiv.org/html/2611.01534v1#S4.SS3'];
const ICCV=['Kheradmand et al., ICCV 2025\nSections 3.1–3.2, Listing 1 and Figures 1–2: sorted blend versus random depth tests','https://openaccess.thecvf.com/content/ICCV2025/papers/Kheradmand_StochasticSplats_Stochastic_Rasterization_for_Sorting-Free_3D_Gaussian_Splatting_ICCV_2025_paper.pdf#page=4'];
const SORT=['Radl and Steiner et al., SIGGRAPH 2024\nSections 3.2–3.4, Figure 7 and Table 1: ray depth and hierarchical resorting','https://r4dl.github.io/StopThePop/static/paper/StopThePop.pdf#page=5'];
const METHOD=['Teaching raster and study design','method.html'];
const originalSlides=[
['Stochastic Visibility in Gaussian Splatting',[SOURCE]],
['A rim in the reconstruction',[SOURCE,SPZ]],
['Ordering residual',[ORIGINAL,METHOD]],
['One ray intersects real splats',[SOURCE]],
['Independent accepts',[ICCV,STEADY]],
['Which accepted splat wins?',[ICCV]],
['Who has to miss?',[]],
['The probability of a visible splat',[ICCV]],
['Expected color and sorted alpha-over',[]],
['An actual sequence of color draws',[]],
['Average the color draws',[]],
['Sampled image from archived coefficients',[SOURCE,METHOD]],
['Define the reference',[]],
['Squared error of the mean',[]],
['The deterministic comparator',[]],
['A crossover needs two numbers',[]],
['Hold the ray protocol fixed',[METHOD]],
['Can at zero degrees: budget prediction',[]],
['Can at zero degrees: seeded replay',[]],
['Can at zero degrees: sample budget',[]],
['Hold the model, turn the camera',[SOURCE]],
['Held camera: center-order squared error',[]],
['Held camera: predict with eight',[]],
['Held camera: expected versus replicated',[]],
['Crossover does not travel',[]],
['Same camera, two ray populations',[]],
['Correlation and effective sample size',[]],
['Where fresh information comes from',[STEADY]],
['SteadySplats camera-trajectory ablation',[STEADY,STEADYFIG]],
['What changes when a model is retrained',[BOX]],
['Shell transfer: a prediction from moments',[SOURCE,METHOD]],
['Shell transfer: comparison at four and eight',[]],
['Shell transfer: one seeded image',[SOURCE]],
['A renderer is a decision under budget',[]],
['References and credits',[]]
].map(([title,sources])=>({title,sources}));
const extra={
 35:{title:'Keep two splats on the ray',sources:[SOURCE,SORT,METHOD]},
 36:{title:'The center can reverse depth order',sources:[SORT,METHOD]},
 37:{title:'Blend the same two splats twice',sources:[ICCV,ORIGINAL,METHOD]},
 38:{title:'Ask who leaves a clear path',sources:[ICCV]},
 39:{title:'Fixed power, diminishing returns',sources:[ICCV,METHOD]},
 40:{title:'Improve the deterministic comparison',sources:[SORT]},
 41:{title:'Which sorting mistake remains?',sources:[SORT,ICCV]}
};
const order=[0,1,2,3,35,36,37,4,5,6,38,7,8,9,10,11,12,39,13,14,15,16,17,18,19,20,21,22,23,24,25,26,40,41,27,28,29,30,31,32,33,34];
const slides=order.map(i=>originalSlides[i]??extra[i]);
const stage=document.querySelector('#stage'), C=document.querySelector('#content'), H=document.querySelector('#hero');
const color={teal:'var(--teal)',pink:'var(--pink)',red:'var(--red)',yellow:'var(--projection-yellow)',text:'var(--fg)',muted:'var(--muted)',grid:'var(--line)'};
let index=0, heroAnimations=[], paused=false, abortInputs=null;
const rm=matchMedia('(prefers-reduced-motion: reduce)');
const raw=String.raw;
const E=x=>String(x).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const pos=(x,y,w,h,content,klass='')=>'<div class="pos '+klass+'" style="left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px">'+content+'</div>';
const head=(s,x=75,y=65,w=1120)=>pos(x,y,w,120,'<p class="big">'+s+'</p>');
const main=(s,x,y,w,h=80,klass='')=>pos(x,y,w,h,'<p class="mid '+klass+'">'+s+'</p>');
const sub=(s,x,y,w,h=60,klass='')=>pos(x,y,w,h,'<p class="sub '+klass+'">'+s+'</p>');
const metric=(num,label,x,y,w,clr='teal')=>pos(x,y,w,145,'<p class="sub">'+label+'</p><p class="big digit '+clr+'" style="font-size:81px;margin-top:6px">'+num+'</p>');
const formula=(tex,x=65,y=270,w=1150,s=40)=>pos(x,y,w,115,'<div class="math" style="font-size:'+s+'px" data-tex="'+E(tex)+'"></div>');
const num=(x)=>x.toFixed(6);
const pnum=(x)=>(100*x).toFixed(1)+'%';
const neg=n=>n<0?'−'+Math.abs(n):'+'+n;
const render=(j,s)=>'media/'+j+'-'+s+'.png';
const img=(j,mode,x,y,w,h,alt='')=>pos(x,y,w,h,'<img class="camera-img" src="'+render(j,mode)+'" alt="'+E(alt)+'">');
const photo=(file,x,y,w,h,alt)=>pos(x,y,w,h,'<img class="camera-img" src="'+E(file)+'" alt="'+E(alt)+'">');
const titleLabel=(j)=>Math.abs(K[j].yaw)===0?'0° yaw':neg(K[j].yaw)+'° yaw';
const rgb=c=>'rgb('+c.map(z=>Math.round(z*255)).join(',')+')';
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const rect=(x,y,w,h,fill,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+more+'/>';
const line=(x,y,x2,y2,stroke,width=2,more='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" stroke-width="'+width+'" '+more+'/>';
const circ=(x,y,r,fill,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+more+'/>';
const tx=(x,y,s,more='')=>'<text class="svg-text" x="'+x+'" y="'+y+'" '+more+'>'+E(s)+'</text>';
const svg=(body,w,h,label='')=>'<svg class="fill" viewBox="0 0 '+w+' '+h+'" '+(label?'role="img" aria-label="'+E(label)+'"':'aria-hidden="true"')+'>'+body+'</svg>';
function lab(id,label,min,max,val){
 return '<div class="lab"><label for="'+id+'">'+label+'</label><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="1" value="'+val+'"><output id="'+id+'-out" for="'+id+'"> </output></div>';
}
function shape(j,S){
 return [S,'center','ray'].map(mode=>render(j,mode));
}
function split(modeA,modeB,j,y=135){
 return img(j,modeA,75,y,515,497)+img(j,modeB,690,y,515,497);
}
function crop(w=126,h=126){
 // Scale the underlying 180 × 180 render and leave the actual sampled pixel at center.
 return '<div style="width:'+w+'px;height:'+h+'px;overflow:hidden;position:relative;border:1px solid var(--line)"><img src="'+render(1,'ray')+'" alt="Magnified sample region around column '+W.x+', row '+W.y+'" style="position:absolute;width:'+180*19+'px;max-width:none;height:'+180*19+'px;image-rendering:pixelated;left:'+((w/2)-(W.x+.5)*19)+'px;top:'+((h/2)-(W.y+.5)*19)+'px"><div style="position:absolute;left:'+((w-19)/2)+'px;top:'+((h-19)/2)+'px;width:19px;height:19px;border:2px solid var(--projection-yellow)"></div></div>';
}
function hitMap(){
 return pos(104,345,172,172,crop(172,172))+sub('Pixel ('+W.x+', '+W.y+')',105,532,230);
}
function marker(){
 const heroWidth=965, ratio=heroWidth/180, x=185+(W.x+.5)*ratio, y=-144+(W.y+.5)*ratio;
 return pos(x-23,y-23,46,46,'<div style="height:46px;width:46px;border:2px solid var(--projection-yellow);border-radius:50%;box-shadow:0 0 0 4px #090909bb"></div>')+
 pos(x+27,y-14,300,45,'<p class="sub" style="color:var(--projection-yellow)">Pixel ('+W.x+', '+W.y+')</p>');
}
const streamOrder=Array.from(W.a,(_,j)=>j).sort((a,b)=>((W.ids[a]*1664525)>>>0)-((W.ids[b]*1664525)>>>0));
function drawOne(seed,i=0){
 let s=(seed+Math.imul(1319,i+1))>>>0;
 const u=()=>{s+=0x6D2B79F5;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
 const dice=Array(W.a.length), accept=Array(W.a.length);let min=Infinity, winner=-1;
 for(const j of streamOrder){const f=u();dice[j]=f;accept[j]=f<W.a[j];if(accept[j] && W.z[j]<min){min=W.z[j];winner=j;}}
 return {dice,accept,winner,c:winner<0?[W.bg,W.bg,W.bg]:W.c[winner]};
}
const goodSeed=Array.from({length:800},(_,j)=>3731+19*j).find(s=>{
 const k=drawOne(s);return k.winner===2&&k.accept[4]&&k.accept.slice(5).some(Boolean);
});
const draws=Array.from({length:128},(_,i)=>drawOne(i?63912:goodSeed,i));
const pick=drawOne(goodSeed);
function hits(kind){
 let s=line(47,72,956,72,color.muted,2)+'<polygon points="955,66 970,72 955,78" fill="'+color.muted+'"/>'+tx(47,40,'Near')+tx(964,40,'Far','text-anchor="end"');
 for(let j=0;j<5;j++){
  const x=90+j*182, show=kind>0, on=pick.accept[j], winner=kind>1&&j===pick.winner;
  s+=line(x,72,x,107,color.grid,2)+rect(x-62,116,124,120,rgb(W.c[j]),'rx="4" stroke="'+(winner?color.yellow:color.grid)+'" stroke-width="'+(winner?5:2)+'"');
  s+=tx(x,281,String.fromCharCode(65+j),'text-anchor="middle"')+
  tx(x,324,'α '+W.a[j].toFixed(3),'text-anchor="middle"')+
  (show?tx(x,365,'u '+pick.dice[j].toFixed(3),'text-anchor="middle"')+tx(x,411,on?'Accept':'Reject','text-anchor="middle" style="fill:'+(on?color.teal:color.muted)+'"'):'');
 }
 s+=tx(965,117,'…','text-anchor="middle"')+tx(965,158,String(W.a.length-5)+' farther','text-anchor="middle" style="font-size:24px"');
 return pos(138,150,1010,420,svg(s,1010,448,'First five splats in per-ray depth order; additional splats are farther.'));
}
function weights(){
 const tail=1-W.p.slice(0,5).reduce((a,b)=>a+b,0);
 const weights=W.p.slice(0,5).concat(tail);
 let x=0,s='';
 weights.forEach((p,j)=>{
  const w=p*1050;
  s+=rect(x,7,w,95,j===5?color.grid:rgb(W.c[j]),'stroke="#090909" stroke-width="2"');
  if(w>92) s+=tx(x+w/2,66,j===5?'Rest':String.fromCharCode(65+j)+' '+pnum(p),'text-anchor="middle" fill="white" style="filter:drop-shadow(1px 1px 3px black);font-weight:600"');
  x+=w;
 });
 s+=line(1022,102,1022,121,color.teal,2);
 return pos(115,424,1050,127,svg(s,1050,125,'Probability of each first five splats. The narrow final segment combines farther splats and the background.'))+
 sub('Farther splats and background',765,550,390,38,'alignc');
}
function drawMean(n){return [0,1,2].map(ch=>draws.slice(0,n).reduce((a,b)=>a+b.c[ch],0)/n);}
function tray(n){
 let s='';const count=Math.min(64,n), h=50, w=50;
 for(let j=0;j<64;j++){
  let rr=Math.floor(j/16),cc=j%16;
  s+=rect(cc*61+1,rr*61+2,w,h,j<count?rgb(draws[j].c):'transparent','stroke="'+color.grid+'" stroke-width="1" rx="3"');
 }
 return svg(s,980,248,'Color swatches from the first '+count+' independently seeded draws.');
}
function benchmark(j,observed,sel,showDot,showLegend=true,pop='subset'){
 const D=K[j], S=pop==='subset'?D.subset:null;
 const v=S?S.expected[0]:D.v, b=S?S.b:D.b;
 const ww=1065, hh=445, xx=117, rr=1030, yy=55, zz=355;
 const xmin=0,xmax=Math.log2(256),lo=-5,hi=-1.55;
 const X=n=>xx+(rr-xx)*Math.log2(n)/(xmax-xmin);
 const Y=y=>yy+(zz-yy)*(hi-Math.log10(y))/(hi-lo);
 let s=tx(xx,31,'Mean squared RGB error','style="font-size:26px"')+
 line(xx,yy,xx,zz,color.muted)+line(xx,zz,rr,zz,color.muted);
 const ylev=[.01,.001,.0001,.00001];
 ylev.forEach((y,i)=>{const py=Y(y);s+=line(xx,py,rr,py,color.grid,1)+tx(xx-13,py+8,['0.01','0.001','0.0001','0.00001'][i],'text-anchor="end" style="font-size:22px;fill:'+color.muted+'"');});
 [1,4,8,16,32,64,128,256].forEach(n=>{const x=X(n);s+=line(x,zz,x,zz+9,color.muted)+tx(x,zz+34,n,'text-anchor="middle" style="font-size:22px;fill:'+color.muted+'"');});
 s+=tx((xx+rr)/2,435,'Independent draws per pixel','text-anchor="middle" style="font-size:24px"');
 s+=line(xx,Y(b),rr,Y(b),color.pink,4)+line(X(1),Y(v),X(256),Y(v/256),color.teal,4);
 if(showLegend){s+=rect(625,19,14,14,color.pink)+tx(648,32,'Center order','style="font-size:22px"')+line(805,26,827,26,color.teal,4)+tx(839,32,'Expected sampling','style="font-size:22px"');}
 if(showDot){
  s+=line(X(sel),yy,X(sel),zz,color.yellow,2,'stroke-dasharray="6 6"')+
   circ(X(sel),Y(v/sel),7,color.teal,'stroke="'+color.yellow+'" stroke-width="2"')+
   circ(X(sel),Y(b),7,color.pink,'stroke="'+color.yellow+'" stroke-width="2"');
 }
 if(observed&&S){
  S.spp.forEach((n,i)=>s+=circ(X(n),Y(S.empirical[i]),5,'#f4f0e8','stroke="#090909" stroke-width="1"'));
 }
 return svg(s,ww,hh,'Expected sampling error decreases inversely with sample count. Center-order error is constant. '+(observed?'White points are empirical seeded replay.':''));
}
function bars(rows,max,extra=[]){
 let s='';
 rows.forEach((r,i)=>{
  const y=56+i*116;
  s+=tx(220,y+27,r[0],'text-anchor="end"');
  s+=rect(248,y,670,36,color.grid,'opacity=".28" rx="3"');
  s+=rect(248,y,670*r[1]/max,36,color[r[2]],'rx="3"');
  s+=tx(266+670*r[1]/max,y+28,r[3]??num(r[1]),'style="fill:'+color[r[2]]+'"');
 });
 return s+extra.join('');
}
function imgLab(j,idx){
 return '<div class="frame-test" id="movie"><img src="'+render(j,'n'+N[idx])+'" alt="'+E(K[j].name)+' from '+N[idx]+' draws per pixel"></div>';
}

const swatch=(c,x,y,w,h,lab)=>pos(x,y,w,h,'<div class="pair-swatch" style="background:'+rgb(c)+';height:'+(h-43)+'px;border:1px solid #ede9d84a"></div><div class="sub" style="line-height:1.43">'+E(lab)+'</div>');
const two=[0,2];
const mixOver=front=>{
 const [j,k]=front;
 return [0,1,2].map(c=>W.a[j]*W.c[j][c]+(1-W.a[j])*(W.a[k]*W.c[k][c]+(1-W.a[k])*W.bg));
};
function isolate(i){
 const actual=i>=36, blend=i===37;
 const xx=z=>38+(z-.192)/.105*733;
 let s=hitMap()+head(i===35?'Can the depth order flip?':i===36?'Center order swaps the pair.':'Same opacity. Different resulting color.',85,60,1140);
 const axis=(ds,y,lab)=>{
   let b=tx(38,y-44,lab)+line(38,y,775,y,color.muted,2);
   for (const j of two) {
     const x=xx(ds[j]),c=j===0?color.teal:color.pink;
     b+=line(x,y-16,x,y+21,c,4)+circ(x,y,8,c)+tx(x,y+52,j?'C':'A','text-anchor="middle" style="fill:'+c+';font-weight:600"');
   }
   return b;
 };
 if(blend){
   const a=mixOver(two), b=mixOver([2,0]), diff=a.map((q,j)=>q-b[j]);
   let marks=tx(0,38,'Ray minus center, normalized RGB','style="font-size:24px"')+line(355,58,355,166,color.muted,2);
   for(const [j,z] of diff.entries()){
    const y=78+j*35,X=355+z*14000;
    marks+=tx(287,y+8,['R','G','B'][j],'style="font-size:22px"')+
      line(355,y,X,y,color.teal,5)+circ(X,y,5,color.teal)+
      tx(640,y+7,(z>=0?'+':'−')+Math.abs(z).toFixed(4),'text-anchor="end" style="font-size:21px"');
   }
   return s+swatch(a,368,224,333,193,'Ray order: A in front')+
     swatch(b,787,224,333,193,'Center order: C in front')+
     pos(371,423,755,182,svg(marks,755,182,'Difference of the two swatches in linear RGB.'))+
     sub('The other splats are disabled.',370,610,770);
 }
 let diag=axis(W.z0,147,'Depth of the splat centers');
 if(actual)diag+=axis(W.z,316,'Depth along the ray');
 else {
   const a=xx(W.z0[0]), c=xx(W.z0[2]), y=212;
   diag+=line(c,y,a,y,color.muted,2)+line(c,y-8,c,y+8,color.muted,2)+line(a,y-8,a,y+8,color.muted,2)+
         tx((a+c)/2,y+26,(W.z0[0]-W.z0[2]).toFixed(3)+' units apart','text-anchor="middle" style="font-size:21px"');
   diag+=tx(47,264,'Ray depth = center depth + measured correction','style="font-size:26px"')+
        tx(62,316,'A moves '+(W.z0[0]-W.z[0]).toFixed(3)+' units toward us.','style="fill:'+color.teal+';font-size:24px"')+
        tx(62,358,'C moves '+(W.z[2]-W.z0[2]).toFixed(3)+' units farther away.','style="fill:'+color.pink+';font-size:24px"');
 }
 s+=pos(359,170,815,390,svg(diag,815,390,actual?'A is nearer than C along the ray after correcting both depths.':'Two center depths and their measured changes.'));
 return s+(actual?sub('Next, composite the same two colors both ways.',367,608,773):sub('Nearer is left. Will the order switch?',368,604,778));
}
function pathBudget(){
 const b=W.p.slice(0,3), rem=1-b.reduce((a,v)=>a+v,0);
 let s='',x=0;
 for(const [i,f] of b.concat(rem).entries()){
   const w=1030*f,c=[color.teal,color.muted,color.pink,color.grid][i];
   s+=rect(x,30,w,84,c,'stroke="#090909" stroke-width="2"');
   if(i!==1)s+=tx(x+w/2,79,['A','B','C','Others or background'][i],'text-anchor="middle" style="fill:'+(i===3?'#f0e9dd':'#090c10')+';font-weight:600"');
   x+=w;
 }
 return head('What is the chance that C wins?')+
   pos(118,272,1030,154,svg(s,1030,154,'The weighted outcomes partition this real ray’s draws. If A or B accepts, C cannot be visible.'))+
   sub('C is visible only if the nearer draws reject.',328,495,700);
}
function varianceBars(){
 const case0=K[0].subset;
 const vals=[1,4,16,64], rgbRms=n=>Math.sqrt(case0.expected[0]/n), y=474, heights=vals.map(n=>rgbRms(n)/rgbRms(1)*260);
 let b=line(61,y,991,y,color.muted,2);
 for(const [i,n] of vals.entries()){
   let x=110+240*i,h=heights[i];
   b+=rect(x,y-h,113,h,color.teal,'rx="3"')+
      tx(x+57,y-h-20,rgbRms(n).toFixed(3),'text-anchor="middle"')+
      tx(x+57,y+36,String(n),'text-anchor="middle"');
 }
 return head('Quadruple draws. Halve RMS noise.')+
   pos(108,135,1050,535,svg(b+tx(60,59,'RMS RGB error over draws')+
   tx(531,534,'Independent draws per pixel','text-anchor="middle"'),1050,550,'RMS error on 81 sampled rays at zero degree camera yaw.'));
}
function windowSort(i){
 const ids=[0,1,2,3], center=ids.slice().sort((a,b)=>W.z0[a]-W.z0[b]), ray=ids.slice().sort((a,b)=>W.z[a]-W.z[b]);
 const str=j=>String.fromCharCode(65+j);
 const drawRow=(y,order,label,max,count)=>{
   let s=tx(35,y+37,label,'style="font-size:25px"');
   order.forEach((a,j)=>{
     const x=476+119*j;
     const highlight=count.includes(j);
     s+=rect(x,y,97,62,rgb(W.c[a]),'stroke="'+(highlight?color.yellow:color.grid)+'" stroke-width="'+(highlight?4:2)+'" rx="3"');
     s+=tx(x+48,y+43,str(a),'text-anchor="middle" style="fill:white;filter:drop-shadow(1px 1px 3px black)"');
   });
   return s;
 };
 let s=drawRow(10,center,'Center order',4,[0,1]);
 if(i===41){
   const twoSlot=center.slice(0,2).sort((a,b)=>W.z[a]-W.z[b]).concat(center.slice(2).sort((a,b)=>W.z[a]-W.z[b]));
   s+=drawRow(125,twoSlot,'Sort each adjacent pair',4,[0,1])+drawRow(240,ray,'Full ray order',4,[0,1]);
 }
 return head(i===40?'Can a small sort fix this order?':'A small sort misses this jump.')+
   pos(108,169,1050,386,svg(s,1050,386,'Four splats from the same archived ray. Pairwise reorder is an instructional contrast, not a reproduction of the published renderer.'))+
   sub(i===40?'Check only two neighboring splats at a time.':'Illustrative pairwise sorting. StopThePop shares a sort hierarchy across rays.',116,605,1050);
}
function scene(i){
 switch(i){
 case 0:return '<h1>Stochastic<br>Visibility in<br>Gaussian Splatting</h1>';
 case 1:return '';
 case 2:return ''; // mark only after one unmarked hold
 case 35:case 36:case 37:return isolate(i);
 case 38:return pathBudget();
 case 39:return varianceBars();
 case 40:case 41:return windowSort(i);
 case 3:return main('One viewing ray',98,106,1080)+hitMap()+pos(382,222,765,310,svg(line(42,148,714,148,color.teal,4)+'<polygon points="713,137 733,148 713,160" fill="'+color.teal+'"/>'+Array.from({length:W.hits},(_,j)=>{const z=(W.z[j]-W.z[0])/(W.z.at(-1)-W.z[0]);return line(47+z*665,128,47+z*665,166,j<5?color.yellow:color.muted,j<5?4:1.2)}).join('')+tx(46,222,'Viewer')+tx(727,222,W.hits+' intersections','text-anchor="end"'),765,310,'Real per-ray depth marks from the highlighted pixel.'));
 case 4:return hits(0)+main('Each splat gets one draw',156,50,1050)+sub('α is the chance of acceptance.',180,595,950);
 case 5:return hits(1)+main('Which color reaches the pixel?',156,50,1050)+
 sub('Accept if u is below opacity α. The nearest accept hides the others.',146,588,1030);
 case 6:return hits(2)+main('The closest accepted splat wins.',156,50,1050)+sub('Reverse the scan. Does the winner change?',180,555,680)+
 pos(158,627,685,42,'<p class="tiny" id="scan"></p>')+pos(885,580,337,90,'<button class="science" id="reverse" aria-pressed="false">Reverse scan order</button>');
 case 7:return head('What must happen for C to win?')+formula(raw`\underbrace{(1-\alpha_A)}_{A\text{ rejects}}\,\underbrace{(1-\alpha_B)}_{B\text{ rejects}}\,\underbrace{\alpha_C}_{C\text{ accepts}}`,80,254,1120,48)+main('='+pnum(W.p[2]),475,442,340,80,'teal');
 case 8:return formula(raw`p_i=\alpha_i\!\prod_{j:\,t_j<t_i}\!(1-\alpha_j)`,54,130,1160,52)+formula(raw`\mu=\sum_i p_i c_i+p_{\mathrm{bg}}c_{\mathrm{bg}}`,54,294,1160,52)+weights()+sub('The expected color is ray-sorted alpha-over.',270,600,850);
 case 9:return main('One pixel, independent color draws',140,97,1030)+pos(130,211,980,248,tray(16))+pos(990,528,135,62,'<div style="height:62px;background:'+rgb(W.mu)+';border:1px solid var(--line);border-radius:5px"></div>')+sub('Exact mean',768,544,205);
 case 10:return main('The running average',130,80,1050)+pos(130,195,980,248,'<div id="traybox" class="fill"></div>')+
 pos(130,496,980,80,lab('ray-n','Draws',1,128,16))+
 pos(130,610,220,50,'<p class="sub">Sample mean</p>')+pos(316,596,135,62,'<div id="meanpatch" style="height:62px;border:1px solid var(--line);border-radius:5px"></div>')+
 pos(573,610,220,50,'<p class="sub">Exact mean</p>')+pos(753,596,135,62,'<div style="height:62px;background:'+rgb(W.mu)+';border:1px solid var(--line);border-radius:5px"></div>');
 case 11:return main('Can you still see the rim?',86,64,1100)+pos(180,104,900,466,imgLab(1,0))+pos(230,591,775,80,lab('frame-n','Draws per pixel',0,6,0));
 case 12:return sub('Ray order',257,75,300)+sub('Center order',868,75,310)+split('ray','center',1,108)+main('Same splats and opacity. Only depth order changes.',140,604,1040,65);
 case 13:return head('How fast does the noise fall?')+formula(raw`\mathbb E\!\left[\Vert\overline C_N-\mu\Vert^2/3\right]=\frac{V}{N}`,68,260,1140,52)+sub('V averages the three channel variances of one draw.',253,464,875)+
 sub('Independence makes the cross terms vanish.',276,517,795)+sub('Four times the draws halves the RMS error.',294,570,750);
 case 14:return head('What does not average away?')+formula(raw`B=\Vert C_{\mathrm{center}}-\mu\Vert^2/3`,75,260,1130,54)+sub('Repeated center-order renders are identical.',335,500,800);
 case 15:return head('The crossover')+formula(raw`\frac VN<B\quad\Longleftrightarrow\quad N>\frac VB`,75,265,1130,65)+sub('V: one-draw RGB variance. B: fixed center-order squared error.',220,493,965)+
 sub('Both use the same ray-sorted reference and pixels.',287,548,830);
 case 16:return photo('media/protocol.png',92,89,553,550,'Original teaching render with the fixed 81 pixel locations outlined')+
 main('81 fixed rays',725,181,460,100)+main('200 seeded repeats',725,316,470,100)+sub('Reference: ray-sorted alpha-over',725,459,452,85);
 case 17:return verdict(0,128,'128 draws per pixel',false);
 case 18:return verdict(0,128,'128 draws per pixel',true);
 case 19:return main('0° yaw',97,62,1100)+pos(90,120,1065,445,'<div id="budget-plot" class="fill"></div>')+
 pos(225,590,850,80,lab('budget','Draws per pixel',0,6,6));
 case 20:return main('Same reconstructed can',90,66,1100)+pos(175,120,900,438,'<div class="frame-test"><img id="angle-frame" src="media/turn-00.png" alt="Can at 0 degree yaw"></div>')+
 pos(116,589,783,80,lab('angle-rail','Camera yaw',0,16,0))+
 pos(925,587,267,80,'<button class="science" id="angle" aria-pressed="false">Turn to −70°</button>');
 case 21:return main('Center-order error',110,75,1080)+pos(100,232,1080,342,svg(bars([['0°',K[0].subset.b,'pink'],['−70°',K[1].subset.b,'pink']],.0050),1100,335,'Center-order mean squared error, each 81-ray camera sample.'))+
 sub('Same reference rule. Different viewing rays.',260,534,890);
 case 22:return verdict(1,8,'Eight draws per pixel',false);
 case 23:return verdict(1,8,'Eight draws per pixel',true);
 case 24:return main('The same budget crosses at a different view',100,70,1110)+pos(105,190,1060,445,benchmark(1,true,8,true))+
 sub('White points: 200 seeded repeats on each of 81 rays.',351,645,700);
 case 25:return main('Which rays did we average?',100,68,1110)+pos(110,212,1060,350,'<table><thead><tr><th>Can camera</th><th>Fixed ray set</th><th>All foreground</th></tr></thead><tbody><tr><td>0° yaw</td><td>210.50 draws</td><td>36.33 draws</td></tr><tr><td>−70° yaw</td><td>5.55 draws</td><td>3.32 draws</td></tr></tbody></table>')+
 sub('Analytic crossover in each ray population.',306,556,770);
 case 26:return main('Eight draws or eight copies?',100,60,1110)+formula(raw`\frac{\operatorname{Var}(\overline C_N)}{V}=\frac{1+(N-1)\rho}{N}`,90,145,1100,48)+
 pos(160,299,900,260,'<div id="rho-bars" class="fill"></div>')+
 pos(211,564,854,72,lab('rho','Correlation ρ',0,100,0))+
 sub('0%',410,650,135,38)+sub('100%',911,650,95,38,'alignc');
 case 27:return main('Reusing a neighbor requires new weights.',100,70,1100)+
 formula(raw`w(i)=\frac{P_{\mathrm{target}}(i)}{P_{\mathrm{neighbor}}(i)}`,105,231,1060,50)+
 sub('An occluder can change which colors the new pixel should see.',227,462,915)+sub('SteadySplats approximates the ratio using recent occluders.',248,517,860);
 case 28:return paper();
 case 29:return main('A different route: keep blend, change order.',92,75,1110)+
 metric('−1.27 dB','AbacusGS before fine-tuning',108,244,535,'pink')+
 metric('−0.126 dB','After order-aware fine-tuning',670,244,560,'teal')+
 sub('Against the paper’s equally trained center-sort control.',241,498,905)+
 sub('Neither number measures error against our per-ray target.',220,562,960);
 case 30:return shell(false);
 case 31:return shell(true);
 case 32:return main('One seed, not the expectation',108,61,1090)+split('n4','n8',4,139)+sub('4 draws',213,137,250)+sub('8 draws',869,137,250)+
 sub('Observed '+num(K[4].frame_errors[1])+'  vs  '+num(K[4].frame_errors[2])+' mean squared RGB error',290,642,950);
 case 33:return pos(102,141,1080,420,'<p class="big" style="font-size:79px;max-width:1090px">Unbiased at the limit. <span class="yellow">Better under budget?</span></p>'+ '<p class="mid" style="margin-top:68px">Pick a view, hold the reference fixed, then compare variance to fixed ordering error.</p>');
 case 34:return main('References and credits',82,56,1100)+pos(86,145,1110,490,'<div class="refs" id="source-list"></div>')+
 sub('Original render code and CC0 asset credit: see Teaching raster and study design.',89,612,1100);
 default:return '';
 }
}
function verdict(j,n,ttl,reveal){
 const S=K[j].subset, p=S.expected[0], cut=p/S.b, k=S.spp.indexOf(n);
 return main(ttl,94,70,1100)+img(j,'ray',49,178,613,459)+
 sub(titleLabel(j),96,614,350)+
 (reveal?metric(num(S.empirical[k]),'Observed sample MSE',692,217,515,'teal')+metric(num(S.b),'B: center-order RGB MSE',692,389,515,'pink')+sub('Analytic crossover: '+cut.toFixed(2)+' draws',699,610,508):
 metric(num(p),'V: one-draw variance',692,209,515,'teal')+
 metric(num(S.b),'B: center-order RGB MSE',692,381,515,'pink')+sub('Which is lower: V / N or B?',697,611,515));
}
function shell(reveal){
 const D=K[4];
 return main(reveal?'The crossover is between 4 and 8.':'Which budget beats center order?',88,73,1120)+img(4,'ray',52,151,585,480)+sub('+45° yaw, +20° pitch',102,629,530)+
 (reveal?metric(num(D.v/4),'Expected MSE at 4',657,199,545,'pink')+
 metric(num(D.v/8),'Expected MSE at 8',657,364,545,'teal')+sub('Center-order MSE: '+num(D.b),657,606,530):
 metric(num(D.v),'One-draw variance',657,199,545,'teal')+
 metric(num(D.b),'Center-order MSE',657,364,545,'pink')+sub('4 draws or 8 draws? 8,233 foreground rays.',657,597,550));
}
function paper(){
 const real=!!window.SPLAT_PAPER_IMG;
 return main('SteadySplats',96,59,1100)+
 (real?photo('media/paper-kitchen.webp',80,149,640,400,'Original SteadySplats Figure 10(a) kitchen panel comparing one-sample variance regularization and spatial reuse.'):pos(95,166,600,400,svg(bars([['Baseline',18.336/40,'pink','18.336'],['+ spatial',31.437/40,'teal','31.437'],['+ temporal',35.085/40,'teal','35.085']],1),1120,421,'Paper PSNR progression from stochastic baseline to authors’ full model.')))+
 pos(742,159,455,400,'<table class="paper-cmp"><thead><tr><th>Pipeline</th><th>PSNR</th></tr></thead><tbody><tr><td>StochasticSplats</td><td>18.336 dB</td></tr><tr><td>+ variance loss &amp; spatial reuse</td><td>31.437 dB</td></tr><tr><td>+ temporal reuse</td><td class="teal">35.085 dB</td></tr></tbody></table>')+
 sub('21 camera paths, 3,152 frames. Target: their sorted renderer.',265,622,930);
}
function fit(){
 const f=Math.min(innerWidth/1280,Math.max(0,innerHeight-44)/720);
 document.documentElement.style.setProperty('--fit',f);
 document.documentElement.style.setProperty('--target',Math.ceil(Math.max(54,44/Math.max(.02,f)))+'px');
}
function swap(container,newsrc,alt){
 const old=container.lastElementChild;
 if(old?.getAttribute('src')===newsrc)return;
 const n=new Image();n.src=newsrc;n.alt=alt;
 if(old){for(const child of Array.from(container.children))if(child!==old)child.remove();old.className='';}
 container.append(n);
 if(!rm.matches&&!paused)n.className='next-frame';
}
function bind(name,fn){
 const el=document.querySelector('#'+name), out=document.querySelector('#'+name+'-out');
 if(el){ const f=()=>{const show=fn(+el.value);out.textContent=show;el.setAttribute('aria-valuetext',String(show));};
 const listener={signal:abortInputs.signal}; el.addEventListener('input',f,listener); f();}
}
function handlers(i){
 bind('ray-n',n=>{
  document.querySelector('#traybox').innerHTML=tray(n);
  document.querySelector('#meanpatch').style.background=rgb(drawMean(n));
  return n;
 });
 bind('frame-n',n=>{
  swap(document.querySelector('#movie'),render(1,'n'+N[n]),'Held can mean from '+N[n]+' draws per pixel');
  return N[n];
 });
 bind('budget',n=>{
  document.querySelector('#budget-plot').innerHTML=benchmark(0,true,N[n],true);
  return N[n];
 });
 bind('rho',r=>{
  const f=(1+7*r/100)/8;
  document.querySelector('#rho-bars').innerHTML=svg(bars([['Independent',1/8,'teal','12.5%'],['Current',f,'pink',pnum(f)]],1),1100,255,'Variance of mean relative to a single draw.');
  return r+'%';
 });
 bind('angle-rail',k=>{
  const q=document.querySelector('#angle-frame');
  q.src='media/turn-'+String(k).padStart(2,'0')+'.png';
  const yaw=-(70*k/16);
  const label=k?'−'+Number((-yaw).toFixed(1))+'°':'0°';
  q.alt='Same can at '+label+' yaw';
  return label;
 });
 const angle=document.querySelector('#angle');
 if(angle){
  const ctl=document.querySelector('#angle-rail');
  const images=Array.from({length:17},(_,i)=>{const img=new Image();img.src='media/turn-'+String(i).padStart(2,'0')+'.png';return img;});
  let frame=0;
  const label=()=>{angle.textContent=+ctl.value>=8?'Return to 0°':'Turn to −70°';angle.setAttribute('aria-pressed','false');};
  const stop=()=>{cancelAnimationFrame(frame);frame=0;label();};
  const goto=k=>{ctl.value=k;ctl.dispatchEvent(new Event('input'));};
  const listener={signal:abortInputs.signal};
  ctl.addEventListener('pointerdown',stop,listener);
  ctl.addEventListener('keydown',stop,listener);
  ctl.addEventListener('input',()=>{if(!frame)label();},listener);
  addEventListener('splat:pause',stop,listener);
  abortInputs.signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
  angle.addEventListener('click',()=>{
   if(frame){stop();return;}
   const src=+ctl.value,dest=src>=8?0:16;
   if(rm.matches||paused){goto(dest);return;}
   let start=null,previous=src;
   angle.textContent='Pause turn';angle.setAttribute('aria-pressed','true');
   function tick(t){
    if(start===null)start=t;
    const progress=Math.min(1,(t-start)/750);
    const step=Math.round(src+(dest-src)*progress);
    if(step!==previous){goto(step);previous=step;}
    if(progress<1)frame=requestAnimationFrame(tick);else{frame=0;label();}
   }
   frame=requestAnimationFrame(tick);
  },listener);
 }
 const rev=document.querySelector('#reverse');
 if(rev){
  const scan=document.querySelector('#scan');
  let flipped=false;const renderScan=()=>{
   const order=flipped?streamOrder.slice().reverse():streamOrder;
   let min=Infinity, got=-1;
   for(const j of order)if(pick.accept[j]&&W.z[j]<min){min=W.z[j];got=j;}
   scan.textContent='Scan: '+order.filter(j=>j<5).map(j=>String.fromCharCode(65+j)).join(' → ')+'   Winner: '+String.fromCharCode(65+got);
  };renderScan();
  rev.addEventListener('click',()=>{flipped=!flipped;rev.setAttribute('aria-pressed',String(flipped));renderScan();},{signal:abortInputs.signal});
 }
 const list=document.querySelector('#source-list');
 if(list){TalkSources.render(list,TalkSources.collect(slides),{columns:2});}
}
const heroScales=[{x:667,y:78,s:1},{x:205,y:-126,s:1.685},{x:185,y:-144,s:965/560}];
function animateHero(old,next,instant){
 const ongoing=getComputedStyle(H).transform;
 heroAnimations.forEach(a=>a.cancel());heroAnimations=[];
 const inRange=next<=2;
 stage.classList.toggle('hero-on',inRange);
 if(!inRange)return;
 const q=heroScales[next], dest='translate('+q.x+'px,'+q.y+'px) scale('+q.s+')';
 H.style.transform=dest;
 if((old<=2)&&!instant&&!rm.matches&&!paused&&ongoing!=='none'){
  const m=H.animate([{transform:ongoing},{transform:dest}],{duration:next===1||old===1?790:320,easing:'cubic-bezier(.23,.58,.21,1)'});heroAnimations.push(m);
 }
}
function show(to,{instant=false,hash=true}={}){
 const j=Math.max(0,Math.min(slides.length-1,to));
 const old=index;
 index=j;
 abortInputs?.abort();abortInputs=new AbortController();
 C.className='';
 const sceneId=order[j], oldId=order[old];
 animateHero(oldId,sceneId,instant);
 C.innerHTML=scene(sceneId)+(sceneId===2?marker():'');
 if(!instant&&!rm.matches&&!paused&&(old!==j)&&!(oldId<=2&&sceneId<=2)){
  void C.offsetWidth;C.className=j>old?'is-next':'is-prev';
 }
 for(const e of C.querySelectorAll('[data-tex]'))katex.render(e.dataset.tex,e,{displayMode:true,throwOnError:true});
 handlers(sceneId);
 controls.update(j);
 if(hash){try{history.replaceState(null,'','#'+(j+1));}catch{}}
 document.querySelector('#announce').textContent=slides[j].title;
 window.dispatchEvent(new CustomEvent('splat:step',{detail:{index:j,title:slides[j].title}}));
}
const controls=ProjectionControls.mount({count:slides.length,goTo:to=>show(to),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
function key(e){
 if(/^(INPUT|TEXTAREA|BUTTON|A|SELECT)$/.test(e.target?.tagName)&&!['Escape','r','R','p','P'].includes(e.key))return;
 const n=e.key, re=n==='r'||n==='R';
 if(n==='ArrowRight'||n==='PageDown'||n===' '||n==='ArrowDown'){e.preventDefault();show(index+1);}
 else if(n==='ArrowLeft'||n==='PageUp'||n==='ArrowUp'){e.preventDefault();show(index-1);}
 else if(re){e.preventDefault();const j=index||1;show(j-1,{instant:true});show(j);}
 else if(n==='End'||n==='Home'){e.preventDefault();show(n==='End'?slides.length-1:0,{instant:true});}
 else if(n==='p'||n==='P'){paused=!paused;dispatchEvent(new Event('splat:pause'));heroAnimations.forEach(a=>paused?a.pause():a.play());C.getAnimations().forEach(a=>paused?a.pause():a.play());}
}
document.addEventListener('keydown',key);
addEventListener('resize',fit);
addEventListener('hashchange',()=>show((parseInt(location.hash.slice(1),10)||1)-1,{instant:true,hash:false}));
window.SplatDeck=Object.freeze({slides,go:to=>show(to,{instant:true}),get index(){return index;}});
fit();show((parseInt(location.hash.slice(1),10)||1)-1,{instant:true,hash:false});
})();
