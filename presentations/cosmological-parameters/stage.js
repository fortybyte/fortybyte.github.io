'use strict';
const el=id=>document.getElementById(id);
const frame=el('frame'),svg=el('drawing'),film=el('film'),bar=el('progress'),equation=el('equation'),fraction=el('fraction');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let at=-1,animation=0,phase=1,speaker=null;
const sources=[
 ['Alan Guth, MIT OpenCourseWare, 8.286 (Fall 2013). Adapted lecture sequence and derivations.','Lecture 18 · spectrum and Λ','https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/resources/lecture-18-cosmic-microwave-background-spectrum-and-the-cosmological-constant/','Lecture 19 · ages and distances','https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/resources/lecture-19-the-cosmological-constant/','MIT material and its adaptation · CC BY-NC-SA 4.0','https://creativecommons.org/licenses/by-nc-sa/4.0/'],
 ['NASA COBE mission and HEASARC/LAMBDA. Spacecraft clean-room photograph and 43-bin FIRAS monopole spectrum. Intensities, residuals and 1σ errors from the archive, wavenumbers converted to GHz.','COBE photograph','https://science.nasa.gov/mission/cobe/','FIRAS data and calibration','https://lambda.gsfc.nasa.gov/product/cobe/firas_monopole_spect.html','Fixsen et al. (1996)','https://arxiv.org/abs/astro-ph/9605054'],
 ['NASA / WMAP Science Team. Nine-year foreground-cleaned all-sky microwave map, resized with exterior made transparent.','WMAP image','https://science.nasa.gov/mission/wmap/wmap-overview/'],
 ['NASA, ESA, M. Kornmesser, M. Zamani, A. Riess and the SH0ES team. Hubble time-lapse of SN 2018gv. First fade from the release, played at half speed. The bright and faint stills come from this same pass.','Movie and observation details','https://science.nasa.gov/missions/hubble/hubble-watches-exploding-star-fade-into-oblivion/'],
 ['Perlmutter et al. (1999), Tables 1 and 2. Sixty effective B magnitudes from MIT’s transcription. The low-redshift intercept and two illustrative flat-model overlays were computed for this lecture.','Historical sample','https://web.mit.edu/8.286/www/ps05/e9p5a.html','Original analysis','https://arxiv.org/abs/astro-ph/9812133']
];
const sourcePanel=el('sources');sourcePanel.innerHTML='<h1>Sources</h1>';
for(const [info,...links] of sources){
 const p=document.createElement('p');p.append(info+' ');
 for(let i=0;i<links.length;i+=2){if(i)p.append(' · ');const a=document.createElement('a');a.href=links[i+1];a.textContent=links[i];a.target='_blank';a.rel='noopener';p.append(a);}
 sourcePanel.append(p);
}
function fitMath(){
 if(equation.hidden)return;
 equation.style.fontSize='';
 const text=equation.querySelector('.katex-html');if(!text)return;
 const width=text.getBoundingClientRect().width,available=equation.clientWidth-4;
 if(width>available && available>0)equation.style.fontSize=parseFloat(getComputedStyle(equation).fontSize)*available/width+'px';
}
function draw(){
 const scene=scenes[at];if(!scene?.draw)return;
 const w=svg.clientWidth,h=svg.clientHeight;if(!w||!h)return;
 svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+w+' '+h);scene.draw(svg,w,h,phase);
}
function readings(){
 const scene=scenes[at];if(!scene?.read)return;
 const m=Number(fraction.value),v=1-m;
 const inputs='Flat · H₀ = 70 km/s/Mpc · vacuum fraction '+v.toFixed(2);
 const rows=scene.read==='age'?[[inputs,universe.age(m).toFixed(2)+' Gyr'],['Hubble time',(universe.hubbleGyr).toFixed(2)+' Gyr']]:
   scene.read==='distance'?[[inputs,(universe.distance(.83,m)/1000).toFixed(2)+' Gpc'],['Dimming relative to flat matter-only',(5*Math.log10(universe.distance(.83,m)/universe.distance(.83,1))).toFixed(2)+' mag']]:scene.read;
 el('fvalue').textContent=m.toFixed(2);
 el('readings').replaceChildren(...rows.map(([name,val])=>{const row=document.createElement('dl'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=name;if(typeof val==='object')katex.render(val.tex,b);else b.textContent=val;row.append(a,b);return row;}));
}
// One pass per parameter experiment. The 30/70 model is a reading stop on the way.
const demonstrated=new Set();
let sweepFrame=0;
function stopSweep(){cancelAnimationFrame(sweepFrame);sweepFrame=0;}
function demonstrateSlider(scene){
 if(!scene.slider||demonstrated.has(scene.key))return;
 demonstrated.add(scene.key);
 if(reduced.matches)return;
 const lo=Number(fraction.min),hi=Number(fraction.max),checkpoint=.30;
 const start=Number(fraction.value)>(lo+hi)/2?hi:lo,end=start===hi?lo:hi;
 const travel=4500,first=travel*Math.abs(checkpoint-start)/(hi-lo);
 const lead=450,hold=1000,clock=performance.now();
 function update(now){
   const elapsed=now-clock-lead;
   let value=start;
   if(elapsed>=first+hold){
     const t=Math.min(1,(elapsed-first-hold)/(travel-first));
     value=checkpoint+(end-checkpoint)*t;
   }else if(elapsed>0)value=start+(checkpoint-start)*Math.min(1,elapsed/first);
   const next=value.toFixed(2);
   if(Number(fraction.value)!==Number(next)){fraction.value=next;readings();}
   if(elapsed<travel+hold)sweepFrame=requestAnimationFrame(update);
   else sweepFrame=0;
 }
 update(clock);
}
function notes(){
 if(!speaker||speaker.closed)return;
 const s=scenes[at];speaker.postMessage({type:'lecture-cue',title:s.title||s.alt||s.key,place:(at+1)+' / '+scenes.length,notes:s.notes,tex:s.tex},'*');
}
let photo=el('photo'),photoRequest=0;
function setPhoto(name,alt,caption=''){
 const token=++photoRequest,label=el('label');
 photo.hidden=true;label.hidden=true;label.textContent='';
 if(!name)return;
 const url='media/'+name;
 function show(decoded){
   if(token!==photoRequest)return;
   if(decoded!==photo){
     decoded.id='photo';photo.replaceWith(decoded);photo=decoded;
   }
   photo.alt=alt||'';photo.hidden=false;
   label.textContent=caption;label.hidden=!caption;
 }
 if(photo.getAttribute('src')===url&&photo.complete&&photo.naturalWidth){show(photo);return;}
 // Decode on a different element so a caption cannot be painted over old pixels.
 const next=new Image();next.src=url;
 next.decode().then(()=>show(next)).catch(()=>{
   if(next.complete&&next.naturalWidth){show(next);return;}
   if(token===photoRequest){label.textContent=alt||caption;label.hidden=!label.textContent;}
 });
}
let filmShown=false,filmFinished=false;
function filmStill(){
 filmFinished=true;film.pause();film.hidden=true;setPhoto('sn-faint.jpg',scenes[at].alt);
}
function filmPlay(){
 if(!scenes[at]?.film||reduced.matches||filmFinished)return;
 photo.hidden=true;film.hidden=false;film.playbackRate=.5;
 film.play().catch(error=>{if(error.name!=='AbortError'&&scenes[at].film)filmStill();});
}
film.loop=false;
film.addEventListener('ended',()=>{if(scenes[at]?.film)filmStill();});
function toggleFilm(){if(!scenes[at].film||filmFinished)return;if(film.paused)filmPlay();else film.pause();}
// Each scientific sequence keeps its framing across presenter advances.
const sequenceLayouts={
 'spectrum-fit':'spectrum-stage', thermal:'pair', 'thermal-count':'readout',
 budget:'ledger', chamber:'workbench', acceleration:'pair', eras:'pair',
 'budget-proof':'spectrum-stage', cross:'readout', age:'readout', flux:'clocks',
 distance:'pair', geometry:'pair', test:'readout', return:'cover'
};
function openScene(index,animate=true){
 index=Math.min(scenes.length-1,Math.max(index,0));if(index===at)return;
 const prev=at,old=scenes[prev],s=scenes[index],ref=s.key==='references';at=index;
 cancelAnimationFrame(animation);stopSweep();film.pause();film.hidden=true;
 frame.dataset.scene=s.key;frame.className=ref?'refs':s.layout||sequenceLayouts[s.group]||'';
 bar.value=at;bar.style.setProperty('--pc',at/(scenes.length-1)*100+'%');bar.setAttribute('aria-valuetext',(at+1)+' of '+scenes.length);
 el('prev').disabled=at===0;el('next').textContent=ref?'↺':'→';el('next').setAttribute('aria-label',ref?'Replay presentation':'Next slide');
 el('words').hidden=ref;el('visual').hidden=ref;sourcePanel.hidden=!ref;
 el('title').hidden=!s.title;el('title').textContent=s.title||'';
 el('claim').hidden=!s.claim;el('claim').innerHTML=s.claim||'';
 equation.hidden=!s.tex;equation.replaceChildren();if(s.tex){katex.render(s.tex,equation,{displayMode:true,throwOnError:true});fitMath();document.fonts.ready.then(fitMath);}
 setPhoto(s.image,s.alt,s.label);
 el('readings').hidden=!s.read;el('knob').hidden=!s.slider;readings();demonstrateSlider(s);
 const budget=el('budget');budget.hidden=!s.budget;
 if(s.budget){budget.dataset.step=s.budget;el('relative-flux').textContent=((universe.distance(.83,1)/universe.distance(.83,.3))**2).toFixed(2)+' ×';}

 if(s.film){
   if(reduced.matches||filmShown)filmStill();
   else {filmFinished=false;film.currentTime=0;filmPlay();}
   filmShown=true;
 }
 svg.toggleAttribute('hidden',!s.draw);svg.setAttribute('aria-label',s.alt||'');
 const motion=animate && !reduced.matches && prev>=0;
 for(const n of [el('visual'),el('words')])n.getAnimations().forEach(a=>a.cancel());
 if(motion && !ref && s.group!==old?.group){
   el('words').animate([{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'translateY(-3px)',offset:.8},{opacity:1,transform:'none'}],{duration:540,easing:'cubic-bezier(.26,.86,.44,.985)'});
   el('visual').animate([{opacity:.15,transform:'translateX('+Math.sign(index-prev)*35+'px)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.26,.86,.44,.985)'});
 }
 // These three stops share the measured points. A second keypress continues
 // the model trace or inset reveal from the frame already on the projector.
 if(s.spectrumStep!==undefined){
   const target=s.spectrumStep;
   const from=motion&&old?.spectrumStep!==undefined?phase:target;
   phase=from;draw();notes();
   if(from!==target){
     const start=performance.now(),duration=Math.abs(target-from)*1300;
     function advanceSpectrum(now){
       const t=Math.max(0,Math.min(1,(now-start)/duration));
       phase=t===1?target:from+(target-from)*t;draw();
       if(t<1)animation=requestAnimationFrame(advanceSpectrum);
     }
     animation=requestAnimationFrame(advanceSpectrum);
   }
   return;
 }
 const moving=['added-volume','history','same-rate','geometry','verdict'].includes(s.key)&&motion&&index===prev+1;
 phase=moving?0:1;draw();notes();
 if(moving){const start=performance.now();function tick(now){const t=Math.min(1,(now-start)/1450);phase=t*t*(3-2*t);draw();if(t<1)animation=requestAnimationFrame(tick);}animation=requestAnimationFrame(tick);}
}
function toggleNotes(){if(speaker&&!speaker.closed){speaker.close();speaker=null;return;}speaker=window.open('notes.html','mit-parameters-notes','popup,width=680,height=640');}
function key(e){
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target?.type==='range'&&['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End','PageDown','PageUp'].includes(e.key))return;
 if(e.key===' '&&e.target?.closest?.('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key))openScene(at+1);
 else if(['ArrowLeft','PageUp'].includes(e.key))openScene(at-1);
 else if(e.key==='Home'||e.key==='End')openScene(e.key==='Home'?0:scenes.length-1,false);
 else if(e.key.toLowerCase()==='n')toggleNotes();
 else if(e.key==='Escape'&&speaker&&!speaker.closed)speaker.close();
 else if(e.key.toLowerCase()==='p')toggleFilm();else return;
 e.preventDefault();
}
window.addEventListener('message',e=>{if(!speaker||e.source!==speaker)return;if(e.data?.type==='lecture-notes-ready')notes();else if(e.data?.type==='lecture-key')key({key:e.data.key,preventDefault(){}});});
document.addEventListener('keydown',key);el('prev').onclick=()=>openScene(at-1);el('next').onclick=()=>{
 if(at===scenes.length-1){demonstrated.clear();filmShown=false;fraction.value=fraction.max;openScene(0,false);}
 else openScene(at+1);
};
bar.max=scenes.length-1;bar.oninput=()=>openScene(Number(bar.value),false);fraction.value='1';fraction.oninput=()=>{stopSweep();readings();};
fraction.addEventListener('pointerdown',stopSweep);fraction.addEventListener('keydown',stopSweep);
let touch=null;const visual=el('visual');visual.style.touchAction='pan-y';
visual.onpointerdown=e=>{if(e.button===0){touch=[e.clientX,e.clientY,e.pointerId];visual.setPointerCapture(e.pointerId);}};
visual.onpointercancel=()=>touch=null;
visual.onpointerup=e=>{if(!touch||e.pointerId!==touch[2])return;const dx=e.clientX-touch[0],dy=e.clientY-touch[1];touch=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.35)openScene(at+(dx<0?1:-1));else if(Math.hypot(dx,dy)<9){if(scenes[at].film&&!filmFinished)toggleFilm();else openScene(at+1);}};
const resize=new ResizeObserver(()=>{fitMath();draw();});resize.observe(visual);resize.observe(el('words'));
reduced.addEventListener('change',()=>{if(reduced.matches){stopSweep();cancelAnimationFrame(animation);phase=scenes[at].spectrumStep??1;draw();document.getAnimations().forEach(a=>a.cancel());if(scenes[at].film)filmStill();}});
window.addEventListener('pagehide',()=>{if(speaker&&!speaker.closed)speaker.close();});
openScene(0,false);
