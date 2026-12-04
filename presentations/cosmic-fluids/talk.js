const raw=String.raw;
const eq=(tex,cls='')=>`<div class="math ${cls}" data-tex="${tex}"></div>`;
const smallMath=tex=>`<span data-tex="${tex}" data-inline></span>`;
const field=figure=>`<div class="field">${figure}</div>`;
const split=(words,figure)=>`<div class="split"><div class="copy">${words}</div>${field(figure)}</div>`;
const moving=words=>split(words,'<div id="moving-figure"></div>');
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
function dilutionScene(){
  const stages=[
    eq(raw`\mathrm dE=\varepsilon\,\mathrm dV=-p\,\mathrm dV`)+eq(raw`p=-\varepsilon`)+p('Negative pressure is tension in every direction.'),
    eq(raw`n_\gamma=\frac{N_\gamma}{V}`)+p('Now fill the same patch with radiation. Expansion conserves the mean photon count in this comoving volume.'),
    eq(raw`\frac{n_{\gamma,2}}{n_{\gamma,1}}=\frac{V_1}{V_2}=\frac18`)+eq(raw`E_\gamma=\frac{hc}{\lambda}`)+p('The ring and diamond mark successive crests. Their separation is one wavelength.'),
    eq(raw`\frac{\langle E_{\gamma,2}\rangle}{\langle E_{\gamma,1}\rangle}=\frac{\lambda_1}{\lambda_2}=\frac12`)+
    eq(raw`\frac{\varepsilon_{\gamma,2}}{\varepsilon_{\gamma,1}}=\underbrace{\frac18}_{\text{number density}}\,\times\,\underbrace{\frac12}_{\text{photon energy}}`)+
    '<div data-product>'+eq(raw`\frac{\varepsilon_{\gamma,2}}{\varepsilon_{\gamma,1}}=\color{#ffb06f}{\frac{1}{16}}`)+'</div>'
  ];
  return moving('<div class="dilution-copy">'+stages.map((words,i)=>'<div data-dilution="'+i+'">'+words+'</div>').join('')+'</div>');
}
function particleScene(){
  const layers=[
    p('Each dot represents an equal share of rest energy. The windows enclose equal volumes.'),
    eq(raw`\varepsilon=\frac{E_{\rm cell}}{V_{\rm cell}}`)+p('Each window measures the energy inside it divided by its volume.'),
    p('These markers now represent helium atoms in a sealed 25 L vessel. The arrows show a sample of their thermal velocities.')+result('If the helium warms to 600 K, what happens to the force per unit wall area?'),
    result('Twice the absolute temperature, twice the pressure.')+p('The characteristic speed rises by a factor of √2. Atoms strike the wall more often and transfer more momentum per hit.')+'<div class="energy-note">Total energy, including rest energy, rises by about one part in 100 billion.</div>'
  ];
  return moving('<div class="particle-copy">'+layers.map((words,i)=>'<div data-caption="'+i+'">'+words+'</div>').join('')+'</div>');
}
const scenes=[
 {title:'What can gravity learn from this sky?',group:'sky',view:()=>'<figure class="observation">'+field(spectrum())+'<figcaption>Sky-average microwave spectrum · COBE/FIRAS</figcaption></figure>',
 notes:'Open on the measured sky-average spectrum. Allow the audience to locate the peak before asking which details of this radiation the average expansion can feel. The distribution over frequency will matter again when we predict a temperature. The immediate task is simpler: find an average that we can measure locally, even if the material is made of separate particles.'},
 {title:'Count equal volumes in a particle field',group:'particles',motion:[0,0],view:particleScene,
 notes:'The dots are one random sample drawn from a uniform distribution. The diagram projects through a slab of fixed depth. The squares enclose equal volumes. Ask for a prediction about relative, rather than absolute, differences in the counts before moving on. Sampling fluctuations can mimic density variations in a small cell.'},
 {title:'Average on a scale containing many particles',group:'particles',motion:[0,1],view:particleScene,
 notes:'Keep every particle and both cell centers fixed. The small counts differed by a factor of four, while 82 and 77 differ by about six percent. An average needs many tracers over a region smaller than the structure you want to resolve. A true large-scale gradient would survive appropriate smoothing. For the background we additionally average over structures. Density defined this way applies even if particles never collide.'},
 {title:'Predict the pressure when helium is warmed',group:'particles',motion:[1,2],view:particleScene,
 notes:'Start on the previous frame, follow the ring, then let the velocity arrows arrive before asking the pressure question. The illustrated region is now a representative sample for one mole of ideal helium in 25 L. The zoom has no metres-per-pixel calibration. The 82 dots do not count the atoms in a mole. The 12 arrows are paired examples of projected velocities with different magnitudes and directions at one temperature. Use the ideal, monatomic gas limit. At 300 K, p=nRT/V is 99.77 kPa. The gauge reads absolute pressure. The vessel keeps the same atoms in the same physical volume. The indicated velocities are paired illustrations drawn at one scale; their average is zero. When the gas is warmed, thermal speeds increase. Give the audience time to predict how often atoms hit a face and how much normal momentum each collision transfers.'},
 {title:'Heat doubles pressure while rest energy dominates',group:'particles',motion:[2,3],view:particleScene,
 notes:'The added energy is 3RΔT/2 ≈ 3.74 kJ for one mole of ideal helium. Its rest energy, about 0.00400 kg times c², is 3.60 × 10¹⁴ J. The fractional change in total energy density at fixed volume is therefore 1.04 × 10⁻¹¹, while pressure changes from about 100 to 200 kPa. The same example velocities are rescaled by √2 to compare thermal ensembles at fixed positions. Real individual atoms need not retain their directions or scale their instantaneous velocities this way. The arrow key stays fixed. RMS speeds rise by √2; both collision rate and normal impulse per collision scale with speed. This experiment makes pressure as momentum transport distinct from energy inventory. External heating means the cosmological adiabatic work law is not being applied to this vessel.'},
 {title:'Follow one atom toward a rigid wall',group:'collision',motion:[0,0],view:()=>moving(''),
 notes:'Follow the ring around the incoming molecule. Deliberate change from an ensemble of velocity samples to one textbook collision. The dark ring begins on the lower blue molecule. The two blue dots are the same molecule at successive positions. The green arrows indicate its velocities; the red arrow is the force on the wall. Point to the dashed wall normal before advancing.'},
 {title:'The molecule meets the wall',group:'collision',motion:[0,1],view:()=>moving(p('At contact the molecule pushes on the wall along its normal.')),
 notes:'Keep the printed arrows and wall fixed. The ring moves along the incoming ray and stops exactly at the vertex. The direction of the force on the wall is shown by F; the impulse on the atom points the opposite way. Which part of the incoming momentum can that impulse reverse? Hold for a prediction. P pauses and R replays the approach.'},
 {title:'The normal component reverses',group:'collision',motion:[1,2],revealAfterMotion:true,view:()=>moving(eq(raw`p'_{\perp}=-p_{\perp}`)+eq(raw`p'_{\parallel}=p_{\parallel}`)+p('The wall receives twice the incoming normal momentum.')+'<span class="capt">Smooth, rigid wall · elastic collision</span>'),
 notes:'The ring begins at the exact contact point and traces the outgoing velocity. Let the ring settle on the outgoing molecule. Then read the equations and ask how much normal momentum the wall received. Its progress indexes position along the published rays. Lengths of the drawn arrows and playback time are illustrative. The parallel component survives. A wall that receives many impulses per second experiences pressure. Next remove the material wall and follow momentum across an imaginary plane.'},
 {title:'How a gas at rest carries momentum',group:'plane',view:()=>split(p('Equal numbers cross each way. The average flow is zero.')+result('Both crossings contribute positive pressure.'),crossings()),
 notes:'First ask what a detector would feel on opposite faces. Equal forces give a sample zero net push, even though pressure on each face is positive. Now remove the walls and imagine a plane in the gas. A rightward-moving atom carries positive x momentum rightward. A leftward crossing removes leftward momentum from the right half. That too increases the right half’s rightward momentum. Both make a positive contribution to x momentum transported toward increasing x, proportional to m vₓ². The zero first moment is bulk motion; the second moment is normal stress. Arrow colors distinguish signed momentum. No physical detector is required.'},
 {title:'Isotropic photons give each axis one third',group:'arrows',view:()=>split(p('Give each opposite pair of photon beams the same share of the energy.')+eq(raw`p_x=p_y=p_z=\frac{\varepsilon}{3}`),rays()),
 notes:'Keep the idea of momentum transported across an imaginary plane. Reverse a photon: both x momentum and x velocity flip, so their product stays positive. Here the six equally weighted directions form an illustrative sample with isotropic second moments. On the face perpendicular to x, only the x pair contributes and it carries one third of the energy. In the actual isotropic sky, oblique photons contribute in proportion to the squared direction cosine; the average is again one third. This model does not require photons to strike a wall.'},
 {title:'The symmetry of the background',group:'arrows',view:()=>split(tensor+p('Isotropy gives all three spatial diagonal entries the same pressure. Homogeneity gives every location the same background.')+'<span class="capt">Perfect-fluid stress–energy in the local cosmic rest frame · time, x, y, z</span>',rays()),
 notes:'What survives the average? Keep the three photon directions on screen. Trace x, y and z into the three equal diagonal stresses. The photon value ε/3 is a worked example; any isotropic background admits a common pressure. Point along the diagonal. General relativity couples spacetime to stress–energy. Energy per volume is the first entry. Each spatial diagonal entry is momentum crossing a surface perpendicular to that axis; off-diagonal spatial terms describe shear. A nonzero flux would pick an arrow, and unequal principal stresses would pick an axis. Symmetry eliminates both possibilities in the FLRW background. A perfect fluid has precisely this form in its rest frame. At the background level this conclusion is independent of collisions or temperature. With c=1, ε and pressure have identical units.'},
 {title:'Mark a corner and six positions in the patch',group:'volume',motion:[1,1],view:()=>moving(p('O marks a corner of the patch. The six dots mark positions that follow the average expansion.')+eq(raw`a/a_{\rm initial}=1`)),
 notes:'This starts a new model. Keep your eye on O and the warm dot inside the cube. The dots are comoving test markers, without peculiar velocities. The origin is a coordinate choice, not a center of the universe. Predict what happens to the distance from O to that dot as every side doubles.'},
 {title:'Follow an expanding patch',group:'volume',motion:[1,2],view:()=>moving(p('The corners of this patch follow the average expansion. Each physical edge grows with the scale factor.')+eq(raw`V\propto a^3`)+'<label class="axisrow">Length ratio <input id="scale" type="range" min="1" max="2" step=".01" value="1" aria-label="Length relative to initial patch"></label>'),
 notes:'Imagine coordinate markers following the Hubble flow. These are imaginary boundaries, not physical walls. The cube is a local flat-space illustration of the volume scaling, valid for a fixed comoving volume in FLRW. The dashed outline freezes the original volume. Ask how many original volumes fit when an edge doubles. The control varies the physical side from 1× to 2×; P pauses or resumes and R replays. Pause at the end: does knowing the volume tell us how much energy remains inside?'},
 {title:'Pressure work in an expanding patch',group:'volume',motion:[2,2],view:()=>moving(eq(raw`\mathrm dE=-p\,\mathrm dV`)+p('Positive pressure lowers the energy inside an expanding comoving patch.')),
 notes:'First picture gas expanding against a slowly moving piston with no heat input. The gas does positive work and loses energy. Now remove the piston. The cube marks freely receding coordinates and has no walls. For a homogeneous, separately conserved component, local stress–energy conservation gives the displayed equation, with E=εV. A photon supplies a concrete example: its wavelength stretches and its energy falls. There is no need for a pressure gradient across the universe or for an external reservoir. Ask what sign of pressure would instead give a gain.'},
 {title:'Predict the energy in a growing vacuum region',group:'volume',motion:[2,2],volumeMode:'vacuum',view:()=>moving(p('Vacuum energy has the same energy per litre as space expands.')),
 notes:'Follow the same comoving region after its volume increases by a factor of eight. Each elementary cube has the same vacuum energy density at both times. The six markers remain coordinate guides throughout; they do not represent vacuum particles. Let the audience count the small cubes in the enlarged volume, predict the energy, then use the work law to predict a sign. The lines are comoving markers and the colors distinguish faces of the diagram only.'},
 {title:'Constant vacuum density requires tension',group:'dilution',motion:[0,0],view:dilutionScene,
 notes:'The doubled cube contains eight initial units of vacuum energy. The work equation gives negative pressure. Tension is isotropic and uniform in a homogeneous vacuum. O and the six dots remain comoving coordinate guides. Hold the vacuum comparison before replacing the component with photons.'},
 {title:'Read the volume factor from the patch',group:'dilution',motion:[0,1],view:dilutionScene,
 notes:'Hold O and the outer cube fixed. Switch from vacuum to an ideal homogeneous photon bath with no emission or absorption. Photons cross the patch boundaries, but the mean count in a fixed comoving volume is conserved. Identify the dashed initial cube and the final cube. The orange wave marks one initial crest spacing along the original edge, drawn to scale with the edge. It is a schematic of a representative wavelength; the dots still mark coordinates. Ask how many photons per litre remain if the edge doubles. Hold for the audience to divide by eight before advancing.'},
 {title:'Separate the volume factor from the photon energy',group:'dilution',motion:[1,2],view:dilutionScene,
 notes:'Confirm one eighth of the initial number per litre. Replay the stretching of one wavelength against the initial and final edge rulers. The fixed outer cube is a final-size reference. The moving crest traces the change in wavelength, not the path of an individual photon. All wavelengths acquire this same scale factor. Ask the audience to use E=hc/λ to predict the energy fraction. Leave the doubled wavelength on screen until someone supplies one half.'},
 {title:'Multiply the independently measured factors',group:'dilution',motion:[2,3],view:dilutionScene,
 notes:'The crest stays on the doubled edge. Each photon has half the initial energy. For a spectrum each photon redshifts by the same factor, so the mean energy halves as well. Point to the two labeled factors before the product appears. Energy per physical volume is number density times mean photon energy. Let the room read one sixteenth and compare with the less severe dilution expected for conserved cold particles.'},
 {title:'Cold matter keeps its rest energy',group:'matter',view:()=>split(eq(raw`V\,\mathrm d\varepsilon=-(\varepsilon+p)\,\mathrm dV`)+eq(raw`p\simeq 0\quad\Rightarrow\quad\varepsilon V\simeq\mathrm{constant}`)+p('The same rest energy occupies eight times the volume.')+eq(raw`\frac{\varepsilon_{\rm m,2}}{\varepsilon_{\rm m,1}}\simeq\frac18`),cube(2)),
 notes:'Return to the same edge and corner with the photon overlay removed. Expand d(εV)=−p dV and collect terms. Ask which of the two radiation factors survives for nonrelativistic matter. Rest energy per conserved particle is essentially fixed. The dominant rest-energy density falls by the volume factor alone. Hold here before comparing with the vacuum.'},
 {title:'Vacuum energy keeps its density',group:'vacuumCompare',view:()=>split(eq(raw`w=\frac p\varepsilon,\qquad V\propto a^3`)+eq(raw`\frac{\mathrm d\varepsilon}{\varepsilon}=-3(1+w)\frac{\mathrm da}{a}`)+eq(raw`w=-1\quad\Rightarrow\quad\mathrm d\varepsilon=0`)+p('Every litre retains the same vacuum energy density.'),cube(2,'answer')),
 notes:'The divided cube recalls the vacuum experiment. Substitute p=wε and dV/V=3 da/a in the work law. For vacuum the dilution and pressure contributions cancel. Eight times the energy in eight times the volume leaves a density fraction of one. Ask for the three fractions aloud before showing the table.'},
 {title:'Compare the three density fractions',group:'cases',view:()=>densityLaw+scalingTable()+'<p class="capt">Each component is separately conserved and has constant w.</p>',
 notes:'Integrate the previous differential equation for constant w. Check the three independent comparisons: cold matter gives one eighth, radiation one sixteenth and a positive cosmological constant one. Each fraction uses the initial density of that component as its denominator. Interactions require source terms in the individual conservation equations.'},
 {title:'Pressure also changes the expansion',group:'dynamics',view:()=>'<div class="steps">'+eq(raw`\frac{\ddot a}{a}=-\frac{4\pi G}{3c^2}\big(\varepsilon_{\rm tot}+3p_{\rm tot}\big)`)+p('Homogeneous pressure has no gradient. It still contributes to gravity.')+result('For positive vacuum energy alone, the bracket is negative and expansion accelerates.')+'</div>',
 notes:'This is the FLRW acceleration equation in general relativity. Here c is explicit and ε is energy per volume. Vacuum energy is already included on the right, so there is no separate Λ term. The sum includes every component. Matter gives ε and radiation gives 2ε inside the parentheses; a positive cosmological constant contributes −2ε. Density and pressure alone determine this acceleration at background level. Curvature and initial data also enter the expansion history through the Friedmann constraint.'},
 {title:'Predict an earlier microwave temperature',group:'thermo',view:()=>split(eq(raw`\varepsilon_\gamma\propto a^{-4},\qquad \varepsilon_\gamma\propto T^4`)+eq(raw`T(z)=T_0(1+z)`)+p('Today’s blackbody temperature is 2.725 K. Quasar light passes through a molecular cloud at redshift 0.886.'),thermometer(false)),
 notes:'How warm was the same light earlier? Return to the opening FIRAS spectrum. Thermal radiation has energy density proportional to the fourth power of its temperature. With adiabatic redshifting the blackbody shape is preserved. Since 1+z equals today’s scale factor divided by the earlier one, the cloud saw a hotter background. Multiply 2.725 K by 1.88582 to obtain 5.14 K. The absorbing galaxy lies in front of PKS 1830−211. Let the audience place a finger on the predicted temperature before advancing.'},
 {title:'A molecular thermometer',group:'thermo',view:()=>split(p('Absorption lines reveal how molecules populate different energy levels. Accounting for collisions lets astronomers infer the temperature of the radiation that excites them.')+result('The predicted temperature falls inside the measured interval.'),thermometer(true)),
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
 reference('https://openstax.org/books/university-physics-volume-2/pages/2-2-pressure-temperature-and-rms-speed','OpenStax · University Physics, vol. 2, Fig. 2.9','Ling, Sanny &amp; Moebs. Original collision illustration with a moving ring added. <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>, including the annotated figure.')+
 '<span>Particle samples, ideal-helium example, crossing diagram, photon beams, comoving volumes and temperature ruler are original teaching models.</span></div>',
 notes:'The directional illustrations and expanding patch are constructed examples. The FIRAS curve is plotted from the public data release. The molecular measurement and its uncertainty are from the 2013 paper; the comparison uses its absorber redshift to more digits than the rounded z=0.89 in the title.'}
];
const stage=document.querySelector('#stage'),progress=document.querySelector('#progress');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,frame=0,notesWindow=null;
progress.max=scenes.length-1;
const drawMotion={collision:collision,volume:cube};
let value=0, playing=false;
function draw(valueNow){
  const scene=scenes[current], holder=document.querySelector('#moving-figure');
  value=scene.group==='volume'?Number(valueNow.toFixed(2)):valueNow;
  if(scene.group==='particles'){
    updateParticles(holder,value);
    const fade=(a,b)=>smooth(segment(value,a,b));
    const opacity=[1-fade(0,.14),fade(.14,.28)*(1-fade(1.02,1.16)),fade(1.82,2)*(1-fade(2.02,2.16)),fade(2.96,3)];
    stage.querySelectorAll('[data-caption]').forEach((node,i)=>{
      node.style.opacity=opacity[i];
      node.style.visibility=opacity[i]===0?'hidden':'visible';
    });
    // The projection, including the edge indicator, starts on the last painted frame.
    progress.value=Math.round(value+1);
    progress.style.setProperty('--pct',100*(value+1)/(scenes.length-1)+'%');
  }else if(scene.group==='dilution'){
    holder.innerHTML=cube(2,'dilution',value);
    const fade=(a,b)=>smooth(segment(value,a,b));
    const opacity=[1-fade(.02,.25),fade(.27,.49)*(1-fade(1.01,1.16)),fade(1.17,1.35)*(1-fade(2.01,2.14)),fade(2.16,2.30)];
    stage.querySelectorAll('[data-dilution]').forEach((node,i)=>{
      node.style.opacity=opacity[i];
      node.style.visibility=opacity[i]===0?'hidden':'visible';
    });
    const product=stage.querySelector('[data-product]');
    product.style.visibility=value>2.88?'visible':'hidden';
    product.style.opacity=fade(2.88,3);
    progress.value=Math.round(15+value);
    progress.style.setProperty('--pct',100*(15+value)/(scenes.length-1)+'%');
  }else holder.innerHTML=drawMotion[scene.group](value,scene.volumeMode);
  if(scene.revealAfterMotion){
    const copy=stage.querySelector('.copy');
    copy.style.visibility=value===scene.motion[1]?'visible':'hidden';
  }
  const slider=document.querySelector('#scale');
  if(slider)slider.value=value.toFixed(2);
}
function stopMotion(){
  cancelAnimationFrame(frame);
  playing=false;
}
// The zoom has a longer dwell than the growth and heating segments. Mapping
// through one clock keeps the same pace when pausing, reversing or skipping.
function motionTime(v){
  if(scenes[current].group==='dilution')return v*3000;
  if(scenes[current].group!=='particles')return 2200*v;
  return 2200*v+1000*segment(v,1,2);
}
function motionValue(ms){
  if(scenes[current].group==='dilution')return ms/3000;
  if(scenes[current].group!=='particles'||ms<=2200)return ms/2200;
  if(ms<=5400)return 1+(ms-2200)/3200;
  return 2+(ms-5400)/2200;
}
function runMotion(from,to){
  stopMotion();
  if(reduced.matches||from===to){draw(to);return;}
  draw(from);
  const start=performance.now(), begin=motionTime(from), end=motionTime(to);
  const duration=Math.abs(end-begin);
  playing=true;
  function tick(now){
    const t=Math.min(1,(now-start)/duration);
    draw(t===1?to:motionValue(begin+(end-begin)*t));
    if(t<1)frame=requestAnimationFrame(tick);
    else playing=false;
  }
  frame=requestAnimationFrame(tick);
}
function toggleMotion(){
  const motion=scenes[current].motion;
  if(!motion)return;
  if(playing){stopMotion();return;}
  runMotion(value===motion[1]?motion[0]:value,motion[1]);
}
function show(i,replay=false,direct=false){
  const dest=Math.min(scenes.length-1,Math.max(0,i));
  if(dest===current&&!replay&&!direct)return;
  stopMotion();
  const s=scenes[dest],different=s.group!==scenes[current]?.group;
  const previousValue=value, previousIndex=current;
  current=dest;
  const continuous=s.group==='particles'||s.group==='dilution';
  const retain=continuous&&!different;
  if(!retain){
    const fixedFigure=['thermo','beam','arrows','matter','vacuumCompare'].includes(s.group);
    const tracked=s.motion||fixedFigure?' tracked '+s.group:'';
    const enter=different&&!fixedFigure&&!continuous&&!direct?' enter':'';
    stage.innerHTML='<section class="scene'+tracked+enter+'" aria-label="'+s.title+'">'+s.view()+'</section>';
    stage.querySelectorAll('[data-tex]').forEach(el=>katex.render(el.dataset.tex,el,{displayMode:!el.hasAttribute('data-inline'),throwOnError:true}));
  }else{
    stage.firstElementChild.setAttribute('aria-label',s.title);
  }
  stage.scrollTop=0;progress.value=dest;
  progress.style.setProperty('--pct',100*dest/(scenes.length-1)+'%');
  progress.setAttribute('aria-valuetext',s.title);
  const control=document.querySelector('#scale');
  if(control){
    for(const evt of ['pointerdown','keydown'])control.addEventListener(evt,stopMotion);
    control.addEventListener('input',()=>{stopMotion();draw(Number(control.value));});
  }
  if(s.motion){
    const jump=direct||(!replay&&continuous&&(Math.abs(dest-previousIndex)>1||(different&&dest<previousIndex)));
    const from=jump?s.motion[1]:different||replay?s.motion[0]:previousValue;
    runMotion(from,s.motion[1]);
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
  if(e.target.matches('input,button,a')&&!['r','p','escape'].includes(k))return;
  const acts={p:toggleMotion,arrowright:()=>show(current+1),arrowdown:()=>show(current+1),' ':()=>show(current+1),pagedown:()=>show(current+1),arrowleft:()=>show(current-1),arrowup:()=>show(current-1),pageup:()=>show(current-1),home:()=>show(0),end:()=>show(scenes.length-1),r:()=>show(current,true)};
  if(acts[k]){e.preventDefault();acts[k]();}
}
document.addEventListener('keydown',key);
progress.addEventListener('input',()=>show(Number(progress.value),false,true));
let down=null;
stage.addEventListener('pointerdown',e=>{down=e.target.closest('input,label,a,button')?null:[e.clientX,e.clientY];});
stage.addEventListener('pointercancel',()=>{down=null;});
stage.addEventListener('pointerup',e=>{
  if(!down)return;
  const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
  if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))show(current+(dx<0?1:-1));
  else if(Math.abs(dy)<10&&Math.abs(dx)<10&&!window.getSelection()?.toString())show(current+(e.clientX<innerWidth*.25?-1:1));
});
function showLinkedSlide(){
  const match=location.hash.match(/^#slide-(\d+)$/);
  show(match?Number(match[1])-1:0,false,true);
}
window.addEventListener('hashchange',showLinkedSlide);
showLinkedSlide();
