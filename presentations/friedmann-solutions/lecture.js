/* Editable running order. Each beat is one presenter advance. Times are cosmic proper times. */
const raw=String.raw, scenes=[];
const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const math=(s,small=false)=>'<div class="math'+(small?' small':'')+'" data-tex="'+html(s)+'"></div>';
const local=s=>'<p class="local">'+s+'</p>', say=s=>'<p class="claim">'+s+'</p>';
const two=(figure,copy,wide=false)=>'<div class="grid'+(wide?' wide':'')+'"><div class="column">'+figure+'</div><div class="column">'+copy+'</div></div>';
const earned=copy=>'<div class="earned">'+copy+'</div>';
const work=(name,copy)=>'<div class="work">'+local(name)+copy+'</div>';
const photo=(file,alt,cap)=>'<figure class="photo"><img src="media/'+file+'" alt="'+alt+'"><figcaption>'+cap+'</figcaption></figure>';
const live='<div id="instrument"></div>';
function beat(title,view,options={}){scenes.push({title,view,...options})}
const R=String.raw;
const input=()=>math(R`D_0=10\ {\rm Mpc}`)+math(R`\dot D_0=700\ {\rm km\,s^{-1}}`);
beat('Two galaxies, one instant',()=>two(gauge(1,0),local('Two candidate universes · present instant')+input()+say('When were A and B half this far apart?')));
beat('Today supplies one tangent',()=>two(graph([],{tangent:true}),local('The same pair, plotted through time')+math(R`a\equiv D/D_0,\quad a(t_0)=1`)+math(R`H_0=\dot D_0/D_0=70\ \tfrac{\rm km/s}{\rm Mpc}`,true)+math(R`\tau\equiv H_0(t-t_0)`)+say('One Hubble time is 13.97 Gyr.')));
const box=(a,copy)=>two(live,copy);
const cubestate=(a,partition=false)=>({instrument:{id:"cell",a,partition,duration:2100}});
beat('Follow the photon gas inside A–B',()=>box(1,local('Photon gas in an adiabatic comoving cell')+math(R`E_{\rm gas}=\varepsilon V`)+math(R`V=L^3,\qquad p=\varepsilon/3`)),
cubestate(1));
beat('Double the edge from 10 to 20 Mpc',()=>box(2,local('The same photon gas')+math(R`V=L^3`)),
{instrument:{id:'cell',a:2,from:1,duration:2100}});
beat('Sweep one face through the next megaparsec',()=>box(2,local('20 Mpc outline · eight original volumes')+math(R`L=20\ {\rm Mpc},\quad\Delta L=1\ {\rm Mpc}`,true)+math(R`F_{\rm out}=pL^2`)+earned(math(R`\Delta W_{\rm face}\simeq p\,\underbrace{\color{#e9b679}{L^2\Delta L}}_{\text{gold slab}}`,true))),
{instrument:{id:'cell',a:2.1,from:2,partition:true,sweep:'one',duration:1950}});
beat('Sum the face work in the differential limit',()=>box(2,local('Three swept faces · 1 Mpc step shown')+math(R`\frac{\Delta V}{\Delta L}\xrightarrow{\Delta L\to0}\frac{{\rm d}V}{{\rm d}L}=3L^2`)+math(R`{\rm d}E_{\rm gas}=-p\,{\rm d}V<0`)+math(R`V\,{\rm d}\varepsilon+\varepsilon\,{\rm d}V=-p\,{\rm d}V`,true)),
{instrument:{id:'cell',a:2.1,from:2.1,partition:true,sweep:'three',duration:1950}});
beat('Integrate from today',()=>box(2,local('Separately conserved fluid · constant w = p/ε')+math(R`\int_{\varepsilon_0}^{\varepsilon}\frac{{\rm d}u}{u}=-3(1+w)\!\int_1^a\frac{{\rm d}x}{x}`,true)+math(R`\frac{\varepsilon}{\varepsilon_0}=a^{-n}`)+math(R`n=3(1+w)`)),
cubestate(2,true));
const laws=()=>'<div class="ledger"><span>Radiation</span><strong>1/16</strong><span>Cold matter</span><strong>1/8</strong><span>Vacuum</span><strong>1</strong></div>';
beat('Inspect a doubled edge',()=>box(2,local('Density remaining after a doubling')+laws()+say('Each photon has twice its earlier wavelength.')),
cubestate(2,true));
const law=()=>math(R`H^2=\frac{8\pi G}{3c^2}\,\varepsilon`);
beat('Turn a density into a speed',()=>work('Flat space · one component · expanding branch',law()+math(R`H=\frac{\dot a}{a}=H_0a^{-n/2}`)+math(R`\dot a=H_0a^{1-n/2}`)));
beat('Separate the variables',()=>work('Keep the lower limits at the measured instant',math(R`\dot a=H_0a^{1-n/2}`)+math(R`\int_1^a x^{n/2-1}\,{\rm d}x=\int_{t_0}^{t}H_0\,{\rm d}t'`)+say('For the earlier crossing, both integrals are negative.')));
beat('Invert the clock',()=>work('Power-law integral · n > 0',math(R`\frac{2}{n}(a^{n/2}-1)=\tau`)+math(R`a(t)=\left[1+\frac{n}{2}\tau\right]^{2/n}`)+math(R`t_{\rm B}=t_0-\frac{2}{nH_0}`)));
function experiment(id,title,formula,prompt) {
 const schema=local('Flat '+id+' universe')+formula;
 beat(title+' · prediction',()=>two(live,schema+say(prompt)),{instrument:{id,a:1}});
 beat(title+' · clock reading',()=>two(live,schema+earned(math(R`D=5\ {\rm Mpc},\quad a=\tfrac12`))), {instrument:{id,a:.5,from:1}});
}
experiment('radiation','Rewind the radiation clock',math(R`w=\tfrac13,\quad n=4`)+math(R`a=\sqrt{1+2\tau}`),'At 5 Mpc, what will the clock read?');
beat('Use the radiation clock for nuclei',()=>two(graph(['radiation']),local('Radiation-dominated era')+math(R`H=\frac{1}{2(t-t_{\rm B})}`)+math(R`T\propto a^{-1}\ \Rightarrow\ t-t_{\rm B}\propto T^{-2}`,true)+say('Halving the temperature quadruples the age while the relativistic species stay the same.')));
const absorberHold={instrument:{id:'absorber',a:0}};
const absorberMark={instrument:{id:'absorber',a:1,from:0,duration:850}};
const absorberFull={instrument:{id:'absorber',a:1}};
beat('Read one absorber spectrum',()=>two(live,local(absorberSourceLabel)+say('Find the shallow dip to the blue of the hydrogen trough.')),
absorberHold);
beat('Identify deuterium in one sightline',()=>two(live,local(absorberSourceLabel)+earned(say('The isotope shift places deuterium about 82 km/s blueward of the corresponding hydrogen component.')+local('Multiple-line fit · 2.39 D per 100,000 H'))),
absorberMark);
beat('Combine seven low-metallicity absorbers',()=>two(live,local('Primordial estimate · seven sightlines')+math(R`10^5({\rm D/H})_{\rm p}=2.527\pm0.030`,true)+say('This cloud contributes one of the seven measurements.')),
absorberFull);
experiment('matter','Rewind the matter clock',math(R`w=0,\quad n=3`)+math(R`a=(1+\tfrac32\tau)^{2/3}`),'Radiation took 5.24 Gyr to grow from 5 to 10 Mpc. Will matter take more time or less?');
beat('Test the proposed solution by substitution',()=>work('Flat matter · differentiate, then substitute',math(R`a=(1+\tfrac32\tau)^{2/3}`)+math(R`\dot a=H_0(1+\tfrac32\tau)^{-1/3}=H_0a^{-1/2}`,true)+math(R`(\dot a/a)^2=H_0^2a^{-3}`)));
const stars=()=>photo('m4-zoom-marked.jpg','Hubble field in M4 with faint white dwarfs circled','Hubble · white dwarfs in Messier 4');
const starChart=()=>photo('m4-sequence.jpg','Published Hubble chart showing faint white dwarfs below the main sequence','M4 · Hubble color and brightness measurements');
beat('Meet a second clock',()=>'<div class="picture-alone">'+stars()+'</div>');
beat('Locate the cooling sequence',()=>two(starChart(),local('Independent stellar clock')+say('Find the faint end of the white-dwarf sequence.')));
beat('Can the flat matter model contain M4?',()=>two(starChart(),local('Hansen et al. · 2002 cooling-model fit')+math(R`t_{\rm M4}=12.7\pm0.7\ {\rm Gyr}`)+local('Flat matter only · H₀ = 70 km/s/Mpc')+math(R`t_0-t_{\rm B}=\frac{2}{3H_0}=9.31\ {\rm Gyr}`,true)));
beat('M4 sends a birthday invitation',()=>'<div class="invitation"><div class="invite-line"><span class="birthday-candle" aria-hidden="true"></span></div><p class="invite-title">M4 turns one billion!</p><div class="invite-venue"><span>Venue</span><p>The universe.<br>Opening in 2.4 billion years.</p></div></div>');
beat('Which expansion model missed the birthday?',()=>two(starChart(),local('Flat matter only · using the central M4 age')+math(R`\frac{2}{3H_0}>12.7\ {\rm Gyr}`)+math(R`H_0\lesssim51\ {\rm km\,s^{-1}\,Mpc^{-1}}`,true)+say('At the assumed 70 km/s/Mpc, the universe would be younger than its cluster.')));
beat('The integral that escaped the power rule',()=>work('Flat positive vacuum energy · w = −1 · n = 0',math(R`\frac{\dot a}{a}=H_0`)+math(R`\int_1^a\frac{{\rm d}x}{x}=\tau`)+say('How long did the last doubling take?')));
experiment('vacuum','Rewind the vacuum clock',math(R`\ln a=\tau,\qquad a=e^\tau`),'How many identical doublings fit before today?');
beat('The same doubling can repeat',()=>two(graph(['matter','vacuum'],{tangent:true}),local('Positive vacuum energy')+math(R`\Delta t_{\rm double}=\frac{\ln 2}{H_0}`)+say('The pair keeps doubling every 9.68 Gyr in the pure vacuum model.')));
const geom=()=>math(R`H^2=\frac{8\pi G}{3c^2}\varepsilon-\frac{kc^2}{R_0^2a^2}`,true);
beat('Remove the contents and keep the geometry',()=>two(live,local('Empty space · negatively curved spatial slices')+geom()+math(R`\varepsilon=0,\quad k=-1,\quad \dot a=H_0`)+say('Which mark lies halfway back to zero separation?')),
{instrument:{id:'empty',a:1}});
beat('Run the empty clock',()=>two(live,local('Empty open universe · Milne coordinates')+math(R`a=1+\tau,\qquad H=\frac{H_0}{a}`)+say('Equal time intervals add equal lengths.')),
{instrument:{id:'empty',a:.5,from:1}});
beat('A baseline for late distances',()=>two(graph(['empty','matter','vacuum']),local('Three histories through the same instant')+math(R`\ddot a=0\quad\text{(empty open)}`)+say('The straight line supplies a coasting reference for distance measurements.')));
const dustRate=()=>math(R`\left(\frac{\dot a}{H_0}\right)^2=\frac{\Omega_m}{a}+1-\Omega_m`);
beat('Add dust to a curved universe',()=>work('Dust alone · no radiation or vacuum energy',math(R`\Omega_m\equiv\frac{\varepsilon_{m0}}{3c^2H_0^2/(8\pi G)}`,true)+dustRate()+say('At what positive separation could the right side vanish?')));
beat('Two signs, two predictions',()=>work('Look for a zero of the squared speed',dustRate()+math(R`\Omega_m>1:\quad a_{\max}=\frac{\Omega_m}{\Omega_m-1}`)+math(R`0<\Omega_m<1:\quad \dot a\to H_0\sqrt{1-\Omega_m}`,true)));
beat('Put the square root under an integral',()=>work('Closed example · Ωₘ = 2 · rising branch',math(R`\dot a=H_0\sqrt{(2-a)/a}`)+math(R`H_0(t-t_{\rm B})=\int_0^a\sqrt{\frac{x}{2-x}}\,{\rm d}x`)+say('The upper endpoint is 2. Which substitution reaches it smoothly?')));
const closedAxes={xmin:-.75,xmax:6,ymax:2.1,ticks:[0,1,2,3,4,5,6],showToday:true};
const closed=(eta,from)=>({instrument:{id:'closed',a:eta,from,axes:closedAxes,duration:2600}});
beat('Put the angle on today’s 10 Mpc mark',()=>two(live,
  math(R`a=1-\cos\eta`)+math(R`\int_0^\eta(1-\cos u)\,{\rm d}u=\eta-\sin\eta`,true)+
  math(R`a(t_0)=1,\qquad \eta_0=\pi/2`)+math(R`H_0(t_0-t_{\rm B})=\pi/2-1`,true)),
closed(Math.PI/2));
beat('Follow B from today’s mark',()=>two(live,local('Closed dust · Ωₘ = 2')+math(R`a=1-\cos\eta`)+
  math(R`\tau=(\eta-\sin\eta)-(\pi/2-1)`,true)),
closed(Math.PI/2));
beat('The pair at turnaround',()=>two(live,local('Closed dust · Ωₘ = 2')+math(R`\eta=\pi,\quad a_{\max}=2`)+math(R`\dot a=0,\quad \ddot a=-\frac{H_0^2\Omega_m}{2a^2}<0`,true)),
closed(Math.PI,Math.PI/2));
beat('Cross the 10 Mpc mark again',()=>two(live,local('Closed dust · Ωₘ = 2')+math(R`\eta=3\pi/2,\quad a=1`)+
  math(R`\dot D=-700\ {\rm km\,s^{-1}}`)),
closed(3*Math.PI/2,Math.PI));
beat('The finite end of the dust clock',()=>two(live,local('Closed dust · limiting endpoint')+math(R`\eta\to2\pi,\quad a\to0`)+math(R`t_{\rm C}-t_{\rm B}=\frac{2\pi}{H_0}`)),
closed(2*Math.PI,3*Math.PI/2));
beat('Change the sign of spatial curvature',()=>work('Open dust · Ωₘ = ½ · expanding branch',math(R`\frac{\dot a}{H_0}=\sqrt{\frac{1+a}{2a}}`)+math(R`H_0(t-t_{\rm B})=\sqrt2\int_0^a\sqrt{\frac{x}{1+x}}\,{\rm d}x`,true)+say('Can this pair ever come to rest?')));
const openF=()=>math(R`a=\tfrac12(\cosh\eta-1)`)+math(R`H_0(t-t_{\rm B})=\frac{\sinh\eta-\eta}{\sqrt2}`,true);
const openAxes={xmin:-1,xmax:1.5,ymax:2.1,ticks:[-1,-.5,0,.5,1,1.5]};
const openBeat=(eta,from)=>({instrument:{id:'open',a:eta,from,axes:openAxes}});
beat('Normalize the open solution',()=>two(live,local('Open dust · Ωₘ = ½')+openF()+math(R`\cosh\eta_0=3`)),
openBeat(Math.acosh(3)));
beat('An open pair approaches coasting',()=>two(live,local('Open dust · Ωₘ = ½')+math(R`\dot a\longrightarrow H_0/\sqrt2`)+say('The pair keeps separating. Its recession speed approaches a positive constant.')),
openBeat(Math.acosh(5),Math.acosh(3)));
const mixTerms=()=>math(R`E^2(a)=\frac{\Omega_r}{a^4}+\frac{\Omega_m}{a^3}+\Omega_\Lambda`,true);
const mixFractions=()=>math(R`(\Omega_r,\Omega_m,\Omega_\Lambda)`,true)+math(R`=(0.00009,\ 0.30,\ 0.69991)`,true);
beat('Give one universe all three ingredients',()=>two(budget(false),local('Illustrative flat mixture · E = H/H₀')+mixTerms()+mixFractions()+say('Which earlier clock should work in each band?')));
beat('Use the limits of the same equation',()=>two(budget(true),local('The dashed marks locate equal contributions')+math(R`a_{\rm r=m}=\Omega_r/\Omega_m=0.00030`,true)+math(R`a_{\rm m=\Lambda}=(\Omega_m/\Omega_\Lambda)^{1/3}\simeq0.754`,true)+say('Dominance changes continuously.')));
beat('Build a mixed-universe clock',()=>work('Flat mixture · integrate speeds along the full path',math(R`H_0(t_0-t_{\rm B})=\int_0^1\frac{{\rm d}a}{aE(a)}`)+math(R`=\int_0^1\frac{a\,{\rm d}a}{\sqrt{\Omega_r+\Omega_m a+\Omega_\Lambda a^4}}`)+say('To date the 5 Mpc crossing, which lower limit changes?')));
beat('Read the mixed clock',()=>two(live,local('Flat mixture · same present ruler and rate')+math(R`t_0-t_{\rm B}=`+ (mixedNow*hubbleGyr).toFixed(2)+R`\ {\rm Gyr}`)+earned(say('Expansion from 5 to 10 Mpc took 7.71 Gyr.'))),
{instrument:{id:'mixed',a:.5,from:1}});
function nova(panel) {
 const offset=[9,432,855][panel];
 const desc=['Pre-discovery field','Discovered point source','Hubble follow-up of SN 1997ap'][panel];
 const caption=['CTIO 4 m · February 1997','CTIO 4 m · March 1997','Hubble / WFPC2 · April–May 1997'][panel];
 return '<figure class="nova"><div class="nova-crop"><img src="media/sn1997ap.jpg" style="left:'+(-100*offset/383)+'%" alt="'+desc+'"></div><figcaption>'+caption+'</figcaption></figure>';
}
beat('Locate a distant source',()=>two(nova(0),local('Supernova Cosmology Project')+say('Look between the arrows.')));
beat('A point appears',()=>two(nova(1),local('Supernova Cosmology Project')+say('SN 1997ap')));
const snD=id=>distanceGpc(.83,id==='mixed').toFixed(2);
beat('Convert the measured redshift to a distance test',()=>two(nova(2),local('SN 1997ap · measured redshift 0.83')+math(R`d_L=(1+z)\frac{c}{H_0}\int_0^z\frac{{\rm d}z'}{E(z')}`,true)+say('At this redshift, which flat model predicts a fainter supernova?')));
beat('Compare predicted distances at the actual redshift',()=>two(nova(2),local('SN 1997ap · z = 0.83 · model predictions')+'<div class="ledger"><span>Flat matter</span><strong>'+snD('matter')+' Gpc</strong><span>Flat mixture</span><strong>'+snD('mixed')+' Gpc</strong></div>'+math(R`F=\frac{L}{4\pi d_L^2}`)+say('The mixture predicts a fainter source of the same luminosity.')));
beat('Return to the common tangent',()=>two(graph(['radiation','matter','empty','vacuum','mixed'],{tangent:true}),local('A and B · 10 Mpc today · 700 km/s today')+say('Which of these tracks could contain Messier 4?')+math(R`\Delta t=\int_{a_1}^{a_2}\frac{{\rm d}a}{aH(a)}`)));
const link=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>';
beat('Sources, observations and credits',()=>'<section class="credits"><h1>Sources and credits</h1><p>'+link('https://www.astronomy.ohio-state.edu/weinberg.21/A5682/notes5.pdf','D. Weinberg · Cosmic Expansion History')+' · Single-component limits and curved dust. '+link('https://www.hep.shef.ac.uk/cartwright/phy306/pdf/models2.pdf','S. Cartwright · Single component models')+' · Common present normalization. '+link('https://adlibitum.oats.inaf.it/pierluigi.monaco/Lectures/Cosmology1/Problem12.pdf','P. Monaco · Problem 12')+' · Stellar age test.</p><p>'+link('https://pdg.lbl.gov/2020/reviews/rpp2020-rev-bbang-nucleosynthesis.pdf','Particle Data Group · Big Bang Nucleosynthesis')+' · Early thermal clock. '+link('https://arxiv.org/abs/1710.11129','Cooke, Pettini &amp; Steidel (2018)')+' · Seven-absorber primordial D/H estimate. '+absorberCredit+'</p><p>'+link('https://science.nasa.gov/asset/hubble/animation-zoom-into-m4-globular-cluster/','NASA and B. Preston (STScI / Max-Q Digital)')+' · M4 zoom, marked final still. '+link('https://esahubble.org/images/opo0210f/','NASA/ESA and A. Feild')+' · Published M4 stellar color–brightness chart, full frame. '+link('https://arxiv.org/abs/astro-ph/0205087','Hansen et al. (2002)')+' · White-dwarf cooling age and two-sigma statistical interval.</p><p>'+link('https://esahubble.org/images/opo9802h/','S. Perlmutter (LBNL) and NASA/ESA')+' · Three cropped panels of the published SN 1997ap composite. CTIO 4 m and HST/WFPC2. '+link('https://arxiv.org/abs/astro-ph/9712212','Perlmutter et al. (1998)')+' · Keck redshift and photometry. ESA/Hubble graphics under '+link('https://esahubble.org/copyright/','CC BY 4.0')+'.</p><p>Galaxy markers, clocks and histories are calculated illustrations. H₀ and mixture fractions are teaching inputs. Local KaTeX · MIT license. Fira Sans · SIL Open Font License.</p></section>');
