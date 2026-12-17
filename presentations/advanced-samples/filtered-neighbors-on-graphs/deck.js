'use strict';
const D=window.ANNDATA,W=D.w[0],V=D.w[1],S=document.querySelector('#stage'),C=document.querySelector('#graph'),ctx=C.getContext('2d'),G=document.querySelector('#science'),H=document.querySelector('#copy'),K=document.querySelector('#widgets'),R=document.querySelector('#paper');
const colors={ink:'#f2f1e8',muted:'#b9c8cc',dim:'#73878e',line:'#3d535c',teal:'#8edbcf',yellow:'#ffd54a',pink:'#ffabd2',red:'#fc827c',dark:'#121a20'};
const qDocs=['BigANN YFCC filtered vector task\nDescriptor version, tag predicates and licensing','https://github.com/harsha-simhadri/big-ann-benchmarks/blob/main/neurips23/README.md'];
const qStudy=['Simhadri et al., NeurIPS 2025 Datasets and Benchmarks\nYFCC definition and benchmark license, §2.1 and Table 1','https://papers.nips.cc/paper_files/paper/2025/file/63092d79154adebd7305dfd498cbff70-Paper-Datasets_and_Benchmarks_Track.pdf#page=3'];
const cTech=['Luo, Zuo and Deng, PVLDB 2026\nCGIF local exploration, §4 and Figs. 2–3','https://www.vldb.org/pvldb/vol19/p3663-luo.pdf#page=5'];
const cReport=['Luo, Zuo and Deng, PVLDB 2026\nYFCC single-tag comparison, §5.3.4 and Fig. 6','https://www.vldb.org/pvldb/vol19/p3663-luo.pdf#page=8'];
const DISK=['Gollapudi et al., WWW 2023, Filtered-DiskANN §§3–4\nBuild filter-aware edges rather than forcing a query to recover arbitrary bridges','https://harsha-simhadri.org/pubs/Filtered-DiskANN23.pdf#page=3'];
const ACORN=['Patel et al., SIGMOD 2024, ACORN-1\nCompile predicate membership into a query-time extended neighborhood','https://arxiv.org/abs/2403.04871'];
const license=['Creative Commons Attribution 4.0\nLicense for benchmark descriptors and metadata','https://creativecommons.org/licenses/by/4.0/'];
const originalLabels=['Title','See the seed','Isolate the question','Filter','Strict component','Exact neighbors','Tie order','Find the path','Strict bound','Full transit','Contract a bridge','Read and score','Trace rail','Recovered results','Source and cohort','Connected does not mean found','Held recall','Distance as cost','Adjacency as cost','A fair comparison','Distance budget rail','The second cap','128 reads: predict','128 reads: result','512 reads: predict','512 reads: result','Two-budget rail','Counterexample setup','Counterexample outcome','Policy rail','CGIF design','Published comparator','Transfer decision','References'];
const added={34:'Two candidates',35:'Admit, then rank',36:'Magnify the bridge',37:'The two caps change the decision',38:'Build a path before the question arrives'};
const order=[0,1,2,3,4,34,35,5,6,7,8,9,10,11,36,12,13,14,15,16,17,18,19,20,21,22,23,24,25,37,26,27,28,29,38,30,31,32,33];
const labels=order.map(i=>originalLabels[i]??added[i]);
const slides=order.map((i,j)=>({label:labels[j],sources:i===0?[qDocs,qStudy]:i===36?[qDocs,ACORN]:i===38?[DISK,ACORN]:i===30?[cTech]:i===31?[cReport]:i===33?[license]:[qDocs]}));
const name=['Strict','Full transit','Two-hop'], modes=['strict','all-transit','two-hop'];
const ram=[colors.muted,colors.pink,colors.teal], col=colors, allowed=new Set(W.allowed), witnessIDs=W.route;
const percent=x=>(100*x).toFixed(2)+'%', num=x=>Math.round(x).toLocaleString('en-US');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const text=(x,y,t,sz=32,c=col.ink,a='start',w=400,cls='')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+sz+'" font-weight="'+w+'" class="'+cls+'">'+esc(t)+'</text>';
const rule=(x,y,X,Y,c=col.line,w=2,other='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" '+other+'/>';
const rect=(x,y,w,h,fill,stroke='none',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const circ=(x,y,r,fill,stroke='none',w=1,other='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+other+'/>';
const diamond=(x,y,r,fill,stroke=fill,w=1)=>'<path d="M'+x+' '+(y-r)+' L'+(x+r)+' '+y+' L'+x+' '+(y+r)+' L'+(x-r)+' '+y+' Z" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
const label=(t,y=84)=>text(640,y,t,49,col.ink,'middle',600);
const sub=(t,y=126)=>text(640,y,t,25,col.muted,'middle');
const val=(x,y,t,c=col.ink,sz=28,a='start')=>text(x,y,t,sz,c,a,600,'value');
const Dcaps=[32,64,128,256], Ecaps=['128','256','512','1024','4096','2147483648'];
let i=0,state=0,target=0,frame=0,start=0, from=0,pause=false,timer=0,motion=null,flag=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'); const nav=ProjectionControls.mount({count:slides.length,goTo:go,replayAtEnd:true});
const track=document.querySelector('.projection-seek input');track.setAttribute('data-guilloche','off');
const controls = {};
const sizes={sweep:0,distance:1,edges:0,policy:0};
function fit(){
 const scale=Math.min(innerWidth/1280,innerHeight/720);
 S.style.transform='translate('+((innerWidth-1280*scale)/2)+'px,'+((innerHeight-720*scale)/2)+'px) scale('+scale+')';
}
addEventListener('resize',fit);fit();
function updateControls(key,min,max,v,words,fmt,update){
 let o=controls[key]; if(o&&o.el.isConnected){o.set(v);return;}
 K.replaceChildren();
 const el=document.createElement('div');el.className='slider';el.dataset.control=key;
 const l=document.createElement('label');l.htmlFor=key;l.append(document.createTextNode(words));
 const vOut=document.createElement('output');vOut.htmlFor=key;
 l.append(vOut);const input=document.createElement('input');Object.assign(input,{type:'range',id:key,min,max,step:1,value:v});
 const ticks=document.createElement('div');ticks.className='ticks';ticks.setAttribute('aria-hidden','true');
 for(let j=min;j<=max;j++){const t=document.createElement('span');t.textContent=fmt(j);ticks.append(t);}
 el.append(l,input,ticks);K.append(el);
 const set=vv=>{input.value=vv;vOut.value=fmt(vv);input.setAttribute('aria-valuetext',fmt(vv));};
 input.addEventListener('input',()=>{stop();let x=input.valueAsNumber;set(x);sizes[key]=x;update(x);});
 set(v);o=controls[key]={el,set};
}
function noControl(){if(K.firstChild)K.replaceChildren();}
function eq(x,kind=''){
 const e=document.createElement('div');e.className='eq '+kind;e.setAttribute('aria-label',x);
 if(window.katex)window.katex.render(x,e,{throwOnError:true,displayMode:true});
 else e.textContent=x;
 H.replaceChildren(e);
}
function noEq(){if(H.firstChild)H.replaceChildren();}
function clearCanvas(){ctx.clearRect(0,0,1280,720);}
function lift(v){return v*v*(3-2*v);}
const mix=(a,b,u)=>a+(b-a)*u;
const view=[
 [930,355,.32,0,0], [682,376,.48,71,.76], [620,361,.57,71,1], [615,357,.57,71,1], [615,357,.57,71,1]
];
function pose(p,k){
 const a=view[Math.min(4,Math.max(0,k))];
 const x=p[0]-1024,y=p[1]-1024,q=D.pos[71];
 return [a[0]+a[2]*(x-a[4]*(q[0]-1024)),a[1]+a[2]*(y-a[4]*(q[1]-1024))];
}
function globe(p) {
 const a=Math.trunc(p), b=Math.min(4,a+1), t=lift(p-a), v=a===b?0:t;
 const x=[], y=[];
 for(let j=0;j<D.pos.length;j++){const l=pose(D.pos[j],a),r=pose(D.pos[j],b);x.push(mix(l[0],r[0],v));y.push(mix(l[1],r[1],v));}
 clearCanvas();
 const f=Math.max(0,Math.min(1,p-2));
 const grad=ctx.createRadialGradient(815,384,15,815,384,575);grad.addColorStop(0,'rgba(54,137,141,.18)');grad.addColorStop(1,'rgba(29,64,81,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,1280,720);
 // One path of actual edges in a fixed deterministic sample. Color/weight indicate degree-independent depth by layout.
 ctx.beginPath();
 for(const [u,v] of D.edges){if((x[u]<-10&&x[v]<-10)||(x[u]>1290&&x[v]>1290)||(y[u]<-10&&y[v]<-10)||(y[u]>730&&y[v]>730))continue;
   ctx.moveTo(x[u],y[u]);ctx.lineTo(x[v],y[v]);}
 ctx.strokeStyle='rgba(119,190,185,'+mix(.155,.064,f)+')';ctx.lineWidth=.58;ctx.stroke();
 ctx.fillStyle='rgba(178,224,218,'+mix(.48,.25,f)+')';
 ctx.beginPath();for(let k=0;k<x.length;k++){if(x[k]<0||x[k]>1280||y[k]<0||y[k]>720)continue;
  const r=.85+(k%11===2?.7:0);ctx.moveTo(x[k]+r,y[k]);ctx.arc(x[k],y[k],r,0,6.2832);}
 ctx.fill();
 if(p>2){
  ctx.globalAlpha=f;
  ctx.fillStyle=col.teal;for(const id of W.allowed){if(Math.abs(x[id]-640)>650||Math.abs(y[id]-360)>365)continue;ctx.beginPath();ctx.arc(x[id],y[id],3,0,6.2832);ctx.fill();}
  ctx.globalAlpha=1;
 }
 const sx=x[71],sy=y[71];
 // The same three authentic incident edges move with the seed across the opening.
 const trackEdges=[4031,3988,7895];
 ctx.beginPath();for(const id of trackEdges){ctx.moveTo(sx,sy);ctx.lineTo(x[id],y[id]);}
 ctx.lineWidth=1.45;ctx.strokeStyle='rgba(169,232,223,.72)';ctx.stroke();
 ctx.fillStyle='rgba(195,244,234,.9)';for(const id of trackEdges){
   ctx.beginPath();ctx.arc(x[id],y[id],2.5,0,6.2832);ctx.fill();
 }
 // This seed dot is a real row and the identifiable starting feature.
 ctx.fillStyle='#bbfaee';ctx.shadowColor='#b0faee';ctx.shadowBlur=mix(14,6,Math.min(1,p/2));
 ctx.beginPath();ctx.arc(sx,sy,mix(4.4,8.5,Math.min(1,p/2)),0,6.2832);ctx.fill();
 ctx.shadowBlur=0;
 if(p>=1.25){const u=Math.min(1,(p-1.25)*2);ctx.strokeStyle='rgba(173,246,233,'+u*.76+')';ctx.lineWidth=1.8;
  ctx.beginPath();ctx.arc(sx,sy,18,0,6.2832);ctx.stroke();}
 return [sx,sy];
}
function titleView(p){
 const [x,y]=globe(p);
 if(p<1){
  const op=1-lift(Math.min(1,p/.48));
  return '<g opacity="'+op+'">'+text(82,211,'Filtered',70,col.ink,'start',600)+text(82,308,'Nearest Neighbors',70,col.ink,'start',600)+text(82,391,'on Proximity Graphs',53,col.ink,'start',600)+'</g>';
 }
 if(p<1.68)return '';
 return rule(x+20,y,x+67,y,col.teal,1.8)+text(x+76,y+8,'71',30,col.ink)
   +(p>=1.97?text(83,88,'8,192 vectors',39,col.ink,'start',600)+text(83,126,'PCA layout',25,col.muted):'')
   +(p>=2.97?text(83,203,'Tag 35',37,col.teal,'start',600)+text(83,243,'223 eligible',29,col.teal):'');
}
function node(x,y,l,style='good',r=29){
 const pal={good:[col.teal,'#233b40'],bad:[col.red,'#3b252b'],neutral:[col.muted,'#1c2930'],goal:[col.yellow,'#383628']};
 const [line,fill]=pal[style];
 return (style==='bad'?diamond(x,y,r+1,fill,line,2):circ(x,y,r,fill,line,2.2))+val(x,y+8,l,line,22,'middle');
}
function spokes(reveal){
 let out=label(reveal?'The seed has no eligible neighbor.':'Can a strict search leave node 71?');
 const xy=[640,347],deg=W.seedInbound.length;
 const pp=W.seedInbound.map((id,i)=>[xy[0]+437*Math.cos((i/deg*2-1)*Math.PI),xy[1]+190*Math.sin((i/deg*2-1)*Math.PI)]);
 pp.forEach(([x,y],j)=>out+=rule(xy[0],xy[1],x,y,reveal?'#754d53':col.line,2));
 pp.forEach(([x,y],j)=>out+=node(x,y,W.seedInbound[j],'bad',22));
 out+=node(xy[0],xy[1],W.seed,'good',37)+node(104,607,'','good',11)+text(127,615,'Eligible',23,col.teal)+node(316,607,'','bad',11)+text(339,615,'Not eligible',23,col.red);
 if(reveal)out+=val(1190,616,'1 reachable vertex',col.yellow,26,'end');
 return out;
}
function rowTable(host,columns,rows,opts={}){
 const [x,y,w,dy]=host;let s='';
 const cw=opts.widths||columns.map(()=>w/columns.length);const xj=cw.map((_,j)=>x+cw.slice(0,j).reduce((a,b)=>a+b,0));
 columns.forEach((c,j)=>s+=text(xj[j],y,c,opts.heading||23,col.muted,'start',600));
 s+=rule(x,y+16,x+w,y+16,col.line,1.8);
 rows.forEach((row,k)=>{
  const yy=y+(k+1)*dy;
  if(row.highlight)s+=rect(x-13,yy-27,w+20,42,'#213337','none',4);
  row.v.forEach((v,j)=>s+=text(xj[j],yy,v,opts.body||27,row.colors?.[j]||col.ink,'start',j===0?600:400,'value'));
  if(k!==rows.length-1)s+=rule(x,yy+16,x+w,yy+16,'#2c3e48',1);
 });return s;
}
function exactList(withTie){
 const x=200,w=880;
 let o=label(withTie?'Exact filtered target':'Rank by distance after filtering');
 o+=rowTable([x,169,w,69],['Rank','YFCC row','Squared distance'],W.gt.map((j,k)=>({
   v:[k+1,j,num(W.gtD[k])],highlight:withTie&&(k===1||k===2),colors:withTie&&(k===1||k===2)?[col.ink,col.yellow,col.yellow]:[]
 })),{widths:[205,265,410],body:29});
 if(withTie)o+=text(640,602,'Equal distance: smaller original row ID first.',26,col.yellow,'middle',600);
 return o;
}
function topology(kind,step,m=1){
 const xx=[128,298,468,638,808,978,1148],yy=335;
 const enabled=[0,2,4,6];let o='';
 if(kind==='hold')o=label('Which edges survive a strict filter?');
 if(kind==='strict')o=label('A route may exist where you cannot walk.');
 if(kind==='full')o=label('Full transit scores a rejected vertex.');
 if(kind==='contract')o=label('Two-hop traverses without scoring the bridge.');
 if(kind==='rail')o=label('Bridge hops toward a ranked result');
 if(kind==='charge')o=label('Skip a score, not the list.');
 const masked=kind==='hold'||kind==='strict';
 for(let j=0;j<6;j++){
   const on=kind==='hold'||kind==='full'&&j<step||kind!=='strict'&&kind!=='full'&&j<step;
   o+=rule(xx[j]+31,yy,xx[j+1]-31,yy,masked?(kind==='hold'?col.line:'#38474d'):(on?col.teal:col.line),on?4:2,(kind==='strict')?'stroke-dasharray="5 7"':'');
 }
 if((kind==='contract'||kind==='rail'||kind==='charge')&&step>=2)for(let j=0;j+2<=step;j+=2){
   o+='<path d="M'+(xx[j]+25)+' '+(yy-29)+' Q'+xx[j+1]+' '+(174+(1-m)*60)+' '+(xx[j+2]-25)+' '+(yy-29)+'" stroke="'+col.yellow+'" fill="none" stroke-width="3" pathLength="1" stroke-dasharray="1" stroke-dashoffset="'+(1-m)+'"/>';
 }
 for(let j=0;j<7;j++){
  const active=kind==='hold'||j<=step||kind==='strict';
  o+='<g opacity="'+(active?1:.38)+'">'+node(xx[j],yy,witnessIDs[j],j%2?'bad':'good')+'</g>';
 }
 const tags=[['Eligible',col.teal],['Not eligible',col.red]];
 tags.forEach(([str,c],j)=>{o+=j?diamond(345,416,10,'none',c,2):circ(123,416,10,'none',c,2);o+=text(j?366:144,424,str,23,c);});
 if(kind==='full'){
   o+=val(640,224,'d²(query, 7895) = '+num(W.d[1]),col.pink,30,'middle');
   o+=val(640,507,'A transit score is not permission to return the row.',col.ink,27,'middle');
 }
 if(kind==='contract'){
   o+=val(640,223,'Do not score 7895; inspect its neighbors.',col.yellow,30,'middle');
   o+=val(640,506,'6035 qualifies to be scored; it is not in the exact five.',col.teal,26,'middle');
 }
 if(kind==='rail'&&step>=6)o+=val(1162,422,'4314: exact rank 2',col.yellow,25,'end');
 if(kind==='strict')o+=val(640,455,'Route shown in the unrestricted graph',col.muted,25,'middle');
 return o;
}
function witnessLedger(phase){
 const rows=W.traces.map((a,j)=>({v:phase===0?[name[j],a.hits+' / 5']: [name[j],num(a.score),num(a.edges),a.hits+' / 5'],
 colors:[ram[j],col.ink,col.ink,(j===2?col.yellow:col.ink)]}));
 return label(phase?'One query, two different charges':'Which methods found an exact neighbor?')+sub('Q1038: distance score cap 64')
 +rowTable(phase?[135,232,1012,95]:[309,232,660,95],phase?['Policy','Distance scores','Adjacency reads','Exact hits']:['Policy','Exact hits'],rows,
 {widths:phase?[235,253,272,252]:[375,285],body:34});
}
function countPanel(){
 return label('Hold the index fixed.')+rowTable([194,218,881,84],['Fixed graph','Query stream'],[
  {v:['8,192 base descriptors','Indices 1024–2047']},
  {v:['86,486 undirected edges','552 retained queries']},
  {v:['Union of directed 14-nearest edges','472 with fewer than five eligible rows']}
 ],{widths:[493,388],body:29})+text(640,573,'Each policy starts at the same lowest eligible row ID.',27,col.teal,'middle',600);
}
function boundsPanel(){
 return label('Reachability is not a success guarantee.')+text(280,239,'358',73,col.teal,'middle',600)+text(280,290,'isolated seeds',28,col.ink,'middle')
 +text(953,239,'525',73,col.teal,'middle',600)+text(953,290,'components missing exact targets',28,col.ink,'middle')+
 rule(655,180,655,364)+text(640,477,'552 held queries with at least five eligible rows',30,col.muted,'middle');
}
function bars(tt,values,opt={}){
 const x0=328,xs=684,y0=230,dy=105,scale=opt.max||1;
 let o=label(tt)+(opt.subtitle?sub(opt.subtitle):'');
 const [aa,bb]=opt.range||[0,scale];
 const ticks=opt.ticks??[0,.25,.5,.75,1].map(t=>aa+t*(bb-aa));
 const xf=v=>x0+xs*v/scale;
 const fmt=opt.format||percent;
 for(const v of ticks){o+=rule(xf(v),190,xf(v),481,'#34505a',1.5);o+=text(xf(v),511,fmt(v),20,col.muted,'middle');}
 values.forEach((v,j)=>{
   const y=y0+j*dy,oW=xs*v/scale;
   o+=text(x0-40,y+9,name[j],29,ram[j],'end',600)+rect(x0,y-11,Math.max(oW,1),22,ram[j],'none',4)
      +val(x0+oW+15,y+9,fmt(v),j===opt.win?col.yellow:col.ink,27);
 });
 return o;
}
function scorePanel(B){
 const r=D.held[B];return bars('Held Recall@5',modes.map(m=>r[m].recall),{max:.60,ticks:[0,.15,.30,.45,.60],subtitle:'552 held queries',format:percent,win:B===64?2:undefined});
}
function distancePanel(){
 const r=D.held[64];return bars('Mean query-distance scores',modes.map(m=>r[m].checked),{max:70,ticks:[0,16,32,48,64],subtitle:'Distance score cap 64',format:num});
}
function edgePanel(){
 const r=D.held[64];return bars('Mean adjacency entries read',modes.map(m=>r[m].edges),{max:5900,ticks:[0,1000,2000,3000,4000,5000],subtitle:'Same runs, no adjacency cap',format:num});
}
function ePanel(j,reveal,opt={}){
 const e=Ecaps[j],labelE=e.length>6?'No adjacency cap':num(e)+' adjacency reads max';
 const vals=modes.map(m=>D.dual[m][e].recall);
 if(!reveal)return label('Which policy wins under both caps?')+val(640,231,'64 distance scores max',col.teal,44,'middle')+val(640,338,labelE,col.yellow,44,'middle');
 const max=.60;
 return bars('Held Recall@5',vals,{max,ticks:[0,.15,.30,.45,.60],subtitle:opt.subtitle?labelE+'; 64 distance scores max': '64 distance scores max',format:percent,win:vals.indexOf(Math.max(...vals))});
}
function transfer(step,policy=0){
 if(step===0){
  return label('Can a connected component still miss?')+text(245,237,'Q1315',44,col.ink,'start',600)+text(245,286,'Tag 8',31,col.teal)+text(245,333,'1,219 eligible rows',26,col.muted)
   +val(930,241,'1,070',col.teal,64,'middle')+text(930,286,'in the seed component',26,col.muted,'middle')+val(930,369,'Contains all five exact targets',col.yellow,33,'middle')
   +text(640,539,'64 distance scores max; no adjacency cap',25,col.muted,'middle');
 }
 if(step===1){
   const rows=V.traces.map((a,j)=>({v:[name[j],a.hits+' / 5',num(a.edges)],colors:[ram[j],j===2?col.red:col.ink,col.ink]}));
   return label('Connected, yet still missed.')+sub('Q1315; 64 distance scores max')+rowTable([176,227,925,96],['Policy','Exact hits','Adjacency reads'],rows,{widths:[290,300,335],body:34});
 }
 const a=V.traces[policy];
 return label('The returned five are not the exact five.')+sub('Q1315; 64 distance scores max')
  +rowTable([285,179,720,53],['Rank','Returned row','Exact target?'],a.top.map((id,j)=>({v:[j+1,id,V.gt.includes(id)?'Yes':'No'],colors:[col.ink,col.ink,V.gt.includes(id)?col.teal:col.muted]})),{widths:[190,225,305],body:29})
  +val(640,483,a.hits+' / 5 exact hits',ram[policy],29,'middle');
}
function caseCGIF(orig){
 if(!orig){
  return label('CGIF changes the local search.')+rect(145,223,353,160,'#22383d',col.teal,9)
   +rect(780,223,353,160,'#38313e',col.pink,9)+rule(511,303,768,303,col.yellow,3,'marker-end="url(#arr)"')
   +text(321,297,'HNSW navigation',31,col.teal,'middle',600)+text(321,344,'unchanged',26,col.ink,'middle')
   +text(957,292,'Filter-aware neighbors',31,col.pink,'middle',600)+text(957,342,'two hops, then inverted files',25,col.ink,'middle')
   +text(640,517,'Our graph replay is not this index.',29,col.muted,'middle');
 }
 return label('A specialized index can win.')+text(640,237,'YFCC single-tag evaluation',33,col.muted,'middle')
   +val(640,343,'≈3× query throughput',col.yellow,55,'middle')+text(640,409,'TFANNS vs. CGIF at 0.90 recall',34,col.ink,'middle')
   +text(640,515,'Luo, Zuo and Deng, PVLDB 2026, §5.3.4',23,col.muted,'middle');
}
function compareEligible(done){
 const rows=[{id:W.route[3],d:W.d[3],ok:allowed.has(W.route[3])},{id:W.route[4],d:W.d[4],ok:allowed.has(W.route[4])}];
 const x=d=>178+910*(d-92000)/10000, y=395;
 let s=label(done?'A nearer row can be disqualified.':'Which row can be returned?')+
     sub('Both distances are to the same query Q1038.')+rule(178,y,1088,y,col.muted,3);
 for(const v of [92000,96000,100000])s+=rule(x(v),y-6,x(v),y+7,col.muted,2)+text(x(v),y+45,num(v),23,col.muted,'middle');
 rows.forEach((v,j)=>{
   const a=x(v.d),hy=j===0?242:309,c=done?(v.ok?col.teal:col.red):col.muted;
   s+=node(a,hy,v.id,done?(v.ok?'good':'bad'):'neutral',33)+rule(a,hy+37,a,y,c,2,'stroke-dasharray="4 5"')+circ(a,y,7,c);
   s+=text(a+(j===0?-70:67),hy+8,v.ok?'Tag 35':'No tag 35',23,c,j===0?'end':'start',600);
 });
 return s+text(1091,482,'Squared query distance',27,col.muted,'end')+
   (done?val(640,593,'Only score eligible rows for the answer list.',col.teal,31,'middle'):'');
}
function bridgeCost(){
 const positions=W.second, selects=new Set(W.shortCandidates), cols=43,w=22,gap=4,y0=220;
 let s=label('Skip the score. Still read 251 entries.')+sub('Rejected vertex 7895 remains a bridge.');
 let hit=0;
 for(const [j,id] of positions.entries()){
  const eligible=selects.has(id);
  if(eligible)hit++;
  const x=82+(j%cols)*(w+gap),y=y0+Math.trunc(j/cols)*43;
  s+=rect(x,y,w,30,eligible?col.teal:'#2c414b','none',4);
  if(eligible)s+=diamond(x+11,y+15,6,col.dark,col.dark);
 }
 return s+val(1133,535,hit+' eligible bridge candidates',col.teal,33,'end')+
    text(82,534,'One square per adjacency entry.',27,col.muted)+
    text(82,593,'Shown by row ID, not the order the algorithm visits them.',24,col.muted);
}
function frontier(){
 const caps=Ecaps.slice(0,5),x=j=>218+205*j, Y=v=>508-730*v;
 let s=label('The winner changes with the read budget.')+
   sub('552 held queries; at most 64 distance scores per query');
 for(const v of [0,.10,.20,.30,.40])s+=rule(166,Y(v),1116,Y(v),col.line,1)+text(154,Y(v)+8,Math.round(v*100)+'%',22,col.muted,'end');
 for(const [j,e] of caps.entries())s+=text(x(j),553,num(e),24,col.muted,'middle');
 for(const [j,m] of modes.entries()){
  const vals=caps.map(e=>D.dual[m][e].recall);
  vals.forEach((v,k)=>{
   s+=circ(x(k),Y(v),7,ram[j],col.dark,2);
   if(k>0)s+=rule(x(k-1),Y(vals[k-1]),x(k),Y(v),ram[j],2.5,'stroke-dasharray="6 4"');
  });
  s+=rule(197+319*j,176,233+319*j,176,ram[j],4)+text(245+319*j,183,name[j],25,ram[j]);
 }
 return s+text(640,606,'Adjacency-read limit per query',25,col.muted,'middle')+
     text(124,193,'Recall@5',24,col.muted);
}
function prewire(){
 const x=[184,500,816,1094],y=345;
 let s=label('Can we add a useful route while building the index?')+sub('Filter-aware indexing changes the graph before queries arrive.');
 const ids=[W.route[0],W.route[1],W.route[2],W.route[3]];
 for(const [j,id] of ids.entries()){
   if(j)s+=rule(x[j-1]+32,y,x[j]-32,y,col.line,3);
   s+=node(x[j],y,id,allowed.has(id)?'good':'bad',34);
 }
 return s+'<path d="M218 319 Q504 123 782 319" stroke="'+col.yellow+'" stroke-width="4" fill="none" stroke-dasharray="8 6"/>'+
   text(502,278,'One possible tag-aware bridge',25,col.yellow,'middle')+
   text(640,521,'Consider memory and update cost before comparing lookup time.',26,col.muted,'middle');
}
function render(p){
 const a=Math.trunc(p),dest=order[Math.round(p)];
 const tick=a<=3?p:dest;
 if(a>3){const k=order[a],n=order[Math.min(a+1,order.length-1)];p=k+(n-k)*(p-a);}
 let o='';
 if(tick<=3.96){
  noEq();noControl();R.hidden=true;G.innerHTML=titleView(Math.min(4,tick));
  return;
 }
 clearCanvas();noEq();R.hidden=true;
 if(![12,20,26,29].includes(dest))noControl();
 const defs='<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="'+col.yellow+'"/></marker></defs>';
 switch(dest){
 case 4:o=spokes(false);break;
 case 34:o=compareEligible(false);break;
 case 35:o=compareEligible(true);break;
 case 36:o=bridgeCost();break;
 case 37:o=frontier();break;
 case 38:o=prewire();break;
 case 5:o=label('First qualify, then rank.')+text(640,255,'Return five rows that match tag 35.',36,col.teal,'middle')+text(640,395,'Measure closeness in all 192 coordinates.',33,col.ink,'middle');eq('d^2(q,x)=\\sum_{j=1}^{192}(q_j-x_j)^2','big');break;
 case 6:o=exactList(true);break;
 case 7:o=topology('hold',6);break;
 case 8:o=topology('strict',0);eq('\\mathrm{Recall@5}\\leq\\frac{|C_q(s)\\cap T_q|}{5}=0','slim');break;
 case 9:o=topology('full',1);break;
 case 10:o=topology('contract',2,Math.min(1,Math.max(0,p-9)));break;
 case 11:o=label('What does it cost to skip one score?')
  +rowTable([156,226,986,107],['Selected local operation','List length','Distance at 7895?'],[
   {v:['Open seed 71’s adjacency',W.r0+' entries','Not yet']},
   {v:['Open rejected 7895’s adjacency',W.r1+' entries','No'],colors:[col.teal,col.yellow,col.pink]}
  ],{widths:[485,228,273],body:28})+text(640,515,'Counts shown for these two lists, not the full search.',26,col.muted,'middle');break;
 case 12:o=topology('rail',2*sizes.sweep);
   updateControls('sweep',0,3,sizes.sweep,'Completed bridges',v=>''+v,()=>render(order.indexOf(12)));break;
 case 13:o=witnessLedger(0);break;
 case 14:o=countPanel();break;
 case 15:o=boundsPanel();break;
 case 16:o=scorePanel(64);break;
 case 17:o=distancePanel();break;
 case 18:o=edgePanel();break;
 case 19:o=label('Same distance cap. Different work.')
       +rowTable([105,208,1076,90],['Policy','Recall@5','Distance scores','Adjacency reads'],
        modes.map((m,j)=>{const v=D.held[64][m];return {v:[name[j],percent(v.recall),num(v.checked),num(v.edges)],colors:[ram[j],j===2?col.yellow:col.ink,col.ink,j===2?col.red:col.ink]};}),{widths:[278,208,260,330],body:33})
       +sub('Means over the same 552 held queries',554);break;
 case 20:o=scorePanel(Dcaps[sizes.distance]);updateControls('distance',0,3,sizes.distance,'Distance score cap',v=>''+Dcaps[v],()=>render(order.indexOf(20)));break;
 case 21:o=label('Add a ceiling on adjacency reads.')+val(236,289,'Distance scores ≤ 64',col.teal,42)
      +val(236,400,'Adjacency reads ≤ E',col.pink,42)+text(236,489,'Unfinished lists stop at the cap.',27,col.muted);break;
 case 22:o=ePanel(0,false);break;
 case 23:o=ePanel(0,true,{subtitle:true});break;
 case 24:o=ePanel(2,false);break;
 case 25:o=ePanel(2,true,{subtitle:true});break;
 case 26:o=ePanel(sizes.edges,true,{slider:true});updateControls('edges',0,5,sizes.edges,'Adjacency read cap',v=>v===5?'None':num(+Ecaps[v]),()=>render(order.indexOf(26)));break;
 case 27:o=transfer(0);break;
 case 28:o=transfer(1);break;
 case 29:o=transfer(2,sizes.policy);updateControls('policy',0,2,sizes.policy,'Traversal policy',v=>name[v],()=>render(order.indexOf(29)));break;
 case 30:o=caseCGIF(false);break;
 case 31:o=caseCGIF(true);break;
 case 32:o=label('Eligibility limits answers, not routes.')
      +val(154,263,'Check reachability.',col.teal,40)+val(154,364,'Count both kinds of work.',col.pink,40)
      +val(154,465,'Verify on a held workload.',col.yellow,40);break;
 case 33:R.hidden=false;o='';break;
 default:o=spokes(false);
 }
 G.innerHTML=defs+o;
}
const cite=document.createElement('div');
R.innerHTML='<h2>References and credits</h2><div id="sources"></div><p>Graph and traces re-rendered from the official YFCC benchmark subset. No original photos used. Edges are exact in 192 dimensions; PCA only positions vertices on screen. Algorithms and replays are independent teaching code.</p>';
TalkSources.render(R.querySelector('#sources'),TalkSources.collect(slides),{columns:2});
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;if(timer)clearTimeout(timer);timer=0;motion=null;}
function stopFrame(){if(frame)cancelAnimationFrame(frame);frame=0;}
function pump(t){
 if(!motion||pause)return;
 const f=Math.max(0,Math.min(1,(t-motion.t)/motion.d));
 state=mix(motion.from,motion.to,lift(f));
 render(state);
 if(f<1)frame=requestAnimationFrame(pump);
 else{state=target;motion=null;frame=0;render(state);}
}
function fire(){
 document.querySelector('#position').textContent=labels[i]+'. '+(i+1)+' of '+labels.length;
 document.dispatchEvent(new CustomEvent('advance',{detail:{index:i,count:labels.length,title:labels[i],sources:slides[i].sources}}));
}
function go(index,immediate=false){
 index=Math.max(0,Math.min(slides.length-1,Math.trunc(index)));
 const prev=state;
 stop();target=index;i=index;nav.update(i);fire();pause=false;
 // Preserve one physical canvas and starting coordinates when interrupted. The teaching cut comes after the tracked move.
 const cover=(prev<=3&&index<=3&&index!==prev);
 const a0=order.indexOf(9),a1=order.indexOf(10);
 const branch=prev>=a0&&prev<=a1&&index>=a0&&index<=a1&&prev!==index;
 if(!immediate&&!reduce.matches&&(cover||branch)){
   motion={from:prev,to:index,t:performance.now(),d:cover?(index===1&&prev===0?1600:950):700};
   frame=requestAnimationFrame(pump);
 } else{state=index;render(state);}
}
function toggle(){
 if(!motion)return;
 if(!pause){pause=true;stopFrame();}
 else{
  pause=false;motion={from:state,to:target,t:performance.now(),d:Math.max(260,850*Math.abs(target-state))};
  frame=requestAnimationFrame(pump);
 }
}
function replay(){
 if(i<=3){const end=i===0?1:i;state=Math.max(0,end-1);render(state);go(end);}
 else{const end=i;go(Math.max(0,end-1),true);go(end);}
}
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
 const active=document.activeElement;
 if(active&&/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(active.tagName)&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End',' '].includes(e.key))return;
 const fn=({'ArrowRight':()=>go(i===order.length-1?0:i+1),'ArrowLeft':()=>go(i-1),'PageDown':()=>go(i+1),'PageUp':()=>go(i-1),
  'Home':()=>go(0,true),'End':()=>go(order.length-1,true),' ':toggle,'r':replay,'R':replay})[e.key];
 if(fn){e.preventDefault();fn();}
});
document.addEventListener('touchstart',e=>{if(e.target.closest('#widgets')||e.target.closest('nav'))return;const t=e.changedTouches[0];flag=[t.clientX,t.clientY];},{passive:true});
document.addEventListener('touchend',e=>{if(!Array.isArray(flag))return;const t=e.changedTouches[0],dx=t.clientX-flag[0],dy=t.clientY-flag[1];flag=false;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))go(i+(dx<0?1:-1));},{passive:true});
window.ANNTalk={at:()=>i,position:()=>state,paused:()=>pause,go,labels,sources:()=>slides[i].sources};
go(0,true);
