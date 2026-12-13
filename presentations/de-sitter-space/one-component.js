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
 beat('source-count','Does a flash count as a second component?',()=>sourceCount(false));
 beat('source-count','What earns a place in the expansion equation?',()=>sourceCount(true));
 beat('pressure-matter','Why is matter pressureless?',()=>pressureScene('matter'));
 beat('cell','Matter · count the rest energy',()=>componentFigure('matter',
   tx`w=\frac{p}{\varepsilon}=0`,
   tx`dE=-p\,dV=0\quad\Rightarrow\quad E=E_0`,
   tx`\frac{\varepsilon}{\varepsilon_0}=\left(\frac{a_0}{a}\right)^3\simeq 0.072`));
 beat('pressure-radiation','Why is radiation pressure one third of its energy density?',()=>pressureScene('radiation'));
 beat('cell','Radiation · follow one wavelength',()=>componentFigure('radiation',
   tx`w=\frac{p}{\varepsilon}=\frac13`,
   tx`E_\gamma=hc/\lambda,\quad E/E_0=a_0/a`,
   tx`\frac{\varepsilon}{\varepsilon_0}=\left(\frac{a_0}{a}\right)^4`));
 beat('pressure-vacuum','Why does vacuum have negative pressure?',()=>pressureScene('vacuum'));
 beat('cell','Vacuum · follow a unit of volume',()=>componentFigure('vacuum',
   tx`w=\frac{p}{\varepsilon}=-1`,
   tx`\frac{E}{E_0}=\frac{V}{V_0}=\left(\frac{a}{a_0}\right)^3`,
   tx`\frac{\varepsilon}{\varepsilon_0}=1`));
 beat('work-law','Why pressure picks the dilution rate',()=>revealEquations([
   tx`E=\varepsilon V,\qquad dE=-p\,dV`,
   tx`V\,d\varepsilon+\varepsilon\,dV=-p\,dV`,
   tx`w=\frac{p}{\varepsilon}\quad\Longrightarrow\quad\frac{d\varepsilon}{\varepsilon}=-(1+w)\frac{dV}{V}`,
   tx`V\propto a^3\quad\Longrightarrow\quad d\ln\varepsilon=-3(1+w)\,d\ln a`,
   tx`\frac{\varepsilon(a)}{\varepsilon_0}=a^{-3(1+w)}\qquad(w\ \text{constant},\ a_0=1)`
  ]));
 beat('single-law','From density to an expansion rate',()=>reference('Flat space · one source · same launch rate H₀')+revealEquations([
   tx`H=\frac{\dot a}{a},\qquad H^2=\frac{8\pi G}{3c^2}\varepsilon`,
   tx`\left(\frac{H}{H_0}\right)^2=\frac{\varepsilon}{\varepsilon_0}=a^{-3(1+w)}`,
   tx`n=\tfrac32(1+w)`,
   tx`\frac{H}{H_0}=a^{-n}\qquad(H>0)`
  ]));
 beat('single-law','Solve for the scale factor',()=>revealEquations([
   tx`u=H_0(t-t_0),\qquad a(0)=1`,
   tx`\frac{da}{du}=a\frac{H}{H_0}=a^{1-n}`,
   tx`n\ne0:\qquad\frac{d(a^n)}{du}=n`,
   tx`a^n=1+nu\quad\Longrightarrow\quad a(u)=(1+nu)^{1/n}`,
   tx`n=0:\qquad\frac{d\ln a}{du}=1\quad\Longrightarrow\quad a(u)=e^u`
  ]));
 beat('histories','Which universe doubles first?',()=>expansionHistories()+eq(tx`a_{\rm rad}=\sqrt{1+2u},\quad a_{\rm m}=(1+3u/2)^{2/3},\quad a_\Lambda=e^u`,true));
 beat('coasting','What a straight expansion history can hide',()=>eq(tx`\frac{\ddot a}{a}=-\frac{4\pi G}{3c^2}(\varepsilon+3p)`,true)+take('A flat fluid with w = −⅓ coasts. An empty universe with negative spatial curvature can coast too.')+eq(tx`a(u)=1+u\qquad\text{in both examples}`,true));
 beat('curved-dust','Can one component turn around?',()=>reference('Cold matter · Λ = 0')+eq(tx`\frac{H^2}{H_0^2}=\underbrace{\frac{\Omega_{\rm m0}}{a^3}}_{\rm matter}+\underbrace{\frac{1-\Omega_{\rm m0}}{a^2}}_{\rm curvature}`,true)+take('At twice the starting size, the closed model with Ωₘ₀ = 2 stops expanding. The open model with Ωₘ₀ = ½ keeps going.'));
 beat('mixture','When is a one-component approximation safe?',()=>mixtureLedger()+eq(tx`H^2\propto\varepsilon_{\rm r}+\varepsilon_{\rm m}+\varepsilon_\Lambda`,true));
 beat('light-test','Use the dilution law to predict a horizon',()=>reference('Flat universe · constant w ≥ −1')+eq(tx`\frac{\Delta\chi_{\max}}{c/H_0}=\int_1^\infty\frac{H_0\,da}{a^2H(a)}=\int_1^\infty a^{n-2}\,da`,true)+eq(tx`\frac{\Delta\chi_{\max}}{c/H_0}=\begin{cases}1/(1-n)&0\le n<1\\ \infty&n\ge1\end{cases}`,true)+sub('Vacuum gives one launch Hubble radius. Matter and radiation have unlimited reach.'));
}
function addHorizonTransfer(){
 beat('transfer','Can an accelerating universe receive C?',()=>reference('One fluid · w = −⅔')+eq(tx`n=\tfrac12,\qquad a(u)=(1+u/2)^2`,true)+eq(tx`D_C=1.25\,c/H_0\quad<\quad D_{\rm eh}=2\,c/H_0`,true)+take('C’s flash reaches Mira.'));
}
