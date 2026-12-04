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
function componentFigure(kind,detail,formula,conclusion){
 const control='<label class="control">Scale factor <input id="demo" type="range" min="0" max="1" step=".005" value="0" aria-label="Growth from scale factor one to two"><output id="cell-scale" for="demo">1.00</output></label>';
 return '<div class="fluid-example"><div><div id="motion" data-motion="cell" data-kind="'+kind+'"></div>'+control+'</div><div class="fluid-values">'+
  reference(detail)+'<p class="sub" id="cell-density"></p><div class="cell-conclusion">'+eq(formula,true)+take(conclusion)+'</div></div></div>';

}
function sourceCount(reveal){
 const drawing=fluidCube('matter',1,50,175,113,true)+label(20,214,'Cold matter',19,C.teal)+label(153,214,reveal?'Test flash':'Light flash',19,C.fire);
 return '<div class="fluid-example">'+fig(274,242,'Eight cold matter tracers and one inward light signal in a comoving cell.',drawing)+
  '<div class="fluid-values">'+(reveal?take('One component supplies the background energy density and pressure.')+
  sub('The flash samples that expansion. Its energy density is negligible here.')+eq(tx`w=p/\varepsilon`,true)+sub('Pressure divided by energy density tells us how this component dilutes.'):
  take('Eight cold particles and one flash. How many components drive the expansion?'))+'</div></div>';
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
 return '<table class="fluid-ledger"><caption>Three separately conserved components · common density units</caption><thead><tr><th>Scale factor</th><th>Radiation</th><th>Matter</th><th>Vacuum</th></tr></thead><tbody>'+
 '<tr><th>1</th><td>16</td><td>8</td><td>1</td></tr><tr><th>2</th><td>1</td><td>1</td><td>1</td></tr><tr><th>4</th><td>1/16</td><td>1/8</td><td>1</td></tr></tbody></table>';
}
function addOneComponentScenes(){
 beat('source-count','Does a flash count as a second component?',`Return to the light that left a distant source. If even a single photon exists, how could the universe be called matter-only? Let someone defend both one and two. The dots sample a homogeneous cold fluid. The arrow stands for the one flash we track. Component counts refer to the background Friedmann model.`,()=>sourceCount(false));
 beat('source-count','What earns a place in the expansion equation?',`An exact one-component model keeps one homogeneous stress-energy source. A tracer is calculated in that geometry in the test limit. In a real era one term can dominate while others remain present. Baryons and cold dark matter can be combined for homogeneous expansion when their pressure is negligible and their combined density scales as a⁻³. They behave differently in other experiments. Conversely one species can change its effective pressure as it cools. The count is tied to the calculation. In this comparison take spatial curvature to be zero and include Λ only in the vacuum case.`,()=>sourceCount(true));
 beat('cell','Matter · count the rest energy',`Imagine painted corners riding with the mean flow. When every edge doubles, the comoving cube has eight times the proper volume. Eight sampled particles remain eight; their individual rest energies dominate their kinetic energies. Total energy in this dust cell stays fixed. Ask the audience to predict the density before pointing to the ratio. Scrub the scale factor and keep that value on the next two advances to compare the three backgrounds at exactly the same volume. P pauses and R replays. The cube is imaginary, so there are no physical walls. ε denotes energy per proper volume.`,
  ()=>componentFigure('matter','Cold matter · w = 0 (negligible pressure)',tx`E_2=E_1,\qquad \frac{\varepsilon_2}{\varepsilon_1}=\frac18`,'The same rest energy fills eight times the volume.'));
 beat('cell','Radiation · follow one wavelength',`Keep the same two cubes and follow one crest separation. In a homogeneous bath, the expected number of freely streaming photons in a comoving volume is constant even as individual photons cross its boundary. An isotropic photon bath has p=ε/3: photons carry momentum, and the mean squared direction cosine along any one of three axes is one third. Each photon’s wavelength stretches in proportion to a, so its energy hc/λ halves. Multiply the number-density factor 1/8 by the photon-energy factor 1/2. The same wavelength stretch is what Keck saw in SN 1997ap. Its single beam was a probe; here the radiation bath supplies the background.`,
  ()=>componentFigure('radiation','Radiation · w = ⅓ (isotropic photon gas)',tx`E_{\gamma}=hc/\lambda,\qquad \frac{\varepsilon_2}{\varepsilon_1}=\frac1{16}`,'Eight times the volume, half the energy per photon.'));
 beat('cell','Vacuum · follow a unit of volume',`Choose a small physical volume in the left cube and an equally sized volume on the right. Both contain the same vacuum energy. The enlarged comoving cell contains eight times as much total energy. Local conservation gives p=−dE/dV=−ε for a constant density. Vacuum has no particle count to conserve. A cosmological constant can be placed on the geometric side of Einstein’s equation or represented as energy density with p=−ε. Count it once. This is the source of the de Sitter solution already used for Mira.`,
  ()=>componentFigure('vacuum','Vacuum · w = −1 (p = −ε)',tx`E_2=8E_1,\qquad \frac{\varepsilon_2}{\varepsilon_1}=1`,'Every unit of physical volume contains the same vacuum energy.'));
 beat('work-law','Why pressure picks the dilution rate',`A comoving cell has E=εV and V proportional to a³. Local stress-energy conservation for a homogeneous, separately conserved perfect fluid gives dE=−p dV. This also holds for vacuum with negative pressure. Expand the product, divide by εV and substitute w=p/ε. For constant w the logarithmic slope integrates to the power shown. Recover the factors of 8 and 16. A rising vacuum energy in a comoving cell is consistent with local conservation; an expanding spacetime need not have a conserved global energy for the entire universe.`,
  ()=>reference('One comoving volume · V grows as a³')+eq(tx`d(\varepsilon V)=-p\,dV\quad\Longrightarrow\quad V\,d\varepsilon=-(\varepsilon+p)\,dV`,true)+eq(tx`w=\frac{p}{\varepsilon},\qquad \frac{\varepsilon(a)}{\varepsilon_0}=a^{-3(1+w)}`,true)+sub('For constant w, measured from a = 1.'));
 beat('single-law','From density to an expansion rate',`Use ε, an energy density, so the Friedmann coefficient includes c² in the denominator. Set a=1 at launch for each model and match H₀ to the same positive value. A flat one-source model then has Ω=1 by the Friedmann equation. Define n=3(1+w)/2 for this calculation. Radiation has n=2. For matter n=3/2. Vacuum has n=0, so H stays constant. H is fractional growth per unit time, while the rate of change of a is aH. At doubled a, H/H₀ is 1/4 for radiation, 1/√8 for dust, and 1 for vacuum.`,
  ()=>reference('Flat space · one source · same launch rate H₀')+eq(tx`H^2=\frac{8\pi G}{3c^2}\varepsilon,\qquad H=\frac{\dot a}{a}`,true)+eq(tx`\frac{H}{H_0}=a^{-n},\qquad n=\tfrac32(1+w)`,true)+sub('Radiation gives n = 2, matter gives n = 3/2, and vacuum gives n = 0.'));
 beat('single-law','Solve for the scale factor',`With u=H₀(t−t₀), the elapsed time in launch Hubble units, da/du=a^(1−n). Multiply by n a^(n−1) and integrate from u=0. For n=0, integrate d ln a/du=1. The power-law form uses a=1 at launch. If time is instead measured from the big bang, dust goes as t^(2/3) and radiation as t^(1/2). For n>0 the model reaches a=0 at a finite lookback time 1/(nH₀). In the flat de Sitter patch a tends to zero only as t tends to minus infinity. For a hypothetical constant w below −1, n<0 and the formula applies while 1+n u>0, ending at a finite-time divergence.`,
  ()=>reference('u = elapsed time × H₀ · a(0) = 1')+eq(tx`\frac{da}{du}=a^{1-n}\quad\Longrightarrow\quad\frac{d(a^n)}{du}=n\quad(n\ne0)`,true)+eq(tx`a(u)=\begin{cases}(1+nu)^{1/n}& n\ne0\\ e^u&n=0\end{cases}`,true)+sub('At n = 0 the equation becomes d ln a / du = 1.'));
 beat('histories','Which universe doubles first?',`Use the same a and H₀ at the origin. The tangents coincide there. Read across the dashed a=2 line: H₀ times the doubling time is ln 2≈0.693, (2^(3/2)−1)/(3/2)≈1.219, and 1.5 for vacuum, matter, radiation. The curve with positive slope can still bend downward. Indeed the acceleration equation gives ä/a=−4πG(ε+3p)/(3c²). Pressure gravitates in general relativity. Negative enough pressure gives acceleration. In an exact flat one-fluid, w=−1/3 marks the boundary. Ask the audience which curve is closest to coasting.`,
  ()=>expansionHistories()+eq(tx`a_{\rm rad}=\sqrt{1+2u},\quad a_{\rm m}=(1+3u/2)^{2/3},\quad a_\Lambda=e^u`,true));
 beat('coasting','What a straight expansion history can hide',`The acceleration equation sets the boundary at ε+3p=0. A flat universe with a real positive-density w=−1/3 fluid coasts. An empty negatively curved FLRW model (Milne slicing of Minkowski spacetime) also coasts. In Friedmann’s equation curvature contributes a term proportional to a⁻², yet it describes spatial geometry and carries no fluid stress-energy. With one material component plus curvature, its Ω need not equal 1. The space between the marks can be expanding even in flat spacetime in the Milne example. Distances versus redshift or spatial geometry can distinguish the examples. Coasting gives a logarithmically divergent future light travel integral.`,
  ()=>eq(tx`\frac{\ddot a}{a}=-\frac{4\pi G}{3c^2}(\varepsilon+3p)`,true)+take('A flat fluid with w = −⅓ coasts. An empty universe with negative spatial curvature can coast too.')+eq(tx`a(u)=1+u\qquad\text{in both examples}`,true)+sub('Curvature describes the geometry. Only the first example contains a fluid.'));
 beat('curved-dust','Can one component turn around?',`Hold the material inventory fixed: cold matter, Λ=0. Normalize a=1 now. Ωₘ₀ is its density divided by the critical energy density 3c²H₀²/(8πG). The coefficient of curvature is 1−Ωₘ₀. For Ωₘ₀=2 the two terms cancel at a=2; dust has negative acceleration, so expansion turns into contraction. For Ωₘ₀=1/2 both terms stay positive at every finite a and expansion continues. Only for Ωₘ₀=1 is the flat dust power law exact. This test prevents us from treating the words “one component” as a statement about the shape of space.`,
  ()=>reference('Cold matter alone · Λ = 0 · allow spatial curvature')+eq(tx`\frac{H^2}{H_0^2}=\underbrace{\frac{\Omega_{\rm m0}}{a^3}}_{\rm matter}+\underbrace{\frac{1-\Omega_{\rm m0}}{a^2}}_{\rm curvature}`,true)+take('At twice the starting size, the closed model with Ωₘ₀ = 2 stops expanding. The open model with Ωₘ₀ = ½ keeps going.')+sub('Both contain one material component. Geometry changes their fate.'));
 beat('mixture','When is a one-component approximation safe?',`These are invented positive initial densities, all in the same units, chosen so that all three agree at a=2. Their sum gives the source in Friedmann’s equation. Cover the bottom row and ask which one wins one doubling later. At equality a one-component approximation fails. Thereafter vacuum grows in fractional importance despite its constant density. A mixture can be expressed as one total stress-energy tensor, but its effective w changes with the fractions. The strict constant-w solution will generally fail. In this example specify how small an error is acceptable before discarding terms. At a=4 vacuum alone gives H squared proportional to 1, compared with 1.1875 for the full mixture.`,
  ()=>mixtureLedger()+take('At equality all three terms matter. Another doubling makes vacuum the largest term.')+eq(tx`H^2\propto\varepsilon_{\rm r}+\varepsilon_{\rm m}+\varepsilon_\Lambda`,true));
 beat('light-test','Use the dilution law to predict a horizon',`Return to Mira and the launch event a=1. Change integration variable using dt=da/(aH), then insert H=H₀a^(−n). In launch units ℓ₀=c/H₀, the distance that a radial signal can cross is the integral shown. The exponent must be strictly less than −1 for a finite integral as a tends to infinity. Then the answer is 1/(1−n); a source at the limiting radius still cannot arrive at any earlier finite time. For 0≤n<1 (−1≤w<−1/3) the ever-expanding models have a finite event horizon. At n=1 the divergence is logarithmic. Matter and radiation also have unlimited future comoving reach in their idealized flat, eternal expansions. For phantom models, the integral ends at the future singularity. Here the comparison assumes an indefinitely long future.`,
  ()=>reference('Mira’s remaining light budget · flat, constant w ≥ −1')+eq(tx`\frac{\Delta\chi_{\max}}{c/H_0}=\int_1^\infty\frac{H_0\,da}{a^2H(a)}=\int_1^\infty a^{n-2}\,da`,true)+eq(tx`\frac{\Delta\chi_{\max}}{c/H_0}=\begin{cases}1/(1-n)&0\le n<1\\ \infty&n\ge1\end{cases}`,true)+sub('Vacuum gives one launch Hubble radius. Matter and radiation have unlimited reach.'));
}
function addHorizonTransfer(){
 beat('transfer','Can an accelerating universe receive C?',`Use a fresh one-component test. Keep the flat launch slice, H₀ and C at 1.25 c/H₀. Let w=−2/3 forever. Then n=1/2 and a=(1+u/2)². The proper expansion accelerates, but the available comoving path is two launch Hubble radii. At launch C lies inside that horizon. Integrating to finite time gives Δχ/ℓ₀=2[1−1/(1+u/2)]. C arrives at u=10/3. This separates the existence of a horizon from a particular signal’s fate. Ask for the fate of a source at exactly two radii as a boundary test.`,
  ()=>reference('Same C · same initial H₀ · one fluid with w = −⅔')+eq(tx`n=\tfrac12,\qquad a(u)=(1+u/2)^2`,true)+eq(tx`D_C=1.25\,c/H_0\quad<\quad D_{\rm eh}=2\,c/H_0`,true)+take('This universe accelerates and has a horizon. C still reaches Mira.'));
}
