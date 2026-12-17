'use strict';
(() => {
const s=document.querySelector.bind(document), svg=s('#scene'), carry=s('#carry'), stage=s('#stage');
const scr=s('#screen'), math=s('#math'), controls=s('#controls'), range=s('#experiment'), reading=s('#reading');
const st=TERRAIN.sthelens, cl=TERRAIN.craterlake, C='#76ead4', P='#ff9bb8', Y='#ffe26a', W='#eff9f5', M='#aec4cf', G='#3d5b65';
const names=['Terrain Persistence Under Perturbation','Crater Lake','Which ridge stays separate longer?','Keep cells at or above the level','Two separate components','Just above the saddle','Join at the saddle','One branch ends here','Choosing the highest connection','A map changed by at most ε','Compare at shifted levels','The fixed-graph guarantee','What does a match guarantee?','Two branches, less than 1 m apart','Is the ordering certified?','A controlled height edit','The ranking crosses','When is first place safe?','The same filter, a different question','Can a branch grow after smoothing?','The peaks trade birth order','Persistence is not peak height','Vary the smoothing scale','The graph also matters','What if the escape path disappears?','Clip the route, not the elevations','One map, different samples','Counts are not correspondences','Can we certify this ranking?','What changed?','Three different claims','References and credits'];
const src={
 usgs:['USGS 3D Elevation Program\nElevation data and metadata','https://www.usgs.gov/3d-elevation-program'],
 service:['USGS National Map 3DEP\nOfficial elevation ImageServer','https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer'],
 st:['Mount St. Helens F32 DEM\nExact numerical download request','https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-122.27,46.14,-122.12,46.25&bboxSR=4326&imageSR=4326&size=301,221&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image'],
 cl:['Crater Lake F32 DEM\nExact numerical download request','https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-122.18,42.89,-122.02,43.02&bboxSR=4326&imageSR=4326&size=321,261&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image'],
 terms:['USGS Science Data Catalog\n3DEP public-domain terms','https://data.usgs.gov/datacatalog/data/USGS%3A77ae0551-c61e-4979-aedd-d797abdcde0e'],
 stable:['Cohen-Steiner, Edelsbrunner and Harer\nStability of Persistence Diagrams, §3','https://doi.org/10.1007/s00454-006-1276-5'],
 rank:['Pont and Garth\nIEEE VIS 2026, region-aware distance','https://d2.ieeevis.org/year/2026/program/content/bf13141f-bac2-45b9-ad25-ffc727f6139c/'],
 lsh:['Lyu, Sridharamurthy, Phillips and Wang\nIEEE VIS 2024, TVCG 2025; merge-tree signatures','https://ieeevis.org/year/2024/program/paper_v-full-1803.html'],
 origin:['Edelsbrunner, Letscher and Zomorodian\nTopological Persistence and Simplification, §3: birth–death pairing','https://www.math.uchicago.edu/~shmuel/AAT-readings/Data%20Analysis%20/Edelsbrunner-Letscher-Zomordian.pdf#page=4'],
 method:['This lecture’s data and methods\nMeasurements, transformations and reproducibility','method.html']
};
const sourceIndices={0:['usgs','cl','terms'],3:['service'],7:['origin'],8:['method'],9:['stable'],13:['st'],17:['stable','st'],21:['rank'],23:['lsh'],28:['stable','st']};
const slides=names.map((name,i)=>({name,sources:(sourceIndices[i]||[]).map(k=>src[k])}));
const S='http://www.w3.org/2000/svg';
function n(tag,attrs={},word,into=stage){const e=document.createElementNS(S,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(word!==undefined)e.textContent=word;into.append(e);return e;}
const t=(x,y,str,cls='normal',anchor='start',into=stage)=>n('text',{x,y,class:cls,'text-anchor':anchor},str,into);
const l=(x1,y1,x2,y2,color=G,width=2,dash='',more={})=>n('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-dasharray':dash,...more});
const rect=(x,y,w,h,fill='none',stroke=G,more={})=>n('rect',{x,y,width:w,height:h,fill,stroke,...more});
const disk=(x,y,r,fill,stroke='none',width=1)=>n('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':width});
const poly=(pts,stroke,width=2,fill='none',more={})=>n('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill,stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round',...more});
const cclass=c=>c===C?'aqua':c===P?'rose':c===Y?'gold':'muted';
const pm=x=>x>=0?'+'+x.toFixed(2):'−'+Math.abs(x).toFixed(2);
const life=q=>q[0]-q[1], f=(x,n0=1)=>x.toFixed(n0);
const CA=[136,21],CB=[94,91],SA=[33,25],SB=[104,188];
function T(h){t(64,78,h,'headline')}
function panel(h,k,y=180){t(846,y,h,'question');if(k)t(846,y+54,k,'normal muted')}
function img(into,p,o=1){
 const i=n('image',{x:p.x,y:p.y,width:p.w,height:p.h,href:p.file,opacity:o,preserveAspectRatio:'none'},undefined,into);return i
}
const rootMap=(site,variant,x,y,w,h=null)=>({site,x,y,w,h:h??w*TERRAIN[site].size[0]/TERRAIN[site].size[1],file:site+'-'+variant+'.webp'});
const mapPos=(m,rc)=>[m.x+m.w*(rc[1]+.5)/TERRAIN[m.site].size[1],m.y+m.h*(rc[0]+.5)/TERRAIN[m.site].size[0]];
const left=(site,variant='raw')=>rootMap(site,variant,64,118,735,500);
function mark(m,q,label,col,r=9,off=[16,-13]){
 const [x,y]=mapPos(m,q);disk(x,y,r,'#0d1c25',col,3);disk(x,y,r/3,col);
 if(label)t(x+off[0],y+off[1],label,'small '+cclass(col));
}
function edge(m,a,b,col,dash=''){const [x,y]=mapPos(m,a),[u,v]=mapPos(m,b);l(x,y,u,v,col,3,dash)}
function setFormula(lines){
 if(!lines.length){math.hidden=true;math.replaceChildren();return}
 math.hidden=false;math.replaceChildren();
 for(const q of lines){const d=document.createElement('div');d.className='chunk';math.append(d);katex.render(q,d,{throwOnError:true,displayMode:true});}
}
const formulas={
 8:[String.raw`t_*(A,B)=\max_{\pi:A\leadsto B}\min_{v\in\pi} f(v)`],
 9:[String.raw`|f(v)-g(v)|\leq\varepsilon\quad\text{for every }v`],
 10:[String.raw`F_{t+\varepsilon}\;\subseteq\;G_t\;\subseteq\;F_{t-\varepsilon}`],
 11:[String.raw`d_B\!\left(D_f,D_g\right)\leq\varepsilon`],
 12:[String.raw`|(b-d)-(b'-d')|\leq 2\varepsilon`],
 17:[String.raw`p_U-p_V>4\varepsilon`],
};
function makeMaps(i,v){if(i===0)return [rootMap('craterlake','raw',640,77,594,516)];
 if(i===1)return [rootMap('craterlake','raw',245,25,790,640)];
 if(i>=2&&i<=7)return [left('craterlake')];
 if(i>=13&&i<=17)return i===17?[]:[left('sthelens')];
 if(i===18||i===19)return [left('craterlake')];
 if(i===20||i===21)return [left('craterlake','blur')];
 if(i===22)return [left('craterlake',v===0?'raw':v===4?'blur':String(v))];
 if([23,24,25].includes(i))return [left('craterlake')];
 if(i===26||i===27)return [['raw',64,148],['blur',674,148],['nearest',64,381],['mean',674,381]].map(([k,x,y])=>rootMap('sthelens',k,x,y,300,191));
 if(i===28||i===29)return [left('sthelens')];
 if(i===30)return [rootMap('craterlake','raw',626,122,580,478)];
 return [];
}
function cols(a,b,k={}){ // fixed long-lifetime scale for the current comparison
 const x=875,y=290,h=k.h||240,sc=k.scale||350,w=31;
 function col(xx,label,n0,ink){l(xx, y+h,xx,y+h-h*n0/sc,ink,w); t(xx,y+h+39,label,'normal '+cclass(ink),'middle');
  if(k.show!==false)t(xx,y+h-h*n0/sc-17,n0.toFixed(k.dec??1)+' m','digit '+cclass(ink),'middle');}
 l(x-30,y+h,x+299,y+h,G,1);col(x+54,k.u||'A',a,C);col(x+208,k.v||'B',b,P)
}
function magnified(a,b,show=true){
 const ym=320,scale=160; t(845,ym-84,'Branch lifetime near 108 m','small muted');
 l(900,ym+40,1150,ym+40,G,2);[107,108,109].forEach(h=>{const xx=910+(h-107)*105;l(xx,ym+32,xx,ym+49,G,2);t(xx,ym+74,h+' m','small muted','middle')});
 const xx=x=>910+(x-107)*105;
 l(xx(a),ym-25,xx(a),ym+22,C,3);disk(xx(a),ym-25,7,C);t(xx(a),ym-39,'U','normal aqua','middle');
 l(xx(b),ym+53,xx(b),ym+96,P,3);disk(xx(b),ym+96,7,P);t(xx(b),ym+129,'V','normal rose','middle');
 if(show)t(847,ym+174,'U − V: '+pm(a-b)+' m','digit');
}
function saddleTree(mode,mask=false){
 const q=cl.blur[mode], yy=h=>493-(h-2110)*.69; const a=q.a,b=q.b; const x1=915,x2=1057,x3=1195; const past=mode===0;
 l(x1,yy(a[0]),x1,yy(a[1]),C,6); l(x2,yy(b[0]),x2,yy(b[1]),P,6); l(x3,yy(past?2481.254:2453.836),x3,yy(2110),M,4);
 disk(x1,yy(a[0]),7,C);disk(x2,yy(b[0]),7,P);disk(x3,yy(past?2481.254:2453.836),5,M);
 if(!mask){
  l(x1,yy(a[1]),past?x3:x2,yy(a[1]),C,3,'7 5');l(x2,yy(b[1]),past?x1:x3,yy(b[1]),past?C:P,3,'7 5');
  t(x1,yy(a[0])-16,'A','normal aqua','middle');t(x2,yy(b[0])-16,'B','normal rose','middle');t(x3,560,'Older','small muted','middle');
 }
}
function cutoff(m,idx){img(stage,{...m,file:'levels-'+idx+'.png'});
 const q=cl.threshold[idx];t(848,280,(idx===6?q.t.toFixed(3):q.t.toFixed(1))+' m','digit gold');
 if(idx!==5){const a=q.same?'Marked peaks connected':q.liveA&&q.liveB?'Two marked components':'Only A is present';t(848,350,a,'normal');}
 return q
}
function cropDraw(m,phase){const q=cl.crop;
 if(!q){mark(m,CA,'A',C);mark(m,CB,'B',P);return}
 const [yl,yh,xl,xh]=q.extent, a=mapPos(m,[yl-.5,xl-.5]),b=mapPos(m,[yh-.5,xh-.5]);
 if(phase>=1){rect(a[0],a[1],b[0]-a[0],b[1]-a[1],'none',Y,{'stroke-width':3,'stroke-dasharray':'8 8'});}
 if(phase>=2){
  poly(q.pathFull.map(v=>mapPos(m,v)),P,4,'none',phase===3?{'stroke-dasharray':'7 6',opacity:.6}:{});
  if(phase===3)poly(q.pathCrop.map(v=>mapPos(m,v)),C,5);
 }
 mark(m,q.u,'P',C,7,[10,-10]);mark(m,q.v,'Q',P,7,[9,25])
}
function setControls(spec,v){
 if(!spec){controls.hidden=true;return}
 controls.hidden=false;
 s('#label').textContent=spec[0];range.max=spec[1];range.value=v;reading.textContent=spec[2](v);range.setAttribute('aria-valuetext',reading.textContent);
}
const controlSpec={4:['Elevation level',9,v=>f(cl.threshold[v].t,1)+' m'],15:['Maximum edit',12,v=>(v/10).toFixed(1)+' m'],22:['Gaussian σ',4,v=>(v/2).toFixed(1)+' cells']};
const val0={4:2,15:0,22:0};const values={...val0};
function render(i,v=values[i]||0){
 stage.replaceChildren();
 const ms=makeMaps(i,v),m=ms[0];setFormula(formulas[i]||[]);setControls(controlSpec[i],v);
 s('#bibliography').hidden=i!==31;
 switch(i){
 case 0:rect(640,77,594,516,'url(#titlefade)','none');t(64,252,'Terrain','title');t(64,327,'Persistence Under','title');t(64,402,'Perturbation','title');break;
 case 1:break;
 case 2:T(names[i]);mark(m,CA,'A',C);mark(m,CB,'B',P);t(846,218,'Crater Lake, Oregon','normal');t(846,272,'USGS 3DEP elevations','small muted');break;
 case 3:T('Keep land above a height');t(846,214,'Elevation level','normal');cutoff(m,0);mark(m,CA,'A',C);mark(m,CB,'B',P);break;
 case 4:T('Watch the components merge');cutoff(m,v);mark(m,CA,'A',C);mark(m,CB,'B',P);break;
 case 5:T('Just above the saddle');cutoff(m,5);mark(m,CA,'A',C);mark(m,CB,'B',P);panel('Does B reach A?','',215);break;
 case 6:T('At the saddle');cutoff(m,6);{
  const trace=cl.join.path.map(p=>mapPos(m,p));
  poly(trace,'#10242c',7);poly(trace,C,4);
  for(const q of cl.join.passCells){const [x,y]=mapPos(m,q);disk(x,y,7,'#10242c',Y,3)}
  mark(m,CA,'A',C);mark(m,CB,'B',P);
 }break;
 case 7:T('The younger branch ends');mark(m,CA,'A',C);mark(m,CB,'B',P);saddleTree(0);
 t(846,597,'Lifetime = birth − merge','small muted');break;
 case 8:T('Which route joins the summits?');
 poly([[154,259],[236,202],[390,321],[527,219]],C,6);poly([[154,259],[254,439],[398,521],[527,219]],P,6);
 [[154,259],[527,219]].forEach(([x,y])=>disk(x,y,10,Y));disk(390,321,8,C);disk(398,521,8,P);
 l(104,527,104,192,M,2,'',{'marker-end':'url(#arrow)'});t(109,170,'Height','small muted','middle');
 t(373,357,'Route 1','small aqua','middle');t(398,565,'Route 2','small rose','middle');break;
 case 9:T('Change heights, keep the graph');for(let j=0;j<6;j++)l(125+j*75,420,125+j*75,250+(j%3)*27,G,2);
 poly([[125,314],[200,230],[275,287],[350,204],[425,302],[500,262]],C,5);
 poly([[125,332],[200,249],[275,271],[350,188],[425,315],[500,243]],P,4);
 t(125,485,'Same cells and neighbors','normal muted');break;
 case 10:T('Compare at shifted levels');{
  const bar=(y,x,k,d)=>{l(105,y,485,y,G,8);l(x,y,485,y,k,12);t(105,y-16,d,'small '+cclass(k));};
  bar(214,332,C,'f at t + ε');bar(323,263,P,'g at t');bar(432,168,C,'f at t − ε');
  t(104,511,'Every inclusion uses the same cells.','small muted');}break;
 case 11:T('Persistence diagrams are stable');
 l(125,507,507,507,G,2);l(125,507,125,163,G,2);l(125,507,475,177,M,2,'8 7');
 t(300,565,'Birth height','small muted','middle');t(133,151,'Merge height','small muted');
 [[260,424],[311,442],[364,297],[420,364]].forEach(([x,y],j)=>{disk(x,y,8,C);disk(x+(j%2?12:-13),y+(j%2?-11:15),6,P)});
 rect(344,277,40,40,'none',Y,{'stroke-width':2});break;
 case 12:T('Matched lifetimes can move');
 l(126,489,506,489,G,2);l(126,489,126,176,G,2);l(126,489,480,180,M,2,'8 6');
 rect(327,345,72,72,'none',Y,{'stroke-width':2});disk(362,380,9,C);disk(390,355,7,P);
 disk(240,417,7,C);l(240,417,229,399,P,2,'5 4');
 t(128,542,'Short bars can match the diagonal.','small muted');break;
 case 13:T('Two ridges at Mount St. Helens');mark(m,SA,'U',C);mark(m,SB,'V',P);t(846,218,'USGS 3DEP elevations','small muted');cols(life(st.push[0].a),life(st.push[0].b),{scale:120,dec:2,u:'U',v:'V'});break;
 case 14:T('Can a small edit swap the rank?');mark(m,SA,'U',C);mark(m,SB,'V',P);
 t(846,215,'0.60 m at most','question gold');t(846,299,'U: 108.33 m','digit aqua');t(846,353,'V: 107.41 m','digit rose');break;
 case 15:T('Move the summits, not the saddles');mark(m,SA,'U',C);mark(m,SB,'V',P);
 {const data=st.push[v];magnified(life(data.a),life(data.b),true)}break;
 case 16:T('The rank swaps');mark(m,SA,'U',C);mark(m,SB,'V',P);
 cols(life(st.push[6].a),life(st.push[6].b),{scale:120,dec:2,u:'U',v:'V'});
 t(847,609,'Largest cell edit: 0.60 m','small gold');break;
 case 17:T('Can the allowed lifetimes overlap?');{
  const q=st.push[0],A0=life(q.a),B0=life(q.b),X=v=>225+(v-105)*165;
  [105,106,107,108,109,110].forEach(k=>{l(X(k),179,X(k),555,G,1,'5 6');t(X(k),600,k+' m','small muted','middle');});
  [[.60,226],[.10,413]].forEach(([eps,y])=>{
   t(75,y+29,'ε = '+eps.toFixed(2)+' m','small muted');
   [[A0,C,'U'],[B0,P,'V']].forEach(([v,c,id],j)=>{
    const z=y+j*61,lo=X(v-2*eps),hi=X(v+2*eps);
    l(lo,z,hi,z,c,7);l(lo,z-12,lo,z+12,c,2);l(hi,z-12,hi,z+12,c,2);disk(X(v),z,7,c);
    t(hi+18,z+8,id,'small '+cclass(c));
   });
  });
  t(225,635,'Lifetime = summit height minus joining saddle height.', 'small muted');
  t(225,674,'If the features stay identifiable, separate ranges guarantee order.', 'small muted');
 }break;
 case 18:T('Smoothing on the same grid');mark(m,CA,'A',C);mark(m,CB,'B',P);t(846,154,'Original heights','normal');saddleTree(0);break;
 case 19:T('Can averaging lengthen a branch?');mark(m,CA,'A',C);mark(m,CB,'B',P);
 t(846,201,'A: 327.6 m','digit aqua');t(846,257,'B: 232.0 m','digit rose');t(846,339,'Both peaks may lower.','normal muted');break;
 case 20:T('The birth order reverses');{
  const q=cl.blur[4];mark(m,q.a[2],'A',C);mark(m,q.b[2],'B',P);saddleTree(4);
  t(846,606,'B now outlives A at their merge.','small muted');}break;
 case 21:T('B lives longer as its peak falls');{
  const q=cl.blur[4];mark(m,q.a[2],'A',C);mark(m,q.b[2],'B',P);
  cols(life(q.a),life(q.b),{scale:350});t(846,605,'B: 232.0 → 287.0 m','digit rose');}break;
 case 22:T('Does changing the scale change rank?');{
  const q=cl.blur[v];mark(m,q.a[2],'A',C);mark(m,q.b[2],'B',P);
  t(845,195,'A ranks '+q.rankA,'normal aqua');t(845,252,'B ranks '+q.rankB,'normal rose');
  t(845,344,'Largest height change','small muted');t(845,390,q.eps.toFixed(1)+' m','digit gold');}break;
 case 23:T('Now change only the map boundary');cropDraw(m,0);t(846,211,'Both endpoints stay.','normal');t(846,269,'So do their heights.','normal muted');break;
 case 24:T('Which path survives the crop?');cropDraw(m,1);t(846,211,'Could the merge','question');t(846,265,'height fall?','question');break;
 case 25:T('The best path left the crop');{
  cropDraw(m,3);const q=cl.crop;
  if(q){t(846,238,'Full map','small rose');t(846,282,q.full.toFixed(1)+' m','digit rose');
   t(846,386,'Cropped map','small aqua');t(846,430,q.crop.toFixed(1)+' m','digit aqua');}
 }break;
 case 26:T('Four ways to sample one scene');['Original grid','Blur, same grid','Keep every fourth cell','Mean, then subsample'].forEach((x,j)=>t(j%2?994:384,j<2?216:448,x,'small'));break;
 case 27:T('Count branches lasting at least 5 m');st.summary.forEach((q,j)=>{const x=j%2?994:384,y=j<2?224:457;t(x,y,q.bars5+' branches','digit '+(j===0?'aqua':'rose'));t(x,y+45,q.size[0]+' × '+q.size[1]+' cells','small muted')});break;
 case 28:T('Can we certify this ranking?');mark(m,SA,'U',C);mark(m,SB,'V',P);
 t(846,213,'Same graph, ±0.10 m','normal gold');t(846,279,'U: 108.33 m','digit aqua');t(846,339,'V: 107.41 m','digit rose');t(846,422,'Can these two','normal');t(846,467,'matched bars swap?','normal');break;
 case 29:T('U keeps its lead');mark(m,SA,'U',C);mark(m,SB,'V',P);
 t(846,223,'Original lifetime gap','small muted');t(846,270,'0.91 m','digit aqua');t(846,373,'Maximum combined move','small muted');t(846,420,'0.40 m','digit rose');break;
 case 30:t(64,205,'Stable diagram.', 'headline');t(64,286,'Unstable rank.', 'headline gold');t(64,373,'Different graph.','headline');break;
 case 31:break;
 }
}
const nav=ProjectionControls.mount({count:names.length,goTo:i=>seek(i,true),replayAtEnd:true});
document.querySelector('.projection-seek input').setAttribute('data-guilloche','off');
const cite=s('#bibliography'), h2=document.createElement('h2');h2.textContent='References and credits';
cite.append(h2);
const close=document.createElement('button');close.type='button';close.textContent='Back to terrain';close.onclick=()=>seek(30,true);cite.append(close);
const refs=document.createElement('div');cite.append(refs);TalkSources.render(refs,TalkSources.collect(slides),{columns:2});
const zoom=()=>scr.style.setProperty('--zoom',Math.min(innerWidth/1280,innerHeight/720));
addEventListener('resize',zoom);zoom();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let pos=0,from=0,to=0,started=0,base=0,playing=false,paused=false,virtual=0,settled=0,raf=0,queued=null;
const ease=x=>x*x*(3-2*x);
function shownAt(a,b,p){
 if(a===b||p<=0)return a;
 return p<.52?a:b;
}
function drawCarry(A,B,p){
 if(A.length===1&&B.length===1&&A[0].file===B[0].file){
  const a=A[0],b=B[0],lerp=(u,v)=>u+(v-u)*p;
  const c={...a,x:lerp(a.x,b.x),y:lerp(a.y,b.y),w:lerp(a.w,b.w),h:lerp(a.h,b.h)};
  if(carry.children.length===1&&carry.firstElementChild.getAttribute('href')===c.file){
   const el=carry.firstElementChild;for(const k of ['x','y','w','h'])el.setAttribute(k==='w'?'width':k==='h'?'height':k,c[k]);el.setAttribute('opacity','1');
  }else{carry.replaceChildren();img(carry,c);}
 }else{
  carry.replaceChildren();
  if(p<1)for(const a of A)img(carry,a,1-p);
  if(p>0)for(const b of B)img(carry,b,p);
 }
}
let visual=-1;
function update(p){
 virtual=from+(to-from)*p;
 const v=shownAt(from,to,p);
 if(v!==visual){render(v);visual=v;}
 const opacity=from===to||p===0||p===1?1:p<.52?Math.max(0,(.38-p)/.38):Math.max(0,(p-.58)/.42);
 stage.style.opacity=String(opacity);math.style.opacity=String(opacity);controls.style.opacity=String(opacity);
 controls.style.pointerEvents=opacity>.85?'auto':'none';
 drawCarry(makeMaps(from,values[from]||0),makeMaps(to,values[to]||0),ease(p));
}
function exact(j,emit=true){
 cancelAnimationFrame(raf); queued=null; from=to=pos=j;paused=playing=false;settled=j;virtual=j;visual=-1;update(1);
 nav.update(j);
 if(emit)dispatchEvent(new CustomEvent('terrain-position',{detail:{index:j,settled:true}}))
}
function tick(now){
 if(!playing)return;
 const p=Math.min(1,base+(now-started)/1150);
 update(p);
 if(p>=1){const n=queued;exact(to,false);if(n!==null&&n!==pos)seek(n);return}
 raf=requestAnimationFrame(tick);
}
function begin(j,a){
 cancelAnimationFrame(raf);from=a;to=pos=j;base=0;started=performance.now();playing=true;paused=false;
 nav.update(j);visual=-1;update(0);raf=requestAnimationFrame(tick);
 dispatchEvent(new CustomEvent('terrain-position',{detail:{index:j,settled:false}}))
}
function seek(j,immediate=false){
 j=Math.max(0,Math.min(names.length-1,j));
 if(immediate||reduced.matches){exact(j);return}
 if(playing||paused){
  const den=to-from;
  if(j===from&&den){
   const p=(virtual-from)/den; [from,to]=[to,from]; pos=j;
   queued=null;base=1-p;started=performance.now();paused=false;playing=true;nav.update(j);
   cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
   dispatchEvent(new CustomEvent('terrain-position',{detail:{index:j,settled:false}}));return
  }
  if((j-to)*(to-from)>0){queued=j;return;}
  const target=j; exact(Math.round(virtual),false);if(target!==pos)begin(target,pos);return
 }
 if(j!==pos)begin(j,pos)
}
function playPause(){
 if(playing){playing=false;paused=true;cancelAnimationFrame(raf);return;}
 if(paused){base=(virtual-from)/(to-from);started=performance.now();paused=false;playing=true;raf=requestAnimationFrame(tick)}
}
function replay(){const j=pos;if(j===0)exact(j);else{exact(j-1,false);seek(j)}}
function key(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,a,button'))return;
 const k=e.key;
 if(['ArrowLeft','ArrowRight',' ','Home','End','r','R','Escape'].includes(k))e.preventDefault();
 if(k==='ArrowRight')seek(pos+1);
 if(k==='ArrowLeft')seek(pos-1);
 if(k===' ')playPause();
 if(k==='Home')exact(0);if(k==='End')exact(names.length-1);if(k==='r'||k==='R')replay();
 if(k==='Escape'&&pos===31)seek(30,true);
}
addEventListener('keydown',key);
range.addEventListener('input',()=>{const i=visual; values[i]=range.valueAsNumber;render(i,values[i]);drawCarry(makeMaps(i,values[i]),[],0);});
window.TerrainTalk={count:names.length,slides,names,go:seek,pause:playPause,replay,
snapshot:()=>({target:pos,position:virtual,settled,paused,playing,visual,asset:carry.firstElementChild?.getAttribute('href')})};
exact(0,false);
})();
