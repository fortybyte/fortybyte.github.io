"use strict";
const $=id=>document.getElementById(id),d=$("mix");
let preset="interior",walk=0;
const lessons=[
 ['One synthetic spectrum','Which combinations of the three prototypes could produce the gold trace?','interior',0],
 ['Move the prototypes, not the target','Predict what happens to the fit while the target stays inside both triangles.','interior',0],
 ['Different weights can fit every band','At this setting both fits coincide in all 96 constructed bands; a different recipe still works.','interior',12],
 ['A pixel close to an edge','At 2.5%, component A reaches zero. Does another half point force it negative?','edge',2.5],
 ['Outside the smaller triangle','Now the closest permitted point leaves a residual. A new independent prototype measurement could rule out one dictionary even inside.','edge',3],
];
const t=Array.from({length:96},(_,i)=>i/95),b=(x,m,h)=>Math.exp(-(((x-m)/h)**2));
const e=[
 t.map(x=>.42+.20*x-.23*b(x,.28,.10)-.14*b(x,.75,.11)),
 t.map(x=>.54-.19*x+.095*b(x,.27,.13)-.17*b(x,.61,.10)),
 t.map(x=>.18+.28*x+.23*b(x,.49,.16)-.11*b(x,.86,.07))
], v=[[79,305],[432,305],[256,55]], initial={interior:[.18,.63,.19],edge:[.025,.66,.315]};
const dot=(a,b)=>a.reduce((r,x,i)=>r+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),weighted=(v,a)=>v[0].map((_,i)=>a.reduce((r,x,j)=>r+x*v[j][i],0));
const clamp=n=>Math.min(1,Math.max(0,n));
function closest(w,target,E){
 if(w.every(x=>x>=-1e-13))return w.map(x=>Math.max(0,x));
 let best;
 for(const [i,j] of [[0,1],[1,2],[2,0]]){
   const p=sub(E[j],E[i]),a=clamp(dot(p,sub(target,E[i]))/dot(p,p));let z=[0,0,0];z[i]=1-a;z[j]=a;
   const err=sub(target,weighted(E,z));const loss=dot(err,err);
   if(!best||loss<best.loss)best={loss,z};
 }
 return best.z;
}
const line=(x,y,u,v,cl="grid")=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" class="${cl}"/>`;
const path=(pts,cl)=>`<polyline points="${pts.map(p=>p.map(x=>x.toFixed(3)).join(",")).join(" ")}" class="${cl}"/>`;
const poly=(pts,cl)=>`<polygon points="${pts.map(p=>p.join(",")).join(" ")}" class="${cl}"/>`;
const text=(x,y,s)=>`<text x="${x}" y="${y}">${s}</text>`;
function render(){
 const u=d.valueAsNumber/100, a=initial[preset], T=[[1-2*u,u,u],[u,1-2*u,u],[u,u,1-2*u]], D=T.map(z=>weighted(e,z)), W=T.map(z=>weighted(v,z)), y=weighted(e,a), wc=a.map(z=>(z-u)/(1-3*u)), f=closest(wc,y,D), yf=weighted(D,f), [x1,y1]=weighted(v,a), [x2,y2]=weighted(W,f), diff=sub(y,yf),r=Math.sqrt(dot(diff,diff)/y.length);
 $("tri").innerHTML=text(22,31,"Mixture triangle")+poly(v,"outer")+poly(W,"inner")+text(64,343,"A")+text(433,343,"B")+text(250,48,"C")+line(x1,y1,x2,y2,"fit")+poly([[x2,y2-9],[x2+9,y2],[x2,y2+9],[x2-9,y2]],"fit")+`<circle cx="${x1}" cy="${y1}" r="5.5" class="target"/>`;
 const map=y=>y.map((z,i)=>[64+422*i/95,320-390*z]);
 $("spectra").innerHTML=text(22,31,"Reflectance across bands")+[.15,.3,.45,.6].map(k=>line(64,320-390*k,485,320-390*k)+text(16,325-390*k,k.toFixed(2))).join("")+e.map(h=>path(map(h),"baseline")).join("")+path(map(y),"original-fit")+path(map(yf),"new-fit")+text(60,350,"1")+text(465,350,"96")+text(180,378,"Synthetic band index");
 const fmt=x=>x.map(z=>`${(z*100).toFixed(1)}%`).join("  /  ");
 $("val").textContent=`${d.value}%`;d.setAttribute("aria-valuetext",`${d.value}% inward per off-diagonal component`);
 $("old").textContent=fmt(a);$("next").textContent=fmt(f);$("error").textContent=r<1e-12?"0 (within numerical precision)":r.toFixed(5);
 $("why").textContent=u===0?"Start with the original dictionary.":r<1e-12?"Different weights. Same predicted bands.":"The shifted dictionary cannot reach this pixel.";
 const [cap,cue]=lessons[walk];$("walkTitle").textContent=cap;$("walkCue").textContent=cue;
 $("walkRail").firstElementChild.style.width=(walk+1)*100/lessons.length+"%";
 $("walkBack").disabled=walk===0;$("walkNext").textContent=walk===lessons.length-1?"Replay":"Next";
 $("result").textContent=u===0?"The two dictionaries coincide before any move. Try the near-edge pixel, then advance the slider one step at a time.":r<1e-12?"The target is still inside both triangles. A low residual cannot tell which dictionary generated it.":`One unconstrained shifted weight would be ${(Math.min(...wc)*100).toFixed(1)}%. Enforcing nonnegative weights puts the fit on the inner edge, so the spectra separate.`;
}
for(const k of Object.keys(initial))$(k).addEventListener("click",()=>{preset=k;for(const j of Object.keys(initial))$(j).setAttribute("aria-pressed",String(j===k));render();});
function advance(i){
 walk=Math.max(0,Math.min(lessons.length-1,i));
 const row=lessons[walk];preset=row[2];d.value=String(row[3]);
 for(const k of Object.keys(initial))$(k).setAttribute("aria-pressed",String(k===preset));
 render();
}
$("walkBack").addEventListener("click",()=>advance(walk-1));
$("walkNext").addEventListener("click",()=>advance((walk+1)%lessons.length));
document.addEventListener("keydown",e=>{if(e.target.closest("input,button,summary,a"))return;if(e.key==="ArrowRight")advance((walk+1)%lessons.length);if(e.key==="ArrowLeft")advance(walk-1);if(e.key==="Home")advance(0);if(e.key==="End")advance(lessons.length-1);});
d.addEventListener("input",render);advance(0);
