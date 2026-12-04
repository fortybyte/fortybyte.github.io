'use strict';
const scenes=[];
const beat=(group,title,notes,body)=>scenes.push({group,title,notes,body});
const para=s=>'<p class="lead">'+s+'</p>';
const sub=s=>'<p class="eyeline">'+s+'</p>';
const verdict=s=>'<p class="answer">'+s+'</p>';
const M=String.raw;
const balanceKey=sub('Acceleration per unit separation · opposing terms in units of today’s critical density');
function weigh(a,caption='Matter slows expansion. A positive cosmological constant speeds it up.'){
 return balanceKey+balance(a)+sub((100*a).toFixed(1)+'% of today’s scale')+sub(caption);
}
beat('sky','When expansion changed pace',
'After this sequence, a listener can use density and pressure to tell a slowing expansion from a speeding one. Assume familiarity with speed and volume. The new idea is that pressure also gravitates. The paired bars will let the audience predict the sign before doing algebra.\n\nStart at the same spot in the first two Cerro Tololo exposures. What appeared in March? The sharper Hubble view helps separate the supernova from its host. These exposures span months. The expansion history we infer from many such sources spans billions of years.',
()=>'<h1 class="headline">When expansion<br>changed pace</h1>'+photo()+sub('Supernova 1997ap · the same patch of sky in three observations'));
beat('sky','What the explosion tells us',
'The spectrum gives a redshift of about 0.83. Correct the Type Ia light curve for its width and other calibrated effects, then compare its apparent brightness with its inferred luminosity. One measurement supplies a distance with uncertainty. Many events at different redshifts trace a distance–redshift relation. Pause on the distinction between the observation and the history it tests.',
()=>photo()+para('A spectrum gives the redshift. The calibrated brightness gives a luminosity distance.')+sub('SN 1997ap · redshift 0.83'));
beat('pair','Follow the same two galaxies',
'Use ideal tracers moving with the cosmic flow, far enough apart that local binding and peculiar velocities can be neglected. Measure proper separation on a surface of equal cosmic time. Set today’s scale factor to one. The 100 Mpc example is a model ruler, separate from the observed supernova.',
()=>pairRuler()+math(M`D(t)=a(t)\,D_0`,'hero')+para('The dots mark the same two galaxies. The scale factor gives their separation as a fraction of today’s distance.'));
beat('pair','Define acceleration',
'A dot is a derivative with respect to cosmic time. Ask what happens if the galaxies gain distance every billion years, but gain a little less each time. They are still separating. The first derivative is positive while the second is negative. A positive second derivative means successive equal time intervals add more distance. This gives us a measurable meaning for “speeding up.”',
()=>math(M`\dot D=D_0\dot a\qquad \ddot D=D_0\ddot a`,'hero')+'<div class="ledger"><div><span>Slowing down</span><span>Less distance gained in each equal time interval</span></div><div><span>Speeding up</span><span>More distance gained in each equal time interval</span></div></div>');
beat('pressure','Gravity responds to pressure',
'General relativity on a homogeneous, isotropic background gives the acceleration equation. Here ρ is total energy density divided by c², and p is total isotropic pressure. We include Λ as a fluid and so omit a separate Λ term. In the local rest frame there are three equal spatial pressure components. Their sum enters the spacetime curvature governing the relative acceleration of freely falling tracers. This is not a pressure gradient pushing galaxies from a central explosion.',
()=>math(M`\frac{\ddot a}{a}=-\frac{4\pi G}{3}\left(\rho+\frac{3p}{c^2}\right)`,'hero')+para('In general relativity, both energy density and pressure affect how the distance changes.')+sub('ρ = energy density divided by c² · p = pressure · three spatial directions contribute'));
beat('pressure','Radiation and matter slow expansion',
'After the proposed inflationary epoch and reheating, radiation dominated. Its energy density and positive pressure give a positive gravitational source. Nonrelativistic matter then dominated. Both ordinary and dark matter contribute to this term, with negligible pressure on these scales. Both epochs have negative acceleration. For pure flat radiation and matter universes the scale factors grow as t to the one-half and two-thirds powers, respectively.',
()=>'<div class="ledger"><div><span>Radiation</span>'+math(M`p=\rho c^2/3` )+'</div><div><span>Cold matter</span>'+math(M`p\simeq 0` )+'</div></div>'+math(M`\rho+3p/c^2\;=\;2\rho_r+\rho_m\;>0`)+verdict('The minus sign in the gravity equation turns this positive sum into deceleration.'));
beat('dilute','What changes when distances double?',
'Take a box whose boundaries move with the cosmic flow. Double its three side lengths. Its volume grows by a factor of eight while it encloses the same matter mass, so the mean matter density falls eightfold. For freely propagating radiation there is another factor of two from photon redshift. The radiation energy density falls sixteenfold. This makes both braking terms progressively weaker.',
()=>cubeDiagram()+math(M`\rho_m\propto a^{-3}\qquad \rho_r\propto a^{-4}`)+sub('Radiation also loses energy per photon as its wavelength stretches.'));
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
()=>weigh(.5));
beat('balance','At the balance point',
'The two weighted terms tie. Give the room one silent beat on the two 1.37 labels. Then ask: at this instant, does an already rolling bicycle stop when pedaling force balances drag? Use the analogy only for the distinction between velocity and acceleration. If the expansion continues, what happens to the upper bar? Ask whether the galaxies have stopped moving at this instant. Their separation is growing and their speed is at its minimum.',
()=>weigh(atTurn,'The galaxies are still moving apart. At this instant their acceleration is zero.'));
beat('balance','Run the expansion',
'Let the sweep finish, then use the slider to return to the crossing. P pauses the sweep and R replays it. The two bars are absolute magnitudes in the same fixed units. The common positive factor in the acceleration equation is suppressed. Ask for the sign at a = 0.70, where ρm is about 0.92 and the weighted vacuum term is 1.37. Matter is still denser than vacuum (0.685), yet expansion is accelerating. In a reader check, the equal bars correctly predicted the switch but could suggest the galaxies stop. Keep the motion cue visible through the hold.',
()=>balanceKey+'<div id="motion"></div><label class="control">Scale factor <input type="range" id="epoch" min=".45" max="1" step=".001" aria-label="Scale factor"><output id="aRead" for="epoch"></output></label>'+sub('Matter slows expansion. A positive cosmological constant speeds it up.'));
beat('date','Solve for the crossing',
'At the crossing, the matter density was still twice the vacuum density. At equality of the unweighted densities, acceleration was already positive. That later equality occurs at a ≈ 0.772, z ≈ 0.30. The factor of two explains why residual matter dominance is compatible with acceleration. Ask listeners to reconstruct the cube root from conservation of matter.',
()=>math(M`\rho_m=2\rho_\Lambda`,'hero')+math(M`a_{\rm turn}=\left(\frac{\Omega_{m0}}{2\Omega_{\Lambda0}}\right)^{1/3}\!\simeq 0.613`)+sub('Present-day density fractions · matter 0.315 · cosmological constant 0.685'));
beat('date','Put a date on it',
'The emission redshift follows from 1 + z = 1/a. The age follows by integrating dt = da/(aH) using H²/H₀² = Ωm a⁻³ + ΩΛ in a flat model. The analytic age is 2 asinh[√(ΩΛ/Ωm) a^(3/2)] / (3H₀√ΩΛ). Rounding to one decimal place gives 7.7 Gyr then and 13.8 Gyr now. The small early radiation contribution is negligible at that displayed precision. These are model-derived dates. A different dark-energy history can give a different transition.',
()=>'<div class="dates"><div><b>0.63</b><p>redshift of the turn</p></div><div><b>7.7 Gyr</b><p>cosmic age then</p></div><div><b>13.8 Gyr</b><p>cosmic age today</p></div><div><b>6.1 Gyr</b><p>time since the turn</p></div></div>'+math(M`1+z=1/a\qquad dt=da/(aH)`)+sub('Flat ΛCDM · Hubble constant 67.4 km/s/Mpc · radiation neglected'));
beat('speed','The same pair reaches minimum speed',
'Return to the ideal pair separated by 100 Mpc today. For this pair v = 100 Mpc × aH. The amber mark is the instant of zero acceleration. The galaxies were moving apart at about 5,919 km/s at the minimum. Today the same pair separates at 6,740 km/s. These values are model calculations for equal cosmic-time separations. The pair is a worked example rather than an observed pair tracked for billions of years.',
()=>'<figure class="viz">'+curve('speed')+'</figure>'+sub('Model pair separated by 100 Mpc today · amber marks zero acceleration'));
beat('speed','Why H can fall while expansion accelerates',
'Hold the same pair and time axis. Now divide the speed by the separation at each instant. From the turn to today the separation grows from 61.3 to 100 Mpc. That increase outpaces the rise in speed, so the speed per unit distance falls. In this model H² = H₀²(Ωm a⁻³ + ΩΛ) falls toward a constant. This distinction is the reason “speed of the universe” requires a specified pair or a scale factor.',
()=>'<figure class="viz">'+curve('H')+'</figure>'+math(M`H=\frac{\dot D}{D}=\frac{\dot a}{a}`)+sub('From the turn to today, separation grew faster in percentage terms than recession speed.'));
beat('observations','Test the model with supernovae',
'Return to the method illustrated by SN 1997ap. This numerical result comes from a separate team and sample. Riess et al. (1998) compared the standardized luminosity distances of distant SNe Ia with a low-density, Λ = 0 universe with Ωm = 0.2. The average excess was about 10–15%. Greater distance at fixed redshift makes a standardized explosion appear fainter. Under FLRW assumptions, luminosity distance depends on the integrated expansion history and geometry. The 1998 result is an inference from many events, with luminosity calibration, dust and selection effects to check.',
()=>'<div class="grid"><div><div class="stat">10–15%</div><p>farther than predicted, on average</p></div>'+para('At the same redshift, distant Type Ia supernovae appeared fainter than a low-density universe with matter alone predicted.')+'</div>'+sub('Riess et al. (1998) · comparison model with matter fraction 0.2 and Λ = 0'));
beat('observations','Looking farther back',
'The higher-redshift HST sample probed light emitted during the earlier decelerating era. The change in the shape of the distance–redshift relation supplied evidence for past deceleration preceding recent acceleration. In a simple kinematic parameterization Riess et al. inferred z = 0.46 ± 0.13 for the turn. This is a different fit from the worked flat ΛCDM calculation. Supernova observations constrain expansion history; the microscopic identity of dark energy and why its density takes this value remain open.',
()=>para('Hubble observations extended the supernova distance measurements past redshift 1. The bend in the distance–redshift relation favored an earlier decelerating era.')+sub('Riess et al. (2004) · 16 Hubble discoveries combined with earlier supernovae')+verdict('Matter diluted. In the constant-Λ model, its weakening gravity eventually left negative pressure in control of the acceleration.'));
beat('end','What remains open',
'Close by distinguishing mechanism within the model from a microscopic explanation of the model parameter. Observations establish the expansion history within stated assumptions. They do not explain the numerical value of Λ or establish that its behavior is exactly constant at all times. If dark energy evolves, its pressure and density histories enter the same acceleration equation in GR.',
()=>para('A positive cosmological constant explains how the acceleration changed sign. Why dark energy has its measured density, and whether it is exactly constant, remain open questions.'));
const ref=(url,name,desc)=>`<p><a target="_blank" rel="noopener" href="${url}">${name}</a><small>${desc}</small></p>`;
beat('refs','Observations and calculations',
'All exposures are crops from the credited composite. Rulers, volumes, bars and curves are original model illustrations for this talk. The Planck values are rounded base-ΛCDM inputs. Fira Sans is bundled under SIL OFL and KaTeX under MIT.',
()=>'<div class="refs">'+[
ref('https://esahubble.org/images/opo9802h/','SN 1997ap exposures','S. Perlmutter (LBNL), NASA/ESA. CTIO 4 m and HST/WFPC2. Three cropped panels, CC BY 4.0.'),
ref('https://arxiv.org/abs/astro-ph/9712212','Perlmutter et al. (1998)','Spectroscopy and photometry of SN 1997ap.'),
ref('https://arxiv.org/abs/astro-ph/9805201','Riess et al. (1998)','Distant supernova luminosity distances and late acceleration.'),
ref('https://arxiv.org/abs/astro-ph/0402512','Riess et al. (2004)','High-redshift Hubble supernovae and evidence for earlier deceleration.'),
ref('https://arxiv.org/abs/1807.06209','Planck Collaboration (2018 results)','Rounded flat ΛCDM parameters used for all model curves and dates.'),
ref('https://ned.ipac.caltech.edu/level5/Carroll2/Carroll2_2.html','Carroll, The Cosmological Constant','Friedmann dynamics and the changing relative weight of matter and vacuum.'),
].join('')+'</div>');
