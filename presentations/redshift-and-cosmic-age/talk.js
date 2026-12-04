'use strict';
const tex=(source,cls='')=>`<div class="math ${cls}" data-tex="${source}"></div>`;
const T=String.raw;
const sub=text=>`<p class="sub">${text}</p>`;
const under=text=>`<p class="under">${text}</p>`;
const sky='<figure><img class="sky" src="quasar.jpg" alt="Hubble image of the bright quasar 3C 273 with a jet extending diagonally away from the core."><figcaption class="caption">3C 273 in Virgo · Hubble / WFPC2</figcaption></figure>';
const panels=(label1,value1,label2,value2)=>`<div class="pair"><div><span class="model">${label1}</span><strong>${value1}</strong></div><div><span class="model">${label2}</span><strong>${value2}</strong></div></div>`;
const rate=T`H=\frac{1}{a}\frac{da}{dt}`;
const dt=T`dt=\frac{da}{aH(a)}`;
const total=cosmicAge(1), emitted=cosmicAge(1/(1+quasarZ));
const scenes=[];
function scene(group,layout,title,notes,content){scenes.push({group,layout,title,notes,content});}
function trackedScene(group,step,layout,title,notes,content){
  scene(group,layout,title,notes,content);
  scenes[scenes.length-1].step=step;
}
trackedScene('plate',0,'observation','Locate 3C 273',`After this sequence a listener can use two hydrogen line pairs to distinguish a common wavelength stretch from a fixed additive shift. Begin at the marked nucleus. Keep the room on the Hubble field long enough to distinguish the jet from the bright source. The same field will move to the inset. Steward Observatory’s separate 2008 observation supplies the spectrum. The full lecture takes about 20–25 minutes. P pauses or resumes a handoff, R replays it, Home returns here.`,spectrumStage);
trackedScene('plate',1,'observation','Read the observed spectrum',`The ring stays on the same Hubble pixel as the field moves. Follow 3C 273 into the recorded flux trace from Steward Observatory on 30 December 2008. Higher flux appears higher on the plot. Flux is normalized to its median over 525–535 nm in the observed frame. The blue reference ticks give hydrogen rest wavelengths. Their heights carry no intensity information.`,spectrumStage);
trackedScene('plate',2,'observation','Identify hydrogen beta',`Point to the orange Hβ bracket on the observed emission peak. The blue bracket identifies the same transition on the rest-wavelength ruler. The quasar feature lies farther to the red. Hold this pair before revealing any wavelength numbers.`,spectrumStage);
trackedScene('plate',3,'observation','Measure the same line on a wavelength ruler',`The dotted guides join hydrogen reference positions to the wavelength ruler. The orange values are the line centers reported by Schmidt in 1963 and are marked on the later Steward trace for comparison. The two data sets share an observed wavelength scale. Broad-line peaks can vary slightly between epochs. Use the 486.1 → 563.2 nm pair to predict where the 434.0 nm Hγ laboratory feature appears in the quasar. Multiplying gives about 502.8 nm. Adding 77.1 nm gives 511.1 nm.`,spectrumStage);
trackedScene('plate',4,'observation','Check hydrogen gamma',`Reveal Hγ at 503.2 nm. The Hβ pair gives z = 0.15861 and the Hγ pair gives 0.15945. Differences are expected from broad line centers. Schmidt reported z = 0.158 from the set. The next view carries that redshift into the scale-factor calculation.`,spectrumStage);
trackedScene('plate',5,'observation','Read the wavelength ratio',`Hold both line pairs and the common wavelength ruler in place. Show the ratio only after listeners have had time to compare their Hγ prediction with the measured position. This ratio is the Hβ estimate. The scale-factor calculation on the next advance uses Schmidt’s adopted multi-line redshift.`,spectrumStage);
scene('scale','','How much has space expanded?',`For freely propagating light between comoving observers in an expanding FLRW universe, wavelength grows with the scale factor. We normalize a to 1 today. A pair of widely separated comoving galaxies was about 86.4% as far apart when this light was emitted. Local bound systems need not expand. We use the cosmological part of z and neglect peculiar velocity and gravitational shifts. Pause on the units. What input would turn a ratio into years?`,
()=>sub('3C 273 · adopted redshift from multiple lines, z = 0.158')+tex(T`1+z=\frac{a_{\rm now}}{a_{\rm emit}}`)+tex(T`a_{\rm emit}=\frac{1}{1.158}\approx0.864`,'em')+sub('At emission, the distance between two galaxies following the expansion was 86.4% of their separation today.'));
scene('hubble','','Nearby galaxies set the time scale',`For a nearby source in the smooth Hubble flow, cz approximates recession speed and distance measures agree to first order. Example values are illustrative. Distance must come from a separate measurement, such as calibrated Cepheid brightness. Individual galaxies also move in their local environments, so astronomers fit many sources. One megaparsec is about 3.086 × 10¹⁹ km. This example illustrates units and does not supply the later Planck parameters.`,
()=>tex(T`cz\simeq H_0D\qquad (z\ll1)`)+panels('Example redshift','0.010','Independent distance','45 Mpc')+'<div class="rule"></div>'+tex(T`H_0\simeq\frac{3{,}000\ {\rm km/s}}{45\ {\rm Mpc}}\approx67\ {\rm km\,s^{-1}\,Mpc^{-1}}`,'smallmath'));
scene('hubble','','Would running today’s expansion backward work?',`Switch to Planck's reference H₀ = 67.36 km/s/Mpc for all following calculations. Convert Mpc to km and invert. The result is 14.52 billion years. A universe with constant scale-factor growth da/dt would reach zero that long ago. A constant H is different: exponential expansion has no finite zero of a. Pause after the number. You may remember 13.8. What did we assume to get 14.5? Let someone answer before testing the assumption with supernovae.`,
()=>tex(T`H_0^{-1}=\frac{3.086\times10^{19}\ {\rm km}}{67.36\ {\rm km/s}}`)+`<div class="hero">${hubbleTime.toFixed(1)} <small style="font-size:.48em">billion years</small></div>`+sub('This would be the age if the scale factor had always grown at today’s pace.'));
const patchView=()=>'<div>'+tex(T`\varepsilon_{\rm matter}\propto a^{-3}`)+'</div><figure>'+patchStage()+'</figure>';
trackedScene('patch',0,'return','Follow one comoving patch',`Return to the hydrogen in 3C 273. Its protons are baryons. Early nuclear reactions made deuterium and helium; primordial deuterium constrains ordinary matter density. On large scales a fluid describes the mean energy density and pressure. The eight dots here stand for equal rest masses comoving with the expansion. The plot uses our reference matter-plus-Λ model and H₀ of 67.36 km/s/Mpc. The orange point marks a=0.5 at 5.85 Gyr. Its height measures the very same edge length drawn at left. Predict the volume when the point reaches a=1.`,patchView);
trackedScene('patch',1,'return','Watch the patch trace its expansion history',`The eight masses remain fixed in comoving coordinates. As a rises from 0.5 to 1, the box edge doubles and its volume grows by a factor of eight. The orange point traces (t(a),a), using the same model age calculation as the later integral at every frame. The display parameter advances in scale factor; screen time does not represent uniform cosmic time. Pause halfway: if the edge is 1.5 times its initial length the volume is 3.375 times as large. Hold at today's 13.8 Gyr and carry the doubled volume into the photon example.`,patchView);
scene('photons','return','Radiation remembers the hot plasma',`Keep the doubled box. The mean number of freely propagating photons per volume falls by eight. Their wavelengths double, as we saw in the quasar spectrum, so each photon carries half the energy. Multiply to get one sixteenth the energy density. For isotropic photons the pressure is one third of the energy density.
Point to the WMAP sky. These photons once scattered continually from free electrons in a hot plasma. As neutral atoms formed, most photons last scattered around 380,000 years after the Big Bang. The colors show tiny temperature differences around a 2.725 K mean. Photon pressure and baryon inertia supported sound waves in that plasma. The acoustic peaks in the microwave sky and the preferred separation of galaxies today record that same early physics.`,
()=>'<div>'+tex(T`E_\gamma=hc/\lambda`)+tex(T`\varepsilon_\gamma\propto a^{-4}`,'em')+sub('Double the scale factor. Photons are eight times less numerous per unit volume, and each carries half the energy.')+'</div><figure><img class="sky" src="wmap.webp" alt="WMAP all-sky map of microwave background temperature fluctuations."><figcaption class="caption">WMAP sky temperatures. These photons last scattered as the hot plasma became transparent.</figcaption></figure>');
scene('sound','','Sound in the photon–baryon fluid',`Radiation and ordinary matter can act together. Free electrons scattered photons and interacted electrically with nuclei, coupling the plasma. Gravity pulled an overdensity inward while photon pressure pushed outward. A sound wave traveled a finite distance before the baryons were released from photon drag. In comoving units that distance, the sound horizon at the drag epoch, is about 147 Mpc in the Planck reference cosmology. Today's galaxy-pair counts have a broad, small excess around this separation. A survey measures its angular size and its redshift extent to constrain transverse distances and the expansion rate. This connects an early fluid to a late-time measurement used alongside the supernovae.`,
()=>'<div class="hero">≈147 <small style="font-size:.46em">Mpc</small></div>'+sub('A sound wave in the early photon–baryon plasma could travel this far, measured on today’s distance scale.')+'<div class="rule"></div>'+sub('Galaxy surveys find a slight excess of pairs at this separation. Its span in redshift gives cosmologists a ruler for measuring expansion.'));
scene('neutrinos','','One species can change fluid behavior',`Neutrinos were abundant in the thermal plasma. Around the first second, weak interactions became too infrequent to keep them in equilibrium. They traveled freely, and expansion redshifted their momenta. Early on, their speed was close to c, so they contributed to radiation. For a massive species, as momentum becomes much smaller than mc its rest energy dominates and its mean density dilutes like matter. There is no abrupt switch and the timing depends on the mass. Their motions can still smooth small-scale structure after the background behavior becomes matter-like. Free-streaming relativistic particles also shifted the phases of acoustic oscillations; the imprint has been identified in the CMB. Return to the word fluid: the same particles enter the expansion calculation differently at different epochs.`,
()=>panels('Fast relic neutrinos','Radiation-like','As massive neutrinos slow','Matter-like')+tex(T`E=\sqrt{(pc)^2+(mc^2)^2}`,'smallmath')+sub('Neutrinos began streaming freely about a second into cosmic history. A shift in the microwave background’s acoustic peaks records their early motion.'));
scene('darkmatter','return','Dark matter centers traced by lensing',`Carry forward the matter scaling. Cold dark matter has small random speeds while structures form, so its pressure is negligible compared with its rest-energy density. We infer that it was already present in the early universe; its identity and production mechanism remain unknown. A thermal relic and a coherently oscillating field are possible origins. This lecture does not select one.
In the Bullet Cluster, the two concentrations of hot gas slowed during a merger. Trace the pink gas first. Now find the displaced blue peaks: these show total projected mass reconstructed from the distortion of background galaxies. The gas contains most of the ordinary matter in the clusters, yet the mass peaks lie elsewhere. This is evidence for a component that passed through with much less drag. Its gravity also builds the halos around which galaxies form. Ordinary matter and cold dark matter share a background dilution law, although the sky distinguishes them.`,
()=>'<div>'+tex(T`\varepsilon_{\rm cdm}\propto a^{-3}`)+sub('In the Bullet Cluster, the hot gas slowed during a collision. Most of the gravitating mass traveled ahead of it.')+sub('Cold dark matter supplies much of that mass. Its production mechanism is still unknown.')+'</div><figure><img class="sky" src="bullet-cluster.jpg" alt="Bullet Cluster composite with pink X-ray gas between two blue concentrations of total mass inferred from lensing."><figcaption class="caption">Bullet Cluster · pink traces X-ray gas. Blue maps total mass inferred from gravitational lensing.</figcaption></figure>');
const snView=()=>supernovaChart()+under('<span style="color:var(--blue)">Dashed · flat matter-only</span>　 <span id="sn-curve-key" class="em">Solid · matter + Λ</span>')+under('Each point is a Type Ia supernova. Higher points are fainter at the same redshift.');
trackedScene('sn',0,'chart','Inspect the supernova residuals',`The dashed matter-only prediction defines the vertical zero. Before introducing the second model, invite the audience to locate the more distant events and judge on which side of zero they tend to fall. The points and their uncertainty bars keep the same coordinates on the next advance.`,snView);
trackedScene('sn',1,'chart','Supernova brightness tests the history',`Switch from a quasar to 60 Type Ia supernovae in the Perlmutter tables. Light-curve corrections standardize their peak luminosities. At each measured redshift a fainter explosion has a larger inferred luminosity distance. The vertical bars are the quoted magnitude uncertainties. Curves share a zero point set by the weighted mean of the z < 0.1 matter-only residuals. For a flat geometry the predicted luminosity distance is (1+z)c times the integral of 1/H from zero to z. Brightness falls as the inverse square of that distance. Positive residuals mean fainter. Ask where the distant points tend to sit relative to the dashed matter-only prediction. A few outliers are visible. The sample illustrates the shape constraint; absolute calibration or another probe supplies H₀.`,
  snView);
scene('vacuum','','A constant energy density',`The supernovae let us test whether matter alone describes the distances. Einstein introduced Λ into the gravitational equations to allow a static cosmological model. In modern expanding models, a positive Λ produces accelerated growth once it contributes enough. Moving Λ to the energy side of the equations is equivalent to a uniform fluid whose pressure is the negative of its energy density. Its microscopic origin is unknown. A vacuum-energy interpretation is possible; identifying it with a simple particle-physics calculation remains an open problem.
Use the same expanding volume as for the hydrogen. The local energy-balance equation d(εV) = −p dV is the reason a constant density is consistent with expansion when p = −ε. A larger patch contains proportionally more vacuum energy. Count the energy inside the expanding region; no transfer from a neighboring reservoir is needed. This constant-density behavior is the particular dark energy model used for our age estimate.`,
()=>panels('Volume of the patch','8 × larger','Λ energy per unit volume','Unchanged')+tex(T`p_\Lambda=-\varepsilon_\Lambda`,'em')+sub('Einstein’s cosmological constant acts like a uniform fluid with negative pressure. It can account for the late acceleration inferred from supernova distances. Its physical origin is open.'));
scene('eras','chart','Which fluid sets the pace?',`Read from left to right. Each curve gives a fraction of the total, not the absolute density. Radiation rises most steeply when we rewind, so it leads early. Matter overtakes it near a≈0.00029. Vacuum overtakes matter near a≈0.77. The calculation takes today's illustrative fractions 0.315 matter, 0.000092 radiation and the remainder Λ, treats all radiation as relativistic, and uses flat geometry. The neutrino transition is smoothed over in this three-component sketch. The matter–vacuum crossing differs from the onset of acceleration, which also depends on pressure.
The Friedmann equation sums the three densities to obtain H². A larger H at the same redshift means less time per redshift interval. Radiation sets the pace of the early hot era, but comparatively little of today's age accumulated then. Hand off to the two-component approximation for the rounded age. Ask which two terms survive that approximation.`,
()=>densityFractions()+under('<span style="color:#8cd8ae">Radiation</span>　<span style="color:var(--blue)">Matter</span>　<span class="em">Λ</span>')+tex(T`\frac{H^2(a)}{H_0^2}=\frac{\Omega_r}{a^4}+\frac{\Omega_m}{a^3}+\Omega_\Lambda`,'smallmath')+under('The denser the universe at a given scale factor, the faster it expands and the less time it spends there.'));
scene('model','','An expansion rate for every redshift',`For the worked example use a spatially flat universe with pressureless matter and a cosmological constant. Matter density grows as (1+z)³ when we look back and vacuum density stays constant. Planck CMB temperature, polarization and lensing in base ΛCDM supply the parameter values; these are not a fit we made to the previous graph. For a particular earlier epoch, z=1 gives H/H₀≈1.79. Neglecting radiation here is excellent for the rounded age but inadequate for precise early-universe physics.`,
()=>tex(T`H(z)=H_0\sqrt{\Omega_m(1+z)^3+\Omega_\Lambda}`,'smallmath')+panels('Matter fraction','0.3153','Dark energy fraction','0.6847')+sub('For the age to the nearest tenth of a billion years, we can omit radiation and keep matter and Λ. The full Planck calculation includes radiation and neutrinos.'));
scene('clock','formula-stack','How long did one step take?',`Follow a small increase da in the cosmic scale factor. H = ȧ/a is a fractional rate. Rearranging gives time per increment. At a smaller scale the same increment can take a different time. If we add up dt from a=0 to today, we get the entire age. Point at the H before switching coordinates: it must be evaluated at each step.`,
()=>tex(rate)+tex(dt,'em')+sub('Divide each small increase in the scale factor by its rate of growth.'));
scene('clock','formula-stack','Start the clock at the measured redshift',`With a₀=1, differentiate a=(1+z)⁻¹ and substitute da in the previous equation. The minus sign means cosmic time runs forward as redshift falls. Lookback time is a positive duration; integrate from today's z=0 up to the source redshift with the positive integrand. Ask which endpoint you would change to find the age of the whole universe.`,
()=>tex(T`a=(1+z)^{-1}\quad\Rightarrow\quad dt=-\frac{dz}{(1+z)H(z)}`,'smallmath')+tex(T`t_{\rm lookback}(z_s)=\int_0^{z_s}\frac{dz}{(1+z)H(z)}`,'em')+sub('The upper limit selects the moment the source emitted its light.'));
scene('clock','formula-stack','Extend the sum to the Big Bang',`Move the upper limit to infinite redshift in a Big Bang model. This is a model extrapolation into epochs before galaxies existed. Changing variables gives the same total integrated over a=0 to 1. In the next plot, the area of a narrow strip is dt. Different heights with the same value today give different areas. Pause and have the room predict which history corresponds to the older universe.`,
()=>tex(T`t_0=\int_0^{\infty}\frac{dz}{(1+z)H(z)}`,'em')+tex(T`=\int_0^1\frac{da}{aH(a)}`)+sub('The area from a scale factor of zero to one gives the age of the universe.'));
const areaView=()=>rateChart()+under('Both flat models share today’s expansion rate.')+
  '<div id="age-totals">'+under(`<span style="color:var(--blue)">Matter only · ${cosmicAge(1,1).toFixed(1)} billion years</span>　 <span class="em">Matter + Λ · ${total.toFixed(1)} billion years</span>`)+'</div>';
trackedScene('area',0,'chart','Which universe has had more time?',`At the right edge both histories have a=1 and the same H₀. Pick an equal horizontal interval around a=0.5. The amber curve is higher: that universe took more time to grow through the interval. Ask for the older universe before revealing the shaded areas. If someone says the endpoints agree, point back at the whole run from zero to one.`,
  areaView);
trackedScene('area',1,'chart','Accumulate the full expansion history',`Extend the selected interval on the horizontal axis from the narrow slice around a=0.5 toward both endpoints. Every intermediate shaded area is the model time elapsed between its two current scale factors. The two curves, their shared present rate, and the coordinates remain fixed. Pause on the filled areas and ask which universe is older before showing either age.`,areaView);
trackedScene('area',2,'chart','Two histories, two ages',`The full area from 0 to 1 is the age. For the flat matter-only model H=H₀a⁻³ᐟ², so the area equals (2/3)H₀⁻¹ = 9.68 Gyr. For the flat matter-plus-vacuum example it equals 13.8007 Gyr. The models have different matter content at fixed H₀. Past H is larger in the matter-only model at any given a<1. The dashed curve therefore sits lower here. Compare both ages to the first guess of 14.5 Gyr.`,
  areaView);
scene('planck','','How old is the universe?',`Planck's published base-ΛCDM result from TT,TE,EE+lowE+lensing is 13.797 ± 0.023 Gyr (68%). Its full calculation includes radiation and neutrinos. The classroom matter-plus-Λ integral using rounded fractions gives 13.8007 Gyr. Agreement to a tenth of a billion years is the intended check. The reported uncertainty is conditional on the data and model. Redshifts tag epochs, distances constrain the shape of expansion, and absolute calibration sets its time scale. The CMB gives a precise model-based benchmark.`,
()=>'<div class="hero">13.8 <small style="font-size:.46em">billion years</small></div>'+sub('Planck’s full calculation gives 13.797 ± 0.023 billion years for a flat ΛCDM universe.')+'<div class="rule"></div>'+sub('The uncertainty describes the range within that model (68%).'));
scene('quasar','return','When did the quasar emit this light?',`Return to exactly the observation that opened the talk. Integrate only to z=0.158 for a lookback of 2.05 Gyr in the classroom model. Subtract from the full 13.80 Gyr to get a cosmic age of 11.75 Gyr at emission. Ask a final transfer question: for z=1, would the lookback exceed half the full age? a=0.5 gives a cosmic age of about 5.85 Gyr, so the light has traveled approximately 7.95 Gyr. A measured stretch and an expansion history together locate an event on the cosmic clock.`,
()=>'<div>'+sub('Measured redshift　0.158')+panels('Light-travel time', (total-emitted).toFixed(2)+' Gyr','Age at emission',emitted.toFixed(2)+' Gyr')+'<div class="rule"></div>'+sub('Together they account for the universe’s 13.80 billion years.')+'</div>'+sky);
const link=(url,name)=>`<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
scene('credits','refs','Observations and calculations',`Links open the original sources. The presentation itself works offline. Use Home to restart. Press N to toggle this private notes window.`,
()=>
'<p>ESA/Hubble &amp; NASA. Hubble/WFPC2 image of 3C 273, shown in its released orientation. '+link('https://esahubble.org/images/potw1346a/','Image potw1346a')+' · '+link('https://esahubble.org/copyright/','Reuse terms')+'</p>'+
'<p>3C 273 flux spectrum (30 Dec 2008), Steward Observatory SPOL. Plotted from '+link('https://james.as.arizona.edu/~psmith/Fermi/DATA/Objects/3c273.html','Cycle 1 FITS data')+', normalized at 525–535 nm. The archive permits '+link('https://james.as.arizona.edu/~psmith/Fermi/datause.html','unrestricted data use')+'. Hydrogen wavelengths follow '+link('https://doi.org/10.1038/1971040a0','Schmidt (1963), table 1')+'.</p>'+
'<p>S. Perlmutter et al. (1999). Effective B magnitudes and uncertainties for 60 supernovae. The residuals and flat-model curves were calculated for this talk. '+link('https://arxiv.org/abs/astro-ph/9812133','Paper, tables 1 and 2')+' · '+link('https://web.mit.edu/8.286/www/ps05/e9p5a.html','Data transcription')+'</p>'+
'<p>D. Hogg. Redshift, luminosity distance and lookback time in an expanding universe. '+link('https://arxiv.org/abs/astro-ph/9905116','Distance measures in cosmology')+'</p>'+
'<p>Planck Collaboration (2020). Base ΛCDM, TT,TE,EE+lowE+lensing. The time curves use the flat matter-plus-Λ approximation. '+link('https://arxiv.org/abs/1807.06209','Planck 2018 results VI, table 1')+'</p>');
scene('credits','refs','Cosmic fluids and their observational signatures',`Steward Observatory spectropolarimetric monitoring project, Smith et al. (2009), arXiv:0912.3621. Fermi Guest Investigator grants NNX08AW56G, NNX09AU10G, NNX12AO93G, and NNX15AU81G supported the project. The spectrum used is 3c273.fc.spec_081230.fits. The box is a schematic of rest-mass dilution. The fraction curves are calculated from the three scalings using the illustrative present-day densities in the notes. The two observational images use released data. Press Home to restart.`,
()=>'<p>NASA / WMAP Science Team. Nine-year foreground-cleaned microwave sky. The bundled map is resized with a transparent exterior. '+link('https://science.nasa.gov/mission/wmap/wmap-overview/','WMAP observations')+'</p>'+
'<p>NASA/CXC/CfA/M. Markevitch et al. (X-ray), NASA/STScI and Magellan/U. Arizona/D. Clowe et al. (optical), with ESO WFI for the lensing map. Released Bullet Cluster composite. '+link('https://chandra.harvard.edu/photo/2006/1e0657/','Image and color key')+'</p>'+
'<p>Primordial nuclei, photon decoupling, and the origin of the acoustic ruler. '+link('https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/','NASA cosmological history')+' · '+link('https://arxiv.org/abs/astro-ph/0501171','Eisenstein et al., galaxy clustering')+'</p>'+
'<p>Follin et al. (2015), measurement of the phase shift from free-streaming radiation. '+link('https://arxiv.org/abs/1503.07863','Cosmic neutrinos and the acoustic peaks')+'</p>'+
'<p>Dark energy and the accelerated expansion. '+link('https://arxiv.org/abs/astro-ph/9805201','Riess et al., supernova distances')+' · '+link('https://science.nasa.gov/dark-energy/','NASA on Λ and vacuum energy')+'</p>');
const stage=document.querySelector('#stage'), progress=document.querySelector('#progress');
const next=document.querySelector('#next'),prev=document.querySelector('#prev');
let index=0,speaker=null;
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
function sendNotes(){
  if(!speaker||speaker.closed)return;
  const s=scenes[index];
  speaker.postMessage({type:'lecture-cue',title:s.title,place:`${index+1} / ${scenes.length}`,notes:s.notes},'*');
}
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
  progress.setAttribute('aria-valuetext',s.title);sendNotes();
}
function toggleNotes(){
  if(speaker&&!speaker.closed){speaker.close();speaker=null;return;}
  speaker=window.open('notes.html','cosmic-age-presenter','popup,width=640,height=700');
}
function handle(key){
  switch(key.toLowerCase()){
    case 'arrowright':case 'pagedown':case ' ':go(index+1);break;
    case 'arrowleft':case 'pageup':go(index-1);break;
    case 'r':{const s=scenes[index];if(s.step>0)playHandoff(s.group,s.step-1,s.step);else go(0);break;}
    case 'p':pauseHandoff();break;
    case 'home':go(0);break;
    case 'end':go(scenes.length-1);break;
    case 'n':toggleNotes();break;
    default:return false;
  }return true;
}
window.addEventListener('message',event=>{
  if(!speaker||event.source!==speaker)return;
  if(event.data?.type==='lecture-notes-ready')sendNotes();
  if(event.data?.type==='lecture-key')handle(event.data.key);
});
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
window.addEventListener('pagehide',()=>{if(speaker&&!speaker.closed)speaker.close()});
go(0,false);

// Teaching review of the rendered sequence. Separate readers reconstructed the
// area ordering, identified the Hubble-time objection, and checked the ages by
// quadrature. After the second line was hidden, a new reader predicted 502.8 nm
// and transferred the stretch to a 500 nm line (579.3 nm). The additive-offset
// alternative remains open until the measured 503.2 nm position is revealed.
