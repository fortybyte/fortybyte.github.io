'use strict';

// A fixed comoving cube at two scale factors, with the same projection and origin convention.
function fluidCube(kind,scale,x,y,unit,withProbe=false){
 const size=unit*scale;
 const project=(a,b,c)=>[x+size*(a+.36*c),y-size*(b+.28*c)];
 const top=[project(0,1,0),project(1,1,0),project(1,1,1),project(0,1,1)];
 const front=[project(0,0,0),project(1,0,0),project(1,1,0),project(0,1,0)];
 const right=[project(1,0,0),project(1,0,1),project(1,1,1),project(1,1,0)];
 let v='';
 for(const face of [top,right,front]){
  const fill=kind==='vacuum'?C.teal:C.soft;
  v+=`<polygon points="${face.map(p=>p.join(',')).join(' ')}" fill="${fill}" fill-opacity="${kind==='vacuum'?.20:.045}" stroke="${C.soft}" stroke-width="1.6"/>`;
 }
 if(kind==='matter'){
  for(const a of [.2,.78])for(const b of [.20,.73])for(const c of [.2,.75])v+=dot(...project(a,b,c),3.1,C.teal);
 }
 if(kind==='radiation'){
  for(const b of [.28,.69]){
   const wave=samples(t=>project(.04+.88*t,b+.055*Math.sin(4*Math.PI*t),.35),0,1,60);
   v+=curve(wave,C.fire,2.5);
  }
 }
 if(withProbe){
  const [sx,sy]=project(.10,.47,0),[ex,ey]=project(.87,.47,0);
  v+=line(sx,sy,ex,ey,C.fire,2.6)+path(`M${ex-7} ${ey-5} l7 5 -7 5`,C.fire,2.6);
 }
 return v;
}
function doubledCube(kind,a){
 const W=480,base=62,y=182;
 let v=fluidCube(kind,1,34,y,base)+fluidCube(kind,a,236,y,base);
 v+=path('M139 141 h62 m-9 -6 9 6 -9 6',C.soft,2);
 v+=label(80,y+31,'Volume V',18,C.soft,'middle')+label(236+.68*a*base,y+31,'Volume '+Number((a**3).toFixed(2))+'V',18,C.soft,'middle');
 return fig(W,230,'The same comoving region at scale factors 1 and '+a.toFixed(2)+'. Its volume has grown by a factor of '+(a**3).toFixed(2)+'.',v);
}
function revealEquations(lines){
 return '<div class="derivation">'+lines.map(line=>eq(line,true)).join('')+'</div>';
}
function componentFigure(kind,pressure,energy,density){
 const control='<label class="control">a / a₀ <input id="demo" type="range" min="0" max="1" step=".005" value="0" aria-label="Growth from scale factor one to two"><output id="cell-scale" for="demo">1.00</output></label>';
 const steps=[
  tx`\frac{V}{V_0}=\left(\frac{a}{a_0}\right)^3`,
  tx`\varepsilon=\frac{E}{V}`,
  pressure,
  energy,
  density
 ];
 const matter=kind==='matter';
 const view=matter?
  '<figure class="millennium-slice"><img src="millennium-early.jpg" alt="Millennium Simulation density slice at redshift 1.4"><img src="millennium-late.jpg" alt="The same Millennium Simulation slice at redshift zero"><figcaption><span>z = 1.4</span><span>z = 0 · a/a₀ = 2.4</span></figcaption></figure>':
  '<div><div id="motion" data-motion="cell" data-kind="'+kind+'"></div>'+control+'</div>';
 return '<div class="fluid-example">'+view+
  '<div class="fluid-values">'+revealEquations(steps)+
  (matter?'':'<p class="sub" id="cell-density"></p>')+'</div></div>';
}
function sourceCount(reveal){
 const drawing=fluidCube('matter',1,50,175,113,true)+label(20,214,'Cold matter',19,C.teal)+label(153,214,'Light flash',19,C.fire);
 return '<div class="fluid-example">'+fig(274,242,'Eight cold matter tracers and one inward light signal in a comoving cell.',drawing)+
  '<div class="fluid-values">'+(reveal?take('Only homogeneous background fluids have the capacity to drive expansion.'):
  take('Does light contribute to expansion?'))+'</div></div>';
}
function expansionHistories(){
 const W=dimension(),L=48,R=W-55,T=35,B=240,x=u=>L+u*(R-L)/1.6,y=a=>B-(a-1)*(B-T)/4;
 let v=label(L,20,'Scale factor a',21,C.white)+line(L,T,L,B)+line(L,B,R,B);
 for(const a of [1,2,3,4,5])v+=line(L-3,y(a),R,y(a),a===2?C.soft:C.grid,1,a===2?dashed:'')+label(L-8,y(a)+5,a,16,C.soft,'end');
 for(const u of [0,.5,1,1.5])v+=label(x(u),B+24,u,16,C.soft,'middle');
 v+=label(R,B+49,'Time since launch × H₀',17,C.soft,'end');
 const examples=[
  [u=>Math.exp(u),Math.log(2),C.teal,'Vacuum',-5],
  [u=>(1+1.5*u)**(2/3),(2**1.5-1)/1.5,C.white,'Matter',-6],
  [u=>Math.sqrt(1+2*u),1.5,C.fire,'Radiation',22]
 ];
 for(const [a,hit,col,name,dy] of examples){
  v+=curve(samples(u=>[x(u),y(a(u))],0,1.52),col,3)+dot(x(hit),y(2),5.5,col);
  v+=label(x(1.54),y(a(1.52))+dy,name,narrow()?15:18,col,'start');
 }
 return fig(W,298,'Three flat universes start at the same scale factor and Hubble rate. Vacuum doubles first, then matter, then radiation.',v);
}
function mixtureLedger(){
 return '<table class="fluid-ledger"><caption>Energy densities in common units</caption><thead><tr><th>Scale factor</th><th>Radiation</th><th>Matter</th><th>Vacuum</th></tr></thead><tbody>'+
 '<tr><th>1</th><td>16</td><td>8</td><td>1</td></tr><tr><th>2</th><td>1</td><td>1</td><td>1</td></tr><tr><th>4</th><td>1/16</td><td>1/8</td><td>1</td></tr></tbody></table>';
}
function pressureScene(kind){
 const W=440,H=290;
 if(kind==='vacuum'){
  let sketch='';
  for(const [x,r] of [[94,47],[307,87]]){
   sketch+=`<circle cx="${x}" cy="137" r="${r}" fill="#173733" stroke="${C.teal}" stroke-width="2"/>`;
   sketch+=label(x,144,'ε',26,C.white,'middle');
  }
  sketch+=path('M159 137 h42 m-9 -6 9 6 -9 6',C.soft,2)+label(94,248,'V',20,C.soft,'middle')+label(307,248,'V + dV',20,C.soft,'middle');
  return side(fig(W,H,'Two volumes of vacuum have identical energy density.',sketch),
   take('Vacuum has the same energy per unit volume as space expands.')+
   eq(tx`dE=\varepsilon\,dV=-p\,dV`,true)+eq(tx`p=-\varepsilon\quad\Rightarrow\quad w=-1`,true));
 }
 const photons=kind==='radiation',color=photons?C.fire:C.teal;
 // Sample velocity direction independently of position, in opposite pairs.
 const samples=[[-100,-65,0],[-115,42,-45],[-20,-85,90],[83,-75,135],[94,24,-90],[40,72,180],[-37,77,45],[-137,-10,-135]];
 let sketch='';
 for(const [dx,dy,angle] of samples){
  const cx=218+dx,cy=136+dy;
  const length=photons?47:18;
  sketch+=`<g transform="translate(${cx} ${cy}) rotate(${angle})">`;
  sketch+=photons?path('M-18 0 q3 -7 6 0 t6 0 t6 0',color,2):dot(-5,0,5,color);
  sketch+=path(`M2 0 H${length} m-6 -4 6 4 -6 4`,color,2)+'</g>';
 }
 return side(fig(W,H,photons?'Equal statistical weight in all spatial directions.':'Particles have small random speeds in the local rest frame.',sketch),
  photons?take('In an isotropic photon gas, each of three axes gets one third of the momentum flux.')+
   eq(tx`p=\varepsilon\langle\cos^2\theta\rangle=\frac{\varepsilon}{3}`,true)+eq(tx`w=\frac{p}{\varepsilon}=\frac13`,true):
   take('The energy of cold particles comes from their rest energy. The fluid’s pressure comes from the motion of its particles.')+
   eq(tx`\varepsilon\simeq nmc^2,\qquad p=\tfrac13 nm\langle v^2\rangle`,true)+
   eq(tx`w\simeq\frac{\langle v^2\rangle}{3c^2}\longrightarrow 0`,true));
}
function componentSummary(){
 return '<table class="component-summary" aria-label="Energy and density after the scale factor doubles"><thead><tr><th scope="col">Component</th><th scope="col"><i>w</i> = <i>p</i>/ε</th><th scope="col">E at 2a₀</th><th scope="col">ε at 2a₀</th></tr></thead><tbody>'+
 [['Matter','0','E₀','ε₀ / 8'],['Radiation','⅓','E₀ / 2','ε₀ / 16'],['Vacuum','−1','8 E₀','ε₀']].map(([name,w,E,density])=>
  '<tr><th scope="row">'+name+'</th><td>'+w+'</td><td>'+E+'</td><td>'+density+'</td></tr>').join('')+'</tbody></table>';
}
function addOneComponentScenes(){
 beat('source-count','Does a flash count as a second component?',`Return to the light that left a distant source. If even a single photon exists, how could the universe be called matter-only? Let someone defend both one and two. The dots sample a homogeneous cold fluid. The arrow stands for the one flash we track. Component counts refer to the background Friedmann model.`,()=>sourceCount(false));
 beat('source-count','What earns a place in the expansion equation?',`An exact one-component model keeps one homogeneous stress-energy source. A homogeneous radiation bath contributes to the expansion rate. The pictured flash carries negligible energy on the scale of this model and acts as a tracer. In a real era one term can dominate while others remain present. Baryons and cold dark matter can be combined for homogeneous expansion when their pressure is negligible and their combined density scales as a⁻³. They behave differently in other experiments. Conversely one species can change its effective pressure as it cools. The count is tied to the calculation. In this comparison take spatial curvature to be zero and include Λ only in the vacuum case.`,()=>sourceCount(true));
 beat('pressure-matter','Why is matter pressureless?',`Take a local rest frame and average over isotropic random velocities. Momentum crossing a plane gives p = n m ⟨v²⟩/3. The energy density is dominated by rest mass. In the dust limit v/c tends to zero. Next, follow this component through an expanding region.`,()=>pressureScene('matter'));
 beat('cell','Matter · count the rest energy',`These are two published time slices from the Virgo Consortium’s Millennium N-body simulation, with a ΛCDM background. Look at the same filament before and after the first advance. The images use the same comoving scale and show dark matter clustering. The density law describes the mean matter density; individual halos can become denser. Between z=1.4 and z=0, a/a₀ grows to 2.4. The same comoving region occupies 13.824 times the proper volume, with about 7.2 percent of its former mean density. Dark matter obeys the dust dilution law even in a mixed universe. The final comparison table uses an exact doubling for all three components.`,
  ()=>componentFigure('matter',
   tx`w=\frac{p}{\varepsilon}=0`,
   tx`dE=-p\,dV=0\quad\Rightarrow\quad E=E_0`,
   tx`\frac{\varepsilon}{\varepsilon_0}=\left(\frac{a_0}{a}\right)^3\simeq 0.072`));
 beat('pressure-radiation','Why is radiation pressure one third of its energy density?',`Choose a surface normal. The arrival rate through the surface and the normal component of momentum each supply one direction cosine. Isotropy makes the mean squared direction cosine 1/3. For photons momentum magnitude equals energy divided by c. Advance to follow the radiation as its wavelengths stretch.`,()=>pressureScene('radiation'));
 beat('cell','Radiation · follow one wavelength',`Compare the spacing between wave crests in the two boxes. The box on the left shows the starting volume. As the box on the right expands, the wavelength stretches with it. Photons stream across the region while the mean photon count per comoving volume stays constant. An isotropic photon bath has p=ε/3: photons carry momentum, and the mean squared direction cosine along any one of three axes is one third. Each photon’s wavelength stretches in proportion to a, so its energy hc/λ halves. Multiply the number-density factor 1/8 by the photon-energy factor 1/2. The same wavelength stretch is what Keck saw in SN 1997ap. Its single beam was a probe; here the radiation bath supplies the background.`,
  ()=>componentFigure('radiation',
   tx`w=\frac{p}{\varepsilon}=\frac13`,
   tx`E_\gamma=hc/\lambda,\quad E/E_0=a_0/a`,
   tx`\frac{\varepsilon}{\varepsilon_0}=\left(\frac{a_0}{a}\right)^4`));
 beat('pressure-vacuum','Why does vacuum have negative pressure?',`For a cosmological constant, the invariant vacuum energy density is constant. Increasing the proper volume then increases the energy inside by ε dV. Local energy conservation for a comoving region gives dE = −p dV, so p = −ε. Advance to watch markers separate across this same uniform energy density.`,()=>pressureScene('vacuum'));
 beat('cell','Vacuum · follow a unit of volume',`Compare equally sized regions in the two boxes. Their matching tint represents the same vacuum energy per unit volume. Doubling the edge length gives the expanding box eight times the volume and eight times the total vacuum energy. Local conservation gives p=−dE/dV=−ε for a constant density. Vacuum has no particle count to conserve. A cosmological constant can be placed on the geometric side of Einstein’s equation or represented as energy density with p=−ε. Count it once. This is the source of the de Sitter solution already used for Mira.`,
  ()=>componentFigure('vacuum',
   tx`w=\frac{p}{\varepsilon}=-1`,
   tx`\frac{E}{E_0}=\frac{V}{V_0}=\left(\frac{a}{a_0}\right)^3`,
   tx`\frac{\varepsilon}{\varepsilon_0}=1`));
 beat('work-law','Why pressure picks the dilution rate',`A comoving cell has E=εV and V proportional to a³. Local stress-energy conservation for a homogeneous, separately conserved perfect fluid gives dE=−p dV. This also holds for vacuum with negative pressure. Expand the product, divide by εV and substitute w=p/ε. For constant w the logarithmic slope integrates to the power shown. Recover the factors of 8 and 16. A rising vacuum energy in a comoving cell is consistent with local conservation; an expanding spacetime need not have a conserved global energy for the entire universe.`,
  ()=>revealEquations([
   tx`E=\varepsilon V,\qquad dE=-p\,dV`,
   tx`V\,d\varepsilon+\varepsilon\,dV=-p\,dV`,
   tx`w=\frac{p}{\varepsilon}\quad\Longrightarrow\quad\frac{d\varepsilon}{\varepsilon}=-(1+w)\frac{dV}{V}`,
   tx`V\propto a^3\quad\Longrightarrow\quad d\ln\varepsilon=-3(1+w)\,d\ln a`,
   tx`\frac{\varepsilon(a)}{\varepsilon_0}=a^{-3(1+w)}\qquad(w\ \text{constant},\ a_0=1)`
  ]));
 beat('single-law','From density to an expansion rate',`Use ε, an energy density, so the Friedmann coefficient includes c² in the denominator. Set a=1 at launch for each model and match H₀ to the same positive value. A flat one-source model then has Ω=1 by the Friedmann equation. Define n=3(1+w)/2 for this calculation. Radiation has n=2. For matter n=3/2. Vacuum has n=0, so H stays constant. H is fractional growth per unit time, while the rate of change of a is aH. At doubled a, H/H₀ is 1/4 for radiation, 1/√8 for dust, and 1 for vacuum.`,
  ()=>reference('Flat space · one source · same launch rate H₀')+revealEquations([
   tx`H=\frac{\dot a}{a},\qquad H^2=\frac{8\pi G}{3c^2}\varepsilon`,
   tx`\left(\frac{H}{H_0}\right)^2=\frac{\varepsilon}{\varepsilon_0}=a^{-3(1+w)}`,
   tx`n=\tfrac32(1+w)`,
   tx`\frac{H}{H_0}=a^{-n}\qquad(H>0)`
  ]));
 beat('single-law','Solve for the scale factor',`With u=H₀(t−t₀), the elapsed time in launch Hubble units, da/du=a^(1−n). Multiply by n a^(n−1) and integrate from u=0. For n=0, integrate d ln a/du=1. The power-law form uses a=1 at launch. If time is instead measured from the big bang, dust goes as t^(2/3) and radiation as t^(1/2). For n>0 the model reaches a=0 at a finite lookback time 1/(nH₀). In the flat de Sitter patch a tends to zero only as t tends to minus infinity. For a hypothetical constant w below −1, n<0 and the formula applies while 1+n u>0, ending at a finite-time divergence.`,
  ()=>revealEquations([
   tx`u=H_0(t-t_0),\qquad a(0)=1`,
   tx`\frac{da}{du}=a\frac{H}{H_0}=a^{1-n}`,
   tx`n\ne0:\qquad\frac{d(a^n)}{du}=n`,
   tx`a^n=1+nu\quad\Longrightarrow\quad a(u)=(1+nu)^{1/n}`,
   tx`n=0:\qquad\frac{d\ln a}{du}=1\quad\Longrightarrow\quad a(u)=e^u`
  ]));
 beat('histories','Which universe doubles first?',`Use the same a and H₀ at the origin. The tangents coincide there. Read across the dashed a=2 line: H₀ times the doubling time is ln 2≈0.693, (2^(3/2)−1)/(3/2)≈1.219, and 1.5 for vacuum, matter, radiation. The curve with positive slope can still bend downward. Indeed the acceleration equation gives ä/a=−4πG(ε+3p)/(3c²). Pressure gravitates in general relativity. Negative enough pressure gives acceleration. In an exact flat one-fluid, w=−1/3 marks the boundary. Ask the audience which curve is closest to coasting.`,
  ()=>expansionHistories()+eq(tx`a_{\rm rad}=\sqrt{1+2u},\quad a_{\rm m}=(1+3u/2)^{2/3},\quad a_\Lambda=e^u`,true));
 beat('coasting','What a straight expansion history can hide',`The acceleration equation sets the boundary at ε+3p=0. A flat universe with a real positive-density w=−1/3 fluid coasts. An empty negatively curved FLRW model (Milne slicing of Minkowski spacetime) also coasts. In Friedmann’s equation curvature contributes a term proportional to a⁻², yet it describes spatial geometry and carries no fluid stress-energy. With one material component plus curvature, its Ω need not equal 1. The space between the marks can be expanding even in flat spacetime in the Milne example. Distances versus redshift or spatial geometry can distinguish the examples. Coasting gives a logarithmically divergent future light travel integral.`,
  ()=>eq(tx`\frac{\ddot a}{a}=-\frac{4\pi G}{3c^2}(\varepsilon+3p)`,true)+take('A flat fluid with w = −⅓ coasts. An empty universe with negative spatial curvature can coast too.')+eq(tx`a(u)=1+u\qquad\text{in both examples}`,true));
 beat('curved-dust','Can one component turn around?',`Hold the material inventory fixed: cold matter, Λ=0. Normalize a=1 now. Ωₘ₀ is its density divided by the critical energy density 3c²H₀²/(8πG). The coefficient of curvature is 1−Ωₘ₀. For Ωₘ₀=2 the two terms cancel at a=2; dust has negative acceleration, so expansion turns into contraction. For Ωₘ₀=1/2 both terms stay positive at every finite a and expansion continues. Only for Ωₘ₀=1 is the flat dust power law exact. This test prevents us from treating the words “one component” as a statement about the shape of space.`,
  ()=>reference('Cold matter · Λ = 0')+eq(tx`\frac{H^2}{H_0^2}=\underbrace{\frac{\Omega_{\rm m0}}{a^3}}_{\rm matter}+\underbrace{\frac{1-\Omega_{\rm m0}}{a^2}}_{\rm curvature}`,true)+take('At twice the starting size, the closed model with Ωₘ₀ = 2 stops expanding. The open model with Ωₘ₀ = ½ keeps going.'));
 beat('mixture','When is a one-component approximation safe?',`These are invented positive initial densities, all in the same units, chosen so that all three agree at a=2. Their sum gives the source in Friedmann’s equation. Cover the bottom row and ask which one wins one doubling later. At equality a one-component approximation fails. Thereafter vacuum grows in fractional importance despite its constant density. A mixture can be expressed as one total stress-energy tensor, but its effective w changes with the fractions. The strict constant-w solution will generally fail. In this example specify how small an error is acceptable before discarding terms. At a=4 vacuum alone gives H squared proportional to 1, compared with 1.1875 for the full mixture.`,
  ()=>mixtureLedger()+eq(tx`H^2\propto\varepsilon_{\rm r}+\varepsilon_{\rm m}+\varepsilon_\Lambda`,true));
 beat('light-test','Use the dilution law to predict a horizon',`Return to Mira and the launch event a=1. Change integration variable using dt=da/(aH), then insert H=H₀a^(−n). In launch units ℓ₀=c/H₀, the distance that a radial signal can cross is the integral shown. The exponent must be strictly less than −1 for a finite integral as a tends to infinity. Then the answer is 1/(1−n); a source at the limiting radius still cannot arrive at any earlier finite time. For 0≤n<1 (−1≤w<−1/3) the ever-expanding models have a finite event horizon. At n=1 the divergence is logarithmic. Matter and radiation also have unlimited future comoving reach in their idealized flat, eternal expansions. For phantom models, the integral ends at the future singularity. Here the comparison assumes an indefinitely long future.`,
  ()=>reference('Flat universe · constant w ≥ −1')+eq(tx`\frac{\Delta\chi_{\max}}{c/H_0}=\int_1^\infty\frac{H_0\,da}{a^2H(a)}=\int_1^\infty a^{n-2}\,da`,true)+eq(tx`\frac{\Delta\chi_{\max}}{c/H_0}=\begin{cases}1/(1-n)&0\le n<1\\ \infty&n\ge1\end{cases}`,true)+sub('Vacuum gives one launch Hubble radius. Matter and radiation have unlimited reach.'));
}
function addHorizonTransfer(){
 beat('transfer','Can an accelerating universe receive C?',`Use a fresh one-component test. Keep the flat launch slice, H₀ and C at 1.25 c/H₀. Let w=−2/3 forever. Then n=1/2 and a=(1+u/2)². The proper expansion accelerates, but the available comoving path is two launch Hubble radii. At launch C lies inside that horizon. Integrating to finite time gives Δχ/ℓ₀=2[1−1/(1+u/2)]. C’s flash arrives at u=10/3. This separates the existence of a horizon from a particular signal’s fate. Ask for the fate of a source at exactly two radii as a boundary test.`,
  ()=>reference('One fluid · w = −⅔')+eq(tx`n=\tfrac12,\qquad a(u)=(1+u/2)^2`,true)+eq(tx`D_C=1.25\,c/H_0\quad<\quad D_{\rm eh}=2\,c/H_0`,true)+take('C’s flash reaches Mira.'));
}
