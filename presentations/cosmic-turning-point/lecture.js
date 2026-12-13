'use strict';
const scenes=[];
const beat=(group,title,body,phase)=>scenes.push({group,title,body,phase});
const para=s=>'<p class="lead">'+s+'</p>';
const sub=s=>'<p class="eyeline">'+s+'</p>';
const verdict=s=>'<p class="answer">'+s+'</p>';
const M=String.raw;
beat('history','What caused the universe to start expanding faster?',
historySlide);
beat('history','The pair reaches minimum speed',
historySlide);
beat('history','The same pair reaches today',
historySlide);
function supernovaField(measured){
 return photo()+sub('SN 1997ap')+'<div class="sn-measurement'+(measured?' measured':'')+'">'+
 para('The spectrum gives a redshift of 0.83. The calibrated brightness gives a luminosity distance.')+'</div>';
}
beat('sky','Locate the supernova',
()=>supernovaField(false));
beat('sky','What the explosion tells us',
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
regimeComparison);
beat('pressure','Gravity responds to pressure',
()=>math(M`\frac{\ddot a}{a}=-\frac{4\pi G}{3}\left(\rho+\frac{3p}{c^2}\right)`,'hero')+para('In general relativity, both energy density and pressure affect how the distance changes.')+sub('ρ = energy density divided by c² · p = pressure · three spatial directions contribute'));
beat('pressure','Radiation and matter slow expansion',
()=>'<div class="ledger"><div><span>Radiation</span>'+math(M`p=\rho c^2/3` )+'</div><div><span>Cold matter</span>'+math(M`p\simeq 0` )+'</div></div>'+math(M`\rho+3p/c^2\;=\;2\rho_r+\rho_m\;>0`)+verdict('The minus sign in the gravity equation turns this positive sum into deceleration.'));
beat('dilute','What changes when distances double?',
()=>volumeComparison()+math(M`\rho_m\propto a^{-3}\qquad \rho_r\propto a^{-4}`)+para('Doubling all three dimensions gives eight times the volume. Radiation also loses energy as its wavelength stretches.'));
beat('vacuum','Why constant energy density implies negative pressure',
()=>math(M`E_\Lambda=\rho_\Lambda c^2 V`,'hero')+math(M`dE_\Lambda=-p_\Lambda\,dV`,'hero')+para('If the vacuum energy density stays constant, doubling the volume doubles its energy. The conservation equation then requires negative pressure.'));
beat('vacuum','Pressure changes the sign',
()=>math(M`p_\Lambda=-\rho_\Lambda c^2`,'hero')+math(M`\rho_\Lambda+3p_\Lambda/c^2=-2\rho_\Lambda`)+verdict('A positive cosmological constant contributes acceleration at every epoch.'));
beat('budget','Combine the contributions',
()=>math(M`\frac{\ddot a}{a}=\frac{4\pi G}{3}\big(2\rho_\Lambda-\rho_m-2\rho_r\big)`)+para('Radiation thins fastest. Matter thins more slowly. The cosmological-constant term keeps the same strength.')+sub('For the late universe we can neglect the small radiation term.'));
beat('balance','At half today’s scale',
balanceSlide,'early');
beat('balance','At the balance point',
balanceSlide,'predict');
beat('balance','Reveal the acceleration at the crossing',
balanceSlide,'answer');
beat('balance','Run the expansion',
balanceSlide,'sweep');
beat('date','Solve for the crossing',
()=>math(M`\rho_m=2\rho_\Lambda`,'hero')+math(M`a_{\rm turn}=\left(\frac{\Omega_{m0}}{2\Omega_{\Lambda0}}\right)^{1/3}\!\simeq 0.613`)+sub('Present-day density fractions · matter 0.315 · cosmological constant 0.685'));
beat('date','Put a date on it',
()=>'<div class="dates"><div><b>0.63</b><p>redshift of the turn</p></div><div><b>7.7 Gyr</b><p>cosmic age then</p></div><div><b>13.8 Gyr</b><p>cosmic age today</p></div><div><b>6.1 Gyr</b><p>time since the turn</p></div></div>'+math(M`1+z=1/a\qquad dt=da/(aH)`));
beat('speed','Why H can fall while expansion accelerates',
()=>'<div class="ledger"><div><span>At the turn</span><span>5,919 km/s across 61.3 Mpc</span></div><div><span>Today</span><span>6,740 km/s across 100 Mpc</span></div></div>'+math(M`H=\frac{\dot D}{D}=\frac{\dot a}{a}`)+sub('From the turn to today, separation grew faster in percentage terms than recession speed.'));
beat('observations','Test the model with supernovae',
()=>'<div class="discovery"><p class="eyeline">1998 discovery sample · 16 distant Type Ia supernovae</p><p class="discovery-result"><strong>10–15% farther</strong> than predicted, on average.</p><p class="key">Compared with a matter-only universe with Ωₘ = 0.2.</p></div>');
beat('residual','Predict the high-redshift measurements',
residualFigure,'near');
beat('residual','Read the nine high-redshift observations',
residualFigure,'far');
beat('residual','Compare the measured turnover with the expansion history',
residualFigure,'model');
const ref=(url,name,desc)=>`<p><a target="_blank" rel="noopener" href="${url}">${name}</a><small>${desc}</small></p>`;
beat('refs','Galaxy photographs and their use in cosmology',
()=>'<div class="refs">'+[
ref('https://esahubble.org/images/opo0607a/','NGC 1309 · host of SN 2002fk','Hubble/ACS. NASA, ESA, Hubble Heritage Team (STScI/AURA) and A. Riess (STScI).'),
ref('https://esahubble.org/images/potw1112a/','NGC 5584 · host of SN 2007af','Hubble/WFC3. NASA, ESA, A. Riess (STScI/JHU), L. Macri (Texas A &amp; M University), and the Hubble Heritage Team (STScI/AURA).'),
ref('https://doi.org/10.1088/0004-637X/730/2/119','Riess et al. (2011)','Supernova host sample, Table 1.'),
ref('https://esahubble.org/copyright/','ESA/Hubble image terms','CC BY 4.0 · resized and edge-masked.'),
].join('')+'</div>');
beat('refs','Observations and calculations',
()=>'<div class="refs">'+[
ref('https://arxiv.org/pdf/1211.2616#page=16','Busca et al. (2013)','Expansion rates, Fig. 21 and Table 2.'),
ref('https://esahubble.org/images/opo9802h/','SN 1997ap exposures','S. Perlmutter (Lawrence Berkeley National Laboratory) and NASA/ESA. CTIO 4 m and HST/WFPC2. Three cropped panels, CC BY 4.0.'),
ref('https://arxiv.org/abs/astro-ph/9712212','Perlmutter et al. (1998)','Spectroscopy and photometry of SN 1997ap.'),
ref('https://arxiv.org/abs/astro-ph/9805201','Riess et al. (1998)','Distant supernova luminosity distances and late acceleration.'),
ref('https://arxiv.org/abs/astro-ph/0402512','Riess et al. (2004)','Table 5 gold distances and errors, rebinned here. Fig. 7 coasting baseline.'),
ref('https://arxiv.org/abs/1807.06209','Planck Collaboration (2018 results)','Cosmological parameters for the curve and time axis.'),
ref('https://ned.ipac.caltech.edu/level5/Carroll2/Carroll2_2.html','Carroll, The Cosmological Constant','Friedmann dynamics and the changing relative weight of matter and vacuum.'),
].join('')+'</div>');
