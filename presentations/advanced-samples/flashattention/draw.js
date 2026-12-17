((G)=>{
const O=G.FlashOps,A=G.BertTrace[0],B=G.BertTrace[1],Z=String.raw;
const white='#f2f0e9',muted='#bdbbb5',grey='#505653',teal='#86d8ca',yellow='#ffd54a',red='#fb967c',pink='#dcacd5';
const clip=(x)=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x);
const f=(v,n=2)=>Number.isFinite(v)?v.toFixed(n).replace(/^-/,'−'):'−∞';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const el=(tag,a,body)=>'<'+tag+Object.entries(a).filter(x=>x[1]!==undefined).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+(body===undefined?'/>' : '>'+body+'</'+tag+'>');
const txt=(x,y,s,n=32,c=white,anchor='start',weight=400,transform)=>el('text',{x,y,'font-size':n,fill:c,'text-anchor':anchor,'font-weight':weight,transform},esc(s));
const mid=(x,y,s,n=38,c=white)=>txt(x,y,s,n,c,'middle',600);
const num=(x,y,s,n=42,c=white)=>el('text',{x,y,'font-size':n,fill:c,'text-anchor':'middle',class:'tab'},esc(s));
const row=(x,y,x2,y2,c=grey,w=2)=>el('line',{x1:x,x2,y1:y,y2,stroke:c,'stroke-width':w,'stroke-linecap':'round'});
const rect=(x,y,w,h,fill,stroke,width=1)=>el('rect',{x,y,width:Math.max(0,w),height:Math.max(0,h),fill,stroke,'stroke-width':width,rx:3});
const dot=(cx,cy,r,fill,stroke,sw=1)=>el('circle',{cx,cy,r,fill,stroke,'stroke-width':sw});
const path=(d,fill,stroke,w=1.5)=>el('path',{d,fill,stroke,'stroke-width':w,'stroke-linejoin':'round','stroke-linecap':'round'});
const group=(x,alpha)=>el('g',{opacity:clip(alpha)},x);
const arrow=(x,y,x2,y2,c=yellow,w=3)=>{const dx=x2-x,dy=y2-y,n=Math.hypot(dx,dy)||1,u=dx/n,v=dy/n;return row(x,y,x2,y2,c,w)+path('M '+(x2-u*14+v*7)+' '+(y2-v*14-u*7)+' L '+x2+' '+y2+' L '+(x2-u*14-v*7)+' '+(y2-v*14+u*7),'none',c,w);};
const title=s=>mid(800,142,s,53);
const tile=(x,y,s,c,w=209)=>rect(x,y,w,86,'#1a2321',c,2.3)+mid(x+w/2,y+55,s,36,c);
const M=(latex,x,y,size=44,color=white,alpha=1)=>({latex,x,y,size,color,alpha:clip(alpha)});
const defs=el('defs',{},el('pattern',{id:'hatch',width:10,height:10,patternUnits:'userSpaceOnUse',patternTransform:'rotate(40)'},row(0,0,0,10,'#707b75',2))
 +el('radialGradient',{id:'ambient',cx:'76%',cy:'51%',r:'55%'},el('stop',{offset:0,'stop-color':'#183833'})+el('stop',{offset:'100%','stop-color':'#111111'})));
const out=(h,alt,math=[],lab=false,refs=false)=>({html:defs+h,alt,math:math.filter(m=>m.alpha>0),lab,refs});
const next=(a,i)=>clip((a-i)*2);
const data=(T)=>[T.scores[T.queryIndex],T.values.map(v=>v[1]),T.output[1]];
function bert(a){
 const n=A.tokens.length,r0=A.queryIndex,t=smooth(clip(a)),cov=1-t, labels=next(a,1),weight=next(a,2);
 const [s,v,o]=data(A),p=A.probabilities[r0],xx=k=>170+k*46.6;
 let h=group(rect(0,0,1600,900,'url(#ambient)'),cov);
 for(let r=n-1;r>=0;r--){
  const alpha=r===r0?1:cov**1.3;if(alpha<.005)continue;
  let h0='';
  for(let k=0;k<n;k++){
   const x=mix(899+k*18.2+(r-13)*7.1,xx(k),t),y=mix(421+(r-13)*15.7+(k-13)*4,390,t);
   const u=clip((A.scores[r][k]+7)/16),peak=r===r0&&k===r0;
   const c=peak?yellow:'rgb('+Math.round(32+95*u)+','+Math.round(57+148*u)+','+Math.round(55+114*u)+')';
   const w=mix(17,42,t),d=mix(13,35,t);
   h0+=path('M '+x+' '+y+' l '+w+' '+4*cov+' l '+8*cov+' '+d+' l '+(-w)+' '+(-4*cov)+' z',c,c,1.2);
  }
  h+=group(h0,alpha);
 }
 h+=group(txt(119,368,'How FlashAttention',78,white,'start',600)+txt(119,453,'Streams a Softmax',78,white,'start',600),cov**2.5);
 if(t>0)h+=group(txt(170,311,'Tiny BERT',27,teal)+txt(170,357,'Query: '+A.query,40,white,'start',600)+txt(1424,357,'Scaled dot products',28,muted,'end'),t);
 for(let k=0;k<n;k++){
  const x=xx(k)+20,y=459;
  if(labels>0&&((k%2===r0%2)||k===0))h+=group(txt(x,y,A.tokens[k],19,k===r0?yellow:muted,'start',400,'rotate(53 '+x+' '+y+')'),labels);
  if(weight>0)h+=group(rect(x-17,620-230*p[k],34,230*p[k],k===r0?yellow:teal),weight);
 }
 if(labels>0)h+=group(num(xx(0)+18,363,f(s[0]),27)+num(xx(r0)+18,365,f(s[r0]),26,yellow),labels);
 if(weight>0)h+=group(row(170,620,1425,620)+txt(170,675,'Softmax weight',31,teal)+num(xx(r0)+20,606-230*p[r0],f(p[r0]*100,1)+'%',29,yellow)
   +txt(1425,710,'Output coordinate 2',29,muted,'end')+txt(1425,765,f(o,6),43,white,'end',600),weight);
 return out(h,['Cover: oblique field of first-layer Tiny BERT attention logits.','The highlighted query row separates from the full heatmap.','Two logits as scaled dot products.','Softmax weights for the real first-head query shadow.'][Math.min(3,Math.round(a))]);
}
function vote(a){
 const [s,v,o]=data(A),d=O.dense(s,v),ii=[16,23,5],p=next(a,.24),q=next(a,1.28),prod=next(a,2.22),e=next(a,3.22);
 const tail=d.y-ii.reduce((x,j)=>x+d.p[j]*v[j],0);
 let h=title('The “shadow” query');
 const headers=['Key','Score','Share of total weight','Value','Contribution'];
 const xx=[272,501,797,1095,1359];
 headers.forEach((x,j)=>h+=group(mid(xx[j],308,x,27,muted),j<2?1:(j===2?p:j===3?q:prod)));
 h+=row(146,338,1460,338);
 for(let k=0;k<3;k++){
  const j=ii[k],y=406+k*112,c=j===A.queryIndex?yellow:teal;
  h+=mid(xx[0],y,A.tokens[j],36,c)+num(xx[1],y,f(s[j]),36,c);
  h+=group(rect(xx[2]-75,y-22,150,26,'#26312e',grey)+rect(xx[2]-75,y-22,150*d.p[j]*p,26,c)
    +num(xx[2],y+39,f(100*d.p[j],1)+'%',27,c),p);
  h+=group(num(xx[3],y,f(v[j],3),35,v[j]<0?pink:teal),q)+group(num(xx[4],y,f(d.p[j]*v[j],3),35,v[j]<0?pink:teal),prod);
 }
 h+=group(row(145,674,1460,674)+mid(386,746,'Other 24 keys',30,muted)+num(386,799,f(tail,3),36)
   +mid(1165,746,'Sum of all contributions',30,muted)+num(1165,799,f(o,3),46,yellow),e);
 return out(h,a<1?'The same three keys from the shadow query, before their normalized shares are shown.':
  a<2?'Shares are percentages of all 27 keys, not just these three.':
  a<3?'Now the signed value for each key is shown; consider which contributions will be negative.':
  a<4?'A key can score high and still contribute negatively because its value coordinate is negative.':
  'These three contributions plus the other 24 give the same output coordinate as before.');
}

function bars(s,labels,vals,units,scope,limit,cols=[pink,teal]){
 let h=title(s)+mid(800,208,scope,27,muted);
 for(let j=0;j<vals.length;j++){
  const y=355+136*j,c=cols[j%cols.length];
  h+=txt(430,y+15,labels[j],34,c,'end')+rect(473,y-28,720,64,'#232927',grey,1)+rect(473,y-28,720*vals[j]/limit,64,c)+num(1297,y+15,(vals[j]%1===0?String(vals[j]):String(vals[j]).replace(/^0\./,'0.')),36,c);
 }
 return h+txt(1297,275,units,25,muted,'middle');
}
function measure(a){
 const i=Math.min(3,Math.round(a)),v=[[66.6,75.2],[35.3,4.4],[35.1,11.7]];
 if(i===3){
  let h=title('More operations. Less time.')
   +mid(872,241,'Standard',32,muted)+mid(1229,241,'FlashAttention',32,teal)
   +row(291,272,1380,272,grey,2);
  const metric=['Attention operations','HBM read and write','Elapsed time'],unit=['GFLOPs','GB','ms'];
  for(let k=0;k<3;k++){
   const y=355+102*k;
   h+=txt(292,y,metric[k],34)+txt(660,y,unit[k],25,muted,'end')
     +num(872,y,f(v[k][0],1),39,white)+num(1229,y,f(v[k][1],1),39,teal)
     +row(292,y+32,1380,y+32,grey,1);
  }
  h+=mid(800,705,'A100 forward + backward; 1024 tokens, head size 64',30,muted)
     +mid(800,757,'16 heads, batch 64, key-padding mask, no dropout',27,muted);
  return out(h,'Independent redraw of published Figure 2 numbers: float operations rise, HBM transfers and time fall in this A100 comparison.');
 }
 return out(bars(['Attention operations','HBM read and write volume','Elapsed time'][i],['Standard','FlashAttention'],v[i],['GFLOPs','GB','ms'][i],'A100 attention, forward + backward',[85,40,40][i]),'The paper reports standard versus FlashAttention: '+v[i].join(' versus '));
}
const sToy=[0,0,Math.log(4),Math.log(4)],vToy=[0,2,8,10];
const toy=O.dense(sToy,vToy).y;
function local(a){
 const x=[441,619,979,1157],q=next(a,.5),trap=next(a,1.6),answer=next(a,3.1);
 let h=title('Can two local outputs be averaged?')+mid(530,216,'Tile A',31,teal)+mid(1067,216,'Tile B',31,pink)+row(362,240,698,240,teal)+row(900,240,1234,240,pink)+txt(289,342,'Score',29,muted,'end')+txt(289,430,'Value',29,muted,'end');
 for(let i=0;i<4;i++){const c=i<2?teal:pink;h+=rect(x[i]-64,288,128,166,'#172220',c,2)+num(x[i],342,i<2?'0':'ln 4',35,c)+num(x[i],429,vToy[i],39)+group(arrow(x[i],466,i<2?530:1067,514,c),q);}
 h+=group(num(530,586,'1',54,teal)+num(1067,586,'9',54,pink)+mid(800,561,'Local outputs',25,muted),q);
 h+=group(mid(620,688,'Mean of tiles',27,muted)+num(620,760,'5',57,red),trap);
 h+=group(mid(1002,688,'One softmax',27,muted)+num(1002,760,f(toy,1),57,yellow),answer);
 if(a>=2.62)h+=group(
    txt(425,634,'Mass from A',24,teal)+rect(573,615,63,20,teal)
    +txt(855,634,'Mass from B',24,pink)+rect(1003,615,252,20,pink),next(a,2.52));
 return out(h,a<3.2?'Four known scores and values: decide whether the two local averages can be averaged.':'Plain average gives 5; one softmax gives 7.4.');
}
function rebase(a){
 const t=smooth(clip(a-1)),w=mix(1,.25,t),proof=next(a,1.61),merged=next(a,3.29),cx=mix(548,1094,t);
 let h=txt(163,171,'Reference score',27,muted)+row(380,307,1260,307)+row(548,282,548,337,teal,4)+row(1094,282,1094,337,pink,4)+num(548,376,'0',31,teal)+num(1094,376,'ln 4',31,pink)+arrow(cx,207,cx,270);
 if(a>0&&a<2)h+=group(path('M 554 240 L 1066 240','none',yellow,2)+dot(1094,226,16,'none',yellow,2),Math.sin(Math.PI*a/2));
 for(let i=0;i<2;i++)h+=dot(531+i*31,255,10*Math.sqrt(w),teal)+dot(1078+i*31,255,10,pink);
 h+=txt(264,474,'Tile',28,muted)+mid(595,474,'Mass',28,muted)+mid(894,474,'Weighted sum',28,muted)+row(263,494,938,494);
 const render=(y,label,l,z,c)=>txt(264,y,label,34,c)+num(595,y,f(l),38,c)+num(894,y,f(z),38,c);
 h+=render(557,'A',2*w,2*w,teal)+render(623,'B',2,18,pink)+group(row(264,650,938,650)+render(721,'Combined',2.5,18.5,white),merged);
 if(a>2.56&&a<4)h+=group(txt(1040,622,'Both sums',24,muted)+row(1054,638,1146,638,yellow,2),next(a,2.55)*(1-merged));
 return out(h,'Reference moves from zero to ln 4. Tile A’s mass and weighted sum both shrink to a quarter.',[M(Z`e^{0-\ln 4}=\tfrac14`,1035,510,41,yellow,proof),M(Z`\frac{18.5}{2.5}=7.4`,1028,660,54,yellow,merged)]);
}
function proof(a){
 if(a>=3.55){const t=clip((a-3.55)/.45);return out(group(title('Change the partition. Keep the answer.')+tile(301,323,'A',teal,142)+tile(478,323,'B',pink,142)+tile(655,323,'C',muted,142)+arrow(828,363,1016,363)+tile(1040,323,'A ∪ B ∪ C',yellow,247),t),'Different groupings summarize the same union.',[M(Z`(A\oplus B)\oplus C=A\oplus(B\oplus C)`,368,522,53,yellow,t)]);}
 let h=title(a<1?'What must one tile retain?':'Before addition, use the same origin.');
 h+=txt(166,258,'Origin',30,muted)+txt(166,381,'Mass',30,muted)+txt(166,505,'Weighted sum',30,muted)+group(row(165,573,1438,573),next(a,.9));
 return out(h,'For each tile: a reference max, scalar mass, and weighted value vector. Multiply both sums by the shift factor.',[
 M(Z`m_A=\max_{j\in A}s_j`,423,220,46,teal),
 M(Z`\ell_A=\sum_{j\in A}e^{s_j-m_A}`,423,339,46,teal),
 M(Z`\mathbf z_A=\sum_{j\in A}e^{s_j-m_A}\mathbf v_j`,423,462,46,teal),
 M(Z`m=\max(m_A,m_B)`,167,608,41,yellow,next(a,.95)),
 M(Z`\alpha=e^{m_A-m},\quad\beta=e^{m_B-m}`,791,608,41,yellow,next(a,1.5)),
 M(Z`(\ell,\mathbf z)=\alpha(\ell_A,\mathbf z_A)+\beta(\ell_B,\mathbf z_B)`,164,719,42,white,next(a,2.35)),
 M(Z`\mathbf o=\mathbf z/\ell`,1214,717,40,yellow,next(a,2.4))
 ]);
}


function lab(a,ctx){
 const [s,v,o]=data(A), q=O.scan(s,v,ctx.tile,ctx.reverse),x=162,dx=46.9,s0=Math.min(...s),sn=Math.max(...s)-s0;
 let h=title('The same model row, cut differently')+txt(165,228,'Query: '+A.query,35,teal)+txt(1425,228,'27 keys',25,muted,'end')
  +row(x,360,1424,360)+row(x,593,1424,593);
 for(let i=0;i<s.length;i++){
   const xx=x+i*dx,b=Math.floor(i/ctx.tile),c=b%2?pink:teal,y=372-114*(s[i]-s0)/sn;
   h+=rect(xx,251,dx-3,126,'none',c,i%ctx.tile===0?2:.65)+dot(xx+22,y,5,c)+dot(xx+22,593-34*Math.tanh(v[i]),4,muted);
   if(i===A.queryIndex)h+=dot(xx+22,y,12,'none',yellow,2.3);
 }
 h+=txt(x,431,'Scores',25,muted)+txt(x,636,'Value coordinate 2',25,muted);
 if(a>=.62)h+=group(mid(739,449,'Dense',27,muted)+num(739,499,f(o,6),34)+mid(1007,449,'Merged',27,muted)+num(1007,499,f(q.y,6),34,teal)+mid(1301,449,'Mean of tiles',27,muted)+num(1301,499,f(q.avg,6),34,red),next(a,.53));
 if(a>=1.52)h+=group(arrow(ctx.reverse?1420:185,552,ctx.reverse?187:1420,552,teal,2)+txt(1442,754,'CPU replay (float64)',22,muted,'end'),next(a,1.47));
 return out(h,'Real BERT query under '+ctx.tile+' keys per tile. Compare dense, exact merged, and the mean of normalized tile outputs.',[],a>=1);
}
function kernel(a){
 const i=Math.min(3,Math.round(a)),[s,v]=data(A),trace=O.scan(s,v,6),nb=trace.order[2],prior=trace.states[2],until=trace.states[3];
 let h=title('One loop of Triton’s fused kernel')+txt(155,220,'Triton v3.4.0',27,muted)+txt(1440,220,'Scalar CPU replay',27,muted,'end');
 const names=['QKᵀ','exp₂','PV','Divide'],lines=['65','74–77','82–87','209–211'];
 for(let k=0;k<4;k++){
  const x=171+k*323,c=k===i?yellow:(k<i?teal:muted);
  h+=rect(x,323,241,118,'#182322',c,k===i?3:1)+mid(x+120,380,names[k],39,c)+mid(x+120,425,(k===0?'Line ':'Lines ')+lines[k],22,muted);
  if(k<3)h+=arrow(x+254,382,x+306,382,k===i?yellow:grey);
 }
 if(i===0)h+=mid(800,573,'Tile 3 maximum (log₂ coordinates)',33,muted)+num(800,677,f(nb.m/Math.LN2,6),53,teal);
 if(i===1)h+=mid(800,573,'Scale old state to the new origin',33,muted)+num(800,677,f(Math.exp(prior.m-until.m),6),53,yellow);
 if(i===2)h+=mid(610,573,'Updated mass',33,muted)+num(610,677,f(until.l,6),53,teal)+mid(1012,573,'Updated weighted sum',33,muted)+num(1012,677,f(until.z,6),53,pink);
 if(i===3)h+=mid(800,573,'Weighted sum ÷ mass after all tiles',33,muted)+num(800,677,f(trace.y,6),53,yellow);
 return out(h,'Symbols from a pinned official Triton implementation plus independently computed real model trace states.');
}
function matrix(x,y,n,d,c){let h=rect(x,y,n*d,n*d,'#202925',c,1.7);for(let i=1;i<n;i++)h+=row(x+d*i,y,x+d*i,y+n*d,c,.7)+row(x,y+d*i,x+n*d,y+d*i,c,.7);return h;}
function io(a){
 if(a>=3.55){
   const xs=[254,608,961,1315],n=1024,tiles=[64,128,256,512];
   let h=title('What does a larger tile buy?')+mid(800,218,'Passes over Q, schedule model with 1024 tokens',29,muted);
   const y=568;
   for(let i=0;i<tiles.length;i++){
    const x=xs[i],passes=Math.ceil(n/tiles[i]);
    h+=row(x-75,y+1,x+75,y+1,grey,2)+mid(x,y+52,String(tiles[i]),32,muted);
    for(let j=0;j<passes;j++)h+=rect(x-48,y-13*(j+1),96,9,teal);
    h+=num(x,y-13*passes-17,String(passes),38,white);
   }
   h+=mid(800,678,'Key/value tile width',29,muted)
     +mid(800,744,'Published A100 runtime barely fell above 256.',34,white);
   return out(group(h,next(a,3.5)),'Model-level passes over Q are 16, 8, 4, 2. Published A100 block sweep runtime flattened beyond 256; no measured curve is recreated.');
 }
 if(a>=2.57){
  const h=title('Three costs. Three scaling claims.')+txt(173,304,'Dense FLOPs',33)+txt(173,452,'Extra global storage',33)+txt(173,601,'HBM transfers',33)+txt(1426,742,'2022 model, d ≤ M ≤ Nd',25,muted,'end');
  return out(h,'Arithmetic stays quadratic. Extra storage is linear. Traffic depends on available SRAM.',[M(Z`\Theta(N^2d)`,640,253,48),M(Z`O(N)\text{ beyond inputs and output}`,640,401,46,teal),M(Z`\Theta\!\left(\frac{Nd}{M}\right)\Theta(Nd)=\Theta\!\left(\frac{N^2d^2}{M}\right)`,640,545,42,yellow)]);
 }
 const t=smooth(clip(a-1)),move=smooth(clip(a-1));
 let h=title('What crosses the memory boundary?')+txt(165,229,'GPU global memory',31,muted)+row(139,406,1451,406,grey,3)+txt(165,735,'On-chip workspace',31,muted);
 h+=group(matrix(586,213,6,23,pink)+matrix(874,213,6,23,teal)+mid(655,187,'Scores',26,pink)+mid(943,187,'Weights',26,teal)
 +group(arrow(589,477,589,347,pink)+arrow(720,347,720,477,pink)+arrow(875,477,875,347,teal)+arrow(1008,347,1008,477,teal),next(a,.31)),1-t);
 h+=group(arrow(420,326,579,487,pink,4)+arrow(1060,482,1214,326,teal,4)+mid(422,281,'Q, K, V',32,pink)+mid(1219,281,'Output',32,teal),t);
 h+=rect(508,492,629,119,'#1b2724',teal,2)+mid(822,570,a<1.5?'Separate kernels':'Fused tile',43,a<1.5?white:teal);
 if(t>0) h+=group(row(550,683,1091,683,teal,2)+rect(mix(550,1000,move),633,84,31,'#1c2a28',yellow,2),t);
 return out(h,a<1?'Materialized score and probability arrays make four trips.':'Each score tile and its weights are consumed on chip. Inputs and final output still cross the boundary.');
}
function decode(a){
 const [s,v]=data(A),d=O.dense(s,v),scan=O.scan(s,v,9);
 const p=next(a,.27),q=next(a,1.3),hold=1-next(a,2.4);
 if(a>=2.89){
  const model=bars('When the unit of work is one query',['FlashAttention 2','Flash-Decoding'],[529.2,56.4],
    'µs','Authors’ decoding-attention benchmark: batch 8, 8,192 keys',550,[muted,teal]);
  return out(group(model+mid(800,745,'Kernel timing, not end-to-end generation speed',29,muted),clip((a-2.89)/.11)),
   'Flash-Decoding benchmark: 529.2 versus 56.4 microseconds, the reported batch-8 and 8,192-key comparison.');
 }
 let h=title('One query can hand work to several blocks.');
 for(let k=0;k<3;k++){
  const x=138+k*446,c=q>0?[teal,teal,pink][k]:muted,b=scan.blocks[k],w=Math.exp(b.m+Math.log(b.l)-d.logZ);
  h+=rect(x,247,411,115,'#202b28',c,2)+mid(x+205,298,'Keys '+(1+9*k)+'–'+(9+9*k),33,c);
  for(let j=0;j<9;j++){const key=j+k*9;h+=dot(x+66+j*35,331,key===A.queryIndex?9:7,key===A.queryIndex?white:c);}
  h+=group(mid(x+205,419,'Block output',25,muted)+num(x+205,473,f(b.z/b.l,3),49,c),p*hold);
  h+=group(rect(x+55,529,300,27,'#29332f',grey)+rect(x+55,529,300*w*q,27,c)+
   mid(x+205,609,f(w*100,1)+'% of total weight',28,k===1?yellow:c),q*hold);
 }
 h+=group(mid(800,716,'One global output',31,muted)+num(800,781,f(scan.y,6),53,yellow),q*hold);
 return out(group(h,hold),a<1?'Split the same checkpoint query over three groups of nine keys. No local output is shown yet.':
  a<2?'Local averages are displayed; the groups are the same size but each has a different share of the normalizer.':
  'The checkpoint row is a CPU algebra replay, not an autoregressive benchmark. The merge gives the real dense output.');
}

function back(a){
 const [s,v]=data(A),dense=O.dense(s,v),js=[12,13,14,15,16,17];
 let h=title('What is enough to replay a tile?')+txt(171,272,'Stored for this row',29,muted)+txt(847,272,'Recovered per key',29,muted);
 h+=txt(172,544,'Dense',32,muted)+txt(172,694,'Replay',32,muted);
 const tt=next(a,.42),rr=next(a,1.16);
 for(let i=0;i<6;i++){const x=458+i*161,k=js[i],p=dense.p[k],r=Math.exp(s[k]-dense.logZ);
  h+=group(row(x-48,562,x+48,562)+num(x,475,f(p,4),27)+rect(x-25,562-70*Math.sqrt(p),50,70*Math.sqrt(p),teal),tt)
  +group(row(x-48,713,x+48,713)+num(x,628,f(r,4),27)+rect(x-25,713-70*Math.sqrt(r),50,70*Math.sqrt(r),pink),rr);}
 return out(h,'Keep a single row log-normalizer. Recompute scores, then recover each of its attention weights.',[M(Z`L=m+\ln\ell`,171,304,57,teal),M(Z`P_j=e^{s_j-L}`,847,304,57,pink,next(a,.32))]);
}
function mask(a){
 if(a>=2.57)return out(title('An empty shard leaves the state unchanged.')
  +mid(800,644,'Skip the subtraction when both origins are −∞.',35,white)
  +mid(800,739,'For an entirely masked row, FlashAttention returns zero.',31,muted),
 'Empty plus empty is empty. Skip before subtracting negative infinity from negative infinity. The final zero for a fully masked row is the library policy.',[
  M(Z`\varnothing:(-\infty,0,\mathbf 0)`,188,327,52,white),
  M(Z`A\oplus\varnothing=A`,827,324,50,teal),
  M(Z`\varnothing\oplus\varnothing=\varnothing`,817,446,50,yellow)]);
 let h=title('Which queries have no eligible key?')+mid(637,240,'Key 1',31,muted)+mid(787,240,'Key 2',31,muted);
 const t=next(a,.36),t2=next(a,1.34);
 for(let i=0;i<5;i++){
  const y=280+82*i;
  h+=txt(541,y+42,'Query '+(i+1),27,muted,'end');
  for(let j=0;j<2;j++){const x=588+j*149,valid=j<=i-3;
   h+=rect(x,y,99,60,'#202724',grey,1.8)+group(rect(x,y,99,60,valid?'#254841':'url(#hatch)',valid?teal:grey,1.8)+(valid?dot(x+49,y+31,11,teal):''),t);
  }
  h+=group(num(1074,y+41,i<3?'0':i===3?'3':'0.5',37,i<3?yellow:white),t2);
 }
 h+=group(mid(1074,241,'Output',30,muted)+mid(800,750,'Equal valid scores; values 3 and −2',29,muted),t2);
 return out(h,'5 query rows, 2 key columns; bottom-right alignment. Figure follows the documented FlashAttention causal mask.');
}
function fp(a){
 if(a>=2.55){let h=bars('Precision can change the result',['Baseline FP8','FlashAttention-3 FP8'],[.024,.0091],'RMSE','NeurIPS 2024: error against FP64 on synthetic outliers',.026);
 return out(h+mid(800,744,'Per-tensor scaling vs block scaling plus incoherent processing',27,muted),'FA3 authors’ FP8 error comparison for one specified synthetic outlier distribution.');}
 let h=title('Can the merge order change the bits?')+mid(800,215,'Equal scores, float32 accumulator',29,muted);
 return out(h+group(mid(800,723,'Divide both by the same mass: 3.',30,muted),next(a,1.4)),'One ordering loses a one during float32 accumulation; cancelling first preserves it.',[
 M(Z`(2^{24}+1)-2^{24}`,251,318,66),M(Z`(2^{24}-2^{24})+1`,250,513,66),
 M(Z`\to\ `+O.fp32([2**24,1,-(2**24)]),1100,326,60,red,next(a,.45)),M(Z`\to\ `+O.fp32([2**24,-(2**24),1]),1100,520,60,yellow,next(a,1.4))]);
}
const rr=[0,2,10],rv=[1,5,7],strict=O.rebase2(rr,rv,0),defer=O.rebase2(rr,rv,8);
function latest(a){
 if(a>=3.57){
  const h=bars('Does skipping corrections help?',['Always rescale','Conditional rescale'],[3.205,2.847],'ms','B200 causal forward, 32,768 tokens, 16 heads, head size 128',3.55);
  return out(h+mid(800,718,'Matched ablation, FlashAttention-4 authors',28,muted),'The MLSys 2026 paper measured 3.205 ms with always-rescale and 2.847 ms for the default configuration in this B200 case.');
 }
 if(a>=2.52){
  const h=bars('What becomes the bottleneck?',['Tensor cores','Shared memory','Exponentials'],[1024,768,1024],'Cycles','Analytic Blackwell forward model: 128 × 128 × 128 tile',1200,[teal,muted,yellow]);
  return out(h+mid(800,772,'Overlapping resource costs, not serial time',24,muted),'MLSys 2026 Table 1: tensor core and exponential units both cost 1024 modeled cycles.');
 }
 let h=title('Must the origin move at every new maximum?')+txt(166,278,'Log₂ score',31,muted)+txt(166,385,'Exact max',31,muted)+txt(166,486,'Delayed origin',31,muted);
 const t=next(a,.5),t2=next(a,1.51);
 for(let j=0;j<3;j++){
  const x=530+298*j,w=j===2?t2:1;
  h+=group(num(x,278,rr[j],51)+row(x-83,312,x+83,312,grey,2)+group(num(x,385,strict[j].r,49,pink)+num(x,486,defer[j].r,49,teal),t),w);
 }
 h+=group(mid(800,563,'The numerator and denominator keep the same origin.',32,muted),t);
 return out(h,'Delay the first rebase and then rescale on a big enough jump. The exact ratio is unchanged.',[
 M(Z`s_{\rm tile}-r>8`,475,665,50,yellow,t),M(Z`\frac{7189}{1029}`,1110,637,56,white,t2)]);
}
function transfer(a){
 const t=clip((a-.75)/.25),r=next(a,1.5),visible=1-next(a,.23);
 const one=O.merge({m:6,l:2,z:6},{m:8,l:1,z:-1},2);
 const two=O.merge({m:6,l:2,z:6},{m:8,l:1,z:-2},2);
 if(a<.76){
  let h=title('Compare two rows from their shard summaries.');
  const xx=[307,525,759,1006,1264], rows=[['A','6','2','6','6'],['B','8','1','−1','−2'],['C','−∞','0','0','0']];
  let hold=mid(1067,234,'Weighted sum',29,muted)+row(898,247,1352,247,grey,2);
  ['Shard','Origin (log₂)','Mass','Row I','Row II'].forEach((v,k)=>hold+=mid(xx[k],300,v,29,muted));
  for(let i=0;i<3;i++){
    const y=379+82*i,c=[teal,pink,muted][i];
    hold+=rect(221,y-47,1170,68,'#192320',c,1.3);
    rows[i].forEach((v,k)=>hold+=num(xx[k],y,v,38,i===1&&k===4?yellow:c));
  }
  hold+=mid(800,664,'Find the origin, scales, mass, and both weighted sums.',34,white);
  h+=group(hold,visible);
  return out(h,'Before reveal: both rows use the same origins and masses. Only shard B changes from −1 to −2. Find the shared origin, scale factors, total mass, and both weighted sums.');
 }
 let h=title('Compare two rows from their shard summaries.');
 h+=group(row(211,235,1382,235,grey,2)+mid(326,216,'Shared origin (log₂)',29,muted)
    +mid(675,216,'Scale A',29,teal)+mid(993,216,'Scale B',29,pink)+mid(1286,216,'Total mass',29,muted)
    +num(326,311,String(one.m),53,yellow)+num(993,311,'1',52,pink)
    +row(800,381,800,721,grey,2)+mid(461,418,'Row I',33,teal)+mid(1145,418,'Row II',33,pink),t);
 h+=group(mid(800,750,'Mean of local outputs would give +1 and +0.5.',28,red),r);
 return out(h,a<1.55?'Rebase A by one quarter; B stays at scale one. Both masses are 1.5. The two weighted sums are +0.5 and −0.5.':'Divide the signed weighted sums by 1.5. The outputs are +1/3 and −1/3 even though the local averages are both positive.',[
  M(Z`2^{6-8}=\tfrac14`,558,267,41,teal,t),
  M(Z`\tfrac14(2)+1=`+f(one.l,1),1124,269,38,white,t),
  M(Z`\tfrac14(6)-1=+\tfrac12`,315,463,51,teal,t),
  M(Z`\tfrac14(6)-2=-\tfrac12`,988,463,51,pink,t),
  M(Z`\frac{+1/2}{1.5}=+\frac13`,320,588,52,yellow,r),
  M(Z`\frac{-1/2}{1.5}=-\frac13`,993,588,52,yellow,r)]);
}
const refs=()=>out('','Navigable source references and data credits.',[],false,true);
G.FlashRender={bert,vote,measure,local,rebase,proof,lab,kernel,io,decode,back,mask,fp,latest,transfer,refs};
})(globalThis);

