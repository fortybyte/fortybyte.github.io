'use strict';
// The two portraits are registered crops in the 1280 × 867 Roman release.
// Only the opening photograph has sky coordinates. Subsequent positions are model distances.
const portraits=[[519,455],[672,452]];
const easeField=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
function fieldStage(view){
 const branches=view==='branches';
 const definitions=portraits.map(([x,y],i)=>`<g id="portrait-${i}" mask="url(#edge)"><use href="#abell-source" x="${-x}" y="${-y}"/></g>`).join('');
 const rows=(branches?['Freeze','Rip','Crunch']:['']).map((name,i)=>`<g data-row="${i}">
   <line data-gap stroke="#aaa99e" stroke-width="1.4"/>
   <use href="#portrait-0" data-left/><use href="#portrait-1" data-right/>
   <text data-name x="68" fill="${[C.teal,C.fire,C.gold][i]}" font-size="26">${name}</text>
   <text data-ratio text-anchor="middle" fill="#f2f0e9" font-size="20"></text>
 </g>`).join('');
 const observed=view==='sky'||view==='arrive';
 return `<div class="field-stage" ${view==='sky'?'':'id="motion" data-motion="'+view+'"'}><svg viewBox="${view==='arrive'?'335.5 235.25 520 292.5':'0 0 1280 720'}" role="img" aria-label="${observed?'Roman observation of Abell 3128':'Model separation of two unbound galaxies'}">
 <defs><radialGradient id="edgeFade"><stop offset="53%" stop-color="white"/><stop offset="100%" stop-color="black"/></radialGradient><mask id="edge" maskUnits="userSpaceOnUse" x="-40" y="-40" width="80" height="80"><circle r="39" fill="url(#edgeFade)"/></mask>${definitions}</defs>
 ${branches?'':'<use id="roman-field" href="#abell-source" y="-73.5"/>'}
 ${observed?'<text class="field-location" x="62" y="650">Abell 3128</text>':rows+'<text class="field-location" id="model-key" x="68" y="77">Model · two unbound galaxies</text><text id="field-clock" x="1210" y="77" text-anchor="end" fill="#f2f0e9" font-size="27"></text>'}
 ${view==='arrive'?`<g data-step="1" fill="none" stroke="${C.gold}" stroke-linecap="round">
  <circle cx="519" cy="381.5" r="44" stroke-width="2.5" stroke-dasharray="1 9"/>
  <circle cx="672" cy="378.5" r="44" stroke-width="2.5" stroke-dasharray="1 9"/>
  <line x1="570" y1="380.5" x2="621" y2="379.5" stroke-width="2" stroke-dasharray="1 7"/>
  <text x="595.5" y="492" text-anchor="middle" fill="#f2f0e9" font-size="28" stroke="#090b0f" stroke-width="7" paint-order="stroke" stroke-linejoin="round">Every ending of the universe is the story of a gap like this.</text>
 </g>`:''}
 </svg></div>`;
}
function setPair(row,x,y,distance,zoom,dy=0){
 row.querySelector('[data-left]').setAttribute('transform',`translate(${x} ${y}) scale(${zoom})`);
 row.querySelector('[data-right]').setAttribute('transform',`translate(${x+distance} ${y+dy}) scale(${zoom})`);
 const gap=row.querySelector('[data-gap]');
 for(const [k,v] of Object.entries({x1:x+28*zoom,x2:x+distance-28*zoom,y1:y,y2:y+dy}))gap.setAttribute(k,v);
 const reading=row.querySelector('[data-ratio]');
 reading.setAttribute('x',x+distance/2);reading.setAttribute('y',y+46);
 row.querySelector('[data-name]').setAttribute('y',y+9);
}
function arriveField(fraction){
 const svg=document.querySelector('.field-stage svg');if(!svg)return;
 const u=easeField(fraction), w=mix(520,1280,u);
 svg.setAttribute('viewBox',[mix(335.5,0,u),mix(235.25,0,u),w,w*0.5625].join(' '));
}
function isolateField(fraction){
 const stage=document.querySelector('.field-stage'), row=stage.querySelector('[data-row]');
 const u=easeField(Math.min(1,fraction*1.8)), travel=easeField(Math.max(0,(fraction-.3)/.7));
 stage.querySelector('#roman-field').style.opacity=1-u;
 setPair(row,mix(519,564,travel),mix(381.5,360,travel),153,mix(1,1.48,travel),-3*(1-travel));
 row.querySelector('[data-gap]').style.opacity=travel;
 row.querySelector('[data-ratio]').textContent=travel>.90?'1× today’s separation':'';
 stage.querySelector('#model-key').style.opacity=travel;
 stage.querySelector('#field-clock').textContent=travel>.90?'Today':'';
}
function expansionBranches(fraction){
 const u=easeField(Math.min(1,fraction/.18)), t=Math.max(0,(fraction-.18)/.82)*16;
 const stage=document.querySelector('.field-stage');stage.dataset.time=t;
 function scaleAt(points){
   const i=points.findIndex(p=>p[0]>=t);
   if(i<=0)return i===0?points[0][1]:points[points.length-1][1];
   const [t0,a0]=points[i-1],[t1,a1]=points[i];
   return mix(a0,a1,(t-t0)/(t1-t0));
 }
 const a=[aLCDM(T0+t),scaleAt(futures().rip),scaleAt(futures().crunch)];
 stage.querySelector('#field-clock').textContent=t<.05?'Today':'+'+t.toFixed(1)+' billion years';
 stage.querySelectorAll('[data-row]').forEach((row,i)=>{
   const y=mix(360,[195,360,525][i],u);
   setPair(row,mix(564,230,u),y,153*a[i],1.48);
   row.style.opacity=i===1?1:u;
   row.querySelector('[data-name]').style.opacity=u;
   row.querySelector('[data-ratio]').textContent=a[i].toFixed(2)+'×';
 });
}

// Pixel coordinates of the supplied 1600 × 900 NASA infographic.
// The initial view contains the actual aperture circle printed in the image.
function spectrumStage(reveal){
 return `<figure class="spectral-stage" ${reveal?'id="motion" data-motion="spectrum"':''}><svg id="spectrum-camera" viewBox="730 33 420 236.25" role="img" aria-label="Roman image of the circled source, grism trace, and extracted spectrum of the same object"><use href="#spectrum-source"/></svg></figure>`;
}
function spectrumCamera(f){
 const u=easeField(f), w=mix(420,1600,u);
 document.querySelector('#spectrum-camera').setAttribute('viewBox',[mix(730,0,u),mix(33,0,u),w,w*9/16].join(' '));
}

// Carry each right-hand galaxy to the point representing its distance at that same instant.
function landOnGraph(tracers){
 const marks=display.querySelectorAll('[data-trace]');
 if(marks.length!==tracers.length)return;
 marks.forEach((mark,i)=>{
   const r=mark.getBoundingClientRect(), from=tracers[i];
   const ghost=document.createElementNS('http://www.w3.org/2000/svg','svg');
   ghost.setAttribute('viewBox','-39 -39 78 78');ghost.setAttribute('aria-hidden','true');
   ghost.innerHTML='<use href="#abell-source" x="-672" y="-452"/>';
   ghost.classList.add('transfer-tracer');ghost.style.width=ghost.style.height=from.size+'px';
   ghost.style.left=(from.x-from.size/2)+'px';ghost.style.top=(from.y-from.size/2)+'px';
   document.body.append(ghost);
   const dx=r.x+r.width/2-from.x,dy=r.y+r.height/2-from.y;
   const move=ghost.animate([{opacity:1,transform:'none'},
    {opacity:.92,offset:.65},{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.17)`}],
    {duration:950,easing:'cubic-bezier(.28,.02,.18,1)',fill:'forwards'});
   move.onfinish=()=>ghost.remove();
 });
}
