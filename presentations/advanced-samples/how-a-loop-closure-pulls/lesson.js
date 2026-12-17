"use strict";
const rows=[
 ["How a loop closure pulls on a map","Twelve invented positions; one additional measurement.","If we insist 2 and 7 coincide, where can the disagreement go?","The old links each want to preserve a displacement. Forcing the new link to fit can move points far from it.", "2-7",false,5],
 ["How much can the new edge win?","Same synthetic map, same endpoints, different weight.","Move the slider. Can the 2–7 gap shrink without moving the rest of the map?","The dashed map is the no-closure reference, not ground truth for a real robot. The new closure shifts the entire best-fit map.", "2-7",true,5],
 ["Can the new edge cut the gap in half?","Every dashed restraint has weight 1. The old graph gives endpoint compliance R ≈ 1.06, so the fraction left at unit closure weight is 1 / (1 + R).","Will the gap end up above or below half the original?","It leaves about 49% of the gap. Higher compliance means the endpoints move more for the same pull; it says nothing about whether the new measurement is true.", "2-7",true,4],
 ["Remove one different link","Nothing about the 2–7 measurement changed.","Before revealing, would removing link 7–10 let the new endpoints move closer? Would it increase or decrease total movement?","For this graph it increases effective resistance and lets the endpoints come closer. The size of the whole shift depends on how the displacement spreads.", "2-7",true,5],
 ["Try a new pair","Same weight, different locations.","What stays fixed when the pair changes?","Point 0 stays anchored. The edge placements, baseline gap, and influence pattern are distinct; the single weight is not an error budget.", "0-5",true,5],
 ["Does that repair improve the whole map?","The same synthetic map, with a changed pair.","At the same weight, compare gap remaining with how far all the points move.","These are different readouts. A small new-edge residual can coexist with large overall deformation. Compare the same quantities on the earlier 2–7 pair.", "0-5",true,5],
 ["One final check","A third synthetic pair. No result is shown yet.","If weight is exactly zero, does changing the chosen pair move anything?","With weight zero, the closure is ignored. All twelve points match the reference exactly, for every pair.", "9-11",true,0],
];
const W=[0,.125,.25,.5,1,2,4,8,16],$=s=>document.querySelector(s);let i=0,shown=false;const svg=$("#map"),r=$("#weight");
const S="http://www.w3.org/2000/svg";
function s(tag,a,t){const e=document.createElementNS(S,tag);Object.entries(a).forEach(([k,v])=>e.setAttribute(k,v));if(t!==undefined)e.textContent=t;svg.appendChild(e);return e}
const cx=x=>90+75*x,cy=y=>380-72*y;
function seg(p,q,c){s("line",{x1:cx(p[0]),y1:cy(p[1]),x2:cx(q[0]),y2:cy(q[1]),class:c})}
function draw(){
 const [t,p,a,e,k,interactive]=rows[i], active=!$("#toggle").checked,n=W[+r.value]; const [u,v]=k.split("-").map(Number); const o=POSE.cases[k][+active+":"+n];
 $("#title").textContent=t;$("#intro").textContent=p;$("#ask").textContent=a;$("#explain").textContent=e;$("#explain").hidden=!shown;$("#param").hidden=!shown||!interactive;$("#cut").hidden=i!==3;
 $("#out").textContent=shown?"Weight "+n+"; endpoint gap "+o.endpoint.toFixed(2)+" units; map shift RMS "+o.rms.toFixed(2)+" units; endpoint compliance "+o.R.toFixed(2):"";
 $("#reveal").textContent=shown?"Hide":"Reveal";$("#back").disabled=i===0;$("#next").disabled=i===rows.length-1;$("#count").textContent=(i+1)+" / "+rows.length;
 $(".rail span").style.width=100*(i+1)/rows.length+"%";svg.replaceChildren();
 const P=POSE.P,Q=o.Q;
 for(const [a,b] of POSE.edges){if(!active&&a===7&&b===10)continue;seg(P[a],P[b],a===7&&b===10&&i===3?"baseline cutPoint":"baseline");}
 if(shown)for(const [a,b] of POSE.edges){if(!active&&a===7&&b===10)continue;seg(Q[a],Q[b],"fit")}
 seg(shown?Q[u]:P[u],shown?Q[v]:P[v],"closure");
 P.forEach((p,j)=>{s("circle",{cx:cx(p[0]),cy:cy(p[1]),r:7,class:j===u||j===v?"pairPoint":"baselinePoint"});s("text",{x:cx(p[0])+9,y:cy(p[1])-11},j===0?"0 (fixed)":String(j))});
 if(shown)Q.forEach((p,j)=>s("circle",{cx:cx(p[0]),cy:cy(p[1]),r:5,class:j===u||j===v?"pairPoint":"fitPoint"}))
}
function move(j){i=Math.min(rows.length-1,Math.max(0,j));shown=false;r.value=rows[i][6];$("#toggle").checked=false;draw()}
$("#back").onclick=()=>move(i-1);$("#next").onclick=()=>move(i+1);$("#reveal").onclick=()=>{shown=!shown;draw()};
r.oninput=draw;$("#toggle").oninput=draw;
document.addEventListener("keydown",e=>{if(e.target instanceof HTMLInputElement)return;if(e.key==="ArrowRight")move(i+1);if(e.key==="ArrowLeft")move(i-1);if(e.key===" "){e.preventDefault();$("#reveal").click();}if(e.key==="Home")move(0);if(e.key==="End")move(rows.length-1)});move(0);
