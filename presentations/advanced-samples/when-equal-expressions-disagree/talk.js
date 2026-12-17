(()=>{'use strict';
const $=s=>document.querySelector(s),G=$('#scene'),M=$('#math'),D=window.Data,R=$('#slider'),S=$('#stage');
const ink='#f1f0e7',teal='#93dccc',mut='#a8b9bf',grid='#41606d',yellow='#f8d160',red='#fa9b9d',pink='#e6a2cf';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const L=(x,y,a,b,c=grid,w=1,more='')=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" ${more}/>`;
const C=(x,y,r,f=teal,b='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${b}" stroke-width="${sw}"/>`;
const T=(x,y,s,k=29,style='ink',a='start',weight=400)=>`<text x="${x}" y="${y}" font-size="${k}" class="${style}" text-anchor="${a}" font-weight="${weight}">${esc(s)}</text>`;
const P=(p,c=teal,w=3,f='none')=>`<path d="${p}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const B=(x,y,w,h,f,b='none',r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${b}" rx="${r}"/>`;
const h=(s,y=107)=>T(106,y,s,43,'ink','start',600);
const mix=(a,b,t)=>a+(b-a)*t;
const bound=(x,l,u)=>Math.max(l,Math.min(u,x));
const ease=x=>x*x*(3-2*x);
const sup={'-':'⁻','+':'⁺','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
const pow=(n,k=2)=>String(k)+[...String(n)].map(z=>sup[z]).join('');
const fmt=(v,n=3)=>v===0?'0':(v>0?'+':'−')+Math.abs(v).toFixed(n);
const exp=(v,n=3)=>v===0?'0':(v<0?'−':'+')+Math.abs(v).toExponential(n-1).replace('e+',' × 10^').replace('e-',' × 10^-').replace(/\^([−-]?\d+)/,(_,q)=>[...q.replace('−','-')].map(c=>sup[c]).join(''));
const methodNames={ref:'Reference',written:'Direct',midpoint:'Midpoint',split:'Split',comp:'Low word'};
const styles={ref:'teal',written:'muted',midpoint:'pink',split:'yellow',comp:'teal'};
const colors={ref:teal,written:mut,midpoint:pink,split:yellow,comp:teal};
const formulas={
 4:[['\\sin(\\widehat{x+\\delta})-\\sin(x)',52,104]],
 11:[['\\sin(x+\\delta)-\\sin(x)=2\\cos\\!\\left(x+\\frac{\\delta}{2}\\right)\\sin\\!\\left(\\frac{\\delta}{2}\\right)',37,43]],
 16:[['\\sin(x+\\delta)=\\sin x\\cos\\delta+\\cos x\\sin\\delta',41,17],['\\sin(x+\\delta)-\\sin x=\\underbrace{\\cos x\\sin\\delta}_{A}+\\underbrace{\\sin x(\\cos\\delta-1)}_{B}',33,147]],
 18:[['\\cos\\delta-1=-2\\sin^2(\\delta/2)',48,30],['D=\\cos x\\sin\\delta-2\\sin x\\sin^2(\\delta/2)',42,168]],
 23:[['\\kappa_{\\!+}=\\frac{|A|+|B|}{|A+B|}',46,0]],
 24:[['s=\\operatorname{RN}(x+\\delta/2)\\,,\\quad r=(x+\\delta/2)-s',41,31]],
 25:[['\\cos(s+r)=\\cos s\\cos r-\\sin s\\sin r',47,30]],
 28:[['\\delta=2^{-1074},\\qquad h=\\operatorname{RN}(\\delta/2)',46,112]]
};
function pathPts(pts,f=(x,y)=>[x,y]){
 return pts.map(([x,y],i)=>{const q=f(x,y); return (i?'L':'M')+q[0].toFixed(2)+' '+q[1].toFixed(2);}).join(' ');
}
function geom(cam){return {x:mix(931,645,cam),y:mix(355,353,cam),r:mix(294,220,cam)}}
function orbit(cam=1,mark=0,hold=false){
 const {x,y,r}=geom(cam),tex=1-cam, pts=hold?D.ringHeld:D.ring;
 const a0=hold?72:0,a1=hold?0:72, p=pt=>[x+r*pt[0],y-r*pt[1]], A=p(pts[a0]),Bv=p(pts[a1]);
 let art=`<g id="registered-orbit">${C(x,y,r+40,'url(#orbitglow)')}`;
 art+=`<g opacity="${tex.toFixed(4)}">`+C(x,y,r+6,'none','#375564',1)+C(x,y,r+22,'none','#30434d',1)+C(x,y,r+36,'none','#263a46',1);
 for(let i=0;i<pts.length;i+=2){const [u,v]=pts[i], len=(i%9===0?26:i%3===0?14:7);art+=L(x+(r+6)*u,y-(r+6)*v,x+(r+6+len)*u,y-(r+6+len)*v,'#537381',1);}
 for(let i=10;i<=72;i+=3){const Q=p(pts[i]);art+=L(A[0],A[1],Q[0],Q[1],i%4===0?'#7ab4b9':'#447687',1,'opacity=".36"');}
 art+='</g>'+ C(x,y,r,'none','#6e969e',2)+
 P(pathPts(pts.slice(0,72+1),p),'#94d9cf',3.2)+
 P(pathPts(pts.slice(72),p),'#3f697c',2.2);
 art += `<g opacity="${cam.toFixed(4)}">`+L(x-r-55,y,x+r+55,y,grid,1)+L(x,y-r-37,x,y+r+36,grid,1)+C(x,y,3,'#88a3ae')+'</g>';
 art += L(A[0],A[1],Bv[0],Bv[1],teal,2.5,`opacity="${mix(.45,.80,cam)}"`);
 art += C(A[0],A[1],mix(4,6,cam),teal)+C(Bv[0],Bv[1],mix(4,7,cam),teal);
 if(mark>0){
  art+=`<g opacity="${mark}">` +T(A[0]+(A[0]>x?17:-17),A[1]+(A[1]>y?36:-17),'x',30,'teal',A[0]>x?'start':'end')+
      T(Bv[0]+(Bv[0]>x?19:-17),Bv[1]+(Bv[1]>y?36:-17),'x + δ',29,'teal',Bv[0]>x?'start':'end');
  art+=T(x+r+54,y+33,'cos',24,'muted','end')+T(x+13,y-r-22,'sin',24,'muted');
  art+='</g>';
 }
 return art+'</g>';
}
function title(op=1){
 return `<g opacity="${op}">`+T(106,278,'When Equal',77,'ink','start',600)+T(106,375,'Expressions',77,'ink','start',600)+T(106,472,'Disagree',77,'ink','start',600)+'</g>';
}
function chord(g=1){
 const [a,b]=[D.ring[0][1],D.ring[72][1]],{x,y,r}=geom(1),Q=y-r*a,W=y-r*b,X=x+r+104,V=mix(Q,W,g);
 return orbit(1,1)+L(x-3,Q,X+4,Q,grid,1.4,'stroke-dasharray="7 7"')+L(x-3,W,X+4,W,grid,1.4,'stroke-dasharray="7 7"')+
 L(X,Q,X,V,yellow,4,'marker-end="url(#arrow)"')+`<g opacity="${g}">`+T(X+22,(Q+W)/2-7,'Δ sin',27,'muted')+T(X+22,(Q+W)/2+40,fmt(D.anchor.ref),44,'yellow','start',600)+'</g>';
}
function choiceLine(type,reveal=0){
 const mid=type==='mid',nb=type==='neighbor',held=type==='held',d=held?D.held:nb?D.neighbor:D.anchor;
 const y=344,x=255,u=98, X=z=>x+(z+(held?8:0))*u, delta=held?-4:mid?2:4, dest=held?0:mid?d.middle_offset:d.phase_offset;
 const left=held?-8:0,right=held?0:8, root=held?'2⁵⁶':nb?'2⁵⁵ + 8':'2⁵⁵';
 const header=mid?'Round the midpoint':nb?'Move one float right':held?'A different input':'Round x + δ';
 let z=h(header)+T(490,190,`x = ${root}`,31,'ink','middle')+T(796,190,`δ = ${held?'−4':4}`,31,'pink','middle');
 z+=L(X(left)-52,y,X(right)+53,y,grid,2);
 for(const q of [left,right]){
   const leftEven=!nb&&!held, isEven=held?q===0:q===0?leftEven:!leftEven;
   z+=L(X(q),y-20,X(q),y+20,teal,3)+C(X(q),y,8,'#0d1a23',teal,2);
   const lab=held?(q===0?'x':'x − 8'):(q===0?'x':'x + 8');
   z+=T(X(q),y+57,lab,31,'teal','middle');
   if(!mid&&!held)z+=T(X(q),y+94,isEven?'even significand':'odd significand',24,'muted','middle');
 }
 z+=L(X(delta),y-31,X(delta),y+31,'#e6a2cf',1.6,'stroke-dasharray="5 5"')+
   T(X(delta),y-49,mid?'exact x + 2':held?'exact x − 4':'exact x + 4',29,'pink','middle');
 if(reveal>0){
  const pos=mix(delta,dest,ease(reveal));
  z+=L(X(delta),y-3,X(pos),y-3,yellow,4)+C(X(pos),y,10,yellow);
  z+=`<g opacity="${Math.max(.001,(reveal-.40)/.60)}">`+T(640,553,mid?'Rounded midpoint = x':nb?'Rounded x + δ = x + 8':held?'Rounded x + δ = x':'Rounded x + δ = x',42,'yellow','middle',600)+'</g>';
 }
 return z;
}
function chain(){
 let z=h('Where is the first rounding?');
 const boxes=[[135,'x + δ'],[527,'sin'],[920,'Subtract sin x']];
 for(let i=0;i<boxes.length;i++){
  const [x,t]=boxes[i];z+=B(x,382,228,104,'#122635','#3f6270',6)+T(x+114,445,t,34,i?'ink':'teal','middle',600);
  if(i<2)z+=L(x+245,434,x+369,434,yellow,3,'marker-end="url(#arrow)"');
 } 
 z+=T(640,552,'Binary64: choose the nearest representable value.',32,'ink','middle')+
       T(640,606,'At a tie, choose the even significand.',30,'teal','middle');
 return z;
}
function nearSine(){
 return h('A different place to lose the difference')+
    B(180,205,926,1,grid)+T(216,267,'Two distinct input angles',34,'ink')+
    T(262,357,'1.5',37,'teal','middle')+T(531,357,`1.5 + ${pow(-52)}`,37,'pink','middle')+
    P('M264 380L300 441H620',teal,1.7)+P('M531 380L555 422H620',pink,1.7)+L(620,431,662,431,yellow,3,'marker-end="url(#arrow)"')+
    T(680,429,'Same rounded sine',32,'ink')+T(680,492,'0.9974949866040544',39,'yellow','start',600)+
    T(215,583,'True difference',30,'muted')+T(668,583,exp(D.trig.ref),36,'teal','start');
}
function sineGeometry(t=1){
 const cx=370,cy=398,r=183;
 const p=a=>[cx+r*Math.cos(a),cy-r*Math.sin(a)];
 const [F,E,H]=[p(.43),p(.96),p(.695)];
 return h('Keep the two samples symmetric')+C(cx,cy,r,'none','#647f8a',2)+
   L(cx-r-52,cy,cx+r+52,cy,grid)+L(cx,cy-r-31,cx,cy+r+31,grid)+
   L(cx,cy,F[0],F[1],pink,2)+L(cx,cy,E[0],E[1],teal,2)+
   L(cx,cy,H[0],H[1],mut,2,'stroke-dasharray="4 5"')+
   P(`M${F[0]} ${F[1]}A${r} ${r} 0 0 0 ${E[0]} ${E[1]}`,teal,3)+
   C(...F,5,pink)+C(...E,5,teal)+C(...H,4,mut)+
   T(F[0]+16,F[1]+10,'m − h',28,'pink')+T(E[0]+17,E[1]-12,'m + h',29,'teal')+T(H[0]+19,H[1]+3,'m',30,'muted')+
   T(772,323,'One midpoint',36,'ink')+T(772,411,'Two opposite offsets',36,'ink')+
   L(772,459,1069,459,grid,2)+T(772,523,'How much did y change?',30,'yellow');
}
function firstFormula(){
 return h('The midpoint identity')+T(640,420,'The small increment becomes a factor.',38,'teal','middle')+
 T(640,522,`x = .75,  δ = ${pow(-54)}`,34,'ink','middle')+
 T(443,592,'Direct: 0',30,'muted','middle')+T(840,592,'Midpoint: '+exp(D.small.midpoint),32,'pink','middle');
}
function signedPlot(data,rows,opts={}){
 const xa=435,xb=1111,y0=219,dy=75,lo=opts.lo??-2,hi=opts.hi??2, p=v=>mix(xa,xb,bound((v-lo)/(hi-lo),0,1));
 const yEnd=y0+(rows.length-1)*dy+55,s=opts.title??'One input, different numbers';
 let z=h(s)+L(p(0),y0-44,p(0),yEnd,'#647c88',2);
 for(const tick of opts.ticks??[-2,-1,0,1,2]){
   z+=L(p(tick),yEnd,p(tick),yEnd+11,grid,1.5)+T(p(tick),yEnd+43,tick+'',26,'muted','middle');
 }
 z+=L(xa,yEnd,xb,yEnd,grid,2);
 rows.forEach((key,i)=>{
   const y=y0+dy*i,v=data[key], hue=colors[key], text=opts.scientific?exp(v):fmt(v);
   z+=T(125,y+10,methodNames[key],32,styles[key])+L(p(0),y,p(v),y,hue,9,'stroke-linecap="round"')+C(p(v),y,8,hue)+
      T(1168,y+10,text,28,styles[key],'end',600);
 });
 return z;
}
function formulaBackdrop(k){
 if(k===16)return h('Keep the two angles separate')+L(181,512,1099,512,grid,2)+T(640,570,'When could the subtraction in B erase its contribution?',35,'ink','middle');
 if(k===18)return h('Remove the new subtraction')+L(160,568,1120,568,grid,2);
 if(k===23)return h('A small result can have large relative error')+T(640,378,'≈ 10¹⁷ under relative perturbations of A and B',37,'yellow','middle')+T(640,483,'Not a condition number for every change in x or δ.',28,'muted','middle');
 if(k===24){
  const x=240,y=407,r=94,low=2;
  return h('Keep the low word')+L(x-45,y,x+8*r+45,y,grid,2)+
    L(x,y-18,x,y+18,teal,3)+L(x+8*r,y-18,x+8*r,y+18,teal,3)+
    C(x,y,8,teal)+C(x+low*r,y,8,pink)+L(x+13,y-26,x+low*r-14,y-26,yellow,3,'marker-end="url(#arrow)"')+
    T(x,y+62,'s = x',32,'teal','middle')+T(x+low*r,y+62,'x + 2',32,'pink','middle')+T(x+8*r,y+62,'x + 8',32,'teal','middle')+
    T(x+low*r/2,y-46,'r = +2 exactly',30,'yellow','middle')+T(640,576,'TwoSum keeps the rounded value and exact residual.',33,'ink','middle');
 }
 if(k===25)return h('Use both words')+
   T(640,385,'Anchor: +1.772',40,'teal','middle')+T(640,479,'Near symmetry: '+exp(D.limit.comp),40,'teal','middle')+
   T(640,578,'Use both words without rounding their sum first.',30,'muted','middle');
 if(k===28)return h('Does the low word always help?')+T(640,438,'Smallest positive binary64 subnormal',34,'teal','middle')+T(640,548,'What is h after rounding?',34,'ink','middle');
 return '';
}
function lossCos(){
 return h('Rounding can erase a different term')+
  T(138,227,'x: next float above the stored π/2',33,'ink')+
  T(138,289,'δ = '+pow(-52),33,'pink')+
  B(141,360,984,2,grid)+T(146,428,'cos δ rounds to 1',37,'yellow')+
  T(146,500,'The exact second term is not zero.',30,'ink')+
  T(1117,556,exp(D.loss_in_cos.split_terms[1]),46,'teal','end',600);
}
function symmetry(){
 const x=640,y=452,r=245;const a=1.25,b=a+D.limit.e,px=z=>x+r*Math.cos(z),py=z=>y-r*Math.sin(z);
 return h('An almost symmetric pair')+
 B(186,549,903,1,grid)+T(640,604,'Do the two sine values differ?',35,'ink','middle')+
 P(`M${x-r} ${y} A${r} ${r} 0 0 1 ${x+r} ${y}`,teal,4)+L(x,y-r-31,x,y+23,grid,2,'stroke-dasharray="6 6"')+
 T(x,y-r-45,'π/2',28,'muted','middle')+
 L(x,y,px(a),py(a),teal,2)+L(x,y,px(b),py(b),teal,2)+C(px(a),py(a),8,teal)+C(px(b),py(b),8,teal)+
 T(px(a)+16,py(a)-15,'x = 1.25',30,'ink')+T(px(b)-16,py(b)-15,'x + δ ≈ 1.8916',30,'ink','end');
}
function splitNear(){
 return h('The split cancels too')+
 T(152,264,'A',32,'teal')+T(152,359,'B',32,'pink')+
 T(1075,264,'+0.1887116503066212',43,'teal','end',600)+T(1075,359,'−0.18871165030662124',43,'pink','end',600)+
 L(146,397,1080,397,grid,2)+
 T(152,485,'Computed sum',30,'red')+T(1075,485,exp(D.limit.split),39,'red','end')+
 T(152,556,'Reference',30,'teal')+T(1075,556,exp(D.limit.ref),39,'teal','end')+
 T(640,633,'Reference sign agreed at 190 and 290 digits.',28,'muted','middle');
}
function valueExperiment(i){
 if(i===12){
  const v=D.amp[String(+R.value)];
  const pts=Object.entries(D.amp).map(([k,o])=>[+k,Math.log2(Math.abs(o.ref))]).sort((a,b)=>a[0]-b[0]);
  const X=x=>mix(239,820,(x+68)/28),Y=y=>mix(432,219,(y+69)/30);
  let z=h('Does the midpoint fix small increments?')+L(235,443,820,443,grid,2)+L(235,214,235,443,grid,2)+
    P(pathPts(pts,(x,y)=>[X(x),Y(y)]),teal,3)+
    L(X(+R.value),443,X(+R.value),Y(Math.log2(v.ref)),yellow,2,'stroke-dasharray="7 6"')+C(X(+R.value),Y(Math.log2(v.ref)),7,teal);
  for(let k=-68;k<=-40;k+=7)z+=T(X(k),476,pow(k),25,'muted','middle');
  for(const y of [-68,-54,-40])z+=T(215,Y(y)+8,String(y),24,'muted','end');
  z+=T(235,197,'log₂ reference magnitude',27,'muted')+L(878,205,878,440,grid,1.5)+
    T(920,257,'Relative error',28,'muted')+
    T(920,316,'Direct '+percent(v.relative.written),29,'muted')+
    T(920,370,'Midpoint '+percent(v.relative.midpoint),29,'pink');
  return z;
 }
 const data=D.zeros[+R.value+6];
 const pts=D.zeros.map((o,k)=>[k-6,o.ref]);
 const ps=D.zeros.map((o,k)=>[k-6,o.split]);
 const max=2.5e-16,X=x=>mix(250,820,(x+6)/12),Y=y=>mix(455,223,(y+max)/(2*max));
 let z=h('Probe either side of the zero')+
  L(250,Y(0),820,Y(0),grid,2.2)+L(250,223,250,459,grid,1.5)+
  P(pathPts(pts,(x,y)=>[X(x),Y(y)]),teal,3)+P(pathPts(ps,(x,y)=>[X(x),Y(y)]),pink,3)+
  L(X(+R.value),Y(-max),X(+R.value),Y(max),yellow,1.6,'stroke-dasharray="5 5"')+
  C(X(+R.value),Y(data.ref),7,teal)+C(X(+R.value),Y(data.split),5,pink)+
  T(250,191,'Difference of sine values',28,'muted')+L(878,205,878,438,grid,1.5)+
  T(920,239,'Reference',29,'teal')+T(920,280,exp(data.ref),30,'teal')+
  T(920,352,'Split = A + B',29,'pink')+T(920,394,exp(data.split),30,'pink')+
  T(920,452,'Exact binary64 δ',25,'muted')+T(920,487,data.ehex,25,'yellow');
 for(const k of [-2e-16,0,2e-16])z+=T(229,Y(k)+7,k===0?'0':exp(k,1),23,'muted','end');
 for(let k=-6;k<=6;k+=3)z+=T(X(k),493,(k>0?'+':'')+k,25,'muted','middle');
 return z;
}
const percent=v=>v<.00001?'< 0.001%':(100*v).toFixed(1)+'%';
function receipts(){
 const cols=[485,728,1023],row0=324;
 let z=h('Which methods survived these probes?')+
    T(107,164,'Relative error ≤ 10⁻¹²',29,'muted')+
    T(cols[0],251,'Small δ',30,'ink','middle',600)+T(cols[1],251,'Large x',30,'ink','middle',600)+T(cols[2],251,'Near zero',30,'ink','middle',600)+
    L(125,272,1136,272,grid,2);
 ['written','midpoint','split','comp'].forEach((k,i)=>{
   const y=row0+i*68;z+=T(133,y,methodNames[k],32,styles[k]);
   D.summary[k].forEach((q,j)=>{z+=T(cols[j],y,q+' / '+[15,16,13][j],35,styles[k],'middle',600);});
   z+=L(125,y+20,1136,y+20,grid,1);
 });
 z+=T(640,635,'Curated binary64 probes; no general accuracy guarantee.',28,'muted','middle');
 return z;
}
function tinyReveal(){
 return h('δ survives, but half of δ does not')+
   T(162,247,'Rounded δ / 2',34,'pink')+T(1094,247,'0',48,'red','end',600)+
   L(144,288,1135,288,grid,2)+
   T(162,365,'Low-word method',34,'pink')+T(1094,365,'0',48,'red','end',600)+
   T(162,468,'Split and rounded reference',34,'teal')+
   T(1094,468,pow(-1074),47,'teal','end',600)+
   T(640,569,'The low word cannot repair an earlier underflow.',33,'ink','middle');
}
function research(){
 return h('Where did the midpoint’s two units go?')+
   T(186,226,'Rounded midpoint',32,'muted')+T(186,295,'s = x',63,'ink','start',600)+
   T(480,226,'Dropped value',32,'muted')+T(480,295,'r = +2',63,'pink','start',600)+
   T(846,226,'Change in cos',32,'muted')+T(846,295,'≈ 1.585',58,'teal','start',600)+
   L(188,343,1116,343,grid,2)+L(725,276,817,276,yellow,3,'marker-end="url(#arrow)"')+
   T(640,470,'Local rounding and downstream error are different.',37,'ink','middle')+
   T(640,554,'Accurate Residues, OOPSLA 2026',26,'muted','middle');
}
function finalRing(){
 return orbit(.13,0,true)+T(112,237,'Same exact result.',51,'ink','start',600)+T(112,315,'Different when you',51,'ink','start',600)+T(112,393,'round along the way.',51,'yellow','start',600);
}
const floatFlow=[0,1,2,3,4,5,6,7,8,'tie','tieAnswer',9,10,11,12,13,14,15,16,17,18,19,'limit','limitAnswer',20,21,22,23,24,25,26,27,28,29,30,31,32,33];
const count=floatFlow.length, family=[0,1,2,3,4,5,5,7,7,9,10,11,12,13,13,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33];
function settle(i,opacity=1){
  let a='';
  switch(i){
   case 0:a=orbit(0)+title();break;
   case 1:a=orbit(1);break;
   case 2:a=orbit(1,1);break;
   case 3:a=chord();break;
   case 4:a=chain();break;
   case 5:case 6:a=choiceLine('direct',i-5);break;
   case 7:case 8:a=choiceLine('neighbor',i-7);break;
   case 9:a=nearSine();break;
   case 10:a=sineGeometry();break;
   case 11:a=firstFormula();break;
   case 12:case 22:a=valueExperiment(i);break;
   case 13:case 14:a=choiceLine('mid',i-13);break;
   case 15:a=signedPlot(D.anchor,['ref','written','midpoint']);break;
   case 16:case 18:case 23:case 24:case 25:case 28:a=formulaBackdrop(i);break;
   case 17:a=lossCos();break;
   case 19:a=signedPlot(D.anchor,['ref','written','midpoint','split']);break;
   case 20:a=symmetry();break;
   case 21:a=splitNear();break;
   case 26:a=research();break;
   case 27:a=receipts();break;
   case 29:a=tinyReveal();break;
   case 30:a=choiceLine('held',0);break;
   case 31:a=signedPlot(D.held,['ref','written','midpoint','comp'],{title:'A different input'});break;
   case 32:a=finalRing();break;
  }
  G.innerHTML=opacity===1?a:`<g opacity="${opacity}">${a}</g>`;
}
function partialOriginal(pos){
 const i=Math.floor(pos),j=Math.ceil(pos),t=pos-i;
 if(i===j){settle(i);return;}
 if(i===0&&j===1){G.innerHTML=orbit(ease(t))+title(Math.pow(1-t,2.7));return;}
 if(i===1&&j===2){G.innerHTML=orbit(1,ease(t));return;}
 if(i===2&&j===3){G.innerHTML=t<.04?orbit(1,1):chord(ease(t));return;}
 if(family[i]===family[j]){
  G.innerHTML=choiceLine(i===5?'direct':i===7?'neighbor':'mid',ease(t));return;
 }
 if(t<.49)settle(i,1-t/.49); else if(t>.51)settle(j,(t-.51)/.49); else G.innerHTML='';
}

function floatExtension(i){
 const reveal=i.endsWith('Answer');
 if(i.startsWith('tie')){
  const x=2**55, step=8;
  const center=[294,640,986], a=L(195,448,1105,448,grid,3);
  let s=h('How does a halfway case round?')+T(640,174,'Binary64 near x = 2⁵⁵: local spacing is 8.',27,'muted','middle')+a;
  center.forEach((cx,k)=>{s+=C(cx,448,8,k===1?pink:teal)+T(cx,506,['x','x + 8','x + 16'][k],33,k===1?'pink':'teal','middle',600)+T(cx,548,'Last significand bit: '+(k%2),22,'muted','middle');});
  [[467,'x + 4',x,4],[813,'x + 12',x+8,4]].forEach(([cx,l,base,d])=>{
   s+=C(cx,448,6,yellow)+T(cx,376,l,35,'yellow','middle',600);
   if(reveal){const rounded=base+d; const out=center[Math.round((rounded-x)/step)];s+=L(cx,275,out,275,yellow,3,'marker-end="url(#arrow)"');}
  });
  s+=T(640,604,reveal?'Choose the stored value whose last retained bit is zero.':'The tie rule keeps the value with last bit zero.',33,'ink','middle');
  return s;
 }
 const ds=[4,2], x=2**55;
 let s=h('An accurate rewrite can still lose information');
 const cols=[305,640,975];
 ['Exact offset','Rounded sum shift','Half offset'].forEach((v,k)=>{s+=T(cols[k],202,v,29,'muted','middle');});
 ds.forEach((d,k)=>{
  const y=305+119*k;
  s+=T(cols[0],y,'δ = '+d,43,'ink','middle',600)+T(cols[1],y,(x+d-x).toFixed(0),43,'pink','middle',600);
  if(reveal)s+=T(cols[2],y,String(d/2),43,'teal','middle',600);
 });
 if(reveal)s+=T(640,582,'The angle increment survives if it is kept separate.',34,'yellow','middle',600);
 else s+=T(640,582,'Which calculation never has to add to x?',34,'ink','middle',600);
 return s;
}
function partial(k){
 const i=bound(Math.round(k),0,count-1), a=floatFlow[i], f=k-i,b=floatFlow[i+Math.sign(f)];
 if(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)===1){partialOriginal(a+f);return;}
 if(typeof a==='number'){settle(a,bound(1-Math.abs(f)/.49,0,1));return;}
 G.innerHTML='<g opacity="'+bound(1-Math.abs(f)/.49,0,1)+'">'+floatExtension(a)+'</g>';
}
const nav=ProjectionControls.mount({count,goTo:k=>go(k,true),replayAtEnd:true});
document.querySelector('.projection-seek input').setAttribute('data-guilloche','off');
let pos=0,dest=0,index=0,raf=0,t0=0,pause=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let shown=0;
function showPanels(step){
 const i=floatFlow[step];
 const exact=i===12||i===22, graph=$('#experiment'), bib=$('#bibliography');
 graph.hidden=!exact;M.hidden=!formulas[i];bib.hidden=i!==33;
 if(exact){
  const txt=i===12?'Exponent of δ':'Shift from the near-symmetric δ (ULPs)';
  $('#sliderLabel').textContent=txt;
  R.min=i===12?-68:-6;R.max=i===12?-40:6;R.step=i===12?2:1;
  R.value=i===12?-54:0;
  setReading(i);
 }
 if(formulas[i]){
  M.replaceChildren();
  for(const [tex,size,top] of formulas[i]){
   const el=document.createElement('div');el.className='math-line';el.style.top=top+'px';el.style.setProperty('--math-size',size+'px'); M.append(el);
   katex.render(tex,el,{displayMode:true,throwOnError:true,output:'htmlAndMathml'});
  }
 }
 if(i===33&&!bib.childElementCount){
  const h=document.createElement('h2');h.textContent='References and credits';
  const list=document.createElement('div'); const cr=document.createElement('p');cr.className='credit';cr.textContent='Visuals and binary64 stress probes are original calculations; phase traces are not physical measurements.';
  bib.append(h,list,cr);TalkSources.render(list,TalkSources.collect(FloatingCites),{columns:2});
 }
 shown=i;
}
function setReading(i){const value=i===12?pow(+R.value):((+R.value>0?'+':'')+R.value)+' ULPs';$('#reading').textContent=value;R.setAttribute('aria-valuetext',value);}
R.addEventListener('input',()=>{const i=shown;if(i===12||i===22){setReading(i);settle(i);}});
function finish(i){index=i;pos=i;dest=i;showPanels(i);partial(i);dispatchEvent(new Event('floating-position'));}
function tick(ts){raf=0;
 if(pause)return;
 if(!t0)t0=ts;
 let d=Math.min(36,ts-t0);t0=ts;
 let sgn=Math.sign(dest-pos),dist=Math.abs(dest-pos);
 const sec=(pos<1&&dest>=1)||(pos<=1&&dest===0)?1150:((dest<=3&&pos<=3)?720:510);
 pos+=sgn*Math.min(dist,d/sec);
 if(pos===dest){finish(dest);return;}
 partial(pos);
 raf=requestAnimationFrame(tick);
}
function go(i,seek=false){
 i=bound(Math.round(i),0,count-1);
 nav.update(i);dest=i;
 if(raf)cancelAnimationFrame(raf);raf=0;t0=0;
 if(seek||reduce.matches||Math.abs(i-pos)>1.2){finish(i);return;}
 if(i===pos){finish(i);return;}
 M.hidden=true;$('#experiment').hidden=true;$('#bibliography').hidden=true;
 if(!pause)raf=requestAnimationFrame(tick);
}
function toggle(){pause=!pause;if(raf)cancelAnimationFrame(raf);raf=0;t0=0;if(!pause&&dest!==pos)raf=requestAnimationFrame(tick);}
function next(d){go(dest+d);}
function size(){S.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/720));}
addEventListener('resize',size);size();
addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches?.('a,button,input,textarea,select'))return;
 if(['ArrowRight','PageDown','Enter',' '].includes(e.key)){e.preventDefault();next(1);}
 if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();next(-1);}
 if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:count-1,true);}
 if(e.key.toLowerCase()==='p'){e.preventDefault();toggle();}
 if(e.key.toLowerCase()==='r'){e.preventDefault();go(0,true);}
});
window.FloatingStage={get index(){return index},get target(){return dest},get position(){return pos},get paused(){return pause},get count(){return count},flow:floatFlow,go,toggle};
finish(0);
})();
