'use strict';
const tex=(source,cls='')=>`<div class="math ${cls}" data-tex="${source}"></div>`;
const T=String.raw;
const sub=text=>`<p class="sub">${text}</p>`;
const under=text=>`<p class="under">${text}</p>`;
const panels=(label1,value1,label2,value2)=>`<div class="pair"><div><span class="model">${label1}</span><strong>${value1}</strong></div><div><span class="model">${label2}</span><strong>${value2}</strong></div></div>`;
const rate=T`H=\frac{1}{a}\frac{da}{dt}`;
const dt=T`dt=\frac{da}{aH(a)}`;
const total=cosmicAge(1), emitted=cosmicAge(1/(1+quasarZ));
const scenes=[];
function scene(group,layout,title,content){scenes.push({group,layout,title,content});}
function trackedScene(group,step,layout,title,content){
  scene(group,layout,title,content);
  scenes[scenes.length-1].step=step;
}
trackedScene('plate',0,'observation','Locate 3C 273',spectrumStage);
trackedScene('plate',1,'observation','Read the observed spectrum',spectrumStage);
trackedScene('plate',2,'observation','Identify hydrogen beta',spectrumStage);
trackedScene('plate',3,'observation','Measure the same line on a wavelength ruler',spectrumStage);
trackedScene('plate',4,'observation','Check hydrogen gamma',spectrumStage);
trackedScene('plate',5,'observation','Read the wavelength ratio',spectrumStage);
scene('scale','','How much has space expanded?',()=>sub('3C 273 · adopted redshift from multiple lines, z = 0.158')+tex(T`1+z=\frac{a_{\rm now}}{a_{\rm emit}}`)+tex(T`a_{\rm emit}=\frac{1}{1.158}\approx0.864`,'em')+sub('At emission, the distance between two galaxies following the expansion was 86.4% of their separation today.'));
scene('hubble','','Nearby galaxies set the time scale',()=>tex(T`cz\simeq H_0D\qquad (z\ll1)`)+panels('Example redshift','0.010','Independent distance','45 Mpc')+'<div class="rule"></div>'+tex(T`H_0\simeq\frac{3{,}000\ {\rm km/s}}{45\ {\rm Mpc}}\approx67\ {\rm km\,s^{-1}\,Mpc^{-1}}`,'smallmath'));
scene('hubble','','Would running today’s expansion backward work?',()=>tex(T`H_0^{-1}=\frac{3.086\times10^{19}\ {\rm km}}{67.36\ {\rm km/s}}`)+`<div class="hero">${hubbleTime.toFixed(1)} <small style="font-size:.48em">billion years</small></div>`+sub('This would be the age if the scale factor had always grown at today’s pace.'));
const patchView=()=>'<div>'+tex(T`\varepsilon_{\rm matter}\propto a^{-3}`)+'</div><figure>'+patchStage()+'</figure>';
trackedScene('patch',0,'return','Follow one comoving patch',patchView);
trackedScene('patch',1,'return','Watch the patch trace its expansion history',patchView);
scene('photons','return','Radiation remembers the hot plasma',()=>'<div>'+tex(T`E_\gamma=hc/\lambda`)+tex(T`\varepsilon_\gamma\propto a^{-4}`,'em')+sub('Double the scale factor. Photons are eight times less numerous per unit volume, and each carries half the energy.')+'</div><figure><img class="sky" src="wmap.webp" alt="WMAP all-sky map of microwave background temperature fluctuations."><figcaption class="caption">WMAP sky temperatures. These photons last scattered as the hot plasma became transparent.</figcaption></figure>');
scene('sound','','Sound in the photon–baryon fluid',()=>'<div class="hero">≈147 <small style="font-size:.46em">Mpc</small></div>'+sub('A sound wave in the early photon–baryon plasma could travel this far, measured on today’s distance scale.')+'<div class="rule"></div>'+sub('Galaxy surveys find a slight excess of pairs at this separation. Its span in redshift gives cosmologists a ruler for measuring expansion.'));
scene('neutrinos','','One species can change fluid behavior',()=>panels('Fast relic neutrinos','Radiation-like','As massive neutrinos slow','Matter-like')+tex(T`E=\sqrt{(pc)^2+(mc^2)^2}`,'smallmath')+sub('Neutrinos began streaming freely about a second into cosmic history. A shift in the microwave background’s acoustic peaks records their early motion.'));
scene('darkmatter','return','Dark matter centers traced by lensing',()=>'<div>'+tex(T`\varepsilon_{\rm cdm}\propto a^{-3}`)+sub('In the Bullet Cluster, the hot gas slowed during a collision. Most of the gravitating mass traveled ahead of it.')+sub('Cold dark matter supplies much of that mass. Its production mechanism is still unknown.')+'</div><figure><img class="sky" src="bullet-cluster.jpg" alt="Bullet Cluster composite with pink X-ray gas between two blue concentrations of total mass inferred from lensing."><figcaption class="caption">Bullet Cluster · pink traces X-ray gas. Blue maps total mass inferred from gravitational lensing.</figcaption></figure>');
const snView=()=>supernovaChart()+under('<span style="color:var(--blue)">Dashed · flat matter-only</span>　 <span id="sn-curve-key" class="em">Solid · matter + Λ</span>')+under('Each point is a Type Ia supernova. Higher points are fainter at the same redshift.');
trackedScene('sn',0,'chart','Inspect the supernova residuals',snView);
trackedScene('sn',1,'chart','Supernova brightness tests the history',snView);
scene('vacuum','','A constant energy density',()=>panels('Volume of the patch','8 × larger','Λ energy per unit volume','Unchanged')+tex(T`p_\Lambda=-\varepsilon_\Lambda`,'em')+sub('Einstein’s cosmological constant acts like a uniform fluid with negative pressure. It can account for the late acceleration inferred from supernova distances. Its physical origin is open.'));
scene('eras','chart','Which fluid sets the pace?',()=>densityFractions()+under('<span style="color:#8cd8ae">Radiation</span>　<span style="color:var(--blue)">Matter</span>　<span class="em">Λ</span>')+tex(T`\frac{H^2(a)}{H_0^2}=\frac{\Omega_r}{a^4}+\frac{\Omega_m}{a^3}+\Omega_\Lambda`,'smallmath')+under('The denser the universe at a given scale factor, the faster it expands and the less time it spends there.'));
scene('model','','An expansion rate for every redshift',()=>tex(T`H(z)=H_0\sqrt{\Omega_m(1+z)^3+\Omega_\Lambda}`,'smallmath')+panels('Matter fraction','0.3153','Dark energy fraction','0.6847')+sub('For the age to the nearest tenth of a billion years, we can omit radiation and keep matter and Λ. The full Planck calculation includes radiation and neutrinos.'));
scene('clock','formula-stack','How long did one step take?',()=>tex(rate)+tex(dt,'em')+sub('Divide each small increase in the scale factor by its rate of growth.'));
scene('clock','formula-stack','Start the clock at the measured redshift',()=>tex(T`a=(1+z)^{-1}\quad\Rightarrow\quad dt=-\frac{dz}{(1+z)H(z)}`,'smallmath')+tex(T`t_{\rm lookback}(z_s)=\int_0^{z_s}\frac{dz}{(1+z)H(z)}`,'em')+sub('The upper limit selects the moment the source emitted its light.'));
scene('clock','formula-stack','Extend the sum to the Big Bang',()=>tex(T`t_0=\int_0^{\infty}\frac{dz}{(1+z)H(z)}`,'em')+tex(T`=\int_0^1\frac{da}{aH(a)}`)+sub('The area from a scale factor of zero to one gives the age of the universe.'));
const areaView=()=>rateChart()+'<div class="age-caption"><div id="compare-caption">'+under('Both flat models share today’s expansion rate.')+
  '<div id="age-totals">'+under(`<span style="color:var(--blue)">Matter only · ${cosmicAge(1,1).toFixed(1)} billion years</span>　 <span class="em">Matter + Λ · ${total.toFixed(1)} billion years</span>`)+'</div></div>'+
  '<div id="age-benchmark">'+under(`Together the two intervals account for ${total.toFixed(2)} billion years.`)+under('Planck’s full ΛCDM estimate is 13.797 ± 0.023 billion years (68%).')+'</div></div>';
trackedScene('area',0,'chart','Which universe has had more time?',areaView);
trackedScene('area',1,'chart','Accumulate the full expansion history',areaView);
trackedScene('area',2,'chart','Two histories, two ages',areaView);
trackedScene('area',3,'chart','Locate 3C 273 on the age integral',areaView);
trackedScene('area',4,'chart','Read the two parts of the cosmic age',areaView);
const link=(url,name)=>`<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
scene('credits','refs','Observations and calculations',()=>
'<p>ESA/Hubble &amp; NASA. Hubble/WFPC2 image of 3C 273, shown in its released orientation. '+link('https://esahubble.org/images/potw1346a/','Image potw1346a')+' · '+link('https://esahubble.org/copyright/','Reuse terms')+'</p>'+
'<p>3C 273 flux spectrum (30 Dec 2008), Steward Observatory SPOL. Plotted from '+link('https://james.as.arizona.edu/~psmith/Fermi/DATA/Objects/3c273.html','Cycle 1 FITS data')+', normalized at 525–535 nm. The archive permits '+link('https://james.as.arizona.edu/~psmith/Fermi/datause.html','unrestricted data use')+'. Hydrogen wavelengths follow '+link('https://doi.org/10.1038/1971040a0','Schmidt (1963), table 1')+'.</p>'+
'<p>S. Perlmutter et al. (1999). Effective B magnitudes and uncertainties for 60 supernovae. The residuals and flat-model curves were calculated for this talk. '+link('https://arxiv.org/abs/astro-ph/9812133','Paper, tables 1 and 2')+' · '+link('https://web.mit.edu/8.286/www/ps05/e9p5a.html','Data transcription')+'</p>'+
'<p>D. Hogg. Redshift, luminosity distance and lookback time in an expanding universe. '+link('https://arxiv.org/abs/astro-ph/9905116','Distance measures in cosmology')+'</p>'+
'<p>Planck Collaboration (2020). Base ΛCDM, TT,TE,EE+lowE+lensing. The time curves use the flat matter-plus-Λ approximation. '+link('https://arxiv.org/abs/1807.06209','Planck 2018 results VI, table 1')+'</p>');
scene('credits','refs','Cosmic fluids and their observational signatures',()=>'<p>NASA / WMAP Science Team. Nine-year foreground-cleaned microwave sky. The bundled map is resized with a transparent exterior. '+link('https://science.nasa.gov/mission/wmap/wmap-overview/','WMAP observations')+'</p>'+
'<p>NASA/CXC/CfA/M. Markevitch et al. (X-ray), NASA/STScI and Magellan/U. Arizona/D. Clowe et al. (optical), with ESO WFI for the lensing map. Released Bullet Cluster composite. '+link('https://chandra.harvard.edu/photo/2006/1e0657/','Image and color key')+'</p>'+
'<p>Primordial nuclei, photon decoupling, and the origin of the acoustic ruler. '+link('https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/','NASA cosmological history')+' · '+link('https://arxiv.org/abs/astro-ph/0501171','Eisenstein et al., galaxy clustering')+'</p>'+
'<p>Follin et al. (2015), measurement of the phase shift from free-streaming radiation. '+link('https://arxiv.org/abs/1503.07863','Cosmic neutrinos and the acoustic peaks')+'</p>'+
'<p>Dark energy and the accelerated expansion. '+link('https://arxiv.org/abs/astro-ph/9805201','Riess et al., supernova distances')+' · '+link('https://science.nasa.gov/dark-energy/','NASA on Λ and vacuum energy')+'</p>');
const stage=document.querySelector('#stage'), progress=document.querySelector('#progress');
const next=document.querySelector('#next'),prev=document.querySelector('#prev');
let index=0;
let handoff=null, frameRequest=0, displayed=0, suspended=false;
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
function paintHandoff(group,value){
  displayed=value;
  if(group==='plate')drawSpectrumStep(value);
  if(group==='patch')drawPatchStep(value);
  if(group==='sn')drawSupernovaStep(value);
  if(group==='area')drawAgeAreaStep(value);
}
function playHandoff(group,from,to){
  cancelAnimationFrame(frameRequest);handoff=null;suspended=false;
  paintHandoff(group,from);
  if(from===to || motionPref.matches){paintHandoff(group,to);return;}
  const duration=group==='patch'?2300:1200;
  const job={group,from,to,elapsed:0,last:performance.now(),duration};
  handoff=job;
  function tick(now){
    if(handoff!==job||suspended)return;
    job.elapsed+=now-job.last;job.last=now;
    const f=Math.min(job.elapsed/job.duration,1),ease=f*f*(3-2*f);
    paintHandoff(group,mix(from,to,ease));
    if(f===1){handoff=null;return;}
    frameRequest=requestAnimationFrame(tick);
  }
  job.tick=tick;frameRequest=requestAnimationFrame(tick);
}
function pauseHandoff(){
  if(!handoff)return;
  suspended=!suspended;cancelAnimationFrame(frameRequest);
  if(!suspended){handoff.last=performance.now();frameRequest=requestAnimationFrame(handoff.tick);}
}
motionPref.addEventListener('change',()=>{if(handoff&&motionPref.matches)playHandoff(handoff.group,handoff.to,handoff.to);});
function fitEquations(){
  for(const node of stage.querySelectorAll('.math')){
    node.style.fontSize='';
    const expression=node.querySelector('.katex-html');
    if(!expression)continue;
    const available=stage.clientWidth-2*parseFloat(getComputedStyle(stage).paddingLeft);
    const measured=expression.getBoundingClientRect().width;
    if(measured>available)node.style.fontSize=(parseFloat(getComputedStyle(node).fontSize)*available/measured*.98)+'px';
  }
}
window.addEventListener('resize',fitEquations);
document.fonts.ready.then(fitEquations);
function go(position,animate=true){
  const old=scenes[index];
  index=Math.max(0,Math.min(scenes.length-1,position));
  const s=scenes[index];
  const continued=old.group===s.group && s.step!==undefined && stage.firstElementChild && animate;
  cancelAnimationFrame(frameRequest);handoff=null;
  if(!continued)stage.innerHTML=`<article class="${s.layout}">${s.content()}</article>`;
  stage.firstElementChild.setAttribute('aria-label',s.title);
  for(const node of stage.querySelectorAll('[data-tex]'))katex.render(node.dataset.tex,node,{displayMode:true});
  fitEquations();
  if(s.step!==undefined)playHandoff(s.group,continued?displayed:s.step,s.step);
  if(animate && old.group!==s.group && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    stage.firstChild.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
  }
  stage.scrollTop=0;prev.disabled=index===0;next.textContent=index===scenes.length-1?'↺':'→';
  next.setAttribute('aria-label',index===scenes.length-1?'Replay presentation':'Next slide');
  progress.value=index;progress.style.setProperty('--pct',100*index/(scenes.length-1)+'%');
  progress.setAttribute('aria-valuetext',s.title);
}
function handle(key){
  switch(key.toLowerCase()){
    case 'arrowright':case 'pagedown':case ' ':go(index+1);break;
    case 'arrowleft':case 'pageup':go(index-1);break;
    case 'r':{const s=scenes[index];if(s.step>0)playHandoff(s.group,s.step-1,s.step);else go(0);break;}
    case 'p':pauseHandoff();break;
    case 'home':go(0);break;
    case 'end':go(scenes.length-1);break;
    default:return false;
  }return true;
}
window.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.target===progress&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  if(event.target.closest('button,a')&&event.key===' ')return;
  if(handle(event.key))event.preventDefault();
});
prev.onclick=()=>go(index-1);next.onclick=()=>go(index===scenes.length-1?0:index+1);
progress.max=scenes.length-1;progress.oninput=()=>go(Number(progress.value));
let touch=null;
stage.addEventListener('touchstart',event=>{const p=event.changedTouches[0];touch=[p.clientX,p.clientY];},{passive:true});
stage.addEventListener('touchend',event=>{
  if(!touch)return;
  const p=event.changedTouches[0],dx=p.clientX-touch[0],dy=p.clientY-touch[1];touch=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)go(index+(dx<0?1:-1));
},{passive:true});
stage.addEventListener('touchcancel',()=>{touch=null});
matchMedia('(max-width:650px)').addEventListener('change',()=>go(index,false));
go(0,false);

// Teaching review of the rendered sequence. Separate readers reconstructed the
// area ordering, identified the Hubble-time objection, and checked the ages by
// quadrature. After the second line was hidden, a new reader predicted 502.8 nm
// and transferred the stretch to a 500 nm line (579.3 nm). The additive-offset
// alternative remains open until the measured 503.2 nm position is revealed.
