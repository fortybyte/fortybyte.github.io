(() => {
'use strict';
const D=Rings, C={
 A:D.ca572.cases.main, B:D.ca572.cases.negative, C:D.ca590.cases.main, D:D.ca590.cases.negative,
 E:D.ca590.cases.wrong_agree, F:D.ca599.cases.main, G:D.ca599.cases.right_agree
};
const T='#96d6c0',Y='#ffd54a',P='#e4a2c8',R='#f1a08d',W='#f3ede1',M='#adbfbb',G='#4b6360', B='#142622';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pt=(a)=>Number(a).toFixed(2);
const txt=(x,y,s,sz=25,c=W,anchor='start',weight=400)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" font-weight="${weight}" text-anchor="${anchor}" class="num">${E(s)}</text>`;
const line=(x,y,u,v,c=G,w=1,d='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" ${d?'stroke-dasharray="'+d+'"':''}/>`;
const box=(x,y,w,h,c=B,rad=0,st='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${rad}" stroke="${st}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c=T,w=3,ds='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ds?'stroke-dasharray="'+ds+'"':''}/>`;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,p)=>a+(b-a)*p;
const ease=p=>(1-Math.cos(Math.PI*p))/2;
const key=(x,y,c,label,ds='')=>line(x,y-8,x+39,y-8,c,4,ds)+txt(x+51,y,label,23);
const heading=(s,c=W)=>txt(96,111,s,44,c,'start',600);
const windowScope=(y)=>txt(640,y,'Overlapping windows, not trees. Eligibility varies with length.',23,M,'middle');
const sum=x=>x.reduce((a,b)=>a+b,0);
const fmt=x=>x.toFixed(3).replace(/^0\./,'.').replace(/^-0\./,'−.');
const rate=(k,n)=>(100*k/n).toFixed(1)+'%';
function trace(c,field,y,L=c.witness.L) {const i=c.trace.years.indexOf(y);return c.trace[field].slice(i,i+L);}
function query(c){return trace(c,'query',c.witness.y);}
const norm=x=>{const m=sum(x)/x.length, a=x.map(v=>v-m), n=Math.sqrt(sum(a.map(v=>v*v)));return a.map(v=>v/n)};
const corr=(a,b)=>{const x=norm(a),y=norm(b);return sum(x.map((v,i)=>v*y[i]));};
function added(c,y,w){
 const a=trace(c,'external',y),t=trace(c,'ct',y),b=trace(c,'sister',y);
 return a.map((v,i)=>(v*t[i]+w*(b[i]??0))/(t[i]+(b[i]===null?0:w)));
}
const select=[8,12,16,24,32,40], lengths=[8,12,16,24,32,40];
let value={shift:C.A.trace.baseline_years.indexOf(1940),weight:100,L:2};
const SOURCE_GROUP=[0,0,0,0,0,0,0,0,0,0,0,0,0,3,4,0,0,0,1,1,1,1,0,1,1,1,5,2,2,4,0,6];
const originalBeats=Array.from({length:32},(_,i)=>({sources:[RingSources[SOURCE_GROUP[i]], ...([3,5,6,31].includes(i)?[RingSources.at(-1)]:[]), ...(i===31?RingSources:[])]}));
const ringFlow=[0,1,2,'signHold',3,4,'scaleHold',5,...Array.from({length:26},(_,i)=>i+6)];
const beats=ringFlow.map(k=>typeof k==='number'?originalBeats[k]:{sources:[RingSources[0],RingSources.at(-1)]});
const cuesMath={
 3:String.raw`g_y=\ln\!\left(\frac{w_y}{w_{y-1}}\right)`,
 8:String.raw`h_y(\lambda)=\frac{m_y\,\overline g_{-G,y}+\lambda\,g_{G\setminus q,y}}{m_y+\lambda}\quad\text{when the sibling trace is available}`,
 14:String.raw`g_{G,r,y}=u_y+v_{G,y}+e_{G,r,y}`,
};
const art=document.querySelector('#art'), coreNode=document.querySelector('#core'), copy=document.querySelector('#copy');
const math=document.querySelector('#math'), refs=document.querySelector('#references');
const input=document.querySelector('#experiment'), label=document.querySelector('#toolLabel'), output=document.querySelector('#value'), tool=document.querySelector('#tool');
input.addEventListener('input',()=>{if(control){value[control]=input.valueAsNumber;readV();draw(q);}});
const resize=()=>document.querySelector('#stage').style.setProperty('--s',Math.min(innerWidth/1280,innerHeight/720));
window.addEventListener('resize',resize); resize();
TalkSources.render(document.querySelector('#bib'),TalkSources.collect([ {sources:RingSources} ]),{columns:2});
let control=null, lastMath=null, pendingControlValue=null;
function readV(){
 let s='';
 if(control==='shift') s=String(C.A.trace.baseline_years[value.shift]);
 if(control==='weight') s=(value.weight/100).toFixed(2)+' vote';
 if(control==='L') s=lengths[value.L]+' changes';
 output.textContent=s;input.setAttribute('aria-valuetext',s);
}
function setControl(desired){
 if(desired===control) return;
 control=desired;
 tool.hidden=!desired;
 if(!desired)return;
 label.textContent={shift:'Try a start year',weight:'Sibling weight',L:'Window length'}[desired];
 input.min=0;input.max=({shift:C.A.trace.baseline_years.length-1,weight:100,L:5})[desired];input.step=1;
 input.value=value[desired]; readV();
}

function sourceStrip(widths, maxW=830, kind='wood', small=false){
 const widthsPlus=widths.map(w=>Math.max(1,w)), sc=maxW/sum(widthsPlus);
 let x=0, ends=[0], fragments='';
 for(const w of widthsPlus){x+=w*sc;ends.push(x)}
 const depth=small?72:206;
 const tang=(k,j)=>Math.sin(k*0.68+j*.6)*3.8+Math.sin(j*1.37+k*.37)*2.8;
 const boundary=(e,k)=>`M${pt(e+tang(k,0))} 0 C${pt(e+tang(k,1)-5)} ${pt(depth*.29)},${pt(e+tang(k,2)+5)} ${pt(depth*.70)},${pt(e+tang(k,3))} ${depth}`;
 for(let i=0;i<widths.length;i++){
  const a=ends[i],b=ends[i+1],l=b-a;
  fragments+=box(a,0,l+.2,depth,i%2?'#604532':'#e0b880',0).replace('/>',' opacity="'+(i%2?.12:.10)+'"/>');
  fragments+=path(boundary(b,i+1), kind==='green'?'#122d2a':'#362821',l<16?1.9:2.9);
  if(!small){
   for(let j=0;j<4;j++){const e=a+l*(.17+.19*j);fragments+=path(boundary(e,i*4+j),j%2?'#eac79c':'#5d4235',.54).replace('/>',' opacity=".28"/>');}
   fragments+=path(boundary(b-1.6,i+1),kind==='green'?'#c5ead3':'#e5bd8e',.66).replace('/>',' opacity=".65"/>');
  }
 }
 return {ends,body:box(0,0,maxW,depth,kind==='green'?'url(#green)':'url(#band)',small?7:19)+box(0,0,maxW,depth,'url(#lines)',small?7:19)+fragments,depth};
}
function cdata(c){return trace(c,'raw',c.witness.y-1,c.witness.L+1);}
const widths=cdata(C.A), stamp=sourceStrip(widths);
function mainCore(v){
 const t=ease(v), x=lerp(674,212,t),y=lerp(257,219,t),s=lerp(.65,1,t);
 return `<g id="registered-strip" transform="translate(${x} ${y}) scale(${s})">${stamp.body}</g>`;
}
function pinches(){
 const b=stamp.ends[12], j=stamp.ends[13], k=stamp.ends[14], x=212;
 return line(x+b,448,x+j,448,Y,3)+line(x+b,439,x+b,457,Y,2)+line(x+j,439,x+j,457,Y,2)
  +line(x+j,511,x+k,511,P,3)+line(x+j,502,x+j,520,P,2)+line(x+k,502,x+k,520,P,2)
  +txt(x+b-20,458,widths[12]+' units',25,Y,'end',600)+txt(x+j+30,521,widths[13]+' units',25,P,'start',600);
}
function wave(x,y,w,h,ser,axis=true){
 const ymi=-1.3,yma=1.1, xx=j=>x+w*j/(ser[0].v.length-1), yy=r=>y+h*(yma-r)/(yma-ymi);
 let s=axis?line(x,yy(0),x+w,yy(0),G,1.4,'7 8')+txt(x-13,yy(0)+7,'0',21,M,'end'):'';
 for(const a of ser){let p='',empty=true;for(let j=0;j<a.v.length;j++){
  const v=a.v[j];if(v===null){empty=true;continue};
  p+=(empty?'M':'L')+pt(xx(j))+' '+pt(yy(v))+' ';empty=false;
 }s+=path(p,a.c,a.w||4,a.ds||'');}
 if(axis){s+=line(x,y+h,x+w,y+h);for(const j of [0,3,7,11,15].filter(j=>j<ser[0].v.length)){
  s+=line(xx(j),y+h,xx(j),y+h+7,G)+txt(xx(j),y+h+34,j+1,21,M,'middle');
 }}
 return s;
}
function scores(c,series,x=128,y=220,w=1024,h=285, opt={}){
 const a=c.trace.baseline_years, x0=a[0], x1=a[a.length-1], lo=opt.lo??-.6,hi=opt.hi??1; const xx=v=>x+w*(v-x0)/(x1-x0), yy=v=>y+h*(hi-v)/(hi-lo);
 let s=box(x,y,w,h,'#142522',0)+(opt.labelR?txt(x-15,y-20,'r',24,M,'end',600):'');
 for(const v of [-1,-.5,0,.5,1].filter(v=>v>=lo && v<=hi)){
  s+=line(x,yy(v),x+w,yy(v),G,1,'5 7')+txt(x-15,yy(v)+7,v.toFixed(1),20,M,'end');
 }
 const years=opt.tick??a.filter((u)=>u%20===0);
 for(const u of years){if(u<x0||u>x1)continue;s+=line(xx(u),y+h,xx(u),y+h+8,G)+txt(xx(u),y+h+33,u,21,M,'middle');}
 for(const b of series){let p='',empty=true; b.v.forEach((v,j)=>{
  if(v===null){empty=true;return}if(v<lo || v>hi){empty=true;return}
  p+=(empty?'M':'L')+pt(xx(a[j]))+' '+pt(yy(v))+' ';empty=false;
 });s+=path(p,b.c,b.w||3,b.ds||'');}
 for(const h0 of opt.marks??[]){let idx=a.indexOf(h0.year);if(idx<0)continue;
  const u=xx(h0.year), v=yy(h0.r);s+=line(u,v,u,y+h,h0.c,1.8,'5 6')+dot(u,v,6.5,h0.c);
 }
 return s;
}
const K=(c,j,color,ds='')=>({v:c.trace.scores[j],c:color,ds});
const marked=(c,j,col)=>({year:c.witness.pred[j],r:c.witness.r[j],c:col});
function oneDot(x,y,title,num,c){
 return txt(x,y,title,26,M,'middle')+txt(x,y+79,num,67,c,'middle',600);
}
function bars(site,idx,x=180,y=275,w=875, mode='wins'){
 const dat=D[site].stats[lengths[idx]], vals=mode==='wins'?[dat.wins[0],dat.wins[1]]:[dat.consensus_n,dat.consensus_correct];
 const names=mode==='wins'?['Sibling retained','Entire family held out']:['Agreed on a date','Agreed and correct'];
 return vals.map((v,i)=>{
   const y0=y+i*111, col=i===0?T:P, fw=w*v/dat.n;
   return txt(x,y0-13,names[i],25,M)+box(x,y0,w,39,'#21322f',6)+box(x,y0,fw,39,col,6)+txt(x+w+23,y0+29,v+' / '+dat.n,25,col,'start',600)
 }).join('');
}
function proof(c, lane, reveal){
 const sites={'ca572':'Porcupine Flat','ca590':'South Fork Tuolumne','ca599':'Torrey Pine'};
 let s=heading(lane);
 const d=c.witness;
 s+= key(152,170,T,'Sibling retained')+key(720,170,P,'Entire family held out','11 6');
 s+=scores(c,[K(c,0,T),K(c,1,P,'10 7')],132,211,1010,291,{marks:reveal?[marked(c,0,T),marked(c,1,P)]:[]});
 if(reveal)s+=txt(263,580,'Retained: '+d.pred[0]+' at '+fmt(d.r[0]),26,T)
     +txt(648,580,'Held out: '+d.pred[1]+' at '+fmt(d.r[1]),26,P)
     +txt(642,631,'Archive starts at '+d.y,25,Y,'middle',600);
 return s;
}
function structure(phase) {
 const xs=[220,465,710,955], ys=[236,338,440];
 let s='';
 const label=['G','H','J','K'];
 for(let i=0;i<xs.length;i++){
  const x=xs[i],focus=i===0;
  s+=box(x-84,ys[0]-38,169,211,focus?'#223830':'#1a2926',13);
  for(let j=0;j<(i%3===1?1:2);j++){
    const y=264+j*62;
    if(focus&&j===0) s+=path(`M${x-53} ${y+8}l14 -16 16 20 14 -13 13 17 14 -25 15 12 14 -6`,Y,3);
    else s+=path(`M${x-53} ${y+7}l14 -11 16 15 14 -18 13 15 14 -15 15 7 14 -2`,focus?P:T,3,focus?'5 4':'');
  }
  s+=txt(x,418,label[i],32,focus?Y:T,'middle',600);
  if(phase>=1)s+=line(x,459,x,500,focus?P: T,2)+dot(x,505,5,focus?P:T);
 }
 if(phase===0)s+=txt(220,540,'Two radii',25,M,'middle')
  +txt(640,611,'Archive ID prefixes are proxies, not confirmed tree IDs.',25,M,'middle');
 if(phase===1)s+=txt(640,558,'One vote per ID family',29,W,'middle');
 if(phase===2)s+=txt(220,558,'Entire family held out',25,P,'middle');
 if(phase===2)s+=path('M180 476L260 525M260 476L180 525',Y,4);
 return s;
}
function cartoon(phase,site='ca572'){
 const ys=[267,374,481], cs=[T,P,Y], labels=['Hidden query','Other radii in family','Other families'];
 const curves=[
  [0.05,-.41,.4,-.78,.46,-.02,-.18,-.34,.35,.08,-.12,.2,-.86,.68,.48,-.02],
  [0.12,-.34,.28,-.63,.23,.24,.05,-.22,.24,-.07,.03,.04,-.9,.75,.39,.03],
  [-.06,-.24,.29,-.32,.25,.10,-.29,-.14,.18,.14,.18,.08,-.4,.42,.3,.17]
 ];
 let s='';
 for(let i=0;i<3;i++){
  s+=box(133,ys[i]-29,1000,73,'#172926',8)+txt(159,ys[i]+8,labels[i],22,cs[i]);
  s+=wave(430,ys[i]-22,640,54,[{c:cs[i],v:curves[i],w:3}],false);
 }
 if(phase===1)s+=txt(633,577,'Shared year pattern + family-specific pattern',27,Y,'middle');
 return s;
}
function performanceChart(site, availableOverride=null, siteLabel=''){
 const x=150,y=230,w=970,h=290;
 const xx=i=>x+(w*i)/5, yy=a=>y+h*(1-a/.99)+(-3);
 let s=box(x,y,w,h,'#142522')+txt(x,y-18,'Exact starts recovered',23,M)+(siteLabel?txt(x+w,y-18,siteLabel,23,M,'end'):'');
 for(const v of [.2,.4,.6,.8,1]){
  const u=y+h*(1-v);s+=line(x,u,x+w,u,G,1,'6 7')+txt(x-14,u+6,Math.round(v*100)+'%',20,M,'end');
 }
 const pts=[0,1].map(k=>lengths.map((L,i)=>{
  const a=D[site].stats[L];return [xx(i),y+h*(1-a.wins[k]/a.n)];
 }));
 for(let i=0;i<6;i++)s+=txt(xx(i),y+h+38,lengths[i],22,M,'middle');
 for(let j=0;j<pts.length;j++){
  const v=availableOverride===null?pts[j]:pts[j].slice(0,availableOverride);
  s+=path(v.map(([a,b],i)=>(i?'L':'M')+pt(a)+' '+pt(b)).join(' '),j===0?T:P,3,j===0?'':'10 6');
  for(const [a,b] of v)s+=dot(a,b,6,j===0?T:P);
 }
 return s;
}
function pairFlip(site) {
 const v=D[site].stats[16], x=190,y=445,max=65;return [v.help[0],v.help[1]].map((a,i)=>{
  const p=x+i*527,c=i===0?T:P,h=a*3.0;
  return line(p,y,p+371,y,G)+box(p+119,y-h,136,h,c,4)+txt(p+185,y-h-17,a,42,c,'middle',600)
    +txt(p+185,y+57,i===0?'Wrong → correct':'Correct → wrong',27,W,'middle');
 }).join('');
}
function scoreDot(c,year,j,col,sz=410,y=290){
 return wave(148,y,sz,102,[{v:query(c),c:T,w:3},{v:trace(c,j,year),c:col,w:3,ds:'8 6'}],false);
}
function splitFrame(c,reveal){
 const v=c.witness;
 let s=heading('Can both panels date this South Fork strip?');
 s+=key(160,174,T,'Reference panel 1')+key(692,174,P,'Reference panel 2','10 6');
 s+=scores(c,[K(c,3,T),K(c,4,P,'10 6')],134,220,1004,288,{lo:-1,labelR:true,marks:reveal?[marked(c,3,T),marked(c,4,P)]:[]});
 if(!reveal)s+=txt(637,582,'Candidate start year',24,M,'middle');
 if(reveal)s+=txt(380,583,v.pred[3]+' at '+fmt(v.r[3]),29,T,'middle',600)+txt(888,583,v.pred[4]+' at '+fmt(v.r[4]),29,P,'middle',600);
 return s;
}
function drawSettled(b){
 let a='', c='';
 const main=C.A, tr0=main.trace, wr=main.witness;
 const n=lengths[value.L], dat0=D.ca572.stats[n], ds=C.E.witness;
 switch(b){
 case 0:
   c=txt(87,309,'Crossdating',76,W,'start',600)+txt(91,402,'Tree Rings',76,W,'start',600); break;
 case 1: break;
 case 2: a=pinches(); break;
 case 3: {
   const i=12,u=widths[i],v=widths[i+1], ratio=v/u, rr=ratio.toFixed(3), ln=Math.log(ratio).toFixed(3);
   a=heading('Turn one pair of bands into one number')+txt(208,164,'FJP08A, two consecutive measurements',25,M)+
    txt(206,208,'Measured band widths',30,M)+line(207,267,207+u*4,267,Y,11)+line(207,342,207+v*4,342,P,11)+
    txt(230+u*4,279,u+' units',31,Y)+txt(230+v*4,354,v+' units',31,P)+
    txt(775,245,'New ÷ old',27,M)+txt(775,304,v+' / '+u+' = '+rr,46,W,'start',600)+
    txt(775,423,'log('+rr+') ≈ '+ln,44,Y,'start',600)+
    txt(206,536,'Positive means the next ring is wider.',32,W);
   break;
 }
 case 4: {
   const yy=tr0.baseline_years[value.shift];
   a=heading('Slide the unknown strip across the calendar')+key(151,180,T,'Undated query')+key(681,180,P,'Other families','10 7')
     +wave(163,217,945,235,[{v:query(main),c:T},{v:trace(main,'external',yy),c:P,ds:'11 7'}])
     +txt(1083,516,fmt(corr(query(main),trace(main,'external',yy))),28,Y,'end',600)
     +txt(119,518,'Correlation',23,M);
   break; }
 case 5: {
   const [u,v]=[widths[12],widths[13]], log=Math.log(v/u).toFixed(3);
   a=heading('Twice the widths, same relative change')+txt(188,215,'Measured pair',32,T)+txt(726,215,'Both widths doubled',32,P);
   [[u,v,T],[2*u,2*v,P]].forEach(([w1,w2,c],k)=>{
    const x=191+540*k; a+=line(x,277,x+w1*2,277,c,8)+line(x,349,x+w2*2,349,c,8)+
     txt(x+w1*2+20,286,w1+' units',25,c)+txt(x+w2*2+20,358,w2+' units',25,c);
   });
   a+=txt(640,473,'Both log changes equal '+log,45,Y,'middle',600)+txt(640,547,'A shape match does not establish equal growth.',31,W,'middle');
   break;
 }
 case 6:
   a=heading('Which calendar start wins?')+key(152,169,P,'Entire family held out','11 7')
    +scores(main,[K(main,1,P,'9 4')],135,223,990,298,{labelR:true})
    +txt(637,590,'Candidate start year',25,M,'middle');
   break;
 case 7: a=heading('Which radius can still vote?')+structure(0);break;
 case 8: a=structure(1).replace(/<text[^>]+y="558"[^>]*>[^<]*<\/text>/g,'')+heading('Average within each ID family');break;
 case 9:
   a=heading('Will one related radius move the winner?')+key(150,172,P,'Entire family held out','10 5')
    +scores(main,[K(main,1,P,'9 4')],134,215,1012,307,{labelR:true,marks:[marked(main,1,P)]})
    +txt(644,594,wr.pred[1]+' at '+fmt(wr.r[1]),32,P,'middle',600);
   break;
 case 10: {
   const weight=value.weight/100,v=tr0.baseline_years.map(y=>corr(query(main),added(main,y,weight)));
   let k=v.indexOf(Math.max(...v));const y0=tr0.baseline_years[k];
   a=key(151,129,T,'Interactive reference')+key(698,129,P,'Zero sibling weight','10 6')
    +scores(main,[K(main,1,P,'8 5'),{v,c:T,w:4}],137,187,994,282,{marks:[{year:y0,r:v[k],c:T}]})
    +txt(639,535,y0+' leads at '+fmt(v[k]),34,T,'middle',600);
   break; }
 case 11: {
   const xx=w=>157+962*w, yy=r=>505-298*(r-.59)/(.7-.59);
   const probe=Array.from({length:101},(_,j)=>j*.01);
   const plot=(year,co)=>path(probe.map((w,k)=>(k?'L':'M')+pt(xx(w))+' '+pt(yy(corr(query(main),added(main,year,w))))).join(' '),co,4);
   const strike=.14852657687391016;
   a=heading('Two candidate scores cross')
     +key(152,172,P,'1932')+key(695,172,T,'1964')
     +[.60,.64,.68].map(r=>line(157,yy(r),1119,yy(r),G,1,'6 8')+txt(139,yy(r)+7,fmt(r),21,M,'end')).join('')
     +plot(1932,P)+plot(1964,T)+line(xx(strike),yy(.6239667),xx(strike),505,Y,2,'7 6')+dot(xx(strike),yy(.6239667),7,Y)
     +[0,.25,.5,.75,1].map(w=>txt(xx(w),546,w.toFixed(2),22,M,'middle')).join('')
     +txt(636,600,'Sibling weight',25,M,'middle');
   break; }
 case 12:
   a=heading('The archive starts at 1964',Y)
    +oneDot(363,260,'Sibling retained',wr.pred[0],T)+oneDot(894,260,'Entire family held out',wr.pred[1],P)
    +`<g transform="translate(228 425)">${sourceStrip(widths,824,'wood',true).body}</g>`;
   break;
 case 13:
   a=heading('What kind of new sample?')
    +box(165,229,439,243,'#1b3029',15)+box(674,229,439,243,'#21302b',15)
    +txt(382,319,'Another radius',37,T,'middle',600)+txt(894,319,'Another family',37,P,'middle',600)
    +txt(382,391,'Other radii may be known',24,M,'middle')+txt(894,391,'Hold the family out',24,M,'middle');
   break;
 case 14: a=heading('Why relatives can agree')+cartoon(0); break;
 case 15:
   a=heading('How often does the boundary matter?')
     +bars('ca572',value.L,164,249,781)
     +txt(1128,173,'Porcupine Flat',23,M,'end')+windowScope(513);
   break;
 case 16:
   a=heading('Most starts keep their verdict')+pairFlip('ca572')
    +txt(637,561,'Changes after letting one family back in',25,M,'middle');
   break;
 case 17:
   a=proof(C.B,'Can a sibling point the wrong way?',true);
   break;
 case 18:
   a=heading('Will this pattern hold at another site?')
    +key(162,169,T,'Sibling retained')+key(680,169,P,'Entire family held out','10 6')
    +performanceChart('ca572',null,'Porcupine Flat')+txt(641,608,'Number of growth changes',25,M,'middle')+windowScope(654);
   break;
 case 19:
   a=heading('The gap persists at South Fork Tuolumne')
     +bars('ca590',2,164,261,784)+txt(641,572,'Overlapping windows, 16 changes each',25,M,'middle');
   break;
 case 20:
   a=proof(C.D,'The same shortcut can hurt here, too',true);
   break;
 case 21: {
   a=heading('Split the remaining family IDs in two');
   const pct=Array.from({length:16},(_,i)=>({x:183+128*(i%8),y:271+133*Math.floor(i/8)}));
   a+=pct.map(({x,y},i)=>{
    const co=i<8?T:P;
    return box(x-26,y-31,89,56,'#24332f',6)+line(x-10,y,x+48,y,co,3)+dot(x+19,y,6,co);
   }).join('')+txt(201,206,'Panel 1',26,T)+txt(201,348,'Panel 2',26,P)+txt(641,566,'No family belongs to both',29,W,'middle');
   break;}
 case 22:
   a=heading('Agreement is not the same as correctness')
     +bars('ca572',2,163,263,788,'agree')
     +txt(643,556,'Overlapping windows (16 changes each)',25,M,'middle');
   break;
 case 23: a=splitFrame(C.E,false);break;
 case 24: a=splitFrame(C.E,true);break;
 case 25: {
   const c0=C.E,a0=c0.witness;
   a=heading('The archive says 1966',Y)
    +oneDot(348,223,'Panels agree on',a0.pred[3],R)+oneDot(892,223,'Archive calendar',a0.y,Y)
    +wave(177,383,930,148,[{v:query(c0),c:T},{v:trace(c0,'half1',1921),c:P,ds:'8 5'}])
    +key(262,618,T,'Undated query')+key(680,618,P,'Panel 1 at 1921','10 6');
   break;}
 case 26:
   a=heading('Find evidence that can disagree')
    +box(160,234,422,265,'#1b3029',13)+box(699,234,422,265,'#2f2630',13)
    +txt(371,331,'More ring widths',34,T,'middle',600)+txt(908,331,'Another wood property',33,P,'middle',600)
    +txt(371,400,'Same physical signal',25,M,'middle')+txt(908,400,'For example, blue intensity',25,M,'middle');
   break;
 case 27:
   a=heading('How much does a longer Torrey Pine strip help?')+key(165,171,T,'Sibling retained')+key(701,171,P,'Entire family held out','8 6')
     +performanceChart('ca599',3)+txt(641,608,'Number of growth changes',25,M,'middle')+windowScope(654);
   break;
 case 28:
   a=heading('At 32 changes, both recover all 449 windows',Y)
     +key(163,168,T,'Sibling retained')+key(701,168,P,'Entire family held out','8 6')
     +performanceChart('ca599',null,'Torrey Pine')+txt(641,608,'Number of growth changes',25,M,'middle')+windowScope(654);
   break;
 case 29:
   a=heading('Two different dating questions')
     +txt(354,259,'New radius',42,T,'middle',600)+txt(920,259,'New family',42,P,'middle',600)
     +txt(354,364,'Can keep known relatives',25,M,'middle')+txt(920,364,'Hold the full family out',25,M,'middle')
     +`<g transform="translate(103 400)">${sourceStrip(cdata(C.F),508,'green',true).body}</g>`
     +`<g transform="translate(666 400)">${sourceStrip(cdata(C.G),508,'wood',true).body}</g>`;
   break;
 case 30:
   a=txt(640,277,'Agreement can pick an answer.',53,W,'middle',600)
     +txt(640,373,'It cannot tell you what you held out.',51,Y,'middle',600)
     +`<g transform="translate(272 476) scale(.88 .64)">${sourceStrip(widths,842,'wood',true).body}</g>`;
   break;
 case 31:break;
 }
 return {a,c};
}
let lastDraw=-1,current=0,goal=0,paused=false,last=0,start=0,duration=660,raf=0, q=0;
const navi=ProjectionControls.mount({count:beats.length,goTo:(i)=>go(i,true),replayAtEnd:true});
document.querySelector('.projection-seek input').setAttribute('data-guilloche','off');
function installMath(b,active) {
 const m=active&&cuesMath[b]?b:null;
 if(lastMath===m)return;
 lastMath=m;math.hidden=m===null;
 if(m===null)return;
 math.style.top=m===14?'546px':'466px';
 katex.render(cuesMath[m],math,{displayMode:true,throwOnError:true,strict:'error'});
}
function originalDraw(k){
 let ab=Math.floor(k), dp=k-ab, near=dp<.5?ab:ab+1;
 const d=drawSettled(near), t=Math.abs(k-near), exactly=t<.0001;
 const alpha=1-ease(t*2);
 let a=d.a, c=d.c;
 if(ab===0&&dp>0 || k===0 || k===1){
    coreNode.innerHTML=mainCore(clamp(k,0,1));
    coreNode.style.opacity='1';
    copy.innerHTML=drawSettled(0).c;
    copy.style.opacity=String(1-ease(clamp(k*1.58,0,1)));
    art.innerHTML='';
 }else if(ab===1 || k===2){
    coreNode.innerHTML=mainCore(1);coreNode.style.opacity='1';
    art.innerHTML=pinches();art.style.opacity=String(k-1);art.setAttribute('transform','');copy.innerHTML='';
 }else if(ab===2&&dp>0){
    // The width-strip sees the measured pinch. Retire the strip as the signed waveform moves up into place.
    coreNode.innerHTML=mainCore(1);coreNode.style.opacity=String(1-ease(dp));
    const q0=drawSettled(3).a;
    art.style.opacity=String(ease(dp));art.innerHTML=q0;
    art.setAttribute('transform','translate(0,'+(12*(1-dp))+')');copy.innerHTML='';
 }else if(ab===23 && dp>0){
    art.style.opacity='1';art.setAttribute('transform','');art.innerHTML=splitFrame(C.E,false).replace(/<text[^>]+y="582"[^>]*>[^<]*<\/text>/g,m=>`<g opacity="${1-ease(clamp(dp*2,0,1))}">${m}</g>`)+`<g opacity="${ease(clamp(dp*2-1,0,1))}">`+
       txt(380,583,'1921 at .846',29,T,'middle',600)+txt(888,583,'1921 at .821',29,P,'middle',600)+'</g>';
    coreNode.innerHTML='';copy.innerHTML='';
 }else{
    coreNode.innerHTML='';copy.innerHTML=c;
    copy.style.opacity=String(alpha);
    art.innerHTML=a;art.style.opacity=String(alpha);
    art.setAttribute('transform',exactly?'':'translate('+pt((near-k)*19)+',0)');
 }
 if(k===0||k===1)art.style.opacity='1';
 setControl(exactly?({4:'shift',10:'weight',15:'L'})[near]:null);
 installMath(near,exactly);
 refs.hidden=!(exactly&&near===31);
}
function holdFrame(id){
 const u=widths[12],v=widths[13];
 if(id==='signHold')return heading('Which way did the growth change?')+txt(205,181,'FJP08A: two consecutive measured widths',27,M)+
  line(210,267,210+u*4,267,Y,10)+line(210,367,210+v*4,367,P,10)+
  txt(231+u*4,279,u+' units',30,Y)+txt(231+v*4,379,v+' units',30,P)+
  txt(208,490,'Old then new. Is new ÷ old above or below one?',33,W);
 let a=heading('Can double the widths keep the same ratio?')+txt(188,215,'Measured pair',32,T)+txt(726,215,'Both widths doubled',32,P);
 [[u,v,T],[2*u,2*v,P]].forEach(([w1,w2,c],k)=>{
  const x=191+540*k; a+=line(x,277,x+w1*2,277,c,8)+line(x,349,x+w2*2,349,c,8)+
   txt(x+w1*2+20,286,w1+' units',25,c)+txt(x+w2*2+20,358,w2+' units',25,c);
 });
 return a+txt(640,518,'Will the two ratios agree?',37,Y,'middle',600);
}
function draw(k){
 const lo=Math.floor(k), near=Math.round(k), hi=Math.min(lo+1,ringFlow.length-1), dp=k-lo;
 const a=ringFlow[lo], b=ringFlow[hi], selected=ringFlow[near];
 if(typeof a==='number'&&typeof b==='number'&&b===a+1)originalDraw(a+dp);
 else if(typeof selected==='number')originalDraw(selected);
 else{
  coreNode.innerHTML='';copy.innerHTML='';art.innerHTML=holdFrame(selected);
  art.style.opacity=String(1-ease(Math.abs(k-near)*2));art.setAttribute('transform','');
  setControl(null);installMath(-1,false);refs.hidden=true;
 }
 if((typeof a!=='number'||typeof b!=='number')&&typeof selected==='number')art.style.opacity=String(1-ease(Math.abs(k-near)*2));
 document.querySelector('#stage').dataset.beat=near;
 document.querySelector('#stage').dataset.fraction=k.toFixed(6);
 if(Math.abs(k-near)<.0001&&lastDraw!==near){lastDraw=near;window.dispatchEvent(new CustomEvent('rings-beat',{detail:{index:near}}));}
}
function frame(now){
 if(paused){raf=0;return;}
 if(last===0)last=now;
 const r=clamp((now-last)/duration,0,1);
 q=lerp(start,goal,ease(r));draw(q);
 if(r<1){raf=requestAnimationFrame(frame)}else{q=goal;draw(q);raf=0}
}
function go(i,navigating=false){
 const v=clamp(Math.round(i),0,ringFlow.length-1);
 navi.update(v);
 goal=v;cancelAnimationFrame(raf); raf=0;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(q-v)>1.65 || Math.abs(q-v)<.0001){
  q=v;last=0;start=v;draw(q);return;
 }
 start=q;last=0;duration=Math.max(295,Math.min(800,Math.abs(q-v)*780));
 paused=false;raf=requestAnimationFrame(frame);
}
function pauseToggle(){
 paused=!paused;
 if(paused){cancelAnimationFrame(raf);raf=0;return;}
 if(q!==goal){start=q;last=0;duration=Math.max(260,Math.min(780,Math.abs(q-goal)*780));raf=requestAnimationFrame(frame);}
}
function replay(){
 if(q<.005){go(1);return;}
 const a=Math.max(0,Math.round(goal)-1),target=Math.round(goal);q=a;draw(q);go(target);
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,button,a'))return;
 if(['ArrowRight','ArrowDown',' ','PageDown'].includes(e.key)){e.preventDefault();go(goal===ringFlow.length-1?0:goal+1)}
 if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();go(goal-1)}
 if(e.key==='Home'){e.preventDefault();go(0)}
 if(e.key==='End'){e.preventDefault();go(ringFlow.length-1)}
 if(e.key.toLowerCase()==='p'){e.preventDefault();pauseToggle()}
 if(e.key.toLowerCase()==='r'){e.preventDefault();replay()}
});
window.RingsStage={go,get state(){return {q,goal,paused}},pause:pauseToggle,replay,beats,flow:ringFlow};
draw(0);
})();
