'use strict';
const tx=String.raw;
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const eq=(s,small=false)=>'<div class="formula'+(small?' small':'')+'" data-tex="'+esc(s)+'"></div>';
const title=s=>'<h2>'+s+'</h2>', sub=s=>'<p class="sub">'+s+'</p>', take=s=>'<p class="take">'+s+'</p>';
const side=(obj,words)=>'<div class="two">'+obj+'<div class="copy">'+words+'</div></div>';
const motion=(name)=>'<div id="motion" data-motion="'+name+'"></div>';
const reference=t=>'<p class="basis">'+t+'</p>';
const res=(html,visible=true)=>'<div class="reserve'+(visible?'':' hold')+'" '+(visible?'':'aria-hidden="true"')+'>'+html+'</div>';
function budgetScene(doublings){
 const sum=eq(tx`\frac{1}{2}+\frac{1}{4}+\frac{1}{8}+\cdots=1`);
 const distances=eq(tx`(D_A,D_B,D_C)_{\rm launch}=\bigl(\tfrac12,1,\tfrac54\bigr)\,\ell`,true);
 return budget(doublings)+res(sum+distances,doublings===4);
}
const redResult=()=>eq(tx`z\simeq0.83\qquad\Longrightarrow\qquad a_r/a_e\simeq1.83`,true);
const futureLegend=()=>'<div class="future-legend"><span>de Sitter</span><span>Matter only</span></div>';

const credit=(url,t,s)=>'<p><a href="'+url+'" target="_blank" rel="noopener">'+t+'</a>'+s+'</p>';
const scenes=[];
function beat(group,title,body){scenes.push({group,title,body});}
function slideHref(group){return '#'+(scenes.findIndex(scene=>scene.group===group)+1);}
function sourceIdentifier(){return reference('<a href="'+slideHref('refs')+'" aria-label="SN 1997ap image credit and sources">SN 1997ap</a>');}
addHistoricalOpening();
beat('signal','Which ants reach the queen?',()=>`
  <figure class="opening-ruler"><div class="ant-keys"><span>Queen Mira stays at 2</span><span>Workers at 4, 7, 12</span></div><svg viewBox="214 0 506 91" role="img" aria-label="Starting positions on the ruler: Queen Mira at mark 2 and workers at marks 4, 7 and 12"><image href="openstax-stretching-ruler.jpg" width="898" height="277"/></svg></figure>
  <div class="opening-problem">
    <p>Three ants walk toward their queen at 3 cm/min relative to the ruler beneath their feet. The ruler stretches evenly. After <i>t</i> minutes, each original 1 cm interval measures 2<sup><i>t</i></sup> cm.</p>
    <h1 class="opening-question">Which ants reach Mira in finite time?</h1>
  </div>`);
function rulerScene(mode,caption){
 const walking=mode==='ants'||mode==='ants-ready';
 const control='<label class="control">Elapsed minutes <input id="demo" type="range" min="0" max="1" step=".001" value="0" aria-label="Elapsed walking time in minutes"><output id="walk-time" for="demo" aria-live="off">0.00 min</output></label>';
 return '<div class="ruler-sequence">'+motion(mode)+'<div class="ruler-caption">'+caption+'</div>'+
  (walking?control:'')+'</div>';
}
beat('rubber','The workers at launch',()=>rulerScene('ants-ready',sub('Calculated paths · 3 cm/min along the rubber')));
beat('rubber','One minute of walking',()=>rulerScene('ants',sub('<span id="walk-reading"></span>')));
beat('rubber','Queen Mira receives the light',()=>rulerScene('light-launch',sub('A, B and C flash toward Mira at local speed <i>c</i>.')+eq(tx`D(t)=a(t)\chi,\qquad a(t)=e^{Ht}`)));
beat('ruler','Where H comes from',()=>eq(tx`H=\frac{\dot a}{a}=c\sqrt{\frac{\Lambda}{3}}`)+eq(tx`\ell=\frac{c}{H}=\sqrt{\frac{3}{\Lambda}}`));
beat('budget','The light budget',()=>budgetScene(1));
beat('budget','Two doublings',()=>budgetScene(2));
beat('budget','Three doublings',()=>budgetScene(3));
beat('budget','An infinite sum',()=>budgetScene(4));
beat('metric','A local step',()=>eq(tx`ds^2=-c^2dt^2+a^2(t)\,d\chi^2`)+eq(tx`ds^2=0\quad\Longrightarrow\quad |d\chi|=\frac{c\,dt}{a(t)}`));
beat('metric','Integrate the steps',()=>'<div class="derivation">'+[
 eq(tx`\Delta\chi(T)=\int_0^T c\,e^{-Ht}\,dt`),
 eq(tx`\phantom{\Delta\chi(T)}=\left[-\frac{c}{H}e^{-Ht}\right]_0^T`),
 eq(tx`\phantom{\Delta\chi(T)}=\frac{c}{H}\left(1-e^{-HT}\right)`),
 eq(tx`\ell=\frac{c}{H}\qquad\text{de Sitter horizon length}`,true),
 eq(tx`\Delta\chi(T)=\ell\left(1-e^{-HT}\right)`)
].join('')+'</div>');
beat('metric','A future event horizon',()=>eq(tx`D_{\rm eh}(t_e)=a(t_e)\int_{t_e}^{\infty}\frac{c\,dt}{a(t)}=\ell`,true)+take('Finite arrival requires D at emission &lt; ℓ.'));
function rayScene(detail,playing=false){
 return '<div class="ray-scene">'+(playing?motion('rays'):rayplot()+'<div class="ray-detail">'+detail+'</div>')+'</div>';
}
beat('inbound','Distance remaining to Mira',()=>rayScene(eq(tx`\dot D=\dot a\,\chi+a\dot\chi`)));
beat('inbound','The two contributions',()=>rayScene(eq(tx`\dot D=\underbrace{HD}_{\text{expansion}}\;\underbrace{-\,c}_{\text{inward light}}`)));
beat('inbound','Three fates',()=>rayScene('',true));
beat('echo','The mirror echo',()=>echoDiagram(false)+res(take('Mira never receives the echo.'),false));
beat('echo','The return path',()=>echoDiagram(true)+'<div class="reserve after-mark">'+take('Mira never receives the echo.')+'</div>');
beat('observers','Whose horizon?',()=>causal(0));
beat('observers','Move the receiver',()=>causal(1));
beat('data','A signal that really arrived',()=>sourceIdentifier()+photo());
beat('data','Keck measures light by wavelength',()=>keckScene(false));
beat('data','What the supernova gives us',()=>keckScene(true));
addOneComponentScenes();
beat('future','Same launch, different futures',()=>futureLegend()+future()+eq(tx`a_{\rm vac}=e^u,\qquad a_{\rm dust}=(1+3u/2)^{2/3}`,true));
beat('future','Change the fate of C',()=>futureLegend()+motion('future')+eq(tx`a_{\rm vac}=e^u,\qquad a_{\rm dust}=(1+3u/2)^{2/3}`,true));
addHorizonTransfer();
beat('end','The last signal',()=>launch()+take('Only A’s flash reaches Mira in de Sitter space. In the matter-only universe, all three flashes arrive.')+
 '<nav class="further" aria-label="Optional further reading"><a href="'+slideHref('model-return')+'">Closing model comparison</a><a href="'+slideHref('arrival')+'">A’s redshift</a><a href="'+slideHref('geometry')+'">Global geometry</a><a href="'+slideHref('thermal')+'">Horizon temperature</a><a href="'+slideHref('refs')+'">Sources</a></nav>');
beat('arrival','A timestamp in the message',()=>reference('A · the freely drifting emitter')+eq(tx`\frac{1}{2}=1-e^{-H\Delta t}\quad\Longrightarrow\quad H\Delta t=\ln 2`)+eq(tx`\frac{\nu_{\rm received}}{\nu_{\rm emitted}}=\frac{a_e}{a_r}=\frac12`));
function clockComparison(showDrift){
 const held=eq(tx`\color{#8ed8c3}{\text{held}}\quad \sqrt{3}/2\simeq 0.866`,true);
 const drifting=eq(tx`\text{comoving}\quad 1/2`,true);
 return side(clocks(showDrift),
  eq(tx`d\tau_{\rm held}=\sqrt{1-r^2/\ell^2}\,dT`,true)+
  sub('Frequency at Mira / emitted frequency')+held+res(drifting,showDrift));
}
beat('static','A clock held in place',()=>clockComparison(false));
beat('static','One event, two emitters',()=>clockComparison(true));
beat('geometry','Beyond one chart',()=>paperGeometry()+eq(tx`-X_0^2+\sum_{i=1}^{4}X_i^2=\ell^2`,true)+eq(tx`R_{\rm global}(\tau)=\ell\cosh(c\tau/\ell)`,true));
beat('geometry','The expanding chart',()=>paperGeometry(true)+eq(tx`X_0+X_4=\ell\,e^{Ht}>0`,true));
beat('thermal','A detector at the center',()=>reference('Central detector · de Sitter invariant vacuum')+response()+'<div class="formula-pair">'+eq(tx`T_{\rm dS}=\frac{\hbar H}{2\pi k_{\rm B}}`,true)+eq(tx`\frac{\Gamma_\uparrow}{\Gamma_\downarrow}=e^{-E/(k_{\rm B}T_{\rm dS})}`,true)+'</div>');
addHistoricalReturn();
beat('component-summary','Equations of state at a glance',componentSummary);
beat('history-sources','Historical papers and the modern comparison',()=>title('Historical sources')+'<div class="refs">'+[
credit('https://commons.wikimedia.org/wiki/File:Einstein_1921_by_F_Schmutzer_-_restoration.jpg','Albert Einstein in Vienna, 1921','Ferdinand Schmutzer. Restored photograph, public domain.'),
credit('https://commons.wikimedia.org/wiki/File:1919_eclipse_positive.jpg','Sobral eclipse, 29 May 1919','Dyson, Eddington & Davidson (1920), plate 1. Four-inch telescope. Public domain.'),
credit('https://articles.adsabs.harvard.edu/pdf/1915SPAW.......844E','Einstein · The Field Equations of Gravitation (1915)','Field equations relating curvature to stress-energy.'),
credit('https://ui.adsabs.harvard.edu/abs/1917SPAW.......142E/abstract','Einstein · Cosmological Considerations (1917)','Static matter model, pp. 142–152. <a href="https://doi.org/10.1038/scientificamerican0956-136" target="_blank" rel="noopener">Gamow · The Evolutionary Universe (1956), recollection of Einstein.</a>'),
credit('https://doi.org/10.1093/mnras/78.1.3','De Sitter · On Einstein’s Theory of Gravitation (1917)','Third paper. Vacuum solution with a cosmological term.'),
credit('https://doi.org/10.1073/pnas.18.3.213','Einstein & de Sitter (1932)','The relation between expansion and mean density in a flat matter universe.'),
credit('https://www.nature.com/articles/130009a0','Milne · World Structure and the Expansion of the Universe (1932)','Kinematic interpretation of expanding tracers.'),
credit('https://www.nature.com/articles/162774b0','Alpher & Herman · Evolution of the Universe (1948)','Thermal history and relic radiation.'),
credit('https://doi.org/10.1051/0004-6361/201833910','Planck Collaboration · 2018 results VI (2020)','Flat base ΛCDM, Table 2. Rounded present fractions. Separation and vacuum-curvature diagrams calculated for this lecture.')
].join('')+'</div>');
beat('refs','Sources and media',()=>title('Sources and media')+'<div class="refs">'+[
credit('https://phys.libretexts.org/Workbench/De_Anza_-_ASTR10/16%3A_Galaxies/16.05%3A_The_Expanding_Universe','Fraknoi, Morrison & Wolff · OpenStax Astronomy 2e','Fig. 26.16, “Stretching a Ruler.” Cropped to the initial ruler. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'),
credit('https://www.damtp.cam.ac.uk/user/tong/cosmo/cosmohtml/S1.html','David Tong · Cosmology, §1','§§1.2–1.4. Fluid conservation, Friedmann solutions, curvature and the transition between dominant components.'),
credit('https://doi.org/10.1007/JHEP09%282016%29154','Asplund, Callebaut & Zukowski · JHEP (2016)','Figs. 3(a,b) and 4(a,b). Cropped, aligned, waist labeled. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'),
credit('https://arxiv.org/abs/hep-th/0110007','Spradlin, Strominger & Volovich · Les Houches lectures','Charts, embedding and quantum state.'),
credit('https://arxiv.org/abs/astro-ph/0310808','Davis & Lineweaver · Expanding Confusion','Hubble sphere and cosmological horizons.'),
credit('https://doi.org/10.1103/PhysRevD.15.2738','Gibbons & Hawking · Physical Review D 15 (1977)','Horizon temperature.'),
credit('https://arxiv.org/abs/astro-ph/9712212','Perlmutter et al. · Nature 391 (1998)','Fig. 1, p. 13 of the preprint. SN 1989B (Wells et al.), day −5 reference sampled at the authors’ shift. <a href="https://supernova.lbl.gov/collab/data/spec/homesp/sn9784/files.html" target="_blank" rel="noopener">SCP Keck data, object 9784</a>. Final extraction and reference replotted over 620–800 nm in 2.5 nm bins, independently scaled. Atmospheric bands omitted.'),
credit('https://esahubble.org/images/opo9802h/','S. Perlmutter (Lawrence Berkeley National Laboratory) and NASA/ESA','SN 1997ap, opo9802h. CTIO 4-m and HST/WFPC2. Three crops of the released false-color composite. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'),
'<p><a href="https://wwwmpa.mpa-garching.mpg.de/galform/virgo/millennium/" target="_blank" rel="noopener">Springel et al. (2005) · Virgo Consortium</a>Millennium dark matter slices, z=1.4 and 0, seqB_037a and seqB_063a. Full panels, 15 h⁻¹ Mpc thick. Radiation and vacuum volumes calculated for this lecture. Fira Sans (SIL OFL) and KaTeX (MIT) bundled locally.</p>'
].join('')+'</div>');
