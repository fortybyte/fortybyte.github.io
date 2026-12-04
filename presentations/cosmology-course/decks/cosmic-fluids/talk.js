const raw=String.raw;
const eq=(tex,cls='')=>`<div class="math ${cls}" data-tex="${tex}"></div>`;
const smallMath=tex=>`<span data-tex="${tex}" data-inline></span>`;
const field=figure=>`<div class="field">${figure}</div>`;
const split=(words,figure)=>`<div class="split"><div class="copy">${words}</div>${field(figure)}</div>`;
const p=t=>`<p>${t}</p>`, result=t=>`<p class="result">${t}</p>`;
const reference=(url,name,desc)=>`<div><a target="_blank" rel="noopener" href="${url}">${name}</a> <span>${desc}</span></div>`;
const tensor=eq(raw`T^{\hat\mu\hat\nu}=\begin{pmatrix}\color{#ffb06f}{\varepsilon}&0&0&0\\0&\color{#8fd3cf}{p}&0&0\\0&0&\color{#8fd3cf}{p}&0\\0&0&0&\color{#8fd3cf}{p}\end{pmatrix}`,'matrix');
const densityLaw=eq(raw`\varepsilon\propto a^{-3(1+w)}`);
function scalingTable(){
  const rows=[
    ['Cold matter','0','a^{-3}','1/8'],
    ['Radiation',raw`1/3`,'a^{-4}','1/16'],
    ['Vacuum energy','-1','a^{0}','1']
  ];
  return '<table class="table"><thead><tr><th>Component</th><th>Pressure ratio <i>w</i></th><th>Energy density</th><th>Fraction left when<br>length doubles</th></tr></thead><tbody>'+rows.map(([name,w,power,frac])=>'<tr><td>'+name+'</td><td>'+smallMath(w)+'</td><td>'+smallMath(power)+'</td><td>'+smallMath(frac)+'</td></tr>').join('')+'</tbody></table>';
}
const scenes=[
 {title:'Why cosmologists use fluids',group:'sky',view:()=>split('<div class="hero"><h1>Why cosmologists use <em>fluids</em></h1></div>'+'<span class="capt">Cosmic microwave background · COBE/FIRAS</span>',spectrum()),
 notes:'What does gravity need to know about this light? Give the room time to find the peak. Every point is a frequency bin of the present-day sky-average microwave spectrum. We can describe this light by frequency, by direction or by the energy it contributes to expansion. Which details matter for the last question? Audience: curious students familiar with energy, pressure and volume. Goal: a listener can use symmetry and directional momentum transport to tell when density and a single pressure suffice and when a directional stress must survive.'},
 {title:'From individual particles to a density',group:'cell',view:()=>split(p('Count the energy in a volume large enough to average over individual particles. Even collisionless dark matter has a density on this scale.')+eq(raw`\varepsilon=\frac{E_{\rm cell}}{V_{\rm cell}}`),sample()),
 notes:'Switch from the measured sky spectrum to an illustrative particle sample, projected onto the page. Each bright marker has the same energy. The box outlines the sample. Density is energy per physical three-dimensional volume. Choose a cell containing many particles yet smaller than the structure you want to resolve. Repeat from place to place to get a field. For the homogeneous background we smooth over structure as well. A continuum field requires a useful averaging scale. It does not require the particles to hit each other.'},
 {title:'Momentum can cancel while pressure survives',group:'arrows',view:()=>split(p('Opposite streams cancel in the average momentum. Both carry momentum across a surface perpendicular to their paths. Each axis carries one third of the total energy here.')+eq(raw`p_x=p_y=p_z=\varepsilon/3`),rays()),
 notes:'Keep the cell, now isolate the directions in which energy travels. The six rays are a quadrature example with equal energy in each, chosen to reproduce isotropic second moments. Imagine a flat detector facing the x stream. Reverse a photon’s direction: both its x momentum and its x velocity flip. Their product stays positive. That is the momentum flux called normal stress. In an isotropic photon distribution each axis gets one third of the energy density as pressure. The axis pairs here do not represent the full angular distribution of real background radiation.'},
 {title:'The symmetry of the background',group:'tensor',view:()=>split(p('Homogeneity gives every location the same background. Isotropy gives every direction the same pressure.')+p('In the cosmic rest frame, only energy density and isotropic pressure remain. This is the perfect-fluid form.'),'<div>'+tensor+'<p class="capt">Stress–energy in a local orthonormal frame<br>Row and column order: time, x, y, z</p></div>'),
 notes:'What survives the average? Point along the diagonal. General relativity couples spacetime to stress–energy. Energy per volume is the first entry. Each spatial diagonal entry is momentum crossing a surface perpendicular to that axis; off-diagonal spatial terms describe shear. A nonzero flux would pick an arrow, and unequal principal stresses would pick an axis. Symmetry eliminates both possibilities in the FLRW background. A perfect fluid has precisely this form in its rest frame. At the background level this conclusion is independent of collisions or temperature. With c=1, ε and pressure have identical units.'},
 {title:'Follow an expanding patch',group:'volume',view:()=>split(p('The corners of this patch follow the average expansion. Each physical edge grows with the scale factor.')+eq(raw`V\propto a^3`)+'<label class="axisrow">Length ratio <input id="scale" type="range" min="1" max="2" step=".01" value="1" aria-label="Length relative to initial patch"></label>', '<div id="cube">'+cube(1)+'</div>'),
 notes:'Imagine coordinate markers following the Hubble flow. These are imaginary boundaries, not physical walls. The cube is a local flat-space illustration of the volume scaling, valid for a fixed comoving volume in FLRW. The dashed outline freezes the original volume. Ask how many original volumes fit when an edge doubles. The control varies the physical side from 1× to 2×; R replays. Pause at the end: does knowing the volume tell us how much energy remains inside?'},
 {title:'Pressure changes the energy in the patch',group:'work',view:()=>split(eq(raw`E=\varepsilon V`)+eq(raw`\mathrm d(\varepsilon V)=-p\,\mathrm dV`)+p('At zero pressure, the same energy fills eight times the volume. With positive pressure, less energy fills that volume.'),cube(2)),
 notes:'How much energy stays inside? Carry the doubled cube forward. Follow a homogeneous, separately conserved component. The time component of local stress–energy conservation in this comoving volume gives the pressure-work equation. At zero pressure the energy in the volume stays constant. At positive pressure it falls. For photons, expansion redshifts their energies. No physical container or external reservoir is implied, and an expanding universe generally lacks a globally conserved total energy.'},
 {title:'Density changes in two ways',group:'derive',view:()=>'<div class="steps">'+eq(raw`V\,\mathrm d\varepsilon+\varepsilon\,\mathrm dV=-p\,\mathrm dV`)+eq(raw`\mathrm d\varepsilon=-(\varepsilon+p)\frac{\mathrm dV}{V}`)+p('Volume growth spreads the energy out. Pressure also changes the energy that the volume contains.')+'</div>',
 notes:'Where does the density change come from? Expand the product from the previous advance, move the dilution term to the right and divide by the physical volume. Ask which term remains for slowly moving matter. The symbol ε always means energy per physical volume, including rest energy. The result also yields the continuity equation dε/dt = −3H(ε+p), with H the fractional expansion rate.'},
 {title:'The equation of state sets the dilution rate',group:'derive',view:()=>'<div class="steps">'+eq(raw`w\equiv\frac p\varepsilon,\qquad \frac{\mathrm dV}{V}=3\frac{\mathrm da}{a}`)+eq(raw`\frac{\mathrm d\varepsilon}{\varepsilon}=-3(1+w)\frac{\mathrm da}{a}`)+densityLaw+'<p class="capt">For a separately conserved component with constant w.</p></div>',
 notes:'Keep the reference patch. The factor of three comes from its three edges. With constant w, integrate the previous line between two scale factors to obtain the power law. An equation of state supplies the missing relation between density and pressure. If components exchange energy, their individual conservation equations need source terms; total stress–energy still obeys the conservation law. Ask the room to predict the first row when w is zero.'},
 {title:'Matter, radiation and vacuum energy',group:'cases',view:()=>scalingTable()+p('Photons lose an extra factor of two because expansion doubles each wavelength and halves each photon’s energy.'),
 notes:'Cold nonrelativistic dark matter and ordinary matter with negligible thermal pressure are dust to this accuracy: eight times the volume, essentially the same rest energy. Isotropic ultrarelativistic particles have p=ε/3. Conserved photons dilute in number as a⁻³ and redshift in energy as a⁻¹. A cosmological constant has p=−ε: the work law increases energy in the comoving region precisely enough to keep its density constant. These are fractions relative to each component’s own starting density.'},
 {title:'Pressure also changes the expansion',group:'dynamics',view:()=>'<div class="steps">'+eq(raw`\frac{\ddot a}{a}=-\frac{4\pi G}{3c^2}\big(\varepsilon_{\rm tot}+3p_{\rm tot}\big)`)+p('Matter and radiation slow an expanding universe. A positive vacuum energy contributes acceleration.')+result('Expansion accelerates when the total pressure falls below −⅓ of the total energy density.')+'</div>',
 notes:'This is the FLRW acceleration equation in general relativity. Here c is explicit and ε is energy per volume. Vacuum energy is already included on the right, so there is no separate Λ term. The sum includes every component. Matter gives ε and radiation gives 2ε inside the parentheses; a positive cosmological constant contributes −2ε. Density and pressure alone determine this acceleration at background level. Curvature and initial data also enter the expansion history through the Friedmann constraint.'},
 {title:'Predict an earlier microwave temperature',group:'thermo',view:()=>split(eq(raw`\varepsilon_\gamma\propto a^{-4},\qquad \varepsilon_\gamma\propto T^4`)+eq(raw`T(z)=T_0(1+z)`)+p('Today’s blackbody temperature is 2.725 K. Quasar light passes through a molecular cloud at redshift 0.886.'),thermometer(false)),
 notes:'How warm was the same light earlier? Return to the opening FIRAS spectrum. Thermal radiation has energy density proportional to the fourth power of its temperature. With adiabatic redshifting the blackbody shape is preserved. Since 1+z equals today’s scale factor divided by the earlier one, the cloud saw a hotter background. Multiply 2.725 K by 1.88582 to obtain 5.14 K. The absorbing galaxy lies in front of PKS 1830−211. Let the audience place a finger on the predicted temperature before advancing.'},
 {title:'A molecular thermometer',group:'thermo',view:()=>split(p('Absorption lines reveal how molecules populate different energy levels. Accounting for collisions lets astronomers infer the temperature of the radiation that excites them.')+result('The predicted temperature falls inside the measured interval.')+'<span class="capt">68% interval · Muller et al. (2013) · PKS 1830−211</span>',thermometer(true)),
 notes:'Keep the prediction and axis fixed. Muller and colleagues inferred the CMB temperature by fitting molecular excitation, modelling collisions with gas as well as radiative excitation. Their inferred value is 5.08 ± 0.10 K at 68% confidence. The offset from 5.14 K is about 0.6 times the quoted uncertainty. This measures the radiation field at the absorber and tests adiabatic cooling in this case. It does not measure the kinetic temperature of the gas or the microscopic nature of dark energy.'},
 {title:'Remove four photon directions',group:'beam',view:()=>split(p('Put the same total photon energy into two equal, opposing beams. The average momentum is still zero.'),rays(true)),
 notes:'Would one pressure still work? Switch from the real absorption result to a deliberately anisotropic local example. Hold total photon energy per volume fixed. Return to the arrows used to define pressure, but put all the photons along x. Point along the orange arrows. Both beams can push on an end wall. What pushes on a side wall? Hold silently for three seconds. Ask for the three normal stresses before revealing them.'},
 {title:'A preferred direction survives',group:'beam',view:()=>split(eq(raw`P_x=\varepsilon,\quad P_y=P_z=0`)+p('Energy density and a single pressure lose the direction of momentum transport. The stress tensor keeps it.'),rays(true)),
 notes:'The momentum density vanishes while the x momentum flux is ε. The mean of the spatial diagonal entries still equals ε/3, exactly as for isotropic photons. That scalar fails to predict the force on a transverse face. Photons and neutrinos can develop directional structure while free-streaming; calculations of their perturbations follow an angular distribution. Likewise, collisionless cold dark matter can have multiple velocities at one position after streams cross. A pressureless single-velocity fluid then loses information.'},
 {title:'Which details does the question need?',group:'close',view:()=>split(result('For the average expansion, symmetry leaves two quantities at each cosmic time. Gravity responds to the energy density and pressure.')+p('For free-streaming neutrinos or crossing dark matter streams, the directions of motion can matter again.'),spectrum()),
 notes:'Return to the measured spectrum. Ask three questions: To compute the mean acceleration, what survives? Density and pressure. To predict the microwave temperature, what did we add? A blackbody spectrum and adiabatic expansion. To predict the stress of two beams, what is missing? Their angular distribution. General relativity always couples to the full stress–energy tensor; a cosmological perfect fluid is the form permitted by the background symmetry. For matter evolution on smaller scales one may need sound speed, stress, multiple fluids, kinetic theory or particle simulations.'},
 {title:'Sources and figures',group:'refs',view:()=>'<div class="refs">'+
 reference('https://lambda.gsfc.nasa.gov/product/cobe/firas_monopole_get.html','COBE/FIRAS · NASA LAMBDA','Sky-average microwave spectrum, Fixsen et al. (1996), Table 4. Plotted release v1, columns 1–2. Wavenumber converted to GHz. The archive combines a 2.725 K blackbody with measured residuals.')+
 reference('https://arxiv.org/abs/0911.1955','D. J. Fixsen (2009)','Present-day CMB temperature. Literature determination rounded to 2.725 K here.')+
 reference('https://arxiv.org/abs/1212.5456','S. Muller et al. (2013)','Molecular excitation toward PKS 1830−211. The ruler shows their inferred temperature and 68% uncertainty.')+
 reference('https://www.davidtong.org/teaching/cosmology/','D. Tong · Cosmology, §1','Background symmetry, perfect fluids, energy conservation and expansion.')+
 reference('https://arxiv.org/abs/astro-ph/9506072','C.-P. Ma & E. Bertschinger (1995)','Phase-space evolution of photons and neutrinos in cosmological perturbations.')+
 '<span>Particle cell, photon directions, expanding cube and temperature ruler are original teaching diagrams.</span></div>',
 notes:'The directional illustrations and expanding patch are constructed examples. The FIRAS curve is plotted from the public data release. The molecular measurement and its uncertainty are from the 2013 paper; the comparison uses its absorber redshift to more digits than the rounded z=0.89 in the title.'}
];
const stage=document.querySelector('#stage'),progress=document.querySelector('#progress');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,frame=0,notesWindow=null;
progress.max=scenes.length-1;
function setCube(value){
  const control=document.querySelector('#scale');
  if(!control)return;
  control.value=value;
  document.querySelector('#cube').innerHTML=cube(Number(control.value));
}
function replayCube(){
  cancelAnimationFrame(frame);
  if(reduced.matches){setCube(2);return;}
  const start=performance.now();
  function tick(now){
    const t=Math.min(1,(now-start)/2200);
    setCube((1+t).toFixed(2));
    if(t<1)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
}
function show(i,replay=false){
  const dest=Math.min(scenes.length-1,Math.max(0,i));
  if(dest===current&&!replay)return;
  cancelAnimationFrame(frame);
  const s=scenes[dest],different=s.group!==scenes[current]?.group;
  current=dest;
  stage.innerHTML='<section class="scene'+(different?' enter':'')+'" aria-label="'+s.title+'">'+s.view()+'</section>';
  stage.querySelectorAll('[data-tex]').forEach(el=>katex.render(el.dataset.tex,el,{displayMode:!el.hasAttribute('data-inline'),throwOnError:true}));
  stage.scrollTop=0;progress.value=dest;
  progress.style.setProperty('--pct',100*dest/(scenes.length-1)+'%');
  progress.setAttribute('aria-valuetext',s.title);
  const control=document.querySelector('#scale');
  if(control){
    for(const evt of ['pointerdown','keydown'])control.addEventListener(evt,()=>cancelAnimationFrame(frame));
    control.addEventListener('input',()=>{cancelAnimationFrame(frame);setCube(control.value);});
    replayCube();
  }
  updateNotes();
}
function updateNotes(){
  const s=scenes[current];
  document.querySelector('#fallback p').textContent=s.notes;
  if(!notesWindow||notesWindow.closed)return;
  const d=notesWindow.document;
  d.querySelector('h1').textContent=s.title;
  d.querySelector('#speaker').textContent=s.notes;
  d.querySelector('#next').textContent=scenes[current+1]?'Next · '+scenes[current+1].title:'End of talk';
  d.title='Notes · '+s.title;
}
function notes(){
  if(notesWindow&&!notesWindow.closed){notesWindow.focus();return;}
  notesWindow=window.open('','cosmicFluidPresenter','popup,width=680,height=580');
  if(!notesWindow){document.querySelector('#fallback').showModal();return;}
  const d=notesWindow.document;
  d.open();d.write('<!doctype html><html lang="en"><meta charset="utf-8"><title>Presenter notes</title><style>body{background:#161817;color:#f2efe7;font:21px/1.5 system-ui;padding:24px;max-width:43em}h1{font-size:32px;line-height:1.12}#next{color:#8fd3cf;font-size:17px}button{padding:8px 16px;margin-right:12px;font-size:16px}</style><h1></h1><p id="speaker"></p><p id="next"></p><button id="prev">Previous</button><button id="advance">Next</button></html>');d.close();
  d.querySelector('#prev').onclick=()=>show(current-1);
  d.querySelector('#advance').onclick=()=>show(current+1);
  d.addEventListener('keydown',key);
  updateNotes();
}
function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
  const k=e.key.toLowerCase();
  if(k==='n'){e.preventDefault();if(e.view===notesWindow)notesWindow.close();else notes();return;}
  if(e.target.matches('input,button,a')&&!['r','escape'].includes(k))return;
  const acts={arrowright:()=>show(current+1),arrowdown:()=>show(current+1),' ':()=>show(current+1),pagedown:()=>show(current+1),arrowleft:()=>show(current-1),arrowup:()=>show(current-1),pageup:()=>show(current-1),home:()=>show(0),end:()=>show(scenes.length-1),r:()=>show(current,true)};
  if(acts[k]){e.preventDefault();acts[k]();}
}
document.addEventListener('keydown',key);
progress.addEventListener('input',()=>show(Number(progress.value)));
let down=null;
stage.addEventListener('pointerdown',e=>{down=e.target.closest('input,label,a,button')?null:[e.clientX,e.clientY];});
stage.addEventListener('pointercancel',()=>{down=null;});
stage.addEventListener('pointerup',e=>{
  if(!down)return;
  const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
  if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1));
  else if(Math.abs(dy)<10&&Math.abs(dx)<10&&!window.getSelection()?.toString())show(current+(e.clientX<innerWidth*.25?-1:1));
});
show(0);

// Presenter-only review record. Independent first viewers identified the potential
// confusion between vanishing momentum and vanishing stress, and between zero-
// pressure and positive-pressure energy changes. The revised projection shows
// differently oriented detector surfaces and both energy comparisons. A fresh
// reader rotated the beams onto z, predicted zero transverse pressure and three
// times the isotropic pressure on the horizontal detector, and cited the arrow
// crossing the face. A technical reader independently checked the density ratios,
// acceleration threshold, temperature prediction and published uncertainty.
// These were simulated audience reviews of rendered frames.
