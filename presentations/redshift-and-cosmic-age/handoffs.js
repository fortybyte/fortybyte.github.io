'use strict';
const mix=(a,b,t)=>a+(b-a)*t;
const portion=(value,offset)=>Math.max(0,Math.min(1,value-offset));
const blend=(p,a,b)=>portion((p-a)/(b-a),0);
function appear(id,alpha){
  const node=document.getElementById(id);
  node.setAttribute('opacity',alpha);
  node.setAttribute('aria-hidden',alpha<.01);
}
function spectrumStage(){
  const small=window.innerWidth<=650;
  const w=small?400:930, height=small?490:455;
  const x=small?24:225, end=w-(small?23:38), width=end-x;
  const obsY=small?136:65, labY=small?270:225, rulerY=small?358:332;
  const fromWavelength=nm=>x+width*(nm-400)/200;
  const fluxY=flux=>obsY+90-(flux-.5)*49;
  const curve=stewardFlux.map((flux,i)=>(i?'L':'M')+
    fromWavelength(stewardStartNm+i*stewardStepNm).toFixed(2)+' '+fluxY(flux).toFixed(2)).join(' ');
  const trace=label(x,obsY-7,'3C 273 · relative flux, 2008')+
    line(x,fluxY(1),end,fluxY(1),'#3f4447','stroke-dasharray="2 5"')+
    label(x-4,fluxY(1)+5,'1','end')+path(curve,'#ededec',2);
  function guides(nm,y,color,above){
    const px=fromWavelength(nm);
    const mark=line(px,y-6,px,y+6,color,'stroke-width="2"')+
      line(px-5,y-6,px+5,y-6,color,'stroke-width="2"');
    const group=nm===503.2?'gamma':'reference';
    const start=above?y+8:y+26;
    const leader=line(px,start,px,start,color,`stroke-dasharray="3 5" data-guide="${group}" data-end="${rulerY}"`)+
      `<g data-reading="${group}">`+dot(px,rulerY,4,color)+label(px,rulerY+(above?-13:28),nm.toFixed(1),'middle',above?'hot':'cold')+'</g>';
    return {mark,leader};
  }
  function fluxAt(nm){return fluxY(stewardFlux[Math.round((nm-stewardStartNm)/stewardStepNm)]);}
  const ob=guides(563.2,fluxAt(563.2),amber,true),lb=guides(486.1,labY,blue,false);
  const og=guides(503.2,fluxAt(503.2),amber,true),lg=guides(434,labY,blue,false);
  const smallField=small?70:146, full=small?343:382;
  const fullX=(w-full)/2,fullY=small?42:8,dockX=small?22:24,dockY=small?8:65;
  const field=`<g id="target-field" data-full-x="${fullX}" data-full-y="${fullY}" data-full="${full}" data-dock-x="${dockX}" data-dock-y="${dockY}" data-dock="${smallField}">
    <image href="quasar.jpg" width="705" height="696"/><circle cx="354" cy="347" r="42" fill="none" stroke="${amber}" stroke-width="2" vector-effect="non-scaling-stroke"/></g>
    <text id="target-label" class="light">3C 273 · Hubble</text>`;
  const labs=[410.2,434,486.1].map(nm=>line(fromWavelength(nm),labY-10,fromWavelength(nm),labY+4,blue,'stroke-width="3"')).join('');
  const bands='<g id="recorded-bands">'+trace+label(x,labY-28,'Hydrogen · rest wavelengths')+
    line(x,labY,end,labY)+labs+'</g>';
  const ids='<g id="beta-id">'+ob.mark+lb.mark+label(fromWavelength(563.2),fluxAt(563.2)-11,'Hβ','middle','hot')+
    label(fromWavelength(486.1),labY+22,'Hβ','middle','cold')+'</g>';
  const axis='<g id="nm-ruler">'+line(x,rulerY,end,rulerY,'#999')+
    [400,450,500,550,600].map(nm=>line(fromWavelength(nm),rulerY,fromWavelength(nm),rulerY+6,'#888')).join('')+
    label((x+end)/2,rulerY+54,'Line centers · 1963','middle')+label(x,rulerY+54,'400 nm')+label(end,rulerY+54,'600 nm','end')+ob.leader+lb.leader+lg.mark+
    label(fromWavelength(434),labY+22,'Hγ','middle','cold')+lg.leader+'</g>';
  const check='<g id="gamma-check">'+og.mark+label(fromWavelength(503.2),fluxAt(503.2)-11,'Hγ','middle','hot')+og.leader+'</g>';
  return `<svg class="tracking-stage" viewBox="0 0 ${w} ${height}" role="img" aria-label="3C 273, its Steward Observatory flux spectrum, laboratory hydrogen lines, and Schmidt’s historical wavelength measurements">${bands+ids+axis+check+field}</svg>
  <div id="stretch-result">${tex(T`1+z=\frac{563.2}{486.1}\approx1.159`,'smallmath')}</div>`;
}
function drawSpectrumStep(p){
  const field=document.getElementById('target-field'), d=field.dataset;
  const t=blend(p,0,.62),size=mix(+d.full,+d.dock,t);
  const x=mix(+d.fullX,+d.dockX,t),y=mix(+d.fullY,+d.dockY,t);
  field.setAttribute('transform',`translate(${x},${y}) scale(${size/705})`);
  const title=document.getElementById('target-label');
  title.setAttribute('x',x);title.setAttribute('y',y+size*696/705+21);
  appear('recorded-bands',blend(p,.62,1));appear('beta-id',portion(p,1));
  appear('nm-ruler',portion(p,2));appear('gamma-check',portion(p,3));
  for(const leader of document.querySelectorAll('[data-guide]')){
    const start=leader.dataset.guide==='gamma'?3:2;
    const fraction=blend(p,start+.12,start+.78);
    leader.setAttribute('y2',mix(Number(leader.getAttribute('y1')),Number(leader.dataset.end),fraction));
  }
  for(const reading of document.querySelectorAll('[data-reading]')){
    const start=reading.dataset.reading==='gamma'?3:2;
    reading.setAttribute('opacity',blend(p,start+.76,start+1));
  }
  revealText('stretch-result',portion(p,4));
}
function patchStage(){
  return svg(480,335,'Eight tracers follow the expanding cube. A point on the curve tracks its edge length against cosmic age.',
    '<g id="patch-geometry"></g>'+label(194,39,'Scale factor')+
    line(194,64,194,246,'#888')+line(194,246,451,246,'#888')+
    label(194,271,'0','middle')+label(449,271,'13.8','middle')+label(451,300,'Cosmic age (Gyr)','end')+
    label(278,213,'Flat matter + Λ','start','cold')+label(180,250,'0','end')+label(180,158,'0.5','end')+label(180,69,'1','end')+
    '<path id="patch-history" fill="none" stroke="'+blue+'" stroke-width="3"/><circle id="patch-epoch" r="5" fill="'+amber+'"/>'+
    '<text id="patch-reading" class="hot" x="20" y="300"></text>');
}
function drawPatchStep(p){
  const a=.5+.5*p,side=88*a,project=(x,y,z)=>[15+side*(x+.32*z),216-side*(y+.32*z)];
  let marks='';
  for(let axis=0;axis<3;axis++)for(const u of [0,1])for(const v of [0,1]){
    const start=[0,0,0];start[(axis+1)%3]=u;start[(axis+2)%3]=v;
    const end=[...start];end[axis]=1;
    marks+=line(...project(...start),...project(...end),'#868c90');
  }
  for(const x of [.25,.75])for(const y of [.25,.75])for(const z of [.25,.75])marks+=dot(...project(x,y,z),3,blue);
  marks+=line(...project(0,0,0),...project(1,0,0),amber,'stroke-width="3"')+label(14,246,'Edge ∝ a');
  document.getElementById('patch-geometry').innerHTML=marks;
  const coord=scale=>[194+255*cosmicAge(scale)/cosmicAge(1),246-181*scale];
  document.getElementById('patch-history').setAttribute('d',sampledPath(f=>coord(a*f),90));
  const [x,y]=coord(a),pin=document.getElementById('patch-epoch');pin.setAttribute('cx',x);pin.setAttribute('cy',y);
  document.getElementById('patch-reading').textContent=((2*a)**3).toFixed(1)+' × volume';
}

function revealText(id,alpha){
  const node=document.getElementById(id);
  node.style.opacity=alpha;
  node.setAttribute('aria-hidden',alpha<.01);
}
function drawSupernovaStep(p){
  appear('sn-mixed',portion(p,0));
  revealText('sn-curve-key',portion(p,0));
}
function drawAgeAreaStep(p){
  const clip=document.getElementById('age-interval');
  const first=mix(.475,0,portion(p,0)),last=mix(.525,1,portion(p,0));
  const width=Number(clip.dataset.width),left=Number(clip.dataset.left);
  clip.setAttribute('x',left+first*width);
  clip.setAttribute('width',(last-first)*width);
  const comparison=1-blend(p,2,2.42);
  appear('dust-curve',comparison);
  document.getElementById('dust-fill').setAttribute('opacity',.27*comparison);
  revealText('compare-caption',comparison);
  revealText('age-totals',portion(p,1));
  appear('quasar-epoch',blend(p,2.12,2.65));
  appear('lookback-fill',blend(p,2.45,2.86));
  appear('time-regions',blend(p,2.62,3));
  appear('time-values',blend(p,3.12,3.78));
  revealText('age-benchmark',blend(p,3.72,4));
}
