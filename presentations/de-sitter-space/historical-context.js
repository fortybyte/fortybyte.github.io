'use strict';

// Compare equal initial separations and equal H₀. u is H₀ times time since today.
const comparisonModels={
 vacuum:{name:'de Sitter',a:u=>Math.exp(u)},
 radiation:{name:'Radiation only',a:u=>Math.sqrt(1+2*u)},
 matter:{name:'Matter only',a:u=>(1+1.5*u)**(2/3)},
 coasting:{name:'Empty Milne',a:u=>1+u},
 accelerating:{name:'Fluid with w = −⅔',a:u=>(1+u/2)**2}
};
function lateUniverseScale(u){
 const m=.315,v=1-m;
 return (Math.sqrt(m/v)*Math.sinh(Math.asinh(Math.sqrt(v/m))+1.5*Math.sqrt(v)*u))**(2/3);
}
function separationComparison(key){
 const model=comparisonModels[key],W=900,L=60,R=645,T=45,B=266;
 const x=u=>L+u*(R-L),y=a=>B-(a-1)*(B-T)/1.85;
 let s=label(L,25,'Separation / separation today',20,C.white);
 for(const a of [1,1.5,2,2.5]){
  s+=line(L,y(a),R,y(a),C.grid,1)+label(L-10,y(a)+5,a,17,C.soft,'end');
 }
 for(const u of [0,.5,1])s+=line(x(u),B,x(u),B+6,C.soft,1)+label(x(u),B+25,u===0?'Today':String(u),17,C.soft,'middle');
 s+=label((L+R)/2,B+49,'Time after today × H₀',18,C.soft,'middle');
 for(const [f,name,color,offset] of [[lateUniverseScale,'ΛCDM fit',C.white,0],[model.a,model.name,C.teal,0]]){
  const final=f(1),at=y(final)+offset;
  s+=curve(samples(u=>[x(u),y(f(u))],0,1),color,3.5)+dot(R,y(final),5,color);
  s+=label(R+15,at+6,name+'  '+final.toFixed(2)+'×',19,color);
 }
 return fig(W,329,'Two freely drifting markers start with the same separation and expansion rate today. After one initial Hubble time the separation is '+lateUniverseScale(1).toFixed(2)+' times as large in flat matter plus Lambda and '+model.a(1).toFixed(2)+' times as large in '+model.name+'.',s);
}
function inventoryChart(){
 const W=900,L=200,R=830,bar=R-L,rows=[[70,'Our universe',.315],[154,'Pure de Sitter',0]];
 let s=label(L,24,'Share of energy density today',21,C.white);
 for(const [y,name,m] of rows){
  s+=label(L-16,y+7,name,22,C.white,'end');
  if(m)s+=`<rect x="${L}" y="${y-17}" width="${bar*m}" height="40" fill="${C.fire}"/>`+label(L+bar*m/2,y+10,'31.5% matter',20,C.ink,'middle');
  s+=`<rect x="${L+bar*m}" y="${y-17}" width="${bar*(1-m)}" height="40" fill="${C.teal}"/>`+label(L+bar*(m+(1-m)/2),y+10,m?'68.5% Λ':'100% Λ',20,C.ink,'middle');
 }
 return fig(W,204,'Today’s rounded Planck flat ΛCDM fit has 31.5 percent matter and 68.5 percent cosmological constant. Pure de Sitter has only a cosmological constant.',s);
}
function comparisonPanel(key,context,insight,notes){
 return reference(context)+separationComparison(key)+take(insight)+(notes?sub(notes):'');
}
function addHistoricalOpening(){
 beat('einstein','1915 · What does a gravitational field equation determine?',`Start on Einstein’s printed title and the equation on page 845. Read the right side first. T is a local tensor: its components include energy density, pressure and momentum flow. G is built from the metric and its derivatives and encodes a particular combination of spacetime curvature. The metric determines clock intervals, distances and light cones. With chosen sources, symmetries and initial or boundary data, the field equations constrain which geometries are possible. The displayed modern equation uses a different convention and rearrangement from the 1915 trace-reversed notation. There is no cosmological constant in this first equation.`,
  ()=>'<div class="einstein-opening"><figure class="equation-scans"><img src="einstein-1915-title.jpg" alt="Title of Einstein’s November 1915 paper, The Field Equations of Gravitation"><img src="einstein-1915-equation.jpg" alt="Printed equation 2a on page 845, coupling curvature and the energy tensor of matter"></figure><div class="field-copy">'+reference('Berlin · 25 November 1915')+take('Einstein linked spacetime curvature to the energy and pressure of its contents.')+eq(tx`\underbrace{G_{\mu\nu}}_{\text{geometry}}=\frac{8\pi G}{c^4}\underbrace{T_{\mu\nu}}_{\text{matter and radiation}}`,true)+sub('A solution gives the geometry that clocks, rulers and light will measure.')+'</div></div>');
 beat('einstein','1917 · Two solutions to the same equations',`Einstein introduced Λ in a homogeneous, positively curved model to balance the gravity of matter and obtain a static cosmic radius. De Sitter set the matter stress tensor to zero while keeping Λ positive and found curved spacetime in vacuum. In four dimensions contraction gives R=4Λ and Rμν=Λgμν; the maximally symmetric solution is de Sitter. Vacuum with positive Λ alone does not imply maximal symmetry. De Sitter originally used static coordinates. The flat expanding slicing used in this lecture describes a patch of the same geometry. Hold both choices on the screen before introducing modern measurements.`,
  ()=>reference('1917 · Einstein adds the cosmological constant Λ')+eq(tx`G_{\mu\nu}+\color{#8ed8c3}{\Lambda}g_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}`)+
  '<div class="history-choices"><div>'+reference('Einstein · matter and positive Λ')+take('Choose a balance that holds the cosmic radius fixed.')+'</div><div>'+reference('De Sitter · vacuum and positive Λ')+take('Even empty spacetime can curve. In its expanding patch, free markers separate exponentially.')+'</div></div>');
 beat('today-inventory','How close is our universe to de Sitter?',`The upper bar is an inference from measurements of microwave-background anisotropies assuming the spatially flat base ΛCDM model. Planck 2018 gives Ωm≈0.315 and ΩΛ≈0.685. Matter includes ordinary matter and dark matter. Radiation exists today but its fractional contribution is too small to see at this precision. The lower bar is the exact vacuum solution. Ask which bar could contain the galaxies used to measure expansion. If Λ remains constant, matter dilutes and the upper bar approaches the vacuum limit in the future.`,
  ()=>inventoryChart()+sub('Planck 2018 flat ΛCDM fit, rounded. Matter includes ordinary and dark matter.')+take('If Λ stays constant, expansion dilutes matter and our universe approaches the de Sitter limit.'));
 beat('marker-comparison','Why isolate the de Sitter limit?',`Set the initial separation and the fractional growth rate H₀ equal at today’s slice. Follow the same unbound, freely drifting pair for a time 1/H₀. The white line is a model projection computed from the rounded flat matter-plus-Λ fit, with today’s tiny radiation density omitted. The green line is pure de Sitter normalized to the same H₀. The two initial tangents coincide; their second derivatives differ. Our fitted universe tends to a smaller constant H, H₀√ΩΛ, if Λ persists. The scale factor need not approach the green curve itself. A steady fractional growth rate makes a controlled test of whether messages can cross increasing gaps. Hand the same gap to Mira on the ruler and let the audience predict.`,
  ()=>comparisonPanel('vacuum','Two free markers · same separation and expansion rate today','De Sitter gives every doubling the same duration. Can a message cross a gap that grows this way?','The white curve projects the flat matter + Λ fit into the future.'));
}
function vacuumFamily(){
 const W=900,L=48,R=600,y=d=>235-(d-.45)*144,x=u=>L+(R-L)*u;
 let s=label(L,24,'Small separation / initial separation',20,C.white);
 for(const d of [.5,1,1.5])s+=line(L,y(d),R,y(d),C.grid,1)+label(L-8,y(d)+5,d,16,C.soft,'end');
 for(const [f,name,col] of [[Math.cosh,'Positive Λ · de Sitter',C.teal],[()=>1,'Zero Λ · Minkowski',C.white],[Math.cos,'Negative Λ · anti-de Sitter',C.fire]]){
  const yp=y(f(1));s+=curve(samples(u=>[x(u),y(f(u))],0,1),col,3)+dot(R,yp,5,col)+label(R+12,yp+5,name,18,col);
 }
 s+=label(L,270,'Release at rest',17,C.soft)+label(R,270,'One curvature time',17,C.soft,'end');
 return fig(W,290,'Initially parallel nearby timelike geodesics spread in de Sitter, stay parallel in Minkowski, and converge in anti-de Sitter.',s);
}
function addHistoricalReturn(){
 beat('model-return','1932 · The matter-only universe',`Return to the identical axes, normalization and white ΛCDM prediction from the opening. Einstein and de Sitter’s joint 1932 paper considered expansion in a spatially flat world of matter with Λ=0. This is the Einstein–de Sitter solution, a distinct model from de Sitter’s 1917 vacuum. Matter decelerates the expansion; the scale factor grows as time since the big bang to the two-thirds power. It approximates our matter-dominated epoch. Compare the endpoints after one Hubble time from today.`,
  ()=>comparisonPanel('matter','1932 · Einstein and de Sitter · flat, pressureless matter','Matter slows the expansion. This solution approximates the era when matter outweighed radiation and vacuum.'));
 beat('model-return','The hot early universe · the radiation limit',`Alpher and Herman’s 1948 work connected a hot early universe with surviving thermal radiation. The exact flat radiation-only model idealizes a much earlier era in which relativistic species dominated the density. The present-day Hubble rate is used only to align the comparison; this curve does not fit the present universe. Rest-frame time since the big bang gives a proportional to t to the one-half. A doubling both dilutes photons and halves each photon’s energy. Point to how much less separation the radiation-only model accumulates.`,
  ()=>comparisonPanel('radiation','1948 · Alpher and Herman connect an early hot universe to relic radiation','The radiation-only solution describes the early expansion well. As wavelengths stretch, radiation loses energy density faster than matter.'));
 beat('model-return','1932 · Milne’s coasting comparison',`Milne’s kinematic construction provides the empty, negatively curved FLRW slicing of flat Minkowski spacetime. The relative separations of freely moving observers grow linearly in cosmic time. Today’s fitted mixture accelerates. A flat material fluid with w=−1/3 can reproduce this same linear scale-factor law but has different curvature and stress-energy. This is why an expansion history alone is insufficient to reconstruct a spacetime.`,
  ()=>comparisonPanel('coasting','1932 · Milne asks how much expansion can follow from motion alone','In empty Milne space the markers coast at a constant separation speed. Our late-time fit bends upward.'));
 beat('model-return','An accelerating fluid · compare its signal reach',`The final one-fluid curve reuses the worked w=−2/3 example. From today with the same H₀ its scale factor is (1+u/2)². Negative pressure gives acceleration, but its fractional rate declines. The horizon is two initial Hubble radii, so a flash from 1.25 radii can still arrive. The vacuum model with exactly the same initial Hubble rate has a one-radius horizon. Acceleration alone is insufficient to answer Mira’s question; the integral depends on the future history.`,
  ()=>comparisonPanel('accelerating','One constant-pressure-ratio fluid · w = −⅔','Both curves accelerate. Mira’s answer still depends on how far light can travel over the entire future.'));
 beat('vacuum-family','Return to Einstein’s equation · change only Λ',`A different meaning of “one parameter” is the maximally symmetric vacuum family in four dimensions. Set ordinary stress-energy to zero; Λ fixes the signed spacetime curvature. Use two infinitesimally separated freely falling particles released with zero relative velocity, measured in a local freely falling frame. With proper time τ, geodesic deviation gives D″=(Λc²/3)D. Equal |Λ| in the curved examples sets the common curvature time √(3/|Λ|)/c; Minkowski is shown over the same laboratory time. The curves are local separations of this chosen pair, not cosmic scale factors. This changed release condition explains why the de Sitter curve starts horizontally here, in contrast to the earlier Hubble-flow experiment. Matter, radiation and structure make our universe more complicated, while vacuum curvature supplies a clean limiting test.`,
  ()=>reference('Maximally symmetric vacuum · two nearby test particles released at rest')+vacuumFamily()+take('The sign of Λ decides whether the pair separates, stays level or converges. The release conditions decide which experiment the curve describes.'));
}
