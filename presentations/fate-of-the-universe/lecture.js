'use strict';
const tx=String.raw;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const eq=(s,small=false)=>'<div class="formula'+(small?' small':'')+'" data-tex="'+esc(s)+'"></div>';
const sub=s=>'<p class="sub">'+s+'</p>', take=s=>'<p class="take">'+s+'</p>', title=s=>'<h2>'+s+'</h2>';
const motion=name=>'<div id="motion" data-motion="'+name+'"></div>';
const credit=(url,t,s)=>'<p><a href="'+url+'" target="_blank" rel="noopener">'+t+'</a>'+s+'</p>';
const FILM=r=>{const[a,b]=r.split(',');return 'https://www.youtube-nocookie.com/embed/L9YcZixOVXc?start='+a+'&end='+b+'&autoplay=1&mute=1&controls=0&rel=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&enablejsapi=1';};
const scenes=[];
function beat(group,title,body,steps=1){scenes.push({group,title,body,steps});}
beat('field','A sky full of galaxies',()=>fieldStage('arrive'),2);

beat('field','A ruler between two galaxies',()=>fieldStage('isolate'));

beat('field','Give the same pair three futures',()=>fieldStage('branches'));

beat('map','The gap becomes a curve',()=>'<div class="motion-scene"><div class="fate-legend"><span class="lg-past">ΛCDM reference past</span><span class="lg-freeze">freeze</span><span class="lg-rip">rip</span><span class="lg-crunch">crunch · toy model</span></div>'+motion('fates')+'</div>');

beat('dial','A dial on the vacuum',()=>'<div class="motion-scene">'+motion('dial')+
  '<label class="control">equation of state w <input id="demo" type="range" min="-2" max="0" step=".01" value="0" aria-label="Dark energy equation of state w"><output id="dial-reading" for="demo" aria-live="off"></output></label>'+
  eq(tx`\varepsilon \propto a^{-3(1+w)}`,true)+'</div>',3);

beat('verdict','What can galaxies already tell us?',()=>'<div class="measurement">'+desiPanel(1)+'<div class="copy">'+eq(tx`w(a)=w_0+w_a(1-a)`,true)+take('Each point is a possible universe')+'</div></div>');

beat('friedmann','The equation the measurements feed',()=>'<div class="derivation">'+[
  eq(tx`H^2=\frac{8\pi G}{3}\rho-\frac{kc^2}{a^2R_0^2}\qquad\text{CMB acoustic scale}\;\Rightarrow\;k\simeq 0`),
  eq(tx`H^2=H_0^2\Bigl[\underbrace{\Omega_m}_{0.315}a^{-3}+\Omega_{\rm de}\,a^{-3(1+w)}\Bigr]`),
  eq(tx`\dot a=a\,H(a)\;\Longrightarrow\;\text{the three curves of the map}`)
 ].join('')+'</div>',3);

beat('friedmann','Three signs, three endings',()=>'<div class="derivation">'+[
  eq(tx`\frac{\ddot a}{a}=-\frac{4\pi G}{3}\Bigl(\rho+\frac{3p}{c^2}\Bigr)=-\frac{4\pi G}{3}\,\rho\,(1+3w)`),
  eq(tx`w\ge-1:\;H\ \text{settles}\;\Rightarrow\;\text{freeze}\qquad w<-1:\;H\ \text{grows}\;\Rightarrow\;\text{rip}`),
  eq(tx`\rho_{\rm de}<0:\;H^2\to 0\ \text{at finite }a\;\Rightarrow\;\text{turnaround}\;\Rightarrow\;\text{crunch}`)
 ].join('')+'</div>',3);

beat('freeze','The dimming has already begun',()=>document.getElementById('sfh-template').innerHTML);

beat('freeze','A minute inside the future',()=>'<div class="film-scene"><iframe id="film" src="'+FILM('262,379')+'" title="The Death of the Universe (Simulation) · Stargaze" allow="autoplay; fullscreen; encrypted-media"></iframe>'+
  '<div class="film-strip"><div class="film-chapters" role="group" aria-label="Play a section of the film">'+
   '<button type="button" data-film="170,262">billions of years</button>'+
   '<button type="button" data-film="262,379" class="active">trillions of years</button>'+
   '<button type="button" data-film="379,464">the Black Hole Era</button>'+
   '<button type="button" data-film="464,511">the end</button></div></div></div>');

beat('freeze','A ruler for forever',()=>'<div class="motion-scene">'+motion('eras')+'</div>');

beat('freeze','Find a stellar remnant',()=>document.getElementById('remnant-template').innerHTML);

beat('freeze','What the freeze cannot take',()=>document.getElementById('fornax-template').innerHTML);

beat('freeze','The competition inside an orbit',()=>'<figure class="sky-return"><img src="roman-fornax-a.jpg" alt="Fornax A"><figcaption class="orbit-rule">'+eq(tx`-\frac{4\pi}{3}\left(\rho+\frac{3p}{c^2}\right) R^3\gtrsim M`,true)+'</figcaption></figure>');

beat('rip','Past the notch',()=>'<div class="two">'+dialFigure(-1.5)+'<div class="copy">'+

  eq(tx`\varepsilon_{\rm de}\propto a^{3/2},\qquad \frac{c}{H}\;\downarrow`,true)+'</div></div>');

beat('rip','When does an orbit fail?',()=>'<div class="derivation">'+[
  eq(tx`-\Bigl(\rho+\frac{3p}{c^2}\Bigr)\;\text{grows}\;\Longrightarrow\;\text{every bound system unbinds}`),
  eq(tx`t_{\rm strip}\simeq P\,\frac{\sqrt{2\,|1+3w|}}{6\pi\,|1+w|}\quad\text{before the rip}`),
  eq(tx`w=-\tfrac{3}{2}:\quad t_{\rm strip}\simeq 0.3\,P`)
 ].join('')+'</div>',3);

beat('rip','The countdown',()=>'<div class="motion-scene">'+motion('rip')+
  '<p class="countdown-reading" id="rip-reading"></p></div>');

beat('rip','How long would we have?',()=>'<div class="derivation">'+[
  eq(tx`t_{\rm rip}-t_0\;\simeq\;\frac{2}{3}\,\frac{1}{|1+w|\,H_0\sqrt{1-\Omega_m}}`),
  eq(tx`w=-\tfrac{3}{2}:\quad t_{\rm rip}-t_0\approx 22\ \text{Gyr}`),
  eq(tx`w\to-1^-:\quad t_{\rm rip}\to\infty\quad\text{(the rip becomes the freeze)}`)
 ].join('')+'</div>',3);

beat('crunch','The crunch of the twentieth century',()=>'<div class="two">'+cycloid()+'<div class="copy">'+
  eq(tx`a=\tfrac{a_{\max}}{2}\,(1-\cos\theta)`,true)+
  eq(tx`t=\tfrac{t_{\rm crunch}}{2\pi}\,(\theta-\sin\theta)`,true)+
  sub('Matter only')+'</div></div>');

beat('crunch','If dark energy is falling',()=>'<div class="motion-scene">'+motion('crunch')+
  '<p class="scene-caption" id="crunch-reading"></p></div>');

beat('vacuum','The ending with no dial',()=>'<div class="motion-scene">'+motion('bubble')+
  sub('Vacuum decay · schematic')+'</div>');

beat('vacuum','Scheduled after everything',()=>'<div class="motion-scene">'+eraRuler(999,true)+
  take('Expected after the last black hole is gone — and no light arrives ahead of it')+'</div>');

beat('return','What the contours leave open',()=>'<div class="measurement">'+desiPanel(1)+'<div class="copy">'+take('How do we find what ending we get')+'</div></div>');

beat('now','The machine, briefly',()=>'<div class="craft-intro"><img src="media/roman-spacecraft.jpg" alt="Artist’s rendering of the Nancy Grace Roman Space Telescope against a backdrop of galaxies"><div class="craft-facts">'+
  '<p><b>Nancy Grace Roman Space Telescope</b></p>'+
  '<p>Launched 30 Aug 2026 · Falcon Heavy</p>'+
  '<p>Orbits the Sun–Earth L2 point, 1.5 million km out</p>'+
  '<p><b>2.4 m</b> mirror — the same size as Hubble’s</p>'+
  '<p><b>300-megapixel</b> infrared camera · 18 detectors</p>'+
  '<p>Each frame wider than the full Moon · ≈<b>100×</b> Hubble’s view</p>'+
 '</div></div>');

beat('now','One pointing',()=>'<div class="field-stage" id="motion" data-motion="observe">'+observeSvg(0)+'</div>');

beat('now','Back in the Roman field',()=>fieldStage('sky'));

beat('now','A point of light in the field',()=>spectrumStage(false));

beat('now','A line gives the point a depth',()=>spectrumStage(true));

beat('now','Week one, seven frames',()=>'<div class="roman-gallery">'+
  '<figure><img src="media/roman-carina.jpg" alt="Roman mosaic of the Carina Nebula complex"><figcaption>Carina Nebula complex · 2 million stars</figcaption></figure>'+
  '<figure><img src="media/roman-orion.jpg" alt="Roman mosaic of the Orion Nebula"><figcaption>Orion Nebula · eight fields, eleven hours</figcaption></figure>'+
  '<figure><img src="media/roman-lmc.jpg" alt="Roman image of the Large Magellanic Cloud core"><figcaption>Large Magellanic Cloud core · 10–15 million stars</figcaption></figure>'+
  '<figure><img src="media/roman-galactic-center.jpg" alt="Roman mosaic of the Galactic Center"><figcaption>Galactic Center · 28 fields, ≈300 million stars</figcaption></figure>'+
 '</div>');

beat('end','How it ends',()=>'<div class="motion-scene"><div class="fate-legend"><span class="lg-past">ΛCDM reference past</span><span class="lg-freeze">freeze</span><span class="lg-rip">rip</span><span class="lg-crunch">crunch</span></div>'+fateMap(1)+
  take('Today’s observations allow for all four endings.')+'</div>');

beat('coda','The sky the maps came from',()=>codaStage('ascend'));

beat('coda','A degree and a half of sky',()=>codaStage('descend'));

beat('coda','Bad Apple!! on the cosmic microwave background',()=>'<div class="bad-apple-scene"><video id="bad-apple" src="media/bad-apple-cmb.mp4" preload="auto" playsinline aria-label="Bad Apple!! performed in measured Planck CMB temperature footprints, with the reference film and an all-sky locator"></video><div id="premiere-blind" aria-hidden="true"></div><div id="premiere-cover-wrap" aria-hidden="true"><img src="media/cmb-dive-3.jpg" alt=""></div></div>');

beat('refs','Sources and media',()=>title('Sources and media')+'<div class="refs">'+[
 credit('https://arxiv.org/abs/2503.14738','DESI Collaboration · DR2 Results II (2025)','Phys. Rev. D 112, 083515. Fig. 11 reproduced whole (PDF panel converted to PNG; constant-vacuum marker added). <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Constraints quoted: w₀ = −0.752 ± 0.057, wₐ = −0.86 (DESI+CMB+DESY5); rejections of Λ at 2.8–4.2σ with SNe, 3.1σ without.'),
 credit('https://arxiv.org/abs/astro-ph/0302506','Caldwell, Kamionkowski & Weinberg (2003)','Phys. Rev. Lett. 91, 071301. Table I events, stripping-time and rip-time formulas (w = −3/2, H₀ = 70). Countdown diagram drawn for this lecture from their table.'),
 credit('https://arxiv.org/abs/astro-ph/9701131','Adams & Laughlin · A Dying Universe (1997)','Rev. Mod. Phys. 69, 337. Era boundaries and event decades (η ruler): star formation η≈14, galaxy evaporation η≈19–20, adopted proton decay η≈37, black-hole evaporation τ = 10⁸³ yr (M/10⁶ M⊙)³. Ruler drawn for this lecture.'),
 credit('https://arxiv.org/abs/1403.0007','Madau & Dickinson (2014)','ARA&A 52, 415. Original Fig. 9, left (combined) panel, cropped with both the lookback-time and redshift axes intact. Peak-to-present ratio from Eq. 15.'),
 credit('https://arxiv.org/abs/2506.24011','Luu, Qiu & Tye (2025)','JCAP. Axion + negative Λ fit to DESI: turnaround ≈ +11 Gyr, lifespan ≈ 33 Gyr. The gold curve here is a disclosed toy — vacuum density decaying linearly (τ = 2.5 Gyr), matched to their turnaround; it reaches the crunch ≈ 4 Gyr later than their model.'),
 credit('https://arxiv.org/abs/2201.07704','Andrei, Ijjas & Steinhardt (2022)','PNAS 119, e2200539119. Quintessence descending below zero; acceleration could end within ~65 Myr in their steepest data-consistent case.'),
 ].join('')+'</div>');

beat('refs','Observations and further sources',()=>title('Observations and further sources')+'<div class="refs">'+[
 credit('https://arxiv.org/abs/1307.3536','Buttazzo et al. (2013)','JHEP 12, 089. Near-criticality of the Higgs vacuum; the potential drawn here is an explicitly schematic sketch, not their computed figure.'),
 credit('https://arxiv.org/abs/1707.08124','Andreassen, Frost & Schwartz (2018)','Phys. Rev. D 97, 056006. Standard Model vacuum lifetime 10¹³⁹ yr; 95% lower bound 10⁵⁸ yr.'),
 credit('https://science.nasa.gov/mission/roman-space-telescope/first-images/','NASA · Roman Space Telescope first images (7 Dec 2026)','Abell 3128 deep field, Fornax A, and the image–grism–spectrum release graphic. Credit NASA, Caltech/IPAC, STScI; image processing Hurt, Pagan, DePasquale, Fadda, Mehta, Rizzo. Field shown with a widescreen crop; two galaxy portraits used as model tracers. The published spectrum is reframed on its marked source before the full graphic appears. First-release mosaics also shown: Carina Nebula complex, Orion Nebula, Large Magellanic Cloud core, Galactic Center (≈2000 px renditions, resized only). Spacecraft renders: NASA GSFC Conceptual Image Lab; the one-pointing animation is this lecture’s schematic and is not to scale. Mission figures from the NASA Roman mission, observatory, WFI and launch pages. Launched 30 Aug 2026. Survey figures: HLWAS ≈ 2,000 deg² (≈ 2,415 in the 2026 design), grism BAO/RSD needs ≥ 1,500 deg²; HLTDS ≈ 10,000 SNe Ia (<a href="https://arxiv.org/abs/2110.01829" target="_blank" rel="noopener">Wang et al. 2022</a>, <a href="https://arxiv.org/abs/2506.04402" target="_blank" rel="noopener">HLTDS forecasts</a>).'),
 credit('https://images.nasa.gov/','NASA · countdown imagery','Milky Way artist’s concept (PIA10748, NASA/JPL-Caltech/R. Hurt), Solar System montage (PIA10969, NASA/JPL), Apollo 17 “Blue Marble” (AS17-148-22727). Galaxy-cluster icon: crop of the Roman Abell 3128 mosaic credited above. Atom icon: hydrogen |ψ|² (4,0,0) panel from Wikimedia Commons “Hydrogen Density Plots” (public domain). All icons are circular crops, resized; the two artist’s concepts are illustrations, not observations.'),
 credit('https://science.nasa.gov/asset/hubble/animation-zoom-into-m4-globular-cluster/','Hubble · Zoom into M4','NASA/STScI, 2002. Observed field sequence ending on circled white dwarfs; local film and endpoint still.'),
 credit('https://www.youtube.com/watch?v=L9YcZixOVXc','Stargaze · The Death of the Universe (Simulation)','Film interlude, streamed through YouTube’s embedded player under the standard YouTube licence — no frames copied or bundled. Sections cued at the video’s own chapters (2:50 billions of years, 4:22 trillions, 6:19 Black Hole Era, 7:44 the end). Music in the film: Scott Buckley. Requires a network connection; the era ruler is the offline equivalent.'),
 credit('https://irsa.ipac.caltech.edu/data/Planck/release_3/all-sky-maps/previews/COM_CMB_IQU-smica_2048_R3.00_full/index.html','Planck Collaboration · PR3 SMICA CMB map (2018)','A&A 641, A4; COM_CMB_IQU-smica_2048_R3.00_full.fits via NASA/IPAC IRSA. I_STOKES converted to µK; TMASK ≥ 0.99, excluded pixels gray. The coda’s all-sky Mollweide and every zoom still are rendered from this map on one fixed color scale, −245 to +245 µK. The returning Roman thumbnail is placed at Abell 3128’s catalogued position; its roll is not registered and its footprint size is approximate.'),
 credit('https://www.nicovideo.jp/watch/sm8628149','Bad Apple!! — silhouette film by Anira (2009)','Music: Alstroemeria Records’ “Bad Apple!! feat. nomico,” arranged from ZUN’s Touhou composition. The closing film re-performs it in measured sky: each of its 6,564 frames shows one footprint of the Planck SMICA map whose temperature pattern best matches the corresponding silhouette frame — no two footprints alike, color from the data alone. Panels: footprint close-up, Anira’s reference film, all-sky locator. Rendered for this course from the map credited above.'),
 credit('https://oyc.yale.edu/node/790','Bailyn · Yale ASTR 160, Lecture 21','Open Yale Courses (CC BY-NC-SA 3.0). Same-present-point fate diagram and the Big Rip as teaching sequence; adapted, no materials reproduced.'),
 '<p><a href="https://ocw.mit.edu/courses/8-286-the-early-universe-fall-2013/" target="_blank" rel="noopener">Guth · MIT 8.286 (OCW)</a> closed-universe recollapse, lectures 8–9. <a href="https://www.astronomy.ohio-state.edu/weinberg.21/A5682/notes5.pdf" target="_blank" rel="noopener">Weinberg · OSU A5682 notes 5</a> expansion-history comparison. <a href="https://www.gresham.ac.uk/watch-now/how-it-ends" target="_blank" rel="noopener">Lintott · Gresham College (2025)</a> framing of the evidence. Flat background: Ωm = 0.315, H₀ = 67.36 (Planck 2018), as elsewhere in the course. Fira Sans (SIL OFL) and KaTeX (MIT) bundled locally.</p>'
 ].join('')+'</div>');
