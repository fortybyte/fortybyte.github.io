(() => {
'use strict';
const D=window.FORCE_DATA,C={bg:'#131516',ink:'#f1eee6',mute:'#b8b7af',faint:'#595b58',grid:'#363a3b',yellow:'#ffd54a',teal:'#80d8cb',rose:'#ee8ca8',red:'#f38677'};
const S={
 painn:['Schütt, Unke & Gastegger, ICML 2021 (PaiNN)\n§3: rotate vector features without rotating scalars','https://proceedings.mlr.press/v139/schutt21a.html'],
 r:['Christensen and von Lilienfeld, Revised MD17 data\nVersion 4, ethanol file 62265733','https://doi.org/10.6084/m9.figshare.12672038.v4'],
 ref:['Christensen and von Lilienfeld, On the role of gradients\n§2 and dataset discussion','https://arxiv.org/pdf/2007.09593'],
 learn:['Fu et al., Learning Smooth and Expressive Interatomic Potentials\nICML 2025, §3 and §5.1, Table 1','https://proceedings.mlr.press/v267/fu25h.html'],
 fig:['Fu et al., TM23/MD22 conservation ablations\narXiv v2, Fig. 4(a1,a2); panel crop, CC BY 4.0','https://arxiv.org/pdf/2502.12147v2#page=6'],
 bigi:['Bigi, Langer and Ceriotti, The dark side of the forces\nICML 2025, §3 and §4','https://proceedings.mlr.press/v267/bigi25a.html'],
 orb:['Strunk et al., Interatomic potentials in practical simulation\nICLR 2026 Blogposts Workshop, CO₂ diffusion','https://iclr-blogposts.github.io/2026/blog/2026/mlip-practical/#simulating-co-diffusion'],
 license:['Creative Commons Attribution 4.0\neSEN preprint panel','https://creativecommons.org/licenses/by/4.0/'],
 dataLicense:['Dataset author’s CC0 license for rMD17 in NPZ form','https://github.com/andersx/rmd17-npz/blob/master/LICENSE']
};
const chapters=[
 ['Frame and force','intro',[['Equivariant Forces and Energy Conservation','r'],['One configuration','r'],['Quantum reference force','r','ref'],['Two force heads','r']]],
 ['Rotate the molecule','rot',[['Prediction before rotating','r'],['Rotate both models','r','painn'],['Test all held configurations','r']]],
 ['Stretch two bonds','path',[['Two independent shape changes','r'],['One closed track','r'],['Work along the first leg','r'],['After one lap','r'],['Compare both heads','r'],['Reverse and halve','r'],['Same loop across 256 frames','r']]],
 ['A four-leg energy account','ledger',[['Predict what the four path segments add up to','r','bigi'],['Subtract the return work on the same axes','r','bigi'],['Small imbalance, distinct from large forces','r','bigi']]],
 ['A scalar or a vector head','derive',[['Forces from pair distances','r'],['Why both rotate correctly','r'],['Remove only one matrix part','r'],['Build the energy','r'],['The curl test in two coordinates','r','bigi'],['A local prediction for a small loop','r','bigi']]],
 ['Held-out force scores','score',[['One dot per held conformation','r'],['Frame-by-frame result','r'],['Force errors in native units','r']]],
 ['What time stepping changes','energy',[['The energy we can compare','r'],['Find the extra power','r'],['Predict the time-step test','r'],['Thirty femtoseconds','r'],['Halve the step','r'],['Account for the remaining change','r'],['Compare two initial states','r']]],
 ['Published tests','paper',[['MPTrj and SPICE test scores','learn'],['Actual eSEN drift curves','learn','fig','license'],['Published comparison on CO₂','orb']]],
 ['Unseen transfer','transfer',[['Another held ethanol configuration','r'],['Estimate the local curl','r'],['State the prediction','r'],['Check the exact result','r'],['One result does not predict the other','r']]],
 ['References','refs',[['References and credits','dataLicense']]]
];
const slides=chapters.flatMap(([chapter,f,rows])=>rows.map(([title,...src],i)=>({chapter,f,i,title,sources:src.map(k=>S[k])})));
const svg=document.querySelector('#story'), maths=document.querySelector('#math'), controls=document.querySelector('#scientific'),ref=document.querySelector('#reference');
const text=(x,y,s,n=32,c=C.ink,o={})=>`<text x="${x}" y="${y}" font-size="${n}" fill="${c}" text-anchor="${o.align??'start'}" opacity="${o.a??1}" font-weight="${o.weight??400}">${esc(s)}</text>`;
const line=(x1,y1,x2,y2,c=C.grid,w=2,opacity=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${opacity}" stroke-dasharray="${dash}"/>`;
const rect=(x,y,w,h,c,a=1,rx=0)=>`<rect x="${x}" y="${y}" width="${Math.max(w,0)}" height="${Math.max(h,0)}" fill="${c}" opacity="${a}" rx="${rx}"/>`;
const circle=(x,y,r,c,a=1,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${a}" stroke="${stroke}" stroke-width="${w}"/>`;
const g=(s,a=1)=>a<.001?'':`<g opacity="${a}">${s}</g>`;
const clip=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=t=>t*t*(3-2*t), lerp=(a,b,t)=>a+(b-a)*t, H=(p,n)=>ease(clip(p-n+1));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const R=String.raw, sub=(a,b)=>a.map((x,k)=>x-b[k]), add=(a,b)=>a.map((x,k)=>x+b[k]), mul=(a,t)=>a.map(x=>x*t),
 dot=(a,b)=>a.reduce((s,x,k)=>s+x*b[k],0), norm=x=>mul(x,1/Math.hypot(...x)),
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const signed=(v,k=3)=>(v<0?'−':'+')+Math.abs(v).toFixed(k), num=(v,k=2)=>v.toFixed(k);
const title=(s,a=1)=>text(138,132,s,48,C.ink,{a,weight:600});
const label=(x,y,s,c=C.mute)=>text(x,y,s,28,c);
const center=(x,y,s,n=29,c=C.ink)=>text(x,y,s,n,c,{align:'middle'});
function arrow(x,y,X,Y,c=C.teal,w=4,opacity=1){
  const ang=Math.atan2(Y-y,X-x),h=13+1.1*w;
  return line(x,y,X,Y,c,w,opacity)+`<path d="M ${X} ${Y} L ${X-h*Math.cos(ang-.43)} ${Y-h*Math.sin(ang-.43)} L ${X-h*Math.cos(ang+.43)} ${Y-h*Math.sin(ang+.43)} Z" fill="${c}" opacity="${opacity}"/>`;
}
const key=(x,y,s,c,d='')=>line(x,y-10,x+44,y-10,c,4,1,d)+text(x+59,y,s,27,c);
const math=[];const mathCache=new Map();
function eq(e,x,y,n=51,a=1,col=C.ink){
 if(a<.001)return;
 if(!mathCache.has(e))mathCache.set(e,katex.renderToString(e,{throwOnError:false,displayMode:true,strict:'ignore'}));
 math.push(`<div class="m" style="left:${x/16}%;top:${y/9}%;font-size:${n/16}cqw;opacity:${a};color:${col}">${mathCache.get(e)}</div>`);
}
const knobs={
 angle:{title:'Rotation angle',lo:0,hi:140,step:1,v:70,print:v=>v+'°'},
 lap:{title:'Distance around loop',lo:0,hi:128,step:1,v:128,print:v=>Math.round(v/128*100)+'%'},
 step:{title:'Verlet time step',lo:0,hi:2,step:1,v:0,print:v=>[.20,.10,.05][v].toFixed(2)+' fs'}
};
for(const [k,d] of Object.entries(knobs)){
 const root=document.createElement('div');root.className='param';root.hidden=true;
 const l=document.createElement('label');l.htmlFor='control-'+k;l.textContent=d.title;
 const input=document.createElement('input'); input.id=l.htmlFor;input.type='range';input.min=d.lo;input.max=d.hi;input.step=d.step;input.value=d.v;
 const out=document.createElement('output');out.setAttribute('for',input.id);out.textContent=d.print(d.v);input.setAttribute('aria-valuetext',d.print(d.v));
 input.addEventListener('input',()=>{d.v=input.valueAsNumber;out.textContent=d.print(d.v);input.setAttribute('aria-valuetext',out.textContent);paint();});
 root.append(l,input,out);controls.append(root);d.el=root;d.input=input;
}
const W=D.fm,Z=D.z,B=[[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[1,7],[2,8]];
const vx=norm(sub(W[1],W[2])),vy=norm(sub(sub(W[2],W[0]),mul(vx,dot(sub(W[2],W[0]),vx)))),vz=norm(cross(vx,vy));
const worldAxis=norm([1,2,3]);
function turn(x,d){const t=d*Math.PI/180;return add(add(mul(x,Math.cos(t)),mul(cross(worldAxis,x),Math.sin(t))),mul(worldAxis,(1-Math.cos(t))*dot(worldAxis,x)));}
const B0=[0,0,0];const bx=add(mul(vx,.9455),mul(vy,.3256)),by=add(mul(vy,.9455),mul(vx,-.3256));
const aCam=-.1396263402,bCam=-.5585053606;
const baseCam=[add(mul(bx,Math.cos(bCam)),mul(add(mul(by,Math.sin(aCam)),mul(vz,Math.cos(aCam))),Math.sin(bCam))),sub(mul(by,Math.cos(aCam)),mul(vz,Math.sin(aCam))),vz];
function molecule(coords,cx,cy,z,options={}){
 const centroid=mul(coords.reduce((a,b)=>add(a,b),B0),1/coords.length);
 const ang=options.rot??0;
 const Q=x=>{const r=ang?turn(x,ang):x;return [dot(r,baseCam[0]),dot(r,baseCam[1]),dot(r,baseCam[2])];};
 const loc=coords.map(x=>{const u=Q(sub(x,centroid));return [cx+z*u[0],cy-z*u[1],u[2]];});
 const radius=(n,i)=>z*(n===1?.17:n===6?.258:.248)*(1+.098*loc[i][2]);
 let s='';
 for(const [a,b] of B){
  const p=loc[a],q=loc[b],w=z*.082;
  s+=line(p[0],p[1],q[0],q[1],'#363b3e',w+7,.95);
  s+=line(p[0]-1,p[1]-2,q[0]-1,q[1]-2,'#85928e',w,.8);
  s+=line(p[0]-2,p[1]-4,q[0]-2,q[1]-4,'#c3bcb5',w*.18,.57);
 }
 for(const i of [...coords.keys()].sort((a,b)=>loc[a][2]-loc[b][2])){
  const [x,y]=loc[i],rad=radius(Z[i],i);
  s+=circle(x,y,rad+1,'#303639',1,'#16191a',2);
  s+=circle(x,y,rad,'url(#atom'+Z[i]+')');
  if(typeof options.mark==='number'&&i===2)s+=circle(x,y,rad+11,'none',options.mark,C.yellow,3);
  if(options.names && i<3) s+=text(x,y+rad/6,i===2?'O':'C',Math.max(15,rad*.6),i===2?'#ffe1d6':'#f6f7f2',{align:'middle',a:.95,weight:600});
 }
 if(options.f){
  for(const i of (options.showAtoms??[2])){
   const [x,y]=loc[i];
   for(const [v,c,alpha,delta] of options.f){
    const q=Q(mul(v[i],.920)), t=radius(Z[i],i)+8;
    const h=Math.hypot(q[0],q[1]); if(h<.05)continue;
    const X=x+(q[0]/h)*t,Y=y-(q[1]/h)*t;
    s+=arrow(X+delta,Y+delta,X+delta+q[0]*(options.arrowScale??1.6),Y+delta-q[1]*(options.arrowScale??1.6),c,4,alpha);
   }
  }
 }
 if(options.moves){
  for(const i of [1,2]){
    const [x,y]=loc[i],base=Q(norm(sub(coords[i],coords[0]))),rr=radius(Z[i],i)+8;
    s+=arrow(x+rr*base[0],y-rr*base[1],x+(rr+81)*base[0],y-(rr+81)*base[1],i===1?C.teal:C.rose,5,options.moves);
    s+=text(x+(rr+110)*base[0],y-(rr+107)*base[1]+5,i===1?'u':'v',36,i===1?C.teal:C.rose,{align:'middle',a:options.moves});
  }
 }
 return s;
}
const atoms=`<defs>
  <radialGradient id="atom6" cx=".29" cy=".25" r=".81"><stop offset="0" stop-color="#a7bec1"/><stop offset=".53" stop-color="#52666b"/><stop offset="1" stop-color="#243138"/></radialGradient>
  <radialGradient id="atom8" cx=".28" cy=".23" r=".81"><stop offset="0" stop-color="#ffd7c4"/><stop offset=".44" stop-color="#d96d58"/><stop offset="1" stop-color="#702e32"/></radialGradient>
  <radialGradient id="atom1" cx=".28" cy=".25" r=".81"><stop offset="0" stop-color="#faf9ec"/><stop offset=".53" stop-color="#b6b8ac"/><stop offset="1" stop-color="#565d5a"/></radialGradient>
 </defs>`;
function intro(p){
 const a=H(p,1),b=H(p,2),c=H(p,3);
 let s=g(text(137,363,'Equivariant Forces',73,C.ink,{weight:600})+text(137,456,'and Energy',73,C.ink,{weight:600})+text(137,549,'Conservation',73,C.ink,{weight:600}),1-a);
 s+=molecule(W,lerp(1100,800,a),lerp(465,467,a),lerp(168,184,a),{mark:a,f:[[D.true,C.teal,b*(1-.70*c),0],[D.predicted[0],C.teal,c,0],[D.predicted[1],C.rose,c,6]],showAtoms:p>=2.9?[1,2]:[2],arrowScale:2.25,names:p>1.8});
 s+=g(label(143,147,'Ethanol, rMD17'),a*(1-b));
 s+=g(key(158,746,'Quantum reference force',C.teal),b*(1-c));
 s+=g(key(158,746,'Potential head',C.teal)+key(477,746,'Direct head',C.rose),c);
 return s;
}
function ax(x,y,w,h,xmin,xmax,ymin,ymax,xt,yt,xl,yl){
 const X=r=>x+w*(r-xmin)/(xmax-xmin),Y=r=>y+h*(ymax-r)/(ymax-ymin);
 let s='';
 for(const v of yt){s+=line(x,Y(v),x+w,Y(v),v===0?C.faint:C.grid,1.8,v===0?.88:.86,v===0?'5 6':'')+text(x-15,Y(v)+8,String(v).replace('-','−'),24,C.mute,{align:'end'});}
 for(const v of xt){s+=line(X(v),y+h,X(v),y+h+10,C.faint,2)+center(X(v),y+h+37,String(v).replace('-','−'),24,C.mute);}
 s+=line(x,y+h,x+w,y+h,C.faint,2)+text(x+w,y+h+76,xl,25,C.mute,{align:'end'})+label(x,y-25,yl);
 return {s,X,Y};
}
function curve(xs,ys,ax,c,limit=1,dash='',w=4){
 const n=Math.min(xs.length,Math.max(1,Math.round(xs.length*limit)));
 const d=Array.from({length:n},(_,i)=>(i?'L':'M')+ax.X(xs[i]).toFixed(2)+' '+ax.Y(ys[i]).toFixed(2)).join(' ');
 return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
}
const scoreBounds=Math.max(...D.errors.flat(),20)*1.015;
const tickB=[0,5,10,15,20].filter(x=>x<scoreBounds);
function score(p){
 const a=H(p,1),b=H(p,2),x=248,y=238,w=560,h=440;
 let s=title(p<1.7?'Compare every held conformation':'Nearly the same test error');
 const Q=ax(x,y,w,h,0,scoreBounds,0,scoreBounds,tickB,tickB,'Potential head RMSE','Direct head RMSE');
 s+=Q.s+line(x,y+h,x+w,y,C.faint,2,.8,'7 8');
 for(let i=0;i<D.errors.length;i++){
  const [u,v]=D.errors[i],cl=v>u?C.rose:C.teal;
  s+=circle(Q.X(u),Q.Y(v),i===0?7:4.2,i===0?C.yellow:cl,i===0?1:(.57+.22*a));
 }
 s+=text(x,y+h+126,'Per-configuration force RMSE, kcal/mol/Å',25,C.mute);
 s+=g(label(900,315,'256 untouched configurations')+label(900,362,'Blocked by original trajectory time'),a*(1-b));
 const vals=D.scores.map(x=>x.rmse);
 s+=g(label(900,260,'Pooled component RMSE')+
  rect(900,318,vals[0]*65,9,C.teal,.94,5)+key(900,406,'Potential head',C.teal)+text(900,366,num(vals[0],3),49,C.teal,{weight:600})+
  rect(900,498,vals[1]*65,9,C.rose,.94,5)+key(900,594,'Direct head',C.rose)+text(900,547,num(vals[1],3),49,C.rose,{weight:600})+
  label(900,651,'kcal/mol/Å'),b);
 return s;
}
function rot(p){
 const a=H(p,1),b=H(p,2),d=knobs.angle.v*a;
 let s=title(p<1.6?'Turn the configuration':'The forces turn with it');
 s+=molecule(W,730,460,170,{rot:d,mark:1,f:[[D.predicted[0],C.teal,1,0],[D.predicted[1],C.rose,a,5]],showAtoms:[1,2],arrowScale:2.10});
 s+=g(key(1010,225,'Potential',C.teal)+key(1010,274,'Direct',C.rose),a);
 s+=g(label(1010,440,'Largest rotation mismatch')+text(1010,510,'< 6 × 10⁻¹³',48,C.yellow,{weight:600})+label(1010,553,'kcal/mol/Å'),b);
 if(p<.5)eq(R`F(Qr)=QF(r)`,1134,468,43,1-a);
 return s;
}
const loop0=D.loop[0],loop1=D.loop[1];
const fracList=Array.from({length:129},(_,i)=>i/128);
function loopAxis(x,y,w,h,cfg){
 let s=rect(x,y,w,h,'#1b2122');
 for(let j=0;j<=4;j++) s+=line(x+j*w/4,y,x+j*w/4,y+h,C.grid,1.5)+line(x,y+j*h/4,x+w,y+j*h/4,C.grid,1.5);
 s+=line(x,y+h,x+w,y+h,C.teal,3)+line(x,y,x,y+h,C.rose,3);
 s+=center(x+w/2,y+h+50,'u (Å)',28,C.teal)+text(x-14,y+h/2,'v (Å)',28,C.rose,{align:'end'})+center(x,y+h+43,'−.04',24,C.mute)+center(x+w,y+h+43,'+.04',24,C.mute)+text(x-13,y+h+6,'−.04',23,C.mute,{align:'end'})+text(x-13,y+9,'+.04',23,C.mute,{align:'end'});
 const X=a=>x+w*(a+.04)/.08,Y=b=>y+h*(.04-b)/.08;
 return {s,X,Y,w,h,x,y};
}
function path(p){
 const cfg=loop0.configs[1], fit=loop0.configs[0], sym=loop0.configs[2];
 const enter=H(p,1), fArrow=H(p,2),compare=H(p,4);
 let s=title(p<.8?'Stretch two bonds':p<1.8?'A path that returns to its start':p<3.8?'Sum the work along the same path':p<4.8?'Same path, different work':p<5.8?'Controls on the same path':'The result across held configurations');
 if(p>5.4){
  const ss=H(p,6);
  s+=g(loopDistribution(),ss);
  if(ss>.999)return s;
 }
 const ss=H(p,6),fade=1-ss;
 if(p>4.3&&p<6){
  const a=H(p,5);
  s+=g(controlsPanel(cfg,fit,sym),a*(1-ss));
  if(a>.999)return s;
 }
 const hide=H(p,5), q=loopAxis(937,252,455,327,cfg);
 const tt=p<2?fArrow*.25:p<3?lerp(.25,1,H(p,3)):p<4?lerp(1,knobs.lap.v/128,H(p,4)):knobs.lap.v/128;
 const j=Math.round(128*tt), coord=p<.995?W:cfg.coords[j];
 let object=molecule(coord,lerp(799,450,enter),lerp(460,415,enter),lerp(174,138,enter),{mark:.95,moves:1-fArrow*.39,names:true});
 let panel=q.s;
 if(enter>.15 && p<2.99){
  const a=937,b=252,w=455,h=327;
  panel+=circle(a,b+h,8,C.yellow)+label(a+17,b+h-17,'Start',C.yellow);
  panel+=arrow(a+w*.48,b+h,a+w*.57,b+h,C.yellow,2.6,.8)+arrow(a+w,b+h*.52,a+w,b+h*.43,C.yellow,2.6,.8)+arrow(a+w*.52,b,a+w*.43,b,C.yellow,2.6,.8)+arrow(a,b+h*.44,a,b+h*.53,C.yellow,2.6,.8);
 }
 if(p>1.2){
  const stop=Math.round(128*tt),vals=cfg.xy;
  for(let k=1;k<=stop;k++){
   const A=vals[k-1],B=vals[k];
   panel+=line(q.X(A[0]),q.Y(A[1]),q.X(B[0]),q.Y(B[1]),C.yellow,4.4);
  }
  const at=vals[stop];panel+=circle(q.X(at[0]),q.Y(at[1]),9,C.yellow);
  if(fArrow>.45 && p<2.95){
   const F=cfg.force[stop],f=.77;
   panel+=arrow(q.X(at[0]),q.Y(at[1]),q.X(at[0])+F[0]*f,q.Y(at[1])-F[1]*f,C.rose,4,.90);
   panel+=key(937,667,'Projected force',C.rose);
  }
 }
 if(p<2.999)s+=g(object+g(panel,enter),fade);
 else {
  // Keep the rectangle visible while replacing the molecule with the same trace integral.
  const traceIn=H(p,4), t=ax(193,252,565,339,0,1,-2.8,.8,[0,.25,.5,.75,1],[-2,-1,0],'Fraction of loop','Cumulative work (kcal/mol)');
  let trace=t.s+curve(fracList,cfg.cum,t,C.rose,tt,'',4.5)+circle(t.X(Math.round(tt*128)/128),t.Y(cfg.cum[j]),6,C.rose);
  trace+=g(curve(fracList,fit.cum,t,C.teal,tt,'7 6',4)+circle(t.X(j/128),t.Y(fit.cum[j]),6,C.teal),compare);
  trace+=g(key(194,710,'Direct head',C.rose)+key(442,710,'Potential head',C.teal,'6 5'),compare);
  s+=g(g(object,1-traceIn)+g(trace,traceIn)+g(panel,enter),fade*(1-hide));
 }
 if(p>=2.87&&p<4.97){
  s+=g(label(931,693,'Net work after one full lap')+text(931,756,signed(cfg.end,5)+' kcal/mol',43,C.rose,{weight:600}),H(p,3)*(1-compare));
  s+=g(label(931,669,'Readout at this position')+text(931,721,signed(cfg.cum[j],5),36,C.rose,{weight:600})+text(1148,721,signed(fit.cum[j],5),36,C.teal,{weight:600})+
   label(1351,721,'kcal/mol'),compare*(1-hide));
 }
 return s;
}
function controlsPanel(cfg,fit,sym){
 const names=['Forward','Reverse path','Half side lengths','Same head with symmetric K'];
 const vals=[cfg.end,cfg.reverse,cfg.half,sym.end];
 let s=text(147,212,'Work on a closed loop (kcal/mol)',32,C.mute);
 const z=1000,sc=29500;
 for(let i=0;i<names.length;i++){
  const yy=318+105*i,v=vals[i];
  s+=text(149,yy+18,names[i],37,i===3?C.teal:C.ink)+line(z-290,yy+8,z+290,yy+8,C.grid,1)+line(z,yy-23,z,yy+37,C.faint,2);
  s+=line(z,yy+8,z+v*sc,yy+8,i===3?C.teal:C.rose,6)+circle(z+v*sc,yy+8,8,i===3?C.teal:C.rose);
  s+=text(1360,yy+19,i===3?'≈ 0':signed(v,5),31,i===3?C.teal:C.rose);
 }
 return s;
}
function loopDistribution(){
 const V=D.loopSamples.map(x=>x[1]), min=-.02,max=.14;
 const edges=Array.from({length:31},(_,i)=>min+(max-min)*i/30);
 const bins=Array(30).fill(0);for(const v of V){bins[clip(Math.floor(30*(v-min)/(max-min)),0,29)]++;}
 const Q=ax(246,255,1114,410,min,max,0,Math.ceil(Math.max(...bins)/10)*10,[-.02,0,.04,.08,.12],[0,10,20,30,40,50,60].filter(x=>x<=Math.max(...bins)),'Net loop work, kcal/mol','Count');
 let s=Q.s;
 for(let i=0;i<bins.length;i++)s+=rect(Q.X(edges[i])+2,Q.Y(bins[i]),(Q.X(edges[1])-Q.X(edges[0]))-4,Q.Y(0)-Q.Y(bins[i]),C.rose,.80,3);
 const K=Q.X(0); s+=line(K,236,K,663,C.teal,2,.87,'6 7')+label(K+18,238,'Potential: all numerically zero',C.teal);
 const Hh=Q.X(V[0]);s+=circle(Hh,681,6,C.yellow)+label(Hh+21,687,'First frame',C.yellow);
 return s;
}
function ledger(p){
 const rise=H(p,1), total=H(p,2), cfg=loop0.configs[1], en=loop0.configs[0], names=['Move u forward','Move v forward','Return u','Return v'];
 const X=x=>1005+177*x;
 let s=title(p<.95?'Which force head must sum to zero?':'Same molecule at the start and finish');
 s+=molecule(W,352,423,115,{moves:1,names:true,mark:.96});
 s+=key(615,199,'Potential head',C.teal)+key(1015,199,'Direct head',C.rose);
 s+=line(X(0),235,X(0),668,C.mute,2);
 for(let i=0;i<4;i++){
  const y=292+94*i;
  s+=text(619,y-29,names[i],25,C.mute);
  for(const [j,model,color] of [[0,en,C.teal],[1,cfg,C.rose]]){
   const n=model.edges[i],z=lerp(0,n,rise), yy=y+j*24;
   s+=g(line(X(0),yy,X(z),yy,color,8)+text(X(z)+(n<0?-13:13),yy+8,signed(n,3),25,color,{align:n<0?'end':'start'}),rise);
  }
 }
 s+=g(label(578,713,'Net work over all four legs (kcal/mol)')+
   text(672,780,'≈ 0',54,C.teal,{weight:600})+
   text(1055,780,signed(cfg.end,5),54,C.rose,{weight:600}),total);
 return s;
}
function derive(p){
 const i=Math.round(p);let s='';
 if(i===0){
  s=title('Distances do not depend on orientation');
  s+=molecule(W,467,481,154,{mark:.86,names:true});
  eq(R`q_{ab}=\|r_a-r_b\|-\overline d_{ab}`,1155,402,47);
  eq(R`J=\frac{\partial q}{\partial r}`,1155,539,47);
 } else if(i===1){
  s=title('Both heads push along the same pair directions');
  eq(R`F(r)=-J(r)^\top\big(b+Kq(r)\big)`,800,403,65);
  eq(R`q(Qr)=q(r)\quad\Longrightarrow\quad F(Qr)=QF(r)`,800,603,43);
 } else if(i===2){
  s=title('Remove only the antisymmetric part');
  eq(R`K=\underbrace{\tfrac12(K+K^\top)}_{K_s}+\underbrace{\tfrac12(K-K^\top)}_{K_a}`,800,442,58);
  s+=line(850,574,1210,574,C.rose,4)+center(1030,633,'Removed without refitting',30,C.rose);
 } else if(i===3){
  s=title('Exactly one scalar after the ablation');
  eq(R`U_s(r)=b^\top q+\tfrac12q^\top K_s q`,800,355,58);
  eq(R`-\nabla_r U_s=-J^\top(b+K_s q)=F_s(r)`,800,605,56,1,C.teal);
 } else if(i===4){
  s=title('The two cross-responses need not match');
  eq(R`W=\oint\left(g_u\,du+g_v\,dv\right)`,800,327,55);
  eq(R`W=\iint\left(\frac{\partial g_v}{\partial u}-\frac{\partial g_u}{\partial v}\right)du\,dv`,800,579,55,1,C.teal);
 } else{
  s=title('Predict the sign from a local derivative');
  eq(R`\frac{\partial g_v}{\partial u}-\frac{\partial g_u}{\partial v}\;\approx\;1.393\;\mathrm{kcal/(mol\,\text{Å}^2)}`,800,340,46);
  eq(R`W \approx (1.393)(0.08)^2 \approx 0.00892\ \mathrm{kcal/mol}`,800,572,49,1,C.yellow);
 }
 return s;
}
const run=(i,head,ix)=>D.runs.find(r=>r.i===i&&r.head===head&&Math.abs(r.dt-[.20,.10,.05][ix])<1e-10);
function energy(p){
 const i=Math.round(p);
 if(i<=1){
  let s=title(i===0?'Use the same fitted energy for both runs':'Track the extra power');
  eq(R`H_s=K_{\mathrm{kin}}+U_s`,800,341,67);
  if(i===1){
   eq(R`\frac{dH_s}{dt}=\big(F_{\mathrm{direct}}-F_s\big)^\top\dot r`,800,586,59,1,C.rose);
  }else s+=center(800,597,'A model diagnostic, not quantum total energy',37,C.mute);
  return s;
 }
 const sx=knobs.step.v, iRun=i===6?171:0, d=run(iRun,'direct',sx),s=run(iRun,'sym',sx);
 const a=H(p,3),b=H(p,5);
 let out=title(i===2?'If the step is the only problem, what changes?':i===3?'Thirty femtoseconds from the same state':i===4?'Reduce the integration error':i===5?'The leftover is accounted for':'The sign depends on the trajectory');
 if(i===6){
  const X=ax(241,280,1057,375,0,30,-3.05,.82,[0,10,20,30],[-3,-2,-1,0],'Time, fs','Change in shared fitted energy (kcal/mol)');
  const x=run(0,'direct',2),z=run(171,'direct',2);
  return out+X.s+curve(x.t,x.h,X,C.rose)+curve(z.t,z.h,X,C.yellow,1,'9 8')+
   key(267,756,`First fixed frame: ${signed(x.end,3)}`,C.rose)+key(772,756,`Another fixed frame: ${signed(z.end,3)}`,C.yellow,'9 8');
 }
 const Q=ax(230,264,1110,372,0,30,-.35,.58,[0,10,20,30],[-.3,0,.2,.4],'Time, fs','Change in shared fitted energy (kcal/mol)');
 out+=Q.s;
 if(i===2){eq(R`\Delta H_s=\Delta(K_{\mathrm{kin}}+U_s)`,790,451,46);return out;}
 out+=g(curve(d.t,d.h,Q,C.rose)+curve(s.t,s.h,Q,C.teal)+circle(Q.X(30),Q.Y(d.end),7,C.rose)+circle(Q.X(30),Q.Y(s.end),7,C.teal),a);
 out+=key(244,752,'Direct head',C.rose)+key(533,752,'Same head without Kₐ',C.teal);
 if(i===3){out+=label(1140,217,'Time step: 0.20 fs');}
 if(i===4){out+=g(text(1400,Q.Y(d.end)+8,signed(d.end,4),29,C.rose)+text(1400,Q.Y(s.end)+8,signed(s.end,4),29,C.teal),a);}
 if(i===5){
  out+=curve(d.t,d.w,Q,C.yellow,1,'8 8',3.7)+key(1025,752,'Integrated skew work',C.yellow,'9 8');
  const z=d;
  out+=g(text(982,215,`At ${z.dt.toFixed(2)} fs: ${signed(z.end,4)} vs ${signed(z.work,4)} kcal/mol`,28,C.yellow),b);
 }
 return out;
}
function paper(p){
 const i=Math.round(p);
 if(i===0){
  let s=title('Published test scores depend on the benchmark');
  s+=label(145,218,'Force MAE (meV/Å), Fu et al., ICML 2025, Table 1');
  for(const [k,tag,a,b] of [[0,'MPTrj',43.96,43.62],[1,'SPICE',6.36,10.98]]){
   const Y=336+220*k; s+=text(152,Y+22,tag,39,C.ink,{weight:600});
   s+=rect(415,Y,a*19,38,C.teal,.95,4)+rect(415,Y+62,b*19,38,C.rose,.95,4)+text(436+a*19,Y+33,num(a),31,C.teal)+text(436+b*19,Y+95,num(b),31,C.rose);
  }
  return s+key(427,775,'Energy-derived force',C.teal)+key(859,775,'Direct force',C.rose);
 }
 if(i===1)return title('Force scores do not certify a rollout')+
  '<image href="esen-fig4-a1.png" x="145" y="226" width="640" height="442" preserveAspectRatio="xMidYMid meet"/>'+
  '<image href="esen-fig4-a2.png" x="815" y="226" width="640" height="442" preserveAspectRatio="xMidYMid meet"/>'+
  label(145,736,'Fu et al., ICML 2025. Fig. 4, panels a1 and a2.');
 let s=title('A separate published CO₂ gas test');
 s+=label(144,219,'Reported energy drift, meV/ps');
 for(const [i,v,t,c] of [[0,78.14,'Orb-v3 Direct Inf',C.rose],[1,9.42,'Orb-v3 Conservative',C.teal]]){
  const yy=363+i*194; s+=label(150,yy+27,t)+rect(546,yy,v*9.30,38,c,.88,4)+text(567+v*9.30,yy+32,num(v),39,c,{weight:600});
 }
 return s+label(546,736,'ICLR 2026 Blogposts Workshop, CO₂ diffusion');
}
function transfer(p){
 const i=Math.round(p),r=D.cross.r,cfg=loop1.configs[1];let s=title(i===0?'Another held ethanol configuration':i===1?'Estimate the circulation sign':i===2?'What would a smaller box change?':i===3?'Now check the exact loop':'The rectangle is not the trajectory');
 const m=molecule(r,i===0?764:457,i===0?470:469,i===0?174:119,{moves:i===0?0:1,names:i>0,mark:i<1?0:1});
 if(i===0)return s+m;
 if(i<=2){
  s+=m;
  s+=label(879,241,'Projected force samples, kcal/mol/Å')+label(879,311,'At +0.006 Å')+label(1211,311,'At −0.006 Å');
  s+=line(859,337,1447,337,C.faint,2)+text(778,410,'gᵥ',34,C.rose)+text(778,504,'gᵤ',34,C.teal);
  for(let j=0;j<4;j++)s+=text(879+(j%2)*346,408+Math.floor(j/2)*95,num(D.cross.data[j],3),41,Math.floor(j/2)===0?C.rose:C.teal,{weight:600});
  s+=label(879,454,'Displace u only')+label(879,553,'Displace v only')+label(879,630,'0.08 Å square, counterclockwise');
  if(i===2)s+=text(770,701,'Reverse the same path, or halve both sides?',36,C.yellow);
  return s;
 }
 if(i===3){
  const Q=ax(245,267,1077,398,0,1,-6.05,1.85,[0,.25,.5,.75,1],[-6,-4,-2,0],'Fraction of same loop','Cumulative work (kcal/mol)');
  s+=Q.s+curve(fracList,cfg.cum,Q,C.rose)+curve(fracList,loop1.configs[0].cum,Q,C.teal,1,'8 7')+
  text(1335,Q.Y(cfg.end)-18,signed(cfg.end,5),34,C.rose)+key(245,757,'Direct head',C.rose)+key(593,757,'Potential head',C.teal,'7 5');
  return s;
 }
 const xx=run(171,'direct',2), Q=ax(219,276,1062,393,0,30,-3.05,.82,[0,10,20,30],[-3,-2,-1,0],'Time, fs','Change in shared fitted energy (kcal/mol)');
 return s+Q.s+curve(xx.t,xx.h,Q,C.yellow)+curve(xx.t,xx.w,Q,C.rose,1,'7 8',3.4)+
 text(1319,Q.Y(xx.end)+11,signed(xx.end,3),38,C.yellow,{weight:600})+
 key(221,770,'Energy change',C.yellow)+key(620,770,'Integrated skew work',C.rose,'7 7');
}
const scenes={intro,score,rot,path,ledger,derive,energy,paper,transfer,refs:()=>''};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let sel=0,at=0, raf=0, tween=null, stopped=false;
const isControl=n=>n instanceof Element&&n.closest('input,button,textarea,select,a,[contenteditable=true]');
let oldM='';
function paint(){
 const i=clip(Math.floor(at),0,slides.length-1),s=slides[i],n=slides[Math.min(i+1,slides.length-1)],p=at-i;
 let v=s,a=1,k=s.i+p;
 if(n.f!==s.f){if(p>.5){v=n;k=n.i;a=ease((p-.5)*2);}else {k=s.i;a=1-ease(2*p);}}
 math.length=0;
 const r=scenes[v.f](k);
 svg.innerHTML=atoms+g(r,a);svg.setAttribute('aria-label',v.title);
 const m=math.join('');
 if(oldM!==m){maths.innerHTML=m;oldM=m;}
 maths.style.opacity=a;
 const is=v.f==='refs';ref.hidden=!is;ref.style.opacity=a;
 for(const [id,x] of Object.entries(knobs)){
  const show=id==='angle'?slides[sel].f==='rot'&&slides[sel].i===1:id==='lap'?slides[sel].f==='path'&&slides[sel].i===4:slides[sel].f==='energy'&&[4,5].includes(slides[sel].i);
  x.el.hidden=!(show&&Math.abs(at-sel)<.02);
 }
}
const nav=ProjectionControls.mount({count:slides.length,goTo:i=>go(i,Math.abs(i-sel)>1),replayAtEnd:true});
document.querySelector('.projection-seek input').dataset.guilloche='off';
const pub=(i)=>window.dispatchEvent(new CustomEvent('force-beat',{detail:{index:i,count:slides.length,title:slides[i].title,chapter:slides[i].chapter,sources:slides[i].sources}}));
function go(i,fast=false){
 i=clip(Math.floor(i),0,slides.length-1);sel=i;
 nav.update(i);document.querySelector('#current').textContent=slides[i].title;
 try{history.replaceState(null,'','#'+(i+1));}catch{}
 if(raf)cancelAnimationFrame(raf);
 if(reduced.matches||fast){
  at=i;tween=null;paint();
 }else{
  tween={from:at,to:i,elapsed:0,last:performance.now(),max:i===1?1130:slides[i].f==='path'?970:720};stopped=false;
  raf=requestAnimationFrame(frame);
 }
 pub(i);
}
function frame(t){
 if(!tween)return;
 if(stopped){tween.last=t;raf=requestAnimationFrame(frame);return;}
 tween.elapsed+=Math.max(0,t-tween.last);tween.last=t;
 const u=clip(tween.elapsed/tween.max);
 at=lerp(tween.from,tween.to,ease(u));paint();
 if(u<1)raf=requestAnimationFrame(frame);else tween=null;
}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&isControl(e.target)) e.target.blur();
 if(isControl(e.target))return;
 const k=e.key.toLowerCase();
 if(['arrowright','arrowdown','pagedown',' ','enter'].includes(k)){e.preventDefault();go(sel+1);}
 if(['arrowleft','arrowup','pageup'].includes(k)){e.preventDefault();go(sel-1);}
 if(k==='r'||k==='home'){e.preventDefault();go(0,true);}
 if(k==='end'){e.preventDefault();go(slides.length-1,true);}
 if(k==='p'){e.preventDefault();if(tween)stopped=!stopped;}
});
TalkSources.render(document.querySelector('#bibliography'),TalkSources.collect(slides),{columns:2});
window.ForceLecture={slides,get index(){return sel;},get at(){return at;},go};
const h=Number(location.hash.slice(1));go((Number.isInteger(h)&&h>0)?h-1:0,true);
})();
