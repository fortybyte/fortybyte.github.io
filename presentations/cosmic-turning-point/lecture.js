'use strict';
const scenes=[];
const beat=(group,title,notes,body,phase)=>scenes.push({group,title,notes,body,phase});
const para=s=>'<p class="lead">'+s+'</p>';
const sub=s=>'<p class="eyeline">'+s+'</p>';
const verdict=s=>'<p class="answer">'+s+'</p>';
const M=String.raw;
beat('history','What caused the universe to start expanding faster?',
'Read the plot from left to right. The photographs show NGC 1309 (host of SN 2002fk) and NGC 5584 (host of SN 2007af). Cepheids in both hosts helped calibrate Type Ia supernova luminosities in a published distance-ladder measurement. Their portraits stand in for two ideal comoving tracers. The animation calculates a separation of 100 Mpc today. Their actual separation and individual motions were not measured here. The white marker gives their speed on a single estimated history. The orange measurements are selected from Busca et al. (2013), Fig. 21 and Table 2. We use one BAO measurement per distinct redshift (BAO+WMAP7 at z=2.3 and Chuang & Wang at z=0.35) plus the local distance-ladder value. We multiply their rates and uncertainties by 100 Mpc. Ages and the curve use the same rounded Planck flat ΛCDM parameters as the rest of this lecture. Hold here, then advance while watching B and the speed marker together.',historySlide);
beat('history','The pair reaches minimum speed',
'The model advances uniformly in cosmic time. The NGC 1309 portrait marks the reference tracer. The NGC 5584 portrait keeps receding while its recession speed falls. Pause when the cursor settles at 7.7 Gyr, the minimum of the curve. Read the 61.3 Mpc separation and 5,919 km/s speed. Ask which way the second portrait will move and which way the marker will move when time resumes. P pauses or resumes. R replays this segment.',historySlide);
beat('history','The same pair reaches today',
'The same physical ruler and the same speed and time axes stay registered. Follow the second portrait to 100 Mpc and the white cursor to the higher speed at the present. All intermediate positions come from the same expansion history. At the end, ask how observations at different redshifts constrain that history. The next cut is to an actual supernova field, a different object.',historySlide);
function supernovaField(measured){
 return photo()+sub('SN 1997ap')+'<div class="sn-measurement'+(measured?' measured':'')+'">'+
 para('The spectrum gives a redshift of 0.83. The calibrated brightness gives a luminosity distance.')+'</div>';
}
beat('sky','Locate the supernova',
'The galaxy-pair calculation cuts to an actual transient. Compare the same location in the February and March exposures. Pause so the audience can locate the new light. Keep the fields registered on the next advance.',()=>supernovaField(false));
beat('sky','What the explosion tells us',
'The spectrum gives a redshift of about 0.83. Correct the Type Ia light curve for its width and other calibrated effects, then compare its apparent brightness with its inferred luminosity. One measurement supplies a distance with uncertainty. Many events at different redshifts trace a distance–redshift relation. Pause on the distinction between the observation and the history it tests.',
()=>supernovaField(true));
function regimeComparison(){
 const perGyr=3.15576e16/3.085677581e19;
 function values(a){
  const growth=a*hubble(a)*perGyr;
  const acceleration=(H0*perGyr)**2*(vacuum*a-matter/(2*a*a));
  return [a,distanceToday*a,growth,distanceToday*growth,acceleration,distanceToday*acceleration];
 }
 const epochs=[.5,1];
 const columns=epochs.map(values);
 const quantities=[
  ['a','',2],['D','Mpc',0],
  [M`\dot a`,'Gyr⁻¹',4],[M`\dot D`,'Mpc/Gyr',2],
  [M`\ddot a`,'Gyr⁻²',5],[M`\ddot D`,'Mpc/Gyr²',3]
 ];
 const rows=quantities.map(([symbol,unit,precision],i)=>{
  const cells=columns.map(col=>{
   const v=col[i],sign=i<2?'':v<0?'−':'+';
   return '<td>'+sign+Math.abs(v).toFixed(precision)+'</td>';
  }).join('');
  return '<tr><th scope="row"><span data-tex="'+symbol+'"></span><small>'+unit+'</small></th>'+cells+'</tr>';
 }).join('');
 const headers=['Slowing down','Speeding up'].map((name,i)=>
  '<th scope="col">'+name+'<small>'+age(epochs[i]).toFixed(1)+' Gyr'+(i===1?' · today':'')+'</small></th>').join('');
 return math(M`D=D_0a,\quad \dot D=D_0\dot a,\quad \ddot D=D_0\ddot a`)+
 '<table class="regimes"><caption><span data-tex="D_0=100\\,\\mathrm{Mpc}"></span></caption><thead><tr><th scope="col">Quantity</th>'+headers+'</tr></thead><tbody>'+rows+'</tbody></table>';
}
beat('pair','Define acceleration',
'Read the columns as two snapshots of the same model pair. The scale factor is one today and D₀ is fixed at 100 Mpc. A dot means a derivative with respect to cosmic time, measured here in billions of years. Both speeds are positive at both epochs. Read down to the second derivatives to see which signs distinguish the regimes. The numerical values are examples evaluated at half the present scale and today.',regimeComparison);
beat('pressure','Gravity responds to pressure',
'General relativity on a homogeneous, isotropic background gives the acceleration equation. Here ρ is total energy density divided by c², and p is total isotropic pressure. We include Λ as a fluid and so omit a separate Λ term. In the local rest frame there are three equal spatial pressure components. Their sum enters the spacetime curvature governing the relative acceleration of freely falling tracers. This is not a pressure gradient pushing galaxies from a central explosion.',
()=>math(M`\frac{\ddot a}{a}=-\frac{4\pi G}{3}\left(\rho+\frac{3p}{c^2}\right)`,'hero')+para('In general relativity, both energy density and pressure affect how the distance changes.')+sub('ρ = energy density divided by c² · p = pressure · three spatial directions contribute'));
beat('pressure','Radiation and matter slow expansion',
'After the proposed inflationary epoch and reheating, radiation dominated. Its energy density and positive pressure give a positive gravitational source. Nonrelativistic matter then dominated. Both ordinary and dark matter contribute to this term, with negligible pressure on these scales. Both epochs have negative acceleration. For pure flat radiation and matter universes the scale factors grow as t to the one-half and two-thirds powers, respectively.',
()=>'<div class="ledger"><div><span>Radiation</span>'+math(M`p=\rho c^2/3` )+'</div><div><span>Cold matter</span>'+math(M`p\simeq 0` )+'</div></div>'+math(M`\rho+3p/c^2\;=\;2\rho_r+\rho_m\;>0`)+verdict('The minus sign in the gravity equation turns this positive sum into deceleration.'));
beat('dilute','What changes when distances double?',
'Take a box whose boundaries move with the cosmic flow. Double its three side lengths. Its volume grows by a factor of eight while it encloses the same matter mass, so the mean matter density falls eightfold. For freely propagating radiation there is another factor of two from photon redshift. The radiation energy density falls sixteenfold. This makes both braking terms progressively weaker.',
()=>volumeComparison()+math(M`\rho_m\propto a^{-3}\qquad \rho_r\propto a^{-4}`)+para('Doubling all three dimensions gives eight times the volume. Radiation also loses energy as its wavelength stretches.'));
beat('vacuum','Why constant energy density implies negative pressure',
'Now ask what it takes for a component to keep the same energy per volume as the volume grows. Local energy conservation for an independently conserved, homogeneous component gives dE = −p dV. For constant positive energy density ε, increasing the volume increases the total energy inside, so dE/dV = ε. Its pressure is therefore −ε. This is a statement about the stress-energy tensor and local conservation in cosmology. General relativity does not assign a conserved total energy to an arbitrary expanding universe.',
()=>math(M`E_\Lambda=\rho_\Lambda c^2 V`,'hero')+math(M`dE_\Lambda=-p_\Lambda\,dV`,'hero')+para('If the vacuum energy density stays constant, doubling the volume doubles its energy. The conservation equation then requires negative pressure.'));
beat('vacuum','Pressure changes the sign',
'Insert the vacuum equation of state into the same source used for matter. Its positive density contributes once and its negative pressure contributes three times. The result is negative twice the vacuum mass-equivalent density. Restoring the overall minus sign gives positive acceleration. No new substance has to appear at the transition. A positive cosmological constant has this behavior at every epoch.',
()=>math(M`p_\Lambda=-\rho_\Lambda c^2`,'hero')+math(M`\rho_\Lambda+3p_\Lambda/c^2=-2\rho_\Lambda`)+verdict('A positive cosmological constant contributes acceleration at every epoch.'));
beat('budget','Combine the contributions',
'The observationally relevant post-inflation sequence is radiation domination, matter domination, then dynamically important dark energy. The general relativity balance is exact for these fluid equations of state. At the late transition, radiation is tiny relative to matter, so the worked example drops it. The magnitude bars on the next advance show Ωm a⁻³ and 2ΩΛ, the competing terms in units of today’s critical density. They are not the fractional energy budget.',
()=>math(M`\frac{\ddot a}{a}=\frac{4\pi G}{3}\big(2\rho_\Lambda-\rho_m-2\rho_r\big)`)+para('Radiation thins fastest. Matter thins more slowly. The cosmological-constant term keeps the same strength.')+sub('For the late universe we can neglect the small radiation term.'));
beat('balance','At half today’s scale',
'Use a flat matter-plus-Λ model with Ωm = 0.315, ΩΛ = 0.685 and H₀ = 67.4 km/s/Mpc. At a = 0.50 the matter term is 0.315 × 8 = 2.52, and twice the Λ term is 1.37. The net acceleration is negative. Hold the axis and the amber bar fixed as the scale factor increases. Ask the audience to predict the next ordering.',
balanceSlide,'early');
beat('balance','At the balance point',
'The two weighted terms tie. Hold on the two 1.37 labels. Ask for the sign of the acceleration at the white marker before advancing to the answer. Then ask: at this instant, does an already rolling bicycle stop when pedaling force balances drag? Use the analogy only for the distinction between velocity and acceleration. If the expansion continues, what happens to the upper bar? Ask whether the galaxies have stopped moving at this instant. Their separation is growing and their speed is at its minimum.',
balanceSlide,'predict');
beat('balance','Reveal the acceleration at the crossing',
'Hold the same point, tangent and two equal bars. Advance from the prediction hold to reveal the sign at this instant. Ask what happens to the matter term next, then advance to resume time.',balanceSlide,'answer');
beat('balance','Run the expansion',
'Let the sweep finish, then use the slider to return to the crossing. P pauses the sweep and R replays it. The two bars are absolute magnitudes in the same fixed units. The common positive factor in the acceleration equation is suppressed. Ask for the sign at a = 0.70, where ρm is about 0.92 and the weighted vacuum term is 1.37. Matter is still denser than vacuum (0.685), yet expansion is accelerating. In a reader check, the equal bars correctly predicted the switch but could suggest the galaxies stop. Keep the motion cue visible through the hold.',
balanceSlide,'sweep');
beat('date','Solve for the crossing',
'At the crossing, the matter density was still twice the vacuum density. At equality of the unweighted densities, acceleration was already positive. That later equality occurs at a ≈ 0.772, z ≈ 0.30. The factor of two explains why residual matter dominance is compatible with acceleration. Ask listeners to reconstruct the cube root from conservation of matter.',
()=>math(M`\rho_m=2\rho_\Lambda`,'hero')+math(M`a_{\rm turn}=\left(\frac{\Omega_{m0}}{2\Omega_{\Lambda0}}\right)^{1/3}\!\simeq 0.613`)+sub('Present-day density fractions · matter 0.315 · cosmological constant 0.685'));
beat('date','Put a date on it',
'The emission redshift follows from 1 + z = 1/a. The age follows by integrating dt = da/(aH) using H²/H₀² = Ωm a⁻³ + ΩΛ in a flat model. The analytic age is 2 asinh[√(ΩΛ/Ωm) a^(3/2)] / (3H₀√ΩΛ). Rounding to one decimal place gives 7.7 Gyr then and 13.8 Gyr now. The small early radiation contribution is negligible at that displayed precision. These are model-derived dates. A different dark-energy history can give a different transition.',
()=>'<div class="dates"><div><b>0.63</b><p>redshift of the turn</p></div><div><b>7.7 Gyr</b><p>cosmic age then</p></div><div><b>13.8 Gyr</b><p>cosmic age today</p></div><div><b>6.1 Gyr</b><p>time since the turn</p></div></div>'+math(M`1+z=1/a\qquad dt=da/(aH)`));
beat('speed','Why H can fall while expansion accelerates',
'Recall the same model pair. Now divide the speed by the separation at each instant. From the turn to today the separation grows from 61.3 to 100 Mpc. That increase outpaces the rise in speed, so the speed per unit distance falls. In this model H² = H₀²(Ωm a⁻³ + ΩΛ) falls toward a constant. This distinction is the reason “speed of the universe” requires a specified pair or a scale factor.',
()=>'<div class="ledger"><div><span>At the turn</span><span>5,919 km/s across 61.3 Mpc</span></div><div><span>Today</span><span>6,740 km/s across 100 Mpc</span></div></div>'+math(M`H=\frac{\dot D}{D}=\frac{\dot a}{a}`)+sub('From the turn to today, separation grew faster in percentage terms than recession speed.'));
beat('observations','Test the model with supernovae',
'Return to the method illustrated by SN 1997ap. This numerical result comes from a separate team and sample. Riess et al. (1998) compared the standardized luminosity distances of distant SNe Ia with a low-density, Λ = 0 universe with Ωm = 0.2. The average excess was about 10–15%. Greater distance at fixed redshift makes a standardized explosion appear fainter. Under FLRW assumptions, luminosity distance depends on the integrated expansion history and geometry. The 1998 result is an inference from many events, with luminosity calibration, dust and selection effects to check.',
()=>'<div class="discovery"><p class="eyeline">1998 discovery sample · 16 distant Type Ia supernovae</p><p class="discovery-result"><strong>10–15% farther</strong> than predicted, on average.</p><p class="key">Compared with a matter-only universe with Ωₘ = 0.2.</p></div>');
beat('residual','Predict the high-redshift measurements',
'Switch to the 2004 gold compilation. The zero line is now the empty, coasting Milne universe. Positive residuals mean farther and fainter than coasting at the same redshift. Show the four bins below redshift one and ask for a prediction. Each point is an inverse-variance-weighted mean of the published Table 5 distances after subtracting the baseline for each object. Redshift is weighted the same way. The common zero point uses the 66 gold events below z = 0.1. The remaining 91 make up the plotted bins.',
residualFigure,'near');
beat('residual','Read the nine high-redshift observations',
'The three new bins contain 3, 4 and 2 objects. From lower to higher redshift their residuals are −0.12 ± 0.16, +0.08 ± 0.11 and −0.29 ± 0.19 mag. The highest bin combines SN 2003ak and SN 1997ff. Its negative residual means nearer than the empty-universe prediction. Whiskers combine the formal weighted-mean error with the shared 0.026-mag local zero-point uncertainty. That calibration term is correlated across bins. The scatter and overlap matter. A single bin cannot date the change of acceleration.',
residualFigure,'far');
beat('residual','Compare the measured turnover with the expansion history',
'The curve is the earlier worked model, projected into luminosity distance and referenced to the same coasting baseline and low-redshift anchor. It uses the lecture parameters without a new fit. Distances integrate the expansion history, so crossing zero residual does not give the redshift where acceleration changed sign. The full 2004 analysis found evidence for earlier deceleration before recent acceleration. The observed distances leave the microscopic origin and evolving or constant nature of dark energy open.',
residualFigure,'model');
const ref=(url,name,desc)=>`<p><a target="_blank" rel="noopener" href="${url}">${name}</a><small>${desc}</small></p>`;
beat('refs','Galaxy photographs and their use in cosmology',
'The observed portraits identify two real supernova host galaxies. The displayed motion, separation and speed belong to an ideal comoving pair. Cepheid distances to both hosts calibrated the Type Ia supernova luminosities used in the Hubble constant measurement. Both Hubble composites are resized and edge-masked.',
()=>'<div class="refs">'+[
ref('https://esahubble.org/images/opo0607a/','NGC 1309 · host of SN 2002fk','Hubble/ACS. NASA, ESA, Hubble Heritage Team (STScI/AURA) and A. Riess (STScI).'),
ref('https://esahubble.org/images/potw1112a/','NGC 5584 · host of SN 2007af','Hubble/WFC3. NASA, ESA, A. Riess (STScI/JHU), L. Macri (Texas A &amp; M University), and the Hubble Heritage Team (STScI/AURA).'),
ref('https://doi.org/10.1088/0004-637X/730/2/119','Riess et al. (2011)','Supernova host sample, Table 1.'),
ref('https://esahubble.org/copyright/','ESA/Hubble image terms','CC BY 4.0 · resized and edge-masked.'),
].join('')+'</div>');
beat('refs','Observations and calculations',
'The opening is a redraw of selected Figure 21 measurements from Table 2 of Busca et al. (2013), converted to cosmic age and speed for a pair 100 Mpc apart today. All exposures are crops from the credited composite. Rulers, volumes, bars and curves are original model illustrations for this talk. The Planck values are rounded base-ΛCDM inputs. Fira Sans is bundled under SIL OFL and KaTeX under MIT.',
()=>'<div class="refs">'+[
ref('https://arxiv.org/pdf/1211.2616#page=16','Busca et al. (2013)','Expansion rates, Fig. 21 and Table 2.'),
ref('https://esahubble.org/images/opo9802h/','SN 1997ap exposures','S. Perlmutter (Lawrence Berkeley National Laboratory) and NASA/ESA. CTIO 4 m and HST/WFPC2. Three cropped panels, CC BY 4.0.'),
ref('https://arxiv.org/abs/astro-ph/9712212','Perlmutter et al. (1998)','Spectroscopy and photometry of SN 1997ap.'),
ref('https://arxiv.org/abs/astro-ph/9805201','Riess et al. (1998)','Distant supernova luminosity distances and late acceleration.'),
ref('https://arxiv.org/abs/astro-ph/0402512','Riess et al. (2004)','Table 5 gold distances and errors, rebinned here. Fig. 7 coasting baseline.'),
ref('https://arxiv.org/abs/1807.06209','Planck Collaboration (2018 results)','Cosmological parameters for the curve and time axis.'),
ref('https://ned.ipac.caltech.edu/level5/Carroll2/Carroll2_2.html','Carroll, The Cosmological Constant','Friedmann dynamics and the changing relative weight of matter and vacuum.'),
].join('')+'</div>');
