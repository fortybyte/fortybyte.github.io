'use strict';
// Coda choreography: the Roman field falls back to its place on the sky, the
// Planck map takes the stage, and one measured footprint becomes the film.
// CODA (media/coda-data.js) is rendered from the same Planck SMICA map,
// colormap and footprint geometry as the bundled film, so the dive lands on
// the film's own first frame.
const codaClamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const codaSmooth=t=>{const u=codaClamp(t,0,1);return u*u*(3-2*u);};
const codaEase=t=>{const u=codaClamp(t,0,1);return u*u*u*(u*(6*u-15)+10);};
const codaWrap=a=>((a+180)%360+360)%360-180;
const CODA_ROMAN_DEG=0.75; // approximate angular width of the released widescreen crop

function codaStage(kind){
 const d=CODA,s=kind==='ascend'?d.rise:d.dive,L=s.levels;
 const layer=(src,w,h,id,alt='')=>`<img id="${id}" class="coda-layer" src="${src}" width="${w}" height="${h}" alt="${alt}" style="opacity:0" draggable="false">`;
 let inner=layer(d.allsky.file,d.allsky.w,d.allsky.h,'coda-l0')+
  L.map((v,i)=>layer(v.file,v.w,v.h,'coda-l'+(i+1))).join('');
 if(kind==='ascend')inner+=layer('roman-abell3128.jpg',1280,867,'coda-roman','Roman’s Abell 3128 field')+'<div id="coda-ring" style="opacity:0" aria-hidden="true"></div>'+
  '<p class="coda-note" style="opacity:0">the whole sky in microwaves · light from 380,000 years after the Big Bang · ±245 µK · gray: Milky Way masked</p>';
 else inner+='<svg id="coda-foot" aria-hidden="true" style="opacity:0">'+
  '<polygon class="halo" fill="none" stroke="#0e0d0c" stroke-width="4.5" stroke-linejoin="round"/><polygon fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="7 6" stroke-linejoin="round"/>'+
  '<circle class="halo" fill="none" stroke="#0e0d0c" stroke-width="4.5"/><circle fill="none" stroke="var(--gold)" stroke-width="2.2" stroke-dasharray="3 7" stroke-linecap="round"/></svg>'+
  '<p class="coda-note" style="opacity:0">a degree and a half of sky · three full moons across · measured ΔT</p>';
 const labels={ascend:'The Roman Abell 3128 field shrinks to its true place on the Planck all-sky microwave map',
  descend:'Zoom from the Planck all-sky map into one footprint of measured temperature fluctuations'};
 return `<div class="coda-stage" id="motion" data-motion="${kind}" role="img" aria-label="${labels[kind]}">${inner}</div>`;
}

function codaRefs(kind){
 const stage=document.querySelector('.coda-stage');
 if(!stage)return null;
 if(stage._kind!==kind){
  stage._kind=kind;
  stage._l=[0,1,2,3].map(i=>stage.querySelector('#coda-l'+i));
  stage._roman=stage.querySelector('#coda-roman');
  stage._ring=stage.querySelector('#coda-ring');
  stage._foot=stage.querySelector('#coda-foot');
  stage._note=stage.querySelector('.coda-note');
 }
 return stage;
}
function codaPlace(el,st){
 if(!el)return;
 if(st.o<=0){el.style.opacity=0;el.style.visibility='hidden';return;}
 el.style.visibility='visible';el.style.opacity=st.o;
 el.style.transform=`translate(${st.ax}px,${st.ay}px) rotate(${st.rot||0}deg) scale(${st.s}) translate(${-st.px}px,${-st.py}px)`;
}
function codaMap(st,x,y){ // image point -> screen point under codaPlace state
 const r=(st.rot||0)*Math.PI/180,c=Math.cos(r),si=Math.sin(r),dx=(x-st.px)*st.s,dy=(y-st.py)*st.s;
 return [st.ax+dx*c-dy*si,st.ay+dx*si+dy*c];
}

function codaScene(kind,f){
 const stage=codaRefs(kind);if(!stage||typeof CODA==='undefined')return;
 const d=CODA,S=kind==='ascend'?d.rise:d.dive,L=S.levels;
 const W=stage.clientWidth||1,H=stage.clientHeight||1,cx=W/2,cy=H/2;
 const fit0=Math.min(W/d.allsky.w,H/d.allsky.h);
 const g0=S.L0.degpx/fit0;                       // degrees per screen px at all-sky fit
 const gEnd=L[2].degpx/Math.max(W/L[2].w,H/L[2].h), lamEnd=Math.log(g0/gEnd);
 const lam=i=>Math.log(g0*(W/L[i].w)/L[i].degpx); // log-zoom at which level i is 1:1 with the stage

 let lamNow,q; // q: anchor blends from natural map position (0) to screen centre (1)
 if(kind==='descend'){
  q=codaSmooth((f-.12)/.14);
  lamNow=lamEnd*codaEase((f-.18)/.82);
 }else{
  const lamMax=Math.log(g0*W/CODA_ROMAN_DEG);    // Roman crop fitted to the stage width
  lamNow=lamMax*(1-codaEase((f-.07)/.86));
  q=1-codaSmooth((f-.9)/.1);
 }
 const g=g0*Math.exp(-lamNow);
 const natx=(W-d.allsky.w*fit0)/2+fit0*S.L0.px[0], naty=(H-d.allsky.h*fit0)/2+fit0*S.L0.px[1];
 const ax=natx+(cx-natx)*q, ay=naty+(cy-naty)*q;

 const rotFull=codaWrap(L[0].northAngle-S.L0.northAngle);
 const rot0=rotFull*codaSmooth((lamNow-(lam(0)-1.1))/1.1);
 const sts=[{ax,ay,rot:rot0,s:S.L0.degpx/g,px:S.L0.px[0],py:S.L0.px[1],o:1}];
 for(let i=0;i<3;i++)sts.push({ax,ay,rot:0,s:L[i].degpx/g,px:(L[i].w-1)/2,py:(L[i].h-1)/2,
  o:codaSmooth((lamNow-(lam(i)-.3))/.6)});
 for(let i=3;i>=1;i--)if(sts[i].o>=1){for(let j=0;j<i;j++)sts[j].o=0;break;}

 if(kind==='ascend'){
  const sR=(CODA_ROMAN_DEG/1280)/g, wR=1280*sR;
  codaPlace(stage._roman,{ax,ay,rot:0,s:sR,px:639.5,py:433,o:codaClamp((wR-7)/19,0,1)});
  const ring=stage._ring, dR=Math.max(wR*1.7,26), oRing=codaSmooth((95-wR)/45);
  ring.style.opacity=oRing;ring.style.visibility=oRing>0?'visible':'hidden';
  if(oRing>0){ring.style.left=(ax-dR/2)+'px';ring.style.top=(ay-dR/2)+'px';ring.style.width=ring.style.height=dR+'px';}
 }else{
  const svg=stage._foot;
  const o=(1-codaSmooth((lamNow-lam(1))/.5))*codaSmooth((f-.01)/.05);
  svg.style.opacity=o;svg.style.visibility=o>0?'visible':'hidden';
  if(o>0){
   svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
   const pts=d.dive.footprint.map(p=>codaMap(sts[0],p[0],p[1]));
   const ext=Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0]));
   const ptStr=pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
   const oPoly=codaSmooth((ext-26)/26);
   for(const poly of svg.querySelectorAll('polygon')){poly.setAttribute('points',ptStr);poly.style.opacity=oPoly;}
   // the ring picks up where the last beat left it (the Roman field's place)
   // and skims across the sky before settling: any patch would do.
   const skim=codaSmooth((f-.015)/.115);
   const ix=d.rise.L0.px[0]+(S.L0.px[0]-d.rise.L0.px[0])*skim;
   const iy=d.rise.L0.px[1]+(S.L0.px[1]-d.rise.L0.px[1])*skim;
   const ctr=codaMap(sts[0],ix,iy);
   for(const ring of svg.querySelectorAll('circle')){
    ring.setAttribute('cx',ctr[0].toFixed(1));ring.setAttribute('cy',ctr[1].toFixed(1));
    ring.setAttribute('r',Math.max(ext*1.3,16+2*Math.sin(Math.max(f-.13,0)*55)).toFixed(1));
    ring.style.opacity=1-oPoly;
   }
  }
 }
 if(stage._note){
  const oN=kind==='ascend'?codaSmooth((f-.93)/.05):codaSmooth((f-.965)/.03);
  stage._note.style.opacity=oN;
 }
 sts.forEach((st,i)=>codaPlace(stage._l[i],st));
}
const drawAscend=f=>codaScene('ascend',f);
const drawDescend=f=>codaScene('descend',f);

// The premiere: the arrived footprint takes its seat as the film's left panel,
// the reference film and sky locator join it, and playback begins with sound.
function prepareCoda(reduceMotion){
 const scene=document.querySelector('#composition .bad-apple-scene');if(!scene)return;
 const video=scene.querySelector('#bad-apple'),wrap=scene.querySelector('#premiere-cover-wrap'),blind=scene.querySelector('#premiere-blind');
 // Unmuted playback can be refused without a fresh user activation in this
 // window (e.g. when the advance came from the presenter-notes window): retry
 // on the next real key or pointer press instead of failing silently.
 const start=()=>video.play().catch(()=>{
  const retry=()=>{if(video.isConnected)video.play().catch(()=>{});};
  addEventListener('keydown',retry,{once:true});
  addEventListener('pointerdown',retry,{once:true});
 });
 if(reduceMotion){wrap.remove();blind.remove();start();return;}
 requestAnimationFrame(()=>{
  if(!wrap.isConnected)return;
  const sr=scene.getBoundingClientRect();
  if(!sr.height){wrap.remove();blind.remove();start();return;}
  // the video's displayed rect, from the film's known dimensions (the element
  // may not have its intrinsic ratio yet while the file is still opening)
  const vw=Math.min(sr.width,sr.height*CODA.film.w/CODA.film.h), vh=vw*CODA.film.h/CODA.film.w;
  const vx=(sr.width-vw)/2, vy=(sr.height-vh)/2, pw=vw*CODA.film.panel.w/CODA.film.w;
  Object.assign(blind.style,{left:(vx+pw)+'px',top:vy+'px',width:(vw-pw)+'px',height:vh+'px',opacity:1});
  const s=vh/sr.height;
  const tx=(vx+pw/2)-sr.width/2, ty=(vy+vh/2)-sr.height/2;
  const move=wrap.animate([
   {transform:'translate(0px,0px) scale(1)',clipPath:'inset(0% 0%)'},
   {transform:`translate(${tx}px,${ty}px) scale(${s})`,clipPath:'inset(0% 12.5%)'}
  ],{duration:1050,easing:'cubic-bezier(.6,.05,.3,1)',fill:'forwards'});
  move.onfinish=()=>{
   if(!wrap.isConnected)return;
   blind.animate([{opacity:1},{opacity:0}],{duration:420,fill:'forwards'});
   const fade=wrap.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});
   fade.onfinish=()=>{if(wrap.isConnected){wrap.style.display='none';start();}};
  };
 });
}
