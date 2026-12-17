(() => {
'use strict';
const el=id=>document.getElementById(id), canvas=el('plot'), ctx=canvas.getContext('2d',{alpha:false}), stage=el('stage'), title=el('title'), eq=el('equation'), bibliography=el('bibliography'), desc=el('accessible'), ballot=el('ballot'), lab=el('lab'), sweep=el('sweep');
const cat=['NOAA NCEI, Integrated Global Radiosonde Archive v2.2\nStandard and variable pressure levels and elapsed time','https://www.ncei.noaa.gov/products/weather-balloon/integrated-global-radiosonde-archive'];
const doi=['Durre et al., Integrated Global Radiosonde Archive v2\nOakland USM00072493, Jan–Nov 2026, 00 and 12 UTC','https://doi.org/10.7289/V5X63K0Q'];
const src=['NCEI, Oakland archive file, accessed 17 December 2026\n1000–850 hPa, pressure levels in nominal reports','https://www.ncei.noaa.gov/pub/data/igra/data/data-y2d/USM00072493-data-beg2026.txt.zip'];
const format=['IGRA 2.2 data format, columns 1–28\nPressure, elapsed time, geopotential height, temperature, flags','https://www.ncei.noaa.gov/pub/data/igra/data/igra2-data-format.txt'];
const supp=['NOAA, IGRA supplement, §§3.1.4, 3.2, 4.3.4.8\nPressure levels, nominal time and the warmest level','https://www.ncei.noaa.gov/pub/data/igra/igra2-product-description-supplement.pdf'];
const drift=['Geoscientific Model Development 17, 3783 (2024)\nBalloon trajectory and horizontal drift','https://doi.org/10.5194/gmd-17-3783-2024'];
const seidel=['Seidel, Ao & Li, JGR (2010), §3.4, Figs. 9–10\nA separate study of vertical resolution and inferred heights','https://www.arl.noaa.gov/wp_arl/wp-content/uploads/documents/JournalPDFs/SeidelEtAl.JGR2010.2009JD013680.pdf#page=10'];
const paper=['Durre et al., J. Atmos. Oceanic Technol. (2018)\nArchive design, merging and quality control','https://doi.org/10.1175/JTECH-D-17-0223.1'];
const cite=['NOAA NCEI, IGRA use and citation\nU.S. National Weather Service reports; no accuracy warranty','https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ncdc%3AC00975'];
const convention=['Ferreira, Earth and Space Science (2026), §6.3\nReported levels versus high-resolution records','https://doi.org/10.1029/2026EA005075'];
const ams=['Durre and Yin, AMS Annual Meeting (2011), 6B.2\nChoosing sounding parameters under varying resolution','https://ams.confex.com/ams/91Annual/webprogram/Paper179437.html'];
const tech=['Local source and reproducibility notes\nExact masks, checksums, detector rules and acknowledgments','reproduce.html'];
const family={M:'6 May 2026, 12 UTC',J:'14 Jan 2026, 00 UTC',U:'22 Jul 2026, 12 UTC'};
const choices={M:RECORDS.reports.M,J:RECORDS.reports.J,U:RECORDS.reports.U};
const optional=key=>choices[key].filter(p=>!p[2]).map(p=>p[0]);
const pairset=k=>optional(k).flatMap((a,i)=>optional(k).slice(i+1).map(b=>[a,b]));
const tally=(set)=>RECORDS.scores.filter(([key])=>(key<'202607')===(set==='early')).reduce((c,[_,sp,fp,sr,fr])=>{
   if(sp<30&&fp>=30)c[0]++;if(sp>=30&&fp<30)c[1]++;
   if(sr<30&&fr>=30)c[2]++;if(sr>=30&&fr<30)c[3]++;
   return c
},[0,0,0,0]);
const countsByPeriod={early:tally('early'),late:tally('late')};
const shots={M:pairset('M'),J:pairset('J'),U:pairset('U')};
const journey=[[],[585],[585,902],[585,902,1002],[585,902,1002,1059]];
const lm={10:{key:'M',series:optional('M').map(z=>[z]),at:0,label:'Restore one reading'},16:{key:'M',series:shots.M,at:shots.M.findIndex(a=>a[0]===739&&a[1]===964),label:'Select two restored heights'},29:{key:'J',series:shots.J,at:shots.J.findIndex(a=>a[0]===384&&a[1]===742),label:'Select two restored heights'},33:{key:'J',series:optional('J').filter(z=>![384,742].includes(z)).map(z=>[384,742,z].sort((a,b)=>a-b)),at:0,label:'Restore one more height'},41:{key:'U',series:optional('U').map(z=>[z]),at:2,label:'Restore one reading'},47:{key:'U',series:journey,at:3,label:'Revisit the four additions in order'}};
const poll={
8:['Can one extra reading give a 3.0 °C run?','Yes','No'],
11:['How many pairs reach 3.0 °C?','One','Two','3+'],
20:['Can one addition break every 3.0 °C run?','Yes','No'],
25:['Add 288 m. Does a 3.0 °C run survive?','Yes','No'],
30:['Can one more reading restore a 3.0 °C run?','Yes','No'],
37:['Which loss is impossible?','Pair','Run','Both'],
40:['How many single additions reach 3.0 °C?','One','Two','3+'],
43:['Add 1002 m. Which tests still pass?','Both','Pair','Neither'],
45:['Which height restores a 3.0 °C run?','1059 m','1478 m']
};
const include={
4:[],5:[],6:[739],7:[964],8:[],9:[739],11:[],12:[739,964],13:[758,964],14:[964],17:optional('M'),
18:[],19:[],20:[],21:[384],22:[846],24:[248],25:[248],26:[248,288],27:[248,288],30:[248,288],31:[248,288,314],32:[248,288,846],34:optional('J'),
39:[],40:[],42:[585,902],43:[585,902],44:journey[3],45:journey[3],46:journey[4],48:optional('U'),49:optional('U')};
const hide=new Set([3,4,5,6,7,18,19,21,22,24,26,27,31,32,39,42,44,46]);
const proposed={14:[739,758],25:[288],43:[1002],45:[1059,1478]};
const names={1:'Opening profiles',2:'Full sounding',3:'Three pressure levels',4:'Height order',5:'Uninterrupted gain',6:'A lower start',7:'A higher end',8:'One reading',9:'Single-point bound',10:'Single restorations',11:'Two readings',12:'First pair',13:'Alternative start',14:'Endpoint bound',15:'Pair grid',16:'Pair search',17:'Full May report',18:'January sounding',19:'Single step',20:'The one-insertion test',21:'Between the endpoints',22:'Beyond an endpoint',23:'One-edge proof',24:'A multistep run',25:'Proposed break',26:'Two shorter runs',27:'Endpoint comparison',28:'January pair grid',29:'Two insertions',30:'Recovery',31:'An earlier restart',32:'A higher finish',33:'No single repair',34:'Full January report',35:'Nested sets',36:'First six months',37:'Frozen rule',38:'Later five months',39:'July sounding',40:'One-reading rescue',41:'Three different starts',42:'A longer run',43:'The 1002 m reading',44:'A broken run',45:'One more reading',46:'A new witness',47:'Restoration history',48:'Full July report',49:'Two kinds of witness'};
const content=Array.from({length:49},(_,i)=>({name:names[i+1],sources:i===0?[cat,doi,src]:i===1?[src,format,supp,drift]:i===2?[format,seidel,convention]:i===4?[src,tech,supp,ams]:i===35?[src,paper,cite]:[src,tech]}));
const refs=TalkSources.collect(content), pages=[
 ['The field shows 333 qualifying Oakland profiles. The selected trace is 6 May, 12 UTC. Its segments guide the eye.'],
 ['Height is geopotential metres above sea level. Temperature is reported in tenths of a degree.'],
 ['The 3.0 °C rule and restoration tests are original analyses, not published weather criteria.'],
 ['Graphics and subset tests are drawn locally. Fira Sans and KaTeX licenses are bundled.']
];
const TOTAL=content.length+pages.length, state={n:1,answer:null,slot:0,auto:false};
const base='#111111', paperInk='#f2f0e9', gray='#bdbbb5', grid='#414441', teal='#86d8ca', gold='#ffd54a', rose='#f0b8d4', red='#ff8979';
let W=0,H=0,B=0,V=0,dpr=1,portrait=false,ui=0,prev=1,openMix=0,openStart=0,morph=0,fromMorph=0,timer=0,paused=false,started=0,duration=0,spent=0;
const activeKey=n=>n<=17?'M':n<=38?'J':'U', clip=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v)), blend=(u,v,t)=>u+(v-u)*t;
const ease=t=>{t=clip(t);return t*t*(3-2*t)};
const tm=x=>(x/10).toFixed(1), fmt=x=>tm(x)+' °C', rising=x=>x>=30, varset=()=>lm[state.n]?.series[state.slot]||include[state.n]||[];
const fira=(size,w=400)=>w+' '+size+'px "Fira Sans", sans-serif';
function label(s,x,y,px=ui,c=paperInk,align='center',w=400,lim=W,alpha=1){
 if(!s||alpha<=0)return;
 ctx.save();ctx.font=fira(px,w);const m=ctx.measureText(s).width;
 if(m>lim)ctx.font=fira(px*lim/m,w);
 ctx.fillStyle=c;ctx.textAlign=align;ctx.textBaseline='middle';ctx.globalAlpha*=clip(alpha);
 ctx.fillText(String(s),x,y);ctx.restore()
}
function line(x,y,u,v,color=grid,lw=1,dash=[],a=1){
 if(a<=0)return;
 ctx.save();ctx.strokeStyle=color;ctx.globalAlpha*=clip(a);ctx.lineWidth=lw;ctx.lineCap='round';ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();ctx.restore()
}
function mark(x,y,r,c,box=false,solid=true,a=1,lineWidth=1.8){
 ctx.save();ctx.globalAlpha*=clip(a);ctx.fillStyle=solid?c:base;ctx.strokeStyle=c;ctx.lineWidth=lineWidth;ctx.beginPath();if(box)ctx.rect(x-r,y-r,2*r,2*r);else ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore()
}
function span(s,y,c=paperInk,px=ui*1.57,a=1){
 let z=px;ctx.font=fira(z,600);const max=W*.93;
 if(ctx.measureText(s).width>max&&portrait){
    const pieces=s.split(' ');let best=1,d=Infinity;
    for(let i=1;i<pieces.length;i++){let A=pieces.slice(0,i).join(' '),B=pieces.slice(i).join(' ');let delta=Math.abs(ctx.measureText(A).width-ctx.measureText(B).width);
    if(delta<d){best=i;d=delta}}
    label(pieces.slice(0,best).join(' '),W*.5,y-z*.54,z,c,'center',600,max,a);
    label(pieces.slice(best).join(' '),W*.5,y+z*.54,z,c,'center',600,max,a)
 }else label(s,W*.5,y,z,c,'center',600,max,a)
}
function measure(points){
 let best=0,head=0,run=[0,0,0],pair=[0,0,0],parts=[];
 for(let i=1;i<points.length;i++){
  if(points[i][1]<points[i-1][1]){parts.push([points[i-1][1]-points[head][1],head,i-1]);head=i}
  if(points[i][1]<points[best][1])best=i;
  if(points[i][1]-points[best][1]>pair[0])pair=[points[i][1]-points[best][1],best,i];
  if(points[i][1]-points[head][1]>run[0])run=[points[i][1]-points[head][1],head,i];
 }
 parts.push([points.at(-1)[1]-points[head][1],head,points.length-1]);return {run,pair,parts};
}
function rows(k,sel){return choices[k].filter(p=>p[2]||sel.includes(p[0]))}
function distance(p,q){return Math.hypot(q.x-p.x,q.y-p.y)}
function trace(points,color,progress,width=3,dash=[]){
 let lens=points.slice(1).map((p,i)=>distance(points[i],p));let left=clip(progress)*lens.reduce((a,b)=>a+b,0);
 for(let i=0;i<lens.length&&left>0;i++){
  const s=points[i],e=points[i+1],f=Math.min(1,left/(lens[i]||1));line(s.x,s.y,blend(s.x,e.x,f),blend(s.y,e.y,f),color,width,dash);left-=lens[i]
 }
}
function labeled(s,px=ui){ctx.font=fira(px,600);return ctx.measureText(s).width}
function canvasSize(){
 const rect=stage.getBoundingClientRect();W=rect.width;H=rect.height;dpr=Math.min(3,devicePixelRatio||1);
 V=Math.min(H,innerHeight-rect.y-96); B=Math.max(180,V);portrait=W/H<1.2;
 ui=portrait?Math.max(14,Math.min(W*.044,H*.028)):Math.max(13,Math.min(W/52,H/27));
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
}
function physical(p,t){
 const x0=portrait?.19*W:.56*W,x1=portrait?.82*W:.88*W,y0=portrait?.24*B:.12*B,y1=.91*B;
 const s={x:blend(x0,x1,(p[1]-58)/80),y:blend(y1,y0,(p[0]-100)/1500)};
 const e={x:blend(.18*W,.88*W,(p[1]-60)/75),y:blend(.87*B,.14*B,(p[0]-100)/1500)};
 return {x:blend(s.x,e.x,t),y:blend(s.y,e.y,t)}
}
function opener(t,arrival){
 const px=portrait?ui*.94:ui*.83,r=ui*.21;
 title.hidden=t>.38;title.style.opacity=String(1-ease(t/.38));
 if(t<.84){
  const veil=1-ease(t/.82), points=choices.M.map(p=>physical(p,t));
  const px0=portrait?W*.10:W*.52, px1=portrait?W*.89:W*.96;
  ctx.save();ctx.globalAlpha=veil;
  for(let k=5;k>=0;k--){
   const [low,high]=[160+k*230,160+(k+1)*230];
   const yl=physical([low,80],t).y,yh=physical([high,80],t).y,height=yl-yh;
   const cut=ctx.createLinearGradient(px0,0,px1,0);
   cut.addColorStop(0,'rgba(90,133,128,0)');
   cut.addColorStop(.17,k%2===0?'rgba(50,93,84,.21)':'rgba(82,104,112,.22)');
   cut.addColorStop(.93,k%2===0?'rgba(66,122,110,.33)':'rgba(70,104,117,.28)');
   cut.addColorStop(1,'rgba(75,107,104,.04)');
   ctx.fillStyle=cut;ctx.fillRect(px0,yh,px1-px0,height);
   line(px0+W*.048,yh,px1-W*.017,yh,'#405651',1.1,[],.84);
  }
  for(let k=0;k<points.length;k+=2){
   const p=points[k];line(p.x,p.y,px1-W*.025,p.y,'#3f6760',1,[],.52);
  }
  ctx.restore()
 }
 const a=ease((t-.68)/.32), thick=Math.max(1.9,ui*.126);
 if(a>0){
  const x=physical([100,60],1).x;
  for(const h of [250,500,750,1000,1250,1500]){
   const v=physical([h,60],1);line(x,v.y,.88*W,v.y,grid,1,[],a*.7);
   label(String(h),x-ui*.68,v.y,px,gray,'right',400,.13*W,a)
  }
  for(let m=7;m<=13;m+=(portrait?2:1)){
   const p=physical([100,m*10],1);label(String(m),p.x,.917*B,px,gray,'center',400,W*.08,a)
  }
  label('°C',.931*W,.917*B,px,paperInk,'center',600,.1*W,a);
  label('m ASL',x-ui*.64,.12*B,px,gray,'right',400,.14*W,a)
  label(family.M,W*.5,.057*B,ui*1.02,paperInk,'center',400,.78*W,a)
 }
 const pts=choices.M.map(p=>physical(p,t));
 trace(pts,teal,1,thick);
 choices.M.forEach((p,i)=>{
  const h=pts[i],pin=!!p[2]&&state.n===3;
  mark(h.x,h.y,pin?r*1.6:r*(t>.9?.73:.5),pin?gold:teal,pin,true,1,1);
  if(pin){
   let right=p[2]!==1000, l=right?h.x+ui*.9:h.x-ui*.9;
   const yy=p[2]===925?h.y+ui*.95:h.y;
   line(h.x,h.y,l,yy,gold,1.5,[],arrival);
   label(p[2]+' hPa',l+(right?1:-1)*ui*.23,yy,ui,gold,right?'left':'right',600,.24*W,arrival);
  }
 });
}
function at(k,i){
 const p=choices[k][i],N=choices[k].length, low={M:67,J:162,U:160}[k],high={M:128,J:205,U:207}[k];
 const u=(p[1]-low)/(high-low),a=i/(N-1);
 if(portrait)return {x:blend(.225*W,.776*W,u),y:blend(.929*B,.277*B,a)};
 const x0=ui*4.52,x1=W-ui*1.62;
 return {x:blend(x0,x1,a),y:blend(.775*B,.329*B,u)}
}
function fieldLabel(k,n){
 if(n===4)return 'Reported levels in height order';
 if(n===5)return 'No downward steps. A rise of at least 3.0 °C.';
 if(n===18||n===39)return family[k];
 return ''
}
function readouts(k,n,report,result,selected,spot,phase){
 let s='',b='',color=gold;
 if(calculation.has(n)){eq.style.opacity=String(phase);return}
 const {pair,run}=result;const temp=fmt(run[0]);let small=false;
 if(poll[n]){span(poll[n][0],.099*B,paperInk,portrait?1.43*ui:ui*1.55);return}
 if(lm[n]){
   let slot=state.slot,sel=selected.map(z=>z+' m').join(' + ');
   s=sel||'Three pins';b='Run '+temp;
   if(n===10)s='Added '+sel;
   if(n===33)s='Added '+(selected.find(z=>z!==384&&z!==742))+' m';
   if(n===47)s=(slot?'Added: '+selected.join(', ')+' m':'Three pins');
   if(n===41){s='3 of 13 reach 3.0 °C';b=sel+' gives '+temp}
   if(n===16||n===29)s=sel;
   color=rising(run[0])?gold:paperInk;
 } else if(fieldLabel(k,n)){
   if(n===5){span('No downward steps',.064*B,paperInk,1.35*ui);span('Rise ≥ 3.0 °C',.167*B,gold,1.53*ui);return}
   span(fieldLabel(k,n),.093*B,paperInk,1.36*ui,phase);return;
 } else if(n===9){s='Best single addition';b=temp}
 else if(n===14){s='739 m or 758 m';b='Both end at 964 m'}
 else if([26,27,34,44,48,49].includes(n)){
   if(n===26){s='First run  1.0 °C'; b='Second run  2.8 °C'}
   else{s='Pair  '+fmt(pair[0]);b='Run  '+temp}
   color=n===26?gold:teal
 }
 else if(n===22){s='First step';b=temp}

 else if(n===32){s='Higher finish';b=temp}
 else if(n===31){s='Lower start';b=temp}
 else if(n===46){s='New start at 1059 m';b=temp}
 if(!s)return;
 const dual=[26,27,34,44,48,49].includes(n);
 const ink=dual?(n===26?teal:rose):paperInk;
 if(portrait){
    label(s,.5*W,.064*B,ui*1.23,ink,'center',600,W*.95,phase);
    label(b,.5*W,.154*B,ui*1.43,color,'center',600,W*.95,phase);
 }else{
    label(s,W*.477,.101*B,ui*1.33,ink,'right',600,W*.447,phase);
    line(W*.5,.061*B,W*.5,.145*B,grid,2,[],phase);
    label(b,W*.523,.101*B,ui*1.49,color,'left',600,W*.44,phase);
 }
}
function lattice(k,t,turn=1){
 const n=state.n,all=choices[k],sel=varset(),report=rows(k,sel),result=measure(report),prop=proposed[n]||[],visible=(p)=>!!p[2]||sel.includes(p[0]);
 const showGhost=!hide.has(n)&&!prop.length, pollHere=!!poll[n],e=turn<1?turn:1;
 const speed=pollHere||lm[n]||n===4?1:ease(t/.73);
 const phase=pollHere||lm[n]?1:ease((t-.68)/.26);
 const nodes=all.map((p,i)=>{
    const v=at(k,i);
    if(turn===1)return v;
    const h=physical(p,1);return {x:blend(h.x,v.x,turn),y:blend(h.y,v.y,turn)}
 });
 const byZ=new Map(all.map((p,i)=>[p[0],nodes[i]])),pts=report.map(p=>byZ.get(p[0]));
 const font=portrait?Math.min(ui*1.02,.655*B/(all.length-1)*.81):Math.min(ui*.96,(W-ui*6.14)/(all.length-1)*.36);
 const axis=portrait?Math.min(ui*1.00,font*1.08):font*.92,sz=Math.max(3.05,Math.min(font*.262,ui*.27));
 const vis=ease((e-.5)*2);
 const vh=portrait?.207*B:.922*B;
 if(portrait){label('m ASL',W*.115,vh,axis,gray,'center',600,W*.19,vis);label('°C',W*.904,vh,axis,paperInk,'center',600,W*.14,vis)}
 else{label('m ASL',ui*.51,vh,axis,gray,'left',600,ui*2.52,vis);label('°C',1.73*ui,.286*B,ui,gray,'center',600,2*ui,vis)}
 for(let i=0;i<all.length;i++){
    const p=all[i],{x,y}=nodes[i],chosen=visible(p),wanted=prop.includes(p[0]),ghost=showGhost||wanted;
    const tint=p[2]?teal:chosen?paperInk:n===14&&wanted?gold:wanted?rose:gray,sp=portrait?W*.16:(W-ui*6.14)/(all.length-1)*.92;
    const heightAlpha=chosen||ghost?1:.22;
    if(portrait){
     line(.202*W,y,.805*W,y,grid,.85,chosen?[]:[2,4],(chosen?.63:.38)*vis);
     if(chosen||ghost)label(String(p[0]),.168*W,y,axis,tint,'right',p[2]?600:400,sp,vis);
    }else{
     line(x,.252*B,x,.837*B,grid,.9,chosen?[]:[2,5],(chosen?.75:.45)*vis);
     if(chosen||ghost)label(String(p[0]),x,.922*B,axis,tint,'center',p[2]?600:400,sp,vis);
     line(x,.835*B,x,.855*B,chosen?teal:grid,1.6,[],vis)
    }
 }
 const both=[27,34,44,48,49].includes(n),pr=result.pair,r=result.run;
 if(both&&pr[0]){
   const a=pts[pr[1]], b=pts[pr[2]], c=portrait?{x:.79*W,y:a.y}:{x:a.x,y:.835*B}, d=portrait?{x:.79*W,y:b.y}:{x:b.x,y:.835*B};
   trace([a,c,d,b],rose,speed,Math.max(1.7,ui*.105),[ui*.25,ui*.19])
 }
 if(n===14){
  const mid=byZ.get(812);
  [739,758].forEach((z,i)=>{const q=byZ.get(z);trace([q,mid],gold,ease((t-.18*i)/.53),ui*.15,[ui*.31,ui*.20])})
 }
 const highlighted=!pollHere&&!fieldLabel(k,n)&&n!==14;
 const baseAlpha=turn<1?ease((turn-.16)*1.2):1;
 const prevSel=include[prev]||[],old=activeKey(prev)===k&&turn===1?rows(k,prevSel):[];
 for(let i=1;i<pts.length;i++){
    let a=pts[i-1],b=pts[i],A=report[i-1],D=report[i];
    if(n===14&&i===1) continue;
    const link=old.indexOf(A)>=0&&old.indexOf(D)===old.indexOf(A)+1;
    const on=(n===14&&D[0]===964)||(highlighted&&i>r[1]&&i<=r[2]&&r[0]>0);
    const broken=(D[1]<A[1])&&[26,27,34,44,46,47,48,49].includes(n)&&i>pr[1]&&i<=pr[2];
    const lower=n===26&&i===1;
    const steady=turn<1?baseAlpha:((link||pollHere||lm[n])?1:clip(speed*(pts.length-1)-(i-1)));
    const band=Math.max(1.8,ui*.091);
    trace([a,b],broken?red:'#a5b6b7',steady,band,broken?[5,4]:[]);
    if(on||lower)trace([a,b],lower?teal:both?teal:gold,clip(speed*(pts.length-1)-(i-1)),Math.max(3,ui*.175));
 }
 for(let i=0;i<all.length;i++){
   const p=all[i],chosen=visible(p),wanted=prop.includes(p[0]),ghost=showGhost||wanted;
   const pt=nodes[i],labelw=portrait?W*.15:(W-ui*6.14)/(all.length-1)*.91;
   if(!chosen&&!ghost){
      if(turn<1)mark(pt.x,pt.y,sz*.78,teal,false,true,1-ease(turn/.42),1);
      continue;
   }
   const added=chosen&&!p[2]&&!prevSel.includes(p[0])&&turn===1;
   const tone=p[2]?teal:chosen?paperInk:wanted?rose:gray;
   const either=n===14&&[739,758].includes(p[0]);
   const sc=added&&!pollHere&&!lm[n]?ease(t/.42):1,fade=turn<1?vis:1;
   if(either)mark(pt.x,pt.y,sz*1.71,gold,false,false,1,1.6);
   if(wanted&&!either)mark(pt.x,pt.y,sz*1.82,rose,false,false,1,1.5);
   if(added&&sc<1)mark(pt.x,pt.y,sz*(1.45+sc*1.7),teal,false,false,(1-sc)*.65,1.2);
   mark(pt.x,pt.y,sz*(p[2]?1.10:chosen?.86+sc*.22:.83),either?gold:tone,!!p[2],chosen,1,chosen?1.6:1.25);
   const txt=tm(p[1]),fg=p[2]?teal:chosen?paperInk:either?gold:wanted?rose:gray;
   if(portrait)label(txt,.958*W,pt.y,font,fg,'right',chosen||wanted?600:400,labelw,fade);
   else {
     const drop=Math.max(sz*((wanted||either)?2.3:1.7),font*.54)+font*.61;
     const a=pt.y-drop,b=pt.y+drop;
     const gap=(x,y)=>{
       let m=Math.min(y-B*.193,.844*B-y);
       for(let j=1;j<pts.length;j++){
         const s=pts[j-1],v=pts[j];
         for(const u of [x-font*.93,x,x+font*.93])if(u>=s.x&&u<=v.x){
           const z=blend(s.y,v.y,(u-s.x)/(v.x-s.x)); m=Math.min(m,Math.abs(z-y));
         }
       }
       return m;
     };
     const y=either?b:turn<1?a:gap(pt.x,a)<font*.72&&gap(pt.x,b)>gap(pt.x,a)?b:a;
     if(fade>0){
       ctx.save();ctx.font=fira(font,chosen||wanted?600:400);const w=Math.min(labelw,ctx.measureText(txt).width);
       ctx.globalAlpha=fade;ctx.fillStyle=base;ctx.fillRect(pt.x-w/2-1,y-font*.5-1,w+2,font+1);ctx.restore()
     }
     label(txt,pt.x,y,font,fg,'center',chosen||wanted?600:400,labelw,fade)
   }
 }
 if(turn===1)readouts(k,n,report,result,sel,prop,phase);
}
function matrix(k,t){
 const options=optional(k),N=options.length,bad=measure(rows(k,[])).run[0]>=30;
 const r=shots[k].filter(pair=>(measure(rows(k,pair)).run[0]>=30)!==bad);
 const big=portrait;
 const step=Math.min((big?W*.80:W*.47)/(N-1), (big?B*.677:B*.784)/(N-1));
 const left=big?(W-(N-1)*step)*.5+step*.78:W*.075+2.5*ui;
 const top=big?B*.266+step*1.4:B*.10+step*1.35;
 const size=Math.min(step*.53,ui*.88);
 const ax=(j)=>left+(j-1)*step, ay=i=>top+i*step;
 for(let i=0;i<N-1;i++){
   label(String(options[i]),left-step*.79,ay(i),size,gray,'right',400,step*1.66);
   ctx.save();ctx.translate(ax(i+1),top-step*.72);ctx.rotate(-Math.PI/2);label(String(options[i+1]),0,0,size,gray,'left',400,step*1.58);ctx.restore();
 }
 label('m',left-step*1.15,top-step*1.18,ui*.77,gray,'center',600);
 let total=0;
 for(let i=0;i<N-1;i++)for(let j=i+1;j<N;j++){
   const win=r.some(row=>row[0]===options[i]&&row[1]===options[j]);
   const s=clip(t*1.7-(i+j)/(2*N)*.68),x=ax(j),y=ay(i);
   if(s<=0)continue;
   mark(x,y,step*(win?.247:.13)*(.8+.2*s),win?gold:'#6f7775',win,win,s,1.34);
   if(win)total++;
 }
 const x=big?.5*W:.732*W,y=big?.085*B:.395*B;
 label(total+' / '+shots[k].length,x,y,big?ui*2.18:ui*3.0,gold,'center',600,big?W*.96:W*.42);
 if(t>.70)label(k==='M'?'pairs that create a run':'pairs that break the run',x,y+(big?ui*1.96:ui*2.88),ui*1.16,paperInk,'center',400,big?W*.91:W*.40,ease((t-.7)/.25));
}
function theory(n,t){
 eq.hidden=false;
 const y=B*.45;
 if(n===23){
   span('One extra point inside a qualifying step',B*.108,paperInk,ui*1.52);
   const a=W*.17,b=W*.83,p=B*.32;
   line(a,p,b,p,teal,3);
   for(const [q,name] of [[a,'a'],[b,'b']]){mark(q,p,ui*.29,teal,true);label(name,q,p+ui*1.12,ui,teal)}
   const x=a+(b-a)*.55;
   mark(x,p,ui*.30,rose);label('x',x,p+ui*1.12,ui,rose);
   eq.style.top=(B*.71)+'px';
 }else {
   span('Retained readings',B*.085,paperInk,ui*1.47);
   const M=choices.J, xs=(i)=>W*(.08+.84*i/(M.length-1));
   for(let lane=0;lane<2;lane++){
    const y=B*(.245+lane*.21);
    line(xs(0),y,xs(M.length-1),y,grid,2);
    M.forEach((r,i)=>{
      const x=xs(i);
      if(r[2]){line(x,B*.245,x,B*.455,teal,1.2,[4,5]);mark(x,y,ui*.30,teal,true)}
      else if(lane===1)mark(x,y,ui*.203,paperInk,false,true,ease(t*1.7-i/M.length*.58),1)
    })
   }
   label('S',.035*W,B*.245,ui,teal);
   label('F',.035*W,B*.455,ui,paperInk);
   eq.style.top=(B*.733)+'px'
 }
 eq.style.opacity=String(ease((t-.38)/.40))
}
function counts(n,t){
 const early=n===36, period=early?'Jan–Jun 2026':'Jul–Nov 2026';
 const data=countsByPeriod[early?'early':'late'];
 const tags=['Pair','Run'], question=n===37,w=W;
 const bottom=.86*B,center=portrait?W*.57:W*.55;
 const left=portrait?W*.19:W*.23, right=portrait?W*.95:W*.87;
 if(question){span('Which loss is impossible?',.102*B,paperInk,ui*1.56)}
 else {
  span(period,.087*B,paperInk,ui*1.53);
  label(early?'333 eligible reports':'249 eligible reports',W*.5,.183*B,ui*1.11,gray,'center',400,W*.87)
 }
 label('Yes → No',(left+center)/2,.324*B,ui*1.13,red,'center',600,(center-left)*.92);
 label('No → Yes',(right+center)/2,.324*B,ui*1.13,teal,'center',600,(right-center)*.92);
 line(center,.388*B,center,bottom,gray,1.25);
 for(let i=0;i<2;i++){
  const y=B*(.494+.25*i),h=ui*1.11;
  label(tags[i],left-ui*.6,y,ui*1.38,paperInk,'right',600,left-ui*.95);
  line(left,y,right,y,grid,1,[3,5]);
  if(question){
    label('?',(left+center)*.5,y,ui*1.91,paperInk);label('?',(right+center)*.5,y,ui*1.91,paperInk);continue
  }
  for(let side=0;side<2;side++){
    const q=data[i*2+side],positive=side===0,dir=positive?1:-1,growth=ease((t-i*.13)/.8);
    const v=Math.floor(q*growth+.00001);
    const dx=(right-center)*dir/46,x=center+v*dx;
    ctx.fillStyle=positive?teal:red;
    for(let s=0;s<v;s++)ctx.fillRect(center+s*dx+(positive?0:dx),y-h*.5,Math.max(1,Math.abs(dx)*.8),h);
    if(growth>=1)label(String(v),x+dir*.28*ui,y,ui*1.18,paperInk,positive?'left':'right',600)
  }
 }
}

const calculation=new Set([6,7,12,13,17,19,21,24,42]);
function mathResult(){
 const n=state.n,report=rows(activeKey(n),varset()),[gain,start,end]=measure(report).run;
 const expr=n===21||n===24?
   report.slice(start+1,end+1).map((d,i)=>tm(d[1]-report[start+i][1])).join('+'):
   tm(report[end][1])+'-'+tm(report[start][1]);
 const tex=expr+'='+tm(gain)+'\\,{}^\\circ\\mathrm C';
 eq.hidden=false;eq.style.fontSize=ui*1.43+'px';eq.style.top=(B*.104)+'px';eq.style.color=gold;
 katex.render(tex,eq,{displayMode:true,throwOnError:true,trust:false});
 const box=eq.querySelector('.katex-html').getBoundingClientRect();
 const ratio=Math.min(1,(W*.91)/box.width,(B*.143)/box.height);
 eq.style.fontSize=(parseFloat(eq.style.fontSize)*ratio)+'px';
}
function endProfile(z){
 const t=ease(z), all=choices.U,{pair:P,run:R}=measure(all);
 const left=portrait?.197*W:.547*W,right=portrait?.914*W:.933*W;
 const floor=portrait?.915*B:.872*B,top=portrait?.302*B:.096*B;
 const x=i=>blend(left,right,(i-160)/48),y=h=>blend(floor,top,(h-100)/1500);
 const pts=all.map((r,i)=>{const p=at('U',i);return {x:blend(p.x,x(r[1]),t),y:blend(p.y,y(r[0]),t)}});
 const a=ease((t-.53)/.46);
 for(let h=250;h<=1500;h+=250){
   line(left,y(h),right,y(h),grid,1,[],a);
   label(String(h),left-10,y(h),ui*.85,gray,'right',400,left*.87,a)
 }
 label('m ASL',left-10,top-ui*.95,ui*.78,gray,'right',600,left*.91,a);
 for(let i=160;i<=200;i+=20)label(String(i/10),x(i),floor+ui*1.36,ui*.83,gray,'center',400,ui*2,a);
 label('°C',right+ui*.22,floor+ui*1.36,ui*.83,gray,'center',600,ui*1.65,a);
 const f=pts[P[1]],g=pts[P[2]];
 const l=portrait?.79*W:.957*W;
 const bend=pt=>portrait?{x:blend(l,right+ui*.38,t),y:pt.y}:{x:blend(pt.x,l,t),y:blend(.835*B,pt.y,t)};
 trace([f,bend(f),bend(g),g],rose,1,Math.max(1.8,.11*ui),[ui*.19,ui*.19]);
 for(let i=1;i<all.length;i++){
   const hot=i>R[1]&&i<=R[2],dip=i>P[1]&&i<=P[2]&&all[i][1]<all[i-1][1];
   const p=pts[i-1],q=pts[i];
   line(p.x,p.y,q.x,q.y,hot?teal:dip?red:'#a5b6b7',hot?ui*.18:Math.max(1.7,.093*ui),dip?[4,4]:[])
 }
 for(let i=0;i<pts.length;i++){
   const square=!!all[i][2];
   mark(pts[i].x,pts[i].y,blend(ui*.25,ui*(square?.215:.13),t),square?teal:paperInk,square,true,1,1.2)
 }
 const fnt=portrait?ui*1.28:ui*1.61;
 const text=portrait?['One more reading can split','a run but cannot erase','its endpoints.']:['One more reading','can split a run','but cannot erase','its endpoints.'];
 for(let i=0;i<text.length;i++)label(text[i],portrait?.5*W:.036*W,(portrait?.054*B:.32*B)+i*fnt*1.19,fnt,paperInk,portrait?'center':'left',600,portrait?W*.93:W*.40,ease((t-.78)/.22))
}

function setupEquation(){
 eq.hidden=true;eq.replaceChildren();eq.style.color='';
 if(calculation.has(state.n)){mathResult();return}
 if(state.n!==23&&state.n!==35)return;
 const tex=state.n===23?
 ('\\begin{aligned}x\\leq a&:\\quad b-x\\geq b-a\\\\ a\\leq x\\leq b&:\\quad (x-a)+(b-x)=b-a\\\\ x\\geq b&:\\quad x-a\\geq b-a\\end{aligned}'):
 ('\\begin{gathered} S\\subseteq F\\ \\Longrightarrow\\ \\mathrm{Pair}(S)\\leq\\mathrm{Pair}(F)\\\\ \\mathrm{Run}(F)\\leq\\mathrm{Pair}(F) \\end{gathered}');
 eq.hidden=false;eq.style.fontSize=Math.min(ui*1.26,portrait?W/21:W/38)+'px';
 katex.render(tex,eq,{displayMode:true,throwOnError:true,trust:false});
 const q=eq.querySelector('.katex-html'),rad=q?.getBoundingClientRect();
 if(rad){const ratio=Math.min(1,.92*W/rad.width,B*.398/rad.height);eq.style.fontSize=(parseFloat(eq.style.fontSize)*ratio)+'px'}
}
function page(){
 const i=state.n-50;const entries=refs.slice(i*3,i*3+3);
 el('credit').textContent=pages[i][0];TalkSources.render(el('links'),entries,{columns:1,start:1+3*i});
}
function setupAction(){
 const n=state.n, options=poll[n],s=lm[n];
 if(!s&&document.activeElement===sweep)sweep.blur();
 ballot.replaceChildren();ballot.hidden=!options;lab.hidden=!s;
 if(!options)ballot.removeAttribute('aria-label');
 if(!s){sweep.removeAttribute('aria-valuetext');sweep.setAttribute('aria-label','Reading selection')}
 if(options){
  ballot.setAttribute('aria-label',options[0]);
  options.slice(1).forEach((lbl,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=lbl;b.setAttribute('aria-pressed','false');
    b.onclick=()=>{state.answer=i;[...ballot.children].forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))};
    ballot.append(b)
  })
 }
 if(s){sweep.setAttribute('aria-label',s.label);sweep.min=n===47?'0':'1';sweep.max=String(s.series.length+Number(sweep.min)-1);sweep.value=String(state.slot+Number(sweep.min));captionSweep()}
}
function captionSweep(){
 const k=activeKey(state.n),sel=varset(),r=measure(rows(k,sel));
 sweep.setAttribute('aria-valuetext',(sel.length?sel.join(', ')+' m':'Three pinned readings')+', unbroken rise '+fmt(r.run[0]))
}
function describe(){
 const n=state.n,k=activeKey(n),all=choices[k],sel=varset();
 if(n===1||n>49){desc.textContent='';return}
 if(n===23||n===35){desc.textContent=names[n];return}
 const stem=poll[n]?.[0]||names[n],visible=all.filter(p=>n<4||p[2]||sel.includes(p[0])||(proposed[n]||[]).includes(p[0])||(!hide.has(n)&&!proposed[n]));
 if(n>=36&&n<=38){desc.textContent=n===37?stem:stem+'. Gain and loss counts: pair then run. '+countsByPeriod[n===36?'early':'late'].join(', ');return}
 desc.textContent=stem+'. '+family[k]+'. Geopotential metres above sea level, degrees Celsius: '+visible.map(p=>p[0]+' m, '+tm(p[1])+(p[2]?' pinned':sel.includes(p[0])?' included':' available')).join('; ')+'.'
}
function frame(t){
 const n=state.n,k=activeKey(n);
 ctx.save();ctx.globalAlpha=1;ctx.fillStyle=base;ctx.fillRect(0,0,W,H);ctx.restore();
 if(n>49)return;
 if(n===1||n===2||n===3){
   if(morph>0&&n===3){lattice('M',t,morph);return}
   opener(openMix,n===3?ease(t*1.5):t);
 }else if(n===23||n===35)theory(n,t);
 else if(n===49||(n===48&&prev===49&&closeMix>0))endProfile(closeMix);
 else if(n===15||n===28)matrix(k,t);
 else if(n>=36&&n<=38)counts(n,t);
 else lattice(k,t,n===4?morph:1);
}
let closeMix=0,closeStart=0;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function report(){
 document.body.dataset.beat=String(state.n);document.body.dataset.play=paused?'paused':timer?'moving':'still';
}
function advance(p){
 const n=state.n, q=clip(p), s=lm[n];
 closeMix=blend(closeStart,n===49?1:0,ease(q));
 openMix=blend(openStart,n===1?0:1,ease(q));morph=blend(fromMorph,n===4?1:0,ease(q));
 if(s&&state.auto){
  const last=s.series.length-1;
  let ratio=q<.22?blend(s.at/last,0,ease(q/.22)):q<.72?ease((q-.22)/.5):blend(1,s.at/last,ease((q-.72)/.28));
  const pos=Math.round(clip(ratio)*last);
  if(pos!==state.slot){state.slot=pos;sweep.value=String(pos+Number(sweep.min));captionSweep();describe()}
 }
 frame(q);
}
function tick(now){
 timer=0;if(paused)return;
 spent=clip(now-started,0,duration);advance(duration?spent/duration:1);
 if(spent<duration){timer=requestAnimationFrame(tick);document.body.dataset.play='moving'}else{state.auto=false;report()}
}
function settle(){cancelAnimationFrame(timer);timer=0;state.auto=false;paused=false;duration=0;spent=0;advance(1);report()}
function takeover(){
 if(!lm[state.n])return;
 if(state.auto||timer||paused)settle()
}
sweep.addEventListener('pointerdown',takeover);
sweep.addEventListener('keydown',takeover);
sweep.addEventListener('input',()=>{const pos=sweep.valueAsNumber-Number(sweep.min);takeover();state.slot=pos;sweep.value=String(pos+Number(sweep.min));captionSweep();describe();frame(1)});
function jump(n,mode='go'){
 if(!Number.isFinite(n)||n<1||n>TOTAL)return;
 const orig=state.n,delta=n-orig;
 cancelAnimationFrame(timer);timer=0;paused=false;
 const direct=mode==='seek'||motion.matches||n>49||Math.abs(delta)>1;
 prev=orig;state.n=n;state.answer=null;state.slot=lm[n]?.at||0;
 state.auto=!!lm[n]&&!direct&&(delta>0||mode==='replay');
 navigation.update(n-1);title.hidden=n>2;bibliography.hidden=n<=49;canvas.hidden=n>49;
 if(n>=50)page();else{el('links').replaceChildren();el('credit').textContent=''}
 setupEquation();setupAction();describe();
 if(mode!=='hash'&&location.hash!=='#'+n)history.replaceState(null,'','#'+n);
 closeStart=n===49&&mode==='replay'?0:((orig===49||orig===48)&&n>=48?closeMix:0);
 openStart=n===1||n===2?(mode==='replay'&&n===2?0:(orig<=2?openMix:1)):1;
 fromMorph=n===4&&orig===3?morph:n===3&&orig===4?morph:n===4?1:0;
 if(n===4&&mode==='replay')fromMorph=0;
 if(n!==3&&n!==4)morph=0;
 duration=direct?0:state.auto?(n===47?3400:2800):n===1||n===2||n===4||n===49||(n===48&&orig===49)||(n===3&&orig===4)?1200:n===15||n===28?1050:n===36||n===38?920:680;
 spent=0;started=performance.now();advance(duration?0:1);
 if(duration)timer=requestAnimationFrame(tick);
 report()
}
function resize(){
 canvasSize();setupEquation();frame(duration?clip(spent/duration):1);requestAnimationFrame(()=>dispatchEvent(new Event('guilloche:refresh')))
}
const navigation=ProjectionControls.mount({count:TOTAL,goTo:index=>jump(index+1,document.activeElement?.closest?.('.projection-arrow')?'go':'seek'),replayAtEnd:true});
const seek=document.querySelector('.projection-seek input');seek.dataset.guilloche='off';
document.querySelectorAll('.projection-arrow').forEach((node,i)=>node.addEventListener('click',()=>{if(document.activeElement===node&&node.matches(':focus:not(:focus-visible)'))node.blur()}));
function pause(){
 if(paused){paused=false;started=performance.now()-spent;timer=requestAnimationFrame(tick)}
 else if(timer){paused=true;cancelAnimationFrame(timer);timer=0}
 report()
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
 if(e.target?.matches?.('input[type=range]')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))return;
 if(e.target?.matches?.('button,a')&&['Enter',' '].includes(e.key))return;
 const n=state.n;
 switch(e.key.toLowerCase()){
 case 'arrowright':case 'arrowdown':case ' ':case 'enter':case 'pagedown':jump(n<TOTAL?n+1:1);break;
 case 'arrowleft':case 'arrowup':case 'pageup':jump(Math.max(1,n-1));break;
 case 'home':jump(1,'seek');break;case 'end':jump(TOTAL,'seek');break;
 case 'r':jump(n,'replay');break;case 'p':pause();break;default:return
 }e.preventDefault()
});
let origin=null;
stage.addEventListener('pointerdown',e=>{if(e.target.closest('a')||state.n>49||!e.isPrimary)return;origin=[e.clientX,e.clientY];stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointercancel',()=>origin=null);
stage.addEventListener('pointerup',e=>{
 if(!origin)return;const dx=e.clientX-origin[0],dy=e.clientY-origin[1];origin=null;
 if(Math.abs(dx)>=35&&Math.abs(dx)>1.22*Math.abs(dy)){
   jump(state.n+(dx>0?-1:1));return
 }
 if(Math.abs(dx)+Math.abs(dy)<10)jump(state.n+(e.clientX<innerWidth*.21?-1:1));
});
function fromHash(){const n=parseInt(location.hash.slice(1),10);jump(Number.isInteger(n)&&n>0&&n<=TOTAL?n:1,'seek')}
window.addEventListener('hashchange',fromHash);window.addEventListener('resize',resize);motion.addEventListener('change',settle);
canvasSize();fromHash();
Promise.all([document.fonts.load('400 16px "Fira Sans"'),document.fonts.load('600 16px "Fira Sans"'),document.fonts.ready]).then(()=>{resize();document.body.dataset.ready='true';report()});
})();
