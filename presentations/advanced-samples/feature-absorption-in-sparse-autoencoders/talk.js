(() => {
'use strict';
const q=s=>document.querySelector(s), stage=q('#stage'), art=q('#art'), math=q('#math'), widgets=q('#widgets'), refs=q('#sources'), D=window.SAE_DATA;
const C={bg:'#111923',ink:'#f6ead2',soft:'#b5c4ce',teal:'#71dac8',pink:'#ffa6ba',gold:'#ffda56',red:'#ff8879',rule:'#465b67',dark:'#203442',off:'#7494a0',white:'#fff7e8'};
const ESC=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const clamp=x=>Math.min(1,Math.max(0,x)), mix=(x,y,t)=>x+(y-x)*t, ease=t=>clamp(t)**2*(3-2*clamp(t));
const steps=[20,40,80,160], big=[4096,16384], fmt=n=>n.toLocaleString('en-US'), pc=(x,n=2)=>(100*x).toFixed(n)+'%', pp=(a,b,n=2)=>(b-a>=0?'+':'−')+(Math.abs(b-a)*100).toFixed(n)+' pp';
const row=(l,k,w)=>D[l+'-'+k+'-'+w], pair=(l,k)=>big.map(w=>row(l,k,w));
const entry=(r,c)=>r.letters.find(z=>z[0]===c), rate=(r,c)=>{const z=entry(r,c);return z?z[1]/z[2]:null};
function common(l,k){const [a,b]=pair(l,k);const keys=a.letters.map(o=>o[0]).filter(x=>entry(b,x));return {n:keys.length,a:keys.reduce((s,x)=>s+rate(a,x),0)/keys.length,b:keys.reduce((s,x)=>s+rate(b,x),0)/keys.length,keys}}
const repo='https://huggingface.co/datasets/adamkarvonen/sae_bench_results/tree/df79f6a0b6f43b1c3dc9c913b9964aa6c4d141f7';
const src={
 pythia:['Biderman et al., ICML 2023, §2 and Table 1: Pythia model suite and training checkpoints','https://proceedings.mlr.press/v202/biderman23a.html'],
 topk:['Gao et al., ICLR 2025: TopK sparse coding and reconstruction scaling','https://arxiv.org/abs/2406.04093'],
 artifact:['Karvonen et al., author-released SAEBench result archive\nPythia-70M, pinned result revision',repo],
 core:['SAEBench, core metric runner\nExact commit for archived reconstruction','https://github.com/adamkarvonen/SAEBench/tree/ff0beda5911d563f6a62da07fda7aa52c1705148/evals'],
 get:['SAEBench, archived eligibility and aggregation\nfeature_absorption.py and main.py, exact result commit','https://github.com/adamkarvonen/SAEBench/tree/5039e5e809a8aef3c74ede3cbc2d9ab01672edee/evals/absorption'],
 gate:['SAEBench, archived activation and projection gates\nFeatureAbsorptionCalculator._is_absorption','https://github.com/adamkarvonen/SAEBench/blob/5039e5e809a8aef3c74ede3cbc2d9ab01672edee/evals/absorption/feature_absorption_calculator.py#L117-L142'],
 ch:['Chanin et al., A is for Absorption\nNeurIPS 2025, §4.3 and Appendix A.6','https://arxiv.org/html/2409.14507v4#S4.SS3'],
 bench:['Karvonen et al., SAEBench\nICML 2025, §3 and Appendix B','https://proceedings.mlr.press/v267/karvonen25a.html'],
 new:['Karvonen et al., updated absorption score\nFractional and multiple latent contributions','https://arxiv.org/html/2503.09532#A2'],
 abs:['Zhu, Khalili and Zhu, AbsTopK\nICLR 2026, signed TopK codes','https://proceedings.iclr.cc/paper_files/paper/2026/hash/527360cae239e340eb056e32b01f1caf-Abstract-Conference.html'],
 hi:['Zhang et al., HiPACE (2026 preprint)\nFamily geometry and Appendix M failed instance proxy','https://arxiv.org/html/2609.29551v1#A13']
};
const originalPlan=[
['tape','Title',[src.artifact]],['tape','Carry the P trace',[]],['tape','Find the comparison',[]],['tape','Dictionary size and budget',[]],
['recon','Measure reconstruction',[src.core]],['recon','Two reconstructions',[]],['recon','Better global fit',[]],
['geo','One vector, two coordinates',[]],['geo','Two nonzero coefficients',[]],['geo','A fused decoder ray',[]],['geo','The parent signal survives',[]],['geo','Missed named latent',[src.ch]],['geo','When a ray misses',[]],['geo','The price of an active latent',[]],['geo','Held geometric decision',[]],
['protocol','Probe-positive cases',[src.get]],['protocol','The named set misses',[]],['protocol','A replacement contribution',[src.gate]],['protocol','What this test counts',[]],
['letter','One matched letter',[src.artifact]],['letter','P result',[]],['letter','Does Q behave the same way?',[]],['letter','Q counterexample',[]],
['scan','Equal-letter aggregation',[]],['scan','Matched width pair',[]],['scan','Change only the active budget',[]],['scan','Same 24 letters',[]],['scan','Layer 4 prediction',[]],['scan','Layer reversal',[]],['transfer','Which letters moved?',[]],
['modern','Whose absorption test?', [src.bench,src.new]],['modern','What recent work changes',[src.abs,src.hi]],['end','The same P mark',[]],['refs','References and credits',[]]];
const more={
 34:['added','The same budget',[src.pythia,src.topk,src.artifact]],
 35:['added','Same output, different route',[src.ch,src.topk]],
 36:['added','Compare flags with denominators',[src.artifact,src.get]],
 37:['added','A different average answers a different question',[src.artifact,src.get]],
 38:['added','Which claim did the benchmark test?',[src.ch,src.bench]]
};
const order=[0,1,2,3,34,4,5,6,7,8,9,10,35,11,12,13,14,15,16,17,18,19,20,21,22,36,23,24,25,26,27,28,29,37,30,31,38,32,33];
const plan=order.map(i=>originalPlan[i]??more[i]);
const nav=ProjectionControls.mount({count:plan.length,goTo:i=>go(i,true),replayAtEnd:true});
q('.projection-seek input').dataset.guilloche='off';
const outside=q('#viewport');
function size(){stage.style.setProperty('--zoom',Math.min(outside.clientWidth/1280,outside.clientHeight/720));}
addEventListener('resize',size);size();
const T=(x,y,v,sz=32,col=C.ink,anc='start',w=400,more='')=>`<text x="${x}" y="${y}" fill="${col}" font-size="${sz}" font-weight="${w}" text-anchor="${anc}" ${more}>${ESC(v)}</text>`;
const L=(x,y,a,b,c=C.rule,w=1,d='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" ${d?'stroke-dasharray="'+d+'"':''}/>`;
const B=(x,y,w,h,f=C.dark,r=0,s='',v=1)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" ${s?'stroke="'+s+'" stroke-width="2"':''} opacity="${v}"/>`;
const O=(x,y,r,c,st='',more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st?'stroke="'+st+'" stroke-width="2"':''} ${more}/>`;
const F=(s,o=1)=>o<=0.000001?'':`<g opacity="${clamp(o)}">${s}</g>`;
const title=(s,y=95)=>T(86,y,s,51,C.ink,'start',600);
const call=(s,col=C.ink)=>T(640,644,s,33,col,'middle',600);
const small=(x,y,v)=>T(x,y,v,21,C.soft);
const glyph=(x,y,v,sz=25,col=C.ink)=>T(x,y,v,sz,col,'middle',600);
const is= (u,a,b)=>Math.abs(u-a)<0.00001||Math.abs(u-b)<0.00001;
const tween=(v,a,b)=>ease((v-a)/(b-a));
const colorAt=(v,max=.7)=>v===null?'#233847':`rgb(${Math.round(36+175*Math.min(1,v/max))},${Math.round(57+103*Math.min(1,v/max))},${Math.round(66+11*Math.min(1,v/max))})`;
const selectedX={layer:3,k:20,w:16384,c:'p'};
const cols='abcdefghijklmnopqrstuvwxyz'.split('');
const tRows=[[3,20],[3,40],[3,80],[3,160],[4,20],[4,40],[4,80],[4,160]];
const fitPct=(x)=>pc(x,2);
let cur=0, goal=0, at=0, anim=0, paused=false, initial=0, start=0, duration=0, renderedKey='', texKey='', angle=30, cost=.35, kidx=0;
const rm=matchMedia('(prefers-reduced-motion:reduce)');
const EQ=(s)=>({tex:s});
function tape(v){
 const f=tween(v,0,1), sc=mix(.97,1.38,f), x=mix(934,640,f), y=mix(335,306,f), seen=tween(v,1,2), labels=tween(v,2,3), width=17.5, dy=30;
 let s='';
 for(let j=0;j<8;j++){
  const [l,k]=tRows[j],a=pair(l,k);
  for(let p=0;p<2;p++){
   const rr=a[p],y0= (j-3.5)*dy + (p?7:-7);
   for(let ci=0;ci<cols.length;ci++){
    const c=cols[ci],z=rate(rr,c),x0=(ci-12.5)*width, isP=j===0&&c==='p', dim=(v>=1)?mix(1,isP?1:.48,seen):1;
    const mark=B(x0-6.15,y0-5,12.3,10,colorAt(z),1.8,'',dim);s+=isP&&p===1?mark.replace('<rect','<rect data-origin-p="true"'):mark;
    if(isP&&p===1)s+=`<circle cx="${x0}" cy="${y0}" r="9" fill="none" stroke="${C.gold}" stroke-width="1.8" opacity="${seen}"/>`;
   }
  }
 }
 let appear=F(T(92,216,'Feature Absorption',67,C.ink,'start',600)+T(92,296,'in Sparse',60,C.ink,'start',600)+T(92,367,'Autoencoders',60,C.ink,'start',600),1-tween(v,0,.33));
 const px=x+(15-12.5)*width*sc, py=y+(-3.5*dy+7)*sc;
 appear+=F(L(px+18,py,px+75,py-24,C.gold,2)+T(px+86,py-27,'P',28,C.gold,'start',600),seen);
 appear+=F(T(640,85,'Two dictionary widths',47,C.ink,'middle',600)+T(300,538,'Pythia-70M',27,C.teal)+T(300,580,'Layer 3, 20 active',28,C.ink)+T(789,538,'Upper row: 4,096 slots',27,C.pink)+T(789,580,'Lower row: 16,384 slots',27,C.teal),labels);
 return `<g transform="translate(${x} ${y}) scale(${sc})">${s}</g>`+appear;
}
function recon(v){const rr=pair(3,20), anim=tween(v,4,5), annotate=tween(v,5,6);
 let s=title('Reconstruct the model’s vector')+T(86,151,'Same layer and active budget',27,C.soft);
 s+=L(294,498,1110,498,C.rule,2);
 for(const tick of [0,.25,.5,.75,1]){const x=294+816*tick;s+=L(x,492,x,506,C.soft,2)+glyph(x,536,(100*tick)+'%',21,C.soft);}
 for(let i=0;i<2;i++){const col=i?C.teal:C.pink,y=261+i*114;s+=T(87,y+13,fmt(rr[i].width)+' slots',30,col)+B(294,y,816,26,C.dark,8);s+=B(294,y,816*rr[i].rv*anim,26,col,8);
 s+=F(T(304+816*rr[i].rv,y+13,fitPct(rr[i].rv),30,col,'start',600),Math.min(anim,annotate));}
 if(v>=5.1)s+=F(call('Explained variance rises.'),annotate);
 return {s,m:v<4.85?String.raw`1-\dfrac{\lVert x-\hat{x}\rVert^2}{\lVert x-\bar{x}\rVert^2}`:''};
}
function arrow(x,y,dx,dy,col,w=5){const an=Math.atan2(dy,dx), a=x+dx,b=y+dy;return L(x,y,a,b,col,w)+`<path fill="${col}" d="M${a} ${b}l${-15*Math.cos(an-.45)} ${-15*Math.sin(an-.45)}L${a-15*Math.cos(an+.45)} ${b-15*Math.sin(an+.45)}Z"/>`;}
function geo(v){
 const held=v>=12, a=held?1.2:.75, th=held?angle:Math.atan(a)*180/Math.PI, r=th*Math.PI/180, h=Math.cos(r)+a*Math.sin(r), pj=h*Math.cos(r), qj=h*Math.sin(r), res=(a*Math.cos(r)-Math.sin(r))**2;
 const xy=[295,432], z=held?141:193, gx=n=>xy[0]+n*z, gy=n=>xy[1]-n*z;
 const v8=tween(v,7,8), v9=tween(v,8,9), v10=tween(v,9,10), v11=tween(v,10,11), split=held?0:1-tween(v,8,9), cue=held?1:v9;
 let s=title(held?(v>=14?'Which code is cheaper?':'A tilted candidate ray'):(v<9?'The same vector':'A different sparse code'))+L(gx(0),gy(0),gx(1.78),gy(0),C.rule,2)+L(gx(0),gy(0),gx(0),gy(1.58),C.rule,2);
 s+=T(gx(1.7),gy(0)+29,'parent',24,C.soft,'end')+T(gx(0)-19,held?gy(1.55):160,'subtype',24,C.soft,'end');
 s+=O(gx(1),gy(a),7,C.teal)+T(gx(1)+18,gy(a)-22,held?'x = (1, 1.2)':'x = (1, 0.75)',28,C.teal,'start',600);
 s+=F(arrow(gx(0),gy(0),z,0,C.pink)+arrow(gx(1),gy(0),0,-z*a,C.pink)+T(782,217,'Parent + subtype',37,C.pink)+T(782,274,'2 nonzero coefficients',28,C.ink),v8*split);
 s+=F(L(gx(0),gy(0),gx(1.67*Math.cos(r)),gy(1.67*Math.sin(r)),C.gold,3,'7 7')+arrow(gx(0),gy(0),z*pj*cue,-z*qj*cue,C.gold)+O(gx(pj),gy(qj),6,C.gold),cue);
 if(!held){
   s+=F(T(784,230,'One fused decoder direction',34,C.gold)+T(784,280,'1 nonzero coefficient',28,C.ink),v9);
   s+=F(L(gx(pj),gy(qj),gx(pj),gy(0),C.teal,2,'5 6')+glyph(gx(pj),gy(0)+46,'1',24,C.teal)+T(784,338,'Parent projection = 1',29,C.teal),v10);
   return {s,m:v>=9.6&&v<10.8?'(1.25)(0.8)=1':v>=10.8?String.raw`x=1e_{\mathrm{parent}}+0.75e_{\mathrm{subtype}}=1.25d`:'',call:v>=10.9?'The parent signal survives with its latent off.':''};
 }
 s+=L(gx(pj),gy(qj),gx(1),gy(a),C.red,4,'6 5')+T(792,218,'Squared residual',34,C.red)+T(792,275,res.toFixed(3),48,C.ink,'start',600);
 if(v>=13)s+=T(792,350,'Price per active latent',29,C.soft)+T(792,393,cost.toFixed(2),37,C.gold,'start',600);
 if(v>=14){const exact=2*cost,fused=res+cost, win=exact<fused?'Two axes':fused<exact?'One ray':'Tie';s+=T(730,464,'Two axes '+exact.toFixed(3),28,C.pink)+T(983,464,'One ray '+fused.toFixed(3),28,C.teal)+T(876,508,win==='Tie'?'Tie':win+' wins',35,C.gold,'middle',600);}
 return {s,m:v<12.9?String.raw`x_\perp=\alpha\cos\theta-\sin\theta`:v<13.9?String.raw`J=\lVert x-\hat{x}\rVert^2+\lambda\lVert a\rVert_0`:'',call:''};
}
function protocol(v){
 let s=title('When does the archived test flag a case?');
 const labels=[['Residual probe is right','True positive for this letter'],['Selected set predicts no','And the named latents are off'],['Another decoder carries it','Cosine ≥ .025; projection share ≥ 40%']];
 for(let j=0;j<3;j++){
  const o=j===0?1:tween(v,14+j,15+j);const y=220+130*j, col=[C.teal,C.pink,C.gold][j];
  s+=F(O(113,y,22,C.dark,col)+glyph(113,y,j+1,20,col)+T(160,y,labels[j][0],38,col,'start',600)+T(735,y,labels[j][1],26,C.ink),o);
  if(j<2)s+=F(L(113,y+25,113,y+105,C.rule,2),o);
 }
 return {s,call:v>=17.5?'A projection test, not a causal intervention.':''};
}
function grid(x,y,n,count,maxRows=10,c=C.gold,dt=1){
 const cols=n>100?68:47, gap=n>100?8.55:12, radius=n>100?3.25:4;
 let out='';
 for(let i=0;i<n;i++)out+=O(x+(i%cols)*gap,y+Math.floor(i/cols)*gap,radius,i<Math.round(count*dt)?c:C.off,'',`opacity="${i<Math.round(count*dt)?1:.46}"`);
 return out;
}
function letter(v){
 const p=v<21.0, k=p?'p':'q', [a,b]=pair(3,20), rows=[entry(a,k),entry(b,k)];
 const strength=p?tween(v,19,20):v<21?0:tween(v,21,22);
 let s=title((p?'P':'Q')+': '+rows[0][2]+' eligible probe hits per width');
 s+=T(96,149,'Eligible cases are residual-probe true positives.',28,C.soft);
 for(let i=0;i<2;i++){
  const [_,count,n]=rows[i], y=243+170*i, col=i?C.teal:C.pink;
  s+=T(92,y+9,fmt([4096,16384][i])+' slots',33,col,'start',600)+grid(402,y,n,count,10,C.gold,strength);
  if(strength>.08)s+=F(T(1040,y+16,Math.round(count*strength)+' flagged',26,C.gold,'start',600),strength);
  if(strength>.9)s+=F(T(1040,y+56,pc(count/n,1),32,C.ink,'start',600),strength);
 }
 if(v>=19.95&&p)s+=call('Wider flags more of P.',C.gold);
 if(v>=21.95&&!p)s+=call('Wider flags fewer of Q.',C.gold);
 return {s};
}
const specGrid = { x:366,w:742 };
function bar(x,y,w,base,val,c,opacity=1){return B(x,y,w,25,base,7)+F(B(x,y,w*val,25,c,7),opacity);}
function scan(v){
 const closed=v>=27&&v<28, l=v>=27?4:3, k=v>=26?160:v>=25?steps[kidx]:20, rr=pair(l,k), cc=common(l,k);
 const open=v<26?v<24?0:tween(v,23.6,24):closed?0:v>=28?tween(v,27,28):1;
 const angleLabel=v>=25&&v<26?'Fixed size comparison':'Same TopK active budget';
 let s=title((v>=27?'Layer 4':'Layer 3')+' at '+k+' active')+T(89,153,angleLabel,26,C.soft);
 const bx=306,end=1036,w=end-bx, y1=260,y2=442;
 const grid=(y,max)=>{
    let z=L(bx,y,end,y,C.soft,2);
    for(let n=0;n<=4;n++){const x=bx+w*n/4;z+=L(x,y-6,x,y+6,C.soft,2)+glyph(x,y+26,max*n/4+'%',19,C.soft);}
    return z;
 };
 s+=T(89,y1-50,'Explained variance',32,C.teal,'start',600)+grid(y1+78,100)+T(89,y2-39,'Flagged rate',32,C.gold,'start',600)+grid(y2+76,60);
 rr.forEach((r,i)=>{
  const y=y1+i*37,col=i?C.teal:C.pink;
  s+=T(94,y+13,fmt(r.width)+' slots',23,col)+bar(bx,y,w,C.dark,r.rv,col)+T(1046,y+13,pc(r.rv),26,col,'start',600);
  const vflag=[cc.a,cc.b][i],py=y2+i*37;
  s+=T(94,py+13,fmt(r.width)+' slots',23,col)+bar(bx,py,w,C.dark,open*vflag/.6,col)+F(T(1046,py+13,pc(vflag),26,col,'start',600),open);
 });
 const foot=v<24?'Average the letter rates, not the tokens.':closed?'Does the same comparison have to agree?':v>=27.95?'The direction reverses here.':v>=26?`Both checkpoints on the same ${cc.n} letters.`:v>=25?'':'Reconstruction rises. Flagged rate rises too.';
 if(foot)s+=F(call(foot,v>=24?C.gold:C.ink),closed?1:v>=28?open:1);
 return {s,control:v>=25&&v<25.02?'budget':null};
}
function transfer(){
 const cc=common(4,160),[a,b]=pair(4,160);
 let s=title('The average hides different movements')+small(87,156,'Layer 4, TopK 160');
 s+=T(429,200,'4,096 slots',29,C.pink,'middle',600)+T(785,200,'16,384 slots',29,C.teal,'middle',600);
 for(const [i,c] of ['p','c'].entries()){
  const ya=294+i*128,aa=entry(a,c),bb=entry(b,c);
  s+=glyph(125,ya,c.toUpperCase(),47,C.ink)+T(429,ya,aa[1]+' / '+aa[2],41,C.pink,'middle',600)+T(785,ya,bb[1]+' / '+bb[2],41,C.teal,'middle',600)+T(1055,ya,pp(rate(a,c),rate(b,c)),29,c==='p'?C.teal:C.red,'middle',600)+L(88,ya+58,1190,ya+58,C.rule);
 }
 s+=call('A lower average doesn’t make every letter better.');
 return {s};
}
function modern(v){
 const a=v<31;
 let s=title(a?'Two different absorption tests':'What a better dictionary still has to prove');
 if(a){
  s+=T(100,217,'Archived counts',42,C.pink,'start',600)+T(100,283,'One qualifying replacement',34,C.ink)+T(100,345,'Main latents off',34,C.ink)+L(638,194,638,484,C.rule,2);
  s+=T(700,217,'ICML 2025 score',42,C.teal,'start',600)+T(700,283,'Fractional contribution',34,C.ink)+T(700,345,'Can count multiple latents',34,C.ink);
  s+=call('The percentages don’t share a definition.',C.gold);
 }else{
  s+=T(104,219,'AbsTopK',41,C.teal,'start',600)+T(502,219,'Supports signed codes',32,C.ink)+L(104,300,1150,300,C.rule,2);
  s+=T(104,373,'HiPACE',41,C.pink,'start',600)+T(502,370,'Family geometry held up',32,C.ink)+T(502,431,'Its locked instance test failed',32,C.ink)+T(1066,431,'ρ = +.41',29,C.red,'middle',600);
  s+=call('Neither test certifies a complete concept.',C.gold);
 }
 return {s};
}
function final(){
 const pa=entry(row(3,20,4096),'p'),pb=entry(row(3,20,16384),'p');
 const s=T(89,128,'The same P mark',54,C.ink,'start',600)+grid(94,265,pa[2],pb[1],8,C.gold,1)+T(930,284,pb[1]+' of '+pb[2],49,C.gold,'middle',600)+T(930,348,'flagged cases',32,C.soft,'middle')+T(640,561,'Reconstruction recovers a vector.',42,C.ink,'middle',600)+T(640,621,'A concept label is a separate claim.',42,C.gold,'middle',600);
 return {s};
}
function box(kind,id,min,max,step,val,label,ticks,x,y,w){return `<div class="control" style="left:${x}px;top:${y}px;width:${w}px"><label for="${id}">${label}<output id="${id}-value" for="${id}"></output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-sae-kind="${kind}"><div class="ticks" aria-hidden="true">${ticks.map(x=>'<span>'+x+'</span>').join('')}</div></div>`;}
function renderWidget(kind){
 if(kind!==renderedKey){
  renderedKey=kind;
  widgets.innerHTML=kind==='toy'?box('theta','theta',10,70,1,angle,'Decoder angle',['10°','40°','70°'],77,530,494)+box('price','price',.1,.75,.01,cost,'Price per active latent',['.10','.42','.75'],644,530,494):kind==='budget'?box('budget','budget',0,3,1,kidx,'Active latents',['20','40','80','160'],367,559,503):'';
  if(kind)for(const z of widgets.querySelectorAll('input'))z.addEventListener('input',()=>{
   if(anim)cancelAnimationFrame(anim);anim=0;paused=false;
   if(z.dataset.saeKind==='theta')angle=+z.value;
   if(z.dataset.saeKind==='price')cost=+z.value;
   if(z.dataset.saeKind==='budget')kidx=+z.value;
   paint(at,at,1);
  });
 }
 for(const z of widgets.querySelectorAll('input')){
  const k=z.dataset.saeKind, v=k==='theta'?angle+'°':k==='price'?cost.toFixed(2):steps[kidx]+' active';
  q('#'+z.id+'-value').textContent=v;z.setAttribute('aria-valuetext',v);
 }
}
function addCases(i){
 if(i===34){
   let s=title('More available. Still only 20 active.');
   for(const [j,width] of big.entries()){
    const y=236+j*170, c=j?C.teal:C.pink;
    s+=T(101,y+32,fmt(width)+' available',38,c);
    for(let k=0;k<(j?72:18);k++)s+=B(438+k%36*17,y+Math.floor(k/36)*21,12,14,c,2,'',.38);
    for(let k=0;k<20;k++)s+=B(445+k*28,y+69,20,14,C.gold,3);
    s+=T(1160,y+80,'20 active',27,C.gold,'end');
   }
   return {s:s+small(102,616,'Available slots drawn schematically; active marks count actual budget.')};
 }
 if(i===35){
   let s=title('Two exact reconstructions, two different traces');
   for(const [j,x] of [250,787].entries()){
    const o=[x,454],e=[x+178,318],c=j?C.pink:C.teal;
    s+=L(x,454,x+263,454,C.rule,2)+L(x,454,x,288,C.rule,2)+O(...e,8,C.gold);
    if(j)s+=arrow(...o,178,-136,C.pink,6);
    else s+=arrow(...o,178,0,C.teal,6)+arrow(x+178,454,0,-136,C.teal,6);
    s+=T(x+91,244,j?'One blended direction':'Two separate directions',30,c,'middle',600);
    s+=T(x+89,487,'Parent component = 1',25,C.soft,'middle');
    s+=T(x+88,537,j?'Named parent entry: off':'Named parent entry: on',29,c,'middle');
   }
   return {s:s+call('The destination matches. Which entry fired does not.',C.gold)};
 }
 if(i===36){
   const [a,b]=pair(3,20), A=entry(a,'p'),B0=entry(b,'p'),Q=entry(a,'q'),Q1=entry(b,'q');
   let s=title('Read the denominator before the percentage')+
     T(300,236,'4,096 slots',33,C.pink,'middle',600)+T(942,236,'16,384 slots',33,C.teal,'middle',600);
   for(const [j,[u,v]] of [[A,B0],[Q,Q1]].entries()){
    const y=355+130*j;
    s+=T(109,y,u[0].toUpperCase(),44,C.ink)+T(297,y,u[1]+' / '+u[2],48,C.pink,'middle')+
       T(943,y,v[1]+' / '+v[2],48,C.teal,'middle')+L(105,y+46,1158,y+46,C.rule,1);
   }
   return {s:s+call('A Q change rests on fewer eligible cases.',C.gold)};
 }
 if(i===37){
   const [a,b]=pair(4,160),g=common(4,160),pooled=r=>{const m=g.keys.map(c=>entry(r,c));return m.reduce((x,o)=>x+o[1],0)/m.reduce((x,o)=>x+o[2],0);};
   let s=title('What changes when common letters count more?')+small(92,156,'Layer 4, 160 active; same eligible letters');
   for(const [j,[t,u,v]] of [['Equal weight per letter',g.a,g.b],['Equal weight per eligible case',pooled(a),pooled(b)]].entries()){
    const y=295+147*j;
    s+=T(91,y,t,31,C.ink)+T(743,y,pc(u),42,C.pink,'end')+T(1072,y,pc(v),42,C.teal,'end')+L(90,y+52,1115,y+52,C.rule,1);
   }
   return {s:s+T(743,222,'4,096 slots',26,C.pink,'end')+T(1072,222,'16,384 slots',26,C.teal,'end')+
     call('Frequent letters weigh more in the lower average.',C.gold)};
 }
 let s=title('A direction test is not a causal experiment')+
   T(103,230,'This benchmark asks:',34,C.teal,'start',600)+
   T(103,297,'Does another direction carry the missing letter signal?',36,C.ink)+
   T(103,450,'A separate intervention would ask:',34,C.pink,'start',600)+
   T(103,517,'If we remove that direction, does the prediction change?',35,C.ink);
 return {s};
}
function scene(kind,v){
 if(kind==='added')return addCases(Math.round(v));
 if(kind==='tape')return {s:tape(v)};
 if(kind==='recon')return recon(v);
 if(kind==='geo')return geo(v);
 if(kind==='protocol')return protocol(v);
 if(kind==='letter')return letter(v);
 if(kind==='scan')return scan(v);
 if(kind==='transfer')return transfer();
 if(kind==='modern')return modern(v);
 if(kind==='end')return final();
 return {s:''};
}
const h=document.createElement('h2');h.textContent='References and credits';
const bibliography=document.createElement('div');
const cred=document.createElement('p');cred.textContent='Rendered from reported scalar values and letter counts. The vector examples are mathematical illustrations; no token text or model weights are included.';
refs.replaceChildren(h,bibliography,cred);
TalkSources.render(bibliography,TalkSources.collect(plan.map(x=>({sources:x[2]}))),{columns:2});
function paint(from,to,t){
 const f0=order[from],f1=order[to],k0=plan[from][0],k1=plan[to][0],same=k0===k1 && (Math.abs(f0-f1)<=1) && !(k0==='geo'&&((f0<12)!=(f1<12))) && !(k0==='letter'&&((f0<21)!=(f1<21))) && !(k0==='scan'&&((f0<26)!=(f1<26)||(f0<27)!=(f1<27)));
 const fx=clamp(t), fr=fx<.49, opacity=same?1:fr?1-ease(fx/.42):ease((fx-.58)/.42);
 const v=same?mix(f0,f1,fx):fr?f0:f1, kind=same?k0:fr?k0:k1;
 const out=scene(kind,v);
 if(kind==='refs'){refs.hidden=false;refs.style.opacity=opacity;}else refs.hidden=true;
 art.innerHTML=F(out.s+(out.call?call(out.call):''),opacity);
 art.setAttribute('aria-label',(originalPlan[Math.round(v)]??more[Math.round(v)])[1]);
 const tex=out.m??'';
 if(texKey!==tex){texKey=tex;if(tex)katex.render(tex,math,{displayMode:true,throwOnError:true,trust:false});else math.replaceChildren();}
 math.style.top=kind==='recon'?'574px':'500px';math.style.opacity=opacity;
 renderWidget(fx>=.999&&f1===14?'toy':fx>=.999&&f1===25?'budget':'');
 cur=mix(from,to,fx);
}
function settle(i){at=goal=i;nav.update(i);paint(i,i,1);q('#position').textContent=`Slide ${i+1} of ${plan.length}: ${plan[i][1]}`;window.dispatchEvent(new CustomEvent('talk-position',{detail:i}));}
function animtick(now){
 const t=clamp((now-start)/duration);
 if(t>=1){anim=0;settle(goal);return;}
 paint(initial,goal,t);anim=requestAnimationFrame(animtick);
}
function go(i,jump=false){
 i=Math.max(0,Math.min(plan.length-1,i));
 cancelAnimationFrame(anim);anim=0;
 const currentSnapshot=cur;
 paused=false;
 if(order[i]===25&&order[at]!==25)kidx=0;
 if(order[i]===14&&order[at]!==14){angle=30;cost=.35;}
 if(jump||rm.matches||Math.abs(i-currentSnapshot)>1.05){settle(i);return;}
 const before=Math.round(currentSnapshot);
 if(before===i&&Math.abs(currentSnapshot-i)<.0001){settle(i);return;}
 const low=Math.floor(currentSnapshot), high=Math.ceil(currentSnapshot);
 const intermediate=high!==low&&i>=low&&i<=high;
 initial=intermediate?(i===high?low:high):before;
 goal=i;
 duration=initial===0||i===0?1700:[8,9,10,17,20,22,24,28].includes(Math.max(i,initial))?1050:730;
 const initT=initial===goal?1:clamp((currentSnapshot-initial)/(goal-initial));
 start=performance.now()-initT*duration;
 anim=requestAnimationFrame(animtick);
}
function toggle(){
 if(anim){cancelAnimationFrame(anim);anim=0;paused=true;}
 else if(paused){
   const f=initial===goal?1:clamp((cur-initial)/(goal-initial));start=performance.now()-duration*f;paused=false;anim=requestAnimationFrame(animtick);
 }
}
function direction(n){const h=paused?n<0?Math.floor(cur):Math.ceil(cur):anim?n<0?Math.floor(cur):Math.ceil(cur):at+n;go(h);}
addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
 if(/INPUT|BUTTON|A|SELECT|TEXTAREA/.test(document.activeElement?.tagName||'')&&['ArrowRight','ArrowLeft','Home','End',' '].includes(e.key))return;
 const fn={ArrowRight:()=>at===plan.length-1&&!anim?go(0,true):direction(1),ArrowLeft:()=>direction(-1),Home:()=>go(0,true),End:()=>go(plan.length-1,true),' ':toggle,r:replayCurrent,R:replayCurrent}[e.key];
 if(fn){e.preventDefault();fn();}
});
function replayCurrent(){const j=at||1;go(j-1,true);go(j);}
let touch=null;
addEventListener('touchstart',e=>{if(!e.target.closest('input,nav,button'))touch=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});
addEventListener('touchend',e=>{if(touch){const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))direction(dx<0?1:-1);}},{passive:true});
window.SAETalk={at:()=>at,position:()=>cur,paused:()=>paused,go,names:plan.map(z=>z[1]),sources:()=>plan[at][2]};
settle(0);
})();
