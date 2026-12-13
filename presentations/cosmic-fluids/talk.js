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
 {title:'What can gravity learn from this sky?',group:'sky',view:()=>'<figure class="observation">'+field(spectrum())+'<figcaption>Sky-average microwave spectrum · COBE/FIRAS</figcaption></figure>'},
 {title:'Count equal volumes in a particle field',group:'particles',motion:[0,0],view:particleScene},
 {title:'Average on a scale containing many particles',group:'particles',motion:[0,1],view:particleScene},
 {title:'Predict the pressure when helium is warmed',group:'particles',motion:[1,2],view:particleScene},
 {title:'Heat doubles pressure while rest energy dominates',group:'particles',motion:[2,3],view:particleScene},
 {title:'Follow one atom toward a rigid wall',group:'collision',motion:[0,0],view:()=>moving('')},
 {title:'The molecule meets the wall',group:'collision',motion:[0,1],view:()=>moving(p('At contact the molecule pushes on the wall along its normal.'))},
 {title:'The normal component reverses',group:'collision',motion:[1,2],revealAfterMotion:true,view:()=>moving(eq(raw`p'_{\perp}=-p_{\perp}`)+eq(raw`p'_{\parallel}=p_{\parallel}`)+p('The wall receives twice the incoming normal momentum.')+'<span class="capt">Smooth, rigid wall · elastic collision</span>')},
 {title:'How a gas at rest carries momentum',group:'plane',view:()=>split(p('Equal numbers cross each way. The average flow is zero.')+result('Both crossings contribute positive pressure.'),crossings())},
 {title:'Isotropic photons give each axis one third',group:'arrows',view:()=>split(p('Give each opposite pair of photon beams the same share of the energy.')+eq(raw`p_x=p_y=p_z=\frac{\varepsilon}{3}`),rays())},
 {title:'The symmetry of the background',group:'arrows',view:()=>split(tensor+p('Isotropy gives all three spatial diagonal entries the same pressure. Homogeneity gives every location the same background.')+'<span class="capt">Perfect-fluid stress–energy in the local cosmic rest frame · time, x, y, z</span>',rays())},
 {title:'Mark a corner and six positions in the patch',group:'volume',motion:[1,1],view:()=>moving(p('O marks a corner of the patch. The six dots mark positions that follow the average expansion.')+eq(raw`a/a_{\rm initial}=1`))},
 {title:'Follow an expanding patch',group:'volume',motion:[1,2],view:()=>moving(p('The corners of this patch follow the average expansion. Each physical edge grows with the scale factor.')+eq(raw`V\propto a^3`)+'<label class="axisrow">Length ratio <input id="scale" type="range" min="1" max="2" step=".01" value="1" aria-label="Length relative to initial patch"></label>')},
 {title:'Pressure work in an expanding patch',group:'volume',motion:[2,2],view:()=>moving(eq(raw`\mathrm dE=-p\,\mathrm dV`)+p('Positive pressure lowers the energy inside an expanding comoving patch.'))},
 {title:'Predict the energy in a growing vacuum region',group:'volume',motion:[2,2],volumeMode:'vacuum',view:()=>moving(p('Vacuum energy has the same energy per litre as space expands.'))},
 {title:'Constant vacuum density requires tension',group:'dilution',motion:[0,0],view:dilutionScene},
 {title:'Read the volume factor from the patch',group:'dilution',motion:[0,1],view:dilutionScene},
 {title:'Separate the volume factor from the photon energy',group:'dilution',motion:[1,2],view:dilutionScene},
 {title:'Multiply the independently measured factors',group:'dilution',motion:[2,3],view:dilutionScene},
 {title:'Cold matter keeps its rest energy',group:'matter',view:()=>split(eq(raw`V\,\mathrm d\varepsilon=-(\varepsilon+p)\,\mathrm dV`)+eq(raw`p\simeq 0\quad\Rightarrow\quad\varepsilon V\simeq\mathrm{constant}`)+p('The same rest energy occupies eight times the volume.')+eq(raw`\frac{\varepsilon_{\rm m,2}}{\varepsilon_{\rm m,1}}\simeq\frac18`),cube(2))},
 {title:'Vacuum energy keeps its density',group:'vacuumCompare',view:()=>split(eq(raw`w=\frac p\varepsilon,\qquad V\propto a^3`)+eq(raw`\frac{\mathrm d\varepsilon}{\varepsilon}=-3(1+w)\frac{\mathrm da}{a}`)+eq(raw`w=-1\quad\Rightarrow\quad\mathrm d\varepsilon=0`)+p('Every litre retains the same vacuum energy density.'),cube(2,'answer'))},
 {title:'Compare the three density fractions',group:'cases',view:()=>densityLaw+scalingTable()+'<p class="capt">Each component is separately conserved and has constant w.</p>'},
 {title:'Pressure also changes the expansion',group:'dynamics',view:()=>'<div class="steps">'+eq(raw`\frac{\ddot a}{a}=-\frac{4\pi G}{3c^2}\big(\varepsilon_{\rm tot}+3p_{\rm tot}\big)`)+p('Homogeneous pressure has no gradient. It still contributes to gravity.')+result('For positive vacuum energy alone, the bracket is negative and expansion accelerates.')+'</div>'},
 {title:'Predict an earlier microwave temperature',group:'thermo',view:()=>split(eq(raw`\varepsilon_\gamma\propto a^{-4},\qquad \varepsilon_\gamma\propto T^4`)+eq(raw`T(z)=T_0(1+z)`)+p('Today’s blackbody temperature is 2.725 K. Quasar light passes through a molecular cloud at redshift 0.886.'),thermometer(false))},
 {title:'A molecular thermometer',group:'thermo',view:()=>split(p('Absorption lines reveal how molecules populate different energy levels. Accounting for collisions lets astronomers infer the temperature of the radiation that excites them.')+result('The predicted temperature falls inside the measured interval.'),thermometer(true))},
 {title:'Remove four photon directions',group:'beam',view:()=>split(p('Put the same total photon energy into two equal, opposing beams. The average momentum is still zero.'),rays(true))},
 {title:'A preferred direction survives',group:'beam',view:()=>split(eq(raw`P_x=\varepsilon,\quad P_y=P_z=0`)+p('Energy density and a single pressure lose the direction of momentum transport. The stress tensor keeps it.'),rays(true))},
 {title:'Which details does the question need?',group:'close',view:()=>split(result('For the average expansion, symmetry leaves two quantities at each cosmic time. Gravity responds to the energy density and pressure.')+p('For free-streaming neutrinos or crossing dark matter streams, the directions of motion can matter again.'),spectrum())},
 {title:'Sources and figures',group:'refs',view:()=>'<div class="refs">'+
 reference('https://lambda.gsfc.nasa.gov/product/cobe/firas_monopole_get.html','COBE/FIRAS · NASA LAMBDA','Sky-average microwave spectrum, Fixsen et al. (1996), Table 4. Plotted release v1, columns 1–2. Wavenumber converted to GHz. The archive combines a 2.725 K blackbody with measured residuals.')+
 reference('https://arxiv.org/abs/0911.1955','D. J. Fixsen (2009)','Present-day CMB temperature. Literature determination rounded to 2.725 K here.')+
 reference('https://arxiv.org/abs/1212.5456','S. Muller et al. (2013)','Molecular excitation toward PKS 1830−211. The ruler shows their inferred temperature and 68% uncertainty.')+
 reference('https://www.davidtong.org/teaching/cosmology/','D. Tong · Cosmology, §1','Background symmetry, perfect fluids, energy conservation and expansion.')+
 reference('https://arxiv.org/abs/astro-ph/9506072','C.-P. Ma & E. Bertschinger (1995)','Phase-space evolution of photons and neutrinos in cosmological perturbations.')+
 reference('https://openstax.org/books/university-physics-volume-2/pages/2-2-pressure-temperature-and-rms-speed','OpenStax · University Physics, vol. 2, Fig. 2.9','Ling, Sanny &amp; Moebs. Original collision illustration with a moving ring added. <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>, including the annotated figure.')+
 '<span>Particle samples, ideal-helium example, crossing diagram, photon beams, comoving volumes and temperature ruler are original teaching models.</span></div>'}
];
const stage=document.querySelector('#stage'),progress=document.querySelector('#progress');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let current=-1,frame=0;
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
}
function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key.toLowerCase();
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
