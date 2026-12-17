(() => {
"use strict";
const M=window.MEASURED,A=M.cases[0],H=M.cases[1],V=M.cases[3],stage=document.querySelector("#stage"),plot=document.querySelector("#visual"),fx=document.querySelector("#fixed"),cts=document.querySelector("#controls"),refs=document.querySelector("#sources"),aria=document.querySelector("#position");
const T="#65d8cd",Y="#ffe25b",P="#f6a9c2",W="#ebf1f3",D="#b9cbd4",L="#546c7c",B="#111a24";
const DATA=["NIST Matrix Market, Harwell–Boeing LSQ\nOriginal matrices and right-hand sides","https://math.nist.gov/MatrixMarket/data/Harwell-Boeing/lsq/lsq.html"], LSQR=["Paige and Saunders, LSQR\nOriginal algorithm and test problems","https://doi.org/10.1145/355984.355989"], IP=["Ipsen, Randomized preconditioned normal equations\n§1, §2 and Figure 1, November 2026","https://doi.org/10.1093/imanum/drag120"], EP=["Epperly, Meier, Nakatsukasa, Fast randomized least-squares solvers\nAlgorithm 3 and Sections 6–8","https://arxiv.org/abs/2406.03468"], HERE=["Local measurements and artwork\nDerivations, reproducibility, and limitations","method.html"];
const BL=["Avron, Maymounkov and Toledo, SIAM J. Sci. Comput. (2010), §2: mixing and preconditioning are not the same as replacing the loss","https://epubs.siam.org/doi/10.1137/090767911"];
const ILLC=["NIST ILLC1850: archived operator and right-hand side","https://math.nist.gov/MatrixMarket/data/Harwell-Boeing/lsq/illc1850.html"];
const SVD={"1850":{"normx":16200.643684029259,"relativeResidual":0.00018837881607292368,"kappa":1404.9046829260324,"changeStrong":0.050699795876668605,"changeWeak":3.608771220768824e-05},"1033":{"normx":10302.315199246937,"relativeResidual":0.00011400144944082037,"kappa":18888.133218526225,"changeStrong":0.03348364961721649,"changeWeak":1.7727347234279973e-06},"row":{"observation":64.06762598,"pred":64.04035029362058,"summands":[[1,228.39283786188818],[258,-164.1679744178765],[550,0.0022288484424923655],[698,-0.18674199883359416]]}};
const originalNames=["Sketching Least Squares","Original matrix","Original objective","Mixing rows","Fewer scoring coordinates","Worked problem","Original loss","Sketch loss","Different optimum","One sketch, two uses","New coordinates","Same original residual","Orthonormal inside the sketch","Test the original operator","Fix a budget","Calibration matrix","Twenty steps","Forty steps","Original residual","A different metric","Freeze the held protocol","Held: twenty","Held: forty","Different sketch seeds","Ranking reversal","Keep the sketch solution","Correction solves","Warm versus cold","Fresh archive","Check stationarity","Recent perturbation result","Different refinement solver","Keep the equations","References and credits"];
const extra={34:"Follow one archived equation",35:"Measured prediction and residual",36:"Same coefficient movement, two consequences",37:"Reveal the sensitive and weak directions",38:"Transfer to ILLC1033",39:"Predict which perturbation ILLC1033 could notice"};
const order=[0,1,34,35,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,36,37,20,21,22,23,24,25,26,27,28,39,38,29,30,31,32,33];
const names=order.map(i=>originalNames[i]??extra[i]);
const slides=order.map((i,j)=>({label:names[j],sources:i===0?[DATA,LSQR]:i===9||i===12?[BL,LSQR]:i===13?[HERE,ILLC]:i===30?[IP]:i===31?[EP]:i>=34?[ILLC,HERE,DATA]:[]}));
const n=names.length, clamp=(x,l,h)=>Math.max(l,Math.min(x,h)), lerp=(a,b,p)=>a+(b-a)*p, ease=p=>p*p*(3-2*p), esc=x=>String(x).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s])), num=x=>x>=.001?x.toPrecision(3):x.toExponential(2).replace("e-","e−");
const tx=(x,y,s,z=29,c=W,a="start")=>'<text x="'+x+'" y="'+y+'" font-size="'+z+'" text-anchor="'+a+'" fill="'+c+'">'+esc(s)+'</text>';
const line=(x,y,u,v,c=L,z=2,d="")=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+z+'" '+(d?'stroke-dasharray="'+d+'"':'')+'/>';
const point=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+B+'" stroke-width="2"/>';
const poly=(p,c,w=4,d="")=>p.length?'<polyline fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" '+(d?'stroke-dasharray="'+d+'"':'')+' points="'+p.map(([x,y])=>x.toFixed(2)+','+y.toFixed(2)).join(" ")+'"/>':'';
const photo=(x,y,w,h)=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" href="media/survey.png" preserveAspectRatio="none"/>';
const grp=(op,s)=>'<g opacity="'+clamp(op,0,1)+'">'+s+'</g>';
const ttl=(s,b="")=>tx(87,98,s,48)+(b?tx(90,141,b,25,D):"");
const sw=(x,y,s,c)=>line(x,y-8,x+32,y-8,c,4)+tx(x+43,y,s,21,c);
const score=(x,y,v,l,c)=>tx(x,y,v,57,c,"middle")+tx(x,y+48,l,27,W,"middle");
const formula=[];
const fm=(s,x=133,y=252,w=1014)=>formula.push([s,x,y,w]);
const labels={6:[0,40,10,"Second coefficient",v=>(v/10).toFixed(1)],7:[0,40,20,"Second coefficient",v=>(v/10).toFixed(1)],11:[0,20,10,"y₂",v=>(v/10).toFixed(1)],17:[1,50,40,"Full-solve steps",String],22:[1,50,40,"Full-solve steps",String],23:[1,4,1,"Fixed sketch",v=>String(H.bySeed[v-1].seed)],27:[1,50,20,"Full-solve steps",String],29:[1,50,40,"Full-solve steps",String]};
const values=Object.fromEntries(Object.entries(labels).map(([i,d])=>[i,d[2]]));
function cover(q){
 const p=ease(q);
 return photo(lerp(736,679,p),lerp(32,61,p),lerp(421,391,p),lerp(641,596,p))
 +grp(1-q/.56,tx(84,305,"Sketching",84)+tx(84,406,"Least Squares",84))
 +grp((q-.64)/.36,tx(93,230,"1850",72,T)+tx(94,275,"archived equations",33,D)+tx(93,395,"712",72,W)+tx(94,440,"coefficients",33,D)+tx(94,572,"ILLC1850",32)+tx(94,611,"Nonzero locations",23,D));
}
function mixing(i){
 let s=ttl(i===2?"Which rows score the error?":i===3?"Mix A and b together":"Score 1050 mixed entries");
 for(let r=0;r<10;r++){
  const y=193+36*r,x=465+r%2*24,e=212+(3*r%7)*43,c=r%3===0?T:L;
  s+=line(135,y,x,y,c,r%3===0?4:2);
  if(i>=3)s+=poly([[x,y],[544,y],[656,e],[729,e]],c,3);
 }
 s+=tx(135,160,"Original residual",27,T)+tx(136,594,"1850 entries",40);
 if(i===2)fm("\\|Ax-b\\|_2^2",683,296,400);
 if(i===3||i===4)fm("S(Ax-b)=(SA)x-Sb",656,144,537);
 if(i>=3)s+=tx(749,593,i===3?"Pad, sign, then mix":"1050 sampled mixtures",38,P);
 if(i===4)for(let r=0;r<7;r++)s+=line(740,212+43*r,1042,212+43*r,r%3===1?L:P,r%3===1?1:3,r%3===1?"5 8":"");
 return s;
}
function toy(i){
 const orig=i!==7,short=i!==6,x=k=>207+k*205,y=v=>523-v*35;
 let s=ttl(i===8?"Where the minima land":"One fitted coefficient")+line(x(0),y(0),x(4),y(0))+line(x(0),y(0),x(0),y(10));
 for(let k=0;k<=4;k++)s+=tx(x(k),561,k,23,D,"middle");
 for(const k of [0,2,6,10])s+=tx(186,y(k)+8,k,23,D,"end");
 s+=tx(210,153,"Squared residual",24,D)+tx(1060,562,"x₂",26);
 const f=v=>(v-1)**2+(v-3)**2,g=v=>(v-1)**2,arr=(fn)=>Array.from({length:61},(_,j)=>[x(j/15),y(fn(j/15))]);
 if(orig)s+=poly(arr(f),T)+sw(817,180,"Original rows",T);
 if(short)s+=poly(arr(g),P)+sw(817,231,"Kept rows",P);
 if(i===6||i===7){const q=values[i]/10;s+=point(x(q),y((orig?f:g)(q)),10,orig?T:P);
  s+=tx(208,614,orig?'Compare x₂ to both recorded values: 1 and 3.':'Now compare x₂ only to the retained value: 1.',27,D);}
 if(i===8)s+=point(x(2),y(2),10,T)+point(x(1),y(0),10,P)+tx(x(2)+19,y(2)-15,"x₂ = 2",28,T)+tx(x(1)+16,508,"x₂ = 1",28,P);
 return s;
}
function grid(i){
 if(i===12){
  fm("SA=QR",99,182,440);fm("S(AR^{-1})=Q",646,182,485);
  let a=ttl("Orthonormal inside the sketch");
  for(let j=0;j<4;j++)a+=line(180+40*j,345,180+40*j,506,P,6)+line(892+44*j,345,892+44*j,506,T,6);
  return a+poly([[445,424],[792,424],[767,409]],Y,4)+poly([[792,424],[767,439]],Y,4)+tx(237,574,"Sketch before QR",28,P,"middle")+tx(961,574,"Q has κ₂ = 1",29,T,"middle");
 }
 fm(i===10?"y=Rx":"AR^{-1}y-b=Ax-b",183,177,914);
 let a=ttl(i===10?"A new coordinate grid":"The residual does not change");
 for(const [x,k] of [[319,.74],[938,1.5]]){
  for(let j=-2;j<=2;j++)a+=line(x+j*46*k,315,x+j*46*k,521,L,1)+line(x-155,417+j*45,x+155,417+j*45,L,1);
  a+=point(x+48*k,417-((stateOr(i)-1)*75),11,T)+tx(x,565,k<1?"x coordinates":"y coordinates",29,W,"middle");
 }
 return a+poly([[511,417],[730,417],[707,403]],Y,4)+poly([[730,417],[707,433]],Y,4);
}
const stateOr=i=>i===11?values[i]/10:1.4;
function spectrum(){
 const a=H.singularSample,b=H.bySeed[0].samples,x=i=>169+i/89*866,y=v=>190-Math.log10(v)/3.4*331;
 let s=ttl("Check the original operator","ILLC1850");
 for(let k=0;k>=-3;k--)s+=line(170,y(10**k),1041,y(10**k),L,1)+tx(151,y(10**k)+8,10**k,22,D,"end");
 return s+poly(a.map((v,i)=>[x(i),y(v/a[0])]),P)+poly(b.map((v,i)=>[x(i),y(v/b[0])]),T)+tx(175,568,"Singular values / largest",25,D)+tx(939,568,"smallest",25,D)+sw(314,629,"A: κ₂ = 1405",P)+sw(672,629,"AR⁻¹: κ₂ = 6.04",T);
}
function chart(ds,seed,metric,last,opt={}){
 const d=ds.bySeed[seed],x=i=>174+(i-1)/49*844, mx=metric===0?2:0,mn=metric===1?-4.35:-7,y=v=>173+(mx-clamp(Math.log10(Math.max(v,1e-15)),mn,mx))/(mx-mn)*368;
 let s="";
 for(let k=Math.ceil(mn);k<=mx;k++)s+=line(174,y(10**k),1018,y(10**k),L,1)+tx(153,y(10**k)+7,k===0?"1":"10"+({2:"²",1:"¹","-1":"⁻¹","-2":"⁻²","-3":"⁻³","-4":"⁻⁴","-5":"⁻⁵","-6":"⁻⁶","-7":"⁻⁷"}[k]),22,D,"end");
 for(const k of [1,10,20,30,40,50])s+=line(x(k),541,x(k),547,L)+tx(x(k),579,k,22,D,"middle");
 s+=tx(1061,579,"Step",20,D)+tx(176,155,["Relative coefficient error","Relative residual","Normalized stationarity"][metric],25,W);
 if(opt.ref&&metric===1){const a=y(ds.reference[1]);s+=line(174,a,1018,a,D,1,"6 7")+tx(1038,a-8,"Reference",20,D);}
 if(!opt.hide){const a=y(d.sketch[metric]);s+=line(174,a,1018,a,P,3,"9 8")+tx(1038,a-8,"Sketch only (fixed)",21,P);}
 if(last>0){
  const far=clamp(last,1,50);
  for(const k of opt.k||["cold"]){
   const c=k==="warm"?Y:T, arr=d[k].slice(0,far).map((r,i)=>[x(i+1),y(r[metric])]);
   s+=poly(arr,c)+point(arr.at(-1)[0],arr.at(-1)[1],6,c);
  }
  if(opt.mark)s+=line(x(far),173,x(far),541,Y,2,"5 8");
 }
 if(opt.key)s+=sw(681,151,"From zero",T)+(opt.k?sw(902,151,"Correct the sketch",Y):"");
 return s;
}
function observed(i){
 const q=SVD.row, p=q.summands[0][1], m=q.summands[1][1], rem=q.summands.slice(2).reduce((a,b)=>a+b[1],0);
 const first=i===34;
 let s=ttl(first?"Follow one archived surveying equation":"What the measured row can test","ILLC1850, one original observation");
 if(first){
  const x=v=>165+v*3.7,y=370;
  s+=line(165,y,1060,y,L,3)+line(165,y-17,165,y+23,D);
  s+=poly([[x(0),266],[x(p),266],[x(p)-16,257],[x(p),266],[x(p)-16,275]],T,4)+
    poly([[x(p),320],[x(p+m),320],[x(p+m)+16,311],[x(p+m),320],[x(p+m)+16,329]],P,4);
  s+=line(x(p),260,x(p),383,L,2,"6 5")+line(x(p+m),317,x(p+m),392,Y,3,"6 5");
  s+=tx((x(p)+x(0))/2,239,"Coefficient 1 contributes +"+p.toFixed(3),29,T,"middle")+
    tx((x(p)+x(p+m))/2,309,"Coefficient 258 contributes "+m.toFixed(3),27,P,"middle")+
    tx(500,485,"Two smaller terms together: "+rem.toFixed(3),29,D)+
    tx(500,560,"The original row records "+q.observation.toFixed(3)+".",32,W);
 }else{
   s+=score(317,333,bfmt(q.observation),"Recorded right-hand side",P)+score(952,333,bfmt(q.pred),"Predicted by the full fit",T)+line(632,239,632,483,L,2);
   s+=tx(640,531,"One row’s residual: "+(q.pred-q.observation).toFixed(3),39,Y,"middle")+
    tx(640,584,"Residual uses the unrounded values.",25,D,"middle")+
    tx(640,628,"The archive gives the reading, not the true coefficients.",27,D,"middle");
 }
 return s;
}
function bfmt(x){return x.toFixed(3);}
function strength(i){
 const q=SVD[i===38?"1033":"1850"], shown=i!==36, final=i===38;
 let s=ttl(final?"Try the same move on the smaller archive":shown?"One movement barely changes the predictions.":"How much do the predicted rows move?",final?"ILLC1033: a separate archived operator":"ILLC1850: two equal-length coefficient perturbations");
 const scale=5.2, X=v=>192+757*v/scale,y=[272,419];
 for(const [j,[label,v,c]] of [["Strongest singular direction",q.changeStrong,T],["Weakest singular direction",q.changeWeak,P]].entries()){
  const z=v*100;
  s+=tx(192,y[j]-30,label,31,c)+line(192,y[j]+11,949,y[j]+11,L,15);
  if(shown)s+=line(192,y[j]+11,X(z),y[j]+11,c,15)+point(X(z),y[j]+11,7,c)+tx(1125,y[j]+23,z<.01?z.toFixed(5)+"%":z.toFixed(2)+"%",29,c,"end");
 }
 if(shown)s+=tx(192,548,"Change in predicted rows ÷ norm of recorded readings",28,D);
 if(final)s+=tx(193,611,"Same 1% coefficient perturbation. No refitting.",31,Y);
 else if(!shown)s+=tx(192,550,"For each 1% coefficient move, subtract old predicted rows from new.",28,D)+tx(192,609,"The recorded values b stay fixed.",29,Y);
 return s;
}
function frame(i,p=1,prev=-1,next=-1){
 formula.length=0;
 if(i===34||i===35)return observed(i);
 if(i===39){const q=SVD["1033"];
  return ttl("Which movement would the data hardly notice?","Hold the perturbation size at 1% of the ILLC1033 coefficient norm")+
    score(642,364,Math.round(q.kappa).toLocaleString(),"Largest singular value ÷ smallest",Y)+
    tx(640,580,"Commit to a direction before seeing either change.",31,D,"middle");
 }
 if(i>=36&&i<=38)return strength(i);
 if(i<2)return cover(i);
 if(i<=4)return mixing(i);
 if(i===5){fm("A=\\begin{bmatrix}4&0\\\\0&1\\\\0&1\\end{bmatrix},\\qquad b=\\begin{bmatrix}8\\\\1\\\\3\\end{bmatrix}",115,229,1050);return ttl("A small worked problem")+tx(640,494,"Hold x₁ at 2.",39,T,"middle")+tx(640,557,"Where should x₂ go?",35,W,"middle");}
 if(i<=8)return toy(i);
 if(i===9){fm("SA=QR",415,168,430);return ttl("One sketch, two uses")+poly([[644,290],[644,350],[310,459]],L,4)+poly([[644,350],[971,459]],L,4)+tx(310,518,"Replace the objective",36,P,"middle")+tx(971,518,"Change coordinates",36,T,"middle");}
 if(i<=12)return grid(i);
 if(i===13)return spectrum();
 if(i===14)return ttl("Choose before seeing the curves")+tx(640,300,"Which estimate should we return",48,W,"middle")+tx(640,364,"after only 20 full-solve steps?",48,W,"middle")+tx(640,482,"Sketch only or change coordinates and iterate?",31,D,"middle");
 if(i===15)return ttl("Calibration: WELL1850")+chart(A,0,0,0,{hide:false});
 if(i===16)return ttl("Calibration: 20 steps")+chart(A,0,0,20,{key:true,mark:true});
 if(i===17)return ttl("Try a different budget")+chart(A,0,0,prev===16?Math.round(lerp(20,values[17],p)):values[17],{key:true,mark:true});
 if(i===18)return ttl("Score the original rows")+chart(A,0,1,40,{ref:true,key:true,mark:true});
 if(i===19){fm("\\frac{\\|x-x_*\\|_2}{\\|x_*\\|_2}\\hspace{2cm}\\frac{\\|Ax-b\\|_2}{\\|b\\|_2}",105,240,1070);return ttl("Two different comparisons")+tx(404,446,"Distance to a numerical solution",29,T,"middle")+tx(874,446,"Mismatch to archived rows",29,P,"middle")+tx(640,573,"Neither measures error against true ground coordinates.",30,D,"middle");}
 if(i===20)return ttl("Separate archived matrix","ILLC1850")+score(284,371,"1050","mixed rows",T)+score(642,371,"119","same sketch seed",W)+score(998,371,"20 and 40","same checkpoints",P)+tx(640,560,"The paired files share the original right-hand side.",29,D,"middle");
 if(i===21)return ttl("ILLC1850: 20 steps")+chart(H,0,0,20,{key:true,mark:true});
 if(i===22)return ttl("ILLC1850: try a longer budget")+chart(H,0,0,prev===21?Math.round(lerp(20,values[22],p)):values[22],{key:true,mark:true});
 if(i===23)return ttl("ILLC1850: change only the sketch")+chart(H,values[23]-1,0,40,{key:true,mark:true});
 if(i===24){const d=H.bySeed[0];return ttl("The ranking reverses")+tx(640,212,"Relative coefficient error",34,D,"middle")+score(283,386,num(d.cold[19][0]),"20 full steps",T)+score(640,386,num(d.sketch[0]),"Sketch only",P)+score(990,386,num(d.cold[39][0]),"40 full steps",T)+line(159,477,1122,477,L)+tx(640,571,"Iteration count is not elapsed time.",28,D,"middle");}
 if(i===25){fm("x=x_s+R^{-1}d");return ttl("Start at the sketch's estimate")+tx(640,483,"At d = 0, the estimate is xₛ.",39,T,"middle")+tx(640,560,"Then correct it using the original rows.",29,D,"middle");}
 if(i===26){fm("\\min_d\\|\\,AR^{-1}d-(b-Ax_s)\\,\\|_2");return ttl("The correction sees every original row")+tx(325,463,"Same transformed operator",30,W,"middle")+tx(940,463,"New right-hand side",30,T,"middle");}
 if(i===27)return ttl("A better starting point")+chart(H,0,0,prev===26?Math.max(1,Math.round(lerp(1,values[27],p))):values[27],{k:["cold","warm"],key:true,mark:true});
 if(i===28)return ttl("Try a new-sized archive","ILLC1033")+score(315,381,"1033","original rows",T)+score(640,381,"320","coefficients",W)+score(965,381,"472","mixed rows",P)+tx(640,563,"Does a smaller residual settle coefficient accuracy?",32,W,"middle");
 if(i===29)return ttl("Check stationarity on the original rows")+chart(V,0,2,values[29],{k:["cold","warm"],key:true,mark:true});
 if(i===30){fm("A_p=AR_s^{-1},\\qquad\\kappa_2(A_p)\\leq 10");return ttl("One recent stability analysis","Ipsen, November 2026")+tx(640,474,"The residual still enters the error bound.",41,T,"middle")+tx(640,554,"Preconditioned normal equations, not this LSQR run",27,D,"middle");}
 if(i===31){fm("b-Ax_k\\quad\\longrightarrow\\quad\\text{refinement step}");return ttl("A stronger refinement claim","Epperly, Meier and Nakatsukasa")+tx(640,474,"Backward stability asks about nearby inputs.",39,T,"middle")+tx(640,554,"Different algorithm and hypotheses",27,D,"middle");}
 if(i===32)return photo(766,86,342,522)+tx(93,312,"Change the coordinates.",57)+tx(93,391,"Keep the equations.",57,Y);
 return "";
}
const fit=()=>stage.style.setProperty("--fit",Math.min(innerWidth/1280,innerHeight/720));
addEventListener("resize",fit);fit();
const seek=ProjectionControls.mount({count:n,goTo:i=>go(i,true),replayAtEnd:true});
document.querySelector(".projection-seek input").dataset.guilloche="off";
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let pos=0,target=0,from=0,out=0,start=0,duration=1,animate=0,moving=false,paused=false,hold=0,controlId=-1,lastMath="";
function controls(i){
 if(i===controlId)return;
 controlId=i; cts.replaceChildren();
 const z=labels[i];if(!z)return;
 const [a,b,d,name,fmt]=z,l=document.createElement("label"),sp=document.createElement("span"),o=document.createElement("span"),r=document.createElement("input");
 l.className="slide-control";l.style.cssText="inset:602px 141px 53px 141px";sp.textContent=name;o.className="read";o.textContent=fmt(values[i]);sp.append(o);
 r.type="range";r.min=a;r.max=b;r.step=1;r.value=values[i];r.setAttribute("aria-label",name);r.setAttribute("aria-valuetext",fmt(values[i]));
 r.addEventListener("input",()=>{values[i]=r.valueAsNumber;o.textContent=fmt(values[i]);r.setAttribute("aria-valuetext",o.textContent);if(moving)go(target,true);else paint();});
 l.append(sp,r);cts.append(l);
}
function paint(){
 formula.length=0;
 const idx=Math.round(pos);
 const a=Math.floor(pos),u=pos-a, first=order[a], second=order[Math.min(a+1,n-1)];
 let i=order[idx],op=1,svg="";
 if(a===0&&u>0){svg=cover(pos);}
 else if(u>0&&[[16,17],[21,22],[26,27]].some(([x,y])=>first===x&&second===y&&[order[Math.round(from)],order[out]].includes(x)&&[order[Math.round(from)],order[out]].includes(y))){
  i=second;svg=frame(i,ease(u),first,second);
 }else{
  if(u>1e-5&&1-u>1e-5)op=clamp((Math.abs(u-.5)-.035)/.465,0,1);
  if(op>.0001)svg=frame(i);
 }
 plot.innerHTML=svg;plot.style.opacity=op;
 const f=JSON.stringify(formula);if(f!==lastMath){lastMath=f;fx.replaceChildren();for(const [v,x,y,w] of formula){const e=document.createElement("div");e.className="formula";e.style.cssText="left:"+x+"px;top:"+y+"px;width:"+w+"px";katex.render(v,e,{throwOnError:true,displayMode:true});fx.append(e);}}
 fx.style.opacity=op;
 controls(!moving?i:((i===order[target]&&[17,22,27].includes(i)&&Math.abs(target-pos)<.7)?i:-1));
 refs.hidden=idx!==n-1||moving;stage.dataset.frame=idx;stage.dataset.position=pos.toFixed(5);
}
function settle(i){moving=false;paused=false;pos=target=i;seek.update(i);aria.textContent="Slide "+(i+1)+" of "+n;paint();dispatchEvent(new CustomEvent("talk-slide",{detail:i}));}
function tick(now){if(!moving||paused)return;const p=clamp((now-start)/duration,0,1);pos=lerp(from,out,p);paint();if(p===1)settle(out);else animate=requestAnimationFrame(tick);}
function go(i,immediate=false){
 i=clamp(Math.round(i),0,n-1);cancelAnimationFrame(animate);paused=false;
 if(i===target&&pos===i&&!moving)return;
 if(immediate||reduced.matches||Math.abs(i-pos)>1.1){settle(i);return;}
 from=pos;out=target=i;moving=true;start=performance.now();duration=Math.max(80,(Math.min(from,i)<1.005?1450:[17,22,27].includes(order[i])?1200:580)*Math.abs(i-from));seek.update(i);animate=requestAnimationFrame(tick);
}
function toggle(){if(!moving)return;if(!paused){paused=true;hold=performance.now();cancelAnimationFrame(animate);}else{paused=false;start+=performance.now()-hold;animate=requestAnimationFrame(tick);}}
addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest("input,button,a,textarea"))return;const k=e.key;
 if(["ArrowRight","ArrowDown","PageDown"].includes(k)){e.preventDefault();go(target+1);}
 else if(["ArrowLeft","ArrowUp","PageUp"].includes(k)){e.preventDefault();go(target-1);}
 else if(k==="Home"){e.preventDefault();go(0,true);}
 else if(k==="End"){e.preventDefault();go(n-1,true);}
 else if(k===" "||k.toLowerCase()==="p"){e.preventDefault();toggle();}
 else if(k.toLowerCase()==="r"){e.preventDefault();const done=target===0?1:target;go(done-1,true);go(done);}
});
const h=document.createElement("h1");h.textContent="References and credits";const ol=document.createElement("div"),note=document.createElement("p");note.textContent="Opening artwork plots actual nonzero entries from NIST ILLC1850. It is not a map of the survey.";refs.append(h,ol,note);TalkSources.render(ol,TalkSources.collect(slides),{columns:1});
window.Talk={get frame(){return Number(stage.dataset.frame);},get position(){return pos;},get target(){return target;},get paused(){return paused;},get moving(){return moving;},go,slides};
settle(0);
})();

